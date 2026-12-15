// E2E des liens entre les 3 applis. Usage : node tests/liens.mjs [RACINE]  (défaut http://localhost:38790/ = /workspace/apps servi en http)
// Même fichier dans les 3 dépôts. Vérifie chaque lien affiché dans les deux sens, la pastille de retour, le tiroir, la constellation, 0 erreur, 0 requête externe, 0 débordement à 412x915.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
const ROOT = (process.argv.find((a) => /^https?:/.test(a)) || 'http://localhost:38790/').replace(/\/?$/, '/');
const SHOTS = process.env.SHOTS || '/workspace/liens-3-applis/shots/' + (ROOT.includes('github.io') ? 'live' : 'local');
fs.mkdirSync(SHOTS, { recursive: true });
const D = JSON.parse(fs.readFileSync(new URL('../liens.json', import.meta.url)));
// v1.0.10 Arbre, puis Cabinet et Géométrie sacrée (15 déc. 2026) : « Retour à le … » devient « Retour au … » dans les 3 applis.
const retourAttendu = (cible, court) => /^le /.test(court) ? 'Retour au ' + court.slice(3) : /^les /.test(court) ? 'Retour aux ' + court.slice(4) : 'Retour à ' + court;
const P = { arbre: 'arbre-des-32-chemins/', cabinet: 'cabinet-des-6-sources/', gs: 'geometrie-sacree/' };
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } };
const N = (s) => (s || '').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ').trim();
async function ctxFor(scheme = 'light') {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'fr-CA', colorScheme: scheme, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { window.__buzz = 0; Object.defineProperty(navigator, 'vibrate', { configurable: true, value: () => { window.__buzz++; return true; } }); });
  const page = await ctx.newPage(); page.errs = [];
  page.on('console', (m) => { if (m.type() === 'error') page.errs.push(m.text()); });
  page.on('pageerror', (e) => page.errs.push('PAGEERROR ' + e.message));
  page.on('response', (r) => { if (r.status() >= 400) page.errs.push('HTTP ' + r.status() + ' ' + r.url()); });
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(ROOT) && !u.startsWith('data:')) page.errs.push('EXTERNAL ' + u); });
  return { ctx, page };
}
const hashOf = (ancre) => ancre === 'accueil' ? '' : ancre;
async function ready(page, app) {
  if (app === 'gs') await page.waitForSelector('main h1', { timeout: 15000 }); else await page.waitForSelector('#h1', { timeout: 15000 });
  await page.waitForTimeout(450);
}
async function overflow(page) { return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); }
// Vérifie qu'on est bien sur l'élément visé par une cible (app, chemin).
async function onTarget(page, app, cible) {
  const parts = cible.split('/').filter(Boolean);
  if (app === 'arbre') {
    if (parts[1] === 'liens') return page.evaluate((v) => { const e = document.getElementById('liens-' + v); if (!e) return false; const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }, parts[0]);
    if (parts[1]) return page.evaluate((id) => { const e = document.getElementById(id); if (!e) return false; const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }, parts[1]);
    return page.evaluate((v) => location.hash.startsWith('#/' + v), parts[0]);
  }
  if (app === 'cabinet') {
    if (!parts[1]) return page.evaluate((v) => location.hash.startsWith('#/' + v) && !!document.getElementById('h1'), parts[0]);
    const t = await page.evaluate(() => document.getElementById('sheet').open ? document.getElementById('sh-t').textContent : '');
    const src = { 'galerie-t2': 'tome 2', 'galerie-t3': 'tome 3', 'della-porta': 'Natural Magick' }[parts[1]];
    if (!t.includes(src)) return false;
    if (parts[2]) { await page.waitForTimeout(500); return page.evaluate((n) => { const e = document.getElementById('pl-' + n); if (!e) return false; const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }, parts[2].replace('vue-', '')); }
    return true;
  }
  const mod = parts[0] || '';
  return page.evaluate((m) => m ? location.hash.startsWith('#/' + m) && !!document.querySelector('main h1') : !!document.querySelector('.hero h1'), mod);
}
const ancres = (e) => e.ancres || [e.cible];
const runs = [];
for (const l of D.liens) { if (l.placement === 'constellation') continue; for (const [h, t] of [['a', 'b'], ['b', 'a']]) for (const an of ancres(l[h])) runs.push({ l, h, t, an }); }
console.log('Parcours : ' + runs.length + ' (' + D.liens.length + ' liens dans liens.json)');
const shot = {};
for (const { l, h, t, an } of runs) {
  const { ctx, page } = await ctxFor();
  try {
  const H = l[h], T = l[t], tag = l.id + ' ' + H.app + ':' + an + ' -> ' + T.app;
  await page.goto(ROOT + P[H.app] + '#/' + hashOf(an)); await ready(page, H.app);
  const chip = page.locator('.lk-chip[data-lk="' + l.id + '"][data-lk-from="' + an + '"]').first();
  ok(await chip.count() === 1, tag + ' : puce présente');
  if (!(await chip.count())) { await ctx.close(); continue; }
  await chip.scrollIntoViewIfNeeded(); ok(await chip.isVisible(), tag + ' : puce visible');
  if (!shot[H.app]) { await chip.evaluate((e) => e.closest('.lk-sec').scrollIntoView({ block: 'center' })); await page.waitForTimeout(200); await page.screenshot({ path: SHOTS + '/' + H.app + '-section.png' }); }
  const b0 = await page.evaluate(() => window.__buzz);
  await chip.click(); await page.waitForTimeout(550);
  ok(await page.evaluate(() => document.getElementById('lk-sheet').open), tag + ' : tiroir ouvert');
  ok(await page.evaluate((b) => window.__buzz > b, b0), tag + ' : vibration');
  ok(N(await page.locator('#lk-t').textContent()) === N(T.court).replace(/ ([;!?:»])/g, ' $1'), tag + ' : titre du tiroir');
  const go = page.locator('#lk-sheet .lk-go');
  const href = await go.getAttribute('href');
  ok(href.includes('de=' + H.app) && href.includes('retour=' + encodeURIComponent(an)), tag + ' : href retour ' + href);
  if (!shot[H.app]) { await page.screenshot({ path: SHOTS + '/' + H.app + '-tiroir.png' }); shot[H.app] = 1; }
  await go.click(); await page.waitForURL((u) => u.pathname.includes(P[T.app].slice(0, -1)), { timeout: 15000, waitUntil: 'domcontentloaded' }); await ready(page, T.app); await page.waitForTimeout(300);
  ok(await onTarget(page, T.app, T.cible), tag + ' : arrivée sur ' + T.cible);
  const inSheet = await page.evaluate(() => !!document.querySelector('dialog#sheet[open] .lk-retour-a'));
  const ret = page.locator(inSheet ? 'dialog#sheet[open] .lk-retour-a' : '.lk-retour:not(.lk-retour-in) .lk-retour-a');
  ok(await ret.isVisible(), tag + ' : pastille retour visible');
  ok(N(await ret.textContent()).includes(N(retourAttendu(T.app, D.applis[H.app].court))), tag + ' : texte pastille');
  ok(await overflow(page) <= 0, tag + ' : pas de débordement (arrivée)');
  if (!shot.retour) { await page.screenshot({ path: SHOTS + '/retour-' + T.app + '.png' }); shot.retour = 1; }
  await ret.click(); await page.waitForURL((u) => u.pathname.includes(P[H.app].slice(0, -1)), { timeout: 15000, waitUntil: 'domcontentloaded' }); await ready(page, H.app); await page.waitForTimeout(400);
  ok(await onTarget(page, H.app, H.app === 'gs' && an === 'accueil' ? '' : an), tag + ' : retour sur ' + an);
  ok(page.errs.length === 0, tag + ' : console/réseau propres ' + page.errs.slice(0, 3).join(' | '));
  } catch (e) { ok(false, l.id + ' ' + l[h].app + ':' + an + ' exception ' + String(e.message).split('\n')[0] + ' url=' + page.url()); }
  await ctx.close();
}
// Constellation + fermeture du tiroir (bouton, Échap, glisser) + débordement clair/sombre
for (const scheme of ['light', 'dark']) for (const [app, an, h] of [['arbre', 'reperes', '#/reperes'], ['cabinet', 'carnet', '#/carnet'], ['gs', 'conclusion', '#/conclusion'], ['gs', 'accueil', '#/']]) {
  const { ctx, page } = await ctxFor(scheme); const tag = app + ' ' + h + ' ' + scheme;
  if (app === 'arbre' || app === 'cabinet') await page.addInitScript(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [app === 'arbre' ? 'arbre32.theme' : 'cab6.theme', scheme]);
  await page.goto(ROOT + P[app] + h); await ready(page, app);
  const c = page.locator('.lk-const'); ok(await c.count() === 1, tag + ' : constellation');
  await c.scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  ok(await overflow(page) <= 0, tag + ' : pas de débordement');
  if (scheme === 'light' || app === 'arbre') await c.screenshot({ path: SHOTS + '/constellation-' + app + '-' + an + '-' + scheme + '.png' });
  const nodes = page.locator('.lk-const [data-lk-app]'); ok(await nodes.count() === 2, tag + ' : 2 applis');
  for (let i = 0; i < 2; i++) {
    const k = await nodes.nth(i).getAttribute('data-lk-app');
    await nodes.nth(i).click(); await page.waitForTimeout(500);
    const n = D.liens.filter((l) => (l.a.app === app && l.b.app === k) || (l.b.app === app && l.a.app === k)).length;
    ok(await page.locator('#lk-sheet .lk-list .lk-chip').count() === n, tag + ' : ' + n + ' liens vers ' + k);
    await page.locator('#lk-sheet .lk-list .lk-chip').first().click(); await page.waitForTimeout(350);
    ok(await page.locator('#lk-sheet .lk-why').count() === 1 && await page.locator('#lk-sheet .lk-back').count() === 1, tag + ' : détail + retour liste');
    if (i === 0) { await page.keyboard.press('Escape'); await page.waitForTimeout(450); ok(!(await page.evaluate(() => document.getElementById('lk-sheet').open)), tag + ' : Échap ferme'); }
    else {
      const box = await page.locator('#lk-sheet .lk-top').boundingBox(); const cdp = await ctx.newCDPSession(page);
      const tp = (y) => [{ x: box.x + box.width / 2, y, id: 1 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: tp(box.y + 20) });
      for (let s = 1; s <= 8; s++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: tp(box.y + 20 + s * 30) });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await page.waitForTimeout(500);
      ok(!(await page.evaluate(() => document.getElementById('lk-sheet').open)), tag + ' : glisser vers le bas ferme');
    }
  }
  ok(page.errs.length === 0, tag + ' : console/réseau propres ' + page.errs.slice(0, 3).join(' | '));
  await ctx.close();
}
// Liste des planches du Cabinet
{ const { ctx, page } = await ctxFor(); await page.goto(ROOT + P.cabinet + '#/cabinet/galerie-t2'); await ready(page, 'cabinet'); await page.waitForTimeout(500);
  ok(await page.locator('#sheet .plates li').count() === 7, 'Cabinet t2 : 7 planches');
  await page.locator('#pl-35').scrollIntoViewIfNeeded(); await page.waitForTimeout(200); await page.screenshot({ path: SHOTS + '/cabinet-planches-t2.png' });
  ok(N(await page.locator('#pl-35').textContent()).includes('Tous les Livres saints divisés en 22 roles ou volumes'), 'Cabinet t2 : vue 35');
  await page.goto(ROOT + P.cabinet + '#/cabinet/galerie-t3'); await page.waitForTimeout(700);
  ok(await page.locator('#sheet .plates li').count() === 9, 'Cabinet t3 : 9 planches');
  ok(!/on y voit/i.test(await page.locator('#sheet').textContent()), 'Cabinet : jamais « on y voit »');
  ok(await overflow(page) <= 0, 'Cabinet planches : pas de débordement');
  ok(page.errs.length === 0, 'Cabinet planches : console propre ' + page.errs.slice(0, 3).join(' | ')); await ctx.close(); }
// Liens masqués
{ const { ctx, page } = await ctxFor(); for (const app of ['arbre', 'cabinet', 'gs']) { await page.goto(ROOT + P[app] + '#/'); await ready(page, app); ok(await page.locator('[data-lk="AC5"], [data-lk="AG5"]').count() === 0, app + ' : AC5/AG5 absents'); } await ctx.close(); }
console.log('\n' + (fail ? 'ÉCHEC' : 'PASS') + ' liens e2e : ' + pass + '/' + (pass + fail));
await browser.close(); process.exit(fail ? 1 : 0);
