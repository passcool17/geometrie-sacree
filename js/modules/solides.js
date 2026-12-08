import * as A from '../audio.js';
import { ICONS, seg, bindSeg, readSlot, fmt } from '../ui.js';
import { convexHull, solidPoints, dualHull, faceAngleSumDeg, digitalRoot, grid64, midiToFreq } from '../math.js';
const NAMES = { tetra: 'Tétraèdre', cube: 'Cube', octa: 'Octaèdre', dodeca: 'Dodécaèdre', icosa: 'Icosaèdre', merkaba: 'Tétraèdre étoilé (Merkaba)', g64: 'Grille de 64 tétraèdres' };
const DUAL = { tetra: 'un autre tétraèdre', cube: 'l’octaèdre', octa: 'le cube', dodeca: 'l’icosaèdre', icosa: 'le dodécaèdre' };
const PENTA = [0, 2, 4, 7, 9]; // gamme pentatonique
export function mount(root) {
  let dead = false;
  const S = { solid: 'merkaba', dual: false, cube: true, unit: 'deg', built: null, st: null, count: null, anim: null };
  root.innerHTML = `
  <header class="mod-head" data-enter><h1>Merkaba et solides de Platon</h1>
    <p class="lede">Fais tourner chaque solide du doigt. Touche-le pour l’entendre : chaque sommet donne une note, plus haute quand le sommet est plus haut à l’écran. Tourne-le, la mélodie change.</p></header>
  <div class="mod-grid">
    <div class="stage">
      <div class="three" id="v"><span class="stage-hint">Glisse pour tourner · touche pour écouter</span></div>
      <div class="stage-ctl">
        <div class="row">${seg('Solide', Object.entries(NAMES).map(([k, v]) => [k, v.replace(' (Merkaba)', '').replace('Grille de 64 tétraèdres', '64 tétraèdres')]), 'merkaba')}</div>
        <div class="row" id="opts"></div>
      </div>
    </div>
    ${readSlot('', `<div class="readout" aria-live="polite" style="margin-bottom:var(--s4)">
        <div><b id="o-v">—</b><span>sommets S</span></div><div><b id="o-e">—</b><span>arêtes A</span></div><div><b id="o-f">—</b><span>faces F</span></div><div><b id="o-x">—</b><span>S − A + F</span></div>
      </div>
      <div id="o-ang" style="margin-bottom:var(--s4)"></div>
      <ul id="facts"></ul>`, `<div id="sym"></div>`)}
  </div>`;
  const opts = root.querySelector('#opts'), facts = root.querySelector('#facts'), sym = root.querySelector('#sym'), host = root.querySelector('#v');
  let THREE, st;
  const mat = (color, opacity) => new THREE.MeshStandardMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, roughness: 0.5, metalness: 0.15, flatShading: true });
  function meshOf(h, color, opacity = 0.26) {
    const pos = [];
    h.faces.forEach((f) => { for (let i = 1; i < f.verts.length - 1; i++) [f.verts[0], f.verts[i], f.verts[i + 1]].forEach((k) => pos.push(...h.points[k])); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, mat(color, opacity)));
    const ep = []; h.edges.forEach(([a, b]) => ep.push(...h.points[a], ...h.points[b]));
    const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(ep, 3));
    grp.add(new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color })));
    return grp;
  }
  const verts = (P, color) => { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color }), P.length); const m4 = new THREE.Matrix4(); P.forEach((p, i) => m.setMatrixAt(i, m4.makeTranslation(p[0], p[1], p[2]))); return m; };
  function clear() { cancelAnimationFrame(S.anim); while (st.group.children.length) { const o = st.group.children.pop(); o.traverse((x) => { x.geometry?.dispose(); x.material?.dispose?.(); }); } }
  function build() {
    clear(); const name = S.solid; let main, P, shown = [];
    st.camera.fov = 35; st.camera.position.z = 4.6; st.camera.updateProjectionMatrix();
    if (name === 'merkaba') {
      const t = convexHull(solidPoints('tetra')), d = dualHull(t);
      st.group.add(meshOf(t, 0xdcb766, 0.3), meshOf(d, 0x74c4b2, 0.3), verts([...t.points, ...d.points], 0xffffff));
      if (S.cube) { const c = convexHull(solidPoints('cube')); const cube = meshOf(c, 0xece4d4, 0.0); cube.children[1].material.transparent = true; cube.children[1].material.opacity = 0.35; st.group.add(cube); }
      main = t; P = [...t.points, ...d.points]; shown = [t, d];
    } else if (name === 'g64') {
      const tets = grid64(), pos = [], cols = [], ep = [], c = new THREE.Color();
      tets.forEach((tt, i) => {
        c.setHSL(0.1 + (i % 8) * 0.045, 0.5, 0.55);
        [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]].forEach((f) => f.forEach((k) => { pos.push(...tt[k].map((v) => v / 2.6)); cols.push(c.r, c.g, c.b); }));
        for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) ep.push(...tt[a].map((v) => v / 2.6), ...tt[b].map((v) => v / 2.6));
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat(0xffffff, 0.16)); m.material.vertexColors = true;
      const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.Float32BufferAttribute(ep, 3));
      const lines = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0xdcb766, transparent: true, opacity: 0.55 }));
      st.group.add(m, lines); S.count = { g, eg, n: 64 };
      P = [...new Map(tets.flat().map((p) => [p.join(','), p.map((v) => v / 2.6)])).values()];
    } else {
      const h = convexHull(solidPoints(name)); main = h; P = h.points; shown = [h];
      st.group.add(meshOf(h, 0xdcb766, 0.28), verts(h.points, 0xffffff));
      if (S.dual) { const d = dualHull(h); st.group.add(meshOf(d, 0x74c4b2, 0.18), verts(d.points, 0x9fe3d3)); shown.push(d); }
    }
    S.built = { main, P };
    renderOpts(); renderFacts(shown);
  }
  function renderOpts() {
    const n = S.solid;
    opts.innerHTML = n === 'merkaba'
      ? `<button class="btn" id="b-cube" type="button" aria-pressed="${S.cube}">Cube autour</button><button class="btn" id="b-diag" type="button">${ICONS.eye} Vue selon la diagonale</button><button class="btn" id="b-sound" type="button">${ICONS.play} Faire sonner</button>`
      : n === 'g64' ? `<button class="btn primary" id="b-count" type="button">${ICONS.play} Compter un à un</button><span class="live" id="cnt" aria-live="polite">64 tétraèdres</span>`
      : `<button class="btn" id="b-dual" type="button" aria-pressed="${S.dual}">Montrer le dual</button><button class="btn" id="b-sound" type="button">${ICONS.play} Faire sonner</button>`;
    opts.querySelector('#b-cube')?.addEventListener('click', () => { S.cube = !S.cube; build(); });
    opts.querySelector('#b-dual')?.addEventListener('click', () => { S.dual = !S.dual; build(); });
    opts.querySelector('#b-sound')?.addEventListener('click', sound);
    opts.querySelector('#b-diag')?.addEventListener('click', diag);
    opts.querySelector('#b-count')?.addEventListener('click', count);
  }
  function renderFacts(shown) {
    const n = S.solid, h = S.built.main;
    const set = (id, v) => (root.querySelector(id).textContent = v);
    if (n === 'g64') { set('#o-v', '—'); set('#o-e', '—'); set('#o-f', '—'); set('#o-x', '64'); root.querySelector('#o-ang').innerHTML = ''; }
    else { set('#o-v', h.points.length); set('#o-e', h.edges.length); set('#o-f', h.faces.length); set('#o-x', h.points.length - h.edges.length + h.faces.length); }
    if (h && n !== 'g64') {
      const deg = faceAngleSumDeg(h), val = S.unit === 'deg' ? deg : S.unit === 'gr' ? deg * 400 / 360 : deg / 360;
      const u = { deg: 'degrés', gr: 'grades (400 par tour)', tr: 'tours' }[S.unit];
      const dr = S.unit === 'tr' ? digitalRoot(Math.round(val)) : digitalRoot(Math.round(val));
      root.querySelector('#o-ang').innerHTML = `<p style="margin-bottom:var(--s2)">Somme de tous les angles des faces, mesurée sur le modèle :</p>${seg('Unité', [['deg', 'degrés'], ['gr', 'grades'], ['tr', 'tours']], S.unit)}<p style="margin-top:var(--s3)"><span class="live">${fmt(val, 0)} ${u}</span> → somme des chiffres : <span class="live">${dr}</span></p>`;
      const sg = root.querySelector('#o-ang .seg'); bindSeg(sg, (v) => { S.unit = v; renderFacts(shown); });
    }
    const common = `<li>S − A + F = 2 pour chaque solide : c’est la formule d’Euler, recomptée ici directement sur le modèle 3D.</li>
      <li>En degrés, la somme des angles des faces vaut 360 × (S − 2), et ses chiffres donnent toujours 9. Passe en grades ou en tours : le 9 disparaît. Il vient du choix de 360 (3 + 6 + 0 = 9) et de la base 10, pas du solide.</li>`;
    if (n === 'merkaba') {
      facts.innerHTML = `<li>Le tétraèdre étoilé est un tétraèdre et son dual (le même tétraèdre retourné), emboîtés. Ses 8 pointes sont exactement les 8 coins d’un cube : active « Cube autour ».</li>
      <li>« Vue selon la diagonale » regarde le cube d’un coin vers le coin opposé : l’ombre devient un hexagramme, l’étoile à six branches du module Pentacles.</li>${common}`;
      sym.innerHTML = `<p>Dans l’enseignement de la Merkaba (notamment chez Drunvalo Melchizedek), les deux tétraèdres sont un véhicule de lumière : l’un pointe vers le ciel, l’autre vers la terre, et ils tournent en sens contraire autour du corps.</p><p>En pratique méditative, la figure sert à placer l’attention : le haut et le bas, le masculin et le féminin, l’équilibre au centre. Le module Méditation s’en sert ainsi.</p><p class="note">Que le corps ait un « champ Merkaba » mesurable n’a pas été montré. La forme, elle, se construit et se vérifie ici.</p>`;
    } else if (n === 'g64') {
      facts.innerHTML = `<li>La grille est faite de 8 « équilibres vectoriels » (cuboctaèdres), chacun formé de 8 tétraèdres réguliers qui partagent un sommet central : 8 × 8 = <span class="live">64</span>. « Compter un à un » les fait apparaître et sonner un par un.</li>
      <li>Les 64 sont tous réguliers (arêtes égales) et tous différents : vérifié par le script de contrôle de l’application.</li><li>64 = 4 × 4 × 4 : un grand tétraèdre d’arête 4 contient aussi exactement 64 fois le volume du petit (Buckminster Fuller).</li>`;
      sym.innerHTML = `<p>Nassim Haramein appelle cette structure la « grille de 64 tétraèdres » et y voit la trame du vide. Le post de @maximumpain333 la relie à Tesla. D’autres lectures la rapprochent des 64 codons de l’ADN ou des 64 hexagrammes du Yi Jing.</p><p>Le nombre 64 revient bien dans ces domaines ; y voir une même cause relève de la lecture symbolique.</p><p class="note">La citation de Tesla qui accompagne souvent cette image n’a pas de source d’époque vérifiable : elle est très probablement apocryphe.</p>`;
    } else {
      facts.innerHTML = `<li>Le dual se construit en mettant un sommet au centre de chaque face. Le dual du ${NAMES[n].toLowerCase()} est ${DUAL[n]} : active « Montrer le dual » et compte.</li>${n === 'dodeca' || n === 'icosa' ? '<li>Les coordonnées de ce solide contiennent le nombre d’or φ ≈ 1,618, le même que dans le pentagramme.</li>' : ''}${common}`;
      sym.innerHTML = `<p>Platon, dans le Timée, associe le tétraèdre au feu, l’octaèdre à l’air, l’icosaèdre à l’eau, le cube à la terre et le dodécaèdre au tout, l’univers ou l’éther.</p><p>Dans la géométrie sacrée moderne, les cinq solides sortent du Cube de Métatron, lui-même tiré de la Fleur de vie. Ce sont des supports de contemplation : chaque forme donne un « caractère » à l’attention.</p><p class="note">La somme des angles en 9 est souvent présentée comme un signe caché ; le changement d’unité ci-dessus montre d’où elle vient.</p>`;
    }
  }
  function sound() {
    A.ensure(); if (!S.built?.P) return;
    const v = new THREE.Vector3(), items = S.built.P.map((p) => { v.set(...p).applyQuaternion(st.group.quaternion); return v.y; }).sort((a, b) => b - a);
    items.forEach((y, i) => { const deg = Math.round((y + 1) * 5); const midi = 57 + 12 * Math.floor(deg / 5) + PENTA[((deg % 5) + 5) % 5]; A.pluck(midiToFreq(midi), { when: i * 0.11, gain: 0.16, dur: 1 }); });
  }
  function diag() {
    if (!S.cube) { S.cube = true; build(); } const target = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 1, 1).normalize(), new THREE.Vector3(0, 0, 1));
    st.state.auto = false; st.state.vx = st.state.vy = 0; st.camera.fov = 22; st.camera.position.z = 8.2; st.camera.updateProjectionMatrix();
    const from = st.group.quaternion.clone(); const t0 = performance.now();
    const go = (t) => { const k = Math.min(1, (t - t0) / 1400), e = 1 - (1 - k) ** 3; st.group.quaternion.slerpQuaternions(from, target, e); if (k < 1) S.anim = requestAnimationFrame(go); else { A.chord([261.63, 329.63, 392, 523.25, 659.25, 783.99], { gain: 0.1, strum: 0.08 }); } };
    S.anim = requestAnimationFrame(go);
    setTimeout(() => { if (S.solid === 'merkaba') st.state.auto = true; }, 9000);
  }
  function count() {
    A.ensure(); const { g, eg } = S.count; let k = 0; const cnt = root.querySelector('#cnt');
    cancelAnimationFrame(S.anim); clearInterval(S.cTimer);
    S.cTimer = setInterval(() => { k++; g.setDrawRange(0, k * 12); eg.setDrawRange(0, k * 12); cnt.textContent = `${k} / 64`; A.tick(true, { gain: 0.05 }); if (k % 8 === 0) A.pluck(midiToFreq(48 + PENTA[(k / 8 - 1) % 5] + 12 * Math.floor((k / 8 - 1) / 5)), { gain: 0.18 }); if (k >= 64) clearInterval(S.cTimer); }, 110);
  }
  (async () => {
    ({ THREE } = await import('../stage3d.js')); const { createStage } = await import('../stage3d.js');
    if (dead) return; st = createStage(host, { dist: 4.6, onTap: sound }); S.st = st; st.group.rotation.set(0.4, 0.6, 0); build();
  })();
  bindSeg(root.querySelector('.stage-ctl .seg'), (v) => { S.solid = v; if (!st) return; clearInterval(S.cTimer); st.camera.position.z = 4.6; st.state.auto = true; build(); });
  return () => { dead = true; clearInterval(S.cTimer); cancelAnimationFrame(S.anim); st?.dispose(); };
}
