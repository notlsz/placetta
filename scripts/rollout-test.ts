/* npm run test:rollout: the sums behind /franchise (src/hq/rollout.ts, src/hq/steps.ts), the list as people keep it, the file they take away, and what the
   page hands to the app (src/cloud/franchise.ts). No browser; the page itself is scripts/rollout-page-test.mjs.
     1. a store's calendar: each permission after what it waits for, the build-out after the building permit, a finished space before what needs one, and the
        last day each can go without moving the opening;
     2. the comparison is the headquarters' own months, never a slower one made up for it, and never less than nothing;
     3. a faster lane is offered only where it opens a store sooner, at the agency's own price;
     4. real cities, from the library: every opening can be checked step by step, and every time that is an agency's says where;
     5. lists: one a line, in a row, counts either side, states, spreadsheets, a disclosure document's table, addresses, other countries, Chinese;
     6. the file: one line a permission, dates in order, nothing a spreadsheet would run;
     7. the app's side: a store's own line, a second store in a town, and nothing of the example's taken for theirs;
     8. a brand's name in lights (src/site/dots.ts) keeps every line of every letter;
     9. headquarters' map in the app (src/hq/lamps.ts): every store once, whichever way it's known, and what came on since it last looked. */
import { csv, lanes, MOST, openBy, PREP, readList, rolled, timed, whenOf, type Rules, type Step } from "../src/hq/rollout.ts";
import { stepsOf } from "../src/hq/steps.ts";
import { CITIES } from "../src/hq/example.ts";
import { fatten, lamps } from "../src/site/dots.ts";
import { lampsOf, news, seenOf, tally, townOf, type LampInvite } from "../src/hq/lamps.ts";
import type { HqRow, HqStore } from "../src/hq.ts";

let bad = 0, good = 0; const ok = (c: unknown, m: string, more: unknown = "") => { if (c) good++; else bad++; console.log((c ? "ok   " : "FAIL ") + m + (c || more === "" ? "" : "  -> " + (typeof more === "string" ? more : JSON.stringify(more)).slice(0, 700))); };
const eq = (a: unknown, b: unknown, m: string) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });
const B = (en: string) => ({ en, zh: en }), step = (name: string, days: number, needs: number[] = [], more: Partial<Step> = {}): Step => ({ id: name, name: B(name), by: B("the agency"), days, own: true, sure: true, url: "https://example.gov/x", needs, when: whenOf(name), ...more });

/* 1 */
{ const S = [step("LLC formation", 10), step("EIN", 1, [0]), step("Health plan review", 40), step("Building permit", 30, [2]), step("Certificate of Occupancy", 5), step("Food establishment permit", 10, [4]), step("Sign permit", 15)], t = timed(S, 20, 60);
  eq(S.map(s => s.when), ["early", "early", "before", "gate", "after", "after", "any"], "what each permission is, by its name: before the space, before the build-out, the one it waits for, after it");
  eq([t.start[0], t.end[0], t.start[1]], [0, 10 + PREP, 10 + PREP], "what needs no address starts today, each after what it waits for, with a week to put it together");
  ok(t.start[2] === 20 && t.start[3] === t.end[2] && t.build[0] === t.end[3] && t.build[1] === t.build[0] + 60, "the plan check waits for the space, the building permit for the plan check, and the builder for the building permit", t);
  ok(t.start[4] === t.build[1] && t.start[5] === t.end[4] && t.open === t.end[5], "the occupancy certificate waits for the builder, and the health permit for that", t);
  eq(t.path, [2, 3, -1, 4, 5], "the day it opens waits for exactly these"); eq(t.path.filter(i => i >= 0).map(i => t.latest[i] === t.start[i]), [true, true, true, true], "none of those can go a day later");
  ok(t.latest[6] > t.start[6] && S.every((_, i) => t.latest[i] >= t.start[i]) && S.every((s, i) => s.needs.every(d => t.start[i] >= t.end[d])), "the others can, and never before what they wait for", t.latest);
  // moving any one to its latest day leaves the opening where it was
  ok(S.every((_, i) => { const late = S.map((s, k) => (k === i ? { ...s, days: s.days + (t.latest[i] - t.start[i]) } : s)); return timed(late, 20, 60).open === t.open; }), "filed on its last day, each still leaves the opening where it was");
  const round = timed([step("A permit", 5, [1]), step("B permit", 5, [0])], 0, 0); ok(Number.isFinite(round.open) && round.open > 0, "two that wait for each other don't hang the page", round); eq(timed([], 12, 90).open, 102, "a store with nothing on file is its space and its build-out"); }

