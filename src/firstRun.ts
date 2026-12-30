/* The first run: what a new owner sees in the first minute, as facts computed from the plan, never typed.

   Copied from what shows value fastest, in substance:
     Devin      give it the task and watch it plan: the plan builds in front of you, step by step (src/cloud/PlanBuild.tsx)
     Vanta      a "% ready" with the failing tests under it, each with one fix; tests pass only on evidence
     Drata      a short Quick Start checklist next to the work, never in front of it
     Alven      (alven.ai) the agent is a worker you hand the job to; what it is doing now is always one line away
   Their weaknesses, filled: no integration or long setup before the first number (Vanta and Drata ask for connections
   first; Drata's own guide says policies take "a few days to a few weeks"), Chinese first-class, and no fake progress
   (Delve, 2026: reports and "100%" compliance alleged to be written before any evidence existed). Every number here
   comes from the workspace: the count of applications, who files each (the registry's filing method), the agency fees
   the registry publishes (src/cost.ts, the same total as Cost to open), the opening date (src/smart.ts, the same date as
   the store card and Deadlines), the store's "% ready" (src/stores.ts readiness, the same score as Stores) and the checks
   behind it (src/controls.ts). A figure that isn't known is left out, never estimated.
   Pure: Home (src/FirstRun.tsx) and onboarding (src/cloud/PlanBuild.tsx) render it; scripts/home-next-test.ts tests it. */
import { B, type Bi } from "./bi";
import type { Application, Approval, Workspace } from "./model";
import { formById } from "./forms/registry";
import { daysUntil } from "./time";
import { costToOpen } from "./cost";
import { workspaceEstimate, type Evidence, type Hinge } from "./smart";
import { readiness } from "./stores.ts";
import { checksFor, type Check } from "./controls";
import { routeOf } from "./approvalRoute";

/** Who files an application, by the same route the approval card states (src/approvalRoute.ts routeOf, from
 *  src/forms/filingRoutes.json):
 *    odelia    Odelia sends it herself today: by email, fax or certified mail (a hand signature first, for some)
 *    online    the agency's own site: Odelia files it there, and when she can't (the channel is off, the site is down or
 *              wants an account she may not make) a Placetta specialist does (supabase/functions/file logic.ts pick):
 *              never the owner, and never "later". Until 2026-12-24 the plan said "7 more once online filing is on"
 *              right above its price, which was neither true nor a reason to pay
 *    prepares  Odelia prepares it and you (or the Placetta team) send it
 *    you       a certificate staff earn, insurance, a filing in person, one only a local professional may make
 *    confirm   not claimed yet: Odelia confirms with the agency first */
export type Who = "odelia" | "online" | "team" | "prepares" | "you" | "confirm";
export function whoFiles(a: Pick<Application, "abstain" | "yours" | "specialist" | "official">): Who {
  if (a.abstain) return "confirm";
  if (a.yours || a.specialist) return "you";
  const f = a.official ? formById(a.official) : undefined;
  if (!f) return "confirm";
  if (f.method === "in_person" || f.method === "insurer" || f.method === "none") return "you";
  const r = routeOf(a);
  return r === "email" || r === "fax" || r === "mail" || r === "faxSigned" || r === "emailSigned" ? "odelia" : r === "portal" ? "online" : r === "specialist" ? "team" : "prepares";
}

/** What a licence's drawer says about who files it, for every answer `whoFiles` can give: the note under a registry
 *  row, the footer's line, and the button. A table, so a new answer has no "else" to fall into: until 2026-12-05 a
 *  licence a Placetta specialist files read "Odelia fills it and you send it" here, while the first screen said the
 *  specialist. */
const ODELIA_FILES = { note: B("From Placetta's registry. When you start the plan, Odelia verifies it with the agency, fills it and files it.", "来自快哉的登记库。开始计划后，Odelia 会向机构核实、填好表格并提交。"),
  foot: B("Odelia fills and files it. Every step waits for your approval.", "填写和提交由 Odelia 完成，每一步都经您批准。"), act: B("Fill and file", "填写并提交") };
