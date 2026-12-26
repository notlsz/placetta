/* The forms a free plan fills in (src/once): which PDFs its cities' plans hold, and what the product already settles on each
   from the kind of business alone (src/plan/prefill.ts), so the page never says it another way. Read by the build of the
   page's packs (scripts/once/build.mts) and by the test (scripts/once-test.ts). */
import { readFileSync } from "node:fs";
import { countyOf } from "../../src/counties.ts";
import { formById, type OfficialForm } from "../../src/forms/registry.ts";
import { fillable } from "../../src/forms/fill.ts";
import { MAPS } from "../../src/forms/maps/index.ts";
import { kindOf, prefill } from "../../src/plan/prefill.ts";
import { fromForm } from "../../src/plan/preview.ts";
import { isBlank } from "../../src/core.ts";
import { stateName, type Kind, type Place } from "../../src/once/facts.ts";
import { SITES } from "../../src/once/lines.ts";

type Index = { d: string; cities: [string, string, string, string[], number[], string, string, string, string][]; kinds: [string, string, string, ...string[]][] };
/** A filing as a plan has it: its name, agency and fee in English and Chinese, how it's made, and where. */
export type PlanRow = [string, string, string, string, string, string, { i: string; m?: [string, string]; u: string; w?: string }];
type City = { f: PlanRow[]; g: Record<string, { f: number[] }> };
const read = <T>(f: string) => JSON.parse(readFileSync(f, "utf8")) as T;

/** What the plan's own list calls a business, said the way a form would, where the product's reading of those few words
 *  isn't theirs: it takes a "tech office" and an importer for a shop. `open`: the IRS's line 16 and the NAICS code are left
 *  for them to say. */
