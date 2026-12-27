import { Beast, art, clamp, mock, type } from './beast.js';
/** The letter on the page. It looks at whoever comes near, and opens its mouth when they come too near. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export async function grow(canvas, { title, onTap }) {
  await Promise.all([art(), document.fonts?.load('900 40px Gabarito').catch(() => {})]); type(); const g = canvas.getContext('2d'), beast = new Beast(mock(title)), t0 = performance.now(); let on = true, seen = false, raf = 0, open = 0, look = [0, 60], at = null, prev = 0;
  const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.max(1, Math.round(r.width * d)); canvas.height = Math.max(1, Math.round(r.height * d)); };
  const draw = now => {
    if (seen && on && !still) raf = requestAnimationFrame(draw); const dt = Math.min(.05, (now - prev) / 1000 || 0), t = (now - t0) / 1000, r = canvas.getBoundingClientRect(), k = Math.min(canvas.width / 640, canvas.height / 860), cx = canvas.width / 2 / k, cy = canvas.height / 2 / k - 34; prev = now;
    const p = at ? [(at[0] - r.x) / r.width * canvas.width / k - cx, (at[1] - r.y) / r.height * canvas.height / k - cy] : [Math.sin(t * .7) * 200, 160], want = at && Math.hypot(...p) < 330 ? .95 : Math.max(0, Math.sin(t * .9) - .82) * 4; look = look.map((v, i) => v + (p[i] - v) * Math.min(1, dt * 7)); open += (want - open) * Math.min(1, dt * (want > open ? 14 : 6));
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, canvas.width / k, canvas.height / k); g.fillStyle = 'rgba(16,24,44,.14)'; g.beginPath(); g.ellipse(cx, cy + 372, 220, 28, 0, 0, 7); g.fill(); beast.draw(g, cx, cy, 1.02, still ? 0 : t, { open: still ? .8 : clamp(open), look, blink: !still && t % 3.7 < .1 ? 1 : 0 });
  };
  const move = e => { at = [e.clientX, e.clientY]; }, out = () => { at = null; }, io = new IntersectionObserver(l => { seen = l.some(x => x.isIntersecting); cancelAnimationFrame(raf); if (seen) { prev = performance.now(); raf = requestAnimationFrame(draw); } }), ro = new ResizeObserver(() => { size(); if (still) draw(performance.now()); });
  size(); addEventListener('pointermove', move, { passive: true }); document.addEventListener('pointerleave', out); canvas.addEventListener('click', onTap); io.observe(canvas); ro.observe(canvas);
  return () => { on = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', out); };
}
