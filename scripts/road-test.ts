/* The store as it will open (src/road): what it says comes from the workspace, every license has its place in the
   photographs, a photograph never shows an edge, and the browser does nothing while you look. npm run test:road */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { roadOf, firstRoad, type Road } from "../src/road/road.ts";
import { FRAMES, P, brief, kindOf, layoutOf, type View } from "../src/road/parts.ts";
import { GLASS, H, TRACE, W, aim, back, behind, closer, css, faces, hang, lookAt, onto, tagOf, type About, type Box, type Frame, type Quad } from "../src/road/look.ts";
import { hasStreet, placeOf, streetOf, whereFrom } from "../src/road/where.ts";
import { pictured } from "../src/road/kinds.ts";
import { against, ganzhi, goodDays, holiday, lunar, lunarSay, officer, quiet, rokuyo } from "../src/road/days.ts";
import { isDark, sunTimes, untilTurn } from "../src/road/hour.ts";
import { lines, strips } from "../src/road/poster.ts";
import { before, homeStore, likeTheRoom, newlyReal, opensOn } from "../src/road/room.ts";
import { shopOf } from "./store-photo/shop.ts";
import views from "./store-photo/views.json";
import { SAMPLE_WS } from "../src/sample.ts";
import type { Application, Store, Workspace } from "../src/model.ts";

let pass = 0, fail = 0;
const ok = (x: unknown, what: string, got?: unknown) => { if (x) pass++; else { fail++; console.error("  no:", what, got === undefined ? "" : JSON.stringify(got)?.slice(0, 400)); } };
const eq = (a: unknown, b: unknown, what: string) => ok(JSON.stringify(a) === JSON.stringify(b), what, { got: a, want: b });
const T = "2026-12-23", B = (en: string, zh = en) => ({ en, zh });
const app = (id: string, status: Application["status"], o: Partial<Application> = {}): Application => ({ id, name: B(id), agency: B("City of Test", "测试市"), level: "city", status, fees: [], est: B("10 days"), source: { label: "", url: "" }, fields: [], checklist: [], ...o }) as Application;
const store = (o: Partial<Store>): Store => ({ id: "s", name: B("Main St"), address: "1 Main St, San Jose, CA", stage: "opening", certs: [], logs: [], apps: [], ...o }) as Store;
const ws = (apps: Application[], stores: Store[]): Workspace => ({ apps, stores, approvals: [], business: B("Test Tea") }) as unknown as Workspace;

// ---- what the road says
{
  const apps = [app("Later", "waiting"), app("Mine", "needs"), app("Agency has it", "review"), app("Done", "approved"), app("Hers", "draft"), app("Card", "todo", { yours: "certificate" })], s = store({ apps: apps.map(a => a.id) }), r = roadOf(s, ws(apps, [s]), T)!;
  eq(r.gates[0].id, "Done", "an approved license is behind her"); eq(r.at, 1, "she stands at the first one that isn't");
  eq(Object.fromEntries(r.gates.map(g => [g.id, g.state])), { ...Object.fromEntries(r.gates.map(g => [g.id, g.state])), Done: "done", Mine: "you", "Agency has it": "agency", Hers: "odelia", Later: "later", Card: "you" }, "each gate's color is who it waits on");
  ok(r.gates.every((g, i) => i < 2 || g.days >= r.gates[i - 1].days), "gates stand in the order they finish", r.gates.map(g => [g.id, g.days]));
  ok(r.gates.every(g => g.line.en && g.line.zh), "every gate says why, in both languages");
  const all = apps.map(a => ({ ...a, status: "approved" as const })), d = roadOf(s, ws(all, [s]), T)!; eq([d.at, d.gates.length], [6, 6], "all approved: she's at the store");
  eq(roadOf(store({ apps: [] }), ws([], []), T), null, "nothing mapped: no road, and nothing drawn");
  const many = Array.from({ length: 60 }, (_, i) => app(`L${i}`, i < 30 ? "approved" : "draft")), m = roadOf(store({ apps: many.map(a => a.id) }), ws(many, []), T)!; ok(m.gates.length <= 24 && m.gates[m.at].state !== "done", "sixty licenses: the ones around her", [m.gates.length, m.at]);
}
{
  const s = store({ stage: "open", certs: [{ id: "a", person: "Marco D.", kind: B("Food Protection Certificate", "食品保护证书"), expires: "2027-01-11" }, { id: "b", person: "Old", kind: B("Card"), expires: "2026-12-20" }, { id: "c", person: "Far", kind: B("Card"), expires: "2029-01-01" }], permits: [{ name: B("Sidewalk permit"), expires: "2027-06-30" }, { name: B("No date"), expires: "" }] }), r = roadOf(s, ws([], [s]), T)!;
  eq(r.gates.map(g => [g.line.en, g.state]), [["Ran out 3 days ago", "you"], ["Runs out in 19 days", "you"], ["Runs out in 189 days", "later"]], "an open store's road is its year: what runs out, in order, and only what's on file");
  eq(roadOf(store({ stage: "open" }), ws([], []), T), null, "nothing on file runs out: no road, never an invented one");
}
{
  const first = firstRoad(SAMPLE_WS, T); eq(first?.road.kind, "opening", "the sample opens on the store that is opening"); ok((SAMPLE_WS.stores ?? []).every(s => { const r = roadOf(s, SAMPLE_WS, T); return !r || (r.at >= 0 && r.at <= r.gates.length); }), "every sample store has a road that holds together");
}

