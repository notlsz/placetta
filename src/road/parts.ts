import type { Bi } from "../model";
import type { V3 } from "./mesh";
import type { Gate, GateState, Road } from "./road";
import { BINDERS, FRAMES, P } from "./shop.ts";

/* Where each license lives in the store. A sign permit is the sign over the door; a plan check is the kitchen; a fire
   inspection is the hood, the extinguisher, the way out; a seller's permit is the till. Whatever has no thing of its own
   is a paper that must hang where people can read it, so it gets a frame on the wall, and a company's own papers get a
   file on the shelf. Told by what the license is called, in English or Chinese. Pure (scripts/road-test.ts). */
type Kind = Exclude<keyof typeof P, "shell" | "frame" | "binder" | "door"> | "wall" | "file";
const RULES: [Kind, RegExp][] = [
  ["file", /\bein\b|employer identification|雇主识别号|税号/i],
  ["board", /sidewalk sign|a-?frame|sandwich board|sidewalk board|立牌/i],
  ["sign", /\bsign(s|age)?\b(?!.{0,3}(off|up|in)\b)|\bawnings?\b|marquee|招牌|标牌|标识|门头/i],
  ["patio", /sidewalk|outdoor (dining|seating|cafe)|\bpatio\b|roadway (dining|cafe)|parklet|terrace|外摆|户外|露天/i],
  ["bar", /liquor|alcohol|\bbeer\b|\bwine\b|on-premises|\babc\b|spirits|酒/i],
  ["fire", /\bfire\b|\bhood\b|suppression|extinguish|sprinkler|place of assembly|\bpropane\b|消防/i],
  ["aprons", /food handler|handler card|food protection|food manager|manager certif|food safety (cert|card|manager)|servsafe|健康证|食品(处理|保护|安全)/i],
  ["till", /seller.?s permit|sales (and use |& use )?tax|\buse tax\b|certificate of authority|resale|\bvat\b|\bgst\b|销售税|增值税/i],
  ["rota", /payroll|withholding|unemployment|workers.{0,3} comp|disability insurance|\bemployer\b|\bwages?\b|labou?r|new hire|staff|工资|雇主|社保|工伤|劳动/i],
  ["scale", /weigh|\bscales?\b|measures|计量|衡器/i],
  ["music", /\bmusic\b|ascap|\bbmi\b|sesac|entertainment|cabaret|\bdanc|音乐|娱乐|演出/i],
  ["bins", /\bwaste\b(?!water)|trash|garbage|recycl|organics|compost|\bhauler|垃圾|废弃/i],
  ["build", /build-?out|building permit|tenant improvement|construction|alteration|renovation|demolition|plumbing|mechanical|electrical|\bhvac\b|work permit|施工|建筑|装修|改造/i],
  ["kitchen", /plan (check|review)|kitchen|equipment|grease|\bfog\b|wastewater|sewer|backflow|厨房|图纸|排污/i],
  ["tables", /occupancy|zoning|land use|conditional use|\buse permit|planning|\bseating\b|占用|用途|规划/i],
  ["serve", /health permit|permit to operate|food (facility|service|establishment|permit|licen|business)|restaurant (permit|licen)|retail food|public health|catering|bakery|卫生|食品经营|餐饮/i],
  ["file", /\bllc\b|incorporat|articles of|\bdba\b|fictitious|trade name|doing business|foreign qualif|statement of information|operating agreement|\binsurance\b|\bbank\b|trademark|\blease\b|公司|工商|注册|商标|保险|租约/i],
];
export const kindOf = (name: Bi): Kind => { for (const t of [name.en, name.zh]) for (const [k, r] of RULES) if (t && r.test(t)) return k; return "wall"; };

/** A place to stand and what to look at from there, in the store's own axes (shop.ts); where its name hangs; and where
 *  Odelia keeps to in that view, left to right and bottom to top from -1 to 1, or at a point of the store. */