export const WHO_SAYS: Record<Who, { note: Bi; foot: Bi; act: Bi }> = {
  odelia: ODELIA_FILES, online: ODELIA_FILES,
  team: { note: B("From Placetta's registry. When you start the plan, Odelia verifies it with the agency and fills it; a Placetta specialist files it for you.", "来自快哉的登记库。开始计划后，Odelia 会向机构核实并填好表格，由快哉专员为您提交。"),
    foot: B("Odelia fills it and a Placetta specialist files it. Nothing goes out without your approval.", "Odelia 填好，由快哉专员提交。未经您批准，不会发出任何内容。"), act: B("Have Odelia prepare it", "让 Odelia 准备") },
  prepares: { note: B("From Placetta's registry. When you start the plan, Odelia verifies it with the agency and fills it; you send it.", "来自快哉的登记库。开始计划后，Odelia 会向机构核实并填好表格，由您提交。"),
    foot: B("Odelia fills it and you send it. Nothing goes out without your approval.", "Odelia 填好，由您提交。未经您批准，不会发出任何内容。"), act: B("Have Odelia prepare it", "让 Odelia 准备") },
  you: { note: B("From Placetta's registry. This step is yours to do; Odelia verifies it with the agency and prepares what she can.", "来自快哉的登记库。这一步须由您本人办理；Odelia 会向机构核实并准备好她能准备的材料。"),
    foot: B("This step is yours. Odelia prepares what she can and tells you where it goes.", "这一步由您本人办理。Odelia 准备她能准备的，并告诉您交到哪里。"), act: B("Have Odelia prepare it", "让 Odelia 准备") },
  confirm: { note: B("Not in Placetta's registry yet. When you start the plan, Odelia reads the agency's own page, shows you its words and the link, then prepares the application.", "快哉的登记库尚未收录这一项的要求。开始计划后，Odelia 会查阅机构的官方页面，把原文和链接给您，再准备申请。"),
    foot: B("Odelia reads the agency's own page first, then prepares the application.", "Odelia 先查阅机构的官方页面核实要求，再准备申请。"), act: B("Have Odelia confirm it", "让 Odelia 核实") },
};

/** The application Home offers first ("Fill your first application"): one Odelia sends herself today; else one on the
 *  agency's portal or one she prepares for the owner to send; else one a Placetta specialist files by hand (she still
 *  fills it and puts it up for approval); a step that is the owner's own (a counter visit, a certificate, insurance)
 *  or not confirmed yet only when the plan holds nothing else. Every kind `whoFiles` can answer has its place in
 *  ORDER: on 2026-12-05 "team" had none, and Macau's first application was the company registration handed in at a
 *  counter, over the food licence a specialist files. */
const ORDER: Record<Who, number> = { odelia: 0, online: 1, prepares: 1, team: 2, confirm: 3, you: 4 };
export function firstToFill<A extends Pick<Application, "abstain" | "yours" | "specialist" | "official" | "status">>(apps: A[]): A | undefined {
  const open = apps.filter(a => a.status !== "approved");
  // the plan's own order among equals; a plan with nothing anyone else files keeps its first step, whoever's it is
  const rank = (a: A) => { const r = ORDER[whoFiles(a)]; return r >= ORDER.confirm ? ORDER.confirm : r; };
  return open.reduce<A | undefined>((best, a) => (best === undefined || rank(a) < rank(best) ? a : best), undefined);
}

export type FirstRun = {
  permits: number;           // every application in the plan
  odelia: number;            // Odelia files them herself, today
  online: number;            // on the agency's own site: filed there by her, or by a Placetta specialist
  team: number;              // a Placetta specialist files them by hand (white glove: no route Odelia may use herself)
  prepares: number;          // Odelia prepares them, you send them
  you: number;               // the owner's own steps
  confirm: number;           // Odelia confirms with the agency before claiming them
  agencyUSD: number;         // published agency fees in dollars (the Cost to open's agency total)
  published: number;         // applications with a published fee
  unpublished: number;       // fees the agency sets or the registry doesn't have: never counted
  opening: string | null;    // the opening date the permits put it at
  range: { fast: string; slow: string } | null;   // the same chain at the steps' quickest and longest published times
  hinge: Hinge[];            // the one or two steps the date hinges on, each with its time and source
  ready: { score: number; issued: number; total: number; failing: Check[] } | null;   // the store's "% ready to open"
  filled: number;            // form lines filled from the signup's answers
  first: { approval: Approval; app: Application } | null;   // the first filing, ready to approve
  ms: number | null;         // how long the plan took, measured at sign-up
};

