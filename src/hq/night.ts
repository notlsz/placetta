/* Headquarters' stores on the country at night: the map of placetta.com/franchise (src/site/askEarth.ts) with what is so, not what could be. A store nobody has
   joined for stands cold. One that has joined is lit as far as its licenses are in hand, and one that is open is lit whole. The brand's name over it is made of
   lamps, and as much of it is lit as there is in hand of everything, everywhere: every approval lights a little more of it, and it's all lit when they're all open.

   What changed since headquarters last looked comes on in front of it, one store after another. It draws while something moves, somebody's hand is near, or for a
   while after, and not when it's off the screen. No WebGL2, and there is no canvas: src/HqNight.tsx says everything in words either way. */
import { Earth, onEarth } from "../site/askEarth";
import { spell } from "../site/dots";
import { Steady } from "../site/steady";
import type { Lamp, LampState } from "./lamps";

type V3 = [number, number, number];
type Cam = { la: number; lo: number; dist: number; pitch: number; ox: number; oy: number };
type Clock = { now(): number; next(f: () => void): void };
/** family: the letters the name is written in. tag: a store's name and a word on it. */
export type NightOptions = { calm: boolean; family: string; tag(l: Lamp): [string, string]; onready(): void; onfail(): void };
const REST = 24000, clock = (): Clock => (window as unknown as { __clock?: Clock }).__clock ?? { now: () => performance.now(), next: (f) => void requestAnimationFrame(f) };

