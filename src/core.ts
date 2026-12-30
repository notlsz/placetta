import { DEFAULT_POLICY } from "./spend.ts";
import type { OrbState } from "thinking-orbs";
import type { Application, Approval, Audit, Bi, Change, CheckItem, Deadline, Doc, Fact, LicenseHit, Store, Task, Workspace } from "./model";
import type { Lang } from "./i18n";
import type { Cite } from "./sources";
import { nowIso } from "./time";
import { B, same } from "./bi";
import { tidyLetter } from "./letters";
export { takenBack } from "./takenBack.ts";
import { countyOf } from "./counties";

/* The agent's contract and the patches it makes to a workspace. No sample data here: this runs in the browser and,
   for background work, on the server. */

/** One moment of a run. Plain steps (no kind) are the progress the chat shows; the rest are the replay's moments
 *  (src/replay.ts): a tool she used, an approval she put up, the reviewer's verdict, a fresh shift, a job split across
 *  stores, the answer. Every run keeps them all, in order, on agent_runs.steps (or the workspace's runLog when the run
 *  happened in the browser), so anyone can watch how a job was done. Nothing in them is a prompt or a secret. */
export type Step = {
  state: OrbState; label: Bi; tool?: string;
  at?: string;      // when
  bot?: string;     // who: "odelia" for the main run, or the store id of that store's bot
  job?: string;     // the job it was for
  kind?: "tool" | "approval" | "check" | "shift" | "split" | "reply";
  fn?: string;      // the tool's own name (kind tool)
  in?: Bi;          // what she gave it, in a line
  out?: Bi;         // what came back, in a line
  ok?: boolean;     // false when the tool refused or failed
  diff?: Diff;      // what changed in the workspace
  items?: { ok: boolean; text: Bi; why?: Bi }[];   // the reviewer's verdict, item by item (kind check)
  /** the page she has open in her own browser (src/webTools.ts use_browser): its live view, and that it waits on the person */
  web?: { session: string; host: string; watch?: string; ask?: boolean };
};
/** What one moment changed in the workspace, as a replay shows it. Values are shortened and secrets masked. */
export type Diff = {
  fields?: { app: Bi; label: Bi; value: string }[];
  docs?: string[];
  approvals?: Bi[];
  deadlines?: { date: string; title: Bi }[];
  items?: { app: Bi; item: Bi }[];
  stores?: Bi[];
  facts?: { label: Bi; value: string }[];
  jobs?: Bi[];
  more?: number;    // changes beyond what's listed
};
export type Request =
  | { text: string }
  | { approve: string }
  | { approveAll: string[] }
  | { upload: { app: string; item: string; files: { name: string; size: number }[] } }
  | { match: { what: string; where: string } };
export type Reply = {
  text: Bi[];
  chain?: Bi[];
  approvals?: string[];
  filed?: string[];         // applications this run filed: each shows live, step by step, with its proof
  apps?: string[];          // application previews to open
  files?: string[];         // documents
  memory?: Bi[];            // facts committed to memory
  skills?: Bi[];            // skills learned on this run
  // country: the place's ISO country, so the levels read as that country's (national, regional, local) and not a US
  // federal, state and county; local: whether the library holds the place's own local steps (src/plan/find.ts)
  matches?: { what: string; where: string; hits: LicenseHit[]; country?: string; local?: boolean };
  next?: { label: Bi; req: Request };
  sources?: Cite[];         // official pages the agent read, cited and numbered inline, each with its quote and read date when known
  remembered?: { id: string; text: Bi; suggested?: boolean }[];   // details the person mentioned that this run kept (src/recall.ts)
  recalled?: { id: string; text: Bi; why: Bi }[];   // agent memories that fit this request, each with why (src/odeliaMemory/retrieve.ts usedFor)
  table?: { title: Bi; columns: Bi[]; rows: string[][]; cite?: string[][] };   // a grid the agent built, e.g. reviewed documents; cite: the document's words behind each cell
  undo?: string;            // the run's undo point (src/rewind.ts): "Undo what she did" on this turn
  forms?: FilledNote[];     // the agency's forms this run filled again, each a new version (src/forms/versions.ts)
  asks?: Ask[];             // what only the owner can give, one question each, answered in the reply's own fields (src/AskFields.tsx)
  show?: { place: string; open?: boolean };   // a place in the app she takes the person to and points at (src/appPlaces.ts, src/showPlace.ts)
};
/** One thing Odelia needs from the owner, asked as a field rather than a line in a paragraph (Dec 3): a short label in the
 *  reply's language, how it's answered, the choices when it's a pick, an example, and the application it's for. */
