// Small DOM helpers and the authored icon set (one stroke weight).
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const P = { fill: 'none', stroke: 'currentColor', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
const attrs = Object.entries(P).map(([k, v]) => `${k}="${v}"`).join(' ');
export const ICONS = {
  sound: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>`,
  mute: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></svg>`,
  play: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M8 5.5v13l10-6.5z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13"/></svg>`,
  step: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M6 5.5v13l8-6.5zM18 5.5v13"/></svg>`,
  back: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M18 5.5v13l-8-6.5zM6 5.5v13"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>`,
  arrow: `<svg class="arr" viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  close: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>`,
  check: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.7L16.5 9.5"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/></svg>`,
  download: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>`,
  send: `<svg viewBox="0 0 24 24" ${attrs} aria-hidden="true"><circle cx="6" cy="12" r="2"/><path d="M10 12h10M16 8l4 4-4 4"/></svg>`,
};
export function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
export function seg(name, options, current) {
  return `<div class="seg" role="group" aria-label="${name}">${options.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${v === current}">${l}</button>`).join('')}</div>`;
}
export function bindSeg(root, onPick) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    root.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    onPick(b.dataset.v);
  });
}
export const fmt = (x, d = 2) => x.toLocaleString('fr-CA', { minimumFractionDigits: d, maximumFractionDigits: d });
export function sci(x, d = 2) { if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))); const m = x / 10 ** e; return `${fmt(m, d)} × 10<sup>${e}</sup>`; }
export function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 2600); }
export const readSlot = (head, confirm, symbol) => `
  <div class="read">
    <section class="confirm" aria-labelledby="h-c"><h2 id="h-c">${ICONS.check} Ce qui se confirme</h2>${confirm}</section>
    <section class="symbol" aria-labelledby="h-s"><h2 id="h-s">${ICONS.eye} Lecture symbolique</h2>${symbol}</section>
  </div>`;
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
