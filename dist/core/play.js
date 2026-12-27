/**
 * Pixels in, keys out.
 *
 * A model is far too slow to press a key at the right moment, so it does not try. It sets the strategy and
 * writes a small controller. The controller runs right here, many times a second, and sees nothing but the
 * picture: no game data, no memory, no shortcuts. It lives in a sealed worker with no network and no way
 * back into Meg, and is cut off if it ever hangs.
 *
 * If a trained network plays along, its opinion of this picture arrives as `net`, so a controller can be pure
 * strategy: follow the network, except when you know better.
 */
export const SEE = String.raw`
class See {
  next(buf, w, h) { this.was = this.d; this.d = new Uint8ClampedArray(buf); if (this.w !== w || this.h !== h) this.was = null; this.w = w; this.h = h; return this; }
  #i(x, y) { return ((Math.min(this.h - 1, Math.max(0, y * this.h | 0))) * this.w + Math.min(this.w - 1, Math.max(0, x * this.w | 0))) * 4; }
  at(x, y) { const i = this.#i(x, y), d = this.d; return { r: d[i], g: d[i + 1], b: d[i + 2] }; }
  is(x, y, c, tol = 60) { const i = this.#i(x, y), d = this.d, k = See.rgb(c); return Math.abs(d[i] - k[0]) + Math.abs(d[i + 1] - k[1]) + Math.abs(d[i + 2] - k[2]) <= tol; }
  static rgb(c) { return Array.isArray(c) ? c : typeof c === 'object' ? [c.r, c.g, c.b] : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }
  #blobs(hit, box, step, min) { const W = this.w, H = this.h, x0 = (box?.x ?? 0) * W | 0, y0 = (box?.y ?? 0) * H | 0, nx = Math.max(1, ((box?.w ?? 1) * W / step) | 0), ny = Math.max(1, ((box?.h ?? 1) * H / step) | 0), m = new Uint8Array(nx * ny), out = [], q = [];
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (hit(((y0 + y * step) * W + x0 + x * step) * 4)) m[y * nx + x] = 1;
    for (let s = 0; s < m.length; s++) { if (m[s] !== 1) continue; let n = 0, a = nx, b = 0, c = ny, e = 0; q.push(s); m[s] = 2; while (q.length) { const p = q.pop(), x = p % nx, y = p / nx | 0; n++; if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > e) e = y; if (x && m[p - 1] === 1) { m[p - 1] = 2; q.push(p - 1); } if (x < nx - 1 && m[p + 1] === 1) { m[p + 1] = 2; q.push(p + 1); } if (y && m[p - nx] === 1) { m[p - nx] = 2; q.push(p - nx); } if (y < ny - 1 && m[p + nx] === 1) { m[p + nx] = 2; q.push(p + nx); } } if (n >= min) out.push({ x: (x0 + (a + b + 1) / 2 * step) / W, y: (y0 + (c + e + 1) / 2 * step) / H, w: (b - a + 1) * step / W, h: (e - c + 1) * step / H, n }); }
    return out.sort((p, r) => r.n - p.n); }
  find(color, box, { tol = 60, step = 3, min = 4 } = {}) { const [r, g, b] = See.rgb(color), d = this.d; return this.#blobs(i => Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - b) <= tol, box, step, min); }
  moving(box, { tol = 48, step = 4, min = 4 } = {}) { const d = this.d, o = this.was; return o ? this.#blobs(i => Math.abs(d[i] - o[i]) + Math.abs(d[i + 1] - o[i + 1]) + Math.abs(d[i + 2] - o[i + 2]) > tol, box, step, min) : []; }
}`;
const WORKER = `${SEE}
for (const k of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'WebTransport', 'importScripts', 'indexedDB', 'caches', 'BroadcastChannel', 'Worker', 'SharedWorker']) try { Object.defineProperty(self, k, { value: undefined }); } catch {}
let mem = {}; const see = new See(), hub = self.postMessage.bind(self);
self.onmessage = e => { const m = e.data; try { const o = controller(see.next(m.buf, m.w, m.h), mem, m.t, m.net) ?? {}; hub({ n: m.n, keys: [].concat(o.keys ?? []).slice(0, 8).map(String), mouse: o.mouse ?? null, buf: m.buf }, [m.buf]); } catch (x) { hub({ n: m.n, error: String(x.message || x), buf: m.buf }, m.buf ? [m.buf] : []); } };`;
/**
 * The page that goes inside the sealed frame. It builds a worker around the controller (no eval anywhere),
 * passes frames through, and throws the worker away if it takes too long.
 */
export const RUNNER = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' blob:; worker-src blob:"><script>const SRC=${JSON.stringify(WORKER).replace(/</g, '\\u003c')};let w=null,busy=0,code='';const say=(m,t)=>parent.postMessage({play:1,...m},'*',t||[]);
function start(n){w&&w.terminate();busy=0;let up=false;w=new Worker(URL.createObjectURL(new Blob(['function controller(see, mem, t, net) {\\n'+code+'\\n}\\n'+SRC+"\\nhub({ ready: 1 });"],{type:'text/javascript'})));w.onmessage=e=>{if(e.data.ready){up=true;if(n)say({n,ok:1});return}busy=0;say(e.data,e.data.buf?[e.data.buf]:[])};w.onerror=e=>{e.preventDefault();busy=0;say(up||!n?{n:-1,error:e.message}:{n,error:e.message})}}
setInterval(()=>{if(busy&&performance.now()-busy>600){start(0);say({n:-1,error:'It took too long to think, so it was stopped.'})}},200);
addEventListener('message',e=>{const m=e.source===parent&&e.data&&e.data.run;if(!m)return;if(m.code!=null){code=m.code;start(m.n);return}busy=performance.now();w.postMessage(m,m.buf?[m.buf]:[])});say({up:1})<\/script>`;

/** Talks to the sealed controller from the outside. */
export class Pilot {
  #n = 0; #w = new Map();
  constructor(frame) { this.f = frame; this.up = new Promise(ok => { this.on = e => { if (e.source !== frame.contentWindow) return; if (e.data?.sealed) frame.contentWindow.postMessage({ html: RUNNER }, '*'); if (!e.data?.play) return; if (e.data.up) return ok(); if (e.data.n === -1) { for (const f of this.#w.values()) f(e.data); this.#w.clear(); this.onfail?.(e.data.error); return; } this.#w.get(e.data.n)?.(e.data); this.#w.delete(e.data.n); }; addEventListener('message', this.on); }); }
  #ask(m, t) { const n = ++this.#n; return new Promise(ok => { this.#w.set(n, ok); this.f.contentWindow.postMessage({ run: { ...m, n } }, '*', t ?? []); }); }
  async load(code) { await this.up; const r = await this.#ask({ code }); if (r.error) throw new Error(r.error); }
  think(image, t, net = null) { const buf = image.data.buffer; return this.#ask({ buf, w: image.width, h: image.height, t, net }, [buf]); }
  close() { removeEventListener('message', this.on); }
}
/** Turns "these keys are held" into presses and releases. */
export function edges(was, now) { return { down: now.filter(k => !was.includes(k)), up: was.filter(k => !now.includes(k)) }; }
