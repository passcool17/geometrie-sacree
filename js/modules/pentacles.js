import * as A from '../audio.js';
import { ICONS, seg, bindSeg, readSlot, fmt, $ } from '../ui.js';
import { PHI } from '../math.js';
const C = 200, R = 110, deg = (d) => (d * Math.PI) / 180;
const at = (r, a, cx = C, cy = C) => [cx + r * Math.cos(deg(a)), cy + r * Math.sin(deg(a))];
const f2 = (p) => p.map((v) => v.toFixed(2)).join(' ');
const line = (a, b, cls = 'ln') => `<path class="${cls}" d="M${f2(a)}L${f2(b)}"/>`;
const circ = (c, r, cls = 'cc') => `<path class="${cls}" d="M${f2([c[0] + r, c[1]])}A${r} ${r} 0 1 1 ${f2([c[0] - r, c[1]])}A${r} ${r} 0 1 1 ${f2([c[0] + r, c[1]])}"/>`;
const dot = (p, cls = 'pt') => `<circle class="${cls}" cx="${p[0].toFixed(2)}" cy="${p[1].toFixed(2)}" r="3.4"/>`;
function hexSteps() {
  const Rh = 72, hx = [...Array(6)].map((_, k) => at(Rh, -90 + 60 * k)), ox = [...Array(6)].map((_, k) => at(Rh * Math.sqrt(3), -60 + 60 * k));
  return [
    { t: 'Un cercle. Pointe du compas au centre, ouverture quelconque.', s: [circ([C, C], Rh), dot([C, C])], snd: 'c' },
    { t: 'Sans changer l’ouverture, pique sur le bord : le deuxième cercle passe par le centre. La lentille au milieu s’appelle vesica piscis.', s: [circ(hx[0], Rh), dot(hx[0])], snd: 'c' },
    { t: 'Continue de point en point : l’ouverture du compas fait exactement 6 pas autour du cercle. C’est la graine de vie.', s: hx.slice(1).map((p) => circ(p, Rh)).concat(hx.slice(1).map((p) => dot(p))), snd: 'c' },
    { t: 'Les cercles voisins se croisent en six points extérieurs. Règle : relie-en un sur deux. Un triangle équilatéral.', s: ox.map((p) => dot(p, 'pt g')).concat([0, 2, 4].map((i, k, a) => line(ox[i], ox[a[(k + 1) % 3]], 'ln g'))), snd: 'l' },
    { t: 'Relie les trois autres : un second triangle, retourné. L’hexagramme. C’est aussi l’ombre du tétraèdre étoilé vu selon la diagonale du cube.', s: [1, 3, 5].map((i, k, a) => line(ox[i], ox[a[(k + 1) % 3]], 'ln v')), snd: 'l' },
    { t: 'Le cadre du pentacle : un double cercle et une bande où l’on écrit. Tape ton mot d’intention plus bas.', s: frame(), snd: 'c' },
  ];
}
function pentSteps() {
  const A0 = at(R, -90), B = at(R, 0), Wp = at(R, 180), M = [(C + B[0]) / 2, C];
  const rMA = Math.hypot(A0[0] - M[0], A0[1] - M[1]), Pp = [M[0] - rMA, C];
  const side = Math.hypot(A0[0] - Pp[0], A0[1] - Pp[1]);
  const pv = [...Array(5)].map((_, k) => at(R, -90 + 72 * k));
  return [
    { t: 'Un cercle et deux diamètres perpendiculaires (règle et compas).', s: [circ([C, C], R), line(at(R, -90), at(R, 90), 'ln f'), line(Wp, B, 'ln f'), dot([C, C])], snd: 'c' },
    { t: 'Le milieu M du rayon de droite (avec le compas, on trace la médiatrice).', s: [dot(M), `<text x="${M[0] + 6}" y="${C - 8}" class="lab">M</text>`], snd: 'l' },
    { t: 'Compas en M, ouverture jusqu’au sommet A : l’arc coupe le diamètre en P. La distance AP est le côté du pentagone (méthode de Ptolémée).', s: [`<path class="cc" d="M${f2(A0)}A${rMA} ${rMA} 0 0 0 ${f2(Pp)}"/>`, dot(Pp), `<text x="${Pp[0] - 4}" y="${C - 8}" class="lab">P</text>`, `<text x="${A0[0] + 8}" y="${A0[1] - 6}" class="lab">A</text>`, line(A0, Pp, 'ln g')], snd: 'c' },
    { t: 'Reporte AP au compas tout autour : il tombe 5 fois pile. Voici les sommets du pentagone.', s: pv.map((p) => dot(p, 'pt g')).concat(pv.map((p, k) => line(p, pv[(k + 1) % 5], 'ln f'))), snd: 'c', fact: `AP mesuré = ${fmt(side / R, 4)} × rayon ; théorie 2 sin 36° = ${fmt(2 * Math.sin(deg(36)), 4)}` },
    { t: 'Relie un sommet sur deux : le pentagramme. Diagonale ÷ côté = le nombre d’or.', s: pv.map((p, k) => line(p, pv[(k + 2) % 5], 'ln v')), snd: 'l', fact: `diagonale ÷ côté mesuré = ${fmt(Math.hypot(pv[0][0] - pv[2][0], pv[0][1] - pv[2][1]) / Math.hypot(pv[0][0] - pv[1][0], pv[0][1] - pv[1][1]), 4)} ; φ = ${fmt(PHI, 4)}` },
    { t: 'Le cadre du pentacle : un double cercle et une bande où l’on écrit. Tape ton mot d’intention plus bas.', s: frame(), snd: 'c' },
  ];
}
function frame() {
  const r1 = 150, r2 = 178, ticks = [...Array(36)].map((_, k) => line(at(r1, k * 10), at(r1 + 6, k * 10), 'ln tk'));
  return [circ([C, C], r1, 'cc fr'), circ([C, C], r2, 'cc fr'), ...ticks, `<path id="band" fill="none" d="M${f2(at(164, 180))}A164 164 0 1 1 ${f2(at(164, 0))}A164 164 0 1 1 ${f2(at(164, 180))}"/>`, `<text class="band"><textPath href="#band" startOffset="0" id="bandtxt"></textPath></text>`];
}
export function mount(root) {
  const saved = localStorage.getItem('gs-intention') || 'ce que je veux voir grandir';
  const S = { fig: 'hex', i: 0, steps: hexSteps(), timer: null, pad: null, bt: null };
  root.innerHTML = `
  <header class="mod-head" data-enter><h1>Pentacles de Salomon</h1>
    <p class="lede">Les pentacles de la Clavicule de Salomon sont des figures tracées dans un cercle, entourées d’une bande d’inscription. Leur géométrie se construit avec deux outils seulement : la règle et le compas. Trace-les pas à pas, chaque geste a son son.</p></header>
  <div class="mod-grid">
    <div class="stage">
      <svg class="fig pent" id="fig" viewBox="0 0 400 400" role="img" aria-label="Construction à la règle et au compas"></svg>
      <div class="stage-ctl">
        <div class="row">${seg('Figure', [['hex', 'Hexagramme'], ['pent', 'Pentagramme']], 'hex')}</div>
        <p id="cap" aria-live="polite" style="margin:0;min-height:3.2em"></p>
        <p id="fact" class="live" style="margin:0;min-height:1.4em"></p>
        <div class="row">
          <button class="btn" id="prev" type="button">${ICONS.back} Précédente</button>
          <button class="btn primary" id="next" type="button">${ICONS.step} Étape suivante</button>
          <button class="btn" id="all" type="button">Tout tracer</button>
          <button class="btn" id="focus" type="button">${ICONS.moon} Mode focalisation</button>
        </div>
        <label for="intent" class="ctl-label">Ton mot d’intention (bande extérieure, gardé sur cet appareil)</label>
        <input type="text" id="intent" maxlength="48" value="" autocomplete="off">
      </div>
    </div>
    ${readSlot('', `<ul>
      <li>L’ouverture du compas fait exactement six pas autour du cercle : le rayon tient six fois sur le bord. C’est pour cela que l’hexagone et l’hexagramme sortent seuls du compas.</li>
      <li>La construction de Ptolémée donne le côté du pentagone : l’application le mesure sur le dessin et le compare à la théorie (étape 4).</li>
      <li>Dans le pentagramme, diagonale ÷ côté = φ ≈ 1,618, le nombre d’or, mesuré sur la figure à l’étape 5.</li>
      <li>Liens vérifiables : l’hexagramme est l’ombre du tétraèdre étoilé (module Solides, « Vue selon la diagonale »). Le nombre d’or du pentagramme est aussi dans les coordonnées du dodécaèdre et de l’icosaèdre. Fais tourner un cercle autour d’une droite qui touche son bord : tu obtiens un tore.</li>
    </ul>
    <div class="more" style="margin-top:var(--s5);padding-top:var(--s4)"><div>
      <h3>Le manuscrit</h3>
      <p>BnF, <i>Français 14783</i> : « Clavicule de Salamon (sic), mise de latin en françois et rangée selon l’ordre des matières… ». Papier, 142 pages, 220 × 140 mm, reliure de maroquin rouge au chiffre de Philippe de Béthune. La collection des Béthune est entrée à la Bibliothèque royale en 1662.</p>
      <p>Le catalogue de Gallica le date du XV<sup>e</sup> siècle. D’autres notices (IRHT) le placent au XVI<sup>e</sup>, et l’historien Robert Mathiesen juge une date aussi ancienne difficile à concilier avec l’histoire du texte français. La date reste donc à discuter.</p>
      <p><a href="https://gallica.bnf.fr/ark:/12148/btv1b10855360r/f2.item" target="_blank" rel="noopener">Feuilleter le manuscrit sur Gallica</a></p>
    </div></div>`, `<p>Dans la tradition de la Clavicule, chaque pentacle est un talisman : une figure, des noms et des versets inscrits dans la bande, tracés à un moment choisi, pour une intention précise.</p>
      <p>On peut y lire la géométrie comme une grammaire de l’intention : le cercle délimite, la figure centrale donne la forme, la bande nomme. Le même ordre se retrouve dans la Merkaba (deux triangles qui s’unissent), dans les solides (la forme qui contient) et dans le tore (le mouvement qui revient).</p>
      <p>Utilisé comme support de focalisation, le pentacle tracé de sa main fixe l’attention : c’est l’usage proposé ici, avec le mode focalisation.</p>
      <p class="note">L’efficacité magique des pentacles est une affaire de croyance ; leur construction géométrique, elle, se refait et se vérifie.</p>`)}
  </div>
  <div class="focus-ov" id="ov" hidden role="dialog" aria-modal="true" aria-label="Mode focalisation"><button class="icon-btn" id="ovx" type="button" aria-label="Quitter le mode focalisation">${ICONS.close}</button><svg viewBox="0 0 400 400" class="pent" id="ovfig" aria-hidden="true"></svg><div class="ring" id="ring"></div><p class="cap" id="ovcap">Regarde le centre.</p></div>`;
  const fig = $('#fig', root), cap = $('#cap', root), fact = $('#fact', root), intent = $('#intent', root);
  intent.value = saved;
  const style = `<style>.pent .cc{fill:none;stroke:rgba(236,228,212,.55);stroke-width:1.2}.pent .cc.fr{stroke:#dcb766;stroke-width:1.4}.pent .ln{fill:none;stroke:#ece4d4;stroke-width:1.6;stroke-linecap:round}.pent .ln.g{stroke:#dcb766;stroke-width:2.4}.pent .ln.v{stroke:#74c4b2;stroke-width:2.4}.pent .ln.f{stroke:rgba(236,228,212,.35);stroke-width:1}.pent .ln.tk{stroke:rgba(220,183,102,.6);stroke-width:1}.pent .pt{fill:#ece4d4}.pent .pt.g{fill:#dcb766}.pent .lab{fill:#b5ab98;font:14px Inter}.pent .band{fill:#f0d390;font:500 17px Fraunces;letter-spacing:.12em}</style>`;
  function render(animate) {
    const shown = S.steps.slice(0, S.i + 1);
    fig.innerHTML = style + shown.map((st, k) => `<g data-k="${k}">${st.s.join('')}</g>`).join('');
    const tp = fig.querySelector('#bandtxt'); if (tp) tp.textContent = bandText();
    cap.textContent = `${S.i + 1} / ${S.steps.length} — ${S.steps[S.i].t}`;
    fact.textContent = shown.map((s) => s.fact).filter(Boolean).at(-1) || '';
    if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fig.querySelectorAll(`g[data-k="${S.i}"] path:not(#band)`).forEach((p, j) => { const L = p.getTotalLength(); p.animate([{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 900, delay: j * 160, easing: 'cubic-bezier(.16,1,.3,1)' }); });
    }
    $('#prev', root).disabled = S.i === 0; $('#next', root).disabled = S.i >= S.steps.length - 1;
  }
  const bandText = () => { const w = (intent.value.trim() || ' ').toUpperCase(); return `${w} · ${w} · ${w} · `.slice(0, 110); };
  function snd(st, k = 0) { if (st.snd === 'c') A.tone(196 * (1 + k * 0.125), { dur: 0.9, glideTo: 293.66 * (1 + k * 0.125), gain: 0.1, type: 'sine', attack: 0.05, release: 0.6 }); else A.pluck(392 * (1 + 0.25 * (k % 3)), { gain: 0.2 }); }
  $('#next', root).addEventListener('click', () => { A.ensure(); if (S.i < S.steps.length - 1) { S.i++; render(true); snd(S.steps[S.i], S.i); } });
  $('#prev', root).addEventListener('click', () => { if (S.i > 0) { S.i--; render(false); } });
  $('#all', root).addEventListener('click', () => { A.ensure(); const go = () => { if (S.i < S.steps.length - 1) { S.i++; render(true); snd(S.steps[S.i], S.i); S.timer = setTimeout(go, 1100); } }; clearTimeout(S.timer); S.i = 0; render(true); snd(S.steps[0]); S.timer = setTimeout(go, 1100); });
  bindSeg(root.querySelector('.seg'), (v) => { clearTimeout(S.timer); S.fig = v; S.steps = v === 'hex' ? hexSteps() : pentSteps(); S.i = 0; render(true); });
  intent.addEventListener('input', () => { localStorage.setItem('gs-intention', intent.value); const tp = fig.querySelector('#bandtxt'); if (tp) tp.textContent = bandText(); });
  // Focus mode: whole figure, slow rotation, breathing ring 4 s in / 6 s out, soft generated drone.
  const ov = $('#ov', root), ring = $('#ring', root), ovcap = $('#ovcap', root);
  let lastFocus = null;
  function openFocus() {
    A.ensure(); lastFocus = document.activeElement;
    const all = S.steps.map((s) => s.s.join('')).join('');
    $('#ovfig', root).innerHTML = style + all; const tp = $('#ovfig', root).querySelector('#bandtxt'); if (tp) tp.textContent = bandText();
    ov.hidden = false; $('#ovx', root).focus();
    S.pad = A.pad([98, 146.83, 196, 246.94], { gain: 0.09 });
    const cycle = (phase) => { ring.className = 'ring ' + phase; ovcap.textContent = phase === 'in' ? 'Inspire… (4 s)' : 'Expire… (6 s)'; S.pad?.breathe(phase, phase === 'in' ? 4 : 6); S.bt = setTimeout(() => cycle(phase === 'in' ? 'out' : 'in'), phase === 'in' ? 4000 : 6000); };
    cycle('in');
  }
  function closeFocus() { ov.hidden = true; clearTimeout(S.bt); S.pad?.stop(); S.pad = null; lastFocus?.focus(); }
  $('#focus', root).addEventListener('click', openFocus);
  $('#ovx', root).addEventListener('click', closeFocus);
  ov.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeFocus(); if (e.key === 'Tab') { e.preventDefault(); $('#ovx', root).focus(); } });
  render(false);
  return () => { clearTimeout(S.timer); clearTimeout(S.bt); S.pad?.stop(); };
}