export type Ask = { id: string; label: string; kind: "text" | "yesno" | "choice" | "date" | "number" | "file"; options?: string[]; hint?: string; app?: string; item?: string };
/** A filled form a reply hands back: "Filled: Form SS-4, version 2, 3 lines changed", opening the PDF. ok false when
 *  reading it back found a line that doesn't match (problem says which). link: the short link a text or chat gets. */
export type FilledNote = { app: string; form: string; title: Bi; version: number; changed: number; filled: number; doc?: string; path?: string; ok: boolean; problem?: Bi; link?: string };
export type Context = { lang: Lang; current: Workspace };
export type AgentEvent =
  | { type: "step"; index: number; step: Step }
  | { type: "update"; patch: (w: Workspace) => Workspace }
  | { type: "draft"; text: string }
  | { type: "reply"; reply: Reply };

export interface AgentBackend {
  run(req: Request, ctx: Context, onEvent: (e: AgentEvent) => void, signal: AbortSignal): Promise<void>;
}

/* ---------------------------- workspace patches ---------------------------- */

export type P = (w: Workspace) => Workspace;
let seq = 0;
export const uid = (p: string) => `${p}-${Date.now().toString(36)}-${seq++}`;

export const setApp = (id: string, a: Partial<Application>): P => w => ({ ...w, apps: w.apps.map(x => (x.id === id ? { ...x, ...a } : x)) });
export const setCheck = (app: string, item: string, c: Partial<CheckItem>): P => w => ({ ...w, apps: w.apps.map(x => (x.id === app ? { ...x, checklist: x.checklist.map(i => (i.id === item ? { ...i, ...c } : i)) } : x)) });
export const addCheck = (app: string, c: CheckItem): P => w => ({ ...w, apps: w.apps.map(x => (x.id === app && !x.checklist.some(i => i.id === c.id) ? { ...x, checklist: [...x.checklist, c] } : x)) });
export const setField = (app: string, field: string, value: string, from?: Bi): P => w => ({ ...w, apps: w.apps.map(x => (x.id === app ? { ...x, fields: x.fields.map(f => (f.id === field ? { ...f, value, from: from ?? f.from, quote: value === f.value ? f.quote : undefined } : f)) } : x)) });
export const addApp = (a: Application): P => w => ({ ...w, apps: w.apps.some(x => x.id === a.id) ? w.apps : [...w.apps, a] });
export const addDoc = (d: Doc): P => w => ({ ...w, docs: [d, ...w.docs.filter(x => x.id !== d.id)] });
export const audit = (actor: Audit["actor"], action: Bi, object: Bi, detail?: Bi, who?: Bi): P => w => ({ ...w, audit: [{ id: uid("x"), at: nowIso(), actor, action, object, detail, who }, ...w.audit] });
export const dropApproval = (id: string): P => w => ({ ...w, approvals: w.approvals.filter(a => a.id !== id), closed: [...w.closed, ...w.approvals.filter(a => a.id === id)] });
/** The owner set a card aside: it leaves the open approvals and is kept in closed marked as not sent, so nothing reads
 *  it as approved (a filing as filed, a lead as contacted, a text "yes" as still open). dropApproval alone can't tell
 *  an approved card from a declined one (Dec 4). */
export const setAside = (id: string, why: Bi): P => w => ({ ...w, approvals: w.approvals.filter(a => a.id !== id),
  closed: [...w.closed, ...w.approvals.filter(a => a.id === id).map(a => ({ ...a, withdrawn: { at: nowIso(), why, by: "you" as const } }))] });
