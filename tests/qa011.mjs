// v0.1.1 QA fixes, browser checks. Usage: node tests/qa011.mjs [baseURL]
import { chromium } from 'playwright-core';
const BASE = process.argv[2] || 'http://localhost:38677/';
let fails = 0; const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'ÉCHEC'} ${n}${x ? ' — ' + x : ''}`); if (!ok) fails++; };
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'] });
const VPS = [
  { tag: '360x800', viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  { tag: '412x915', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.625 },
  { tag: '915x412', viewport: { width: 915, height: 412 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.625 },
  { tag: '1280x800', viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
];
const MIN = 43.5;
// Effective touch size of an element: its box, enlarged by ::before/::after overlays and (SVG) by a child circle.hit
// Real touchable size: walk pixel by pixel from the centre with elementFromPoint (catches overlays, pseudo-elements, SVG hit discs).
async function touchSize(loc) {
  return loc.evaluate((e) => {
    e.scrollIntoView({ block: 'center', inline: 'center' });
    let rects = [...e.getClientRects()];
    const hit = e.querySelector?.('circle.hit'); if (hit) rects = [hit.getBoundingClientRect()];
    let bestW = 0, bestH = 0;
    for (const rc of rects) {
      const cx = rc.left + rc.width / 2, cy = rc.top + rc.height / 2;
      const probe = (dx, dy) => { const t = document.elementFromPoint(cx + dx, cy + dy); return !!t && (t === e || e.contains(t)); };
      if (!probe(0, 0)) continue;
      let l = 0, r = 0, u = 0, d = 0;
      while (l < 40 && probe(-(l + 1), 0)) l++; while (r < 40 && probe(r + 1, 0)) r++;
      while (u < 40 && probe(0, -(u + 1))) u++; while (d < 40 && probe(0, d + 1)) d++;
      bestW = Math.max(bestW, l + r + 1); bestH = Math.max(bestH, u + d + 1);
    }
    return { w: bestW, h: bestH };
  });
}
for (const vp of VPS) {
  const ctx = await browser.newContext({ viewport: vp.viewport, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const t = vp.tag;
  const bad = [];
  const scan = async (label, sel) => {
    const locs = page.locator(sel); const n = await locs.count();
    for (let i = 0; i < n; i++) { const l = locs.nth(i); if (!(await l.isVisible())) continue; const s = await touchSize(l); if (s.w < MIN || s.h < MIN) bad.push(`${label}:${(await l.innerText().catch(() => '')).trim().slice(0, 18) || sel} ${s.w.toFixed(0)}x${s.h.toFixed(0)}`); }
  };
  await page.goto(BASE, { waitUntil: 'networkidle' }); await page.waitForTimeout(800);
  await scan('accueil-nav', '.nav a'); await scan('accueil-logo', '.brand'); await scan('accueil-toc', '.toc a'); await scan('accueil-btn', 'main .btn'); await scan('barre-son', '#mute');
  await page.goto(BASE + '#/rodin'); await page.waitForSelector('#fig .node');
  await scan('rodin-seg', '.seg button'); await scan('rodin-btn', '.stage-ctl .btn');
  await page.locator('.seg[aria-label="Base"] button[data-v="13"]').click(); await page.waitForTimeout(200);
  await scan('rodin-noeuds-base13', '#fig .node');
  await page.locator('.seg[aria-label="Base"] button[data-v="10"]').click();
  await page.goto(BASE + '#/tore'); await page.waitForSelector('#grid .hx'); await scan('tore-seg', '.seg button'); await scan('tore-btn', '.stage-ctl .btn');
  await page.goto(BASE + '#/solides'); await page.waitForTimeout(800); await scan('solides', '.seg button, .stage-ctl .btn');
  await page.goto(BASE + '#/pentacles'); await page.waitForSelector('#fig'); await scan('pentacles', '.seg button, .stage-ctl .btn, #main p a');
  await page.goto(BASE + '#/lettres'); await page.waitForSelector('.tile'); await scan('lettres', '.seg button, .stage-ctl .btn');
  const tile = await page.locator('.tile').first().boundingBox();
  check(`${t} tuiles Lettres ≥ 44 de large`, tile.width >= MIN, `${tile.width.toFixed(0)}x${tile.height.toFixed(0)}`);
  await page.goto(BASE + '#/tunnel'); await page.waitForSelector('#cv'); await scan('tunnel-curseurs', 'input[type=range]'); await scan('tunnel-btn', '.stage-ctl .btn');
  await page.goto(BASE + '#/meditation'); await page.waitForTimeout(500); await scan('meditation', '.seg button, .stage-ctl .btn');
  await page.goto(BASE + '#/conclusion'); await page.waitForSelector('.apps li'); await scan('conclusion-liens', '#main a');
  check(`${t} toutes les cibles tactiles ≥ 44x44 px`, bad.length === 0, bad.slice(0, 8).join(' | '));

  // Tore 3D: framing + bead touch tolerance
  await page.goto(BASE + '#/tore'); await page.waitForSelector('#grid .hx');
  await page.locator('.seg[aria-label="Vue"] button[data-v="tore"]').click(); await page.waitForSelector('#torus canvas'); await page.locator('#torus canvas').scrollIntoViewIfNeeded(); await page.evaluate(() => { const c = document.querySelector('#torus canvas').getBoundingClientRect(); window.scrollBy(0, c.top - 120); }); await page.waitForTimeout(1500);
  const beads = await page.evaluate(() => window.__gsToreBeads ? window.__gsToreBeads() : null);
  check(`${t} positions des billes exposées pour le test`, !!beads && beads.length === 12);
  if (beads) {
    const cv = await page.locator('#torus canvas').boundingBox();
    const clipped = beads.filter((b) => b.x - b.r < 0 || b.y - b.r < 0 || b.x + b.r > cv.width || b.y + b.r > cv.height);
    check(`${t} tore 3D entier dans le cadre (12 billes)`, clipped.length === 0, `coupées ${clipped.length}, canvas ${cv.width.toFixed(0)}x${cv.height.toFixed(0)}`);
    // tap 20 px from a front bead centre (was failing beyond ~14 px portrait / ~8 px landscape)
    const front = beads.filter((b) => b.front).sort((a, b) => b.z - a.z)[0] || beads[0];
    let hitCount = 0, tries = 0;
    for (const [dx, dy] of [[20, 0], [-20, 0], [0, 20], [0, -20], [15, 15]]) {
      await page.evaluate(() => { const s = document.querySelector('#said'); if (s) s.textContent = ''; });
      await page.mouse.click(cv.x + front.x + dx, cv.y + front.y + dy); await page.waitForTimeout(150); tries++;
      if ((await page.evaluate(() => document.querySelector('#said')?.textContent || '')).includes('sur le tore')) hitCount++;
    }
    check(`${t} bille touchée à 20 px du centre (${hitCount}/${tries})`, hitCount >= tries - 1);
    if (t === '412x915' || t === '915x412') await page.locator('#torus').screenshot({ path: `shots/v011-${t}-tore-3d.png` });
  }
  check(`${t} console propre`, errs.length === 0, errs.slice(0, 3).join(' | '));
  await ctx.close();
}
await browser.close();
console.log(`\n${fails ? 'ÉCHEC' : 'PASS'} : ${fails} échec(s)`); process.exit(fails ? 1 : 0);
