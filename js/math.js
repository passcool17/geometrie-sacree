// Pure math shared by the app and by tests/contract.mjs (no DOM).
export const PHI = (1 + Math.sqrt(5)) / 2;

// ---------- Digital roots (base b reduces modulo b-1) ----------
export function digitSum(n, base = 10) {
  let x = BigInt(n), s = 0n; const b = BigInt(base);
  while (x > 0n) { s += x % b; x /= b; }
  return Number(s);
}
export function digitalRoot(n, base = 10) {
  const m = base - 1; let x = BigInt(n);
  if (x === 0n) return 0;
  return 1 + Number((x - 1n) % BigInt(m));
}
// Repeated digit sum (what people do by hand) — must equal digitalRoot.
export function digitSumRepeated(n, base = 10) {
  let x = BigInt(n);
  while (x >= BigInt(base)) x = BigInt(digitSum(x, base));
  return Number(x);
}
export function toBase(n, base) { return BigInt(n).toString(base).toUpperCase(); }
// Orbit of start under x -> dr(mult*x) in base `base`, until it repeats.
export function orbit(mult, start, base = 10) {
  const seen = []; let x = start;
  while (!seen.includes(x)) { seen.push(x); x = digitalRoot(BigInt(mult) * BigInt(x), base); }
  return { path: seen, returnsTo: x };
}
// Partition of 1..base-1 into orbits.
export function orbits(mult, base = 10) {
  const done = new Set(), out = [];
  for (let s = 1; s <= base - 1; s++) {
    if (done.has(s)) continue;
    const o = orbit(mult, s, base); o.path.forEach((v) => done.add(v)); out.push(o);
  }
  return out;
}

// ---------- Letters ----------
export function normalizeWord(w) {
  return String(w).replace(/[Œœ]/g, 'OE').replace(/[Ææ]/g, 'AE').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
}
export function letterCounts(w) {
  const c = {}; for (const ch of normalizeWord(w)) c[ch] = (c[ch] || 0) + 1; return c;
}
export function compareWords(a, b) {
  const ca = letterCounts(a), cb = letterCounts(b), keys = [...new Set([...Object.keys(ca), ...Object.keys(cb)])].sort();
  const onlyA = {}, onlyB = {};
  for (const k of keys) { const d = (ca[k] || 0) - (cb[k] || 0); if (d > 0) onlyA[k] = d; if (d < 0) onlyB[k] = -d; }
  return { keys, ca, cb, onlyA, onlyB, isAnagram: Object.keys(onlyA).length === 0 && Object.keys(onlyB).length === 0 && keys.length > 0 };
}

// ---------- Complex numbers [re, im] ----------
export const C = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
  mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
  div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
  scale: (a, s) => [a[0] * s, a[1] * s],
  exp: (a) => { const r = Math.exp(a[0]); return [r * Math.cos(a[1]), r * Math.sin(a[1])]; },
  abs2: (a) => a[0] * a[0] + a[1] * a[1],
  sqrtReal: (x) => (x >= 0 ? [Math.sqrt(x), 0] : [0, Math.sqrt(-x)]),
};