/* 2 */
{ const P = new Map([["a", [step("Health plan review", 30), step("Building permit", 30, [0])]]]), base: Rules = { open: 304, build: 91, sales: 1.5e6, royalty: .06, rush: new Set() }, r = rolled([{ key: "a", from: 0 }, { key: "a", from: 100 }], P, base), t = 30 + PREP + 30 + PREP + 91;
  eq([r.at[0].open, r.now, r.sooner], [t, [304, 404], [304 - t, 304 - t]], "their own months against the agencies' own times, store by store"); ok(Math.abs(r.perDay * 365 - 90000) < 1e-6 && Math.abs(r.gained - 2 * (304 - t) * r.perDay) < 1e-6, "royalties: six percent of a year's sales, a day at a time");
  const fast = rolled([{ key: "a", from: 0 }], P, { ...base, open: 60 }); eq([fast.sooner, fast.gained], [[0], 0], "a brand already as fast as the agencies is told so, never that it is late"); eq(rolled([], P, base).mean, 0, "no stores, no number"); eq(openBy([3, 9, 9], 9), 3, "open by a day counts that day"); }

/* 3 */
{ const fast = { id: "x:fast", name: B("Faster review"), days: 10, usd: 400, url: "https://example.gov/fast" }, P = new Map([["a", [step("Health plan review", 60, [], { rush: fast }), step("Building permit", 20, [0])]], ["b", [step("Sign permit", 60, [], { rush: { ...fast, id: "x:sign" } }), step("Building permit", 120)]]]), r: Rules = { open: 400, build: 60, sales: 1e6, royalty: .05, rush: new Set() }, s = [{ key: "a", from: 0 }, { key: "b", from: 0 }, { key: "a", from: 30 }];
  const l = lanes(s, P, r); eq(l.map(x => [x.rush.id, x.stores, x.days, x.usd]), [["x:fast", [0, 2], 100, 800]], "a faster lane is offered where it opens a store sooner, and nowhere else");
  const on = { ...r, rush: new Set(["x:fast"]) }; eq([rolled(s, P, on).at[0].open - rolled(s, P, r).at[0].open, lanes(s, P, on)[0].on, lanes(s, P, on)[0].days], [-50, true, 100], "bought, the store moves by what it said it would"); }

