// v0.1.1 controls that need no browser: release guard is separate (tests/release.mjs); camera fit + inertia math here.
import { readFileSync } from 'node:fs';
let fail = 0; const ok = (n, c, x = '') => { console.log(`${c ? 'PASS' : 'ÉCHEC'}  ${n}${x ? '  — ' + x : ''}`); if (!c) fail++; };
const src = readFileSync('js/stage3d.js', 'utf8');
const fit = src.match(/export function fitDistance[\s\S]*?\n}/)[0];
const fitDistance = new Function(`${fit.replace('export ', '')}; return fitDistance;`)();
const R = 2.23; // torus outer radius + bead
for (const aspect of [1, 0.8, 412 / 915 * 1.0, 1.6]) {
  const d = fitDistance(R, 35, aspect);
  const vHalf = (35 * Math.PI) / 360, hHalf = Math.atan(Math.tan(vHalf) * aspect);
  const halfH = d * Math.tan(vHalf), halfW = d * Math.tan(hHalf);
  ok(`cadrage tore : sphère r=${R} dans la vue, aspect ${aspect.toFixed(2)} (d=${d.toFixed(2)})`, halfW >= R - 1e-9 && halfH >= R - 1e-9, `demi-largeur ${halfW.toFixed(2)}, demi-hauteur ${halfH.toFixed(2)}`);
}
ok('cadrage : aspect 1 demande plus de recul que l’ancienne distance 6,2', fitDistance(R, 35, 1) > 6.2, fitDistance(R, 35, 1).toFixed(2));
// inertia: extra angle after release = v * tau
const tau = +src.match(/tau: ([0-9.]+)/)[1], drag = +src.match(/drag: ([0-9.]+)/)[1];
for (const [px, secs] of [[48, 0.1], [48, 0.2], [100, 0.25]]) {
  const speed = px / secs, v = speed * drag, extra = v * tau, during = px * drag;
  ok(`inertie : glissé ${px}px en ${secs}s → en trop ${(extra / during * 100).toFixed(0)} % du geste (< 60 %)`, extra / during < 0.6);
}
ok('inertie : constante de temps ≤ 0,15 s', tau <= 0.15, String(tau));
ok('inertie : plus de décroissance par image (0.94)', !/state\.vx \*= 0\.94/.test(src));
console.log(`\n${fail ? 'ÉCHEC' : 'PASS'} : ${fail} échec(s)`); process.exit(fail ? 1 : 0);
