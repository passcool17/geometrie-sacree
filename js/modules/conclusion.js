import { ICONS } from '../ui.js';
const G = 'fill="none" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"';
export function mount(root) {
  root.innerHTML = `
  <header class="mod-head" data-enter><h1>Conclusion pratique</h1>
    <p class="lede">Ce qu’on garde après avoir manipulé les sept modules, et comment s’en servir dans la vie de tous les jours.</p></header>
  <div class="mod-grid">
    <div class="prose">
      <h2 style="font-size:26px;margin-bottom:var(--s3);color:var(--verd)">Ce qui se confirme</h2>
      <p>Les cycles du cercle de Rodin sont réels et reviennent toujours, parce qu’on compte en base 10 et que 10 = 9 + 1. Les rapports simples entre fréquences (3:2, 5:4) s’entendent : ils sonnent posés, et les autres battent. La grille des accords se referme bien en tore. La Merkaba est exactement un tétraèdre et son dual, logés dans un cube, et son ombre est l’hexagramme des pentacles. Le pentagramme porte le nombre d’or. L’effet tunnel est réel : sans lui, le Soleil ne brillerait pas depuis des milliards d’années. Le vide a des effets mesurables (Casimir), mais personne n’en a tiré d’énergie utilisable.</p>
      <h2 style="font-size:26px;margin:var(--s5) 0 var(--s3);color:var(--gold);font-style:italic">Ce que la lecture symbolique apporte</h2>
      <p>Ces formes sont de très bons supports pour l’attention : elles sont simples, symétriques, faciles à tracer et à imaginer, et elles relient le geste (le compas), le souffle (4 s / 6 s) et le son (l’accord juste). C’est là leur force pratique, plus que dans une énergie cachée.</p>
      <h2 style="font-size:26px;margin:var(--s5) 0 var(--s3)">La conclusion</h2>
      <p>Utilise la géométrie comme une grammaire de l’attention et de la création : tracer, respirer, écouter et fabriquer. Tout ce qui est mesurable ici, tu peux le revérifier quand tu veux ; tout ce qui est symbolique, tu peux le pratiquer en le sachant symbolique, et juger sur ce que ça change pour toi.</p>
    </div>
    <div>
      <h2 style="font-size:26px">Cinq applications</h2>
      <ol class="apps">
        <li><svg viewBox="0 0 56 56" ${G} aria-hidden="true"><circle cx="28" cy="28" r="10" stroke="#dcb766"/><circle cx="28" cy="18" r="10" stroke="#ece4d4"/><circle cx="36.7" cy="33" r="10" stroke="#74c4b2"/><circle cx="19.3" cy="33" r="10" stroke="#ece4d4"/></svg><div><h3>Tracer chaque matin (5 min)</h3><p>Avec un vrai compas et une règle, trace la graine de vie puis l’hexagramme, comme dans le module Pentacles. Écris ton mot d’intention dans la bande.</p><p class="how"><a href="#/pentacles">Ouvrir Pentacles</a> · une feuille, un compas, un crayon</p></div></li>
        <li><svg viewBox="0 0 56 56" ${G} aria-hidden="true"><path d="M28 8 45 37H11Z" stroke="#dcb766"/><path d="M28 48 11 19h34Z" stroke="#74c4b2"/></svg><div><h3>Méditation Merkaba et tore (7 min)</h3><p>Le soir, la séance guidée : 6 respirations par minute, les deux tétraèdres, puis le tore. Note en une ligne comment tu te sens avant et après, pendant une semaine.</p><p class="how"><a href="#/meditation">Ouvrir Méditation</a> · écouteurs conseillés</p></div></li>
        <li><svg viewBox="0 0 56 56" ${G} aria-hidden="true"><path d="M28 48V10" stroke="#dcb766"/><path d="M28 14c-12 4-12 14 0 18s12 14 0 18" stroke="#74c4b2"/><circle cx="28" cy="10" r="3" stroke="#ece4d4"/></svg><div><h3>Avec le kundalini</h3><p>À la fin d’une série de kriyas, pendant la relaxation : 3 minutes du tore. À l’inspiration, imagine le flux qui monte le long de la colonne ; à l’expiration, il redescend autour du corps. Garde le rythme 4 s / 6 s.</p><p class="how">C’est une visualisation symbolique, à intégrer à ta pratique sans rien forcer.</p></div></li>
        <li><svg viewBox="0 0 56 56" ${G} aria-hidden="true"><path d="M6 28c4-12 8 12 12 0s8 12 12 0 8 12 12 0 6 8 8 4" stroke="#dcb766"/><path d="M6 36c6-6 10 6 16 0s10 6 16 0 10 6 12 2" stroke="#74c4b2"/></svg><div><h3>Expériences sonores</h3><p>Dans le Tore musical, écoute une quinte juste puis tempérée, et compte les battements par seconde. Empile 12 quintes et entends le comma. Dans le cercle de Rodin, écoute la cassure entre 8 et 7.</p><p class="how"><a href="#/tore">Ouvrir le Tore</a> · <a href="#/rodin">Ouvrir Rodin</a></p></div></li>
        <li><svg viewBox="0 0 56 56" ${G} aria-hidden="true"><path d="M10 44h36M16 44V20h24v24" stroke="#ece4d4"/><path d="M28 24 34 34H22Z" stroke="#dcb766"/><path d="M20 12h16" stroke="#74c4b2"/></svg><div><h3>Imprimer sur la Bambu P1S</h3><p>Deux fichiers prêts : une Merkaba pleine (tétraèdres de 40 mm d’arête, 14 sommets, solide fermé) et une plaque graine de vie et hexagramme de 70 mm, en relief, à poser sur un bureau ou à tenir pendant la méditation.</p>
          <p class="how">PETG 0,2 mm. La plaque s’imprime à plat sans support. La Merkaba a besoin de supports en arbre, ou d’être posée sur une face après coupe dans le trancheur. C’est toi qui lances l’impression.</p>
          <div class="row" style="margin-top:var(--s3)"><a class="btn" href="files/merkaba-40mm.stl" download>${ICONS.download} Merkaba 40 mm (STL)</a><a class="btn" href="files/plaque-graine-de-vie-70mm.stl" download>${ICONS.download} Plaque 70 mm (STL)</a></div></div></li>
      </ol>
    </div>
  </div>
  <div class="more"><div>
    <h3>Sources que tu as partagées</h3>
    <ul class="src">
      <li>Clavicule de Salomon, BnF Français 14783 : <a href="https://gallica.bnf.fr/ark:/12148/btv1b10855360r/f2.item" target="_blank" rel="noopener">Gallica</a></li>
      <li>@scumbunker, THEATRE EARTH AETHER : <a href="https://x.com/scumbunker/status/2129637388666507411" target="_blank" rel="noopener">post sur X</a></li>
      <li>@PhilosophyOfPhy, la fusion dans le Soleil par effet tunnel : <a href="https://x.com/PhilosophyOfPhy/status/2129449282877206831" target="_blank" rel="noopener">post sur X</a></li>
      <li>@kevinsam9, la nuance sur la durée de vie du Soleil : <a href="https://x.com/kevinsam9/status/2129623593273397277" target="_blank" rel="noopener">réponse sur X</a></li>
      <li>Les posts de @Earstohearyou (Merkaba, tore, notes) et de @maximumpain333 (Tesla, 64 tétraèdres), le tore musical d’Áureo Puerta Carreño et la vortex math de Marko Rodin, résumés dans les modules.</li>
    </ul></div>
    <div><h3>Comment les chiffres sont vérifiés</h3><p class="src">Chaque nombre affiché (cycles mod 9, sommets et arêtes, angles, comptes de lettres, transmission de l’onde, constantes du Soleil, pression de Casimir) est recalculé dans le navigateur et contrôlé par un script de test livré avec l’application, <code>tests/contract.mjs</code>.</p></div>
  </div>`;
  return () => {};
}
