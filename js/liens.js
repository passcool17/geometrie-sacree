// Liens entre les 3 applis (Arbre des 32 Chemins, Cabinet des 6 sources, Géométrie sacrée).
// Module commun : copie identique dans les 3 dépôts (avec liens.json et liens.css). Le modifier partout à la fois.
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz = () => { try { navigator.vibrate?.(10); } catch { /* non pris en charge */ } };
const typo = (s) => String(s).replace(/ ([;!?])/g, '\u202F$1').replace(/ ([:»])/g, '\u00A0$1').replace(/« /g, '«\u00A0');
const esc = (s) => typo(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SVG = (p, s = 20) => '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + '</svg>';
export const APP_ICON = {
  arbre: (s) => SVG('<circle cx="12" cy="3.6" r="1.9"/><circle cx="7" cy="7.8" r="1.6"/><circle cx="17" cy="7.8" r="1.6"/><circle cx="12" cy="12" r="1.9"/><circle cx="7" cy="16" r="1.6"/><circle cx="17" cy="16" r="1.6"/><circle cx="12" cy="20.4" r="1.9"/><path d="M12 5.5v4.6M12 13.9v4.6M8.4 8.8l2.2 1.9M15.6 8.8l-2.2 1.9M7 9.4v5M17 9.4v5"/>', s),
  cabinet: (s) => SVG('<rect x="4.5" y="2" width="15" height="20" rx="2"/><path d="M4.5 8.7h15M4.5 15.3h15"/><circle cx="12" cy="5.4" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="18.6" r="1"/>', s),
  gs: (s) => SVG('<circle cx="12" cy="12" r="10"/><path d="M12 3.5 19.4 16.3H4.6Z"/><path d="M12 20.5 4.6 7.7h14.8Z"/>', s),
};
const I = { x: '<path d="M18 6 6 18M6 6l12 12"/>', back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>', link: '<path d="M9 17H7A5 5 0 0 1 7 7h2M15 7h2a5 5 0 1 1 0 10h-2M8 12h8"/>', info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>', book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>', ext: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>' };

let D = { applis: {}, etiquettes: {}, liens: [] };
try { const r = await fetch(new URL('../liens.json', import.meta.url)); if (r.ok) D = await r.json(); } catch { /* hors ligne sans cache : aucune section de liens */ }
export const DATA = D;
let APP = '';
const ancres = (e) => e.ancres || [e.cible];

// URL d'une autre appli : chemin relatif à la racine sur le même site (GitHub Pages ou serveur local), sinon adresse complète.
function baseOf(app) { const a = D.applis[app]; if (!a) return '#'; return /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) ? a.chemin : a.base; }
export function urlTo(app, cible, retour) {
  const q = retour !== undefined ? '?de=' + APP + '&retour=' + encodeURIComponent(retour) : '';
  return baseOf(app) + '#/' + cible + q;
}
// Hash : #/<vue>/<élément>[/<sous-élément>][?de=<appli>&retour=<chemin>]
export function parseHash(h = location.hash) {
  const s = h.replace(/^#\/?/, ''), i = s.indexOf('?');
  const path = i < 0 ? s : s.slice(0, i), params = new URLSearchParams(i < 0 ? '' : s.slice(i + 1));
  return { path, parts: path.split('/').filter(Boolean), params };
}
function sideOf(l, ancre) { if (l.a.app === APP && ancres(l.a).includes(ancre)) return ['a', 'b']; if (l.b.app === APP && ancres(l.b).includes(ancre)) return ['b', 'a']; return null; }
export function linksFor(ancre) { return D.liens.filter((l) => l.placement !== 'constellation' && sideOf(l, ancre)); }

function chip(l, here, there, from) {
  const t = l[there], ap = D.applis[t.app];
  return '<li><button type="button" class="lk-chip" data-lk="' + l.id + '" data-lk-from="' + esc(from) + '" aria-haspopup="dialog"><span class="lk-ico lk-' + t.app + '">' + APP_ICON[t.app](22) + '</span><span class="lk-txt"><span class="lk-app">' + esc(ap.nom) + '</span><span class="lk-t">' + esc(t.court) + '</span></span><span class="lk-badge lk-' + l.etiquette + '">' + esc(D.etiquettes[l.etiquette]) + '</span></button></li>';
}
// Section « Liens avec les autres applis » pour un élément (chaîne vide s'il n'a aucun lien).
export function section(ancre, id) {
  const ls = linksFor(ancre); if (!ls.length) return '';
  return '<div class="lk-sec"' + (id ? ' id="' + id + '"' : '') + '><p class="lk-h">' + SVG(I.link, 18) + '<span>' + esc('Liens avec les autres applis') + '</span></p><ul class="lk-list">' + ls.map((l) => { const [h, t] = sideOf(l, ancre); return chip(l, h, t, ancre); }).join('') + '</ul></div>';
}
// Pied de page « constellation » : les 3 applis reliées.
export function constellation(from) {
  const others = Object.keys(D.applis).filter((k) => k !== APP); if (!others.length) return '';
  const pos = { [APP]: [60, 22] }; pos[others[0]] = [22, 88]; pos[others[1]] = [98, 88];
  const n = (k) => D.liens.filter((l) => (l.a.app === APP && l.b.app === k) || (l.b.app === APP && l.a.app === k)).length;
  const node = (k) => { const [x, y] = pos[k]; return '<g class="lk-node' + (k === APP ? ' lk-here' : '') + '"><circle cx="' + x + '" cy="' + y + '" r="15"/><g transform="translate(' + (x - 10) + ' ' + (y - 10) + ')">' + APP_ICON[k](20).replace(/ width="20" height="20"/, ' width="20" height="20"') + '</g></g>'; };
  return '<section class="lk-const" aria-labelledby="lk-const-h"><h2 id="lk-const-h" class="lk-const-h">' + esc('Constellation des 3 applis') + '</h2><p class="lk-const-p">' + esc('Trois applis qui se répondent. Touche une appli pour voir ce qui les relie, avec la source de chaque lien.') + '</p>'
    + '<svg class="lk-const-svg" viewBox="0 0 120 110" aria-hidden="true"><path class="lk-edge" d="M60 22 22 88M60 22 98 88"/><path class="lk-edge lk-edge-far" d="M22 88h76"/>' + Object.keys(pos).map(node).join('') + '</svg>'
    + '<ul class="lk-const-list"><li class="lk-const-here">' + APP_ICON[APP](20) + '<span>' + esc('Tu es ici : ' + D.applis[APP].nom) + '</span></li>' + others.map((k) => '<li><button type="button" class="lk-chip lk-node-b" data-lk-app="' + k + '" data-lk-from="' + esc(from) + '" aria-haspopup="dialog"><span class="lk-ico lk-' + k + '">' + APP_ICON[k](22) + '</span><span class="lk-txt"><span class="lk-app">' + esc(D.applis[k].nom) + '</span><span class="lk-t">' + esc(n(k) + (n(k) > 1 ? ' liens' : ' lien') + ' avec cette appli') + '</span></span>' + SVG(I.go, 20) + '</button></li>').join('') + '</ul></section>';
}

// ---- Tiroir du bas des liens
let sheet, body, opener = null, listCtx = null;
function detailHTML(l, from, back) {
  const [h, t] = sideOf(l, from) || (l.a.app === APP ? ['a', 'b'] : ['b', 'a']), T = l[t], ap = D.applis[T.app];
  return (back ? '<button type="button" class="lk-back" data-lk-app="' + back + '" data-lk-from="' + esc(from) + '">' + SVG(I.back, 18) + '<span>' + esc('Tous les liens') + '</span></button>' : '')
    + '<p class="lk-eyebrow"><span class="lk-ico lk-' + T.app + '">' + APP_ICON[T.app](20) + '</span>' + esc(ap.nom) + '</p><h2 id="lk-t" class="lk-title">' + esc(T.court) + '</h2>'
    + '<p class="lk-meta"><span class="lk-badge lk-' + l.etiquette + '">' + esc(D.etiquettes[l.etiquette]) + '</span><span class="lk-from">' + esc('Depuis : ' + l[h].court) + '</span></p>'
    + '<h3 class="lk-h3">' + esc('Pourquoi ce lien ?') + '</h3><p class="lk-why">' + esc(l.raison) + '</p>'
    + (l.prudence ? '<p class="lk-care">' + SVG(I.info, 18) + '<span>' + esc(l.prudence) + '</span></p>' : '')
    + '<h3 class="lk-h3">' + esc(l.sources.length > 1 ? 'Sources' : 'Source') + '</h3><ul class="lk-src">' + l.sources.map((s) => '<li>' + SVG(I.book, 16) + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.t) + '</a>' : '<span>' + esc(s.t) + '</span>') + '</li>').join('') + '</ul>'
    + '<a class="lk-go" href="' + esc(urlTo(T.app, T.cible, l.placement === 'constellation' ? (l[h].cible) : from)) + '">' + APP_ICON[T.app](20) + '<span>' + esc('Ouvrir dans ' + ap.nom) + '</span>' + SVG(I.go, 20) + '</a>';
}
function listHTML(k, from) {
  const ls = D.liens.filter((l) => (l.a.app === APP && l.b.app === k) || (l.b.app === APP && l.a.app === k));
  return '<p class="lk-eyebrow"><span class="lk-ico lk-' + k + '">' + APP_ICON[k](20) + '</span>' + esc('Constellation') + '</p><h2 id="lk-t" class="lk-title">' + esc('Liens avec ' + D.applis[k].nom) + '</h2>'
    + '<ul class="lk-list">' + ls.map((l) => { const mine = l.a.app === APP ? 'a' : 'b', t = mine === 'a' ? 'b' : 'a'; return '<li><button type="button" class="lk-chip" data-lk="' + l.id + '" data-lk-list="' + k + '" data-lk-from="' + esc(from) + '"><span class="lk-ico lk-' + k + '">' + APP_ICON[k](22) + '</span><span class="lk-txt"><span class="lk-app">' + esc(l[mine].court) + '</span><span class="lk-t">' + esc('→ ' + l[t].court) + '</span></span><span class="lk-badge lk-' + l.etiquette + '">' + esc(D.etiquettes[l.etiquette]) + '</span></button></li>'; }).join('') + '</ul>'
    + '<a class="lk-go" href="' + esc(urlTo(k, '', from)) + '">' + APP_ICON[k](20) + '<span>' + esc('Ouvrir ' + D.applis[k].nom) + '</span>' + SVG(I.go, 20) + '</a>';
}
function show(html) {
  body.innerHTML = html; body.scrollTop = 0;
  if (!sheet.open) { opener = document.activeElement; sheet.classList.remove('lk-leaving'); sheet.style.transform = ''; sheet.showModal(); buzz(); }
  else if (!reduced()) body.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.22,1,.36,1)' });
  sheet.querySelector('.lk-close').focus({ preventScroll: true });
}
export function openLink(id, from, back) { const l = D.liens.find((x) => x.id === id); if (l) show(detailHTML(l, from, back)); }
export function openList(k, from) { show(listHTML(k, from)); }
let closing = 0;
export function closeLinks() {
  if (!sheet?.open || closing) return;
  if (reduced()) { sheet.close(); return; }
  sheet.classList.add('lk-leaving'); sheet.style.transform = 'translateY(100%)';
  closing = setTimeout(() => { closing = 0; sheet.close(); sheet.classList.remove('lk-leaving'); sheet.style.transform = ''; }, 220);
}
function initSwipe() {
  let y0 = 0, t0 = 0, dy = 0, on = false, drag = false, fromTop = false;
  const start = (y, top) => { y0 = y; t0 = performance.now(); dy = 0; on = true; drag = false; fromTop = top; };
  const move = (y) => { if (!on) return false; dy = y - y0; if (!drag && dy > 8 && (fromTop || body.scrollTop <= 0)) { drag = true; sheet.classList.add('lk-drag'); } if (drag) { sheet.style.transform = 'translateY(' + Math.max(0, dy) + 'px)'; return true; } return false; };
  const end = () => { if (!on) return; on = false; sheet.classList.remove('lk-drag'); if (!drag) return; const v = dy / Math.max(1, performance.now() - t0); if (dy > 90 || (dy > 30 && v > 0.6)) closeLinks(); else sheet.style.transform = ''; drag = false; };
  for (const [el, top] of [[sheet.querySelector('.lk-top'), true], [body, false]]) {
    el.addEventListener('touchstart', (e) => { if (e.touches.length === 1 && !e.target.closest('.lk-close')) start(e.touches[0].clientY, top); else on = false; }, { passive: true });
    el.addEventListener('touchmove', (e) => { if (e.touches.length === 1 && move(e.touches[0].clientY) && e.cancelable) e.preventDefault(); }, { passive: false });
    el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  }
  const top = sheet.querySelector('.lk-top');
  top.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' || e.target.closest('.lk-close')) return; start(e.clientY, true); top.setPointerCapture(e.pointerId); });
  top.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') move(e.clientY); });
  top.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') end(); });
}

