/* npm run test:live-bugs: the bugs still live on 2026-12-06 (property tests of the earlier fixes found them), each held
   to what it should do now. No model is called. The passport box on the filer is in worker/filer/test/guards.test.ts.
     1. a kitchenware or kitchen supply store gets no food permit (licensesFor, through segmentOf);
     3. a street named for a place ("Dallas Pkwy", "Colorado Blvd", "Valencia St") doesn't read as that place;
     4. a city named with another state ("Phoenix, OR") is in the state it names;
     5. a state written out ("Springfield, Nebraska", "Baton Rouge, Louisiana") is read;
     6. a lowercase city before its state ("richardson TX 75080") still reads the state;
     7. "Jamaica, New York 11432" is in New York, not Jamaica or nowhere;
     8. kitchen supplies, cabinets and teak benches are retail; a gelateria and a döner shop serve food;
     9. a nationality written 刚果民主共和国籍 or 中非共和国籍 is the Congo (CD) or the Central African Republic (CF);
    10. "Moonleaf Tea Corp." is a company;
    11. add_store reads "Rd" and "Road", "Blvd" and "Boulevard", "Ste" and "Suite" as the same, and "Street" and "Ste" not;
    12. add_store doesn't print the city twice when the street already ends in it;
    13. prepare_application with an unknown or negative fee keeps the fee to confirm, never a $0 estimate;
    14. fill_fields gives two lines with the same label one fill each, named by that bare label. */
import { placesOf, segmentOf, formById } from "../src/forms/registry";
import { licensesFor } from "../src/plan/find";
import { nationalityIn } from "../src/visas/index";
import { isCompany } from "../src/entityHome";
import { makeTools, type Made, type X } from "../src/live";
import { normalizeState } from "../src/core";
import { same, type Store, type Workspace } from "../src/model";

let failed = 0, passed = 0;
const ok = (cond: unknown, what: string, got?: unknown) => { if (cond) passed++; else { failed++; console.error("  FAIL " + what, got === undefined ? "" : JSON.stringify(got)?.slice(0, 500)); } };

console.log("\nA kitchenware store sells goods, it doesn't serve food");
for (const [name, where] of [["Kitchenware store", "San Jose, CA"], ["Chef's kitchen supply", "Dayton, OH"], ["kitchenware", "Flushing, NY"]] as const) {
  const food = licensesFor(name, where).hits.filter(h => /health permit|food/i.test(h.name.en)).map(h => h.name.en);
  ok(food.length === 0, `${name} in ${where} gets no food permit`, food);
}
for (const t of ["kitchen supplies", "Kitchenware store", "kitchen cabinet showroom", "Teak garden benches", "Restaurant supply store"]) ok(segmentOf(t) === "retail", `${t} is retail`, segmentOf(t));
for (const t of ["Gelatería", "Döner", "Commercial kitchen rental", "Ramen kitchen"]) ok(segmentOf(t) === "restaurant", `${t} serves food`, segmentOf(t));

console.log("\nAn address reads as the place it's in");
const at = (s: string) => placesOf(s);
const places: [string, string[], string[]][] = [
  // [address, must have, must not have]
  ["8622 Dallas Pkwy, Richardson TX 75083", ["US", "TX"], ["DAL"]],
  ["2140 Dallas Pkwy, Plano", ["US"], ["DAL"]],
  ["100 E Colorado Blvd, Pasadena, CA", ["US", "CA"], ["CO"]],
  ["2125 Valencia St, SF", ["US", "CA", "SF"], ["ES"]],
  ["Phoenix, OR", ["US", "OR"], ["AZ", "PHX"]],
  ["Miami, OK", ["US", "OK"], ["FL", "MIA"]],
  ["Denver, NC", ["US", "NC"], ["CO", "DEN"]],
  ["Austin, MN", ["US", "MN"], ["TX", "AUS"]],
  ["Dallas, GA", ["US", "GA"], ["TX", "DAL"]],
  ["1 Oak Ave, Springfield, Nebraska", ["US", "NE"], []],
  ["Baton Rouge, Louisiana", ["US", "LOU"], ["LA"]],
  ["Belt Line Rd, richardson TX 75080", ["US", "TX"], []],
  ["Jamaica, New York 11432", ["US", "NY"], ["JM"]],
  // the readings these fixes must keep
  ["Hi, opening a bakery in Houston TX", ["US", "TX", "HOU"], []],
  ["14 days for Thailand, until 31 July 2027.", ["TH"], ["US"]],
  ["4250 Barranca Pkwy, Irvine, CA 92604", ["US", "CA"], []],
  ["1 Main St, Dallas, TX 75201", ["US", "TX", "DAL"], []],
];
for (const [s, want, not] of places) { const p = at(s); ok(want.every(x => p.includes(x)) && !not.some(x => p.includes(x)), `${s} -> has ${want.join(", ")}${not.length ? `, not ${not.join(", ")}` : ""}`, p); }

console.log("\nA nationality in Chinese");
for (const [t, want] of [["刚果民主共和国籍", "CD"], ["中非共和国籍", "CF"], ["刚果共和国籍", "CG"], ["巴西国籍", "BR"], ["中国国籍", "CN"], ["美国籍", "US"], ["韩国籍", "KR"]] as const) {
  const c = nationalityIn(`我是${t}，去日本需要签证吗`).code;
  ok(c === want, `${t} is ${want}`, c);
}