export type Spot = { eye: V3; look: V3; fov: number; tag: V3; by: [number, number] | V3 };
const spot = (eye: V3, look: V3, fov: number, tag: V3, by: Spot["by"] = [.7, -.3]): Spot => ({ eye, look, fov, tag, by });
/** In from the corner by the window: the seats, the papers on the wall, the counter, and her behind it. */
export const WHOLE: Spot = spot([2.35, 1.5, -.85], [-1.35, 1.28, -6.1], 54, [0, 2.9, -6], [.3, 1.46, -6.6]);
/** Opening day, from behind your own counter: the room, the doors, the street. */
export const OPEN: Spot = spot([-.12, 1.52, -7.02], [-.12, 1.34, -1], 47, [0, 2.62, -.1], [1.5, 1.42, -2.1]);
const SPOTS: Record<Exclude<Kind, "wall" | "file">, Spot> = {
  sign: spot([2.9, 1.72, 6.1], [-.1, 2.75, 0], 46, [0, 3.86, .1], [-.66, -.52]), build: spot([1.9, 1.5, -2.9], [-.25, 1.18, -6.6], 56, [.35, .52, -5.62], [-.36, -.6]), kitchen: spot([-1.02, 1.62, -8.02], [1.25, 1.08, -10.2], 62, [.95, 1.62, -9.9], [.46, .3]), serve: spot([.62, 1.4, -4.72], [.42, 1.12, -6.3], 44, [1.3, 1.02, -5.86], [.84, .42]), fire: spot([.35, 1.56, -3.3], [-1.07, 1.58, -8.1], 48, [2.1, 2.85, -9.9], [-.5, .4]),
  aprons: spot([-1.5, 1.5, -6.75], [-3.2, 1.36, -7.35], 56, [-3.1, 1.92, -7.42], [.84, -.4]), rota: spot([-1.62, 1.58, -8.35], [-3.2, 1.55, -8.68], 46, [-3.1, 1.12, -8.72], [.76, -.16]), tables: spot([1.95, 1.42, -4.55], [-1.75, .96, -1.95], 58, [-2.3, 1.2, -2.95], [-.3, -.62]), patio: spot([4.1, 1.62, 5.2], [.35, 1.0, .7], 52, [-1.75, 1.15, 1.25], [-.62, -.5]), bar: spot([1.25, 1.52, -4.35], [2.55, 1.42, -6.45], 52, [2.05, 1.5, -6.16], [.46, -.12]), scale: spot([1.9, 1.36, -4.85], [2.15, .98, -6.0], 44, [2.2, 1.12, -5.95], [.5, .5]),
  music: spot([.9, 1.5, -3.0], [-2.95, 2.55, -.6], 50, [-3.0, 3.2, -.55], [.5, -.45]), till: spot([-1.72, 1.48, -4.5], [-.72, 1.1, -6.0], 46, [-.92, 1.42, -5.9], [.84, .16]), bins: spot([.95, 1.42, -3.55], [2.95, .82, -4.75], 48, [2.96, 1.2, -4.72], [.44, .36]), board: spot([-.15, 1.42, 5.2], [1.0, .66, 2.35], 40, [1.0, 1.12, 2.35], [-.55, -.3]),
};
const frame = (i: number): Spot => { const z = -1.42 - (i % 5) * .76, y = 1.83 + (i < 5 ? .29 : -.29); return spot([-1.28, 1.64, z + .28], [-3.2, y - .02, z], 34, [-3.15, y + .3, z], [.42, i < 5 ? -.5 : .5]); }, file = (i: number): Spot => { const x = -1.255 + i * .082; return spot([x + .42, 1.72, -5.1], [x, 1.9, -7.6], 21, [x, 2.08, -7.6], [.62, -.5]); };

/** One license's place: the part of the store it stands for, where to stand to see it. */
export type Place = { part: number; spot: Spot };
/** A part of the store on a given day: whether this store has it, whether it's real, and whose move it is if not. */
export type Seen = { show: boolean; real: boolean; state: GateState };
/** frames: which license is in each frame on the wall, if any; files: which are on the shelf, in order. */
export type Layout = { places: Place[]; parts: Map<number, Seen>; frames: (number | undefined)[]; files: number[] };