/** setAside taken back, while the owner still sees the row go (Undo on Updates): the card is open again, as it was. */
export const restoreAside = (id: string): P => w => {
  const a = w.closed.find(x => x.id === id && x.withdrawn?.by === "you");
  if (!a) return w;
  const open: Approval = { ...a };
  delete open.withdrawn;
  return { ...w, closed: w.closed.filter(x => x !== a), approvals: [open, ...w.approvals.filter(x => x.id !== id)] };
};
/** Stamped with when it was asked, so Home can say how long it has waited (src/monthly.ts). */
export const addApproval = (a: Approval): P => w => ({ ...w, approvals: w.approvals.some(x => x.id === a.id) ? w.approvals : [{ ...tidyLetter(a), at: a.at ?? nowIso() }, ...w.approvals] });
export const addTask = (t: Task): P => w => ({ ...w, running: [t, ...w.running.filter(x => x.id !== t.id)] });
export const dropTask = (id: string): P => w => ({ ...w, running: w.running.filter(x => x.id !== id) });
export const addDeadline = (d: Deadline): P => w => ({ ...w, deadlines: [...w.deadlines.filter(x => x.id !== d.id), d] });
export const dropDeadline = (id: string): P => w => ({ ...w, deadlines: w.deadlines.filter(x => x.id !== id) });
export const dropNudge = (id: string): P => w => ({ ...w, nudges: w.nudges.filter(x => x.id !== id) });
export const setFact = (f: Fact): P => w => ({ ...w, facts: w.facts.some(x => x.id === f.id) ? w.facts.map(x => (x.id === f.id ? f : x)) : [...w.facts, f] });

/** Where a line came from when a business fact it held changed (src/forms/versions.ts reads it to say why a form was
 *  filled again). */
export const FROM_FACT = B("From Context, updated", "来自资料（已更新）");
/** A value distinctive enough that a line holding it came from that fact: a name, an address, an EIN, a phone number.
 *  "Yes", "No", "N/A" or a small number could be any line's own answer, so a fact like that feeds nothing. */
export const feeds = (v: string) => v.trim().length >= 4 && !/^(yes|no|n\/?a|none|true|false|unknown|是|否|无)$/i.test(v.trim()) && !/^\d{1,3}$/.test(v.trim());
/** A business fact that changed fills the open applications it fed: every line still holding the old value gets the new
 *  one (filed applications keep what was filed). Each of those applications' forms is then filled again. */
export const feedFact = (was: string | undefined, now: string): P => w => {
  const old = (was ?? "").trim();
  if (!feeds(old) || !now.trim() || old === now.trim()) return w;
  let hit = false;
  const apps = w.apps.map(a => {
    if (["filing", "review", "approved"].includes(a.status) || !a.fields.some(f => f.value.trim() === old)) return a;
    hit = true;
    return { ...a, fields: a.fields.map(f => (f.value.trim() === old ? { ...f, value: now, from: FROM_FACT, quote: undefined } : f)) };
  });
  return hit ? { ...w, apps } : w;
};

/** What stops an application from being filed: fields still empty and documents still missing. Every filing path
    (the agent's request, the approval sheet, the demo and the cloud) checks this, for every kind of business. */
/** A value that isn't one yet: empty, whitespace, or a stand-in ("TBD", "unknown", "[owner name]", "?", "待定").
    "N/A" and "None" are real answers and count. The database's filings check uses the same rule. */
