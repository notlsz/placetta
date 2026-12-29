/* Ten test accounts, one per sector, made the way sign-up makes one (src/plan/start.ts firstWorkspace), then every
   licence in each plan taken as far as it goes with Odelia's own tools and the proof loop: who files it, every line
   filled, its documents in, put up for approval, approved, sent with a confirmation, decided by the agency, and its
   renewal on Deadlines. The sectors: the two the founder named (e-commerce, restaurants) and the ones Chinese brands
   open most in the United States (milk tea, hot pot, bakery, furniture, toy and lifestyle retail, import warehousing,
   beauty, grocery). Nothing here touches production: the accounts live in this run. Run: npm run test:sectors */
import { firstWorkspace } from "../src/plan/start";
import { makeTools, type Made, type X } from "../src/live";
import { formById } from "../src/forms/registry";
import { routeOf } from "../src/approvalRoute";
import type { Application } from "../src/model";

/** Who takes a licence, as the first run says it (src/firstRun.ts whoFiles, repeated here because esbuild can't bundle
 *  that file: src/stores.ts and src/Stores.tsx sit side by side). */
type Who = "odelia" | "online" | "prepares" | "you" | "confirm";
function whoFiles(a: Pick<Application, "abstain" | "yours" | "specialist" | "official">): Who {
  if (a.abstain) return "confirm";
  if (a.yours || a.specialist) return "you";
  const f = a.official ? formById(a.official) : undefined;
  if (!f) return "confirm";
  if (f.method === "in_person" || f.method === "insurer" || f.method === "none") return "you";
  const r = routeOf(a as Application);
  return r === "email" || r === "fax" || r === "mail" || r === "faxSigned" || r === "emailSigned" ? "odelia" : r === "portal" ? "online" : "prepares";
}
import { finishWork, scheduleRenewals, stampFilings } from "../src/finish";
import { readStart } from "../src/plan/line";
import { worldPlaces } from "../src/forms/world";
import { setCheck } from "../src/core";
import { workspaceEstimate } from "../src/smart";
import type { Workspace } from "../src/model";
import { exitWhenWritten } from "./exit-when-written.mjs";

const ACCOUNTS = [
  { sector: "E-commerce", what: "Online store selling toys and lingerie", city: "Los Angeles", state: "CA", zip: "90012" },
  { sector: "Restaurant", what: "Restaurant", city: "Flushing", state: "NY", zip: "11354" },
  { sector: "Milk tea", what: "Milk tea shop", city: "San Jose", state: "CA", zip: "95112" },
  { sector: "Hot pot", what: "Hot pot restaurant", city: "Irvine", state: "CA", zip: "92618" },
  { sector: "Bakery", what: "Bakery", city: "San Gabriel", state: "CA", zip: "91776" },
  { sector: "Furniture", what: "Furniture showroom", city: "Los Angeles", state: "CA", zip: "90012" },
  { sector: "Toy and lifestyle retail", what: "Toy and lifestyle retail store", city: "New York", state: "NY", zip: "10013" },
  { sector: "Import warehouse", what: "Import warehouse", city: "Houston", state: "TX", zip: "77002" },
  { sector: "Nail salon", what: "Nail salon", city: "Los Angeles", state: "CA", zip: "90012" },
  { sector: "Grocery", what: "Asian grocery store", city: "Flushing", state: "NY", zip: "11354" },
  // Hong Kong, Macau, Shenzhen and Shanghai (the founder, 2026-12-03: "make it also work in hong kong, macau, shenzhen,
  // shanghai"). Each is made from the line a person would type or text, read by the same reader sign-up uses
  // (src/plan/line.ts readStart), in English, Simplified and Traditional Chinese, so the walk fails if the place stops
  // being read or is planned as somewhere else. The company isn't formed yet, so its registration is in the plan too.
  { sector: "Hong Kong restaurant", line: "Opening a restaurant in Hong Kong", what: "Restaurant", city: "Hong Kong", state: "Hong Kong SAR", zip: "", street: "1 Nathan Road, Kowloon", country: "HK" },
  { sector: "Macau milk tea", line: "在澳門開奶茶店", what: "奶茶店", city: "Macau", state: "Macau SAR", zip: "", street: "1 Avenida da Praia Grande", country: "MAC" },
  { sector: "Shenzhen milk tea", line: "在深圳开奶茶店", what: "奶茶店", city: "Shenzhen", state: "China", zip: "", street: "深南大道 1 号, Futian", country: "CN" },
  { sector: "Shanghai restaurant", line: "Restaurant in Shanghai", what: "Restaurant", city: "Shanghai", state: "China", zip: "", street: "1 Nanjing West Road, Jing'an", country: "CN" },
  // Wuhan (the founder, 2026-12-03), and two countries the registry holds nothing for, to stand for the rest of the
  // world: their plans name the steps and claim none, so Odelia takes none to an agency until she has read its page.
  { sector: "Wuhan hot pot", line: "我想在武汉开火锅店", what: "火锅店", city: "Wuhan", state: "China", zip: "", street: "中山大道 1 号, Jianghan", country: "CN" },
  { sector: "Reykjavik restaurant", line: "Restaurant in Reykjavik, Iceland", what: "Restaurant", city: "Reykjavik", state: "Iceland", zip: "", street: "Laugavegur 1", country: "IS", held: false },
  { sector: "Seoul milk tea", line: "在韩国首尔开奶茶店", what: "奶茶店", city: "Seoul", state: "South Korea", zip: "", street: "1 Sejong-daero", country: "KR" },
  { sector: "Almaty milk tea", line: "在哈萨克斯坦阿拉木图开奶茶店", what: "奶茶店", city: "Almaty", state: "Kazakhstan", zip: "", street: "1 Abay Avenue", country: "KZ", held: false },
] as { sector: string; what: string; city: string; state: string; zip: string; line?: string; street?: string; country?: string; held?: boolean }[];