/** The first-run facts for this workspace today. */
export function firstRunFacts(ws: Workspace, today: string, ev: Evidence = {}): FirstRun {
  const who = ws.apps.map(whoFiles);
  const cost = costToOpen(ws, { today, ev });
  const open = workspaceEstimate(ws, today, ev);
  const store = open?.store ?? (ws.stores ?? []).find(s => s.stage === "opening") ?? (ws.stores ?? [])[0];
  let ready: FirstRun["ready"] = null;
  if (store && store.stage === "opening" && (store.apps ?? []).length) {
    // the score and its count over the same applications (the store's), the failing checks behind them (Vanta's tests)
    const mine = ws.apps.filter(a => store.apps!.includes(a.id));
    const lic = checksFor(ws, today, { store: store.id }).filter(c => c.area === "license");
    ready = { score: readiness(store, ws).score, issued: mine.filter(a => a.status === "approved").length, total: mine.length, failing: lic.filter(c => c.state !== "pass") };
  }
  const unread = who.length > 0 && who.every(x => x === "confirm");
  const fp = ws.firstPlan;
  const approval = fp?.win ? ws.approvals.find(a => a.app === fp.win) : undefined;
  const app = approval ? ws.apps.find(a => a.id === approval.app) : undefined;
  return {
    permits: ws.apps.length, odelia: who.filter(w => w === "odelia").length, online: who.filter(w => w === "online").length, team: who.filter(w => w === "team").length, prepares: who.filter(w => w === "prepares").length, you: who.filter(w => w === "you").length, confirm: who.filter(w => w === "confirm").length,
    agencyUSD: cost.agencyUSD, published: cost.published, unpublished: cost.unpublished, // no opening date is drawn from a plan in which nothing is confirmed yet: every time in it would be a guess
    opening: unread ? null : open?.date ?? null, range: unread ? null : open?.path?.range ?? null, hinge: unread ? [] : open?.path?.hinge ?? [], ready,
    filled: fp?.filled ?? 0, first: approval && app ? { approval, app } : null, ms: fp?.ms ?? null,
  };
}

const FILED = new Set(["review", "filing", "approved"]);
/** A workspace in its first run: a plan written at sign-up, and nothing sent to an agency yet. */
export const isFirstRun = (ws: Workspace) => !!ws.firstPlan && ws.apps.length > 0 && !ws.apps.some(a => FILED.has(a.status));

const s = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

/** "You need 11 licenses and permits to open." (or "to operate", for a store already open) */
export function needLine(f: FirstRun, open = false): Bi {
  return B(`You need ${s(f.permits, "license or permit", "licenses and permits")} to ${open ? "operate" : "open"}.`, `${open ? "经营" : "开业"}需要办 ${f.permits} 项执照和许可。`);
}

/** "Odelia can file 3 of them herself today. 7 more go in on the agency's own site, by her or a Placetta specialist."
 *  Counted as hers alone: only what she sends by email, fax or mail. null when there's nothing to claim. */
export function canFileLine(f: FirstRun): Bi | null {
  const site = f.online === 1 ? B("goes in on the agency's own site, by her or a Placetta specialist.", "在机构网站提交，由她或快哉专员代办。") : B("go in on the agency's own site, by her or a Placetta specialist.", "在机构网站提交，由她或快哉专员代办。");
  if (!f.odelia) return f.online ? B(`${f.online === f.permits ? (f.permits === 1 ? "It" : `All ${f.permits}`) : f.online} ${site.en.replace("by her", "by Odelia")}`, `${f.online === f.permits ? "全部" : `${f.online} 项`}${site.zh.replace("她", " Odelia ")}`) : null;
  const all = f.odelia === f.permits;
  return B((all ? (f.permits === 1 ? "Odelia can file it herself today." : `Odelia can file all ${f.permits} herself today.`) : `Odelia can file ${f.odelia} of them herself today.`) + (f.online ? ` ${f.online} more ${site.en}` : ""),
    (all ? (f.permits === 1 ? "Odelia 今天就能自己提交。" : `${f.permits} 项 Odelia 今天都能自己提交。`) : `其中 ${f.odelia} 项 Odelia 今天就能自己提交。`) + (f.online ? `另有 ${f.online} 项${site.zh}` : ""));
}

