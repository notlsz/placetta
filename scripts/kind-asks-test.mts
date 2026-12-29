// What a business is asked for a filing whose form isn't held line by line (src/forms/asks.ts): every line is one that the
// forms Placetta does hold, of the same kind, really ask; every other form is of a known kind; nothing secret is asked.
import { FORMS } from "../src/forms/registry.ts";
import { ASKS, kindLines } from "../src/forms/asks.ts";
let fails = 0, n = 0; const ok = (c: unknown, what: string, x?: unknown) => { n++; if (c) return console.log("ok  ", what); fails++; console.log("FAIL", what, x === undefined ? "" : JSON.stringify(x).slice(0, 900)); };
const says = (f: (typeof FORMS)[number]) => `${f.id.replace(/-/g, " ")} ${f.id} ${f.form} ${f.title.en}`;
/** How the forms' own lines word what a line here asks. */
const SAME: Record<string, RegExp> = { mailing: /mail/i, signer: /sign|applicant|authorized|print(ed)? name/i, square_feet: /square|floor area|sq\.? ?f|size/i, naics: /naics|activity code/i, employees: /employee|staff|workers/i, owners: /owner|partner|officer|member|share/i, hours: /hour|opening time|days/i, property_owner: /property owner|landlord|owner of (the )?(property|building)|owner/i,
  agent: /agent/i, agent_address: /agent/i, contractor: /contractor|installer|builder/i, contact: /contact|submitting|person/i, officers: /officer|manager|member|director/i, county: /county|counties/i, formation_date: /date (of )?(formation|incorporat|organi)|formed|incorporat/i, managers: /manager|member|director|governing|partner/i, management: /manage|govern/i,
  serves: /beer|wine|liquor|alcohol|licen[cs]e type|class/i, manager: /manager/i, sales: /sales|receipts|revenue|gross/i, first_payroll: /payroll|wages/i, foods: /food|menu/i, seats: /seat|capacity|occupan/i, area: /length|width|area|dimension|frontage/i, sign: /sign/i, cost: /cost|valuation|value|fee/i, people: /occupan|capacity|persons|people|seat/i, cooking: /cook|hood|equipment|fuel|gas/i,
  proposed_use: /use/i, work: /work|project|construct|scope/i, products: /product|goods|merchandise|commodit|item|description/i, shipments: /entries|shipment|volume|frequency/i, maker: /manufactur|maker|factory|supplier|country/i, equipment: /equipment|waste|discharge|process/i };
const kinds = new Map(ASKS.map(a => [a.kind, FORMS.filter(f => f.fields.length && ASKS.find(x => x.words.test(says(f)))?.kind === a.kind)]));
for (const a of ASKS) {
  const own = kinds.get(a.kind)!, few = own.length < 3, thin = a.lines.filter(l => own.filter(f => f.fields.some(q => SAME[l.id]!.test(q.label.en))).length < Math.min(2, Math.max(1, own.length)));
  // a kind with no form held line by line borrows only what the whole library asks
  const any = thin.filter(l => FORMS.filter(f => f.fields.some(q => SAME[l.id]!.test(q.label.en))).length < 5);
  ok(!few ? thin.length <= Math.ceil(a.lines.length / 3) && !any.length : !any.length, `${a.kind}: ${a.lines.length} lines, asked by the ${own.length} forms of its kind held line by line${thin.length ? ` (${thin.map(l => l.id).join(", ")} by forms of other kinds)` : ""}`, { thin: thin.map(l => l.id), any: any.map(l => l.id) });
}
const bare = FORMS.filter(f => !f.fields.length), got = bare.filter(f => kindLines(f)), none = bare.filter(f => !kindLines(f));
ok(got.length / bare.length > .85, `${got.length} of the ${bare.length} forms without lines of their own are asked by their kind`, none.slice(0, 40).map(f => f.id));
ok(FORMS.filter(f => f.fields.length).every(f => !kindLines(f)), "a form held line by line is asked its own lines and nothing else");
ok(ASKS.every(a => a.lines.every(l => !/ssn|social security|passport|account number|password/i.test(l.label.en) && l.label.zh && l.label.en.length < 90)), "nothing secret is asked, and every line is in both languages");
ok(ASKS.every(a => a.lines.length <= 6 && new Set(a.lines.map(l => l.id)).size === a.lines.length), "no kind asks more than six things beyond the ten every agency wants");
// checked by hand, one form at a time: an FDA prior notice isn't asked its seats (the facility registration itself has its own lines since 2026-12-29), a tobacco shop isn't asked for a product list
const RIGHT: Record<string, string> = { "fda-prior-notice": "food maker or importer", "gb-food": "food permit", "ca-cdtfa-tobacco-retailer": "tobacco", "ny-dtf-vapor-dealer": "tobacco", "fincen-msb": "business license", "ae-company": "new company", "ny-assumed-name": "trade name", "ny-dos-foreign-llc": "foreign company", "tx-franchise": "annual report", "co-ui": "employer", "dc-does": "employer", "sa-gosi": "employer",
  "az-jt1": "employer", "pt-empresa": "new company", "id-nib": "new company", "au-abn": "new company", "cn-open-sh": "new company", "ie-dub-planning": "space", "gb-planning": "space", "bos-building": "space", "gb-pavement": "outdoor seating", "fr-terrasse": "outdoor seating", "mc-plan-review": "food plan review", "ca-abc": "alcohol", "tx-tabc": "alcohol", "ga-tax": "sales tax", "gb-vat": "sales tax", "cbp-isf": "import or export", "ca-igp": "environment", "fmc-18": "business license", "cn-fire": "fire", "gb-signage": "sign" };
for (const [id, k] of Object.entries(RIGHT)) { const f = FORMS.find(x => x.id === id), got = kindLines(f)?.kind ?? "none"; if (f && got !== k) ok(false, `${id} (${f.title.en}) is asked as ${got}, not ${k}`); else if (!f) ok(false, `${id} is not in the library`); }
ok(["ca-food-handler", "tx-food-manager", "ca-workers-comp", "gb-el-insurance", "fr-hygiene-training"].every(id => !kindLines(FORMS.find(f => f.id === id))), "a person's exam or an insurance policy is asked nothing about the business");
const by: Record<string, number> = {}; for (const f of got) { const k = kindLines(f)!.kind; by[k] = (by[k] ?? 0) + 1; } console.log("\n", Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(", "));
console.log(fails ? `\n${fails} of ${n} failed` : `\nall ${n} passed`); process.exit(fails ? 1 : 0);