export const BLANK = /^(?:|tbd|tbc|to be (?:confirmed|determined|added)|unknown|pending|placeholder|xxx+|\?+|-+|_+|\.{3}|…|\[[^\]]*\]|<[^>]*>|\{[^}]*\}|待定|未知|待确认|待补充)$/i;
export const isBlank = (v: string | undefined | null) => BLANK.test((v ?? "").trim());
/** What the owner does for a step that isn't a filing (Application.yours). */
export const YOURS: Record<"certificate" | "insurance", Bi> = {
  certificate: B("Your staff earn this themselves with an approved course or exam; Placetta doesn't file it. Keep the certificates on site for the inspector.", "由员工自行通过认可的课程或考试取得，快哉不代为申请。请把证书留在店内备查。"),
  insurance: B("Bought from an insurer before your first employee starts; Placetta doesn't file it. Upload the policy and Odelia keeps it on record.", "在首位员工入职前向保险公司购买，快哉不代为申请。上传保单后 Odelia 会存档。"),
};
export const SELF_ITEM = /^(the |a |one )?(completed|filled[- ]in|filled[- ]out|signed and completed|completed and signed) (application|application form|form)\b(?!\s+(for|from) )/i;
export function filingBlockers(a: Pick<Application, "fields" | "checklist"> & { yours?: Application["yours"] }): { empty: Bi[]; missing: Bi[] } {
  // a certificate staff earn or insurance from an insurer never goes up for filing approval
  if (a.yours) return { empty: [], missing: [YOURS[a.yours]] };
  // "the completed application" is the form Placetta fills: it's never a document the owner still owes (production
  // probe, 2026-10-30: LA County's health permit waited on itself)
  return { empty: a.fields.filter(f => isBlank(f.value)).map(f => f.label), missing: a.checklist.filter(c => c.state === "missing" && !SELF_ITEM.test(c.label.en)).map(c => c.label) };
}
export const readyToFile = (a: Pick<Application, "fields" | "checklist"> & { yours?: Application["yours"] }) => { const b = filingBlockers(a); return !b.empty.length && !b.missing.length; };
/** One sentence naming what's left, for the person. */
export function blockersSay(a: Pick<Application, "fields" | "checklist">): Bi {
  const { empty, missing } = filingBlockers(a);
  const list = (xs: Bi[], k: "en" | "zh") => xs.slice(0, 6).map(x => x[k]).join(k === "zh" ? "、" : ", ") + (xs.length > 6 ? (k === "zh" ? ` 等 ${xs.length} 项` : ` and ${xs.length - 6} more`) : "");
  const en = [empty.length ? `still empty: ${list(empty, "en")}` : "", missing.length ? `documents still missing: ${list(missing, "en")}` : ""].filter(Boolean).join("; ");
  const zh = [empty.length ? `尚未填写：${list(empty, "zh")}` : "", missing.length ? `尚缺文件：${list(missing, "zh")}` : ""].filter(Boolean).join("；");
  return B(`Not ready to file yet. ${en.charAt(0).toUpperCase() + en.slice(1)}.`, `还不能提交。${zh}。`);
}

/** A saved state may be missing lists (older saves, a fresh workspace): fill them in. */
/** What a filing waits on (a checklist row with dep: the Certificate of Use before Miami's business tax receipt, the
 *  EIN before a tax registration) is done once that filing is approved by its agency, or no longer in the plan, and open
 *  again if it isn't: the row decides itself from the record, so a later step can't go up for approval first. */
export function resolveDeps(apps: Application[]): Application[] {
  if (!apps.some(a => a.checklist?.some(c => c.dep))) return apps;
  const by = new Map(apps.map(a => [a.id, a]));
  return apps.map(a => {
    if (!a.checklist?.some(c => c.dep)) return a;
    let changed = false;
    const checklist = a.checklist.map(c => {
      if (!c.dep) return c;
      const d = by.get(c.dep);
      const state: CheckItem["state"] = !d || d.status === "approved" || d.filed?.status === "accepted" ? "done" : "missing";
      if (state === c.state) return c;
      changed = true;
      return { ...c, state };
    });
    return changed ? { ...a, checklist } : a;
  });
}