// ---- which license is which part of it
{
  const is = (en: string, k: string, zh = "") => eq(kindOf({ en, zh: zh || en }), k, `${en} is the ${k}`);
  for (const [en, k] of [["Sign permit", "sign"], ["Building permit", "build"], ["Health Facility Plan Check", "kitchen"], ["Environmental Health Permit", "serve"], ["Food Handler Cards", "aprons"], ["Fire Department Inspection", "fire"], ["Seller's Permit", "till"], ["EIN", "file"], ["Employer Identification Number", "file"], ["Business Tax Certificate", "wall"], ["California Employer Payroll Tax Account Number", "rota"], ["Certificate of Occupancy", "tables"], ["Zoning Verification", "tables"], ["Sidewalk Cafe License", "patio"], ["Outdoor dining permit", "patio"], ["Sidewalk Sign Permit", "board"], ["Beer and Wine License", "bar"], ["On-Premises Liquor License", "bar"], ["Music license", "music"], ["Commercial Waste Hauler Agreement", "bins"], ["Weights and Measures Registration", "scale"], ["Articles of Organization", "file"], ["Workers' Compensation Insurance", "rota"], ["Grease Trap Permit", "kitchen"], ["Certificate of Authority to Collect Sales Tax", "till"], ["Food Service Establishment Permit", "serve"], ["Hood and Suppression System Permit", "fire"], ["Plumbing Permit", "build"], ["Something Nobody Has Heard Of", "wall"]] as const) is(en, k);
  for (const [zh, k] of [["招牌许可", "sign"], ["消防检查", "fire"], ["食品经营许可", "serve"], ["酒牌", "bar"], ["销售税许可", "till"], ["施工许可", "build"], ["占用证明", "tables"], ["雇主识别号", "file"]] as const) eq(kindOf({ en: "", zh }), k, `${zh} is the ${k}`);
  eq(["Building permit for the build-out", "Food handler cards (6 staff)", "Health permit to operate", "Certificate of Authority to Collect Sales Tax", "Sign permit", "营业执照（分店）", "(x)", "Marco D.'s Food Protection Certificate"].map(brief), ["Building permit", "Food handler cards", "Health permit", "Certificate of Authority to Collect Sales Tax", "Sign permit", "营业执照", "(x)", "Marco D.'s Food Protection Certificate"], "a label is short, and never empty");
  for (const st of SAMPLE_WS.stores ?? []) { const r = roadOf(st, SAMPLE_WS, T); if (!r) continue; const l = layoutOf(r); eq(l.places.length, r.gates.length, `${st.id}: every license has a place in the store`); ok(l.places.every(p => l.parts.get(p.part)?.show), `${st.id}: and what it stands for is there to see`); r.gates.forEach((g, i) => { const s = l.parts.get(l.places[i].part)!; if (r.kind === "opening" && g.state !== "done") ok(!s.real, `${st.id}: ${g.name.en} isn't approved, so it is still a drawing`); }); if (r.kind === "year") ok([...l.parts.values()].every(p => p.real), `${st.id}: an open store is all there`); }
  const g = (name: string, state: Road["gates"][number]["state"], id = name): Road["gates"][number] => ({ id, name: B(name), line: B("x"), state, days: 5 }), of = (gates: Road["gates"], kind: Road["kind"] = "opening") => layoutOf({ gates, kind });
  { const l = of([g("Fire inspection", "done"), g("Hood permit", "agency")]); eq([l.parts.get(P.fire)!.real, l.parts.get(P.fire)!.state], [false, "agency"], "two licenses for one thing: it is real when both are approved"); }
  { const l = of([g("Building permit", "later"), g("Food Handler Cards", "done"), g("Sign permit", "done")]); eq([P.kitchen, P.till, P.serve, P.sign].map(p => l.parts.get(p)!.real), [false, false, false, true], "with the building not permitted yet there is no counter for a till to stand on"); }
  { const l = of([g("Seller's Permit", "done")]); ok([P.bar, P.patio, P.music, P.scale, P.bins, P.board].every(p => !l.parts.has(p)), "nothing is claimed that is in no photograph"); ok(l.parts.get(P.build)!.real, "and what no license speaks for is simply there"); }
  for (const n of ["Liquor license", "Outdoor dining permit", "Music license", "Weights and Measures Registration", "Commercial Waste Hauler Agreement", "Sidewalk Sign Permit", "EIN"]) { const l = of([g(n, "you")]); eq([l.places[0].view, l.places[0].part, l.frames[3], l.parts.get(P.frame + 3)!.real], ["wall", P.frame + 3, [0], false], `${n} has no thing of its own in the photographs, so it is a paper on the wall`); }
  { const seen = (l: ReturnType<typeof of>) => [P.build, P.tables, P.kitchen, P.serve, P.aprons].map(p => l.parts.get(p)!.show); eq([seen(of([g("Cosmetology Establishment License", "you"), g("Sign permit", "done")])), seen(of([g("Food Service Establishment Permit", "you")]))], [[true, true, false, false, false], [true, true, true, true, true]], "a nail salon gets a counter and seats, not a kitchen and cups"); }
  { const l = of([g("Cosmetology Establishment License", "you"), g("Fire inspection", "you")]); eq(l.places[1].view, "staff", "with no kitchen, the fire inspection is the extinguisher by the door"); }
  { const l = of(Array.from({ length: 30 }, (_, i) => g(`Paper ${i}`, i % 2 ? "done" : "you"))); eq([l.places.length, l.frames.flat().length, new Set(l.places.map(p => p.part)).size], [30, 30, FRAMES], "more papers than the wall holds: they share a frame, and none is lost"); ok(l.frames.every((f, i) => l.parts.get(P.frame + i)!.real === f.every(x => x % 2)), "a frame is real when everything in it is approved"); }
  { const l = of([g("Marco D.'s Food Protection Certificate", "you", "c-1"), g("Food service permit", "later", "p-0")], "year"); eq([l.places[0].part, l.parts.get(P.frame + 3)!.state, l.frames[3]], [P.frame + 3, "you", [0]], "in an open store a person's own card hangs on the wall under their name"); } eq(of([]).places, [], "no licenses: no places");
}