// ---------- Rectangular barrier (units hbar = m = 1) ----------
// Closed form transmission coefficient.
export function transmissionClosed(E, V, a) {
  if (E <= 0) return 0;
  if (Math.abs(E - V) < 1e-12) return 1 / (1 + (V * a * a) / 2);
  if (E < V) { const k = Math.sqrt(2 * (V - E)), s = Math.sinh(k * a); return 1 / (1 + (V * V * s * s) / (4 * E * (V - E))); }
  const k2 = Math.sqrt(2 * (E - V)), s = Math.sin(k2 * a); return 1 / (1 + (V * V * s * s) / (4 * E * (E - V)));
}
// Exact piecewise wavefunction by matching psi and psi' (transmitted amplitude 1, then normalised to incident 1).
export function barrierWave(E, V, a) {
  if (Math.abs(E - V) < 1e-9) E = V + 1e-9;
  const k = Math.sqrt(2 * E), q = C.sqrtReal(2 * (E - V)); // q = i*kappa when E<V
  const ik = [0, k], iq = C.mul([0, 1], q);
  const eika = C.exp([0, k * a]);
  const kq = C.div([k, 0], q);
  const Cc = C.div(C.scale(C.mul(eika, C.add([1, 0], kq)), 0.5), C.exp(C.scale(iq, a)));
  const Dd = C.mul(C.scale(C.mul(eika, C.sub([1, 0], kq)), 0.5), C.exp(C.scale(iq, a)));
  const qk = C.div(q, [k, 0]);
  const sum = C.add(Cc, Dd), dif = C.sub(Cc, Dd);
  const A = C.scale(C.add(sum, C.mul(qk, dif)), 0.5);
  const B = C.scale(C.sub(sum, C.mul(qk, dif)), 0.5);
  const T = 1 / C.abs2(A), R = C.abs2(B) / C.abs2(A);
  const nA = (z) => C.div(z, A);
  const An = [1, 0], Bn = nA(B), Cn = nA(Cc), Dn = nA(Dd), Fn = nA([1, 0]);
  function psi(x) {
    if (x < 0) return C.add(C.mul(An, C.exp([0, k * x])), C.mul(Bn, C.exp([0, -k * x])));
    if (x <= a) return C.add(C.mul(Cn, C.exp(C.scale(iq, x))), C.mul(Dn, C.exp(C.scale(iq, -x))));
    return C.mul(Fn, C.exp([0, k * x]));
  }
  return { T, R, k, psi };
}

// ---------- Sun numbers ----------
export const PHYS = { G: 6.674e-11, Msun: 1.989e30, Rsun: 6.957e8, Lsun: 3.828e26, yr: 3.156e7, hbar: 1.054571817e-34, c: 299792458, kB_keV: 8.617333e-8 };
export function kelvinHelmholtzYears() { const { G, Msun, Rsun, Lsun, yr } = PHYS; return (G * Msun * Msun) / (Rsun * Lsun) / yr; }
export function gamowEnergyKeV() { const alpha = 1 / 137.035999; const mr = 938272.088 / 2; return 2 * mr * (Math.PI * alpha) ** 2; }
// log10 of tunnelling factor exp(-sqrt(EG/E)) and of the classical Boltzmann tail exp(-Vc/kT)
export function sunFactors(TK, VcKeV = 1000) {
  const kT = PHYS.kB_keV * TK, EG = gamowEnergyKeV();
  return { kT, EG, log10Tunnel: -Math.sqrt(EG / kT) / Math.LN10, log10Classical: -(VcKeV / kT) / Math.LN10 };
}
export function casimirPressure(d) { return (Math.PI ** 2 * PHYS.hbar * PHYS.c) / (240 * d ** 4); }

// ---------- Music ----------
export const midiToFreq = (m, a4 = 440) => a4 * 2 ** ((m - 69) / 12);
export const cents = (r) => 1200 * Math.log2(r);
export const NOTE_NAMES = ['do', 'do♯', 'ré', 'mi♭', 'mi', 'fa', 'fa♯', 'sol', 'la♭', 'la', 'si♭', 'si'];
// Tonnetz: +7 along q (quinte), +4 along r (tierce majeure), +3 along (q+1, r-1) (tierce mineure)
export const tonnetzPc = (q, r) => (((7 * q + 4 * r) % 12) + 12) % 12;
// Torus coordinates in [0,1)^2 for lattice periods P1=(0,3), P2=(4,-1)
export function tonnetzTorus(q, r) {
  // solve (q,r) = s*(0,3) + t*(4,-1)  -> t = q/4, s = (r + t)/3
  const t = q / 4, s = (r + t) / 3;
  const fr = (x) => ((x % 1) + 1) % 1;
  return [fr(s), fr(t)];
}

// ---------- Polyhedra ----------
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
const norm3 = (a) => { const l = len3(a); return [a[0] / l, a[1] / l, a[2] / l]; };
export const vec = { sub3, dot3, cross3, len3, norm3 };