export class Night {
  private e: Earth | null = null; private c: HTMLCanvasElement; private tags: HTMLElement; private C = clock(); private steady = new Steady(); private filmed = !!(window as unknown as { __film?: boolean }).__film;
  /** What should be, what each light shows now, and which light is which store's. */
  private lamps: Lamp[] = []; private now: { state: LampState; k: number }[] = []; private of: number[] = []; private spots: V3[] = []; private brand = "";
  private due: { t: number; i: number; big: boolean }[] = []; private cam: Cam | null = null; private goal: Cam | null = null; private letters: { x: number; y: number; ink: number }[] = []; private lit = 0; private looking = -1; private held = 0;
  private running = false; private over = false; private seen = true; private last = 0; private stirred = 0; private eyes: IntersectionObserver | null = null; private sizes: ResizeObserver | null = null;
  private root: HTMLElement; private o: NightOptions;
  constructor(root: HTMLElement, o: NightOptions) {
    this.root = root; this.o = o; this.c = document.createElement("canvas"); this.c.setAttribute("aria-hidden", "true"); this.tags = document.createElement("div"); this.tags.className = "hq-tags"; this.tags.setAttribute("aria-hidden", "true"); root.append(this.c, this.tags); void this.raise();
  }
  private async raise(): Promise<void> {
    try {
      const e = new Earth(this.c); e.calm = this.o.calm; const r = await fetch("/data/ask/earth.bin"); if (!r.ok) throw new Error("earth"); const { lights, lines, land } = Earth.open(await r.arrayBuffer()), [img] = await Promise.all([createImageBitmap(land), e.ready()]); await e.stores(); await document.fonts?.ready; if (this.over) { this.free(); return; }
      e.load(lights, img, lines); this.e = e; this.c.addEventListener("webglcontextlost", () => { this.e = null; this.o.onfail(); }); this.place(); this.size(true); this.hands();
      this.sizes = new ResizeObserver(() => this.size()); this.sizes.observe(this.root); this.eyes = new IntersectionObserver((x) => { this.seen = x[x.length - 1].isIntersecting; if (this.seen) this.stir(); }); this.eyes.observe(this.root); for (const n of ["pointermove", "scroll", "keydown", "touchstart"]) addEventListener(n, this.stir, { passive: true }); this.c.classList.add("on"); this.o.onready(); this.stir();
    } catch { this.c.hidden = true; if (!this.over) this.o.onfail(); }
  }
  /** The stores as they are. from: how they were when headquarters last looked, for the ones that have come on since. */
  set(lamps: Lamp[], brand: string, from?: Map<string, LampState>): void {
    // one that is already on its way keeps its turn, or stores that change faster than they arrive would never arrive
    const was = new Map(this.lamps.map((l, i) => [l.key, this.now[i]])), turnOf = new Map(this.due.map((d) => [this.lamps[d.i].key, d.t])), t = this.C.now(); let turn = 0; const first = !this.lamps.length, placed = this.lamps.map((l) => l.key).join("\n"); this.lamps = lamps; this.due = [];
    this.now = lamps.map((l, i) => { const old = was.get(l.key) ?? (from?.has(l.key) ? { state: from.get(l.key)!, k: 0 } : null); if (!old || old.state === l.state || this.o.calm) return { state: l.state, k: l.k }; this.due.push({ t: turnOf.get(l.key) ?? t + (first ? 1500 : 350) + 170 * turn++, i, big: l.state === "open" }); return { ...old }; }); this.due.sort((a, b) => a.t - b.t);
    const same = placed === lamps.map((l) => l.key).join("\n"); if (brand !== this.brand) { this.brand = brand; this.write(); } if (!same && this.e) { this.place(); this.aim(first); } this.stir();
  }
  /** A store's link was just made: its place on the ground answers. */
  ring(key: string): void { const at = this.lamps.find((l) => l.key === key)?.at, j = this.of.findIndex((i) => this.lamps[i].key === key); if (!at || !this.e || this.o.calm) return; this.e.ping(at); const p = this.e.posts[j]; if (p) p.hit = .8; this.stir(); }
  /** All of them at once: the whole country answers. */
  all(): void { const l = this.lamps.filter((x) => x.at); if (!l.length || !this.e || this.o.calm) return; this.e.wave(l[Math.floor(l.length / 2)].at!, 1.1); for (const p of this.e.posts) p.hit = .9; this.stir(); }
  state() { return { on: !!this.e, lamps: this.of.length, lit: this.lit, due: this.due.length, now: this.now.map((x) => x.state), cam: this.cam }; }
  end(): void { this.over = true; this.running = false; this.sizes?.disconnect(); this.eyes?.disconnect(); for (const n of ["pointermove", "scroll", "keydown", "touchstart"]) removeEventListener(n, this.stir); this.free(); this.c.remove(); this.tags.remove(); this.e = null; }
  private free(): void { try { this.c.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { /* it's gone already */ } }

  /* ---- where they stand, and where it's seen from */
  private narrow = () => this.root.clientWidth < 620;
  /** Each at its own town, and a small step aside for every other one there. */
  private place(): void {
    const met = new Map<string, number>(); this.of = []; this.spots = []; this.lamps.forEach((l, i) => { if (!l.at) return; const k = met.get(l.at.join()) ?? 0; met.set(l.at.join(), k + 1); const a = k * 2.39996, d = k ? .0125 * Math.sqrt(k) : 0; this.of.push(i); this.spots.push(onEarth(l.at[0] + (d * Math.cos(a) * 180) / Math.PI, l.at[1] + (d * Math.sin(a) * 180) / Math.PI / Math.cos((l.at[0] * Math.PI) / 180))); });
    if (this.e) { const old = this.e.posts; this.e.posts = this.spots.map((r, j) => { const l = this.lamps[this.of[j]], n = this.now[this.of[j]]; return { r, h: Math.max(.055, Math.min(.11, .0072 * (l.of || 10))) * (this.narrow() ? 1.35 : 1.3), p: old[j]?.p ?? n.k, open: old[j]?.open ?? (n.state === "open" ? 1 : 0), hit: 0, hot: 0 }; }); }
  }
  private size(first = false): void {
    const e = this.e, W = this.root.clientWidth, H = this.root.clientHeight; if (!e || !W || !H) return; const d = Math.min(devicePixelRatio || 1, 3), u = d * Math.min(1, Math.sqrt(5e6 / (W * H * d * d))); e.size(Math.round(W * u), Math.round(H * u), u); e.slim = this.narrow() ? .84 : 1.16; Object.assign(e.frame, { side: 0, dark: 0, foot: 0, low: 1, close: 9, far: 9.1 }); this.write(); this.aim(first); this.stir();
  }
  private aim(now = false): void {
    const e = this.e; if (!e || !this.spots.length) return; const one = this.lamps[this.of[0]].at!, t = this.narrow(), l = this.spots.length > 1 ? this.spots : [this.spots[0], onEarth(one[0] + 3, one[1] + 4), onEarth(one[0] - 3, one[1] - 4)], f = e.fit(l, t ? [.07, .40, .93, .80] : [.09, .385, .91, .80], { pitch: t ? 44 : 46, up: .05, near: .34 }); this.goal = { la: f.p[0], lo: f.p[1], dist: f.dist, pitch: f.pitch, ox: f.ox, oy: f.oy }; if (now || !this.cam || this.o.calm) this.cam = { ...this.goal, dist: this.goal.dist * (this.o.calm ? 1 : 1.16) };
  }
  /** The brand's name, in lamps: lit from its first letter to its last. */
  private write(): void { const W = this.root.clientWidth; if (!this.brand || !W) { this.letters = []; if (this.e) this.e.sky = null; return; } const { pts } = spell(this.brand.slice(0, 40), this.narrow() ? 420 : 760, this.o.family); this.letters = pts.map(([x, y, ink]) => ({ x, y, ink })).sort((a, b) => a.x - b.x || a.y - b.y); }

  /* ---- what moves */
  private stir = (): void => { this.stirred = this.C.now(); this.e?.wake(); if (!this.running && !this.over && this.e) { this.running = true; this.last = this.C.now(); this.C.next(this.tick); } };
  private tick = (): void => {
    const e = this.e, t = this.C.now(), raw = (t - this.last) / 1000, dt = Math.min(.1, raw); this.last = t; if (!e || e.dead || this.over) { this.running = false; return; }
    while (this.due.length && this.due[0].t <= t) { const q = this.due.shift()!, l = this.lamps[q.i], j = this.of.indexOf(q.i); this.now[q.i] = { state: l.state, k: l.k }; const p = e.posts[j]; if (p) { p.hit = 1; e.burst(p.r, q.big ? 1 : .6, q.big ? 9 : 5); this.name(j, 2600); } }
    const k = this.o.calm ? 1 : Math.min(1, dt * 7); let busy = this.due.length > 0, sum = 0; e.posts.forEach((p, j) => { const n = this.now[this.of[j]], q = n.state === "open" ? 1 : n.state === "in" ? Math.max(.1, n.k) : 0, o = n.state === "open" ? 1 : 0, h = j === this.looking ? 1 : 0; if (Math.abs(q - p.p) + Math.abs(o - p.open) + p.hit + Math.abs(h - p.hot) > .004) busy = true; p.p += (q - p.p) * k; p.open += (o - p.open) * k; p.hit = Math.max(0, p.hit - dt * 2.2); p.hot += (h - p.hot) * Math.min(1, dt * 10); });
    for (const n of this.now) sum += n.state === "open" ? 1 : n.k; const share = this.now.length ? sum / this.now.length : 0, town = .16 + .5 * share; if (Math.abs(share - this.lit) > .0005) { this.lit += (share - this.lit) * (this.o.calm ? 1 : Math.min(1, dt * 2.4)); busy = true; } e.lamp += (town - e.lamp) * (this.o.calm ? 1 : Math.min(1, dt * 3));
    if (this.cam && this.goal) { const g = this.goal, c = this.cam, q = this.o.calm ? 1 : 1 - Math.exp(-dt * 1.7); c.la += (g.la - c.la) * q; c.lo += (((g.lo - c.lo + 540) % 360) - 180) * q; c.dist *= Math.pow(g.dist / c.dist, q); c.pitch += (g.pitch - c.pitch) * q; c.ox += (g.ox - c.ox) * q; c.oy += (g.oy - c.oy) * q; if (Math.abs(g.dist / c.dist - 1) > .002) busy = true; const a = t / 1000, s = this.o.calm ? 0 : 1; e.yaw = s * .03 * Math.sin(a * .19); e.rail = { p: [c.la + s * .4 * Math.sin(a * .13), c.lo], dist: c.dist * (1 + s * .01 * Math.sin(a * .23)), pitch: c.pitch }; Object.assign(e.frame, { ox: c.ox, oy: c.oy }); e.wake(); }
    this.stars(t); let d = dt; while (d > 0) { e.step(Math.min(d, 1 / 60)); d -= 1 / 60; } if (!this.filmed) { this.steady.tick(raw); e.k = this.steady.k; } e.draw(this.o.calm ? 0 : (t / 1000) % 997); this.names(t);
    if (this.seen && !document.hidden && (busy || this.tagged.length || this.filmed || !this.o.calm && t - this.stirred < REST)) { this.C.next(this.tick); return; }
    // what stands still is drawn whole, however few pixels the machine could keep up with while it moved
    this.running = false; if (e.k < 1) { e.k = 1; e.wake(); e.draw((t / 1000) % 997); }
  };
  private stars(t: number): void {
    const e = this.e!, n = this.letters.length; if (!n) { e.sky = null; return; } const W = this.root.clientWidth, H = this.root.clientHeight, w = this.narrow() ? 1.62 : 1.16, h = (w * (W / H) * 220) / 1200, out = e.sky?.length === n * 4 ? e.sky : new Float32Array(n * 4), to = this.lit * n, y0 = 1 - (this.narrow() ? .30 : .32), s = this.narrow() ? .52 : .66, c = this.o.calm ? 0 : 1;
    this.letters.forEach((l, i) => { const on = Math.max(0, Math.min(1, to - i + .5)); out[i * 4] = l.x * w; out[i * 4 + 1] = y0 - l.y * h; out[i * 4 + 2] = s * (.74 + .34 * l.ink) * (1 + .1 * Math.sin(i * 7.1)); out[i * 4 + 3] = .05 + on * (.72 + c * .2 * Math.sin(i * 3.7 + t / 420)); }); e.sky = out;
  }

  /* ---- whose light it is */
  private tagged: { j: number; e: HTMLElement; end: number }[] = [];
  private name(j: number, ms: number): void { const l = this.lamps[this.of[j]]; if (!l) return; this.tagged = this.tagged.filter((x) => { if (x.j !== j) return true; x.e.remove(); return false; }); if (ms < 1e9 && (this.tagged.length > (this.narrow() ? 1 : 4) || this.crowded(j))) return; const [a, b] = this.o.tag(l), s = document.createElement("span"), i = document.createElement("i"); s.textContent = a; i.textContent = b; s.append(i); this.tags.append(s); this.tagged.push({ j, e: s, end: ms < 1e9 ? this.C.now() + ms : Infinity }); }
  /** Another name already stands where this one would. */
  private crowded(j: number): boolean { const e = this.e!, W = this.root.clientWidth, H = this.root.clientHeight, p = e.posts[j], [x, y] = e.seen(p.r, p.h * 1.5); return this.tagged.some((g) => { const q = e.posts[g.j]; if (!q) return false; const [a, b] = e.seen(q.r, q.h * 1.5); return Math.abs(a - x) * W < 186 && Math.abs(b - y) * H < 62; }); }
  private names(t: number): void {
    const W = this.root.clientWidth, H = this.root.clientHeight; this.tagged = this.tagged.filter((x) => { const p = this.e?.posts[x.j]; if (!p || t >= x.end || x.end === Infinity && x.j !== this.looking) { x.e.remove(); return false; } const [X, Y] = this.e!.seen(p.r, p.h * 1.5), w = x.e.offsetWidth / 2 + 10; x.e.style.transform = `translate(${Math.max(w, Math.min(W - w, X * W)).toFixed(1)}px,${Math.max(this.narrow() ? 126 : 156, Y * H).toFixed(1)}px) translate(-50%,-100%)`; x.e.style.opacity = x.end === Infinity ? "1" : Math.min(1, (x.end - t) / 400).toFixed(2); return true; });
  }
  private near(x: number, y: number, far: number): number { const b = this.c.getBoundingClientRect(); let best = -1, d = far; this.e?.posts.forEach((p, j) => { for (const u of [0, p.h * .5, p.h]) { const [X, Y] = this.e!.seen(p.r, u), q = Math.hypot(X * b.width - (x - b.left), Y * b.height - (y - b.top)); if (q < d) { d = q; best = j; } } }); return best; }
  private look(j: number): void { if (j === this.looking) return; this.looking = j; if (j >= 0) this.name(j, Infinity); this.c.style.cursor = j >= 0 ? "default" : ""; this.stir(); }
  private hands(): void {
    this.c.addEventListener("pointermove", (x) => { if (x.pointerType !== "touch") this.look(this.near(x.clientX, x.clientY, 24)); }); this.c.addEventListener("pointerleave", (x) => { if (x.pointerType !== "touch") this.look(-1); });
    this.c.addEventListener("click", (x) => { const j = this.near(x.clientX, x.clientY, 40), me = ++this.held; this.look(j); if (j >= 0) setTimeout(() => { if (me === this.held) this.look(-1); }, 3200); });
  }
}
