/* Getting to the store (src/travel/trip.ts): the nights that matter, the store's own airport, and a room or a flight asked for
   in a sentence answered with no model call, its dates and its store read right, and everything that isn't that left alone.
   npm run test:travel */
import { airportFor, daysIn, flightsUrl, hotelsUrl, nightsFor, travelLane } from "../src/travel/trip.ts";
import { instantLane } from "../src/instantLane.ts";
import { sellers } from "../trip/assets/js/live/sellers.js";
import { SAMPLE_WS } from "../src/sample.ts";
import type { InspectionBooking, Store, Workspace } from "../src/model.ts";

let pass = 0, fail = 0;
const ok = (x: unknown, what: string, got?: unknown) => { if (x) pass++; else { fail++; console.error("  no:", what, got === undefined ? "" : JSON.stringify(got)?.slice(0, 500)); } };
const eq = (a: unknown, b: unknown, what: string) => ok(JSON.stringify(a) === JSON.stringify(b), what, { got: a, want: b });
const T = "2026-12-31", B = (en: string, zh = en) => ({ en, zh });
const st = (o: Partial<Store>): Store => ({ id: "s", name: B("Main St"), address: "1 Main St, San Jose, CA 95112", stage: "opening", certs: [], logs: [], apps: [], ...o }) as Store;
const SJ = st({ id: "sj", name: B("San Jose, North First St", "圣何塞 North First St"), address: "2855 North First St, San Jose, CA 95134" }), FL = st({ id: "fl", name: B("Flushing, Main St", "法拉盛 Main St"), address: "41-28 Main St, Flushing, NY 11355", stage: "open" });
const visit = (o: Partial<InspectionBooking> = {}): InspectionBooking => ({ id: "b", store: "sj", inspection: "pre", where: "scc", name: B("Pre-opening inspection", "开业前检查"), agency: B("County"), method: "phone", status: "booked", slot: "2027-03-10T09:00", created: T, updated: T, ...o });
const ws = (o: Partial<Workspace> = {}): Workspace => ({ business: B("Moonleaf Tea"), stores: [SJ, FL], apps: [], approvals: [], facts: [], locations: [], bookings: [], ...o }) as unknown as Workspace;

console.log("# The store's airport");
for (const [a, want] of [["2855 North First St, San Jose, CA 95134", "SJC"], ["41-28 Main St, Flushing, NY 11355", "JFK"], ["1 Market St, San Francisco, CA 94105", "SFO"], ["100 W Valley Blvd, San Gabriel, CA 91776", "ONT"], ["600 Wilshire Blvd, Los Angeles, CA 90017", "LAX"], ["5000 Katy Fwy, Houston, TX 77007", "IAH"], ["300 Congress Ave, Austin, TX 78701", "AUS"], ["2100 N Collins Blvd, Richardson, TX 75080", "DFW"], ["8 Spear St, Billings, MT 59101", "SLC"], ["10 Queen St W, Toronto, Canada", "YYZ"], ["nowhere at all", null]] as const) eq(airportFor(a), want, a);

console.log("# The nights that matter");
eq(nightsFor(ws({ bookings: [visit()] }), SJ, T, "2027-04-10"), { from: "2027-03-09", to: "2027-03-11", why: "inspection", on: "2027-03-10", what: B("Pre-opening inspection", "开业前检查") }, "the booked inspection comes first: in the evening before, out the morning after");
eq(nightsFor(ws({ bookings: [visit({ status: "canceled" }), visit({ slot: "2026-11-02" }), visit({ store: "fl" })] }), SJ, T, "2027-04-10"), { from: "2027-04-08", to: "2027-04-12", why: "opening", on: "2027-04-10" }, "a canceled one, a past one and another store's don't count");
eq(nightsFor(ws({ bookings: [visit({ slot: T })] }), SJ, T).from, T, "never a night that is already over"); eq(nightsFor(ws(), FL, T).why, "soon", "an open store with nothing booked: two weeks out");

console.log("# The days somebody names");
for (const [q, want] of [["March 9 to 12", ["2027-03-09", "2027-03-12"]], ["Mar 9-12", ["2027-03-09", "2027-03-12"]], ["from March 30 to April 2", ["2027-03-30", "2027-04-02"]], ["2027-03-09 through 2027-03-12", ["2027-03-09", "2027-03-12"]], ["3/9", ["2027-03-09"]], ["3月9日到12日", ["2027-03-09", "2027-03-12"]], ["3月30号到4月2号", ["2027-03-30", "2027-04-02"]], ["Dec 31", ["2026-12-31"]], ["February 30", []], ["March 9 for 2 people", ["2027-03-09"]], ["next month", []], ["room 3/4 full", ["2027-03-04"]]] as const) eq(daysIn(q, T), want, q);

