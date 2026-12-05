/* Find licenses, one answer for every surface: the sample's scripted agent (src/agent.ts match), the signed-in search
   (src/agentCore.ts accountAgent) and Odelia's show_licenses tool (src/live.ts) all list what this returns, and
   nothing else.

   Dec 5, the founder's QA report: outside three US presets, Find licenses gave the same US template for every place
   on earth (an IRS EIN, a "state sales tax permit" and a "county health permit" in Hong Kong, Paris and Buenos Aires),
   the signed-in search listed whatever the model remembered, and the step log said it had checked a city's rules it
   never read. Meanwhile the plan preview (src/plan/preview.ts) answered the same places from the forms library: NYC's
   DOHMH permit, Hong Kong's FEHD licence, Paris's DDPP declaration, each with its official page, and a row that names
   who to ask where no current page says a step applies. So every surface now lists that: a row only when the library
   holds a form for that exact place (with its quote when the quote is current), an abstention that names the office
   to ask when it doesn't, and a plain sentence when the place isn't mapped at all. No template, no model memory. */
import { B, same, type Bi, type LicenseHit, type Workspace } from "../model";
import type { Application } from "../model";
import { money } from "../time";
import { previewPlan } from "./preview";

export type Found = {
  hits: LicenseHit[];
  country: string;          // ISO country of the place ("US" for a US city)
  local: boolean;           // the library holds the place's own local steps
  claimed: number;          // rows backed by a current quote from an official page
  abstained: number;        // rows that claim nothing and name who to ask
  fromRegistry: number;     // rows from the forms library
  covered: boolean;         // at least one step for this place is backed by an official page
  hosts: string[];          // the official sites the rows come from, most used first
};

const words = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9一-鿿 ]/g, " ").split(/\s+/).filter(x => x.length > 3 || /[一-鿿]/.test(x));
const GENERIC = new Set(["department", "office", "city", "county", "state", "division", "bureau", "your", "with", "from", "that", "this", "permit", "license", "licence", "registration", "application", "form"]);
const core = (s: string) => words(s).filter(w => !GENERIC.has(w));

/** The applications in the workspace that could already be this row: those of a store at this place, and those that
 *  belong to no store (the company's own: its EIN, its state accounts). A Flushing sign permit is never San José's. */
function candidates(ws: Workspace | undefined, where: string): Application[] {
  if (!ws) return [];
  const place = core(where.split(",")[0] ?? where);
  const owned = new Map<string, boolean>();
  for (const s of ws.stores ?? []) for (const id of s.apps ?? []) {
    const here = place.length > 0 && place.every(w => core(s.address + " " + s.name.en).includes(w));
    owned.set(id, (owned.get(id) ?? false) || here);
  }
  return ws.apps.filter(a => !owned.has(a.id) || owned.get(a.id));
}

/** The application already in the workspace for a row: the same library form, or the same name at the same agency. */
function haveOf(a: Application, apps: Application[]): string | undefined {
  if (a.official) { const same = apps.find(x => x.official === a.official); if (same) return same.id; }
  const nw = core(a.name.en.replace(/:.*$/, "")), aw = core(a.agency.en);
  return apps.find(x => {
    const xn = core(x.name.en), xa = core(x.agency.en);
    const names = nw.filter(t => xn.includes(t)).length >= Math.min(2, nw.length) && nw.length > 0;
    const agencies = aw.length === 0 || xa.length === 0 || aw.some(t => xa.includes(t));
    return names && agencies;
  })?.id;
}

const NO_FEE = B("No fee", "免费"), SET_BY = B("Set by the agency", "由机构核定"), CONFIRM = B("We'll confirm", "待我们核实");
function feeOf(a: Application): Bi {
  if (a.abstain) return CONFIRM;
  const fees = a.fees.filter(f => !f.expedite), sum = fees.reduce((s, f) => s + f.amount, 0), cur = a.currency ?? "USD";
  if (sum > 0) { const m = money(sum, cur); return fees.some(f => f.tbd) ? B(`From ${m}`, `${m} 起`) : same(m); }
  return fees.some(f => f.tbd) ? SET_BY : NO_FEE;
}

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };

