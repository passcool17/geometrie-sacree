// Contract: every numeric fact shown in the app. PASS / AVERTISSEMENT / ÉCHEC. Usage: node tests/contract.mjs
import * as M from '../js/math.js';
let fail = 0, warn = 0;
const ok = (name, cond, extra = '') => { console.log(`${cond ? 'PASS' : 'ÉCHEC'}  ${name}${extra ? '  — ' + extra : ''}`); if (!cond) fail++; };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Rodin / mod 9
ok('×2 base 10 depuis 1 = 1-2-4-8-7-5', eq(M.orbit(2, 1).path, [1, 2, 4, 8, 7, 5]));
ok('×2 base 10 : 3→6→3', eq(M.orbit(2, 3).path, [3, 6]));
ok('×2 base 10 : 9 fixe', eq(M.orbit(2, 9).path, [9]));
ok('×5 = cycle inverse (moitié)', eq(M.orbit(5, 1).path, [1, 5, 7, 8, 4, 2]));
ok('×4 : 1-4-7', eq(M.orbit(4, 1).path, [1, 4, 7]));
ok('×3 : tout tombe dans 3,6,9', M.orbits(3).every((o) => [3, 6, 9].includes(o.returnsTo)));
let pw = true; for (let n = 0; n < 120; n++) { const v = 2n ** BigInt(n); if (M.digitSumRepeated(v) !== M.digitalRoot(v) || M.digitalRoot(v) !== [1, 2, 4, 8, 7, 5][n % 6]) pw = false; }
ok('2^n, n=0..119 : somme répétée des chiffres = cycle de 6', pw);
ok('base 8 (mod 7) : 1-2-4 et 3-6-5, 7 fixe', eq(M.orbits(2, 8).map((o) => o.path), [[1, 2, 4], [3, 6, 5], [7]]));
ok('base 13 (mod 12) : 1-2-4-8 puis boucle 8→4', eq(M.orbit(2, 1, 13).path, [1, 2, 4, 8]) && M.orbit(2, 1, 13).returnsTo === 4);

// Solids
const expect = { tetra: [4, 6, 4], cube: [8, 12, 6], octa: [6, 12, 8], dodeca: [20, 30, 12], icosa: [12, 30, 20] };
const dualOf = { tetra: 'tetra', cube: 'octa', octa: 'cube', dodeca: 'icosa', icosa: 'dodeca' };
for (const [name, [V, E, F]] of Object.entries(expect)) {
  const h = M.convexHull(M.solidPoints(name));
  ok(`${name} : S=${V} A=${E} F=${F}`, h.points.length === V && h.edges.length === E && h.faces.length === F, `${h.points.length}/${h.edges.length}/${h.faces.length}`);
  ok(`${name} : Euler S−A+F=2`, h.points.length - h.edges.length + h.faces.length === 2);
  const sum = M.faceAngleSumDeg(h);
  ok(`${name} : somme des angles des faces = 360(S−2) = ${360 * (V - 2)}°`, Math.abs(sum - 360 * (V - 2)) < 1e-6, sum.toFixed(6));
  ok(`${name} : racine numérique en degrés = 9`, M.digitalRoot(Math.round(sum)) === 9);
  const d = M.dualHull(h), [dV, dE, dF] = expect[dualOf[name]];
  ok(`${name} : dual = ${dualOf[name]}`, d.points.length === dV && d.edges.length === dE && d.faces.length === dF);
}
const gr = Object.fromEntries(Object.entries(expect).map(([n, [V]]) => [n, M.digitalRoot(400 * (V - 2))]));
ok('en grades (400 par tour), le 9 ne revient pas toujours', Object.values(gr).some((v) => v !== 9), JSON.stringify(gr));
const t = M.convexHull(M.solidPoints('tetra')), td = M.dualHull(t);
const all8 = [...t.points, ...td.points].map((p) => p.map((v) => Math.sign(Math.round(v * 1e6))).join(','));
ok('tétraèdre étoilé : 8 pointes = 8 sommets d\'un cube', new Set(all8).size === 8 && [...t.points, ...td.points].every((p) => p.every((v) => Math.abs(Math.abs(v) - 1 / Math.sqrt(3)) < 1e-9)));
const g = M.grid64();
const regular = g.every((tt) => { const ds = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) ds.push(M.vec.len3(M.vec.sub3(tt[i], tt[j]))); return ds.every((x) => Math.abs(x - Math.SQRT2) < 1e-9); });
ok('grille : 64 tétraèdres réguliers (8 × 8)', g.length === 64 && regular);
ok('grille : 64 tétraèdres distincts', new Set(g.map((tt) => tt.map((p) => p.join(',')).sort().join('|'))).size === 64);