console.log("\nA company name ending in Corp.");
for (const n of ["Moonleaf Tea Corp.", "Moonleaf Tea Corp", "Moonleaf Tea Co.", "Moonleaf Tea LLC"]) ok(isCompany([{ label: { en: "Legal name" }, value: { en: n } }] as never), `${n} is a company`);
ok(!isCompany([{ label: { en: "Legal name" }, value: { en: "Moonleaf Tea" } }] as never), "Moonleaf Tea alone isn't");

const kit = (stores: Store[] = []) => {
  let w: Workspace = { ...normalizeState("Moonleaf Tea", {}), stores } as Workspace;
  const made: Made = { apps: new Set(), approvals: [], memory: [], skills: [], files: [], lastToolAt: 0 };
  const x = { model: {} as X["model"], files: new Map(), signal: new AbortController().signal, forms: { load: async () => null, cache: new Map() } } as unknown as X;
  const tools = makeTools(() => w, p => { w = p(w); }, () => undefined, made, "en", () => 0, false, x);
  const T = async (n: string, i: Record<string, unknown>) => { try { return await (tools.find(t => t.name === n)!.execute as (i: unknown) => Promise<Record<string, unknown>>)(i); } catch (e) { return { err: (e as Error).message }; } };
  return { w: () => w, T };
};

console.log("\nThe same store, written two ways, is one store");
for (const [a, b, one] of [["1 Lamar Rd", "1 Lamar Road", true], ["9 Elm Blvd", "9 Elm Boulevard", true], ["7 Oak Dr Ste 4", "7 Oak Dr Suite 4", true], ["3 Pine Ave", "3 Pine Avenue", true], ["5 Main Street", "5 Main Ste", false], ["5 Main St", "5 Main St Ste 2", false]] as const) {
  const k = kit();
  // two names, so only the address can match them (the same name in the same city always matches)
  await k.T("add_store", { name: "Moonleaf", address: a, city: "Austin", state: "TX" });
  await k.T("add_store", { name: "Moonleaf Lamar", address: b, city: "Austin", state: "TX" });
  const all = k.w().stores ?? [];
  ok(all.length === (one ? 1 : 2), `${a} and ${b} are ${one ? "one store" : "two stores"}`, all.map(s => s.address));
}

console.log("\nA store's address names its city once");
for (const [street, city, state, want] of [
  ["500 Congress Ave, Austin", "Austin", "TX", "500 Congress Ave, Austin, TX"],
  ["500 Congress Ave", "Austin", "TX", "500 Congress Ave, Austin, TX"],
  ["4250 Barranca Pkwy, Irvine, CA 92604", "Irvine", "CA", "4250 Barranca Pkwy, Irvine, CA 92604"],
  ["100 Austin St", "Austin", "TX", "100 Austin St, Austin, TX"],
] as const) {
  const k = kit(); await k.T("add_store", { name: "A", address: street, city, state });
  const got = k.w().stores?.[0]?.address;
  ok(got === want, `${street} in ${city}, ${state} -> ${want}`, got);
}

console.log("\nA fee nobody knows stays to confirm");
for (const fee of ["unknown", -3, "", "n/a"]) {
  const k = kit(); await k.T("prepare_application", { name: "Mobile food vending permit", agency: "City of Springfield", level: "city", fee });
  const f = k.w().apps[0]?.fees ?? [];
  ok(f.length > 0 && f.every(x => x.amount === 0 && x.tbd), `fee ${JSON.stringify(fee)} is a fee to confirm`, f);
}
{ const k = kit(); await k.T("prepare_application", { name: "Mobile food vending permit", agency: "City of Springfield", level: "city", fee: 125 });
  const f = k.w().apps[0]?.fees ?? []; ok(f.some(x => x.amount === 125 && !x.tbd), "a fee of 125 is $125", f); }
{ const k = kit(); await k.T("prepare_application", { name: "Mobile food vending permit", agency: "City of Springfield", level: "city", fee: "40" });
  const f = k.w().apps[0]?.fees ?? []; ok(f.some(x => x.amount === 40 && !x.tbd), "a fee of \"40\" is $40", f); }

console.log("\nTwo lines with the same label take one fill each");
const houston: Store = { id: "s1", name: same("A"), address: "1 Main St, Houston, TX", stage: "opening", rules: [], logs: [], certs: [], apps: [] } as unknown as Store;
for (const fid of ["hou-food-dealer", "hou-sign"]) {
  const off = formById(fid)!;
  const lab = off.fields.map(o => o.label.en).find((l, i, all) => all.indexOf(l) !== i)!;
  const ids = off.fields.filter(o => o.label.en === lab).map(o => o.id);
  const fillWith = async (label: (id: string) => string) => {
    const k = kit([houston]);
    const p = await k.T("prepare_application", { official_form_id: fid, store_id: "s1" });
    await k.T("fill_fields", { application_id: p.application_id, fields: ids.map((id, n) => ({ label: label(id), value: `v${n}` })) });
    const a = k.w().apps.find(x => x.id === p.application_id)!;
    return ids.map(id => a.fields.find(f => f.id === id)?.value);
  };
  const want = ids.map((_, n) => `v${n}`).join(",");
  ok(lab && ids.length >= 2, `${fid} has twin lines`, ids);
  let got = await fillWith(() => lab); ok(got.join(",") === want, `${fid}: "${lab}" ${ids.length} times fills each line in turn`, got);
  got = await fillWith(id => id); ok(got.join(",") === want, `${fid}: each line by its id fills that line`, got);
  got = await fillWith(id => `${off.fields.find(o => o.id === id)!.line}: ${lab}`); ok(got.join(",") === want, `${fid}: "${off.fields[0].line}: ${lab}" fills each line in turn`, got);
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
