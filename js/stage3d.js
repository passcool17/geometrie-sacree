// One Three.js renderer per visible module, paused when hidden. Drag (mouse or touch) rotates `group` with inertia.
import * as THREE from 'three';
export { THREE };
// Inertia: the velocity left after release decays exponentially (time constant TAU). Extra rotation after release
// = speed x TAU, so at a normal flick (~400-600 px/s) it adds about a third of the drag, never ~3x.
export const INERTIA = { tau: 0.05, maxV: 3, drag: 0.008 };
// Camera distance so a sphere of radius `radius` around the origin fits in the view for this aspect (portrait or landscape).
export function fitDistance(radius, fovDeg, aspect, margin = 1.06) {
  const vHalf = (fovDeg * Math.PI) / 360, hHalf = Math.atan(Math.tan(vHalf) * aspect);
  return (radius * margin) / Math.sin(Math.min(vHalf, hHalf));
}
export function createStage(host, { fov = 35, dist = 5.2, onTap = null, fitRadius = 0 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 100);
  camera.position.set(0, 0, dist);
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xfff1d6, 1.6); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fd9cc, 0.8); rim.position.set(-4, -2, -3); scene.add(rim);
  const group = new THREE.Group(); scene.add(group);
  if (navigator.webdriver) window.__gsStages = [...(window.__gsStages || []), group]; // test hook only
  const state = { auto: true, vx: 0, vy: 0, dragging: false, running: false, visible: true, frame: null, last: 0 };
  let px = 0, py = 0, moved = 0, downAt = 0;
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', (e) => { state.dragging = true; px = e.clientX; py = e.clientY; moved = 0; downAt = performance.now(); cv.setPointerCapture(e.pointerId); });
  let lastMove = 0;
  cv.addEventListener('pointermove', (e) => {
    if (!state.dragging) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    const t = e.timeStamp || performance.now(), dt = Math.min(0.1, Math.max(0.008, (t - lastMove) / 1000)); lastMove = t;
    // rad/s, smoothed, capped
    const cap = (v) => Math.max(-INERTIA.maxV, Math.min(INERTIA.maxV, v));
    state.vx = cap(0.5 * state.vx + 0.5 * ((dy * INERTIA.drag) / dt)); state.vy = cap(0.5 * state.vy + 0.5 * ((dx * INERTIA.drag) / dt));
    rotate(dy * INERTIA.drag, dx * INERTIA.drag);
  });
  cv.addEventListener('pointerdown', () => { lastMove = performance.now(); state.vx = state.vy = 0; });
  const up = (e) => {
    if (!state.dragging) return; state.dragging = false;
    if (performance.now() - lastMove > 80) { state.vx = state.vy = 0; } // held still before release: no fling
    if (moved < 8 && performance.now() - downAt < 500 && onTap) onTap(e);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => (state.dragging = false));
  const qx = new THREE.Quaternion(), qy = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
  function rotate(ax, ay) { qx.setFromAxisAngle(X, ax); qy.setFromAxisAngle(Y, ay); group.quaternion.premultiply(qy).premultiply(qx); }
  let tick = null;
  function loop(t) {
    state.frame = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (t - (state.last || t)) / 1000); state.last = t;
    if (!state.dragging) {
      if (Math.abs(state.vx) + Math.abs(state.vy) > 1e-3) { rotate(state.vx * dt, state.vy * dt); const k = Math.exp(-dt / INERTIA.tau); state.vx *= k; state.vy *= k; }
      else { state.vx = state.vy = 0; if (state.auto) rotate(0.06 * dt, 0.22 * dt); }
    }
    if (tick) tick(dt, t / 1000);
    renderer.render(scene, camera);
  }
  function resize() {
    const w = host.clientWidth, h = host.clientHeight || w; if (!w) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    if (fitRadius) camera.position.z = fitDistance(fitRadius, fov, camera.aspect);
    camera.updateProjectionMatrix();
    renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
  }
  const ro = new ResizeObserver(resize); ro.observe(host); resize();
  const run = () => { if (!state.running && state.visible && !document.hidden) { state.running = true; state.last = 0; state.frame = requestAnimationFrame(loop); } };
  const halt = () => { state.running = false; cancelAnimationFrame(state.frame); };
  const io = new IntersectionObserver(([en]) => { state.visible = en.isIntersecting; state.visible ? run() : halt(); }); io.observe(host);
  const vis = () => (document.hidden ? halt() : run()); document.addEventListener('visibilitychange', vis);
  run();
  return {
    THREE, renderer, scene, camera, group, state,
    onTick(f) { tick = f; },
    dispose() {
      halt(); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', vis);
      scene.traverse((o) => { o.geometry?.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach((x) => x.dispose()); });
      renderer.dispose(); renderer.forceContextLoss?.(); cv.remove();
    },
  };
}