// ---- Pastille « Retour à … »
// Contraction : « à le » devient « au », « à les » devient « aux » (v1.0.10).
function retourTxt(court) {
  if (/^le /.test(court)) return 'Retour au ' + court.slice(3);
  if (/^les /.test(court)) return 'Retour aux ' + court.slice(4);
  return 'Retour à ' + court;
}
const RKEY = 'liens.retour.' + location.pathname;
let chipEl;
function placeChip(header) { if (!chipEl) return; const h = document.querySelector(header); chipEl.style.top = Math.max(8, (h ? h.getBoundingClientRect().bottom : 0) + 8) + 'px'; }
function renderRetour(header) {
  let r = null; try { r = JSON.parse(sessionStorage.getItem(RKEY) || 'null'); } catch { /* rien */ }
  if (!r || !D.applis[r.de] || r.de === APP) { chipEl?.remove(); chipEl = null; return; }
  if (!chipEl) { chipEl = document.createElement('div'); chipEl.className = 'lk-retour'; document.body.append(chipEl); }
  const ap = D.applis[r.de];
  chipEl.innerHTML = '<a class="lk-retour-a" href="' + esc(urlTo(r.de, r.retour)) + '">' + SVG(I.back, 18) + '<span class="lk-ico lk-' + r.de + '">' + APP_ICON[r.de](18) + '</span><span>' + esc(retourTxt(ap.court)) + '</span></a><button type="button" class="lk-retour-x" aria-label="' + esc('Masquer le retour') + '">' + SVG(I.x, 18) + '</button>';
  chipEl.querySelector('.lk-retour-x').onclick = () => { try { sessionStorage.removeItem(RKEY); } catch { /* rien */ } chipEl.remove(); chipEl = null; buzz(); };
  chipEl.querySelector('.lk-retour-a').onclick = () => { buzz(); try { sessionStorage.removeItem(RKEY); } catch { /* rien */ } };
  placeChip(header);
}
// Pastille de retour dans le flux (pour un tiroir modal ouvert par lien profond : la pastille fixe est alors inerte derrière).
export function retourInline() {
  let r = null; try { r = JSON.parse(sessionStorage.getItem(RKEY) || 'null'); } catch { /* rien */ }
  if (!r || !D.applis[r.de] || r.de === APP) return '';
  return '<div class="lk-retour lk-retour-in"><a class="lk-retour-a" href="' + esc(urlTo(r.de, r.retour)) + '">' + SVG(I.back, 18) + '<span class="lk-ico lk-' + r.de + '">' + APP_ICON[r.de](18) + '</span><span>' + esc(retourTxt(D.applis[r.de].court)) + '</span></a></div>';
}
// À appeler à chaque changement de hash : mémorise ?de=…&retour=… et affiche la pastille.
export function noteRetour(header) {
  const { params } = parseHash();
  if (params.get('de') && D.applis[params.get('de')]) { try { sessionStorage.setItem(RKEY, JSON.stringify({ de: params.get('de'), retour: params.get('retour') || '' })); } catch { /* rien */ } }
  renderRetour(header);
}
// Mise en évidence d'un élément atteint par lien profond.
export function highlight(el) {
  if (!el) return false;
  el.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
  el.classList.remove('lk-hl'); void el.offsetWidth; el.classList.add('lk-hl');
  setTimeout(() => el.classList.remove('lk-hl'), 2400);
  return true;
}