/** What the rest are: what she prepares for you to send, what's yours, what she confirms first. */
export function restLine(f: FirstRun): Bi | null {
  const en: string[] = [], zh: string[] = [];
  if (f.team) { en.push(`A Placetta specialist files ${f.team} for you by hand.`); zh.push(`${f.team} 项由快哉专员为您人工提交。`); }
  if (f.prepares) { en.push(`${f.prepares} she prepares for you to send.`); zh.push(`${f.prepares} 项由她准备好，您来寄出或提交。`); }
  if (f.you) { en.push(`${f.you} ${f.you === 1 ? "is" : "are"} yours to do, like a staff certificate or a visit in person.`); zh.push(`${f.you} 项需要您本人办理，例如员工证书或现场办理。`); }
  if (f.confirm) { en.push(`${f.confirm} she confirms with the agency before counting ${f.confirm === 1 ? "it" : "them"}.`); zh.push(`${f.confirm} 项她会先向机构确认再计入。`); }
  return en.length ? B(en.join(" "), zh.join("")) : null;
}

/** Home's headline in the first run, the count and nothing else: "12 licenses and permits to open." */
export function headLine(f: FirstRun, open = false): Bi {
  return B(`${s(f.permits, "license or permit", "licenses and permits")} to ${open ? "operate" : "open"}.`, `${open ? "经营" : "开业"}需要办 ${f.permits} 项执照和许可。`);
}

/** What's due every year beside the permits, named once under them: the website counts it with the filings, so the plan
 *  has to say where it went. null where nothing is. */
export function yearlyLine(ws: Workspace): Bi | null {
  const forms = (ws.firstPlan?.yearly ?? []).map(formById).filter((f): f is NonNullable<typeof f> => !!f);
  if (!forms.length) return null;
  return B(`Also due every year: ${forms.map(f => `${f.title.en}, ${f.agency.en}`).join("; ")}.`, `每年另需办理：${forms.map(f => `${f.title.zh}，${f.agency.zh}`).join("；")}。`);
}

/** Who does what, in one breath: "Odelia does the paperwork on 9. 3 are yours." Her share is what she files today,
 *  files on the agency's site, or prepares for you to send; never what she only confirms. null when she has none. */
export function splitLine(f: FirstRun): Bi | null {
  const hers = f.odelia + f.online + f.team + f.prepares, yours = f.you;
  if (!hers) return null;
  if (!yours && hers === f.permits) return B(`Odelia does the paperwork on all ${f.permits}.`, `全部 ${f.permits} 项的文书都由 Odelia 办理。`);
  return B(`Odelia does the paperwork on ${hers}.${yours ? ` ${yours} ${yours === 1 ? "is" : "are"} yours.` : ""}`,
    `其中 ${hers} 项的文书由 Odelia 办理${yours ? `，${yours} 项需要您本人办理` : ""}。`);
}

/** What Odelia is doing right now, said from the workspace: a running task, the filing she waits on, or what's next. */
export function nowLine(ws: Workspace, f: FirstRun, running?: Bi | null): Bi {
  if (running) return running;
  if (f.first) {
    const ag = f.first.app.agency;
    return B(`Waiting for your approval to file the ${f.first.app.name.en} with ${/^(the|your)\b/i.test(ag.en) ? ag.en : "the " + ag.en}. Nothing is sent until you approve.`,
      `等您批准后，向${ag.zh}提交${f.first.app.name.zh}。未经您批准，什么都不会发出。`);
  }
  const next = ws.approvals[0];
  if (next) return B(`Waiting for you on "${next.title.en}". Nothing is sent until you approve.`, `等您处理“${next.title.zh}”。未经您批准，什么都不会发出。`);
  return B("Ready to fill your first application when you say go. Nothing is filed until you approve.", "您一声令下，她就开始填写第一份申请。未经您批准，什么都不会提交。");
}

/** "about 11 weeks", or days when it's close. */
export function untilSay(iso: string): Bi {
  const d = Math.max(0, daysUntil(iso));
  if (d < 21) return B(`in about ${d} day${d === 1 ? "" : "s"}`, `约 ${d} 天后`);
  const w = Math.round(d / 7);
  return B(`in about ${w} weeks`, `约 ${w} 周后`);
}