/** The licenses a business needs at a place, from the forms library, matched against the workspace. */
export function licensesFor(what: string, where: string, ws?: Workspace, today?: string): Found {
  const p = previewPlan(what, where, undefined, today ? { today } : {});
  const apps = candidates(ws, where);
  const used = new Set<string>();
  const hits: LicenseHit[] = p.apps.map(a => {
    // an application answers one row: the food facility plan check isn't also the health permit
    const have = haveOf(a, apps.filter(x => !used.has(x.id)));
    if (have) used.add(have);
    return {
      id: a.official ?? a.id, name: a.name, agency: a.agency, level: a.level, fee: feeOf(a), est: a.est,
      source: { label: a.source.label || host(a.source.url), url: a.source.url, ...(a.source.quote ? { quote: a.source.quote } : {}), ...(a.source.checked ? { checked: a.source.checked } : {}) },
      ...(a.abstain ? { abstain: true } : {}), ...(have ? { have } : {}),
    };
  });
  const tally = new Map<string, number>();
  for (const h of hits) { const d = host(h.source.url); if (d && !h.abstain) tally.set(d, (tally.get(d) ?? 0) + 1); }
  const claimed = hits.filter(h => !h.abstain).length;
  return { hits, country: p.country, local: p.local, claimed, abstained: p.abstained, fromRegistry: p.fromRegistry,
    covered: claimed > 0, hosts: [...tally.entries()].sort((a, b) => b[1] - a[1]).map(([d]) => d) };
}

/** Odelia's sentence over the list, every number counted from it: the rows an official page backs, the rows that only
 *  name who to ask, how many are already in the workspace, and plainly what isn't covered. Never "a first pass" or
 *  "usually needs": a place the library doesn't map is said so. sample: the no-signup sample, where research needs an
 *  account. */
export function foundSay(f: Found, what: string, where: string, o: { sample?: boolean; whereZh?: string } = {}): Bi {
  const place = where.trim(), city = place.split(",")[0].trim() || place, w = what.trim().toLowerCase() || "business";
  // in Chinese, the place's Chinese name where the reader knows one ("澳门", "加州圣何塞"), never "Macau, Macau SAR的"
  const placeZh = o.whereZh?.trim() || place, cityZh = o.whereZh?.trim() || city;
  const have = new Set(f.hits.filter(h => h.have).map(h => h.have)).size, n = f.claimed, m = f.abstained;
  const ask = o.sample ? B("Sign up and ask me about them: I'll read the agencies' own pages and cite each one.", "注册后问我，我会逐一查阅各机构的官方页面并注明出处。")
    : B("Ask me about them and I'll read the agencies' own pages and cite each one.", "问我，我会逐一查阅各机构的官方页面并注明出处。");
  if (!f.covered) return B(
    `I don't have ${place} in Placetta's library yet, so I won't list licenses I can't back with an official page.${m ? ` The ${m} ${m === 1 ? "row" : "rows"} below only ${m === 1 ? "names the office" : "name the offices"} to ask.` : ""} ${ask.en}`,
    `快哉的资料库还没有收录${placeZh}，没有官方页面支持的许可，我不会列出。${m ? `下面 ${m} 行只列出应咨询的机构。` : ""}${ask.zh}`);
  const en = [`${n} ${n === 1 ? "license" : "licenses"} for a ${w} in ${place}, ${n === 1 ? "from" : "each from"} the agency's own page${have ? `; ${have} ${have === 1 ? "is" : "are"} already in your workspace` : ""}.`];
  const zh = [`${placeZh}的${what.trim() || "企业"}需要 ${n} 项许可，${n === 1 ? "来自" : "每项都来自"}机构官方页面${have ? `，其中 ${have} 项已在您的工作区` : ""}。`];
  if (m) { en.push(`${m} more ${m === 1 ? "names" : "name"} who to ask, with no fee, because no current official page says ${m === 1 ? "it applies" : "they apply"} here.`); zh.push(`另有 ${m} 项没有现行官方页面说明适用于此地，只列出应咨询的机构，不报费用。`); }
  // a city or county row that names who to ask is listed, so the sentence says so instead of "none are listed" (Dec 5:
  // Salt Lake City's plan said none were listed over the county's food permit and the city's own rows to ask about)
  const nearby = f.hits.some(h => h.level === "city" || h.level === "county");
  if (!f.local && nearby) { en.push(`Some of ${city}'s own permits aren't in the library yet, so their rows name who to ask. ${ask.en}`); zh.push(`${cityZh}当地的部分许可尚未收录，相关条目只列出应咨询的机构。${ask.zh}`); }
  else if (!f.local) { en.push(`${city}'s own local permits aren't in the library yet, so none are listed. ${ask.en}`); zh.push(`${cityZh}当地的许可还没有收录，所以没有列出。${ask.zh}`); }
  return B(en.join(" "), zh.join(""));
}