/** Only in a store that has the license for it. Everything else is in every store. */
const EXTRA: Kind[] = ["patio", "bar", "scale", "music", "bins", "board"];
/** Only where food or drink is licensed at all: a nail salon has a counter and seats, and no kitchen, cups or aprons. */
const FOOD: Kind[] = ["kitchen", "serve", "aprons"];
/** A part no license speaks for waits for the first of these that one does: cups don't stand on a counter that isn't there. */
const AFTER: Partial<Record<Kind, Kind[]>> = { build: ["kitchen", "serve", "fire", "tables"], kitchen: ["build", "serve"], serve: ["kitchen", "build"], fire: ["build", "kitchen"], till: ["build", "kitchen", "serve"], aprons: ["build", "kitchen", "serve"], rota: ["build", "kitchen", "serve"], tables: ["build", "kitchen", "serve"], sign: ["build"] };

/** Which frame a paper goes in, the first ones first: where the first look falls, then out from there along the wall. */
const HOOKS = [3, 2, 4, 8, 7, 9, 1, 6, 0, 5];

/** Every license of a road given its place, and every part of the store its state. */
export function layoutOf(road: Pick<Road, "kind" | "gates">): Layout {
  const places: Place[] = [], frames: (number | undefined)[] = Array.from({ length: FRAMES }, () => undefined), files: number[] = [], hung = () => frames.filter(x => x !== undefined).length, by = new Map<Kind, Gate[]>(), open = road.kind === "year", food = road.gates.some(g => FOOD.includes(kindOf(g.name)));
  road.gates.forEach((g, i) => {
    // a person's own card hangs on the wall under their name; two licenses for one thing share it
    let k = open && g.id.startsWith("c-") ? "wall" : kindOf(g.name); if (k === "wall" && hung() >= FRAMES) k = "file"; if (k === "file" && files.length >= BINDERS) k = hung() < FRAMES ? "wall" : "file";
    if (k === "wall") { const h = HOOKS[hung()]; places.push({ part: P.frame + h, spot: frame(h) }); frames[h] = i; }
    else if (k === "file") { const n = Math.min(files.length, BINDERS - 1); places.push({ part: P.binder + n, spot: file(n) }); if (files.length < BINDERS) files.push(i); }
    else { places.push({ part: P[k], spot: SPOTS[k] }); by.set(k, [...(by.get(k) ?? []), g]); }
  });
  const parts = new Map<number, Seen>([[P.shell, { show: true, real: true, state: "done" }], [P.door, { show: true, real: true, state: "done" }]]), own = (k: Kind): Seen | null => { const l = by.get(k), wait = l?.find(g => g.state !== "done"); return l ? { show: true, real: open || !wait, state: wait?.state ?? "done" } : null; };
  for (const k of Object.keys(SPOTS) as (keyof typeof SPOTS)[]) { const o = own(k); if (o) { parts.set(P[k], o); continue; } if (EXTRA.includes(k) || (!food && FOOD.includes(k))) { parts.set(P[k], { show: false, real: true, state: "done" }); continue; } const w = open ? null : (AFTER[k] ?? []).map(own).find(x => x && !x.real); parts.set(P[k], { show: true, real: !w, state: w ? "later" : "done" }); }
  for (let i = 0; i < FRAMES; i++) { const g = road.gates[frames[i] ?? -1]; parts.set(P.frame + i, { show: true, real: open || !g || g.state === "done", state: g?.state ?? "done" }); }
  for (let i = 0; i < BINDERS; i++) { const g = road.gates[files[i]]; parts.set(P.binder + i, { show: !!g, real: open || !g || g.state === "done", state: g?.state ?? "done" }); }
  return { places, parts, frames, files };
}

/** A license's name short enough to hang over the thing it allows: "Building permit for the build-out" is "Building permit". */
export const brief = (name: string) => name.replace(/\s*[(（].*$/, "").replace(/ (?:for|to) (?:the |a |an |your )?[a-z].*$/, "").trim() || name;
