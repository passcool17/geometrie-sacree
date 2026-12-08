// Inertia after a drag (test hook window.__gsStages, only present under automation). Usage: node tests/qa011-inertia.mjs [baseURL]
import { chromium } from 'playwright-core';
const BASE = process.argv[2] || 'http://localhost:38677/';
let fails = 0; const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'ÉCHEC'} ${n}${x ? ' — ' + x : ''}`); if (!ok) fails++; };
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ang = (a, b) => { const d = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]); return (2 * Math.acos(Math.min(1, d)) * 180) / Math.PI; };
for (const vp of [{ tag: '412x915', width: 412, height: 915 }, { tag: '1280x800', width: 1280, height: 800 }]) {
  const page = await (await browser.newContext({ viewport: { width: vp.width, height: vp.height } })).newPage();
  await page.goto(BASE + '#/solides'); await page.waitForSelector('#v canvas'); await page.waitForTimeout(1500);
  await page.locator('#v canvas').scrollIntoViewIfNeeded();
  const cv = await page.locator('#v canvas').boundingBox();
  const q = () => page.evaluate(() => { const g = window.__gsStages.at(-1); return [g.quaternion.x, g.quaternion.y, g.quaternion.z, g.quaternion.w]; });
  const cx = cv.x + cv.width / 2, cy = Math.max(cv.y, 150) + Math.min(cv.height, 300) / 2;
  const q0 = await q();
  await page.mouse.move(cx - 24, cy); await page.mouse.down();
  for (let i = 1; i <= 8; i++) { await page.mouse.move(cx - 24 + i * 6, cy); await page.waitForTimeout(16); }
  const q1 = await q(); await page.mouse.up();
  await page.waitForTimeout(500); const q2 = await q();
  const during = ang(q0, q1), total = ang(q0, q2);
  check(`${vp.tag} glissé 48 px : rotation pendant le geste ${during.toFixed(1)}°, au total ${total.toFixed(1)}° (en trop ${(((total - during) / during) * 100).toFixed(0)} %, v0.1.0 : ~200 %)`, total - during < during * 0.6 && during > 5);
}
await browser.close();
console.log(`\n${fails ? 'ÉCHEC' : 'PASS'} : ${fails} échec(s)`); process.exit(fails ? 1 : 0);
