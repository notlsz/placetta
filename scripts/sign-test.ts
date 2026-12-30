// npm run test:sign: the sign by the register (src/door), its words and its code, with no browser (scripts/sign-walk.mjs
// is the other half). It is read by someone with an inspector in front of them, or someone hurt beside them, so:
//   1. every rule names the agency's own page it stands on, on the agency's own domain;
//   2. every line is there in English, Spanish and Chinese, Traditional in step with Simplified, with the same names in it;
//   3. the owner's own version never tells them to call themselves;
//   4. the code gives back exactly what was put in, holds any shop there could be, and takes nothing it's handed on trust;
//   5. "the inspector is here" opens it at once, and a question about inspectors never does;
//   6. what the maker says is ready is what staff could put on the counter;
//   7. it is offered where it applies;
//   8. every line it says that never changes is recorded in a natural voice (scripts/voice), and kept for a kitchen with no signal.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { applies, COUNTER, HELP911, ISSUED, KINDS, MAKER, MY_LANGUAGE, NYC_MANAGER, PAPERS, SHELVES, SIGN, SOURCES, SPOTS, SPOTS_SHORT, UI, type PaperId, type Step, type T } from "../src/door/data";
import { demoDoor } from "../src/door/demo";
import { FILE, SAID } from "../src/door/said";
import { bestOwn, spans } from "../src/door/voice";
import { DOOR_AT, EMPTY, dial, doorLink, pack, placeOf, pretty, ROOM, unpack, type Door } from "../src/door/link";
import { cityIn, doorOf, NEW_SHOP, readShop, readyNow, shelvesFor, type Shop } from "../src/door/maker";
import { line, papersFor, stepsFor } from "../src/door/view";
import { doorAsk } from "../src/door/ask";
import { doorHere, inUs, signDue } from "../src/door/where";
import { qrMatrix } from "../src/qr";
import { SAMPLE_WS } from "../src/sample";
import type { Workspace } from "../src/model";

let pass = 0, fail = 0;
const ok = (c: unknown, m: string, more?: unknown) => { if (c) pass++; else { fail++; console.log(`FAIL ${m}${more === undefined ? "" : "  -> " + JSON.stringify(more).slice(0, 300)}`); } };
const is = (a: unknown, b: unknown, m: string) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });
const IDS = Object.keys(PAPERS) as PaperId[], PLACES = [[], ["CA"], ["NY"], ["NY", "NYC"]] as Door["place"][];

/* 1. the words */
const lines: [string, T][] = []; const walk = (at: string, v: unknown) => { if (v && typeof v === "object") { const x = v as Record<string, unknown>; if (typeof x.en === "string" && typeof x.es === "string" && typeof x.zh === "string") lines.push([at, x as unknown as T]); for (const [k, y] of Object.entries(x)) walk(`${at}.${k}`, y); } };
for (const [n, v] of Object.entries({ KINDS, PAPERS, SPOTS, SPOTS_SHORT, UI, SIGN, MAKER, HELP911, SHELVES, NYC_MANAGER })) walk(n, v);
ok(lines.length > 180, "the lines were found", lines.length);
const vars = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join();
for (const [at, x] of lines) {
  ok(x.en.trim() && x.es.trim() && x.zh.trim(), `${at}: in all three languages`, x);
  ok(!/[—–•·…]/.test(x.en + x.es + x.zh) && !/  /.test(x.en + x.es), `${at}: plain punctuation`, x);
  ok(at.startsWith("MAKER.addressP") || /[㐀-鿿]/.test(x.zh), `${at}: Chinese in the Chinese`, x.zh);
  ok(!/[,.!?:;](?=[㐀-鿿])/.test(x.zh.replace(/\{\w+\}/g, "")), `${at}: Chinese punctuation in Chinese`, x.zh);
  ok(!/\b(tú|tu|tus|te|ti|eres|tienes|puedes)\b/i.test(x.es), `${at}: usted, all through`, x.es);
  is([vars(x.en), vars(x.es), vars(x.zh)].map(v => v.split(",").filter(k => k !== "boss").join()), Array(3).fill(vars(x.en).split(",").filter(k => k !== "boss").join()), `${at}: the same things filled in`);
}
execFileSync("node", ["scripts/door-hant.mjs", "--check"], { stdio: "pipe" }); pass++;
for (const [k, l] of Object.entries(MY_LANGUAGE)) ok(l.length && l.every(x => /^[A-Z][a-z]+$/.test(x.say) && x.means), `${k}: the language said in English for the 911 interpreter`);

