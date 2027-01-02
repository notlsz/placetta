/* The show behind /ask: what happens between a line and its last light. The Earth turns to the place, the camera falls through the
   cloud over it, and the city is there with its power out. Every permission lights its own part of it, one note each. Then its name
   lights up on a roof, and the sky draws what they're doing.

   One plan is made at the start and says when everything happens, in seconds from now, so the words on the page, the lights and the
   music all go by it. Where there is no city to go to (no place yet, a machine that can't, somebody who asked for less motion) the
   lights land on the Earth, as they always did. */
import type { Beam, Earth, Landing } from "./askEarth";
import { dotsOf, type City, type Dots, type Kind } from "./askCity";
import { shape } from "./askPlaces";

export type Clock = { now(): number; later(ms: number, f: () => void): object; move(ms: number, f: (k: number) => void, delay?: number, end?: () => void): object; stop(m?: object): void; wake(): void };
/** What a round is about. key: the place, so the same one isn't flown to twice. */
export type Scene = { n: number; key: string; at: [number, number]; sign: string; kind: Kind; rows: Beam[]; no: boolean; free: boolean; picture: string; /** Its lights come one at a time, when somebody says (`one`), and not by a plan. */ waits?: boolean };
/** When: the city is seen, each light lands, the name comes on, the sky draws. Seconds from t (the clock's own, in seconds). */
export type Plan = { n: number; t: number; seen: number; hits: number[]; name: number; sky: number };
/** What the music asks for: how long from the start to the first light, and how the lights follow it, in seconds from the start. */
export type Score = { lead: number; hits(k: number): number[]; name(last: number): number };

/** Without music, the same steps at an even pace. */
export const EVEN: Score = { lead: 1.9, hits: (k) => { const g = k <= 4 ? .30 : k <= 12 ? .17 : Math.max(.05, 2.1 / k); return Array.from({ length: k }, (_, i) => 1.9 + i * g); }, name: (last) => last + .62 };
const UP = .44, SHOWN = .60;

export class Show {
  city: City | null = null; plan: Plan | null = null; onland: (l: Landing) => void = () => undefined; private earth: Earth; private c: Clock; private due: object[] = []; private scene: Scene | null = null; private key = ""; private pics = new Map<string, Promise<Dots>>(); private base: string; private frame = 0; private calm: boolean;
  /** Which shot the camera is on, for when the window changes shape. */
  private shot: "wide" | "name" | "sky" = "wide";
  constructor(earth: Earth, clock: Clock, o: { base: string; calm: boolean }) { this.earth = earth; this.c = clock; this.base = o.base; this.calm = o.calm; }
  /** The city is made ready while nobody is waiting for it. */
  async ready(): Promise<void> { const c = await this.earth.town(); c.calm = this.calm; c.onland = (i, n, x, y) => this.onland({ i, n, x, y, sure: this.scene?.rows[i]?.sure ?? true, ...(this.scene?.no ? { no: true } : {}) }); this.city = c; }
  get inCity(): boolean { return !!this.city?.on; }
  /** The city on the screen is this place's. */
  here(key: string): boolean { return this.inCity && this.key === key; }
  private at(s: number, f: () => void) { this.due.push(this.c.later(Math.max(0, s) * 1000, f)); }
  private over(from: number, secs: number, f: (k: number) => void) { this.due.push(this.c.move(secs * 1000, f, Math.max(0, from) * 1000)); }
  /** What was going to happen doesn't. */
  drop(): void { for (const d of this.due) this.c.stop(d); this.due = []; this.city?.hold(); }