export function normalizeState(name: string, s: Partial<Workspace>): Workspace {
  return {
    business: s.business ?? same(name), goal: s.goal ?? same(""), locations: s.locations ?? [], apps: resolveDeps(s.apps ?? []), docs: s.docs ?? [],
    deadlines: s.deadlines ?? [], nudges: s.nudges ?? [], approvals: (s.approvals ?? []).map(tidyLetter), closed: s.closed ?? [], audit: [],
    facts: s.facts ?? [], running: s.running ?? [], connections: s.connections ?? [], stores: s.stores, meta: s.meta, memories: s.memories, chats: s.chats, skills: s.skills, skillsAuto: s.skillsAuto, spend: s.spend, jobs: s.jobs, routines: s.routines,
    firstPlan: s.firstPlan, entities: s.entities, runs: s.runs, controls: s.controls, undo: s.undo, ...(s.runLog ? { runLog: s.runLog } : {}), ...(s.agentMemory ? { agentMemory: s.agentMemory } : {}), ...(s.bookings ? { bookings: s.bookings } : {}), ...(s.appeals ? { appeals: s.appeals } : {}), ...(s.declined ? { declined: s.declined } : {}),
    // every field a workspace saves comes back when it loads (Dec 4: these four were left off, so leads, plan review
    // rounds and trade lanes vanished on the next load, and "Learn with other businesses" turned off read as on)
    ...(s.leads ? { leads: s.leads } : {}), ...(s.corrections ? { corrections: s.corrections } : {}), ...(s.trade ? { trade: s.trade } : {}),
    ...(typeof s.shareLearning === "boolean" ? { shareLearning: s.shareLearning } : {}),
    ...(typeof s.improveOdelia === "boolean" ? { improveOdelia: s.improveOdelia } : {}),
    ...(s.feedback ? { feedback: s.feedback } : {}),   // what the people here told Odelia to improve (src/feedback.ts)
    ...(Array.isArray(s.kept) ? { kept: s.kept } : {}),   // warnings the owner answered by approving (src/keptLines.ts)
    ...(s.door ? { door: s.door } : {}), ...(s.visits ? { visits: s.visits } : {}),   // the sign by the register of a business with one place (src/Door.tsx)
  };
}
/** What's saved: everything but the audit trail (that has its own table) and payment cards (made from the filings). */
export function stripState(w: Workspace): Partial<Workspace> {
  const { audit: _a, ...rest } = w;
  void _a;
  return { ...rest, approvals: w.approvals.filter(a => a.kind !== "pay") };
}

/** How a request reached Odelia from outside the app, as a person would say it: "by email", "通过邮件". */
export function viaWords(via: string): Bi {
  return via === "email" ? B("by email", "通过邮件") : via === "sms" ? B("by text message", "通过短信") : via === "voice" ? B("on a phone call", "通过电话")
    : via === "slack" ? B("in Slack", "通过 Slack") : via === "lark" ? B("in Lark", "通过飞书") : via === "wechat" ? B("in WeChat", "通过微信")
    : via === "teams" ? B("in Microsoft Teams", "通过 Microsoft Teams") : via === "telegram" ? B("in Telegram", "通过 Telegram") : B("from outside the app", "从应用外");
}
/** What a confirmed change did, for the audit trail: a business fact or the name, from what to what, and who asked how.
 *  Nothing for the other changes (their title already says it). */
export function changeDetail(c: Change): Bi | undefined {
  if (c.op !== "set_fact" && c.op !== "rename_business") return undefined;
  const v = viaWords(c.via), who = c.from ? ` from ${c.from}` : "", whoZh = c.from ? `（${c.from}）` : "";
  if (c.op === "set_fact") return B(`${c.label.en}: "${c.was ?? ""}" → "${c.value}". Asked ${v.en}${who}`, `${c.label.zh}：“${c.was ?? ""}” → “${c.value}”。${v.zh}${whoZh}提出`);
  const en = [c.name && `Name: "${c.was.en}" → "${c.name}"`, c.goal && `Goal: "${c.wasGoal?.en ?? ""}" → "${c.goal}"`].filter(Boolean).join(". ");
  const zh = [c.name && `名称：“${c.was.zh}” → “${c.name}”`, c.goal && `目标：“${c.wasGoal?.zh ?? ""}” → “${c.goal}”`].filter(Boolean).join("。");
  return B(`${en}. Asked ${v.en}${who}`, `${zh}。${v.zh}${whoZh}提出`);
}

/** An owner confirming a change card in the app: the change made, the card closed, and an audit line saying what
 *  changed (for a business fact or the name: from what to what, and who asked how). */