/* 2. the rules and their pages */
const OFFICIAL = /^https:\/\/([\w-]+\.)*(nyc\.gov|lacounty\.gov|saccounty\.gov|dol\.gov|ny\.gov|osha\.gov|ice\.gov|ca\.gov|sf\.gov)\//;
for (const [id, s] of Object.entries(SOURCES)) ok(OFFICIAL.test(s.url) && s.name.length > 8 && s.says.length > 15, `${id}: the agency's own page`, s.url);
const all: [string, Step][] = KINDS.flatMap(k => k.steps.map((s): [string, Step] => [`${k.id}.${s.id}`, s]));
for (const [at, s] of all) {
  for (const id of s.src ?? []) ok(id in SOURCES, `${at}: its page is on the list`, id);
  // a number of hours or days, "the law", a right, a warrant, what a real inspector does: never without a page behind it
  const says = [s.do.en, s.how?.en, ...(s.own ? [s.own.do?.en, s.own.how?.en] : [])].filter(Boolean).join(" ");
  if (/\b\d+ hours?\b|business days|against the law|\bmust\b|warrant|silent|lawyer|real (one|inspector)|allowed|private|interpreter|sells nothing/i.test(says) && at !== "papers.call") ok(s.src?.length, `${at}: a rule, so it names its page`, says);
}
ok(new Set(all.flatMap(([, s]) => s.src ?? [])).size >= 11, "the pages are used");
ok(KINDS[0].id === "emergency" && KINDS[0].steps[0].with === "911", "someone hurt comes first, and 911 is the first step");
ok(new Set(KINDS.map(k => k.id)).size === KINDS.length && KINDS.every(k => k.steps.length >= 3 && k.steps.length <= 6), "every visit has its own few steps");
ok(!/\b(bribe|lie to|hide|refuse to show|delete|destroy)\b/i.test(all.map(([, s]) => [s.do.en, s.how?.en, s.say?.en].join(" ")).join(" ")), "nothing tells anyone to hide or refuse what an inspector may see");
for (const p of IDS) ok(SHELVES.filter(s => s.papers.includes(p)).length === 1, `${p}: asked for once in the maker`);
ok(ISSUED.every(p => IDS.includes(p)), "what Odelia gets is on the list");
ok(Object.values(COUNTER).every(s => typeof s === "string" && !/[㐀-鿿]/.test(s)), "what the inspector reads is English");