console.log("# Asked in a sentence");
const W = ws({ bookings: [visit()] }), ask = (q: string, w = W) => travelLane(q, w, T, () => "2027-04-10"), at = (u?: string) => decodeURIComponent(u ?? "");
{ const r = ask("Find a hotel near the San Jose store for the inspection")!; ok(r && at(r.go[0].url).includes("q=2855 North First St, San Jose, CA 95134&checkin=2027-03-09&checkout=2027-03-11&rooms=1"), "the store's address and the inspection's nights", r); ok(/around the pre-opening inspection on Mar 10/.test(r.text.en) && /赶上 3月10日的开业前检查/.test(r.text.zh) && /nothing is booked until you pick and pay there/.test(r.text.en), "she says which nights, why, and that nothing is booked", r.text); }
{ const r = ask("Book flights from Shanghai to San Francisco on March 9")!; ok(r.go.length === 1 && /from=PVG&to=SFO&depart=2027-03-09&return=2027-03-14/.test(r.go[0].url) && /Flights from Shanghai to San Francisco, Mar 9, back Mar 14/.test(r.text.en), "both cities, and the day", r); }
{ const r = ask("帮我订圣何塞店附近的酒店，3月9日到12日，两个人")!; ok(at(r.go[0].url).includes("checkin=2027-03-09&checkout=2027-03-12&rooms=2") && /圣何塞/.test(r.text.zh), "in Chinese, with the nights and the people", r); }
{ const r = ask("3月9日从上海飞旧金山的机票")!; ok(/from=PVG&to=SFO&depart=2027-03-09/.test(r.go[0].url), "a flight in Chinese", r); }
{ const r = ask("I need a flight and a hotel for the inspection")!; ok(r.go.length === 2 && /to=SJC&depart=2027-03-09/.test(r.go[1].url) && /Flights to San Jose/.test(r.text.en), "both, for the store that opens next", r); }
{ const r = ask("Find a hotel in Houston for 3 nights from March 9")!; ok(at(r.go[0].url).includes("q=Houston&checkin=2027-03-09&checkout=2027-03-12"), "another city is that city", r); } { const r = ask("cheap hotel near the Flushing store")!; ok(at(r.go[0].url).includes("41-28 Main St, Flushing"), "a store is named by its town", r); }
ok(ask("Find a hotel", ws({ stores: [] })) === null, "with no store and no city there is nothing to fill in");

console.log("# What is not a trip");
for (const q of ["Do I need a license to open a hotel?", "What permits does our hotel need?", "Get a hotel occupancy tax registration", "Prepare the hotel's food permit", "How do I cancel my flight?", "File the expense receipt for the hotel", "开一家酒店需要什么执照？", "办理酒店营业执照", "机票可以报销吗", "What do I still need to open?", "Renew my seller's permit", "Can our kitchen serve hotel guests?", "Do we need a drone flight permit?", "fly a banner outside the store permit"]) ok(ask(q) === null, `left to the others: ${q}`, ask(q));
{ const hit = instantLane("Find a hotel near the San Jose store for the inspection", { ws: W, today: T }); ok(hit?.kind === "travel" && hit.go?.length === 1, "the lane answers it with no model call", hit); ok(instantLane("Find a hotel near the San Jose store for the inspection", { ws: W, today: T, files: 1 }) === null, "a file with it is for her to read"); }
ok(!!travelLane("Find me a hotel for the inspection", SAMPLE_WS, T), "the sample business gets it too");

console.log("# What the page is handed it can use");
{ const u = new URL(hotelsUrl("2855 North First St, San Jose, CA 95134", "2027-03-09", "2027-03-11", 2, "https://www.placetta.com")), q = new URLSearchParams(u.hash.split("?")[1]); const s = sellers({ kind: "stays", to: q.get("q")!, start: q.get("checkin")!, end: q.get("checkout")!, adults: 2 }); ok(u.pathname === "/trip/" && u.hash.startsWith("#/hotels?") && q.get("dest") === "t:2855 North First St, San Jose, CA 95134" && s[0].url.includes("ss=2855%20North%20First%20St"), "the address arrives whole, and a seller is asked for it", u.href); ok(flightsUrl("SJC", "2027-03-09", "2027-03-11").startsWith("/trip/#/flights?to=SJC"), "in the app it is the same site"); }

console.log(`\n${pass} passed${fail ? `, ${fail} failed` : ""}`); if (fail) process.exit(1);
