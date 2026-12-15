# Géométrie sacrée · ce qui se confirme (v0.1.3, prototype)

v0.1.3 (15 déc. 2026, go de Pascal « Go, corrige les deux », 8 h 41 heure de Toronto) : `js/liens.js` et `tests/liens.mjs` recopiés depuis l’Arbre des 32 Chemins 1.0.10 : la pastille de retour contracte « à le » en « au » (« Retour au Cabinet des 6 sources »). Fichiers communs de nouveau identiques dans les 3 applis. Manifeste sans champ `id` : identifiant par défaut = `start_url` `./`, résolu en /geometrie-sacree/.

Application web interactive en français (mobile d'abord, ordinateur aussi). Sept modules : cercle de Rodin (mod 9), tore musical (Tonnetz), Merkaba et solides de Platon (Three.js), pentacles de Salomon (règle et compas), lettres THEATRE/EARTH/HEART/AETHER, onde et barrière (effet tunnel, Soleil, Casimir), méditation Merkaba et tore, plus une conclusion pratique avec 5 applications et 2 STL pour la Bambu P1S.

Chaque module montre « Ce qui se confirme » (manipulable, recalculé) et « Lecture symbolique ».
Tous les sons sont générés en direct (Web Audio API), après un geste de l'utilisateur. Aucun fichier audio.

- Contrôle des faits : `node tests/contract.mjs`
- QA navigateur : `npm run serve` puis `node tests/e2e.mjs`
- STL : `tools/*.scad` (OpenSCAD) → `files/`

v0.1.1 : cibles tactiles ≥ 44 px (zones réelles vérifiées par elementFromPoint), billes du tore 3D touchables à 22 px du centre, tore 3D entier en portrait (caméra ajustée au ratio), inertie de rotation réduite (~+30 % au lieu de ~+200 %), muet = AudioContext suspendu, STL précachés, garde-fou de version : `node tests/release.mjs` (enregistrer avec `--record` à chaque publication).

v0.1.2 (13 déc. 2026, par APP · Web mobile, go de Pascal transmis par Chef de cabinet) : ajouts seulement, aucun module modifié.
- Blocs « Liens avec les autres applis » en bas de l’accueil, de Pentacles et de Solides ; constellation sur l’accueil et la Conclusion ; `#/<module>/liens` défile vers le bloc.
- **Liens entre applis** (go de Pascal, 13 déc. 2026, 13 h 39, heure de Toronto) : fichiers communs `liens.json` (12 liens affichés sur 14 ; AC5 et AG5 masqués, voir `masques`), `js/liens.js` et `liens.css`, copies identiques dans les 3 dépôts (Arbre des 32 Chemins, Cabinet des 6 sources, Géométrie sacrée) ; à modifier partout à la fois. Source : /workspace/liens-3-applis/carte-liens.md.
- Section « Liens avec les autres applis » : puce avec icône SVG locale de l’appli cible, titre court, étiquette (Établi / Tradition ésotérique / Rapprochement moderne). Toucher : tiroir du bas (raison pour 14 ans, prudence, sources, « Ouvrir dans … »), vibration légère, ressort, glisser vers le bas pour fermer, mouvement réduit respecté.
- Liens profonds `#/<vue>/<élément>` et `?de=<appli>&retour=<élément>` : pastille « Retour à … » (fixe sous l’en-tête, et en haut d’une fiche ouverte par lien). Pied de page « Constellation des 3 applis ».
- Test : `node tests/liens.mjs` (racine http://localhost:38790/ = /workspace/apps servi par `python3 -m http.server 38790`) ou `node tests/liens.mjs https://passcool17.github.io/` : chaque lien dans les deux sens, tiroir, retour, constellation, 0 erreur, 0 requête externe, 0 débordement 412×915 clair/sombre.
- Faible : hors ligne, un lien vers une autre appli ne marche que si cette appli a déjà été ouverte une fois. Titres des planches Gallica connus par le catalogue seulement, images non regardées.
- `node tests/release.mjs --record` refait pour 0.1.2.