/* 3. each language as it is read, for staff and for the owner */
for (const place of PLACES) for (const k of KINDS) for (const own of [false, true]) for (const s of stepsFor(k, { place }, own)) for (const lang of ["en", "es", "zh", "hant"] as const) {
  const said = [s.do, s.how, s.say].filter((x): x is T => !!x).map(x => line(x, lang, own ? "" : "Mei"));
  ok(said.every(x => !/\{|\}|undefined/.test(x)), `${k.id}.${s.id} ${lang}: every blank filled`, said);
  if (own) ok(!/manager|gerente|经理|經理|\{boss\}/i.test([s.do[lang === "hant" ? "zh" : lang], s.how?.[lang === "hant" ? "zh" : lang], s.say?.en].join(" ")) && !/\{boss\}/.test([s.do.en, s.how?.en, s.say?.en].join(" ")) && s.with !== "call", `${k.id}.${s.id} ${lang}: the owner isn't told to call themselves`, said);
}
is(line({ en: "x", es: "x", zh: "给{boss}打电话。" }, "zh", "Mei"), "给 Mei 打电话。", "a Latin name in a Chinese line has its spaces");
is(line({ en: "x", es: "x", zh: "给{boss}打电话。" }, "zh", "小梅"), "给小梅打电话。", "a Chinese name has none");
ok(stepsFor(KINDS.find(k => k.id === "immigration")!, { place: ["CA"] }).some(s => s.id === "staff72") && !stepsFor(KINDS.find(k => k.id === "immigration")!, { place: ["NY"] }).some(s => s.id === "staff72"), "California's rule only in California");
const health = KINDS.find(k => k.id === "health")!;
ok(papersFor(health, { place: ["CA"], sells: ["food"] }).includes("handler") && !papersFor(health, { place: ["NY", "NYC"], sells: ["food"] }).includes("handler"), "no handler cards asked for in New York City");
ok(applies("liquor", { place: [], sells: ["alcohol"] }) && !applies("liquor", { place: [], sells: ["food"] }) && !applies("permit", { place: [], sells: [] }), "a shop is asked only for what it sells");

/* 4. the code on the sign */
const full: Door = { store: "蜀九香 Hot Pot", address: "1234 S San Gabriel Blvd, San Gabriel, CA 91776", boss: [{ name: "Wei", phone: "6265550123" }, { name: "José Ángel", phone: "+526565550177" }], spots: { permit: 0, manager: 4, pest: "Red folder, top shelf", tobacco: 3 }, place: ["CA"], sells: ["food", "tobacco"] };
is(unpack(pack(full)), full, "what goes in comes out");
is(unpack(pack(EMPTY)), EMPTY, "an empty sign too");
ok(doorLink(full).startsWith(DOOR_AT + "#"), "the shop is after the #, which no browser sends");
is(unpack(pack({ ...full, store: "A~B|C\u202e\u0007 D", spots: { permit: "x~y|z" } }))!.store, "A B C D", "marks the code uses, and hidden ones, are taken out");
is(unpack(pack({ ...full, boss: [{ name: "a", phone: "12" }, { name: "b", phone: "call me" }, { name: "c", phone: "(408) 555-0142" }] }))!.boss, [{ name: "c", phone: "4085550142" }], "only a number a phone can dial");
is(unpack(pack({ ...full, boss: Array(9).fill({ name: "x", phone: "4085550142" }) }))!.boss.length, 3, "three people at most");
for (const bad of ["", "%%%", "a".repeat(5000), btoa("2~x~y"), btoa("hello"), "AAAA", btoa("\xff\xfe")]) ok(unpack(bad.replace(/=+$/, "")) === null, "a code that isn't ours is nothing", bad.slice(0, 20));
const forged = unpack(btoa("1~<img src=x onerror=alert(1)>~" + "x".repeat(400) + "~evil|javascript:alert(1)|ok|911~0=<b>|z9~CFQ").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""))!;
ok(forged.address.length === 90 && forged.boss.length === 0 && forged.place.length === 1, "a forged one is cut to size, and calls no one it shouldn't", forged);
const cjk = (n: number) => "蜀".repeat(n), most: Door = { store: cjk(80), address: cjk(200), boss: Array(3).fill({ name: cjk(40), phone: "+861385550142999" }), spots: Object.fromEntries(IDS.map(p => [p, cjk(60)])), place: ["CA"], sells: ["food", "alcohol", "tobacco"] };
ok(qrMatrix(doorLink(most)).length <= 117, "the longest shop there could be still fits in a code", doorLink(most).length);
const words: Door = { ...full, spots: Object.fromEntries(IDS.map(p => [p, "In the red folder on the top shelf, office"])) };
ok(pack(words).length <= ROOM && Object.values(unpack(pack(words))!.spots).every(v => typeof v === "string"), "every paper in the owner's own words: shortened, not dropped", pack(words).length);
ok(qrMatrix(doorLink(full)).length <= 69, "a real shop's code stays coarse enough for an old phone", qrMatrix(doorLink(full)).length);
for (const [a, want] of [["88 N First St, San Jose, CA 95113", ["CA"]], ["133-42 39th Ave, Flushing, NY 11354", ["NY", "NYC"]], ["1 Main St, Buffalo, NY 14201", ["NY"]], ["5 Congress St, Boston, MA 02109", []], ["", []], ["350 5th Ave, New York, NY", ["NY", "NYC"]], ["12 Elm St, San Jose, California", ["CA"]], ["北京市朝阳区", []]] as const) is(placeOf(a), want, `${a || "nothing"}: ${want.join() || "no state's own rules"}`);
is([dial("(408) 555-0142"), dial("+1 408 555 0142"), dial("911"), dial("abc")], ["4085550142", "+14085550142", "", ""], "numbers a phone can dial");
is([pretty("4085550142"), pretty("+14085550142"), pretty("+8613855501429")], ["(408) 555-0142", "(408) 555-0142", "+8613855501429"], "numbers as people read them");

