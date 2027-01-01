/* The numbers the home page's new parts and /stuck say about one coffee shop's forms in Los Angeles (scripts/hold-test.mjs, "count"), counted the way the free plan's page fills
   them (src/once): how many of its forms Placetta can write on, how many lines they have, how many of those are written once ten questions are answered (the usual answers that
   are offered with them included), and on how many the same phone number is asked for. Prints one line of JSON. */
import { fixedFor, onPage, planForms } from "./once/plan-forms.ts";
import { linesFor, readsOf } from "../src/once/lines.ts";
import { Facts, stateOf, type Answers } from "../src/once/facts.ts";

/** The ten: who, the company, the name on the sign, where (three), how to reach them (two), the day it opens, whether the space is new, and who takes its legal mail. The street and
 *  its ZIP code are one question on the page and two here, so ten is the most it can be. */
const TEN: Answers = { who: "Mei Chen", legal: "Lucky Leaf Coffee LLC", brand: "Lucky Leaf", street: "100 Main St", zip: "90012", phone: "2135550142", email: "mei@luckyleaf.com", open: "2027-03-15", space: "new", agent: "owner" };
const { places, kinds, forms } = planForms(), out: Record<string, { sheets: number; blanks: number; filled: number; phone: number; answers: number }> = {};
for (const [city, kind] of [["los-angeles", "coffee-shop"]]) {
  const place = places[city], make = (a: Answers) => new Facts(a, kinds[kind], place, "12/31/2026"), f = make(TEN), n = { sheets: 0, blanks: 0, filled: 0, phone: 0, answers: Object.keys(TEN).length };
  for (const [id, { form, cities, kinds: ks }] of forms) {
    if (!cities.includes(city) || !ks.includes(kind) || !onPage(id)) continue;
    const ids = form.fields.map((x) => x.id), got = linesFor(id, f, ids, fixedFor(form, kinds[kind], [`${place.city}, ${place.st}`]));
    n.sheets++; n.blanks += ids.length; n.filled += ids.filter((x) => ["ink", "usual"].includes(stateOf(got[x]))).length; for (const read of readsOf(id, make).values()) if (read.has("phone")) n.phone++;
  }
  out[city] = n;
}
console.log(JSON.stringify(out));
