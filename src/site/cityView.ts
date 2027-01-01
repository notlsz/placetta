/* The city of /ask (askCity.ts) on a canvas of its own, for a page that shows only the city: the executive briefing on the
   Permission Ontology page, and the demo. It holds what the Earth lends it there: the context, the programs, and the pictures the
   glow is made from. It draws while it's seen, at the screen's own resolution or as much of it as the machine keeps up with
   (steady.ts), and rests when nobody has touched anything for a while. */
import { City, COPY, QV, type Host, type Kind, type Pic, type Uniforms } from "./askCity";
import { Steady } from "./steady";
import { DOWN, UP } from "./glow";

type Prog = { p: WebGLProgram; u: Uniforms };
export type Look = { ox: number; oy: number; room: number; dark: number; from: number; till: number; side: number; foot: number; low: number };
export class CityView {
  city!: City; canvas: HTMLCanvasElement; look: Look = { ox: 0, oy: 0, room: 1, dark: 0, from: 0, till: 1, side: 0, foot: 0, low: 1 }; /** Asked for less motion. */ calm = false; /** The music, or what a page likes the towers to follow. */ bands: (() => ArrayLike<number> | null) | null = null; /** Exposure, in stops. */ ev = 2.35;
  private gl: WebGL2RenderingContext; private P: Record<string, Prog> = {}; private making: [string, WebGLProgram, WebGLShader[]][] = []; private quad: WebGLVertexArrayObject; private kind: [number, number, number]; private hdr: Pic | null = null; private glows: Pic[] = []; private w = 0; private h = 0; private u = 1; private pace = new Steady(); private running = false; private last = 0; private seen = false; private fade = 0; private stirred = 0; private most: number; private own: boolean;
  /** most: how many pixels it may have. own: it keeps its own clock; without it the page moves and draws it. */
  constructor(canvas: HTMLCanvasElement, most = 6e6, own = true) {
    this.canvas = canvas; this.most = most; this.own = own; const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance", preserveDrawingBuffer: !!(window as unknown as { __film?: boolean }).__film }), small = !!gl?.getExtension("EXT_color_buffer_float"); if (!gl || !small && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("no WebGL2"); this.gl = gl; this.kind = small ? [gl.R11F_G11F_B10F, gl.RGB, gl.UNSIGNED_INT_10F_11F_11F_REV] : [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT];
    this.quad = gl.createVertexArray()!; gl.bindVertexArray(this.quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.seen = false; canvas.hidden = true; });
  }
  private make(n: string, vs: string, fs: string): void { const gl = this.gl, p = gl.createProgram()!, l = ([[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const).map(([t, src]) => { const x = gl.createShader(t)!; gl.shaderSource(x, src); gl.compileShader(x); gl.attachShader(p, x); return x; }); gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); this.making.push([n, p, l]); }
  private pic(w: number, h: number): Pic { const gl = this.gl, t = gl.createTexture()!; w = Math.max(2, Math.ceil(w)); h = Math.max(2, Math.ceil(h)); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, this.kind[0], w, h, 0, this.kind[1], this.kind[2], null); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
  private use(n: string, to: Pic | null, w = to ? to.w : this.w, h = to ? to.h : this.h): Uniforms { const gl = this.gl, p = this.P[n]; gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, w, h); return p.u; }
  /** Its programs are made beside the page where the browser can do that. */
  async ready(): Promise<City> {
    const gl = this.gl, h: Host = { gl, make: (n, v, f) => this.make(n, v, f), take: (n, to, w, hh) => this.use(n, to, w, hh), tex: (u, n, i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[n], i); }, fill: () => { gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLES, 0, 3); }, pic: (w, hh) => this.pic(w, hh) };
    City.programs(h); this.make("copy", QV, COPY); this.make("down", QV, DOWN); this.make("up", QV, UP); const x = gl.getExtension("KHR_parallel_shader_compile"); if (x) for (let i = 0; i < 400 && this.making.some((m) => !gl.getProgramParameter(m[1], x.COMPLETION_STATUS_KHR)); i++) await new Promise((f) => setTimeout(f, 12));
    for (const [n, p, l] of this.making) { if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(l.map((q) => gl.getShaderInfoLog(q)).join(" ") || (gl.getProgramInfoLog(p) ?? "link")); const u: Uniforms = {}, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number; for (let i = 0; i < c; i++) { const a = gl.getActiveUniform(p, i)!; u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name); } this.P[n] = { p, u }; } this.making = [];
    this.city = new City(h); this.city.calm = this.calm; this.city.on = true; this.size(); new ResizeObserver(() => { this.size(); this.wake(); }).observe(this.canvas); new IntersectionObserver((e) => { this.seen = e[e.length - 1].isIntersecting; if (this.seen) this.stir(); }).observe(this.canvas); for (const e of ["pointermove", "keydown", "scroll", "touchstart"]) addEventListener(e, () => this.stir(), { passive: true }); return this.city;
  }
  /** As sharp as the screen, up to as many pixels as it was given. */
  size(): void {
    const c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio || 1, 3), u = d * Math.min(1, Math.sqrt(this.most / Math.max(1, w * h * d * d))), W = Math.round(w * u), H = Math.round(h * u); this.u = u; const was = this.city.as; this.city.as = W / H; this.city.ox = this.look.ox; this.city.oy = this.look.oy; this.city.room = this.look.room; if (Math.abs(was - this.city.as) > .001) this.city.fit("wide"); if (W === this.w && H === this.h) return;
    const gl = this.gl; this.w = c.width = W; this.h = c.height = H; for (const f of [this.hdr, ...this.glows]) if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); } this.hdr = this.pic(W, H); this.glows = [4, 8, 16, 32, 16, 8, 4].map((n) => this.pic(W / n, H / n));
  }
  /** A place, with its power out. */
  place(name: string, sign: string, kind: Kind, lights: number): void { this.city.build(name, sign, kind); this.city.stand(Array.from({ length: Math.max(1, lights) }, (_, i) => ({ id: `p${i}`, sure: true }))); this.stir(); }
  stir(): void { this.stirred = performance.now(); this.wake(); }
  wake(): void { if (this.running || !this.seen || !this.own) return; this.running = true; this.last = performance.now(); requestAnimationFrame(this.tick); }
  private tick = (): void => { const t = performance.now(), raw = (t - this.last) / 1000; this.last = t; this.move(Math.min(.1, raw)); this.pace.tick(raw); this.draw(t % 997, this.pace.k); if (this.seen && (!this.calm && t - this.stirred < 40000 || this.fade < 1)) requestAnimationFrame(this.tick); else this.running = false; };
  /** A moment later: for the page's own clock, or a film's. */
  move(dt: number): void { this.city.hear(this.bands ? this.bands() : null); let d = dt; while (d > 0) { this.city.step(Math.min(d, 1 / 60)); d -= 1 / 60; } this.fade = Math.min(1, this.fade + dt / .9); }
  draw(seed = 0, k = 1): void { if (!this.hdr) return; const l = this.look; this.city.draw({ hdr: this.hdr, glows: this.glows, w: Math.max(2, Math.round(this.w * k)), h: Math.max(2, Math.round(this.h * k)), px: this.u * k, ev: this.ev, fade: this.fade * this.fade * (3 - 2 * this.fade), seed: this.calm ? 0 : seed, Q: [l.dark, l.from, l.till, l.side], foot: [l.foot, l.low, l.low + .12] }); }
}