const SAYS: Record<string, { name?: string; sells?: string; irs?: string; open?: true }> = {
  "cosmetics-store": { sells: "Cosmetics and beauty products" }, "toy-store": { sells: "Toys and games" }, "tech-office": { sells: "", open: true }, "warehouse-3pl": { name: "Warehouse" }, "importer-ecommerce": { name: "Import business", open: true }, "medical-device-importer": { sells: "Medical devices", open: true },
  "furniture-importer": { open: true }, "furniture-maker": { irs: "Manufacturing", open: true }, "consumer-products-brand": { open: true }, "cosmetics-brand": { open: true },
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Papers the product can fill that an owner opening one store doesn't send in, each for what its own map or agency says. */
export const NOT_HERE: Record<string, string> = {
  "ny-dtf-17": "The application is online only; the PDF is the schedule for a business with several locations (DTF-17-ATT).",
  "va-tax": "Virginia takes the paper R-1 only from a business that can't register online, for one of the reasons printed on it.",
  "cbp-301": "A surety company or a customs broker writes the bond.",
};
/** A line of one of these forms that nothing here can be written on (its map has no box for it), and whose it is, so the page
 *  never says a form is ready when a part of it is bare: pen, what only its owner writes; ein, the number that comes after
 *  the first form; pro, the architect's or the contractor's; self, theirs to write on the paper. "" is no part of the
 *  paper they send: the form prints it, its agency writes it, it goes with the signature, or it's asked on the agency's own
 *  site. Each read on the form (npm run test:once holds every such line to be here). */
export const NO_BOX: Record<string, "pen" | "ein" | "pro" | "self" | ""> = {
  "ca-llc-1.purpose_statement": "", "la-btrc.fein": "ein", "tx-503.signer": "", "tx-ap201.owner_ssn": "pen", "hou-sign.notes": "", "dc-dlcp.ein": "ein", "sf-formula-retail.planning_record_number": "", "sf-dph-plan-check.date": "", "az-tpt.fein": "ein", "phx-co.staff_use": "",
  "bos-plan-review.construction_checklist": "pro", "bos-food-permit.org_type": "self", "bos-food-permit.days_open": "self", "bos-food-permit.establishment_type": "self", "bos-food-permit.risk_questions": "self", "sac-bot.gov_id": "pen", "sac-bot.owner_ssn": "pen", "sac-bot.owner_license": "pen", "sacc-plan-review.checklist_pages": "pro",
  "sea-business-license.owner_dob": "pen", "snhd-plan-review.grow_or_other_process": "self", "il-ides.futa": "self", "phl-plan-review.food_safety_certified": "self", "phl-plan-review.outside_dumpster": "self", "edi-food-license.card": "pen", "den-zoning.business_name_shared": "self", "den-plan-review.building_checklist": "pro", "mpls-food-license.ssn_itin": "pen", "mpls-food-license.owner_dob": "pen", "smo-license.ein": "ein",
  // Dallas's PDF is its land use questionnaire: the rest of the certificate's application is on the city's own site
  ...Object.fromEntries(["date", "business_name", "business_street_address", "bldg_suite_no", "owner_tenant_occupant", "applicant_if_different", "proposed_use", "square_footage", "change_in_use", "personal_services", "hazardous_open_foods", "alcohol", "dance_floor", "medical_use", "smoking_paraphernalia", "luq_owner_printed_name"].map((x) => [`dal-co.${x}`, ""])),
};
/** Whether the free plan's page fills this form in. */
export const onPage = (id: string): boolean => !!formById(id) && fillable(id) && !NOT_HERE[id];
/** Whether it lays out the answers for one that's made on an agency's own site (scripts/once/sheet.ts). */
export const onSheet = (id: string): boolean => SITES.has(id) && !!formById(id) && !onPage(id);
/** Two filings on one paper (Nevada's sales tax and unemployment registrations are one form, as are its health district's
 *  plan review and permit): the first of them stands for both. */
const papers = new Map<string, string>();
export function twinOf(id: string): string { const m = MAPS[id], k = m ? m.pdf + JSON.stringify(m.boxes) : id; if (!papers.size) for (const x of ["nv-tax", "snhd-plan-review"]) papers.set(MAPS[x].pdf + JSON.stringify(MAPS[x].boxes), x); return papers.get(k) ?? id; }

/** Where a form is taken, as its own page knows it (/plan?form=…): a city's, that city; a county's, the county and none of its towns; a state's, the
 *  state; a federal one's, nowhere yet, and the ZIP code says the state. p: a city of the plans that have it. */
export const takenAt = (form: OfficialForm, p: Place): Place => { const none: Place = { city: "", st: "", state: "", county: "" }; return form.level === "federal" ? none : form.level === "state" ? { ...none, st: p.st, state: p.state } : form.level === "county" ? { ...p, city: "" } : p; };
export type PlanForm = { form: OfficialForm; cities: string[]; kinds: string[]; row: PlanRow };
/** The plan's American cities, its kinds of business, and every form Placetta can fill on any of their lists. */
export function planForms(dir = "site/guides/plan"): { places: Record<string, Place>; kinds: Record<string, Kind>; forms: Map<string, PlanForm>; sheets: Map<string, PlanForm>; plans: Record<string, Record<string, string[]>> } {
  const idx = read<Index>(`${dir}/index.json`), places: Record<string, Place> = {}, kinds: Record<string, Kind> = {}, forms = new Map<string, PlanForm>(), sheets = new Map<string, PlanForm>(), plans: Record<string, Record<string, string[]>> = {};
  for (const [slug, name] of idx.kinds) { const k = kindOf(name); kinds[slug] = { slug, name: SAYS[slug]?.name ?? cap(name), sells: SAYS[slug]?.sells ?? k.sells, food: k.food, prepares: k.prepares }; said.set(slug, name); }
  for (const c of idx.cities) {
    if (c[5] !== "United States") continue; const city = read<City>(`${dir}/${c[0]}.json`), name = c[1].replace(/ City$/, (m) => (c[0] === "new-york-city" ? "" : m)).replace(/, D\.?C\.?$/i, "");
    places[c[0]] = { city: name, st: c[7], state: stateName(c[7]), county: countyOf(name, c[7]).en.replace(/, [A-Z]{2}$/, "") }; plans[c[0]] = {};
    for (const [k, g] of Object.entries(city.g)) { const ids = g.f.map((n) => city.f[n][6].i).filter(onPage).map(twinOf).filter((id, n, all) => all.indexOf(id) === n); plans[c[0]][k] = ids;
      const put = (to: Map<string, PlanForm>, id: string) => { const f = to.get(id) ?? { form: formById(id)!, cities: [], kinds: [], row: city.f.find((r) => r[6].i === id) ?? city.f.find((r) => twinOf(r[6].i) === id)! }; if (!f.cities.includes(c[0])) f.cities.push(c[0]); if (!f.kinds.includes(k)) f.kinds.push(k); to.set(id, f); };
      for (const id of ids) put(forms, id); for (const n of g.f) if (onSheet(city.f[n][6].i)) put(sheets, city.f[n][6].i); }
  }
  return { places, kinds, forms, sheets, plans };
}

const said = new Map<string, string>();
/** What the product writes on a form for these answers. */
export function product(form: OfficialForm, s: Parameters<typeof prefill>[1], today = "2027-03-04"): Record<string, string> {
  const [a] = prefill([fromForm(form, today)], { ...s, today }).apps, out: Record<string, string> = {};
  for (const f of a.fields) if (!isBlank(f.value) && !/^by hand$/i.test(f.value)) out[f.id] = f.value;
  return out;
}
/** What it settles from the kind of business alone: the same in another city, and on another day. */
export function fixedFor(form: OfficialForm, kind: Kind, wheres: string[]): Record<string, string> {
  const what = said.get(kind.slug)!, k = kindOf(what), o = SAYS[kind.slug], out: Record<string, string> = {}, days = ["2027-03-04", "2028-05-06", "2029-07-08"];
  const [first, ...rest] = [...wheres, wheres[0]].map((where, i) => product(form, { what, where }, days[i % 3]));
  for (const [id, v] of Object.entries(first)) {
    if (!rest.every((r) => r[id] === v)) continue;
    const mine = v === k.sells ? kind.sells : v === cap(what) || v === k.activity ? kind.name : v === k.irs ? o?.irs ?? (o?.open ? "" : v) : o?.open && k.naics && v.startsWith(k.naics[0]) ? "" : v; if (mine) out[id] = mine;
  }
  return out;
}
