import * as A from './audio.js';
import { ICONS, $, toast } from './ui.js';
import { initLiens, section as lkSection, constellation, parseHash, noteRetour, highlight } from './liens.js';
export const VERSION = '0.1.2';
const G = 'fill="none" stroke="currentColor" stroke-width="1.3"';
export const MODS = [
  { id: 'rodin', t: 'Cercle de Rodin', s: 'Neuf points, un doublement, un cycle qu’on voit et qu’on entend.', g: `<svg class="g" viewBox="0 0 48 48" ${G} aria-hidden="true"><circle cx="24" cy="24" r="19" stroke="#dcb766"/><path d="M36.2 9.4 42.7 27.3 33.5 40.5 14.5 40.5 5.3 27.3 11.8 9.4Z" stroke="#74c4b2"/><path d="M24 5v38" stroke-dasharray="2 3"/></svg>` },
  { id: 'tore', t: 'Tore musical', s: 'Une grille d’accords hexagonale qui se referme en beignet.', g: `<svg class="g" viewBox="0 0 48 48" ${G} aria-hidden="true"><ellipse cx="24" cy="24" rx="20" ry="11" stroke="#dcb766"/><path d="M14 23c5 5 15 5 20 0M16.5 25c4-3 11-3 15 0" stroke="#74c4b2"/></svg>` },
  { id: 'solides', t: 'Merkaba et solides de Platon', s: 'Cinq solides, leurs duals, le tétraèdre étoilé dans le cube, la grille de 64.', g: `<svg class="g" viewBox="0 0 48 48" ${G} aria-hidden="true"><path d="M24 4 41 33H7Z" stroke="#dcb766"/><path d="M24 44 7 15h34Z" stroke="#74c4b2"/></svg>` },
  { id: 'pentacles', t: 'Pentacles de Salomon', s: 'Règle et compas, le manuscrit de la BnF, la bande où l’on écrit son intention.', g: `<svg class="g" viewBox="0 0 48 48" ${G} aria-hidden="true"><circle cx="24" cy="24" r="20" stroke="#dcb766"/><circle cx="24" cy="24" r="16"/><path d="M24 9.5 32.5 35.7 10.2 19.5h27.6L15.5 35.7Z" stroke="#74c4b2"/></svg>` },
  { id: 'lettres', t: 'THEATRE · EARTH · HEART · AETHER', s: 'Compter les lettres, déplacer les tuiles, entendre les anagrammes.', g: `<svg class="g" viewBox="0 0 48 48" ${G} aria-hidden="true"><rect x="4" y="15" width="11" height="14" rx="2" stroke="#dcb766"/><rect x="18.5" y="15" width="11" height="14" rx="2"/><rect x="33" y="15" width="11" height="14" rx="2" stroke="#74c4b2"/><path d="M9.5 33c4 6 25 6 29 0" stroke-dasharray="2 3"/></svg>` },
  { id: 'tunnel', t: 'Onde, barrière et vide', s: 'L’effet tunnel qui fait briller le Soleil, et la pression du vide (Casimir).', g: `<svg class="g" viewBox="0 0 48 48" ${G} aria-hidden="true"><path d="M2 26c3-9 6 9 9 0s6 9 9 0" stroke="#dcb766"/><rect x="21" y="12" width="6" height="26" rx="1"/><path d="M28 25c3-3 5 3 8 0s5 3 8 0" stroke="#74c4b2"/></svg>` },
  { id: 'meditation', t: 'Méditation Merkaba et tore', s: 'Étapes minutées, respiration lente, nappe sonore générée en direct.', g: `<svg class="g" viewBox="0 0 48 48" ${G} aria-hidden="true"><circle cx="24" cy="24" r="6" stroke="#dcb766"/><circle cx="24" cy="24" r="13"/><circle cx="24" cy="24" r="20" stroke="#74c4b2" stroke-dasharray="2 4"/></svg>` },
  { id: 'conclusion', t: 'Conclusion pratique', s: 'Ce qu’on en garde, et cinq façons de l’appliquer dès cette semaine.', g: `<svg class="g" viewBox="0 0 48 48" ${G} aria-hidden="true"><path d="M8 40V16l16-10 16 10v24" stroke="#dcb766"/><path d="M17 40V26h14v14" stroke="#74c4b2"/></svg>` },
];
const main = $('#main'), nav = $('#nav');
nav.innerHTML = MODS.map((m) => `<a href="#/${m.id}" data-id="${m.id}">${m.id === 'lettres' ? 'Lettres' : m.id === 'tunnel' ? 'Effet tunnel' : m.t.replace(' de Platon', '').replace(' de Salomon', '')}</a>`).join('');
$('#ver').textContent = 'v' + VERSION;

// Sound toggle
const muteBtn = $('#mute');
const paintMute = (m) => { muteBtn.innerHTML = m ? ICONS.mute : ICONS.sound; muteBtn.setAttribute('aria-pressed', String(m)); muteBtn.setAttribute('aria-label', m ? 'Rétablir le son' : 'Couper le son'); };
paintMute(A.isMuted()); A.onMute(paintMute);
muteBtn.addEventListener('click', () => { A.ensure(); A.setMuted(!A.isMuted()); toast(A.isMuted() ? 'Son coupé' : 'Son activé'); });
// Any first touch is a user gesture: the audio context may start then (never before).
window.addEventListener('pointerdown', () => A.ensure(), { once: true, capture: true });

