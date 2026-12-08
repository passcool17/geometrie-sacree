// Light QA: 3 viewports, console clean, every module mounts and reacts, 3D draws, audio only after a gesture.
// Usage: node tests/e2e.mjs [baseURL]  (server: npm run serve). Screenshots -> shots/
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
const BASE = process.argv[2] || 'http://localhost:38677/';
let fails = 0; const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'ÉCHEC'} ${n}${x ? ' — ' + x : ''}`); if (!ok) fails++; };
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'] });
const VPS = [
  { tag: '412x915', viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.625 },
  { tag: '915x412', viewport: { width: 915, height: 412 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2.625 },
  { tag: '1280x800', viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
];
const nonBlank = async (page, sel) => { const f = '/tmp/gs-canvas.png'; await page.locator(sel).first().screenshot({ path: f }); return Number(execFileSync('magick', [f, '-format', '%k', 'info:'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString()); };
for (const vp of VPS) {
  const ctx = await browser.newContext({ viewport: vp.viewport, isMobile: vp.isMobile, hasTouch: vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor });
  await ctx.addInitScript(() => { window.__ac = 0; const O = window.AudioContext; window.AudioContext = class extends O { constructor(...a) { super(...a); window.__ac++; window.__acRef = this; } }; });
  const page = await ctx.newPage(); const errs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  const t = vp.tag, shot = async (n, sel) => { if (sel) await page.evaluate((s) => { const e = document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 140); }, sel); await page.waitForTimeout(400); await page.screenshot({ path: `shots/${t}-${n}.png` }); };
  const tap = async (sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.click(); };
  await page.goto(BASE, { waitUntil: 'networkidle' }); await page.waitForTimeout(1500);
  check(`${t} accueil h1`, (await page.locator('h1').innerText()).includes('Géométrie sacrée'));
  check(`${t} pas d'audio avant un geste`, (await page.evaluate(() => window.__ac)) === 0);
  check(`${t} pas de débordement horizontal`, (await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  if (t !== '915x412') await shot('accueil');
  // Rodin
  await tap('#go'); await page.waitForSelector('#fig .node');
  check(`${t} audio créé après le geste`, (await page.evaluate(() => window.__ac)) >= 1);
  for (let i = 0; i < 7; i++) await tap('#step');
  const finals = await page.locator('#rows td.live').allInnerTexts();
  check(`${t} Rodin : 7 pas = 1 5 7 8 4 2 1 (récents d'abord)`, finals.slice(0, 7).join(' ') === '1 5 7 8 4 2 1', finals.join(' '));
  check(`${t} Rodin orbites`, (await page.locator('#orbs').innerText()).includes('(1 2 4 8 7 5)'));
  await page.locator('.seg[aria-label="Base"] button[data-v="8"]').click();
  check(`${t} Rodin base 8 : 7 points`, (await page.locator('#fig .node').count()) === 7);
  // Tore
  await page.goto(BASE + '#/tore'); await page.waitForSelector('#grid .hx'); if (t === '1280x800') await shot('tore');
  check(`${t} Tore : 48 cases`, (await page.locator('#grid .hx').count()) === 48);
  await page.locator('.seg[aria-label="Mode"] button[data-v="maj"]').click(); await tap('#grid .hx >> nth=9');
  check(`${t} Tore accord majeur`, (await page.locator('#said').innerText()).includes('majeur'));
  await tap('#listen'); check(`${t} Tore battements quinte juste = 0`, (await page.locator('#r-b').innerText()).trim() === '0,00');
  await page.locator('.seg[aria-label="Vue"] button[data-v="tore"]').click(); await page.waitForTimeout(1800);
  check(`${t} Tore 3D dessiné`, (await nonBlank(page, '#torus canvas')) > 50); if (t !== '412x915') await shot('tore-3d', '.stage');
  // Solides
  await page.goto(BASE + '#/solides'); await page.waitForSelector('#v canvas'); await page.waitForTimeout(1800);
  check(`${t} Merkaba dessinée`, (await nonBlank(page, '#v canvas')) > 50);
  await tap('#b-diag'); await page.waitForTimeout(1700);
  if (t !== '915x412') await shot('merkaba-diagonale', '.stage');
  await page.locator('.stage-ctl .seg button[data-v="dodeca"]').click(); await page.waitForTimeout(300);
  check(`${t} dodécaèdre 20/30/12`, (await page.locator('#o-v').innerText()) === '20' && (await page.locator('#o-e').innerText()) === '30' && (await page.locator('#o-f').innerText()) === '12');
  await page.locator('#o-ang .seg button[data-v="gr"]').click();
  check(`${t} angles en grades`, (await page.locator('#o-ang').innerText()).replace(/\s/g, '').includes('7200'));
  await page.locator('.stage-ctl .seg button[data-v="g64"]').click(); await tap('#b-count'); await page.waitForTimeout(7600);
  check(`${t} 64 comptés`, (await page.locator('#cnt').innerText()).startsWith('64'));
  // Pentacles
  await page.goto(BASE + '#/pentacles'); await page.waitForSelector('#fig');
  await page.locator('.seg[aria-label="Figure"] button[data-v="pent"]').click();
  for (let i = 0; i < 5; i++) await tap('#next');
  check(`${t} pentagramme φ mesuré`, (await page.locator('#fact').innerText()).includes('1,6180'));
  await page.locator('#intent').fill('gratitude'); await page.waitForTimeout(300);
  check(`${t} bande d'intention`, (await page.locator('#bandtxt').textContent()).includes('GRATITUDE'));
  if (t === '412x915') await shot('pentacle', '.stage');
  await tap('#focus'); await page.waitForTimeout(500); check(`${t} focalisation ouverte`, await page.locator('#ov').isVisible()); await page.locator('#ovx').click();
  // Lettres
  await page.goto(BASE + '#/lettres'); await page.waitForSelector('.tile');
  check(`${t} EARTH/HEART anagramme`, (await page.locator('#verdict').innerText()).includes('anagramme exacte'));
  await page.locator('.seg button[data-v="at"]').click();
  check(`${t} THEATRE : ajouter T`, (await page.locator('#verdict').innerText()).includes('ajouter : T'));
  await tap('#go'); await page.waitForTimeout(1900);
  // Tunnel
  await page.goto(BASE + '#/tunnel'); await page.waitForSelector('#cv');
  const T1 = await page.locator('#rT').innerText(); check(`${t} tunnel T(1,2,1) = 21,1 %`, T1.includes('21,1'), T1);
  await tap('#send'); await page.waitForTimeout(6500);
  const n = await page.locator('#rN').innerText(); const [p, s] = n.split('/').map((x) => +x.trim());
  check(`${t} 100 particules envoyées, passage plausible`, s === 100 && p > 5 && p < 45, n);
  check(`${t} Kelvin-Helmholtz affiché`, (await page.locator('#kh').innerText()).includes('31'));
  await shot('tunnel', '.mod-head');
  // Méditation
  await page.goto(BASE + '#/meditation'); await page.waitForSelector('#v canvas'); await tap('#go'); await page.waitForTimeout(2500);
  check(`${t} méditation lancée`, (await page.locator('#txt').innerText()).startsWith('Assieds-toi'));
  check(`${t} méditation 3D dessinée`, (await nonBlank(page, '#v canvas')) > 50);
  if (t === '412x915') await shot('meditation', '.stage');
  await tap('#stop');
  // Conclusion
  await page.goto(BASE + '#/conclusion'); await page.waitForSelector('.apps li');
  check(`${t} 5 applications`, (await page.locator('.apps li').count()) === 5);
  const stl = await page.evaluate(async () => (await fetch('files/merkaba-40mm.stl')).ok && (await fetch('files/plaque-graine-de-vie-70mm.stl')).ok);
  check(`${t} STL téléchargeables`, stl);
  // mute
  await tap('#mute'); check(`${t} bouton couper le son`, (await page.locator('#mute').getAttribute('aria-pressed')) === 'true'); await tap('#mute');
  check(`${t} console propre`, errs.length === 0, errs.slice(0, 5).join(' | '));
  await ctx.close();
}
await browser.close();
console.log(`\n${fails ? 'ÉCHEC' : 'PASS'} : ${fails} échec(s)`); process.exit(fails ? 1 : 0);
