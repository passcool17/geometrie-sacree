import * as A from '../audio.js';
import { ICONS, readSlot, fmt, sci, $ } from '../ui.js';
import { barrierWave, transmissionClosed, sunFactors, kelvinHelmholtzYears, casimirPressure } from '../math.js';
export function mount(root) {
  const S = { E: 1.0, V: 2.0, a: 1.0, raf: 0, t0: performance.now(), tone: null, parts: [], sent: 0, passed: 0, wave: null, sendT: null };
  const slider = (id, label, min, max, step, val) => `<div class="slider"><label for="${id}">${label}</label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><output for="${id}" id="${id}-o"></output></div>`;
  root.innerHTML = `
  <header class="mod-head" data-enter><h1>Onde, barrière et vide</h1>
    <p class="lede">Une onde arrive sur une barrière plus haute que son énergie. En physique classique, rien ne passe. Règle la barrière et regarde : une partie de l’onde ressort de l’autre côté. C’est l’effet tunnel, celui qui permet au Soleil de briller.</p></header>
  <div class="mod-grid">
    <div class="stage">
      <canvas id="cv" height="300" aria-label="Onde qui rencontre une barrière"></canvas>
      <div class="stage-ctl">
        ${slider('sE', 'Énergie E', 0.1, 4, 0.05, S.E)}${slider('sV', 'Hauteur V', 0.2, 5, 0.05, S.V)}${slider('sa', 'Largeur', 0.1, 3, 0.05, S.a)}
        <div class="readout" aria-live="polite"><div><b id="rT">—</b><span>passe (onde)</span></div><div><b id="rC">—</b><span>passerait (classique)</span></div><div><b id="rN">—</b><span>particules passées / envoyées</span></div></div>
        <div class="row">
          <button class="btn primary" id="send" type="button">${ICONS.send} Envoyer 100 particules</button>
          <button class="btn" id="hear" type="button" aria-pressed="false">${ICONS.sound} Écouter la transmission</button>
        </div>
      </div>
    </div>
    ${readSlot('', `<ul>
      <li>Tant que E est sous V, la courbe classique dit 0 %. L’onde, elle, ne s’arrête pas net : elle décroît dans la barrière et ressort affaiblie. Le pourcentage affiché est calculé deux fois, par raccordement de l’onde et par la formule fermée, et les deux concordent.</li>
      <li>Envoie 100 particules : chacune passe ou rebondit au hasard (clic aigu ou grave). Le compte réel s’approche du pourcentage calculé. Recommence pour le voir se confirmer.</li>
      <li>Double la largeur : la transmission ne baisse pas de moitié, elle s’effondre (exponentielle). C’est pour cela que l’effet tunnel est rare à notre échelle et fréquent à celle des noyaux.</li>
      <li>« Écouter la transmission » rend la probabilité audible : plus fort et plus aigu quand ça passe mieux.</li>
    </ul>`, `<p>Dans les lectures de l’éther et du champ de point zéro, l’onde qui traverse le mur évoque un champ subtil qui relie tout, où la matière n’est qu’une onde condensée.</p>
      <p>En physique, l’onde décrit une amplitude de probabilité, pas une substance. Le rapprochement avec l’éther est donc une image, à prendre comme symbole : rien n’est tout à fait séparé, une part passe toujours.</p>`)}
  </div>
  <div class="more">
    <div><h3>Le Soleil (post de @PhilosophyOfPhy)</h3>
      <div class="slider" style="margin-bottom:var(--s3)"><label for="sT">Température du cœur</label><input type="range" id="sT" min="5" max="30" step="0.1" value="15.7"><output id="sT-o"></output></div>
      <div class="readout" aria-live="polite"><div><b id="sk">—</b><span>énergie thermique kT</span></div><div><b id="st">—</b><span>chance par effet tunnel, e<sup>−√(E<sub>G</sub>/E)</sup></span></div><div><b id="sc">—</b><span>chance de franchir la barrière (classique)</span></div></div>
      <p style="margin-top:var(--s3)">Deux protons se repoussent ; la barrière fait environ 1 MeV, alors que leur énergie moyenne au cœur du Soleil est de l’ordre du keV. Classiquement, presque aucun ne passerait jamais. Avec l’onde, la chance devient minuscule mais réelle, et le Soleil contient assez de protons pour que cela suffise. E<sub>G</sub> ≈ 493 keV est l’énergie de Gamow, calculée ici à partir des constantes.</p></div>
    <div><h3>La nuance de @kevinsam9</h3>
      <p>Tout corps chaud émet de la lumière, et la physique classique le sait très bien. Ce qu’elle n’explique pas, c’est la durée : si le Soleil brillait seulement en se contractant sous son poids, il s’épuiserait en</p>
      <p class="live" style="font-size:22px" id="kh"></p>
      <p>Or les météorites les plus anciennes ont environ 4,6 milliards d’années, soit environ <span class="live" id="khx"></span> fois plus. Il faut donc une autre source : la fusion, rendue possible par l’effet tunnel.</p></div>
    <div><h3>Le vide qui pousse (effet Casimir)</h3>
      <div class="slider" style="margin-bottom:var(--s3)"><label for="sd">Écart des plaques</label><input type="range" id="sd" min="-8" max="-5" step="0.01" value="-6"><output id="sd-o"></output></div>
      <div class="readout" aria-live="polite"><div><b id="cp">—</b><span>pression, en pascals</span></div><div><b id="ca">—</b><span>fraction de la pression de l’air</span></div></div>
      <p style="margin-top:var(--s3)">Deux plaques très proches sont poussées l’une vers l’autre par le vide quantique, et cette force a été mesurée. Elle est minuscule et varie comme 1/d⁴. Pour en tirer de l’énergie, il faudrait rapprocher les plaques, puis les écarter à nouveau : cela coûte au moins autant. Aucune extraction d’énergie pratique n’a été démontrée.</p></div>
  </div>`;
  const cv = $('#cv', root), ctx = cv.getContext('2d');
  const out = (id, v) => ($(`#${id}`, root).innerHTML = v);
  function size() { const w = cv.clientWidth, h = Math.round(Math.min(340, Math.max(240, w * 0.55))), d = Math.min(devicePixelRatio || 1, 2); cv.width = w * d; cv.height = h * d; cv.style.height = h + 'px'; ctx.setTransform(d, 0, 0, d, 0, 0); }
  const ro = new ResizeObserver(size); ro.observe(cv);
  function update() {
    S.wave = barrierWave(S.E, S.V, S.a);
    const T = S.wave.T, Tc = transmissionClosed(S.E, S.V, S.a);
    out('sE-o', fmt(S.E, 2)); out('sV-o', fmt(S.V, 2)); out('sa-o', fmt(S.a, 2));
    out('rT', T < 0.001 ? sci(T, 1).replace(' × ', '×') : fmt(T * 100, 1) + ' %'); out('rC', S.E >= S.V ? '100 %' : '0 %');
    if (Math.abs(T - Tc) > 1e-6) console.warn('T mismatch', T, Tc);
    if (S.tone) { const lg = Math.max(-6, Math.log10(Math.max(T, 1e-6))); S.tone.set(220 * 2 ** ((lg + 6) / 3), 0.02 + 0.16 * Math.sqrt(T)); }
  }
  function draw(now) {
    S.raf = requestAnimationFrame(draw);
    const w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
    const x0 = -7, x1 = S.a + 7, X = (x) => ((x - x0) / (x1 - x0)) * w, Vmax = 5.4, Y = (e) => h - 26 - (e / Vmax) * (h - 60);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(224,147,127,.18)'; ctx.strokeStyle = 'rgba(224,147,127,.8)'; ctx.lineWidth = 1.2;
    ctx.fillRect(X(0), Y(S.V), X(S.a) - X(0), Y(0) - Y(S.V)); ctx.strokeRect(X(0), Y(S.V), X(S.a) - X(0), Y(0) - Y(S.V));
    ctx.strokeStyle = 'rgba(236,228,212,.3)'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(0, Y(S.E)); ctx.lineTo(w, Y(S.E)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#b5ab98'; ctx.font = '12px Inter'; ctx.fillText('énergie E', 8, Y(S.E) - 6); ctx.fillText('barrière V', X(0) + 4, Y(S.V) - 6);
    const t = (now - S.t0) / 1000 * 1.6, ph = [Math.cos(-S.E * t), Math.sin(-S.E * t)], amp = (h - 60) / Vmax * 0.55;
    const w2 = S.wave; ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(116,196,178,.45)'; ctx.beginPath();
    for (let px = 0; px <= w; px += 2) { const x = x0 + (px / w) * (x1 - x0), z = w2.psi(x), m2 = z[0] * z[0] + z[1] * z[1]; const y = Y(S.E) - Math.min(2.6, Math.sqrt(m2)) * amp; px ? ctx.lineTo(px, y) : ctx.moveTo(px, y); }
    ctx.stroke();
    ctx.lineWidth = 2.2; ctx.strokeStyle = '#dcb766'; ctx.beginPath();
    for (let px = 0; px <= w; px += 2) { const x = x0 + (px / w) * (x1 - x0), z = w2.psi(x), re = z[0] * ph[0] - z[1] * ph[1]; const y = Y(S.E) - Math.max(-2.6, Math.min(2.6, re)) * amp; px ? ctx.lineTo(px, y) : ctx.moveTo(px, y); }
    ctx.stroke();
    // particles
    S.parts = S.parts.filter((p) => p.alive);
    for (const p of S.parts) {
      p.x += p.v * 0.016 * 6;
      if (!p.decided && p.x >= 0) { p.decided = true; if (p.pass) { S.passed++; A.tick(true, { gain: 0.05 }); } else { p.v = -p.v; A.tick(false, { gain: 0.06 }); } out('rN', `${S.passed} / ${S.sent}`); if (p.pass) p.x = S.a; }
      if (p.x < x0 - 1 || p.x > x1 + 1) p.alive = false;
      ctx.fillStyle = p.pass ? '#f0d390' : 'rgba(236,228,212,.7)'; ctx.beginPath(); ctx.arc(X(p.x), Y(S.E) + p.dy, 2.6, 0, 7); ctx.fill();
    }
  }
  const bind = (id, key) => $(`#${id}`, root).addEventListener('input', (e) => { S[key] = +e.target.value; update(); });
  bind('sE', 'E'); bind('sV', 'V'); bind('sa', 'a');
  $('#send', root).addEventListener('click', () => {
    A.ensure(); S.sent = 0; S.passed = 0; clearInterval(S.sendT);
    S.sendT = setInterval(() => { if (S.sent >= 100) return clearInterval(S.sendT); S.sent++; S.parts.push({ x: -7, v: 1, dy: (Math.random() - 0.5) * 30, pass: Math.random() < S.wave.T, decided: false, alive: true }); out('rN', `${S.passed} / ${S.sent}`); }, 45);
  });
  const hear = $('#hear', root);
  hear.addEventListener('click', () => { if (S.tone) { S.tone.stop(); S.tone = null; hear.setAttribute('aria-pressed', 'false'); return; } S.tone = A.sustain(220, { gain: 0.05, type: 'triangle' }); hear.setAttribute('aria-pressed', 'true'); update(); });
  // Sun
  const sun = () => { const T = +$('#sT', root).value, f = sunFactors(T * 1e6); out('sT-o', `${fmt(T, 1)} MK`); out('sk', `${fmt(f.kT, 2)} keV`); out('st', `≈ 10<sup>${fmt(f.log10Tunnel, 1)}</sup>`); out('sc', `≈ 10<sup>${Math.round(f.log10Classical)}</sup>`); };
  $('#sT', root).addEventListener('input', sun); sun();
  const kh = kelvinHelmholtzYears(); out('kh', `environ ${fmt(kh / 1e6, 0)} millions d’années`); out('khx', fmt(4.6e9 / kh, 0));
  const cas = () => { const d = 10 ** +$('#sd', root).value, P = casimirPressure(d); out('sd-o', d < 1e-6 ? `${fmt(d * 1e9, 0)} nm` : `${fmt(d * 1e6, 2)} µm`); out('cp', sci(P, 2)); out('ca', sci(P / 101325, 1)); };
  $('#sd', root).addEventListener('input', cas); cas();
  size(); update(); out('rN', '0 / 0'); S.raf = requestAnimationFrame(draw);
  const vis = () => { cancelAnimationFrame(S.raf); if (!document.hidden) S.raf = requestAnimationFrame(draw); };
  document.addEventListener('visibilitychange', vis);
  return () => { cancelAnimationFrame(S.raf); clearInterval(S.sendT); S.tone?.stop(); ro.disconnect(); document.removeEventListener('visibilitychange', vis); };
}
