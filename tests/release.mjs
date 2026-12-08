// Release guard: the service-worker cache name must carry the package.json version, and every shipped file must be
// precached (STL included). Usage: node tests/release.mjs   (run before every publication)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
let fail = 0; const ok = (n, c, x = '') => { console.log(`${c ? 'PASS' : 'ÉCHEC'}  ${n}${x ? '  — ' + x : ''}`); if (!c) fail++; };
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const sw = readFileSync('sw.js', 'utf8');
const swv = (sw.match(/const VERSION = '([^']+)'/) || [])[1];
const mainv = (readFileSync('js/main.js', 'utf8').match(/VERSION = '([^']+)'/) || [])[1];
ok('sw.js VERSION = geometrie-sacree-v' + pkg.version, swv === `geometrie-sacree-v${pkg.version}`, swv);
ok('js/main.js VERSION = package.json', mainv === pkg.version, mainv);
const core = (sw.match(/const CORE = \[([\s\S]*?)\];/) || [])[1] || '';
const listed = new Set([...core.matchAll(/'([^']+)'/g)].map((m) => m[1].replace(/^\.\//, '') || '.'));
const skip = new Set(['node_modules', 'shots', 'tests', 'tools', '.git']);
const shipped = [];
(function walk(d) { for (const f of readdirSync(d)) { if (skip.has(f) || f.startsWith('.')) continue; const p = join(d, f); statSync(p).isDirectory() ? walk(p) : shipped.push(relative('.', p)); } })('.');
const runtimeOnly = new Set(['README.md', 'package.json', 'package-lock.json', 'sw.js']); // sw.js is not precached in itself; the browser updates it
const missing = shipped.filter((f) => !listed.has(f) && !runtimeOnly.has(f) && f !== 'index.html');
ok('tous les fichiers publiés sont précachés par le SW (dont files/*.stl)', missing.length === 0, missing.join(', '));
ok('STL dans CORE', ['files/merkaba-40mm.stl', 'files/plaque-graine-de-vie-70mm.stl'].every((f) => listed.has(f)));
// content fingerprint: if shipped files change without a version bump, fail (needs tests/release-fingerprint.json updated with the version)
import { createHash } from 'node:crypto';
const h = createHash('sha256');
for (const f of shipped.filter((f) => !runtimeOnly.has(f)).sort()) { h.update(f); h.update(readFileSync(f)); }
const fp = h.digest('hex');
let rec = {}; try { rec = JSON.parse(readFileSync('tests/release-fingerprint.json', 'utf8')); } catch {}
if (process.argv.includes('--record')) { rec = { version: pkg.version, sha256: fp }; (await import('node:fs')).writeFileSync('tests/release-fingerprint.json', JSON.stringify(rec, null, 2) + '\n'); console.log('enregistré', rec); }
else ok('contenu inchangé depuis l’enregistrement, ou version changée', rec.sha256 === fp || rec.version !== pkg.version, rec.sha256 === fp ? 'identique' : `contenu modifié (enregistré ${rec.version})`);
console.log(`\n${fail ? 'ÉCHEC' : 'PASS'} : ${fail} échec(s)`); process.exit(fail ? 1 : 0);