export function convexHull(P, eps = 1e-7) {
  const planes = [];
  const n = P.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    let nn = cross3(sub3(P[j], P[i]), sub3(P[k], P[i]));
    if (len3(nn) < 1e-9) continue; nn = norm3(nn); let d = dot3(nn, P[i]);
    let pos = 0, neg = 0;
    for (const p of P) { const s = dot3(nn, p) - d; if (s > eps) pos++; else if (s < -eps) neg++; }
    if (pos && neg) continue;
    if (pos) { nn = nn.map((v) => -v); d = -d; }
    if (planes.some((pl) => len3(sub3(pl.n, nn)) < 1e-6 && Math.abs(pl.d - d) < 1e-6)) continue;
    planes.push({ n: nn, d });
  }
  const faces = planes.map(({ n: nn, d }) => {
    const idx = P.map((p, i) => [i, dot3(nn, p) - d]).filter(([, s]) => Math.abs(s) < eps).map(([i]) => i);
    const c = idx.reduce((acc, i) => [acc[0] + P[i][0] / idx.length, acc[1] + P[i][1] / idx.length, acc[2] + P[i][2] / idx.length], [0, 0, 0]);
    const u = norm3(sub3(P[idx[0]], c)), w = cross3(nn, u);
    idx.sort((a, b) => { const pa = sub3(P[a], c), pb = sub3(P[b], c); return Math.atan2(dot3(pa, w), dot3(pa, u)) - Math.atan2(dot3(pb, w), dot3(pb, u)); });
    return { verts: idx, normal: nn, d };
  });
  const es = new Set(), edges = [];
  for (const f of faces) f.verts.forEach((a, i) => { const b = f.verts[(i + 1) % f.verts.length]; const key = a < b ? `${a}-${b}` : `${b}-${a}`; if (!es.has(key)) { es.add(key); edges.push([Math.min(a, b), Math.max(a, b)]); } });
  return { points: P, faces, edges };
}
export function faceAngleSumDeg(h) {
  let s = 0;
  for (const f of h.faces) f.verts.forEach((v, i) => {
    const a = h.points[f.verts[(i + f.verts.length - 1) % f.verts.length]], b = h.points[v], c = h.points[f.verts[(i + 1) % f.verts.length]];
    const u = norm3(sub3(a, b)), w = norm3(sub3(c, b)); s += Math.acos(Math.max(-1, Math.min(1, dot3(u, w))));
  });
  return (s * 180) / Math.PI;
}
const scaleTo = (P, r) => { const m = Math.max(...P.map(len3)); return P.map((p) => p.map((v) => (v * r) / m)); };
const signs = (arr) => { let out = [[]]; for (const v of arr) out = out.flatMap((o) => (v === 0 ? [[...o, 0]] : [[...o, v], [...o, -v]])); return out; };
const cyc = (p) => [p, [p[1], p[2], p[0]], [p[2], p[0], p[1]]];
export function solidPoints(name) {
  const f = PHI, g = 1 / PHI;
  switch (name) {
    case 'tetra': return scaleTo([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], 1);
    case 'cube': return scaleTo(signs([1, 1, 1]), 1);
    case 'octa': return scaleTo([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], 1);
    case 'icosa': return scaleTo(cyc([0, 1, f]).flatMap(signs), 1);
    case 'dodeca': return scaleTo([...signs([1, 1, 1]), ...cyc([0, g, f]).flatMap(signs)], 1);
    default: throw new Error('unknown solid ' + name);
  }
}
export function midradius(h) { const [a, b] = h.edges[0]; const m = h.points[a].map((v, i) => (v + h.points[b][i]) / 2); return len3(m); }
// Polar dual, rescaled so both share the same midsphere (edges cross at right angles).
export function dualHull(h) {
  const Q = h.faces.map((f) => f.normal.map((v) => v / f.d));
  const d = convexHull(Q); const s = midradius(h) / midradius(d);
  return convexHull(Q.map((p) => p.map((v) => v * s)));
}
// 8 vector equilibria (cuboctahedra) of 8 tetrahedra each = 64 tetrahedra.
export function grid64() {
  const tets = [];
  for (const c of signs([1, 1, 1])) for (const s of signs([1, 1, 1])) {
    tets.push([c, [c[0] + s[0], c[1] + s[1], c[2]], [c[0] + s[0], c[1], c[2] + s[2]], [c[0], c[1] + s[1], c[2] + s[2]]]);
  }
  return tets;
}
export const digitalRoot10 = (x) => digitalRoot(Math.round(x), 10);