/* 4 */
{ const today = "2027-01-02"; let n = 0, own = 0; const wrong: string[] = [];
  for (const [city] of CITIES) { const s = stepsOf("milk tea shop", city, today), t = timed(s, 0, 91); n += s.length; own += s.filter(x => x.own).length;
    if (s.length < 5 || !(t.open > 91) || t.open > 420) wrong.push(`${city}: ${s.length} steps, ${t.open} days`); if (!s.some(x => x.when === "gate" || x.when === "before")) wrong.push(`${city}: nothing for the builder to wait for`); if (!s.some(x => x.when === "after")) wrong.push(`${city}: nothing waits for the finished space`);
    s.forEach((x, i) => { if (x.own && !/^https:\/\//.test(x.url ?? "")) wrong.push(`${city}: ${x.name.en} says the agency's own time and not where`); if (!x.own && x.days !== 30) wrong.push(`${city}: ${x.name.en} has ${x.days} days and no source`); if (x.needs.some(d => t.start[i] < t.end[d])) wrong.push(`${city}: ${x.name.en} before what it waits for`); if (x.rush && x.rush.days >= x.days) wrong.push(`${city}: ${x.rush.name.en} is no faster`); }); }
  ok(!wrong.length, `the example's ${CITIES.length} cities: every opening checks out step by step, and every agency's time has its page`, wrong.join("; ")); ok(n > 300 && own > 80, `${n} permissions, ${own} with the agency's own time`);
  const ph = stepsOf("coffee shop", "Philadelphia, PA", today), a = timed(ph, 0, 91).open, x = ph.find(s => s.rush?.usd === 380); ok(!!x && a - timed(ph, 0, 91, new Set([x.rush!.id])).open > 30, "Philadelphia's faster plan review, $380 more, opens a coffee shop weeks sooner", ph.map(s => [s.name.en, s.days, s.rush])); }

/* 5 */
{ const read = (t: string) => { const r = readList(t); return [...r.rows.map(x => `${x.n} ${x.place}${x.on ? ` ${x.on}` : ""}`), ...(r.left.length ? [`left: ${r.left.join("/")}`] : [])].join(" | "); };
  for (const [t, want, say] of [
    ["Austin, TX\nDenver, CO\nPhoenix, AZ 3", "1 Austin, TX | 1 Denver, CO | 3 Phoenix, AZ", "one a line"],
    ["Austin, Denver, 3 in Phoenix, Miami", "1 Austin | 1 Denver | 3 Phoenix | 1 Miami", "in a row, a count before"],
    ["Fort Worth TX 2\nPhoenix x2\nDenver (4)\nReno×3", "2 Fort Worth TX | 2 Phoenix | 4 Denver | 3 Reno", "a count after, four ways"],
    ["TX 2\nTexas 12\nFlorida 8", "2 Texas | 12 Texas | 8 Florida", "states, by letters and by name"],
    ["Washington, DC\nNew York, NY 4\nDelaware, OH\nTexas, Ohio, Maine", "1 Washington, DC | 4 New York, NY | 1 Delaware, OH | 1 Texas | 1 Ohio | 1 Maine", "towns named like states, and states in a row"],
    ["State\tSigned\tNew\tCompany\nAlabama\t1\t2\t0\nTexas\t12\t10\t0\nTotals\t13\t12\t0", "1 Alabama | 12 Texas", "a disclosure document's Table 5: the first count, no heading and no total"],
    ["Store 101\tAustin\tTX\t2027-03-01\nStore 102\tSan Jose\tCA\t3/15/2027", "1 Austin, TX 2027-03-01 | 1 San Jose, CA 2027-03-15", "a spreadsheet, with the day each has its space"],
    ["123 Main St, Austin, TX 78701\n500 Congress Ave Ste 200, Austin, Texas 78701", "1 Austin, TX | 1 Austin, TX", "street addresses are their towns, and a street's number is no count"],
    ["City\tStores\nAustin, TX\t3\nDenver, CO\t2\nTotal\t5", "3 Austin, TX | 2 Denver, CO", "a count in its own column, under its heading, with a total"],
    ["Austin | 3\nDenver, 2\nBoise, ID, 4", "3 Austin | 2 Denver | 4 Boise, ID", "a count after a bar, and after a comma"],
    ["Store #\tCity\tOpening\n101\tAustin, TX\t2027-03-01\n7\tReno, NV\t2027-04-01", "1 Austin, TX 2027-03-01 | 1 Reno, NV 2027-04-01", "a store's own number before its town is no count"],
    ["城市\t家数\n奥斯汀\t3\n丹佛\t1\n合计\t4", "3 奥斯汀 | 1 丹佛", "a Chinese spreadsheet, its heading and its total left out"],
    ["州\t已签约\n德克萨斯\t12\n總計\t12", "12 德克萨斯", "and a table of states in Chinese"],
    ["Total Wine, Austin, TX", "1 Total Wine | 1 Austin, TX", "a name that begins like a total isn't one, and its town is read"],
    ["Paris, France\nToronto, ON 2\nLondon, UK, 3 in Sydney, NSW", "1 Paris, France | 2 Toronto, ON | 1 London, UK | 3 Sydney, NSW", "other countries"],
    ["奥斯汀 3家\n洛杉矶，旧金山", "3 奥斯汀 | 1 洛杉矶 | 1 旧金山", "Chinese"], ["- Boise, ID\n- Reno, NV (2)", "1 Boise, ID | 2 Reno, NV", "a list with its dashes"], ["", "", "nothing"],
  ] as [string, string, string][]) ok(read(t) === want, `a list: ${say}`, { got: read(t), want });
  const many = readList("Texas 400\nFlorida 400"); eq(many.rows.reduce((a, r) => a + r.n, 0), MOST, `never more than ${MOST}`); const t0 = Date.now(); readList("a, ".repeat(6000) + "\n" + "9".repeat(4000) + "\n" + "(".repeat(4000)); ok(Date.now() - t0 < 1500, "a list nobody would write is read in a moment", `${Date.now() - t0} ms`); }

/* 6 */
{ const P = new Map([["a", [step("Health plan review", 30), step("Building permit, \"major\"", 30, [0], { own: false, url: undefined })]]]), s = [{ key: "a", from: 0, name: "=cmd|x, TX" }], r = rolled(s, P, { open: 300, build: 90, sales: 1e6, royalty: .06, rush: new Set() }), day = (n: number) => new Date(Date.UTC(2027, 0, 2) + n * 864e5).toISOString().slice(0, 10), f = csv(s, P, r, ["Store", "Permission", "Agency", "Goes in", "Latest", "In hand", "Days", "From", "Source", "Opens"], { day, bi: b => b.en, own: "Agency", none: "None", build: "Build-out" }), l = f.replace(/^\ufeff/, "").trim().split("\r\n");
  ok(f.startsWith("\ufeff") && l.length === 4, "the file: a heading, a line a permission and the build-out", l); ok(l[1].startsWith("\"'=cmd|x, TX\",Health plan review,the agency,2027-01-02,2027-01-02,2027-02-08,30,Agency,https://example.gov/x,"), "its dates are days, and a name a spreadsheet would run is only a name", l[1]); ok(l[2].includes("\"Building permit, \"\"major\"\"\"") && l[2].includes(",None,,") && l[3].includes("Build-out"), "quotes are kept, and a time nobody published says so", l.slice(2)); }

/* 7 */
{ const mem = new Map<string, string>(); (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
  const f = await import("../src/cloud/franchise.ts"), now = Date.now(), put = (x: object) => mem.set("placetta-franchise", JSON.stringify({ v: 1, at: now, brand: " Jade  & Co ", what: "milk tea shops", mine: true, stores: [["Austin, TX", 2], ["Denver, CO", 1]], ...x }));
  eq(f.readFranchise(), null, "nothing left by the page, nothing read"); put({}); eq(f.readFranchise(now), { brand: "Jade & Co", what: "milk tea shops", stores: [{ place: "Austin, TX", n: 2 }, { place: "Denver, CO", n: 1 }], count: 3 }, "the brand, what it opens and where, as the page left them");
  eq(f.storeNames(f.readFranchise(now)!).map(x => x.label), ["Austin, TX", "Austin, TX 2", "Denver, CO"], "the second store in a town says so");
  put({ month: 7500, stores: [["Austin, TX", 2, 30.267, -97.743], ["Denver, CO", 1, "39", -104], ["Mars", 1, 999, 0]] }); const at = f.readFranchise(now)!; eq([at.month, at.stores.map(x => x.at ?? null)], [7500, [[30.267, -97.743], null, null]], "where each stands comes with it, when it's somewhere, and what a month of one is worth");
  f.noteTowns(at); put({}); f.noteTowns(f.readFranchise(now)); mem.delete("placetta-franchise"); eq(f.towns(), { at: { "Austin, TX": [30.267, -97.743] }, month: 7500 }, "and both are kept for the map after the list is done with");
  put({ mine: false }); eq(f.readFranchise(now), null, "the page's own example is nobody's stores"); put({ at: now - 15 * 864e5 }); eq(f.readFranchise(now), null, "a list two weeks old is let go"); put({ stores: [["Texas", 150], ["Ohio", 150]] }); eq(f.readFranchise(now)!.count, 200, "never more than the 200 invites that can be open"); put({ stores: [[1, 2], "x", null, ["", 3]] }); eq(f.readFranchise(now), null, "what isn't a list is nothing");
  eq(["milk tea shops", "Bakeries", "gyms", "glass studios", "奶茶店", "boxes", ""].map(w => f.storeLine(w, "Austin, TX")), ["Milk tea shop in Austin, TX", "Bakery in Austin, TX", "Gym in Austin, TX", "Glass studio in Austin, TX", "Austin, TX 奶茶店", "Box in Austin, TX", ""], "a store's own line: one store, as the app's first screen reads it");
  eq([f.hqDoor("?start=franchise", now), f.hqDoor("", now + 36e5), f.hqDoor("", now + 2 * 864e5), f.hqDoor("?start=franchisee", now + 3 * 864e5)], [true, true, false, false], "the way in is remembered for a day, through an email's link, and no longer"); f.shutDoor(); eq(f.hqDoor("", now), false, "and is shut once used");
  f.noteInvite(`?hq=${"a".repeat(64)}&line=x`, now); eq([f.invite(now + 864e5), f.invite(now + 31 * 864e5)], ["a".repeat(64), ""], "a brand's invite is kept until it runs out"); f.noteInvite("?hq=short", now); eq(f.invite(now), "a".repeat(64), "a broken one doesn't replace it"); f.setBrandPays("w1", "Jade & Co"); eq([f.brandPays("w1"), f.brandPays("w2")], ["Jade & Co", ""], "headquarters pays for the store that joined, and no other"); }

/* 8 */
{ const gone: string[] = []; for (let step = 4; step <= 9; step++) for (const px of [60, 91, 120, 147, 170]) for (let at = 0; at < step; at += .25) for (const up of [false, true]) { const N = step * 8, t = px * .017 + fatten(px, step), y0 = step * 3 + at, a = new Uint8Array(N * N * 4);   // the thinnest line of these letters, lying or standing, anywhere between two rows of lamps
    for (let v = 0; v < N; v++) { const c = Math.max(0, Math.min(v + 1, y0 + t) - Math.max(v, y0)); for (let u = 0; u < N; u++) a[(up ? u * N + v : v * N + u) * 4 + 3] = Math.round(255 * c); }
    const on = new Set(lamps(a, N, N, step).map(([x, y]) => Math.floor((up ? y : x) / step))); if (on.size < 8) gone.push(`${up ? "standing" : "lying"}, letters ${px}, a lamp every ${step}, at ${at}`); }
  eq(gone, [], "a name in lights loses no line of it, however thin and wherever it falls"); ok(lamps(new Uint8Array(40 * 40 * 4), 40, 40, 5).length === 0, "and nothing is lit where nothing is written"); }

/* 9 */
{ const where = (p: string): [number, number] | null => ({ "Austin, TX": [30.27, -97.74], "Denver, CO": [39.74, -104.99], "Miami, FL": [25.76, -80.19] } as Record<string, [number, number]>)[p] ?? null;
  const store = (id: string, o: Partial<HqStore> = {}): HqStore => ({ id, name: { en: `Store ${id}`, zh: `${id} 店` }, stage: "opening", address: "", planned_open: null, projected_open: null, opened: null, grade: null, current: 0, due_30: 0, overdue: 0, pending: 0, status: "current", next: null, ...o });
  const row = (name: string, ...stores: HqStore[]): HqRow => ({ workspace_id: name, name, brand: "Jade", stores }), inv = (label: string, o: Partial<LampInvite> = {}): LampInvite => ({ label, used_at: null, workspace: null, revoked: false, ...o }), used = (label: string, workspace: string) => inv(label, { used_at: "2027-01-02", workspace });
  const brought = [{ label: "Austin, TX", place: "Austin, TX" }, { label: "Austin, TX 2", place: "Austin, TX" }, { label: "Denver, CO", place: "Denver, CO" }], say = (l: ReturnType<typeof lampsOf>) => l.map((x) => `${x.name} ${x.state} ${x.have}/${x.of}`);
  eq(["Austin, TX 2", "Austin, TX", "Store 12", "Fort Worth, TX 11", "\u5965\u65af\u6c40 2"].map(townOf), ["Austin, TX", "Austin, TX", "Store", "Fort Worth, TX", "\u5965\u65af\u6c40"], "the second store in a town stands in that town");
  const a = lampsOf({ brought, where }); eq(say(a), ["Austin, TX out 0/0", "Austin, TX 2 out 0/0", "Denver, CO out 0/0"], "stores headquarters brought, before any invite"); ok(a.every((x) => x.at), "each on its own ground");
  eq(say(lampsOf({ brought, invites: [inv("Austin, TX"), inv("Austin, TX 2"), inv("Denver, CO"), inv("Denver, CO", { revoked: true })], where })), say(a), "an invite is the same store, not another one");
  const b = lampsOf({ brought, invites: [used("Denver, CO", "Mile High Tea LLC"), used("Austin, TX", "Lone Star LLC"), inv("Austin, TX 2")], rows: [row("Mile High Tea LLC", store("d", { current: 3, pending: 9, projected_open: "2027-06-01" }), store("d2", { stage: "open", current: 11, address: "Miami, FL" }))], where });
  eq(say(b).sort(), ["Austin, TX 2 out 0/0", "Austin, TX in 0/0", "Denver, CO in 3/12", "Store d2 open 11/11"], "a franchisee that joined: its store keeps the name headquarters gave it, its other one has its own, and one that has no store yet still counts as joined"); eq(b.map((x) => x.key).sort(), ["l:Austin, TX", "l:Austin, TX 2", "l:Denver, CO", "s:d2"], "and each light stays the same light");
  const t = tally(b); eq([t.n, t.out, t.in, t.open, +t.k.toFixed(4), t.next?.name], [4, 1, 2, 1, .3125, "Denver, CO"], "counted once each, with how much of everything is in hand and which is next");
  eq(news(b, seenOf(a)).map((x) => `${x.name} ${x.state}`).sort(), ["Austin, TX in", "Denver, CO in"], "what came on since it last looked"); eq([news(b, null).length, news(b, seenOf(b)).length, news(a, seenOf(b)).length], [0, 0, 0], "nothing the first time, nothing twice, and nothing for going back");
  eq(say(lampsOf({ rows: [row("Own LLC", store("x", { address: "Nowhere" }))], where })), ["Store x in 0/0"], "a store nobody can place is still counted"); }

console.log(`\n${good} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