/* 5. someone is here */
for (const [q, want] of [["the inspector is here", "who"], ["health inspector just walked in", "health"], ["there's a man here from the health department", "health"], ["ICE is here", "immigration"], ["immigration officers are at the door", "immigration"], ["police at the door", "police"], ["fire marshal is here", "fire"], ["OSHA is outside", "safety"],
  ["someone got hurt", "emergency"], ["a customer collapsed", "emergency"], ["there's a fire", "emergency"], ["I smell gas", "emergency"], ["llegó el inspector", "who"], ["la migra está aquí", "immigration"], ["hay fuego en la cocina", "emergency"], ["检查员来了", "who"], ["卫生局来了", "health"], ["衛生局嚟咗", "health"], ["移民局来了", "immigration"], ["警察來了", "police"], ["有人受伤了", "emergency"], ["着火了", "emergency"], ["劳工局的人来了", "labor"]] as const) is(doorAsk(q), want, `"${q}" opens it`);
for (const q of ["the ice is here", "when will the inspector come", "the inspector is coming tomorrow", "what do inspectors look for", "what happens if the fire department comes", "help", "help me renew my permit", "file my health permit", "schedule the fire inspection", "the health inspector came last week, what do I do", "下周检查员要来", "检查员来了怎么准备", "预约消防检查", "如果移民局来了怎么办", "open a store in San Jose", "hire a cook", "how do I pass the health inspection", "x".repeat(400), ""]) is(doorAsk(q), null, `"${q.slice(0, 50)}" is Odelia's`);

/* 6. what's ready */
const shop: Shop = { ...NEW_SHOP, store: "Moonleaf", address: "88 N First St, San Jose, CA 95113", boss: [{ name: "Mei", phone: "(408) 555-0142" }], spots: { permit: 0, manager: 4, temps: 2, business: 0 }, missing: ["handler", "firepermit"] };
const r = readyNow(shop);
is([r.found, r.gone, r.issued], [["permit", "temps", "business"], ["handler", "firepermit"], ["firepermit"]], "a paper with a place is ready, one the owner has isn't, and Odelia is offered for what an agency issues");
ok(r.asked.includes("manager") && r.asked.includes("pest") && r.of === shelvesFor(shop).flatMap(x => x.papers).length, "the rest would take a call", r);
is(readyNow(NEW_SHOP).of, 0, "nothing said yet: nothing claimed");
ok(!("handler" in doorOf(shop).spots) && doorOf({ ...shop, spots: { ...shop.spots, handler: 1 } }).spots.handler === undefined, "a paper that isn't there is never given a place on the sign");
is(readShop({ store: 5, address: null, boss: "x", spots: { permit: 99, nope: 1, pest: "  Red   folder " }, missing: ["permit", "nope", 3], paint: "zzz", sells: ["alcohol", "guns"] }), { store: "", address: "", boss: [], sells: ["alcohol"], spots: { pest: "Red folder" }, missing: ["permit"], paint: "blue" }, "what was kept is checked before it's used");
is([cityIn("88 N First St, San Jose, CA 95113"), cityIn("133-42 39th Ave, Flushing, NY, USA"), cityIn("somewhere")], ["San Jose, CA", "Flushing, NY", ""], "the city for the pay page, and nothing else of the address");