const plausible = (label: string) =>
  // a Social Security number is never kept: a line that asks for one among other things says the signer writes it
  /\bssn\b|social security/i.test(label) && /name|address|title|phone/i.test(label) ? "Mei Chen, SSN by hand, owner, 1 Main St, Los Angeles, CA 90012, 213-555-0100" :
  /address/i.test(label) && /\bzip\b/i.test(label) && !/phone/i.test(label) ? "1 Main St, Los Angeles, CA 90012" :
  // a line that asks for several things at once gets each of them, the phone with its ten digits
  /phone|telephone/i.test(label) && /e-?mail|name|address|position|relation/i.test(label) ? "Mei Chen, owner, 213-555-0100, owner@example.com, 1 Main St, Los Angeles, CA 90012" :
  /\b(ssn|social security|itin)\b/i.test(label) ? "By hand" : /\b(ein|fein)\b|employer identification/i.test(label) ? "12-3456789" : /e-?mail/i.test(label) ? "owner@example.com"
  : /phone|telephone|mobile|\bcell\b|\bfax\b/i.test(label) ? "213-555-0100" : /\bzip\b|postal code/i.test(label) ? "90012" : /^state$/i.test(label) ? "CA"
  : /date|expir|opening|start|effective|birth/i.test(label) && !/update|candidate|mandate/i.test(label) ? "2027-03-01" : /address|street/i.test(label) ? "1 Main St"
  : /number of|how many|square|sq\.? ?ft|seats|employees|count|amount|\$|wages|sales|gross/i.test(label) ? "12" : /name/i.test(label) ? "Mei Chen" : "Retail sales to the public";

let fails = 0;
const ok = (cond: unknown, m: string, extra?: unknown) => { if (cond) console.log("ok  ", m); else { console.error("FAIL", m, extra === undefined ? "" : JSON.stringify(extra).slice(0, 700)); fails++; } };
const run = async (fn: (i: Record<string, unknown>) => unknown, i: Record<string, unknown>) => { try { return { r: await fn(i) as Record<string, unknown> }; } catch (e) { return { err: (e as Error).message }; } };
const NOW = "2026-12-03T12:00:00Z";
const rows: string[] = [];
/** Approved licences whose form carries no renewal rule at all: one-time registrations, and gaps in the registry to read. */
const norule = new Set<string>();

