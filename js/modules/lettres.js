import * as A from '../audio.js';
import { ICONS, seg, bindSeg, readSlot, $ } from '../ui.js';
import { compareWords, normalizeWord, midiToFreq } from '../math.js';
const PAIRS = { eh: ['EARTH', 'HEART'], ea: ['EARTH', 'AETHER'], at: ['AETHER', 'THEATRE'], te: ['THEATRE', 'EARTH'] };
const PENTA = [0, 2, 4, 7, 9];
const noteOf = (ch) => { const i = ch.charCodeAt(0) - 65; return midiToFreq(57 + 12 * (Math.floor(i / 5) % 3) + PENTA[i % 5]); };
export function mount(root) {
  const S = { a: 'EARTH', b: 'HEART', arranged: false, t: [] };
  root.innerHTML = `
  <header class="mod-head" data-enter><h1>THEATRE · EARTH · HEART · AETHER</h1>
    <p class="lede">Le post de @scumbunker propose de « réarranger ces lettres ». Fais-le ici : compte les lettres, déplace les tuiles et écoute. Chaque lettre a sa note ; deux mots faits des mêmes lettres sonnent comme le même accord.</p></header>
  <div class="mod-grid">
    <div class="stage">
      <div class="stage-ctl" style="border-top:0">
        <div class="row">${seg('Paire de mots', [['eh', 'EARTH → HEART'], ['ea', 'EARTH → AETHER'], ['at', 'AETHER → THEATRE'], ['te', 'THEATRE → EARTH']], 'eh')}</div>
        <div class="tiles" id="tiles" aria-hidden="true"></div>
        <p class="verdict" id="verdict" aria-live="polite"></p>
        <div class="row">
          <button class="btn primary" id="go" type="button">${ICONS.play} Réarranger</button>
          <button class="btn" id="chord" type="button">${ICONS.play} Écouter les deux accords</button>
        </div>
        <div class="scroll-x"><table class="tbl" id="tbl"></table></div>
        <div class="row" style="align-items:end">
          <div style="flex:1;min-width:140px"><label class="ctl-label" for="wa">Premier mot</label><input type="text" id="wa" maxlength="12" autocomplete="off"></div>
          <div style="flex:1;min-width:140px"><label class="ctl-label" for="wb">Second mot</label><input type="text" id="wb" maxlength="12" autocomplete="off"></div>
          <button class="btn" id="try" type="button">Comparer</button>
        </div>
      </div>
    </div>
    ${readSlot('', `<ul>
      <li><b>EARTH → HEART</b> : anagramme exacte. Les cinq mêmes lettres, une seule a changé de place (le H passe devant).</li>
      <li><b>AETHER</b> = EARTH + un E. Ce n’est pas une anagramme : il faut ajouter une lettre.</li>
      <li><b>THEATRE</b> = AETHER + un T. Il lui faut un T de plus, donc ce n’est pas non plus une anagramme exacte. THEATRE = EARTH + E + T.</li>
      <li>À l’oreille, une vraie anagramme donne exactement le même accord. Dès qu’une lettre s’ajoute, une note s’ajoute et l’accord change.</li>
      <li>Essaie en français : TERRE, CŒUR, ÉTHER, THÉÂTRE. Le jeu ne marche plus : ces rapprochements appartiennent à l’anglais.</li>
    </ul>`, `<p>Le post relie ces mots à « ce qui est en haut est comme ce qui est en bas », la formule de la Table d’émeraude d’Hermès Trismégiste, puis aux ondes électromagnétiques et aux champs toriques : « la même compréhension ».</p>
      <p>Lu comme une méditation, le jeu de lettres dit : la Terre (EARTH) et le cœur (HEART) sont faits de la même matière ; l’éther (AETHER) les enveloppe, et le monde est un théâtre (THEATRE) où cela se joue.</p>
      <p class="note">C’est une belle image pour se souvenir d’une idée. Les lettres, elles, se comptent : la parenté est exacte pour EARTH et HEART, approchée pour les deux autres.</p>`)}
  </div>`;
  const tilesEl = $('#tiles', root), verdict = $('#verdict', root), tbl = $('#tbl', root), wa = $('#wa', root), wb = $('#wb', root);
  const TW = () => (tilesEl.clientWidth < 420 ? 48 : 56);
  function layout() {
    S.t.forEach(clearTimeout); S.t = [];
    const a = normalizeWord(S.a), b = normalizeWord(S.b), cmp = compareWords(a, b);
    wa.value = S.a; wb.value = S.b;
    const tw = TW(); tilesEl.innerHTML = '';
    tilesEl.style.minHeight = `${tw * 2 + 70}px`;
    const used = new Array(b.length).fill(false);
    const tiles = [...a].map((ch, i) => {
      const t = document.createElement('div'); t.className = 'tile'; t.textContent = ch; t.style.width = `${tw - 4}px`; t.style.height = `${tw + 6}px`; t.style.fontSize = `${tw * 0.55}px`;
      t.style.transform = `translate(${i * tw}px, 0)`; tilesEl.appendChild(t);
      const j = [...b].findIndex((c, k) => c === ch && !used[k]); if (j >= 0) used[j] = true;
      return { t, ch, j };
    });
    const missing = [...b].map((c, k) => (!used[k] ? k : -1)).filter((k) => k >= 0).map((k) => {
      const t = document.createElement('div'); t.className = 'tile missing'; t.textContent = b[k]; t.style.width = `${tw - 4}px`; t.style.height = `${tw + 6}px`; t.style.fontSize = `${tw * 0.55}px`;
      t.style.transform = `translate(${k * tw}px, ${tw + 40}px)`; t.style.opacity = '0'; tilesEl.appendChild(t); return t;
    });
    S.arranged = false;
    S.move = () => {
      tiles.forEach(({ t, j }) => { if (j >= 0) t.style.transform = `translate(${j * tw}px, ${tw + 40}px)`; else { t.classList.add('extra', 'gone'); } });
      missing.forEach((t) => (t.style.opacity = '1'));
      S.arranged = true;
    };
    const extra = Object.entries(cmp.onlyA).map(([k, v]) => (v > 1 ? `${v} ${k}` : k)).join(', '), miss = Object.entries(cmp.onlyB).map(([k, v]) => (v > 1 ? `${v} ${k}` : k)).join(', ');
    verdict.textContent = !a || !b ? 'Écris deux mots.' : cmp.isAnagram ? `${a} et ${b} : anagramme exacte.` : `${b} n’est pas une anagramme de ${a}.${miss ? ` Il faut ajouter : ${miss}.` : ''}${extra ? ` En trop : ${extra}.` : ''}`;
    tbl.innerHTML = `<thead><tr><th></th>${cmp.keys.map((k) => `<th>${k}</th>`).join('')}</tr></thead><tbody><tr><th>${a}</th>${cmp.keys.map((k) => `<td>${cmp.ca[k] || 0}</td>`).join('')}</tr><tr><th>${b}</th>${cmp.keys.map((k) => `<td>${cmp.cb[k] || 0}</td>`).join('')}</tr><tr><th>écart</th>${cmp.keys.map((k) => { const d = (cmp.cb[k] || 0) - (cmp.ca[k] || 0); return `<td class="${d ? 'live' : ''}" style="${d ? `color:${d > 0 ? 'var(--gold-2)' : 'var(--rose)'}` : ''}">${d > 0 ? '+' + d : d}</td>`; }).join('')}</tr></tbody>`;
  }
  function playWord(w, when, asChord) { [...normalizeWord(w)].forEach((ch, i) => A.pluck(noteOf(ch), { when: when + (asChord ? i * 0.025 : i * 0.16), gain: asChord ? 0.1 : 0.18, dur: 1.4 })); }
  $('#go', root).addEventListener('click', () => { A.ensure(); if (S.arranged) { layout(); return; } playWord(S.a, 0, false); S.t.push(setTimeout(() => { S.move(); playWord(S.b, 0.1, false); }, 900)); });
  $('#chord', root).addEventListener('click', () => { A.ensure(); playWord(S.a, 0, true); playWord(S.b, 1.8, true); verdict.textContent = compareWords(S.a, S.b).isAnagram ? 'Même accord deux fois : mêmes lettres.' : 'Deux accords différents : une ou des lettres changent.'; });
  bindSeg(root.querySelector('.seg'), (v) => { [S.a, S.b] = PAIRS[v]; layout(); });
  $('#try', root).addEventListener('click', () => { S.a = wa.value.slice(0, 12); S.b = wb.value.slice(0, 12); root.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-pressed', 'false')); layout(); });
  const ro = new ResizeObserver(() => { if (!S.arranged) layout(); }); ro.observe(tilesEl);
  layout();
  return () => { ro.disconnect(); S.t.forEach(clearTimeout); };
}
