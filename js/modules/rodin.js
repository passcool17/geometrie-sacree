import * as A from '../audio.js';
import { ICONS, seg, bindSeg, readSlot } from '../ui.js';
import { orbit, orbits, digitSum, digitalRoot, toBase } from '../math.js';
const F0 = 110; // digit n -> n-th harmonic of 110 Hz (la 2)
export function mount(root) {
  const S = { mult: 2, base: 10, n: 0, timer: null, path: [] };
  root.innerHTML = `
  <header class="mod-head" data-enter><h1>Cercle de Rodin</h1>
    <p class="lede">Neuf points sur un cercle. On double un nombre, on additionne ses chiffres jusqu’à n’en garder qu’un, et on trace un trait vers ce chiffre. Chaque chiffre sonne comme une harmonique : 1 est la note de base, 2 son octave, 3 la quinte au-dessus…</p></header>
  <div class="mod-grid">
    <div class="stage">
      <svg class="fig" id="fig" viewBox="0 0 400 400" role="img" aria-label="Cercle à points numérotés et tracé du cycle"></svg>
      <div class="stage-ctl">
        <div class="row"><span class="ctl-label">Multiplier par</span>${seg('Multiplicateur', [['2', '×2'], ['4', '×4'], ['5', '×5'], ['7', '×7'], ['3', '×3']], '2')}</div>
        <div class="row"><span class="ctl-label">Compter en</span>${seg('Base', [['10', 'base 10 (9 points)'], ['8', 'base 8 (7 points)'], ['13', 'base 13 (12 points)']], '10')}</div>
        <div class="row">
          <button class="btn primary" id="play" type="button">${ICONS.play} Lecture</button>
          <button class="btn" id="step" type="button">${ICONS.step} Pas suivant</button>
          <button class="btn" id="reset" type="button">${ICONS.reset} Recommencer</button>
        </div>
        <div class="scroll-x"><table class="tbl" aria-live="polite"><thead><tr><th>n</th><th id="th-pow">2ⁿ</th><th>somme des chiffres</th><th>chiffre final</th></tr></thead><tbody id="rows"></tbody></table></div>
      </div>
    </div>
    ${readSlot('', `<ul>
      <li>Avec ×2 en base 10, le tracé suit toujours <span class="live">1 → 2 → 4 → 8 → 7 → 5 → 1</span>. Le tableau le recalcule à chaque pas. Laisse tourner : le cycle revient tous les 6 pas, sans exception.</li>
      <li>Orbites trouvées pour ton choix : <span class="live" id="orbs"></span>.</li>
      <li>Avec ×5 on parcourt le même hexagone à l’envers. 3 et 6 s’échangent entre eux, et le dernier point ne bouge jamais.</li>
      <li>Pourquoi ? En base 10, 10 = 9 + 1, donc additionner les chiffres revient à garder le reste de la division par 9. Passe en base 8 : c’est le 7 qui joue le rôle du 9, avec deux triangles 1-2-4 et 3-6-5. Le « 9 » est la marque de la base, pas une propriété des nombres eux-mêmes.</li>
      <li>À l’oreille : 1, 2, 4 et 8 sont la même note, à l’octave. 7 et 5 n’en sont pas. Le cycle est un fait d’arithmétique, pas d’acoustique : écoute la cassure entre 8 et 7.</li>
    </ul>`, `<p>Pour Marko Rodin, le cycle 1-2-4-8-7-5 est le circuit de la matière et l’axe 3-6-9 la ligne de commande, le 9 représentant la source qui ne bouge pas. La bobine de Rodin enroule son fil selon ce motif autour d’un tore.</p>
      <p>Lu comme un symbole, c’est une image forte : un mouvement qui respire en six temps autour d’un centre stable.</p>
      <p class="note">La phrase « Si vous saviez la magnificence du 3, du 6 et du 9… » attribuée à Tesla circule beaucoup, mais aucune source d’époque fiable ne la confirme. La bobine de Rodin se bobine réellement ; les promesses d’énergie libre, elles, n’ont pas été démontrées.</p>`)}
  </div>`;
  const fig = root.querySelector('#fig'), rows = root.querySelector('#rows'), orbsEl = root.querySelector('#orbs');
  const playBtn = root.querySelector('#play');
  const C = 200, R = 150;
  // invisible touch disc: at least 44 px on screen (viewBox 400 units)
  const hitR = () => Math.max(24, (44 * 400) / Math.max(1, fig.getBoundingClientRect().width) / 2);
  const pos = (d) => { const m = S.base - 1, ang = (-90 + (d % m) * (360 / m)) * Math.PI / 180; return [C + R * Math.cos(ang), C + R * Math.sin(ang)]; };
  function draw() {
    const m = S.base - 1, os = orbits(S.mult, S.base);
    orbsEl.textContent = os.map((o) => '(' + o.path.join(' ') + ')' + (o.returnsTo !== o.path[0] ? ` puis boucle sur ${o.returnsTo}` : '')).join('  ');
    const nodes = [...Array(m)].map((_, i) => i + 1).map((d) => { const [x, y] = pos(d); const lx = C + (R + 24) * (x - C) / R, ly = C + (R + 24) * (y - C) / R; return `<g class="node" data-d="${d}" tabindex="0" role="button" aria-label="Partir de ${d}"><circle class="hit" cx="${x}" cy="${y}" r="${hitR()}"/><circle cx="${x}" cy="${y}" r="16" fill="#11151a" stroke="rgba(236,228,212,.4)"/><text x="${lx}" y="${ly + 5}" text-anchor="middle" font-family="Fraunces" font-size="17" fill="#ece4d4">${d}</text><circle cx="${x}" cy="${y}" r="5" fill="${d === m ? '#dcb766' : d % 3 === 0 && m === 9 ? '#e0937f' : '#74c4b2'}"/></g>`; }).join('');
    const pts = S.path.map(pos);
    const poly = pts.length > 1 ? `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#dcb766" stroke-width="2.2" stroke-linejoin="round" opacity=".9"/>` : '';
    const head = pts.length ? `<circle cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="11" fill="none" stroke="#f0d390" stroke-width="2"/>` : '';
    fig.innerHTML = `<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="rgba(236,228,212,.18)"/>${poly}${head}${nodes}`;
  }
  function value(n) { return BigInt(S.mult) ** BigInt(n); }
  function step(sound = true) {
    const v = value(S.n), d = digitalRoot(v, S.base), ds = digitSum(v, S.base);
    S.path.push(d);
    const tr = document.createElement('tr');
    const vs = S.base === 10 ? v.toString() : `${toBase(v, S.base)}₍${S.base}₎`;
    tr.innerHTML = `<td>${S.n}</td><td>${vs.length > 22 ? vs.slice(0, 10) + '…' + vs.slice(-8) : vs}</td><td>${ds}</td><td class="live">${d}</td>`;
    rows.prepend(tr); while (rows.children.length > 8) rows.lastChild.remove();
    if (sound) A.pluck(F0 * d, { gain: 0.22 });
    S.n++; draw();
    if (S.n >= 120) stop();
  }
  function reset() { stop(); S.n = 0; S.path = []; rows.innerHTML = ''; root.querySelector('#th-pow').textContent = `${S.mult}ⁿ`; draw(); }
  function stop() { clearInterval(S.timer); S.timer = null; playBtn.innerHTML = `${ICONS.play} Lecture`; }
  playBtn.addEventListener('click', () => { A.ensure(); if (S.timer) return stop(); step(); S.timer = setInterval(step, 620); playBtn.innerHTML = `${ICONS.pause} Pause`; });
  root.querySelector('#step').addEventListener('click', () => { A.ensure(); stop(); step(); });
  root.querySelector('#reset').addEventListener('click', reset);
  const [segM, segB] = root.querySelectorAll('.seg');
  bindSeg(segM, (v) => { S.mult = +v; reset(); });
  bindSeg(segB, (v) => { S.base = +v; reset(); });
  const pick = (g) => { const d = +g.dataset.d; A.ensure(); stop(); const o = orbit(S.mult, d, S.base); o.path.forEach((x, i) => A.pluck(F0 * x, { when: i * 0.22, gain: 0.2 })); S.path = [...o.path, o.returnsTo]; draw(); };
  fig.addEventListener('click', (e) => { const g = e.target.closest('.node'); if (g) pick(g); });
  fig.addEventListener('keydown', (e) => { const g = e.target.closest('.node'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g); } });
  reset();
  return () => stop();
}
