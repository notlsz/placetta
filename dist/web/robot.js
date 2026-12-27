import { html, lines, num, t, useEffect, useRef, useState } from './lib.js';
import { Arm, JOBS, Robot } from '../core/robot.js';
import { COLORS, loaded, paint } from './arm.js';
/**
 * A robot arm to play with. The person drags the ball, the block or the box, and she goes after it. All she gets is the small picture in the
 * corner, twenty times a second, and all she can do is turn three motors and close her hand. Every arm is another one.
 */
let head; const mind = () => head ??= Arm.load(), any = () => 1 + Math.floor(Math.random() * 1e6), night = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; };
export function RobotArm() {
  const cv = useRef(), eye = useRef(), W = useRef({}), [job, setJob] = useState('follow'), [look, setLook] = useState(any), [ready, setReady] = useState(null), [st, setSt] = useState({ n: 0, m: {}, a: [0, 0, 0] }), color = COLORS[look % 4];
  useEffect(() => { let on = true; Promise.all([Robot.load(), mind(), ...COLORS.map(c => loaded(c))]).then(([r, a]) => { if (on) { Object.assign(W.current, { r, a }); setReady(true); } }, () => on && setReady(false)); return () => { on = false; }; }, []);
  useEffect(() => {
    if (!ready) return; const w = W.current, { r, a } = w, c = cv.current, g = c.getContext('2d'), e = eye.current.getContext('2d'), pic = e.createImageData(96, 96); r.begin(job, look); a.fresh(); w.held = null; let raf, last = performance.now(), due = 0, k = 0, m = {}, n = 0, told = 0; setSt({ n: 0, m: {}, a: [0, 0, 0] });
    const step = now => {
      raf = requestAnimationFrame(step); due = Math.min(6, due + (now - last) * .06); last = now; while (due >= 1) { due--; if (k++ % 3 === 0) { m = a.look(r.picture(), r.scheme); const s = r.small(); for (let i = 0, o = 0; i < s.length; i += 3) { pic.data[o++] = s[i]; pic.data[o++] = s[i + 1]; pic.data[o++] = s[i + 2]; pic.data[o++] = 255; } e.putImageData(pic, 0, 0); } if (w.held) r.place(w.held.i, w.held.x, w.held.y); if (r.tick(m)) n++; }
      const d = Math.min(2, devicePixelRatio || 1), z = Math.round(c.clientWidth * d); if (c.width !== z) c.width = c.height = z; g.clearRect(0, 0, z, z); const p = r.pose(); paint(g, z, z, p, { job, color, dark: night() }); if (now - told > 90) { told = now; setSt({ n, m, a: p.a }); }
    }; raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [ready, job, look]);
  const at = e => { const b = cv.current.getBoundingClientRect(); return [(e.clientX - b.x) / b.width, (e.clientY - b.y) / b.height]; }, down = e => { const w = W.current; if (!ready || job === 'press') return; const [x, y] = at(e), l = w.r.pose().things.slice(0, job === 'follow' ? 1 : 2), i = job === 'follow' ? 0 : l.reduce((b, q, j) => Math.hypot(q[1] - x, q[2] - y) < Math.hypot(l[b][1] - x, l[b][2] - y) ? j : b, 0); w.held = { i, x, y }; w.r.hold(job === 'follow'); e.currentTarget.classList.add('busy'); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* fine */ } }, move = e => { const w = W.current; if (w.held) [w.held.x, w.held.y] = at(e); }, up = e => { const w = W.current; w.held = null; w.r?.hold(false); e.currentTarget.classList.remove('busy'); };
  return html`<div class="arcade robot"><div class=${`table ${job}`}><canvas ref=${cv} width="600" height="600" role="img" aria-label=${t(`ro.p.${job}`)} onPointerDown=${down} onPointerMove=${move} onPointerUp=${up} onPointerCancel=${up}></canvas></div>
    <div class="score"><h1>${lines(t('ro.h'))}</h1><p class="dim" aria-live="polite">${t(`ro.p.${job}`)}</p><div class="chips">${JOBS.map(k => html`<button key=${k} class=${k === job ? 'on' : ''} onClick=${() => { setJob(k); setLook(any()); }}>${t(`ro.k.${k}`)}</button>`)}</div>
      <div class="live"><div class="sees"><canvas ref=${eye} width="96" height="96" aria-hidden="true"></canvas><span>${t('ro.sees')}</span></div><div aria-hidden="true"><div class="motors">${['a', 'b', 'c'].map((k, i) => html`<svg key=${k} class=${st.m[k] ? 'on' : ''} viewBox="-30 -30 60 60"><circle r="28" /><line x1="0" y1="0" x2="0" y2="-17" transform=${`rotate(${(st.a[i] * 180 / Math.PI).toFixed(0)})`} /></svg>`)}</div><span>${t('ro.motors')}</span></div>${job !== 'follow' && html`<div><b>${num(st.n)}</b><span>${t('ro.done')}</span></div>`}</div>
      <div class="row wrap"><button class="alt" onClick=${() => setLook(any())}>${t('ro.new')}</button></div><p class="dim small">${t('ro.why')}</p></div></div>`;
}