export function initLiens({ app, header = 'header' }) {
  APP = app;
  sheet = document.createElement('dialog'); sheet.className = 'lk-sheet'; sheet.id = 'lk-sheet'; sheet.setAttribute('aria-labelledby', 'lk-t');
  sheet.innerHTML = '<div class="lk-top"><span class="lk-grip" aria-hidden="true"></span><button type="button" class="lk-close" aria-label="Fermer">' + SVG(I.x, 22) + '</button></div><div class="lk-body"></div>';
  document.body.append(sheet); body = sheet.querySelector('.lk-body');
  sheet.querySelector('.lk-close').addEventListener('click', closeLinks);
  sheet.addEventListener('cancel', (e) => { e.preventDefault(); closeLinks(); });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeLinks(); });
  sheet.addEventListener('keydown', (e) => { if (e.key !== 'Escape') e.stopPropagation(); });
  sheet.addEventListener('close', () => { if (opener && opener.isConnected) opener.focus({ preventScroll: true }); opener = null; });
  initSwipe();
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lk], [data-lk-app]'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.lk) openLink(b.dataset.lk, b.dataset.lkFrom || '', b.dataset.lkList || ''); else openList(b.dataset.lkApp, b.dataset.lkFrom || '');
  }, true);
  addEventListener('resize', () => placeChip(header));
  noteRetour(header);
}