for (const c of ACCOUNTS) {
  // an account abroad starts from its line, as sign-up and a first text do
  const read = c.line ? readStart(c.line) : null;
  if (c.line) ok(read?.what === c.what && read.city === c.city && read.state === c.state, `${c.sector}: "${c.line}" reads as ${c.what} in ${c.city}, ${c.state}`, read);
  const first = c.line
    ? firstWorkspace({ what: read?.what ?? c.what, city: read?.city ?? c.city, state: read?.state ?? c.state, lang: read?.lang ?? "en", notFormed: true, owner: "Mei Chen", address: `${c.street}, ${c.city}`, months: 3 })
    : firstWorkspace({ what: c.what, city: c.city, state: c.state, lang: "en", legal: `${c.sector} Test LLC`, owner: "Mei Chen", address: `1 Main St, ${c.city}, ${c.state} ${c.zip}`, months: 3 });
  let w: Workspace = first.state;
  if (c.country) {
    // every licence is that place's own: no US form, no other country's, and the place is the one the line named
    if (c.held === false) {
      // nothing held there: every row names who Odelia confirms with, or says what that government's own page says, with
      // its sentence and link (src/world/facts.ts), and none claims a form, a fee or a US filing
      const claimed = w.apps.filter(a => !(a.abstain || a.told && a.source.quote && /^https:/.test(a.source.url)) || a.official || a.fees.some(f => f.amount) || /\bEIN\b|Internal Revenue|[Uu]nemployment insurance|Secretary of State/.test(a.name.en + " " + a.agency.en));
      ok(worldPlaces(`${c.city}, ${c.state}`).country?.code === c.country && claimed.length === 0 && w.apps.every(a => a.told || a.name.en.includes(c.state) || a.name.en.includes(c.city) || /Reykjavik|Almaty/.test(a.name.en)),
        `${c.sector}: a plan in a country the registry doesn't hold names ${w.apps.length} steps in ${c.state} and claims none`, claimed.map(a => a.name.en));
      // and no opening date: one office's time on its own page is not when the business opens, with the other steps
      // unread (2026-12-23: Iceland's company register's "3-5 working days" became "Opening around Jan 29" on Home)
      const est = workspaceEstimate(w, new Date().toISOString().slice(0, 10));
      // nor in what the plan and the store carry beside the estimate: Odelia's context, her quote and the report read those
      const carried = (w.stores ?? []).map(st => st.projectedOpen).filter(Boolean);
      ok(est === null && !w.firstPlan?.projectedOpen && carried.length === 0, `${c.sector}: and it states no opening date, on the screens or in what the plan and the store carry (${w.apps.filter(a => a.told).length} of its steps told by the government's page)`, { est, planned: w.firstPlan?.projectedOpen, carried });
    } else {
    // (a step nobody has read there yet names the city and who to ask, and claims no form)
    const foreign = w.apps.filter(a => { if (a.abstain && !a.official) return !(a.name.en + a.agency.en + (a.agency.zh ?? "")).includes(c.city); const wh = a.official ? formById(a.official)?.where ?? "" : ""; return !a.official || !(wh === c.country || wh.startsWith(c.country + "-")); });
    ok(worldPlaces(`${c.city}, ${c.state}`).country?.code === c.country && foreign.length === 0, `${c.sector}: the plan is ${c.city}'s own (${w.apps.length} licences, none from another place)`, foreign.map(a => a.official ?? a.name.en));
    }
  }
  const made: Made = { apps: new Set(), approvals: [], memory: [], skills: [], files: [], lastToolAt: 0 };
  const x = { model: {} as X["model"], files: new Map(), signal: new AbortController().signal } as X;
  const tools = makeTools(() => w, p => { w = p(w); }, () => undefined, made, "en", () => 0, false, x);
  const T = (n: string) => tools.find(t => t.name === n)!.execute.bind(null) as (i: Record<string, unknown>) => unknown;
  const tag = `${c.sector} (${c.what}, ${c.city}, ${c.state})`;
  ok(w.apps.length >= 3, `${tag}: sign-up makes an account with a plan of ${w.apps.length} licences`, w.apps.length);

  const n = { plan: w.apps.length, odelia: 0, online: 0, prepares: 0, you: 0, confirm: 0, approval: 0, decided: 0, renewal: 0, asked: 0 };
  const stuck: string[] = [];
  for (const a0 of [...w.apps]) {
    const who = whoFiles(a0); n[who]++;
    if (who === "confirm") continue;                       // not read at its source: she says so, and files nothing from it
    // every line filled (a line with set choices takes one of them), every document the owner would upload is in
    const a1 = w.apps.find(a => a.id === a0.id)!;
    const line = (label: string) => (a1.official ? formById(a1.official)?.fields.find(o => o.options?.length && [o.label.en, `${o.line}: ${o.label.en}`, `Line ${o.line}: ${o.label.en}`].includes(label)) : undefined);
    const empty = a1.fields.filter(f => !f.value).map(f => ({ label: f.label.en, value: line(f.label.en)?.options?.[0] ?? plausible(f.label.en), source: "You told me" }));
    if (empty.length) await run(T("fill_fields"), { application_id: a1.id, fields: empty });
    for (const ck of w.apps.find(a => a.id === a0.id)!.checklist.filter(k => k.state === "missing")) w = setCheck(a0.id, ck.id, { state: "have" })(w);
    let r = await run(T("request_filing_approval"), { application_id: a0.id });
    // a form with no line list of its own is filed on the business's core lines: she is told which are empty, fills them, asks again
    const core = (r.r?.empty_fields ?? []) as string[];
    if (r.r?.approval_requested === false && core.length) { await run(T("fill_fields"), { application_id: a0.id, fields: core.map(label => ({ label, value: plausible(label), source: "You told me" })) }); r = await run(T("request_filing_approval"), { application_id: a0.id }); }
    if (who === "you") { if (r.r?.approval_id) stuck.push(`${a0.name.en}: the owner's own step was put up for filing`); continue; }
    const card = w.approvals.find(k => k.app === a0.id);
    if (!r.r?.approval_id || !card) { stuck.push(`${a0.name.en} (${who}): not put up for approval: ${JSON.stringify(r.r ?? r.err).slice(0, 260)}`); continue; }
    n.approval++;
    // the owner approves; it is sent with a confirmation; the agency decides; the file function writes the status
    const sent = { app_id: a0.id, status: "submitted", confirmation_number: "CN-" + a0.id.slice(0, 20), receipt_path: `${a0.id}/receipt.pdf`, submitted_at: "2026-12-03T10:00:00Z", channel: who === "online" ? "portal" : "email" };
    w = { ...w, approvals: w.approvals.filter(k => k.id !== card.id), closed: [...(w.closed ?? []), card] };
    w = finishWork(stampFilings(w, [sent]), NOW);
    w = { ...w, apps: w.apps.map(a => (a.id === a0.id ? { ...a, status: "approved" as const } : a)) };
    w = finishWork(stampFilings(w, [{ ...sent, status: "accepted", decided_at: "2026-12-20T00:00:00Z" }]), NOW);
    const done = w.apps.find(a => a.id === a0.id)!;
    if (done.filed?.status === "accepted" && done.filed.confirmation && done.filed.decided === "2026-12-20") n.decided++; else stuck.push(`${a0.name.en}: the decision isn't on the record`);
    w = scheduleRenewals(w, "2026-12-21");
    if (w.deadlines.some(d => d.kind === "renewal" && d.app === a0.id)) n.renewal++;
    else if (w.nudges.some(x => x.id === `renew-date-${a0.id}`)) n.asked++;
    else if (done.renews?.en && !/not expire|need to be renewed/i.test(done.renews.en)) stuck.push(`${a0.name.en}: it renews ("${done.renews.en}") and nothing watches its expiry`);
    else if (!done.renews?.en) norule.add(a0.name.en);
  }
  const hers = n.odelia + n.online + n.prepares;
  ok(stuck.length === 0, `${tag}: every licence she can take reaches approval, a confirmation and the agency's decision (${n.decided} of ${hers})`, stuck.slice(0, 6));
  const prog = (await run(T("check_progress"), {})).r as { counts?: Record<string, number> } | undefined;
  ok(prog?.counts?.done === n.decided, `${tag}: progress counts the ${n.decided} approved`, prog?.counts);
  rows.push(`${c.sector.padEnd(26)} ${String(n.plan).padStart(4)}  files ${String(n.odelia).padStart(2)}  online ${String(n.online).padStart(2)}  prepares ${String(n.prepares).padStart(2)}  yours ${String(n.you).padStart(2)}  unverified ${String(n.confirm).padStart(2)}  approved ${String(n.decided).padStart(2)}/${String(hers).padEnd(2)}  renewals ${n.renewal}  asked for the date ${n.asked}`);
}
console.log("\nsector                     plan  who takes each licence                                        to the decision  on Deadlines\n" + rows.join("\n"));
console.log(`\nNo renewal rule on the form (${norule.size}): one-time registrations and permits, or a rule not read yet:\n  ` + [...norule].sort().join("\n  "));
if (fails) console.error(`\n${fails} failed`); else console.log("\nall passed");
exitWhenWritten(fails ? 1 : 0);
