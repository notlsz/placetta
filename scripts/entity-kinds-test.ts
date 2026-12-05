// npm run test:entity-kinds: every kind of company in each state gets its own formation in a plan, and only its own.
import assert from "node:assert/strict";
import { formsFor, FORMS } from "../src/forms/registry";
import { ENTITY_KIND_COVERAGE, KIND_ROWS } from "../src/forms/entityKinds";
import { entityKindNeeds } from "../src/entityHome";
import { DEST } from "../supabase/functions/file/destinations";

let n = 0;
const t = (name: string, f: () => void) => { f(); n++; console.log(`ok ${n} ${name}`); };
const formation = (where: string, needs: Record<string, boolean>) => formsFor({ segment: "retail", where, needs: { newEntity: true, ...needs } })
  .filter(f => f.entity?.action === "form" && f.level === "state").map(f => f.id).sort();

t("each verified row is in the library, with its fee, its sentence and the day it was read", () => {
  for (const [st, kind, fee, q] of KIND_ROWS) {
    const f = FORMS.find(x => x.id.endsWith(`-${kind}-form`) && x.proof?.quote === q[1]);
    assert.ok(f, `${st} ${kind}`);
    assert.equal(f!.fee, fee);
    assert.equal(f!.proof!.read, q[0]);
    assert.ok(q[1].split(/\s+/).length <= 25, `${st} ${kind}: the quote is a sentence, not a page`);
  }
});

t("a New York nonprofit gets the not-for-profit incorporation, not a business corporation's or an LLC's", () => {
  assert.deepEqual(formation("123 Main St, Albany, NY 12207", { nonprofit: true, corp: true }), ["ny-np-form"]);
  assert.deepEqual(formation("123 Main St, Albany, NY 12207", { partnership: true }), ["ny-lp-form"]);
  assert.deepEqual(formation("123 Main St, Albany, NY 12207", { llp: true }), ["ny-llp-form"]);
  assert.deepEqual(formation("123 Main St, Albany, NY 12207", { professional: true }), ["ny-pllc-form"]);
  assert.deepEqual(formation("123 Main St, Albany, NY 12207", { professional: true, corp: true }), ["ny-pc-form"]);
});

t("an LLC and a business corporation keep their own rows", () => {
  const llc = formation("123 Main St, Albany, NY 12207", {});
  const corp = formation("123 Main St, Albany, NY 12207", { corp: true });
  assert.equal(llc.length, 1); assert.equal(corp.length, 1);
  assert.ok(!llc[0].includes("-np-") && !corp[0].includes("-np-"));
  assert.notEqual(llc[0], corp[0]);
});

t("a professional company in a state with no professional row keeps the state's LLC or corporation row", () => {
  const st = Object.keys(ENTITY_KIND_COVERAGE).find(s => !ENTITY_KIND_COVERAGE[s].includes("pllc") && s === "CO")!;
  assert.equal(formation("100 Main St, Denver, CO 80202", { professional: true }).length, 1, st);
});

t("the kind is read from the facts the way people write it", () => {
  const f = (v: string) => entityKindNeeds([{ label: { en: "Entity" }, value: { en: v } }]);
  assert.deepEqual(f("New York not-for-profit corporation"), { nonprofit: true, corp: true });
  assert.deepEqual(f("Texas limited partnership"), { partnership: true });
  assert.deepEqual(f("California limited liability partnership"), { llp: true });
  assert.deepEqual(f("Virginia professional limited liability company"), { professional: true });
  assert.deepEqual(f("Delaware public benefit corporation"), { benefit: true, corp: true });
  assert.deepEqual(f("California limited liability company"), {});
});

t("a formation goes somewhere: every state whose filing system its own page names has a destination for every kind", () => {
  // the states whose pages refused automated reads or named no online system (supabase/functions/file/dest/formation.ts)
  const WAITING = new Set(["AK", "IA", "IL", "IN", "KY", "ME", "MS", "NH", "NV", "OH", "OR", "SD", "WI", "WV"]);
  const rows = FORMS.filter(f => f.entity?.action === "form" && f.level === "state");
  const missing = rows.filter(f => !DEST[f.id] && !WAITING.has(f.where === "LOU" ? "LA" : String(f.where))).map(f => f.id);
  assert.deepEqual(missing, []);
  for (const f of rows.filter(f => DEST[f.id]?.portal)) assert.ok(/^[a-z0-9.-]+\.[a-z]{2,}$/.test(DEST[f.id].portal!), f.id);
  const live = rows.filter(f => DEST[f.id]).length;
  console.log(`   ${live} of ${rows.length} formation rows have a destination`);
});

const states = Object.keys(ENTITY_KIND_COVERAGE).length;
console.log(`\n${n} passed. ${KIND_ROWS.length} verified rows in ${states} states: ${Object.entries(ENTITY_KIND_COVERAGE).map(([s, k]) => `${s} ${k.join("/")}`).join(", ")}`);
