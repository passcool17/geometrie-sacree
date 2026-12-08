import * as A from '../audio.js';
import { ICONS, seg, bindSeg, readSlot, $ } from '../ui.js';
import { convexHull, solidPoints, dualHull } from '../math.js';
// weight = share of the total duration
const STEPS = [
  { w: 1, t: 'Assieds-toi, le dos droit, les épaules relâchées. Pose le regard au centre de la figure, ou ferme les yeux.' },
  { w: 1.4, t: 'Suis le cercle doré : inspire 4 secondes, expire 6 secondes. Six respirations par minute.' },
  { w: 1.2, t: 'Imagine un tétraèdre doré autour de toi, pointe vers le haut, au-dessus de ta tête. Sa base passe sous tes genoux.' },
  { w: 1.2, t: 'Un second tétraèdre, vert-de-gris, pointe vers le bas, sous tes pieds. Les deux s’emboîtent : le tétraèdre étoilé.' },
  { w: 1.4, t: 'Laisse-les tourner doucement, en sens contraire. Ton souffle reste lent. Tu n’as rien à forcer.' },
  { w: 1.6, t: 'Autour, un tore : à l’inspiration, le flux monte par le centre, le long de la colonne ; à l’expiration, il redescend par l’extérieur.' },
  { w: 1.2, t: 'Pose ton mot d’intention au centre, là où les deux pointes se croisent. Répète-le une fois, sans effort.' },
  { w: 1, t: 'Laisse la figure s’effacer. Sens le poids du corps, les mains, le sol. Ouvre les yeux quand tu es prêt.' },
];
export function mount(root) {
  const S = { mins: 7, running: false, elapsed: 0, last: 0, step: -1, pad: null, breathT: null, raf: 0, wake: null, st: null, phase: 'in' };
  const word = localStorage.getItem('gs-intention') || 'ce que je veux voir grandir';
  root.innerHTML = `
  <header class="mod-head" data-enter><h1>Méditation Merkaba et tore</h1>
    <p class="lede">Une séance guidée à l’écran, sans voix. La nappe sonore est jouée en direct par ton téléphone : elle s’ouvre quand tu inspires et se referme quand tu expires.</p></header>
  <div class="mod-grid">
    <div class="stage">
      <div class="three" id="v"></div>
      <div class="stage-ctl">
        <div class="progress" aria-hidden="true"><i id="pg"></i></div>
        <p class="med-step" id="txt" aria-live="polite">Choisis une durée, puis commence. Mets des écouteurs si tu peux.</p>
        <div class="breath" id="br" aria-hidden="true"><i></i><span id="brt">Inspire 4 s · Expire 6 s</span></div>
        <div class="row">${seg('Durée', [['3', '3 min'], ['7', '7 min'], ['12', '12 min']], '7')}
          <button class="btn primary" id="go" type="button">${ICONS.play} Commencer</button>
          <button class="btn" id="stop" type="button">${ICONS.reset} Arrêter</button></div>
        <p class="ctl-label" id="rem" style="margin:0"></p>
      </div>
    </div>
    ${readSlot('', `<ul>
      <li>Le rythme est minuté par l’application : 4 secondes d’inspiration, 6 d’expiration, soit 6 cycles par minute. Tu peux le vérifier avec une montre.</li>
      <li>Une respiration lente, avec une expiration plus longue que l’inspiration, est une technique de détente répandue. Ce que tu ressens après se constate sur toi-même, séance après séance.</li>
      <li>Les deux tétraèdres sont ceux du module Solides : un tétraèdre et son dual, inscrits dans un cube.</li>
      <li>Ton mot d’intention vient du module Pentacles : « <span class="live" id="w"></span> ».</li>
    </ul>`, `<p>La méditation Merkaba (dans la forme popularisée par Drunvalo Melchizedek) voit les deux tétraèdres comme un véhicule de lumière qui tourne autour du corps, l’un masculin, l’autre féminin.</p>
      <p>Le tore est lu comme le champ du cœur et du corps : l’énergie monte par l’axe central et retombe en fontaine. Pour qui pratique le kundalini, c’est la même image que l’énergie qui monte le long de la colonne : on peut placer cette séance à la fin d’une série de kriyas, en relaxation.</p>
      <p class="note">Ces images servent à guider l’attention. Elles ne prétendent pas mesurer un champ.</p>`)}
  </div>`;
  $('#w', root).textContent = word;
  const txt = $('#txt', root), pg = $('#pg', root), br = $('#br', root), brt = $('#brt', root), rem = $('#rem', root), goBtn = $('#go', root);
  const total = () => S.mins * 60, wsum = STEPS.reduce((a, s) => a + s.w, 0);
  const stepAt = (sec) => { let acc = 0; for (let i = 0; i < STEPS.length; i++) { acc += (STEPS[i].w / wsum) * total(); if (sec < acc) return i; } return STEPS.length; };
  function breathe(phase) {
    S.phase = phase; br.className = 'breath ' + phase; brt.textContent = phase === 'in' ? 'Inspire… 4 s' : 'Expire… 6 s';
    S.pad?.breathe(phase, phase === 'in' ? 4 : 6);
    S.breathT = setTimeout(() => breathe(phase === 'in' ? 'out' : 'in'), phase === 'in' ? 4000 : 6000);
  }
  function tick(now) {
    if (!S.running) return;
    S.raf = requestAnimationFrame(tick);
    S.elapsed += (now - (S.last || now)) / 1000; S.last = now;
    const i = stepAt(S.elapsed);
    if (i >= STEPS.length) return finish();
    if (i !== S.step) { S.step = i; txt.textContent = STEPS[i].t; A.bell(i % 2 ? 392 : 261.63, { gain: 0.08 }); if (S.st) S.st.stageStep = i; }
    pg.style.width = `${(S.elapsed / total()) * 100}%`;
    const r = Math.max(0, total() - S.elapsed); rem.textContent = `Reste ${Math.floor(r / 60)} min ${String(Math.floor(r % 60)).padStart(2, '0')} s`;
  }
  async function start() {
    A.ensure(); if (S.running) return pause();
    S.running = true; S.last = 0; goBtn.innerHTML = `${ICONS.pause} Pause`;
    if (!S.pad) S.pad = A.pad([65.41, 98, 130.81, 164.81, 196], { gain: 0.11 });
    breathe('in'); S.raf = requestAnimationFrame(tick);
    try { S.wake = await navigator.wakeLock?.request('screen'); } catch { S.wake = null; }
  }
  function pause() { S.running = false; cancelAnimationFrame(S.raf); clearTimeout(S.breathT); goBtn.innerHTML = `${ICONS.play} Reprendre`; S.pad?.stop(); S.pad = null; S.wake?.release?.().catch(() => {}); S.wake = null; }
  function finish() { pause(); A.bell(196, { gain: 0.1, dur: 5 }); txt.textContent = 'Fin de la séance. Prends un moment avant de te lever.'; pg.style.width = '100%'; goBtn.innerHTML = `${ICONS.play} Recommencer`; S.elapsed = 0; S.step = -1; }
  function stop() { pause(); S.elapsed = 0; S.step = -1; pg.style.width = '0'; rem.textContent = ''; goBtn.innerHTML = `${ICONS.play} Commencer`; txt.textContent = 'Séance arrêtée. Tu peux recommencer quand tu veux.'; if (S.st) S.st.stageStep = 99; }
  goBtn.addEventListener('click', start); $('#stop', root).addEventListener('click', stop);
  bindSeg(root.querySelector('.seg'), (v) => { S.mins = +v; });
  // 3D: two counter-rotating tetrahedra + torus flow particles.
  (async () => {
    const { createStage, THREE } = await import('../stage3d.js');
    if (S.dead) return; const st = createStage($('#v', root), { dist: 6.4 }); S.st = st; st.state.auto = false; st.stageStep = 99;
    const mk = (h, color) => { const ep = []; h.edges.forEach(([a, b]) => ep.push(...h.points[a], ...h.points[b])); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ep, 3)); const grp = new THREE.Group(); grp.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 1 })));
      const pos = []; h.faces.forEach((f) => f.verts.slice(1, -1).forEach((_, i) => [f.verts[0], f.verts[i + 1], f.verts[i + 2]].forEach((k) => pos.push(...h.points[k])))); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.computeVertexNormals();
      grp.add(new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }))); grp.scale.setScalar(1.25); return grp; };
    const t = convexHull(solidPoints('tetra')), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(0, 1, 0));
    const up = mk(t, 0xdcb766), down = mk(dualHull(t), 0x74c4b2); up.quaternion.copy(q); down.quaternion.copy(q);
    const pUp = new THREE.Group(), pDown = new THREE.Group(); pUp.add(up); pDown.add(down); st.group.add(pUp, pDown);
    const N = 700, R = 1.9, r = 1.15, pos = new Float32Array(N * 3), seeds = [...Array(N)].map(() => [Math.random() * Math.PI * 2, Math.random() * Math.PI * 2, 0.6 + Math.random() * 0.8]);
    const pg2 = new THREE.BufferGeometry(); pg2.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(pg2, new THREE.PointsMaterial({ color: 0xf0d390, size: 0.035, transparent: true, opacity: 0.0, depthWrite: false })); st.group.add(pts);
    st.group.rotation.x = 0.18;
    st.onTick((dt, time) => {
      const s = st.stageStep, show = (i) => s === 99 || s >= i;
      const fade = (g, on) => g.children.forEach((c, j) => { const tgt = (on ? 1 : 0.18) * (j ? 0.12 : 1); c.material.opacity += (tgt - c.material.opacity) * Math.min(1, dt * 2); });
      fade(up, show(2)); fade(down, show(3));
      const spin = s === 99 || s >= 4 ? 1 : 0;
      pUp.rotation.y += dt * 0.25 * spin; pDown.rotation.y -= dt * 0.25 * spin;
      const breath = S.running ? (S.phase === 'in' ? 1 : 0) : 0.5; const k = 1 + 0.06 * Math.sin(time * (S.running ? 0.6 : 0.4));
      st.group.scale.setScalar(k);
      const target = s === 99 || s >= 5 ? 0.75 : 0.12; pts.material.opacity += (target - pts.material.opacity) * Math.min(1, dt * 1.5);
      for (let i = 0; i < N; i++) { const sd = seeds[i]; sd[1] += dt * 0.35 * sd[2] * (S.running && S.phase === 'out' ? 0.6 : 1); const u = sd[0] + time * 0.05, v = sd[1]; const rr = R + r * Math.cos(v); pos[i * 3] = rr * Math.cos(u) * 0.62; pos[i * 3 + 1] = -r * Math.sin(v) * 1.3; pos[i * 3 + 2] = rr * Math.sin(u) * 0.62; }
      pg2.attributes.position.needsUpdate = true; void breath;
    });
  })();
  return () => { S.dead = true; pause(); S.st?.dispose(); };
}
