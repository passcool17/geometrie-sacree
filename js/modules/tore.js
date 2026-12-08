import * as A from '../audio.js';
import { ICONS, seg, bindSeg, readSlot, fmt } from '../ui.js';
import { tonnetzPc, tonnetzTorus, midiToFreq, cents, NOTE_NAMES } from '../math.js';
const COLS = 8, ROWS = 6, SZ = 25, S3 = Math.sqrt(3);
const hue = (pc) => ((pc * 7) % 12) * 30;
const BEAD_TOUCH_PX = 22; // 44 px touch target around each bead centre
const TORUS_FIT = 2.12 + 0.11; // outer radius of the torus (R + r) + bead radius
const INTERVALS = { '12': [2, 1, 'Octave'], '7': [3, 2, 'Quinte'], '5': [4, 3, 'Quarte'], '4': [5, 4, 'Tierce majeure'], '3': [6, 5, 'Tierce mineure'] };
export function mount(root) {
  const S = { mode: 'note', rep: true, view: 'plan', last: null, iv: '7', tuning: 'juste', voices: [], stage: null, t: [] };
  root.innerHTML = `
  <header class="mod-head" data-enter><h1>Tore musical</h1>
    <p class="lede">Une grille hexagonale de notes : vers la droite on monte d’une quinte, en diagonale d’une tierce. Touche une case pour l’entendre, ou trois cases voisines pour un accord. Puis regarde la grille se refermer sur elle-même.</p></header>
  <div class="mod-grid">
    <div class="stage">
      <div id="plan"><svg class="fig" id="grid" role="img" aria-label="Grille hexagonale de notes"></svg></div>
      <div id="torus" class="three" hidden></div>
      <div class="stage-ctl">
        <div class="row">${seg('Vue', [['plan', 'Grille à plat'], ['tore', 'Refermée en tore (3D)']], 'plan')}</div>
        <div class="row"><span class="ctl-label">Toucher joue</span>${seg('Mode', [['note', 'une note'], ['maj', 'un accord majeur'], ['min', 'un accord mineur']], 'note')}</div>
        <div class="row"><button class="btn" id="rep" type="button" aria-pressed="true">${ICONS.eye} Montrer les répétitions</button><button class="btn" id="comma" type="button">${ICONS.play} Empiler 12 quintes</button></div>
        <p class="live" id="said" aria-live="polite" style="margin:0;min-height:1.6em"></p>
      </div>
    </div>
    ${readSlot('', `<ul>
      <li>Un pas vers la droite : +7 demi-tons, une quinte. En diagonale vers le bas : +4, une tierce majeure. Vers le haut : +3, une tierce mineure.</li>
      <li>Trois cases qui se touchent forment toujours un accord majeur ou mineur. Essaie le mode « accord » n’importe où : la forme du triangle suffit.</li>
      <li>Avec « Montrer les répétitions », la même note réapparaît à intervalles réguliers dans deux directions : 3 tierces majeures ou 4 quintes moins une tierce reviennent au départ. Les 12 notes tiennent dans un seul losange (bord doré).</li>
      <li>Recoller les bords opposés de ce losange donne un tore, la forme d’un beignet. La vue 3D le montre : la ligne dorée des 12 quintes s’enroule et se referme.</li>
      <li>Empile 12 quintes justes (rapport 3:2) : tu ne retombes pas tout à fait sur la note de départ. L’écart vaut <span class="live">23,46 cents</span> (le comma pythagoricien). La gamme tempérée du piano le répartit sur les 12 quintes.</li>
    </ul>
    <div class="more" style="margin-top:var(--s5);padding-top:var(--s4)"><div>
      <h3>Écouter un rapport</h3>
      <div class="row" style="margin-bottom:var(--s3)">${seg('Intervalle', Object.entries(INTERVALS).map(([k, v]) => [k, `${v[2]} ${v[0]}:${v[1]}`]), '7')}</div>
      <div class="row" style="margin-bottom:var(--s3)">${seg('Accord de l’instrument', [['juste', 'juste'], ['tempere', 'tempéré (piano)']], 'juste')}<button class="btn primary" id="listen" type="button">${ICONS.play} Écouter 4 s</button></div>
      <div class="readout" aria-live="polite"><div><b id="r-c">—</b><span>cents</span></div><div><b id="r-d">—</b><span>écart avec le juste</span></div><div><b id="r-b">—</b><span>battements par seconde</span></div></div>
      <p class="note" style="color:var(--muted);font-size:14px;margin-top:var(--s3)">En tempéré, compte les ondulations du son : leur nombre par seconde est calculé ci-dessus. En juste, le son se pose sans battre.</p>
    </div></div>`, `<p>Áureo Puerta Carreño présente le tore comme la forme de l’harmonie : les notes s’enroulent sur un beignet où chaque accord a sa place, et la musique devient une géographie qu’on parcourt.</p>
      <p>Le tore est aussi, dans beaucoup de lectures ésotériques, la forme d’un champ d’énergie qui monte par le centre et redescend par l’extérieur, du cœur humain jusqu’à la Terre. Ici il naît simplement de la façon dont les notes se répètent.</p>
      <p class="note">La grille de quintes et de tierces porte le nom de Tonnetz (« réseau des sons »), décrit par Euler en 1739. Elle est utilisée en théorie musicale.</p>`)}
  </div>`;
  const grid = root.querySelector('#grid'), said = root.querySelector('#said');
  const cells = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const q = c - Math.floor(r / 2); cells.push({ q, r, pc: tonnetzPc(q, r), x: SZ * S3 * (q + r / 2) + SZ * 1.2, y: SZ * 1.5 * r + SZ * 1.2 }); }
  const W = SZ * S3 * (COLS + 0.5) + SZ * 0.6, H = SZ * 1.5 * (ROWS - 1) + SZ * 2.4;
  grid.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);
  const hexPath = (x, y) => [...Array(6)].map((_, i) => { const a = (60 * i - 30) * Math.PI / 180; return `${(x + SZ * 0.96 * Math.cos(a)).toFixed(1)},${(y + SZ * 0.96 * Math.sin(a)).toFixed(1)}`; }).join(' ');
  const inDomain = (c) => c.q >= 0 && c.q < 4 && c.r >= 0 && c.r < 3;
  grid.innerHTML = cells.map((c, i) => `<g class="hx" data-i="${i}" tabindex="0" role="button" aria-label="${NOTE_NAMES[c.pc]}"><polygon points="${hexPath(c.x, c.y)}" fill="hsl(${hue(c.pc)} 32% 22%)" stroke="${inDomain(c) ? '#dcb766' : 'rgba(236,228,212,.16)'}" stroke-width="${inDomain(c) ? 1.6 : 1}"/><text x="${c.x}" y="${c.y + 5}" text-anchor="middle" font-family="Inter" font-size="13" fill="#ece4d4">${NOTE_NAMES[c.pc]}</text></g>`).join('');
  const polys = [...grid.querySelectorAll('polygon')];
  const find = (q, r) => cells.findIndex((c) => c.q === q && c.r === r);
  function light(ids, pcs) {
    polys.forEach((p, i) => {
      const c = cells[i], on = ids.includes(i), same = S.rep && pcs.includes(c.pc);
      p.setAttribute('fill', on ? `hsl(${hue(c.pc)} 60% 52%)` : same ? `hsl(${hue(c.pc)} 45% 34%)` : `hsl(${hue(c.pc)} 32% 22%)`);
    });
  }
  const freq = (pc, lift = 0) => midiToFreq(60 + pc + lift);
  function playCell(i) {
    A.ensure(); const c = cells[i]; let ids = [i], name = NOTE_NAMES[c.pc];
    if (S.mode !== 'note') {
      const b = find(c.q + 1, c.r), t = S.mode === 'maj' ? find(c.q, c.r + 1) : find(c.q + 1, c.r - 1);
      if (b < 0 || t < 0) { said.textContent = 'Choisis une case qui a ses voisines dans la grille.'; return; }
      ids = [i, b, t];
      const third = S.mode === 'maj' ? 4 : 3;
      A.chord([freq(c.pc), freq(c.pc) * 2 ** (third / 12), freq(c.pc) * 2 ** (7 / 12)], { gain: 0.14, strum: 0.05 });
      name = `${NOTE_NAMES[c.pc]} ${S.mode === 'maj' ? 'majeur' : 'mineur'} : ${ids.map((k) => NOTE_NAMES[cells[k].pc]).join(' · ')}`;
    } else A.pluck(freq(c.pc), { gain: 0.24, dur: 1.2 });
    said.textContent = name + (S.rep ? ` — la même note revient ${cells.filter((x) => x.pc === c.pc).length - 1} fois ailleurs dans la grille` : '');
    light(ids, ids.map((k) => cells[k].pc));
  }
  grid.addEventListener('click', (e) => { const g = e.target.closest('.hx'); if (g) playCell(+g.dataset.i); });
  grid.addEventListener('keydown', (e) => { const g = e.target.closest('.hx'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); playCell(+g.dataset.i); } });
  const segs = root.querySelectorAll('.seg');
  bindSeg(segs[0], (v) => { S.view = v; root.querySelector('#plan').hidden = v !== 'plan'; const tv = root.querySelector('#torus'); tv.hidden = v === 'plan'; if (v !== 'plan' && !S.stage) { S.stage = 'pending'; buildTorus(tv); } });
  bindSeg(segs[1], (v) => (S.mode = v));
  bindSeg(segs[2], (v) => { S.iv = v; showIv(); });
  bindSeg(segs[3], (v) => { S.tuning = v; showIv(); });
  const repBtn = root.querySelector('#rep');
  repBtn.addEventListener('click', () => { S.rep = !S.rep; repBtn.setAttribute('aria-pressed', String(S.rep)); light([], []); });
  root.querySelector('#comma').addEventListener('click', () => {
    A.ensure(); let f = 130.81, start = f;
    for (let k = 0; k <= 12; k++) { const ff = f; A.tone(ff, { when: k * 0.28, dur: 0.26, gain: 0.12, type: 'triangle' }); f *= 1.5; while (f > 520) f /= 2; }
    const end = start * 1.5 ** 12 / 2 ** 7; A.tone(start * 2, { when: 13 * 0.28, dur: 2.2, gain: 0.1, type: 'triangle' }); A.tone(end * 2, { when: 13 * 0.28, dur: 2.2, gain: 0.1, type: 'triangle' });
    said.textContent = `12 quintes justes = ${fmt(cents(1.5 ** 12 / 2 ** 7), 2)} cents de trop. À la fin, écoute les deux do ensemble : ils battent.`;
  });
  function ivData() { const [n, m] = INTERVALS[S.iv], st = +S.iv, rJ = n / m, rE = 2 ** (st / 12), r = S.tuning === 'juste' ? rJ : rE, f = 220; return { n, m, r, rJ, rE, f, beats: Math.abs(n * f - m * f * r) }; }
  function showIv() { const d = ivData(); root.querySelector('#r-c').textContent = fmt(cents(d.r), 1); root.querySelector('#r-d').textContent = fmt(cents(d.r) - cents(d.rJ), 1); root.querySelector('#r-b').textContent = fmt(d.beats, 2); }
  const listen = root.querySelector('#listen');
  listen.addEventListener('click', () => {
    const d = ivData(); stopVoices();
    const a = A.sustain(d.f, { gain: 0.08, rich: true }), b = A.sustain(d.f * d.r, { gain: 0.08, rich: true });
    S.voices = [a, b].filter(Boolean); S.t.push(setTimeout(stopVoices, 4000));
  });
  function stopVoices() { S.voices.forEach((v) => v.stop()); S.voices = []; }
  showIv(); light([], []);

  async function buildTorus(host) {
    const { createStage, THREE } = await import('../stage3d.js');
    if (S.dead) return; const st = createStage(host, { dist: 6.2, onTap: tap, fitRadius: TORUS_FIT }); S.stage = st;
    const R = 1.5, r = 0.62, P = (s, t, lift = 0) => { const u = 2 * Math.PI * t, v = 2 * Math.PI * s, rr = r + lift; return new THREE.Vector3((R + rr * Math.cos(v)) * Math.cos(u), rr * Math.sin(v), (R + rr * Math.cos(v)) * Math.sin(u)); };
    const wire = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.TorusGeometry(R, r, 12, 36)), new THREE.LineBasicMaterial({ color: 0xece4d4, transparent: true, opacity: 0.1 }));
    wire.rotation.x = Math.PI / 2; st.group.add(wire);
    const reps = []; for (let q = 0; q < 4; q++) for (let rr = 0; rr < 3; rr++) reps.push({ q, r: rr, pc: tonnetzPc(q, rr), st: tonnetzTorus(q, rr) });
    const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.1 }), 12);
    const m4 = new THREE.Matrix4(), col = new THREE.Color();
    reps.forEach((n, i) => { m4.makeTranslation(P(n.st[0], n.st[1], 0.02)); inst.setMatrixAt(i, m4); inst.setColorAt(i, col.setHSL(hue(n.pc) / 360, 0.6, 0.6)); });
    st.group.add(inst);
    const path = (ds, dt, color) => {
      const pts = [];
      reps.forEach((n) => { for (let k = 0; k < 16; k++) { const a = k / 16, b = (k + 1) / 16; pts.push(P(n.st[0] + ds * a, n.st[1] + dt * a, 0.02), P(n.st[0] + ds * b, n.st[1] + dt * b, 0.02)); } });
      st.group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 })));
    };
    path(1 / 12, 1 / 4, 0xdcb766); path(1 / 3, 0, 0x74c4b2);
    st.group.rotation.x = 0.5; if (navigator.webdriver) st.state.auto = false;
    const proj = new THREE.Vector3(), tmp = new THREE.Matrix4();
    function tap(e) {
      const b = st.renderer.domElement.getBoundingClientRect(), px = e.clientX - b.left, py = e.clientY - b.top;
      let best = -1, bestD = BEAD_TOUCH_PX;
      reps.forEach((n, i) => {
        inst.getMatrixAt(i, tmp); proj.setFromMatrixPosition(tmp).applyMatrix4(inst.matrixWorld).project(st.camera);
        const sx = ((proj.x + 1) / 2) * b.width, sy = ((1 - proj.y) / 2) * b.height, d = Math.hypot(sx - px, sy - py);
        if (proj.z < 1 && d < bestD) { bestD = d; best = i; }
      });
      if (best >= 0) { const n = reps[best]; A.pluck(freq(n.pc), { gain: 0.24, dur: 1.2 }); said.textContent = `${NOTE_NAMES[n.pc]} — sur le tore, chaque note n’existe qu’une fois`; }
    }
    host.insertAdjacentHTML('beforeend', '<span class="stage-hint">Glisse pour tourner · touche une bille</span>');
    // test hook (tests/qa011.mjs): bead centres in CSS px inside the canvas, projected radius, facing camera or not
    if (navigator.webdriver) window.__gsToreBeads = () => {
      const b = st.renderer.domElement.getBoundingClientRect(); st.scene.updateMatrixWorld();
      const nrm = new THREE.Matrix3().getNormalMatrix(st.group.matrixWorld);
      return reps.map((n, i) => {
        inst.getMatrixAt(i, tmp); const local = new THREE.Vector3().setFromMatrixPosition(tmp);
        const world = local.clone().applyMatrix4(inst.matrixWorld);
        const dir = local.clone().sub(new THREE.Vector3(0, 0, 0)).normalize().applyMatrix3(nrm); // outward radial (torus axis = group y)
        const toCam = st.camera.position.clone().sub(world).normalize();
        const p = world.clone().project(st.camera);
        const edge = world.clone().add(toCam.clone().cross(new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(0.11)).project(st.camera);
        const x = ((p.x + 1) / 2) * b.width, y = ((1 - p.y) / 2) * b.height;
        return { x, y, r: Math.hypot(((edge.x - p.x) / 2) * b.width, ((edge.y - p.y) / 2) * b.height), front: dir.dot(toCam) > 0, z: -world.distanceTo(st.camera.position), pc: n.pc };
      });
    };
  }
  return () => { S.dead = true; delete window.__gsToreBeads; stopVoices(); S.t.forEach(clearTimeout); S.stage?.dispose?.(); };
}
