// The held-out sets: date and phone fields from real government forms in 31 countries that Odelia was never tuned on
// (test/fixtures/heldout-fields.json and heldout-fields-2.json, each field with its source). Set 2 was collected after
// the rules were first written and scored before any change for it: 15 of its 29 fields filled and 2 wrong values got
// in on that first try (docs/FLOW-RUNS.md); the changes it led to are general ones, kept honest by set 1 and the tests.
// The names set (heldout-names.json): 37 person-name boxes from official forms in 18 countries, collected before any name
// rule was written: 0 of 28 boxes filled on main, 26 on the first try with no wrong value in, then 28 after two general
// fixes (a "second given name" box is a middle name; one box may ask for given and middle names).
// The address sets: heldout-addresses.json (38 boxes from 18 sources on US forms, collected before any address rule; main fills 23
// of its 35 fillable boxes and lets 9 wrong parts in, such as a ZIP in a county box) and heldout-addresses-2.json (43
// boxes from 24 other sources, collected blind after the rules were written for set 1 and scored before any change for
// it: main 20 of 29 boxes and 74 wrong values in, the first try 25 and 22, after general fixes 29 and 5, the 5 named
// in the test below). A whole approved value listed as wrong for a box is counted apart: any approved value may go in
// any field, and which field is the model's call. It scores the value guard the way a filing uses it: may
// this value go in this field? A right value refused is a filing that stops for nothing; a wrong value accepted is a
// wrong date or number on a government form, so that count must stay at zero.
//   node --experimental-strip-types test/heldout.test.ts        (prints the score; --json for the numbers alone)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as guards from "../src/guards.ts";
import type { Control } from "../src/guards.ts";
import type { Payload } from "../src/types.ts";

type Raw = Partial<Control> & { self?: boolean; hint?: string; max?: number };
type Item = { id: string; country?: string; synthetic?: boolean; control: Raw; page?: Raw[]; right: string[]; wrong: string[]; unsure?: string[] };
type Set = { approved: [string, string][]; items: Item[] };
const load = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8")) as Set;
// 1: collected first, with the rules written against it; 2: collected after, scored before any change for it
// names: person-name boxes, collected before the name rules and scored on main first
const SETS: Record<string, Set> = { "1": load("heldout-fields.json"), "2": load("heldout-fields-2.json"), names: load("heldout-names.json"), addresses: load("heldout-addresses.json"), "addresses-2": load("heldout-addresses-2.json") };
const payloadOf = (set: Set): Payload => ({ fields: set.approved.map(([en, value]) => ({ label: { en, zh: en }, value })) });

const control = (r: Raw, n: number): Control => ({ selector: `#c${n}`, tag: "input", type: "text", label: "", name: "", id: "", autocomplete: "", value: "", ...r });

/** Does the guard let this value into this field? (Before derived values, the guard took the page's field as unused
 *  extra arguments, so the same check scores the old code too.) */
function allows(item: Item, value: string, payload: Payload): boolean {
  const self = control(item.control, 0);
  const page = item.page ? item.page.map((r, n) => (r.self ? self : control(r, n + 1))) : [self];
  const fill = guards.fieldFor as (v: string, p: Payload, c?: Control, page?: Control[]) => unknown;
  const pick = guards.optionFor as (v: string, p: Payload, c?: Control, page?: Control[]) => unknown;
  return !!(self.tag === "select" ? pick(value, payload, self, page) : fill(value, payload, self, page));
}

export function score(name = "1") {
  const set = SETS[name], payload = payloadOf(set);
  const real = set.items.filter((i) => !i.synthetic);
  const rights = real.flatMap((i) => i.right.map((v) => ({ i, v })));
  // an approved value, whole, may go in any field (fieldFor): which field it belongs in is the model's call, not the
  // guard's, so a whole approved value listed as wrong for a box is counted apart, as placement
  const approved = new Set(set.approved.map(([, v]) => v.trim().toLowerCase()));
  const all = set.items.flatMap((i) => [...i.wrong, ...(i.unsure ?? [])].map((v) => ({ i, v })));
  const wrongs = all.filter(({ v }) => !approved.has(v.trim().toLowerCase()));
  const missed = rights.filter(({ i, v }) => !allows(i, v, payload));
  const let_in = wrongs.filter(({ i, v }) => allows(i, v, payload));
  const fields = real.filter((i) => i.right.length);
  const filled = fields.filter((i) => i.right.some((v) => allows(i, v, payload)));
  return {
    countries: new Set(real.map((i) => i.country)).size,
    fields: fields.length, fields_filled: filled.length,
    right: rights.length, right_allowed: rights.length - missed.length,
    wrong: wrongs.length, wrong_allowed: let_in.length, placement: all.length - wrongs.length,
    missed: missed.map(({ i, v }) => `${i.id}: ${v}`), let_in: let_in.map(({ i, v }) => `${i.id}: ${v}`),
  };
}

if (process.argv.includes("--print") || process.argv.includes("--json")) for (const name of Object.keys(SETS)) {
  const s = score(name);
  if (process.argv.includes("--json")) console.log(JSON.stringify({ set: name, ...s }));
  else console.log(`set ${name}: ${s.countries} countries, ${s.fields} fields: ${s.fields_filled} can be filled (${Math.round((100 * s.fields_filled) / s.fields)}%); right values allowed ${s.right_allowed}/${s.right}; wrong values allowed ${s.wrong_allowed}/${s.wrong}${s.placement ? ` (and ${s.placement} whole approved values listed as wrong for a box, the model's placement)` : ""}\nmissed: ${s.missed.join("; ") || "none"}\nlet in: ${s.let_in.join("; ") || "none"}`);
}

test("held-out agency fields: no wrong date, number, name or address part gets in", () => {
  // two forms in address set 2 fix the place where the box's words don't: Texas prints "TX" where the state box would
  // be, and Bel Aire's "Bel Aire Address" box takes only an address in that city. The guard reads boxes, not printed
  // words around them, so another state's street gets past it there; the model sees the page. Nothing else may.
  const known = ["tx-sos-205-2c-registered-office-street: 500 Main St, Suite 200", "tx-sos-205-2c-registered-office-street: 77 Pine Rd",
    "bel-aire-ks-business-location-address: 500 Main St, Suite 200", "bel-aire-ks-business-location-address: 1200 Oak Ave Apt 4B", "bel-aire-ks-business-location-address: 77 Pine Rd"];
  for (const name of Object.keys(SETS)) assert.deepEqual(score(name).let_in, name === "addresses-2" ? known : [], `set ${name}: a wrong value was allowed`);
});

test("held-out agency fields: the dates and phone numbers fill as each form asks", () => {
  // the one field left is India's GST mobile line: its label doesn't say +91, so a number without it is refused
  assert.deepEqual(score("1").missed, ["in-mobile: 9876543210"]);
  assert.deepEqual(score("2").missed, []);
});

test("held-out name boxes: each takes its part of an approved name, as that form asks", () => {
  assert.deepEqual(score("names").missed, []);
});

test("held-out address boxes: each takes its part of an approved US address, as that form asks", () => {
  // set 1: "US" is left out of a country box that asks for no code (a UK form may not take it)
  assert.deepEqual(score("addresses").missed, ["co-artorg-principal-country: US", "ca-de1ag-o-country: US"]);
  // set 2: the same, a UK address in a UK form's boxes (Odelia splits US addresses only), and nothing else
  assert.deepEqual(score("addresses-2").missed, ["fda-3537-s2-country: US", "uk-ap01-4-service-building: 10", "uk-ap01-4-service-postcode: SW1A 2AA", "tx-sos-205-3-governing-person-country: US"]);
});