function home() {
  main.innerHTML = `
  <section class="hero">
    <div data-enter>
      <h1>Géométrie sacrée, <em>ce qui se confirme</em></h1>
      <p class="lede">Des figures, des nombres et des sons que tu peux manipuler, entendre et vérifier toi-même. La lecture symbolique est posée à côté, honnêtement, pour ce qu’elle est.</p>
      <div class="row"><a class="btn primary" href="#/rodin" id="go">${ICONS.play} Commencer, avec le son</a><a class="btn" href="#/conclusion">Aller à la conclusion</a></div>
    </div>
    <div class="hero-fig" aria-hidden="true">${heroSvg()}</div>
  </section>
  <section class="howto">
    <div class="c"><h2>Ce qui se confirme</h2><p>Ce que la figure, le calcul ou l’oreille montrent quand tu touches les commandes : un cycle qui revient, une note qui bat, un compte de lettres, une onde qui passe. Tu n’as besoin de croire personne : refais le geste et regarde.</p></div>
    <div class="s"><h2>Lecture symbolique</h2><p>Ce que les traditions, Marko Rodin, la Merkaba, la Clavicule de Salomon ou les posts que tu as partagés voient dans ces formes. C’est une manière de donner du sens et de diriger l’attention. Elle est présentée comme telle, sans moquerie et sans la faire passer pour une mesure.</p></div>
  </section>
  <ol class="toc">${MODS.map((m) => `<li><a href="#/${m.id}">${m.g}<div><b>${m.t}</b><span>${m.s}</span></div>${ICONS.arrow}</a></li>`).join('')}</ol>`;
  $('#go').addEventListener('click', () => A.ensure());
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) animateHero();
  return () => {};
}
function heroSvg() {
  const c = 200, R = 80, at = (r, k) => [c + r * Math.cos((-90 + 60 * k) * Math.PI / 180), c + r * Math.sin((-90 + 60 * k) * Math.PI / 180)];
  const pts = [...Array(6)].map((_, k) => at(R, k)), big = [...Array(6)].map((_, k) => at(2 * R, k));
  const circles = [`<circle cx="${c}" cy="${c}" r="${R}"/>`, ...pts.map(([x, y]) => `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${R}"/>`)].join('');
  const tri = (ix) => `M${ix.map((i) => big[i].map((v) => v.toFixed(2)).join(' ')).join('L')}Z`;
  return `<svg viewBox="0 0 400 400" class="hero-svg"><g fill="none" stroke-linecap="round">
    <g class="h-c" stroke="rgba(236,228,212,.28)" stroke-width="1">${circles}</g>
    <circle class="h-o" cx="${c}" cy="${c}" r="${2 * R}" stroke="rgba(220,183,102,.45)" stroke-width="1"/>
    <path class="h-t" d="${tri([0, 2, 4])}" stroke="#dcb766" stroke-width="2"/>
    <path class="h-t" d="${tri([1, 3, 5])}" stroke="#74c4b2" stroke-width="2"/>
    ${[...pts, ...big].map(([x, y]) => `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="3.2" fill="#ece4d4" stroke="none"/>`).join('')}
    <circle cx="${c}" cy="${c}" r="3.2" fill="#dcb766" stroke="none"/></g></svg>`;
}
function animateHero() {
  const parts = [...main.querySelectorAll('.hero-svg .h-c circle, .hero-svg .h-o, .hero-svg .h-t')];
  parts.forEach((p, i) => {
    const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
    p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1400, delay: 200 + i * 220, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
  });
}

let cleanup = () => {};
async function route() {
  const id = (location.hash.match(/^#\/([a-z]+)/) || [])[1] || '';
  try { cleanup(); } catch (e) { console.warn(e); }
  cleanup = () => {};
  nav.querySelectorAll('a').forEach((a) => (a.dataset.id === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  nav.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  window.scrollTo(0, 0);
  const mod = MODS.find((m) => m.id === id);
  if (!mod) { document.title = 'Géométrie sacrée · ce qui se confirme'; cleanup = home(); main.insertAdjacentHTML('beforeend', lkSection('accueil', 'liens-accueil') + constellation('accueil')); deep(''); return; }
  document.title = `${mod.t} · Géométrie sacrée`;
  main.innerHTML = `<p class="num" role="status" style="color:var(--muted)">Chargement du module…</p>`;
  try {
    const m = await import(`./modules/${id}.js`);
    main.innerHTML = '';
    cleanup = m.mount(main, { mods: MODS, mod }) || (() => {});
    main.insertAdjacentHTML('beforeend', lkSection(id, 'liens-' + id) + (id === 'conclusion' ? constellation('conclusion') : ''));
    const i = MODS.indexOf(mod), prev = MODS[i - 1], next = MODS[i + 1];
    main.insertAdjacentHTML('beforeend', `<nav class="next" aria-label="Module suivant">${prev ? `<a class="btn" href="#/${prev.id}">← ${prev.t}</a>` : '<a class="btn" href="#/">← Accueil</a>'}${next ? `<a class="btn primary" href="#/${next.id}">${next.t} →</a>` : ''}</nav>`);
    main.focus({ preventScroll: true });
    deep(id);
  } catch (e) {
    console.error(e);
    main.innerHTML = `<p class="err" role="alert">Ce module n’a pas pu se charger (${String(e.message || e).slice(0, 120)}). Vérifie la connexion puis réessaie.</p><button class="btn" id="retry">${ICONS.reset} Réessayer</button>`;
    $('#retry').addEventListener('click', route);
  }
}
// Lien profond : #/<module>[/liens][?de=<appli>&retour=<élément>] ; pastille de retour vers l'autre appli.
function deep(id) {
  noteRetour('header.bar');
  if (parseHash().parts[1] === 'liens') highlight(document.getElementById('liens-' + (id || 'accueil')));
}
initLiens({ app: 'gs', header: 'header.bar' });
window.addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
