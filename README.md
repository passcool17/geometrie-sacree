# Géométrie sacrée · ce qui se confirme (v0.1.1, prototype)

Application web interactive en français (mobile d'abord, ordinateur aussi). Sept modules : cercle de Rodin (mod 9), tore musical (Tonnetz), Merkaba et solides de Platon (Three.js), pentacles de Salomon (règle et compas), lettres THEATRE/EARTH/HEART/AETHER, onde et barrière (effet tunnel, Soleil, Casimir), méditation Merkaba et tore, plus une conclusion pratique avec 5 applications et 2 STL pour la Bambu P1S.

Chaque module montre « Ce qui se confirme » (manipulable, recalculé) et « Lecture symbolique ».
Tous les sons sont générés en direct (Web Audio API), après un geste de l'utilisateur. Aucun fichier audio.

- Contrôle des faits : `node tests/contract.mjs`
- QA navigateur : `npm run serve` puis `node tests/e2e.mjs`
- STL : `tools/*.scad` (OpenSCAD) → `files/`

v0.1.1 : cibles tactiles ≥ 44 px (zones réelles vérifiées par elementFromPoint), billes du tore 3D touchables à 22 px du centre, tore 3D entier en portrait (caméra ajustée au ratio), inertie de rotation réduite (~+30 % au lieu de ~+200 %), muet = AudioContext suspendu, STL précachés, garde-fou de version : `node tests/release.mjs` (enregistrer avec `--record` à chaque publication).
