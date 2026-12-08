// All sound is synthesised live with the Web Audio API. Nothing is pre-recorded.
let ctx = null, master = null, bus = null, voices = 0;
let muted = localStorage.getItem('gs-muted') === '1';
const listeners = new Set();
const MAX_VOICES = 28;

// v0.1.1: mute suspends the whole AudioContext, so every oscillator and noise source really stops.
let suspendT = null, op = Promise.resolve();
export function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    if (navigator.webdriver) window.__gsAudio = ctx; // test hook only
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.85;
    bus = ctx.createGain(); bus.gain.value = 1;
    bus.connect(master); master.connect(comp); comp.connect(ctx.destination);
  }
  clearTimeout(suspendT);
  if (muted) { suspendLater(); return ctx; }
  if (ctx.state !== 'running') op = op.then(() => ctx.resume()).catch(() => {});
  return ctx;
}
// Suspend after a short fade (the silent playing may lag, but never leaks sound).
function suspendLater() {
  clearTimeout(suspendT);
  suspendT = setTimeout(() => { if (muted && ctx && ctx.state === 'running') op = op.then(() => ctx.suspend()).catch(() => {}); }, 250);
}
export const ready = () => !!ctx && ctx.state === 'running';
export const isMuted = () => muted;
export function setMuted(m) {
  muted = m; localStorage.setItem('gs-muted', m ? '1' : '0');
  if (ctx) {
    master.gain.setTargetAtTime(m ? 0 : 0.85, ctx.currentTime, 0.05);
    if (m) suspendLater(); else ensure();
  }
  listeners.forEach((f) => f(m));
}
export const onMute = (f) => { listeners.add(f); return () => listeners.delete(f); };
const now = () => ctx.currentTime;

function env(g, t, peak, attack, hold, release) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + attack);
  g.gain.setValueAtTime(Math.max(peak, 0.0002), t + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
}
function voice(end) { voices++; setTimeout(() => { voices--; }, (end + 0.1) * 1000); }

export function tone(freq, { dur = 0.5, type = 'sine', gain = 0.18, attack = 0.01, release = 0.5, when = 0, glideTo = null } = {}) {
  if (!ensure() || voices > MAX_VOICES) return;
  const t = now() + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  env(g, t, gain, attack, Math.max(0, dur - attack), release);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + release + 0.05);
  voice(when + dur + release);
}
// Plucked string-like note: triangle + sine octave through a closing low-pass.
export function pluck(freq, { when = 0, gain = 0.2, dur = 0.9 } = {}) {
  if (!ensure() || voices > MAX_VOICES) return;
  const t = now() + when, f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'lowpass'; f.Q.value = 2; f.frequency.setValueAtTime(Math.min(9000, freq * 8), t); f.frequency.exponentialRampToValueAtTime(Math.max(200, freq * 1.5), t + dur);
  env(g, t, gain, 0.004, 0.02, dur);
  for (const [type, mul, lvl] of [['triangle', 1, 1], ['sine', 2, 0.35]]) {
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = freq * mul; og.gain.value = lvl;
    o.connect(og); og.connect(f); o.start(t); o.stop(t + dur + 0.1);
  }
  f.connect(g); g.connect(bus); voice(when + dur);
}
// FM bell.
export function bell(freq, { when = 0, gain = 0.16, dur = 3.2, ratio = 3.5 } = {}) {
  if (!ensure() || voices > MAX_VOICES) return;
  const t = now() + when, car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain(), g = ctx.createGain();
  car.frequency.value = freq; mod.frequency.value = freq * ratio;
  mg.gain.setValueAtTime(freq * 2.2, t); mg.gain.exponentialRampToValueAtTime(freq * 0.05, t + dur);
  mod.connect(mg); mg.connect(car.frequency);
  env(g, t, gain, 0.005, 0.01, dur);
  car.connect(g); g.connect(bus); car.start(t); mod.start(t); car.stop(t + dur + 0.1); mod.stop(t + dur + 0.1); voice(when + dur);
}
export function tick(high = true, { when = 0, gain = 0.12 } = {}) { tone(high ? 1760 : 330, { dur: 0.02, release: 0.06, gain, type: high ? 'triangle' : 'sine', when }); }
export function chord(freqs, { gain = 0.12, dur = 1.6, strum = 0.03, type = 'pluck' } = {}) {
  freqs.forEach((f, i) => (type === 'pluck' ? pluck(f, { when: i * strum, gain, dur }) : tone(f, { when: i * strum, gain, dur, type, attack: 0.04, release: 0.8 })));
}
// Rich periodic wave (harmonics 1..8, 1/n) so that beats between partials are audible.
let rich = null;
function richWave() { if (!rich) { const n = 9, re = new Float32Array(n), im = new Float32Array(n); for (let k = 1; k < n; k++) im[k] = 1 / k; rich = ctx.createPeriodicWave(re, im); } return rich; }
// Sustained voice with live control (intervals, tunnel tone).
export function sustain(freq, { gain = 0.12, rich: useRich = false, type = 'sine' } = {}) {
  if (!ensure()) return null;
  const o = ctx.createOscillator(), g = ctx.createGain();
  if (useRich) o.setPeriodicWave(richWave()); else o.type = type;
  o.frequency.value = freq; g.gain.value = 0.0001; g.gain.setTargetAtTime(gain, now(), 0.08);
  o.connect(g); g.connect(bus); o.start();
  return {
    set(f, gg) { if (f) o.frequency.setTargetAtTime(f, now(), 0.05); if (gg != null) g.gain.setTargetAtTime(Math.max(0.0001, gg), now(), 0.08); },
    stop() { g.gain.setTargetAtTime(0.0001, now(), 0.12); setTimeout(() => { try { o.stop(); } catch {} o.disconnect(); g.disconnect(); }, 700); },
  };
}
// Ambient pad: detuned drones through a breathing low-pass, plus soft generated noise ("souffle").
export function pad(freqs, { gain = 0.1 } = {}) {
  if (!ensure()) return null;
  const out = ctx.createGain(), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; f.Q.value = 0.7;
  out.gain.value = 0.0001; out.gain.setTargetAtTime(gain, now(), 1.5);
  f.connect(out); out.connect(bus);
  const nodes = [];
  freqs.forEach((fr, i) => {
    for (const det of [-5, 5]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i === 0 ? 'sine' : 'triangle'; o.frequency.value = fr; o.detune.value = det;
      g.gain.value = (i === 0 ? 0.5 : 0.22) / freqs.length; o.connect(g); g.connect(f); o.start(); nodes.push(o);
    }
  });
  const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  const ns = ctx.createBufferSource(); ns.buffer = buf; ns.loop = true; const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 700; nf.Q.value = 0.6;
  const ng = ctx.createGain(); ng.gain.value = 0.0001; ns.connect(nf); nf.connect(ng); ng.connect(out); ns.start(); nodes.push(ns);
  return {
    breathe(phase, secs) { // phase 'in' | 'out'
      const t = now();
      f.frequency.cancelScheduledValues(t); f.frequency.setValueAtTime(f.frequency.value, t); f.frequency.linearRampToValueAtTime(phase === 'in' ? 1400 : 420, t + secs);
      ng.gain.cancelScheduledValues(t); ng.gain.setValueAtTime(Math.max(0.0001, ng.gain.value), t); ng.gain.linearRampToValueAtTime(phase === 'in' ? 0.22 : 0.05, t + secs);
    },
    stop() { out.gain.setTargetAtTime(0.0001, now(), 0.6); setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch {} n.disconnect(); }); f.disconnect(); out.disconnect(); }, 3500); },
  };
}