// ---- the photographs: all there, small, and marked by the store they show
const VIEWS: View[] = ["whole", "front", "till", "staff", "kitchen", "wall", "open"], PHOTOS = "src/road/photos";
type Marks = About & { of: string; cam: number[]; grid: string[]; parts: Record<string, { box: number[]; out: string; pen?: string }> };
const marks = Object.fromEntries(VIEWS.map(v => [v, JSON.parse(readFileSync(`${PHOTOS}/${v}.json`, "utf8")) as Marks])) as Record<View, Marks>;
{
  const now = shopOf().kit.mark(); let all = 0;
  for (const v of VIEWS) {
    const m = marks[v], c = (views as unknown as Record<string, { eye: number[]; look: number[]; fov: number }>)[v]; eq(m.of, now, `${v}: photographed in the store as it is now (after a change to a shape, run scripts/store-photo/make.sh)`); eq(m.cam, [...c.eye, ...c.look, c.fov], `${v}: and marked from where it was taken`);
    // a place's finished and bare photographs are one file (scripts/store-photo/two.mjs): its length first, then the two as they are
    for (const t of ["", "-night"]) for (const m of ["", "-m"]) { const p = `${PHOTOS}/${v}${t}${m}.${v === "open" ? "avif" : "two"}`, b = existsSync(p) ? readFileSync(p) : Buffer.alloc(8), k = v === "open" ? b.length : b.readUInt32BE(0), both = v === "open" ? [b] : [b.subarray(4, 4 + k), b.subarray(4 + k)]; both.forEach((x, i) => { all += x.length; ok(x.toString("latin1", 4, 12) === "ftypavif" && x.length < (m ? 110_000 : 230_000), `${v}${t}${i ? "-bare" : ""}${m}: there, and no larger than a page can afford`, x.length); }); }
    const paths = [...Object.values(m.parts).flatMap(p => [p.out, ...(p.pen ? [p.pen] : [])]), ...(m.clear ? [m.clear] : [])]; ok(paths.length > 0 && paths.every(d => /^(M-?\d+[ -]-?\d*l[-\d ]+z?)+$/.test(d)), `${v}: outlines and drawings are numbers and nothing else`);
    ok(m.grid.length === 54 && m.grid.every(r => r.length === 82 && /^[0-9A-Za-f]+$/.test(r)), `${v}: every bit of wall and floor knows what stands nearest`, [m.grid.length, m.grid[0]?.length]); ok(Object.values(m.parts).every(p => p.box.slice(0, 4).every(x => x >= 0 && x <= 1) && p.box[0] <= p.box[2] && p.box[1] <= p.box[3]), `${v}: every part's box is in the picture`);
  }
  ok(all < 3_700_000, "all of the photographs together, both sizes, by day and after dark", all); ok(readdirSync(PHOTOS).every(f => VIEWS.some(v => f.startsWith(v))), "and nothing left over", readdirSync(PHOTOS));
  // every license there is can be seen in the photograph it is shown in
  const every = ["Sign permit", "Building permit", "Plan check", "Health permit", "Fire inspection", "Food handler cards", "Payroll account", "Certificate of occupancy", "Seller's permit", ...Array.from({ length: FRAMES }, (_, i) => `Paper ${i}`)], l = layoutOf({ kind: "opening", gates: every.map((n, i) => ({ id: `${i}`, name: B(n), line: B("x"), state: "you" as const, days: 3 })) });
  l.places.forEach((p, i) => { const b = marks[p.view].parts[p.part]?.box; ok(b && b[4] > (p.view === "wall" ? 9000 : 5000), `${every[i]} is there to see in "${p.view}"`, b); ok(tagOf(p, marks[p.view]), `${every[i]} has a point for its name`); const z = lookAt(p, marks[p.view], [0, 0, 1, 1]); ok(z.every(Number.isFinite) && z[0] < z[2] && z[1] < z[3], `${every[i]} has a piece of the picture to look at`, z); });
  const dry = layoutOf({ kind: "opening", gates: [{ id: "x", name: B("Cosmetology Establishment License"), line: B("x"), state: "you", days: 3 }, { id: "y", name: B("Fire inspection"), line: B("x"), state: "you", days: 3 }] }); ok(marks.staff.parts[P.fire].box[4] > 5000 && dry.places.every(p => marks[p.view].parts[p.part]), "and so can a store's with no kitchen");
  ok(marks.front.sign && faces(marks.front.sign), "the name over the door reads from the street"); for (const v of ["whole", "till"] as const) ok(marks[v].menu && faces(marks[v].menu!), `the board over the counter can be read from "${v}"`); for (const v of ["whole", "wall"] as const) { const seen = marks[v].frames!.filter((q, i) => marks[v].parts[P.frame + i] && faces(q)); ok(seen.length >= (v === "wall" ? 10 : 6), `papers on the wall can be read from "${v}"`, seen.length); }
}
// ---- how one lies on the page: never an edge of it in sight, at any size of screen, whatever is looked at, and on the way there
{
  const covers = (f: Frame, w: number, h: number) => f.k > 0 && f.x <= .01 && f.y <= .01 && f.x + W * f.k >= w - .01 && f.y + H * f.k >= h - .01, sizes = [[375, 430], [390, 430], [768, 430], [1024, 430], [1176, 540], [1600, 540], [320, 430], [2400, 540]] as const, boxes: Box[] = [[0, 0, 1, 1], [.4, .4, .6, .6], [.9, .9, 1, 1], [0, 0, .02, .02], [-.4, -.2, .1, .3], [.5, .5, .5, .5], ...VIEWS.flatMap(v => Object.values(marks[v].parts).map(p => p.box.slice(0, 4) as unknown as Box))]; let bad = 0;
  for (const [w, h] of sizes) for (const b of boxes) for (const most of [1, 1.06, 1.35, 1.7]) { const f = aim(b, w, h, most); if (!covers(f, w, h) || !covers(back(f, w, h, 1.035), w, h) || !covers(closer(f, w / 2, h / 2, 1.16), w, h) || f.k > Math.max(w / W, h / H) * Math.max(1.04, most) + 1e-9) bad++; } eq(bad, 0, "the photograph fills the stage, from every size of it, before, during and after a step");
  const f = aim([.4, .4, .6, .6], 1176, 540, 1.7); ok(Math.abs(f.x + .5 * W * f.k - 588) < 1 && Math.abs(f.y + .5 * H * f.k - 270) < 1, "what is looked at is in the middle", f); ok(/^translate3d\(-?[\d.]+px, -?[\d.]+px, 0\) scale\([\d.]+\)$/.test(css(f)), "as one move the browser can make without drawing", css(f));
  // the street fills every pane, whatever shape its photograph is and wherever its horizon, and meets the room's own horizon
  let gaps = 0; const hz = marks.open.horizon; for (const [pw, ph] of [[1280, 853], [1226, 920], [1280, 560], [1280, 1060], [960, 720], [4000, 3000]]) for (const eye of [.1, .3, .5, .57, .75, .9, .95]) for (const look of [undefined, 0, .3, .6, 1]) { const q = behind({ w: pw, h: ph, eye, look }, hz); if (q.x > GLASS[0] * W + .01 || q.y > GLASS[1] * H + .01 || q.x + pw * q.k < GLASS[2] * W - .01 || q.y + ph * q.k < GLASS[3] * H - .01 || Math.abs(q.y + eye * ph * q.k - hz * H) > .01) gaps++; } eq(gaps, 0, "the street fills the shop front, horizon on horizon, wherever along it the window faces");
  // a word laid on four corners lands on those four corners
  const land = (m: string, x: number, y: number) => { const a = m.slice(9, -1).split(",").map(Number), w = a[3] * x + a[7] * y + a[15]; return [(a[0] * x + a[4] * y + a[12]) / w, (a[1] * x + a[5] * y + a[13]) / w]; }; for (const [name, q] of [["the sign", marks.front.sign!], ["the board", marks.whole.menu!], ...marks.wall.frames!.map((x, i) => [`frame ${i}`, x])] as [string, Quad][]) { const m = onto(300, 400, q), got = [[0, 0], [300, 0], [300, 400], [0, 400]].map(([x, y]) => land(m, x, y)); ok(got.every((p, i) => Math.hypot(p[0] - q[i][0] * W, p[1] - q[i][1] * H) < .6), `words lie on ${name}`, got); }
  ok(!faces([[1, 0], [0, 0], [0, 1], [1, 1]]) && !faces([[.5, .5], [.5, .5], [.5, .5], [.5, .5]]), "and never on the back of a thing, or on nothing"); ok(TRACE > .05 && TRACE < .3, "a trace of what isn't there yet is a trace");
}
// ---- names over things: whole, on the stage, and never one over another
{
  let bad = 0; const r = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); for (let k = 0; k < 400; k++) { const w = 320 + r() * 1200, h = 360 + r() * 180, n = 1 + Math.floor(r() * 14), at = Array.from({ length: n }, () => (r() < .1 ? null : [r() * w, r() * h] as const)), size = at.map(() => 60 + r() * 170), out = hang(at, size, w, h, 0); out.forEach((p, i) => { if (!p) return; if (p[0] - size[i] / 2 < 7 || p[0] + size[i] / 2 > w - 7 || p[1] > h - 60 || p[1] - 32 < 50) bad++; out.forEach((q, j) => { if (q && j > i && Math.abs(q[0] - p[0]) < (size[i] + size[j]) / 2 && Math.abs(q[1] - p[1]) < 32) bad++; }); }); if (at[0] && !out[0]) bad++; } eq(bad, 0, "four hundred crowded stores, and every name shown can be read; the next license's always is");
}
// ---- Home is the store: which one, what came in since, and the day it opens
{
  const S = SAMPLE_WS as Workspace, h = homeStore(S, undefined, T); ok(h && likeTheRoom(S, h.store) && h.road.gates.length > 0, "a tea shop stands in its store"); for (const [n, yes] of [["Tea Rose Nails", false], ["Juniper Hair Salon", false], ["茶语美甲", false], ["Tea Rose Nails & Cafe", true], ["Corner Bakery", true], ["三里咖啡", true]] as const) ok(likeTheRoom({ ...ws([], []), business: B(n, n) } as Workspace, store({ name: B("Main St", "主街") })) === yes, `${n} ${yes ? "stands in the store" : "doesn't stand in somebody else's shop"}`); ok(!likeTheRoom({ ...ws([], []), firstPlan: { what: "Food truck" } } as unknown as Workspace, store({})), "nor a food truck");
  const road = { kind: "opening", end: "2027-04-10", gates: [{ id: "a", state: "done" }, { id: "b", state: "done" }, { id: "c", state: "you" }] } as unknown as Road; eq(newlyReal(road, null), [], "a first visit has no news"); eq(newlyReal(road, ["a"]), ["b"], "what came in since is what wasn't there"); eq(before(road, ["b"]).gates.map(g => g.state), ["done", "agency", "you"], "and a moment before it was still the agency's");
  eq(opensOn({}, road), "2027-04-10", "it opens when the permits are due in"); eq(opensOn({ openDay: "2027-04-17" }, road), "2027-04-17", "or on the day its owner picked"); eq(opensOn({ openDay: "2027-04-03" }, road), "2027-04-10", "unless the permits can't be in by then"); eq(opensOn({ openDay: "2027-04-03" }, { end: null }), "2027-04-03", "with no date of its own, theirs");
}
// ---- night falls when it does outside
{
  const at = (m: number, d: number, hh: number, mm = 0) => new Date(2026, m - 1, d, hh, mm); for (const [m, d, hh, dark] of [[12, 31, 12, false], [12, 31, 20, true], [12, 31, 5, true], [6, 21, 19, false], [6, 21, 22, true], [3, 20, 12, false], [9, 22, 21, true]] as const) ok(isDark(at(m, d, hh)) === dark, `${m}/${d} at ${hh}:00 is ${dark ? "dark" : "light"}`);
  for (let day = 1; day <= 365; day += 13) for (const hh of [0, 6, 11, 17, 23]) { const d = new Date(2026, 0, day, hh, 20), w = untilTurn(d), then = new Date(+d + w + 24e4); ok(w >= 1000 && w <= 864e5 && isDark(then) !== isDark(d), `day ${day}, ${hh}:20: it is looked at again when it has changed`, [w / 36e5]); }
  for (let day = 1; day <= 365; day += 9) for (const lat of [0, 25, 37, 48, 64]) { const { up, down } = sunTimes(new Date(2026, 0, day), lat); ok(Number.isFinite(up) && Number.isFinite(down) && down >= up && up > -120 && down < 1560, `the sun rises and sets on day ${day} at ${lat} degrees`, [up, down]); }
}
// ---- the days a calendar on a wall would say: the old date, the twelve days, the six days, the quiet ones
{
  for (const [d, m, day, leap] of [["2026-02-17", 1, 1], ["2027-02-06", 1, 1], ["2028-01-26", 1, 1], ["2025-01-29", 1, 1], ["2026-09-25", 8, 15], ["2026-06-19", 5, 5], ["2025-07-25", 6, 1, true], ["2026-12-31", 11, 23]] as [string, number, number, boolean?][]) { const l = lunar(d); ok(l && l.month === m && l.day === day && l.leap === !!leap, `${d} is ${leap ? "leap " : ""}${m}/${day}`, l); }
  eq(lunarSay("2026-12-31"), "农历冬月廿三", "said as it is on a calendar"); eq(lunarSay("2027-02-06"), "农历正月初一", "New Year 2027 is the 6th of February in Beijing, four minutes before midnight"); eq([ganzhi("2000-01-01"), ganzhi("2026-12-31"), ganzhi("2024-02-10")], ["戊午", "己卯", "甲辰"], "each day of the sixty");
  const week = Array.from({ length: 800 }, (_, i) => new Date(Date.UTC(2026, 0, 1 + i, 12)).toISOString().slice(0, 10)); ok(week.every(d => "建除满平定执破危成收开闭".includes(officer(d)) && "鼠牛虎兔龙蛇马羊猴鸡狗猪".includes(against(d)) && ["大安", "赤口", "先勝", "友引", "先負", "仏滅"].includes(rokuyo(d))), "every day is one of each"); ok(week.filter(quiet).length > 120 && week.filter(quiet).length < 200, "one day in five has no spirits about", week.filter(quiet).length);
  ok(holiday("2026-11-26") && holiday("2026-12-25") && holiday("2026-07-04") && !holiday("2026-11-19"), "the days the country spends at home");
  for (const l of ["en", "zh", "zh-Hant", "ja", "ko", "es"]) { const g = goodDays("2027-04-10", l); ok(g.length === 3 && g.every((x, i) => x.day > "2027-04-10" && [0, 6].includes(new Date(x.day + "T12:00:00Z").getUTCDay()) && !holiday(x.day) && (!i || x.day > g[i - 1].day)), `${l}: three weekends, all after the permits are in, soonest first`, g); ok(l.startsWith("zh") ? g.every(x => /^[开成满]日$/.test(x.say) && x.old) : l === "ja" ? g.some(x => x.say === "大安") && g.every(x => x.say && x.say !== "仏滅") : l === "ko" ? g.every(x => x.say === "손 없는 날") : g.every(x => !x.say), `${l}: and what its own calendar says of them`, g); }
}
// ---- the picture of opening day: the name lies on its sign, and a long one is broken where a word ends
{
  const q = [[100, 200], [900, 120], [900, 220], [100, 320]] as unknown as Quad, s = strips(600, q); ok(s.length > 20 && s.every(r => [r.sx, r.x, r.y, r.w, r.h, r.skew].every(Number.isFinite) && r.w > 0 && r.h > 0), "a name lies on a sign that is seen from the side", s[0]); ok(s[0].x <= s[s.length - 1].x, "from its left to its right");
  const wide = (t: string) => t.length * 10; eq(lines("Moonleaf Tea", wide, 200, 2), ["Moonleaf Tea"], "a short name is one line"); ok(lines("The Very Long Name Of A Very Small Tea House In San Jose", wide, 200, 2).length <= 2, "a long one is two at most"); ok(lines("The Very Long Name", wide, 100, 3).every(l => !/^\s|\s$/.test(l)), "and no line begins or ends with a space");
}
// ---- where a store's street comes from, and who took it
{
  const shot = { src: "https://thumb.wikimedia.org/x/1280px-Main_St.jpg", w: 1280, h: 853, by: "Somebody", license: "CC BY-SA 4.0", link: "https://commons.wikimedia.org/wiki/File:Main_St.jpg", eye: .57 }; let asked: string[] = []; const ask = (a: string) => { asked.push(a); return Promise.resolve(a.startsWith("1 ") ? { v: 3, shots: [shot, { ...shot, by: "" }, { ...shot, src: "javascript:alert(1)" }, { ...shot, look: "left" }], air: null } : a.startsWith("2 ") ? { junk: true } : null); };
  const s = await placeOf({ id: "flushing", address: "Main St, Flushing, NY (sample)" }, ask); ok(s && s.shots.length === 1 && s.air && !asked.length, "a sample store's street ships with the app: nobody is asked"); ok(["flushing", "sanjose"].length === 2 && [...(s?.shots ?? [])].every(x => x.by && x.license && /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(x.link)), "and says who took it, on what terms, and where it is from");
  eq((await placeOf({ id: "a", address: "1 N First St, San Jose, CA" }, ask))?.shots, [shot], "a customer's comes from the server, and only what can be credited and is a picture's own address"); await placeOf({ id: "a", address: "1 N First St, San Jose, CA" }, ask); eq(asked.length, 1, "and is asked for once");
  eq([await placeOf({ id: "b", address: "2 Broken Rd, Reno, NV" }, ask), await placeOf({ id: "c", address: "San Jose, CA" }, ask), await placeOf({ id: "d", address: "4 Main St, Reno, NV" }, () => Promise.reject(new Error("down"))), await placeOf({ id: "e", address: "5 Main St, Reno, NV" })], [null, null, null, null], "junk, a city alone, a server that is away, nobody to ask: no street, and the store is still there"); eq(asked.length, 2, "and nobody is asked about a city"); asked = [];
  eq(["41-28 Main St, Flushing, NY 11355", "North First Street, San Jose, CA (sample)", "南京西路 1266 号，上海", "", undefined].map(streetOf), ["41-28 Main St", "North First Street", "南京西路 1266 号", "", ""], "a street is called what its owner wrote"); eq([hasStreet("San Jose, CA"), hasStreet("95113"), hasStreet("41-28 Main St, Flushing")], [false, false, true], "a city or a ZIP isn't a street"); eq([whereFrom(null), whereFrom([]), whereFrom({ shots: "x" })], [null, null, null], "nothing is made of nothing");
  const files = readdirSync("src/road/samples").sort(), credits = readFileSync("src/road/samples/README.md", "utf8"); for (const f of files.filter(x => x.endsWith(".avif"))) ok(credits.includes(f), `${f} is credited where it is kept`);
}
// ---- over a visitor's plan: a picture of their store, only where the photographs could be of it
{
  const plan = (what: string, why: "sells" | "imports" | "manufactures" = "sells", stage: "opening" | "open" = "opening") => pictured({ firstPlan: { at: "", what, where: "", apps: 1, why }, stores: [{ stage } as Store] });
  eq(["Milk tea", "boba shop", "Coffee", "café", "Bakery and desserts", "Restaurant", "Mexican restaurant", "ramen shop", "Hot pot", "ice cream parlor", "pizzeria", "奶茶", "奶茶店", "咖啡", "烘焙甜品", "餐厅", "火锅店", "川菜馆子饭店", "面馆"].filter(x => !plan(x)), [], "a tea shop, a café, a bakery and a restaurant, in both languages, open on a picture of the store");
  eq(["food truck", "taco truck", "coffee cart", "ghost kitchen", "catering", "home bakery", "Nail salon", "dental clinic", "Retail", "Furniture", "Packaging factory", "tea importer", "Packaged food importer", "restaurant equipment supplier", "coffee vending machines", "online cake shop", "餐车", "云厨房", "茶叶进口", "美甲店", "牙科诊所", "家具", "预包装食品进口商"].filter(x => plan(x)), [], "a truck, a kitchen with no door, a salon, a clinic, a factory and an importer aren't shown somebody else's shop");
  eq([plan("Milk tea", "manufactures"), plan("Milk tea", "imports"), plan("Milk tea", "sells", "open"), pictured({})], [false, false, false, false], "nor is a maker, an importer, a store already open, or no plan at all");
}
// ---- free to run, private, and still: the browser asks nobody but for the pictures it shows, and does nothing between two of them
{
  const files = readdirSync("src/road").filter(f => /\.tsx?$/.test(f)); ok(files.length >= 6, "the view's files are where this looks", files); const src = (f: string) => readFileSync(`src/road/${f}`, "utf8").replace(/\/\*[\s\S]*?\*\/|(?<![:"'`])\/\/.*$/gm, "");
  for (const f of files) { const s = src(f), hosts = [...s.matchAll(/https?:\/\/([\w.-]+)/g)].map(m => m[1]).filter(h => !(f === "where.ts" ? ["commons.wikimedia.org", "www.usgs.gov"] : ["www.w3.org"]).includes(h)); /* but for a place's two photographs, which are one file of ours (stage.ts, apart) */ eq([hosts, [...s.matchAll(/(?<!\p{L})(?:fetch|XMLHttpRequest|sendBeacon|WebSocket)\s*\([^)]*/gu)].map(m => m[0])], [[], f === "stage.ts" ? ["fetch(u"] : []], `${f}: asks no one`); ok(!/requestAnimationFrame|setInterval|webgl|getImageData/i.test(s), `${f}: nothing runs while you look, and nothing is drawn by a graphics card`); }
  const csp = JSON.parse(readFileSync("vercel.json", "utf8")).headers.find((h: { source: string }) => h.source === "/app/(.*)").headers.find((h: { key: string }) => h.key === "Content-Security-Policy").value as string, img = /img-src ([^;]+)/.exec(csp)![1]; for (const h of ["https://upload.wikimedia.org", "https://thumb.wikimedia.org", "https://imagery.nationalmap.gov"]) ok(img.includes(h), `the page may show a picture from ${h}`);
}
const shown: Road["kind"][] = ["opening", "year"]; ok(shown.length === 2, "two kinds of road");
console.log(`road: ${pass} passed, ${fail} failed`); if (fail) process.exit(1);
