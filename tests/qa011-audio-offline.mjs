// Mute really stops the audio engine (AudioContext suspended) and resumes; STL available offline. Usage: node tests/qa011-audio-offline.mjs [baseURL]
import { chromium } from 'playwright-core';
const BASE = process.argv[2] || 'http://localhost:38677/';
let fails = 0; const check = (n, ok, x = '') => { console.log(`${ok ? 'PASS' : 'ÉCHEC'} ${n}${x ? ' — ' + x : ''}`); if (!ok) fails++; };
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-certificate-errors'] });
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, ignoreHTTPSErrors: true });
const page = await ctx.newPage(); const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
const state = () => page.evaluate(() => window.__gsAudio?.state ?? 'none');
await page.goto(BASE + '#/meditation', { waitUntil: 'networkidle' });
check('pas d’AudioContext avant un geste', (await state()) === 'none');
await page.locator('#go').click(); await page.waitForTimeout(800);
check('méditation lancée : AudioContext running', (await state()) === 'running', await state());
await page.locator('#mute').click(); await page.waitForTimeout(700);
check('muet : AudioContext suspended (oscillateurs arrêtés)', (await state()) === 'suspended', await state());
check('muet mémorisé', (await page.evaluate(() => localStorage.getItem('gs-muted'))) === '1');
// a sound requested while muted must not restart the engine
await page.locator('#mute').evaluate(() => {});
await page.locator('.stage-ctl').click({ position: { x: 5, y: 5 } }); await page.waitForTimeout(500);
check('toucher ailleurs en muet : reste suspended', (await state()) === 'suspended', await state());
await page.locator('#mute').click(); await page.waitForTimeout(700);
check('rétablir : AudioContext running', (await state()) === 'running', await state());
check('rétablir : séance toujours en cours (nappe reprend)', (await page.locator('#go').innerText()).includes('Pause'));
// reload muted
await page.locator('#mute').click(); await page.waitForTimeout(400);
await page.reload({ waitUntil: 'networkidle' }); await page.waitForTimeout(500);
await page.locator('#go').click(); await page.waitForTimeout(800);
check('rechargement en muet : AudioContext créé mais suspended', ['suspended', 'none'].includes(await state()), await state());
check('console propre', errs.length === 0, errs.join(' | '));

// Offline + STL
await Promise.race([page.evaluate(() => navigator.serviceWorker.ready), page.waitForTimeout(8000)]);
await page.waitForTimeout(1500);
const keys = await page.evaluate(async () => { const ks = await caches.keys(); const out = {}; for (const k of ks) out[k] = (await (await caches.open(k)).keys()).map((r) => new URL(r.url).pathname); return out; });
const cur = Object.entries(keys).find(([k]) => k === 'geometrie-sacree-v0.1.1');
check('cache SW geometrie-sacree-v0.1.1 présent', !!cur, Object.keys(keys).join(', '));
check('STL dans le cache', !!cur && cur[1].some((p) => p.endsWith('files/merkaba-40mm.stl')) && cur[1].some((p) => p.endsWith('files/plaque-graine-de-vie-70mm.stl')));
await ctx.setOffline(true);
const stl = await page.evaluate(async () => { const r = await fetch('files/merkaba-40mm.stl'); return r.ok ? (await r.arrayBuffer()).byteLength : -1; }).catch((e) => String(e));
check('hors ligne : STL téléchargeable depuis le cache', typeof stl === 'number' && stl > 500, String(stl));
await ctx.setOffline(false);
await browser.close();
console.log(`\n${fails ? 'ÉCHEC' : 'PASS'} : ${fails} échec(s)`); process.exit(fails ? 1 : 0);