  /** To a place, and everything after. */
  play(s: Scene, score: Score = EVEN): Plan {
    const e = this.earth, c = this.city!, t = this.c.now() / 1000; this.drop(); const same = this.here(s.key), up = this.inCity && !same ? UP : 0; this.scene = s; const away = e.away(s.at), lead = same ? .16 : Math.max(score.lead, up + .62 + Math.min(.5, away * .28) + SHOWN), shift = lead - score.lead, k = s.free || s.no ? 1 : s.rows.length, hits = score.hits(k).map((x) => x + shift), last = hits[hits.length - 1] ?? lead, name = score.name(last - shift) + shift, seen = same ? 0 : lead - SHOWN;
    const plan: Plan = (this.plan = { n: s.n, t, seen, hits, name, sky: name + .75 }), seed = (this.frame = (this.frame + 7.3) % 50); void this.picture(s.picture);
    if (same && !s.waits) { c.listening = false; this.land(s, plan); return plan; } if (same) { c.scatter(); c.listening = true; c.stand(s.rows); c.goes("wide", .9); this.shot = "wide"; return plan; }
    if (up) { c.scatter(); c.goes("far", up + .05, "in"); this.over(up - .30, .30, (q) => { e.cloud = [q, q, seed]; }); }
    const go = () => { c.on = false; if (up) e.rise(); e.fly(s.at, seen - up, true); }; if (up) { this.at(up, go); this.over(up, .30, (q) => { e.cloud = [1 - q, 1 + q, seed]; }); } else go();
    this.over(seen - .26, .26, (q) => { e.cloud = [q, q * .8, seed + 3]; }); this.at(seen, () => { this.key = s.key; c.build(s.key, s.sign, s.kind); c.listening = !!s.waits; if (s.waits) c.stand(s.rows); else this.land(s, plan); c.on = true; c.goes("wide", 1.05, "out", "far"); this.shot = "wide"; }); this.over(seen, .62, (q) => { e.cloud = [Math.max(0, 1 - q * 1.15), .8 + q, seed + 3]; }); this.c.wake(); return plan;
  }
  private land(s: Scene, p: Plan) {
    const c = this.city!, gone = () => this.c.now() / 1000 - p.t, rows = s.free || s.no ? [{ id: "all", sure: true }] : s.rows, after = (x: number) => x - gone(); c.scatter(); c.stand(rows); p.hits.forEach((h, i) => c.give(i, after(h)));
    if (s.no) { this.at(after(p.hits[0] + .34), () => { c.dark(); c.hit(.7); }); this.at(after(p.hits[0] + .62), () => c.light(0, [1, .07, .03])); return; }
    c.light(after(p.name)); this.at(after(p.name - .55), () => { c.goes("name", 1.15); this.shot = "name"; }); this.at(after(p.sky), () => { if (s.picture === "@rocket" && c.rocket) c.launch(); else void this.picture(s.picture).then((d) => { if (this.scene === s && c.on) c.draws(d, c.as < .8 ? 190 : 330); }); c.goes("sky", 1.7); this.shot = "sky"; });
  }
  /** One light, now, and what it's for drawn over the city. */
  one(i: number, picture?: string): void { const c = this.city; if (!c?.on) return; c.give(i, .02); if (picture === "@boom") { this.yes(); } else if (picture) void this.picture(picture).then((d) => { if (c.on && d.length) c.draws(d, c.as < .8 ? 190 : 330); }); if (this.shot !== "sky") { c.goes("sky", 1.5); this.shot = "sky"; } this.c.wake(); }
  /** That was all of them: the rest of the city, and its name. */
  done(): void { const c = this.city; if (!c?.on) return; c.listening = false; c.parts.forEach((_, i) => c.give(i, .05 + i * .06)); c.light(.95); this.c.wake(); }
  /** The planet again. */
  leave(at: [number, number] | null, keep = false): void {
    this.drop(); this.scene = null; this.plan = null; const e = this.earth, c = this.city; if (!c?.on) { e.cloud = [0, 0, 0]; if (!keep) e.go(at); return; } const seed = (this.frame = (this.frame + 7.3) % 50); c.scatter(); c.goes("far", UP + .05, "in"); this.over(UP - .30, .30, (q) => { e.cloud = [q, q, seed]; }); this.at(UP, () => { c.on = false; e.rise(); e.go(at); }); this.over(UP, .42, (q) => { e.cloud = [1 - q, 1 + q, seed]; }); this.c.wake();
  }
  /** Yes: the sky over the city. */
  yes(): void { const c = this.city; if (!c?.on) return; const gold: [number, number, number] = [1, .62, .22], K: [number, number, number, number, number, [number, number, number]][] = [[-300, 250, -420, 0, 180, gold], [330, 290, -470, .16, 200, [1, .80, .50]], [-520, 360, -640, .42, 230, [.45, .72, 1]], [520, 400, -680, .62, 240, [1, .42, .50]], [-180, 430, -560, .95, 210, [1, .84, .6]], [210, 440, -600, 1.22, 230, gold], [-420, 300, -480, 1.6, 200, [.6, 1, .84]], [420, 330, -520, 1.82, 210, [1, .55, .3]], [0, 520, -640, 2.25, 330, [1, .86, .62]]]; for (const [x, y, z, at, r, col] of K) c.work(x, y * (c.as < .8 ? .8 : 1), z, { r, c: col, at }); c.hit(1); if (this.shot !== "sky") { c.goes("sky", 1.3); this.shot = "sky"; } this.c.wake(); }
  /** A press on the sky: a firework where the finger is. */
  spark(x: number, y: number): boolean { const c = this.city; if (!c?.on) return false; const p = c.above(x, y); if (!p) return false; const H: [number, number, number][] = [[1, .62, .22], [.45, .72, 1], [1, .42, .5], [.6, 1, .84], [1, .86, .62]]; c.work(...p, { r: 150, c: H[(this.tap = (this.tap + 1) % 5)] }); c.hit(.35); this.c.wake(); return true; } private tap = 0;
  fit(): void { this.city?.fit(this.shot); }
  touch(id: string): void { if (this.inCity) this.city!.touch(id); else this.earth.touch(id); }
  private picture(id: string): Promise<Dots> {
    if (!id) return Promise.resolve([]);   // nothing to draw: until 2027-01-01 the page asked for /img/3d/.webp then, and was told no
    let p = this.pics.get(id); if (!p) { p = (async () => { const own = shape(id); if (own) return dotsOf(own); const u = `${this.base}/img/3d/${id}.webp`, given = (window as unknown as { __ask?: Record<string, ArrayBuffer | string> }).__ask?.[u] as ArrayBuffer | undefined, b = given ? new Blob([given], { type: "image/webp" }) : await fetch(u).then((r) => (r.ok ? r.blob() : Promise.reject(new Error(u)))); return dotsOf(await createImageBitmap(b)); })().catch(() => { this.pics.delete(id); return []; }); this.pics.set(id, p); } return p;
  }
}