export const confirmChange = (a: Approval): P => w => (a.change ? audit("you", B("Confirmed a change", "确认更改"), a.title, changeDetail(a.change))(dropApproval(a.id)(applyChange(a.change)(w))) : w);

/** Make a change you confirmed: move a store to a new place, remove a store or an application, set budgets, or save a
 *  business fact or a new name that was asked for from outside the app. */
export const applyChange = (c: Change): P => w => {
  if (c.op === "set_fact") {
    if (c.store) return w;   // one store's phone or hours: src/storeContact.ts confirmFact puts it there
    // matched by its label again now, in case the fact was added or renamed while the card waited
    const had = w.facts.find(f => f.label.en.toLowerCase() === c.label.en.toLowerCase() || f.label.zh === c.label.zh);
    if (had?.locked) return w;   // a locked rule ("needs your approval") never changes this way
    const v = viaWords(c.via);
    // and every open application whose line held the old value gets the new one (its form is filled again)
    return feedFact(had?.value.en, c.value)(setFact({ id: had?.id ?? uid("f-x"), group: had?.group ?? c.group, label: had?.label ?? c.label, value: same(c.value),
      source: B(`Asked ${v.en}, confirmed in the app`, `${v.zh}提出，已在应用中确认`) })(w));
  }
  if (c.op === "rename_business") return feedFact(c.name ? w.business.en : undefined, c.name ?? "")({ ...w, business: c.name ? same(c.name) : w.business, goal: c.goal ? same(c.goal) : w.goal });
  if (c.op === "move_store") {
    // a move outside the US names its country in place of a state (2026-12-04)
    const abroad = !!c.country;
    const nyc = !abroad && c.state.toUpperCase() === "NY" && /^(new york|nyc|manhattan|brooklyn|queens|bronx|the bronx|staten island|flushing|astoria|long island city)$/i.test(c.city);
    // abroad, the whole line the owner gave (its postal code and province) when it ends in that country (item 108)
    const line = abroad && c.line && c.line.split(/[,，]/).pop()!.trim() === c.country!.en && c.line.length <= 200 ? c.line : "";
    const address = line || [c.address, c.city, abroad ? c.country!.en : `${c.state.toUpperCase()}${c.zip ? ` ${c.zip}` : ""}`].filter(Boolean).join(", ");
    const name = c.name ?? (c.address ? `${c.city}, ${c.address.split(",")[0].replace(/^\d+\s+/, "")}` : c.city);
    const stores = (w.stores ?? []).map(x => (x.id === c.store ? { ...x, name: same(name), address, plannedOpen: c.planned_open ?? x.plannedOpen, rules: nyc ? ["nyc_grades", "nyc_fww"] as Store["rules"] : [] } : x));
    const added = w.locations.some(l => l.name.en.toLowerCase() === c.city.toLowerCase()) ? w.locations : [...w.locations, { id: c.city.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name: same(c.city), county: abroad ? c.country! : countyOf(c.city, c.state), state: "active" as const }];
    // a city no store is in any more drops off the list
    const locations = added.filter(l => stores.some(x => x.address.toLowerCase().includes(l.name.en.toLowerCase())) || !(w.stores ?? []).some(x => x.address.toLowerCase().includes(l.name.en.toLowerCase())));
    // the old place's local permits no longer apply: they wait for the agent to map the new place
    const old = new Set(w.stores?.find(x => x.id === c.store)?.apps ?? []);
    const apps = w.apps.map(a => (old.has(a.id) && (a.level === "city" || a.level === "county") && a.status !== "approved" ? { ...a, status: "waiting" as const, next: B(`The store moved to ${c.city}. Placetta maps the new city's permits`, `门店已迁至${c.city}，快哉将重新梳理当地许可`) } : a));
    return { ...w, stores, locations, apps, meta: w.meta && w.stores?.[0]?.id === c.store ? { ...w.meta, city: c.city, region: abroad ? "" : c.state.toUpperCase() } : w.meta };
  }
  if (c.op === "remove_store") {
    // its applications that aren't filed go with it (and their approvals and deadlines); filed ones stay as the record
    const gone = w.stores?.find(x => x.id === c.store);
    // a staff list it holds that also holds the crew of another store stays, without the people of this store only: what
    // the card named when it was made (src/storeStaff.ts)
    const shared = new Set(c.keep ?? []), off = new Map((c.staff ?? []).map(x => [x.app, new Set(x.rows)]));
    const drop = new Set((gone?.apps ?? []).filter(id => !shared.has(id) && !["filing", "review", "approved"].includes(w.apps.find(a => a.id === id)?.status ?? "")));
    const stores = (w.stores ?? []).filter(x => x.id !== c.store);
    const city = gone?.address.split(",").slice(-2, -1)[0]?.trim().toLowerCase();
    const locations = city && !stores.some(x => x.address.toLowerCase().includes(city)) ? w.locations.filter(l => l.name.en.toLowerCase() !== city) : w.locations;
    return { ...w, stores, locations, apps: w.apps.filter(a => !drop.has(a.id)).map(a => (off.has(a.id) ? { ...a, checklist: (a.checklist ?? []).filter(x => !off.get(a.id)!.has(x.id)) } : a)), approvals: w.approvals.filter(a => !a.app || !drop.has(a.app)), deadlines: w.deadlines.filter(d => !d.app || !drop.has(d.app)) };
  }
  if (c.op === "set_budgets") {
    const spend = w.spend ?? { policy: DEFAULT_POLICY, purchases: [] };
    return { ...w, spend: { ...spend, policy: { ...spend.policy, budgets: c.budgets } } };
  }
  // a connected app's action runs on the server when approved (src/App.tsx), never in the workspace itself
  if (c.op === "mcp_call") return w;
  // held changes and plans are run by the app when an owner approves them (src/held.ts), not here
  if (c.op === "held" || c.op === "plan") return w;
  // opening replicated stores is done by src/replicate.ts openLocations, which the app runs on an owner's approval
  if (c.op === "replicate") return w;
  // a status link and sharing with headquarters are made by the app on an owner's approval (the database lets only an
  // owner share), never in the workspace itself
  if (c.op === "share_status" || c.op === "share_hq") return w;
  // an ask to a connected Odelia is sent by the app on approval (src/App.tsx), never in the workspace itself
  if (c.op === "odelia_ask") return w;
  // removed with the owner's confirmation: it doesn't apply, so it's remembered and never suggested again
  const gone = w.apps.find(a => a.id === c.app);
  const store = (w.stores ?? []).find(x => (x.apps ?? []).includes(c.app))?.id;
  const declined = gone ? [...(w.declined ?? []).filter(d => !(d.official && d.official === gone.official && d.store === store)),
    { ...(gone.official ? { official: gone.official } : {}), name: gone.name, ...(store ? { store } : {}), ...(c.reason ? { reason: c.reason.slice(0, 200) } : {}), at: new Date().toISOString() }].slice(-100) : w.declined;
  return { ...w, apps: w.apps.filter(a => a.id !== c.app), approvals: w.approvals.filter(a => a.app !== c.app), ...(declined ? { declined } : {}) };
};

/** Whether the workspace still carries its own line for a name ("Milk tea shop in Los Angeles", "洛杉矶奶茶店": src/plan/start.ts
 *  lineName), so nobody has named it. */
export function calledByLine(ws: Workspace): boolean {
  const fp = ws.firstPlan, n = ws.business.en.trim().toLowerCase(), city = (fp?.where.split(",")[0] ?? "").trim();
  return !!fp && [`${fp.what} in ${city}`, `${city}${fp.what}`, ...(fp.whereZh ? [`${fp.whereZh}${fp.what}`] : [])].some(x => x.toLowerCase() === n);
}
/** What the business is called on screen: its own name, or its company's (formed or planned) from the moment the owner
 *  gives one. Only what is shown: `business` keeps the line, which many reads take the kind of business from. */
export function calledNow(ws: Workspace): Bi {
  const own = ws.meta?.entity || ws.facts.find(f => f.id === "f-planned")?.value.en || "";
  return own && calledByLine(ws) ? same(own) : ws.business;
}
