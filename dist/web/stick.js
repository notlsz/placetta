import { HA, HAIM, HTOUCH, HX, HY } from '../core/kinds.js';
/** Your side of a game: keys, a mouse, or a finger. The first place a finger touches is the middle of a stick that follows it. */
const KEYS = { ArrowLeft: ['x', -1], ArrowRight: ['x', 1], ArrowUp: ['y', -1], ArrowDown: ['y', 1], KeyA: ['x', -1], KeyD: ['x', 1], KeyW: ['y', -1], KeyS: ['y', 1], Space: ['a', 1], Enter: ['a', 1] }, FREE = .035, FAR = .1;
export class Stick {
  constructor(el, on = () => true) {
    Object.assign(this, { el, on, keys: {}, down: false, from: null, at: null, taps: [] }); const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName), spot = e => { const b = el.getBoundingClientRect(), k = v => Math.min(.999, Math.max(0, v)); return [k((e.clientX - b.x) / b.width), k((e.clientY - b.y) / b.height)]; };
    this.off = []; const add = (t, n, f, o) => { t.addEventListener(n, f, o); this.off.push(() => t.removeEventListener(n, f, o)); };
    add(window, 'keydown', e => { if (!on() || !KEYS[e.code] || typing()) return; e.preventDefault(); this.keys[e.code] = 1; }); add(window, 'keyup', e => { delete this.keys[e.code]; }); add(window, 'blur', () => this.clear());
    add(el, 'pointerdown', e => { if (!on()) return; e.preventDefault(); el.setPointerCapture?.(e.pointerId); this.down = true; this.at = this.from = spot(e); this.taps.push(this.at); });
    add(el, 'pointermove', e => { if (!on()) return; const p = spot(e); if (this.down || e.pointerType === 'mouse') this.at = p; if (this.down && this.from) for (const i of [0, 1]) { const d = p[i] - this.from[i]; if (Math.abs(d) > FAR) this.from = this.from.map((v, j) => j === i ? p[i] - Math.sign(d) * FAR : v); } });
    const up = e => { this.down = false; this.from = null; if (e.pointerType !== 'mouse') this.at = null; }; add(el, 'pointerup', up); add(el, 'pointercancel', up);
  }
  clear() { this.keys = {}; this.down = false; this.from = this.at = null; this.taps = []; }
  /** What that comes to in a game with these keys, for one sixtieth of a second. */
  move(s) {
    const o = { x: 0, y: 0, a: 0 }; for (const c in this.keys) { const [k, d] = KEYS[c]; if (k === 'y' && !(s & HY) && d < 0 && s & HA) o.a = 1; else if (k === 'a') o.a = 1; else o[k] += d; } o.x = Math.sign(o.x); o.y = Math.sign(o.y);
    if (this.down && this.from && !(s & (HAIM | HTOUCH))) { const d = [this.at[0] - this.from[0], this.at[1] - this.from[1]]; if (s & HX && !o.x && Math.abs(d[0]) > FREE) o.x = Math.sign(d[0]); if (s & HY && !o.y && Math.abs(d[1]) > FREE) o.y = Math.sign(d[1]); }
    if (this.down && s & HA) o.a = 1; if (this.at) o.aim = this.at; if (this.taps.length) { o.poke = this.taps.shift(); o.hit = 1; } return o;
  }
  end() { for (const f of this.off) f(); }
}