/* 7. where it is offered */
is([inUs("88 N First St, San Jose, CA 95113"), inUs("Main St, Flushing, NY (sample)"), inUs("10 Downing St, London, UK"), inUs("Shibuya, Tokyo, Japan"), inUs("somewhere")], [true, true, false, false, true], "American stores only: every step in it is an American agency's");
const ws = SAMPLE_WS, abroad: Workspace = { ...ws, stores: ws.stores!.map(s => ({ ...s, address: "10 Downing St, London, UK" })) };
ok(doorHere(ws) && !doorHere(abroad) && signDue(ws) && !signDue(abroad), "offered to the sample, never to a store abroad");
ok(!signDue({ ...ws, stores: ws.stores!.map(s => ({ ...s, door: { ...shop, printed: "2026-12-25" } })) }), "and not again once it's printed");
/* 8. the voice */
{
  const say = new Set(KINDS.flatMap(k => k.steps.flatMap(s => [s.say?.en, s.own?.say?.en])).filter((x): x is string => !!x));
  for (const l of Object.values(MY_LANGUAGE)) for (const x of l) say.add(`I speak ${x.say}.`);
  for (const h of HELP911) { say.add(`${h.en.replace(/ at$/, "")}.`); say.add(`${h.en} ${demoDoor.address}.`); }
  ok(say.size > 20 && [...say].every(x => SAID[x]), "every line that never changes is recorded (scripts/voice/README.md)", [...say].filter(x => !SAID[x])); ok(Object.keys(SAID).every(x => say.has(x)), "and nothing it no longer says", Object.keys(SAID).filter(x => !say.has(x)));
  const bytes = readFileSync("site" + FILE), at = Object.values(SAID).map(x => [...x]).sort((a, b) => a[0] - b[0]);
  is(FILE, `/say/phone-${createHash("sha1").update(bytes).digest("hex").slice(0, 8)}.mp3`, "the recording's name is the mark of what is in it"); ok(readFileSync("site/door-sw.js", "utf8").includes(`"${FILE}"`), "the page keeps it for a kitchen with no signal");
  ok(at.every(([a, z], i) => z > a + .5 && z < a + 12 && (!i || a - at[i - 1][1] >= .5)) && at[at.length - 1][1] < bytes.length / 5000, "each line stands alone in it, half a second from the next", at); ok(bytes.length < 9e5, "and it is small enough for a phone", bytes.length);
  is([spans(`I need an ambulance at ${demoDoor.address}. I speak Mandarin.`).length, spans("I need an ambulance. I speak Spanish.").length, spans("I need an ambulance at 1 Main St, Austin, TX 78701. I speak Mandarin.").length, spans("I need an ambulance at 5 St. Marks Pl, New York, NY. I speak Mandarin.").length], [2, 2, 0, 0], "a line of two pieces is two recordings, and an address nobody recorded is the phone's own voice, whole");
  const v = (name: string, lang = "en-US") => ({ name, lang }); is([[v("Fred"), v("Samantha"), v("Daniel", "en-GB")], [v("Google US English"), v("Microsoft Jenny Online (Natural) - English (United States)")], [v("Samantha"), v("Ava (Premium)")], [v("Zed", "de-DE")]].map(x => bestOwn(x)?.name ?? null), ["Samantha", "Microsoft Jenny Online (Natural) - English (United States)", "Ava (Premium)", null], "the phone's own voice, when it has to be, is the best it has");
}
console.log(fail ? `test:sign: ${fail} failed, ${pass} passed` : `test:sign: all ${pass} checks passed`); process.exit(fail ? 1 : 0);