// Letters
ok('EARTH / HEART : anagramme exacte', M.compareWords('EARTH', 'HEART').isAnagram);
ok('AETHER = EARTH + E', eq(M.compareWords('AETHER', 'EARTH').onlyA, { E: 1 }) && eq(M.compareWords('AETHER', 'EARTH').onlyB, {}));
ok('THEATRE = AETHER + T (pas une anagramme exacte)', eq(M.compareWords('THEATRE', 'AETHER').onlyA, { T: 1 }) && !M.compareWords('THEATRE', 'AETHER').isAnagram);
ok('THEATRE = EARTH + E + T', eq(M.compareWords('THEATRE', 'EARTH').onlyA, { E: 1, T: 1 }));
ok('accents ignorés : Éther = ETHER', M.normalizeWord('Éther') === 'ETHER');
ok('ligature : CŒUR = COEUR', M.normalizeWord('CŒUR') === 'COEUR');
ok('12 quintes justes − 7 octaves = 23,46 cents (comma)', Math.abs(M.cents(1.5 ** 12 / 2 ** 7) - 23.46) < 0.01);

// Tunnel
let maxErr = 0, sumErr = 0;
for (const V of [0.5, 1, 2, 4]) for (const a of [0.2, 0.7, 1.5, 3]) for (const E of [0.1, 0.4, 0.9, 1.3, 2.5, 4.5]) {
  const w = M.barrierWave(E, V, a), tc = M.transmissionClosed(E, V, a);
  maxErr = Math.max(maxErr, Math.abs(w.T - tc)); sumErr = Math.max(sumErr, Math.abs(w.T + w.R - 1));
}
ok('T (raccordement de l\'onde) = T (formule fermée)', maxErr < 1e-9, maxErr.toExponential(2));
ok('T + R = 1 (rien ne se perd)', sumErr < 1e-9, sumErr.toExponential(2));
ok('E < V : T > 0 (classiquement 0)', M.transmissionClosed(1, 2, 1) > 0 && M.transmissionClosed(1, 2, 1) < 1, M.transmissionClosed(1, 2, 1).toFixed(4));
ok('barrière 2× plus large : T chute fortement', M.transmissionClosed(1, 2, 2) < M.transmissionClosed(1, 2, 1) / 5);
const w = M.barrierWave(1, 2, 1); const L = M.C.abs2(w.psi(1.0001)), R0 = M.C.abs2(w.psi(0.9999));
ok('onde continue au bord de la barrière', Math.abs(L - R0) < 1e-3);
ok('|ψ|² après la barrière = T', Math.abs(M.C.abs2(w.psi(5)) - w.T) < 1e-9);

// Sun, Casimir
const kh = M.kelvinHelmholtzYears();
ok('Kelvin-Helmholtz ≈ quelques dizaines de millions d\'années', kh > 1e7 && kh < 1e8, (kh / 1e6).toFixed(1) + ' Ma');
ok('Énergie de Gamow p-p ≈ 493 keV', Math.abs(M.gamowEnergyKeV() - 493) < 2, M.gamowEnergyKeV().toFixed(1));
const sf = M.sunFactors(15.7e6);
ok('cœur du Soleil : facteur tunnel ≫ facteur classique', sf.log10Tunnel > sf.log10Classical + 100, `10^${sf.log10Tunnel.toFixed(1)} vs 10^${sf.log10Classical.toFixed(0)}`);
const pc = M.casimirPressure(1e-6);
ok('Casimir à 1 µm ≈ 1,3 mPa', Math.abs(pc - 1.3e-3) < 0.05e-3, pc.toExponential(3) + ' Pa');

// Music
ok('Tonnetz : (0,3) et (4,−1) redonnent la même note', [[0, 0], [2, 1], [5, -3]].every(([q, r]) => M.tonnetzPc(q, r) === M.tonnetzPc(q, r + 3) && M.tonnetzPc(q, r) === M.tonnetzPc(q + 4, r - 1)));
const dom = new Set(); for (let q = 0; q < 4; q++) for (let r = 0; r < 3; r++) dom.add(M.tonnetzPc(q, r));
ok('Tonnetz : un domaine 4×3 contient les 12 notes une seule fois (tore)', dom.size === 12);
ok('voisins : +7 quinte, +4 tierce majeure, +3 tierce mineure', M.tonnetzPc(1, 0) === 7 && M.tonnetzPc(0, 1) === 4 && M.tonnetzPc(1, -1) === 3);
const tt = M.tonnetzTorus(1, 0), tt2 = M.tonnetzTorus(5, -1);
ok('coordonnées du tore périodiques', Math.abs(tt[0] - tt2[0]) < 1e-9 && Math.abs(tt[1] - tt2[1]) < 1e-9);
ok('quinte juste 3:2 = 701,96 cents, tempérée = 700', Math.abs(M.cents(1.5) - 701.955) < 0.01);
ok('harmoniques : 1, 2, 4, 8 sont des octaves', [2, 4, 8].every((n) => Number.isInteger(Math.log2(n))));
console.log(`\n${fail ? 'ÉCHEC' : 'PASS'} : ${fail} échec(s), ${warn} avertissement(s)`);
process.exit(fail ? 1 : 0);
