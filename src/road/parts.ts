import type { Bi } from "../model";
import type { Gate, GateState, Road } from "./road";

/** The parts of a store a license can stand for, by the number that marks them in the photographs (scripts/store-photo/). */
export const P = { shell: 0, sign: 1, door: 2, build: 3, kitchen: 4, serve: 5, fire: 6, aprons: 7, rota: 8, tables: 9, patio: 10, bar: 11, scale: 12, music: 13, till: 14, bins: 15, board: 16, frame: 32, binder: 48 } as const;
/** How many frames hang on the wall. */
export const FRAMES = 10;

/* Where each license lives in the store. A sign permit is the sign over the door; a plan check is the kitchen; a fire
   inspection is the hood, the extinguisher, the way out; a seller's permit is the till. Whatever has no thing of its own
   in the photographs is a paper that must hang where people can read it, so it gets a frame on the wall. Told by what
   the license is called, in English or Chinese. Pure (scripts/road-test.ts). */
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

/** Where the photographer stood: from the corner by the window; out on the pavement; at the counter; by the aprons; in
 *  the kitchen; in front of the frames; behind the counter, looking out to the street. */
export type View = "whole" | "front" | "till" | "staff" | "kitchen" | "wall" | "open";
/** One license's place: the part of the store it stands for, the photograph that shows it best, and how near to look. */
export type Place = { part: number; view: View; near: number };
/** A part of the store on a given day: whether this store has it, whether it's real, and whose move it is if not. */
export type Seen = { show: boolean; real: boolean; state: GateState };
/** frames: which licenses are in each frame on the wall, first the one that names it. */
export type Layout = { places: Place[]; parts: Map<number, Seen>; frames: number[][] };

type Thing = Exclude<Kind, "wall" | "file" | "patio" | "bar" | "scale" | "music" | "bins" | "board">;
const SEEN: Record<Thing, [View, number]> = { sign: ["front", 1.25], build: ["whole", 1], kitchen: ["kitchen", 1], serve: ["till", 1.3], fire: ["kitchen", 1.5], aprons: ["staff", 1.5], rota: ["staff", 1.6], tables: ["whole", 1.35], till: ["till", 1.6] };
/** Only where food or drink is licensed at all: a nail salon has a counter and seats, and no kitchen, cups or aprons. */
const FOOD: Kind[] = ["kitchen", "serve", "aprons"];
/** A part no license speaks for waits for the first of these that one does: cups don't stand on a counter that isn't there. */
const AFTER: Record<Thing, Thing[]> = { build: ["kitchen", "serve", "fire", "tables"], kitchen: ["build", "serve"], serve: ["kitchen", "build"], fire: ["build", "kitchen"], till: ["build", "kitchen", "serve"], aprons: ["build", "kitchen", "serve"], rota: ["build", "kitchen", "serve"], tables: ["build", "kitchen", "serve"], sign: ["build"] };
/** Which frame a paper goes in, the first ones first: where the first look falls, then out from there along the wall. */
const HOOKS = [3, 2, 4, 8, 7, 9, 1, 6, 0, 5];

/** Every license of a road given its place, and every part of the store its state. */
export function layoutOf(road: Pick<Road, "kind" | "gates">): Layout {
  const frames: number[][] = Array.from({ length: FRAMES }, () => []), by = new Map<Thing, Gate[]>(), open = road.kind === "year", food = road.gates.some(g => FOOD.includes(kindOf(g.name))); let papers = 0;
  const places = road.gates.map((g, i): Place => {
    // a person's own card hangs on the wall under their name; two licenses for one thing share it, and so do papers past the last frame
    const k = open && g.id.startsWith("c-") ? "wall" : kindOf(g.name); if (k in SEEN) { const t = k as Thing, [view, near] = t === "fire" && !food ? ["staff", 1.4] as const : SEEN[t]; by.set(t, [...(by.get(t) ?? []), g]); return { part: P[t], view, near }; }
    const h = HOOKS[papers++ % FRAMES]; frames[h].push(i); return { part: P.frame + h, view: "wall", near: 1.7 };
  });
  const parts = new Map<number, Seen>([[P.shell, { show: true, real: true, state: "done" }], [P.door, { show: true, real: true, state: "done" }]]), own = (k: Thing): Seen | null => { const l = by.get(k), wait = l?.find(g => g.state !== "done"); return l ? { show: true, real: open || !wait, state: (open ? l.find(g => g.state === "you") : wait)?.state ?? "done" } : null; };
  for (const k of Object.keys(SEEN) as Thing[]) { const o = own(k); if (o) { parts.set(P[k], o); continue; } if (!food && FOOD.includes(k)) { parts.set(P[k], { show: false, real: true, state: "done" }); continue; } const w = open ? null : AFTER[k].map(own).find(x => x && !x.real); parts.set(P[k], { show: true, real: !w, state: w ? "later" : "done" }); }
  frames.forEach((l, i) => { const g = l.map(x => road.gates[x]), wait = g.find(x => x.state !== "done"); parts.set(P.frame + i, { show: true, real: open || !wait, state: (open ? g.find(x => x.state === "you") : wait)?.state ?? "done" }); });
  return { places, parts, frames };
}

/** A license's name short enough to hang over the thing it allows: "Building permit for the build-out" is "Building permit". */
export const brief = (name: string) => name.replace(/\s*[(（].*$/, "").replace(/ (?:for|to) (?:the |a |an |your )?[a-z].*$/, "").trim() || name;
