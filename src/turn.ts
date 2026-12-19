/* Whose turn each license is, and the one thing to do next on the Licenses page (Dec 9).

   The founder, stuck on his EIN: "資料與文件還差 1 份文件 ... i already filled out the EIN doc". The EIN's one open row
   was not a document: it was the company, which the IRS needs formed first, and the company's own step (the LLC's
   Articles of Organization) sat at the bottom of the list under "Not started", with nothing pointing to it. So:
     - a row that comes from another step (CheckItem.dep) is never counted as a document; the step says what it waits on
     - an application whose answers and documents are all in, waiting only on another step, is "Waiting", not "Needs you"
     - the page leads with one step, the one that matters most, and the rest in order (Duet messages one thing at a
       time; Instinct has one call to action; Linear's Inbox is one ordered list). A step that others wait on is found
       by following each license's chain down to the first link that can move now.
   Pure: src/pages.tsx renders it, src/Drawer.tsx uses the dependency lines, scripts/turn-test.ts tests every edge. */
import { B, type Bi } from "./bi";
import type { Application, Approval, Deadline, Status } from "./model";
import { fmtDay, money } from "./time";
import { sentenceOf } from "./phrase";

type Ws = { apps: Application[]; approvals: Approval[]; deadlines: Deadline[] };

/** Steps that are out of the owner's and Odelia's hands, or finished. */
const SHUT: Status[] = ["approved", "review", "filing"];
export const isOpen = (a: Application) => !SHUT.includes(a.status) && a.filed?.status !== "accepted";

/** The steps this one still waits on: its dependency rows whose step is in the plan and not yet done. */
export function waitsOn(a: Application, apps: Application[]): Application[] {
  const out: Application[] = [];
  for (const c of a.checklist ?? []) {
    if (!c.dep || c.state !== "missing") continue;
    const d = apps.find(x => x.id === c.dep);
    if (d && isOpen(d) && !out.includes(d)) out.push(d);
  }
  return out;
}

/** The documents a person has to hand over: missing rows that aren't another step's result. */
export const docsMissing = (a: Application) => (a.checklist ?? []).filter(c => c.state === "missing" && !c.dep);
/** Questions on the form with no answer yet. */
export const emptyFields = (a: Application) => (a.fields ?? []).filter(f => !String(f.value ?? "").trim());

/** The status a person should see: a step whose answers and documents are all in, waiting only on another step, is
 *  Waiting; the record keeps what Odelia set. */
export function shownStatus(a: Application, apps: Application[]): Status {
  if ((a.status === "needs" || a.status === "ready") && waitsOn(a, apps).length && !docsMissing(a).length && !emptyFields(a).length) return "waiting";
  return a.status;
}

/** A step's short name, the way a sentence names it: the acronym in its brackets ("EIN"), else its name without them. */
export function shortName(a: Application): Bi {
  const acr = /\(([A-Z]{2,6})\)/.exec(a.name.en)?.[1];
  if (acr) return B(acr, acr);
  return B(a.name.en.replace(/^Application for (Registration as an? )?/i, "").replace(/\s*\([^)]*\)\s*$/, "").trim(),
    a.name.zh.replace(/[（(][^）)]*[）)]\s*$/, "").replace(/申请$/, "").trim());
}
/** "the seller's permit" mid-sentence; a name in Title Case ("Articles of Organization") or an acronym keeps its capitals
 *  (the same rule as Odelia's own lines, src/live.ts). */
const lower = (s: string) => (/^[A-Z][a-z]/.test(s) && s.split(/\s+/).filter(w => /^[A-Z]/.test(w)).length <= 1 ? s.charAt(0).toLowerCase() + s.slice(1) : s);
/** What the step waited on is doing, as the end of "Waits on the X": its clause, and the same said alone. */
const STATE_SAID: Partial<Record<Status, Bi>> = {
  todo: B("not started yet", "尚未开始"), waiting: B("which waits on an earlier step", "它也在等前一步"), draft: B("which Odelia is preparing", "Odelia 正在准备"),
  needs: B("which needs you", "需要您处理"), ready: B("ready for your approval", "待您批准"),
};
/** What the step a license waits on is doing, said under "Waits on the X" in the list. */
const THAT_STEP: Partial<Record<Status, Bi>> = {
  todo: B("That step isn't started yet", "那一步尚未开始"), waiting: B("That step waits too", "那一步也在等待"), draft: B("Odelia is preparing that step", "Odelia 正在准备那一步"),
  needs: B("That step needs you", "那一步需要您处理"), ready: B("That step is ready for your approval", "那一步待您批准"), review: B("That step is with the agency", "那一步在机构审核中"),
};
const STATE_ALONE: Partial<Record<Status, Bi>> = {
  todo: B("Not started yet", "尚未开始"), waiting: B("Waiting on an earlier step", "在等前一步"), draft: B("Odelia is preparing it", "Odelia 正在准备"),
  needs: B("Needs you", "需要您处理"), ready: B("Ready for your approval", "待您批准"),
};

/** "Waits on the Articles of Organization (California LLC), not started yet": what an open step waits on, in one line. */
export function waitLine(a: Application, apps: Application[]): Bi | undefined {
  const ws = waitsOn(a, apps);
  if (!ws.length) return undefined;
  const d = ws[0], st = STATE_SAID[shownStatus(d, apps)];
  const more = ws.length - 1;
  return B(`Waits on the ${lower(d.name.en)}${st ? `, ${st.en}` : ""}${more ? `, and ${more} more step${more === 1 ? "" : "s"}` : ""}`,
    `等${d.name.zh}完成${st ? `（${st.zh}）` : ""}${more ? `，另有 ${more} 步` : ""}`);
}

const CJK = /[㐀-鿿]/;
/** A line Odelia wrote in one language only (her tools take the next step in the chat's language): in Chinese it reads
 *  as English. Then the line is said from the record instead. */
const oneLanguage = (n: Bi | undefined) => !!n && n.en.trim() === n.zh.trim() && !CJK.test(n.zh);

/** The next step for a license as one line, in the reader's language: what it waits on, else Odelia's line, else what the
 *  record says is left (documents, questions, the approval). */
export function nextLine(a: Application, apps: Application[], lang: "en" | "zh"): string {
  const w = waitLine(a, apps);
  if (w && !docsMissing(a).length && !emptyFields(a).length) return w[lang];
  if (a.next && (lang === "en" || !oneLanguage(a.next))) return a.next[lang];
  const docs = docsMissing(a), empty = emptyFields(a).length;
  if (docs.length) return lang === "zh" ? `还差 ${docs.length} 份文件：${docs.map(c => c.label.zh).join("、")}` : `${docs.length === 1 ? "One document" : `${docs.length} documents`} still needed: ${docs.map(c => lower(c.label.en)).join(", ")}`;
  if (empty) return lang === "zh" ? `还有 ${empty} 项待填写` : `${empty} question${empty === 1 ? "" : "s"} left on the form`;
  if (w) return w[lang];
  return STATE_ALONE[a.status]?.[lang] ?? "";
}

/* ------------------------------------------------------------------ the one thing to do next */

export type FocusKind = "approve" | "pay" | "upload" | "answer" | "start" | "go" | "specialist" | "staff";
export type FocusStep = {
  key: string;
  app: Application;
  kind: FocusKind;
  /** The open steps that wait on this one, directly or further down the chain, in plan order. */
  unblocks: Application[];
  /** Days to its due date, when that is within SOON_DAYS (negative: past it). */
  days?: number;
  /** On the chain that sets the opening date: its own, or one it unblocks. */
  opening: boolean;
  approval?: Approval;
  doc?: { id: string; label: Bi };
  /** The document is one employee's own card (their name is the label). */
  person?: boolean;
  empty: number;
};
export type Focus = {
  /** What needs the owner, most urgent first. */
  steps: FocusStep[];
  /** Odelia has these (preparing, or mapping a move), the agency has these, these wait on another step, these are done. */
  odelia: Application[]; agency: Application[]; waiting: Application[]; done: Application[];
  total: number;
};

export const SOON_DAYS = 30;
const dayNum = (iso: string) => Math.round(Date.parse(iso.slice(0, 10) + "T12:00:00Z") / 86_400_000);
const KIND_RANK: Record<FocusKind, number> = { approve: 0, pay: 1, upload: 2, answer: 3, go: 4, start: 5, specialist: 6, staff: 7 };

/** Every step at the root of a chain: follow what each open step waits on down to the first one that can move now. */
function roots(a: Application, apps: Application[], seen = new Set<string>()): Application[] {
  if (seen.has(a.id)) return [];
  seen.add(a.id);
  const ws = waitsOn(a, apps);
  return ws.length ? ws.flatMap(d => roots(d, apps, seen)) : [a];
}

/** What kind of step a root is for the owner, or null when it isn't theirs to move (Odelia's, the agency's). */
function kindOf(a: Application, approvals: Approval[]): Pick<FocusStep, "kind" | "approval" | "doc" | "person"> | null {
  const card = approvals.find(x => x.app === a.id);
  if (card) return { kind: card.kind === "pay" ? "pay" : card.kind === "upload" ? "upload" : "approve", approval: card };
  const docs = docsMissing(a);
  // a staff member's own card (a row with a hire date or a clock, src/staffClock.ts) is theirs to earn, not a document
  // the owner has: the step names the person
  const person = docs.find(c => c.clock || c.hired);
  if (a.yours || person) { const d = person ?? docs[0]; return { kind: "staff", ...(d ? { doc: { id: d.id, label: d.label } } : {}), ...(person ? { person: true } : {}) }; }
  if (a.specialist) return { kind: "specialist" };
  if (docs.length) return { kind: "upload", doc: { id: docs[0].id, label: docs[0].label } };
  if (a.status === "draft") return null;                       // Odelia is preparing it
  if (a.status === "waiting") return null;                     // waiting on the agency, a move, or another step
  if (emptyFields(a).length && a.status !== "todo") return { kind: "answer" };
  if (a.status === "todo") return { kind: "start" };
  if (a.status === "needs" || a.status === "ready") return { kind: "go" };   // all in: Odelia puts it up for approval
  return null;
}

/** The Licenses page's order: one step at a time, the most urgent first.
 *   1. a date: due within 30 days (or past it), soonest first
 *   2. the opening: a step on the chain that sets the opening date, or one such a step waits on
 *   3. a quick yes: an approval or a payment that is ready now
 *   4. what waits on it: the step more steps wait on first
 *   5. the rest by what it takes (a document, answers, a start, a specialist), then the staff's own certificates last
 *  skip: keys the person put off for now, moved to the end in the order they were put off. */
export function focus(ws: Ws, today: string, skip: string[] = []): Focus {
  const apps = ws.apps, t0 = dayNum(today);
  const open = apps.filter(isOpen);
  const unblocks = new Map<string, Application[]>();
  for (const a of open) for (const r of roots(a, apps)) if (r.id !== a.id) unblocks.set(r.id, [...(unblocks.get(r.id) ?? []), a]);
  const dueIn = (a: Application) => {
    const d = ws.deadlines.filter(x => x.app === a.id && (x.kind === "due" || x.kind === "renewal")).map(x => dayNum(x.date) - t0).filter(n => n <= SOON_DAYS).sort((x, y) => x - y)[0];
    return d;
  };
  const steps: FocusStep[] = [];
  const odelia: Application[] = [], waiting: Application[] = [];
  for (const a of open) {
    if (waitsOn(a, apps).length) { waiting.push(a); continue; }
    const k = kindOf(a, ws.approvals);
    if (!k) { (a.status === "waiting" ? waiting : odelia).push(a); continue; }
    const ub = (unblocks.get(a.id) ?? []).filter((x, i, l) => l.indexOf(x) === i);
    const days = dueIn(a);
    steps.push({ key: `${a.id}:${k.kind}`, app: a, ...k, unblocks: ub, ...(days != null ? { days } : {}), opening: !!a.critical || ub.some(x => x.critical), empty: emptyFields(a).length });
  }
  const order = new Map(apps.map((a, i) => [a.id, i]));
  const rank = (s: FocusStep) => [
    s.days != null ? 0 : 1, s.days ?? 0,
    s.opening ? 0 : 1,
    s.kind === "approve" || s.kind === "pay" ? 0 : 1,
    s.kind === "staff" ? 1 : 0,
    -s.unblocks.length,
    KIND_RANK[s.kind],
    order.get(s.app.id) ?? 0,
  ];
  steps.sort((x, y) => {
    const sx = skip.indexOf(x.key), sy = skip.indexOf(y.key);
    if ((sx >= 0) !== (sy >= 0)) return sx >= 0 ? 1 : -1;
    if (sx >= 0) return sx - sy;
    const a = rank(x), b = rank(y);
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
    return 0;
  });
  return {
    steps, odelia, waiting,
    agency: apps.filter(a => a.status === "review" || a.status === "filing"),
    done: apps.filter(a => a.status === "approved" || a.filed?.status === "accepted"),
    total: apps.length,
  };
}

/* ------------------------------------------------------------------ every license, one line each (Dec 9, round 2)
   The founder: "In licenses it should show name of every license, time until deadline, next step for each concise,
   sharp, clear." One list, no card above it and nothing folded away: each license is its name, the time left to its
   date, and the next step in a few words with the reason under it, and a button when the owner can do it from the
   row. The owner's own steps come first in focus()'s order (a date, the opening, a quick yes, what waits on it), so the
   first row is the one to do now; then what waits on an earlier step, what Odelia has, what the agencies have, and what
   is approved, each soonest date first. */

export type LedgerGroup = "you" | "waiting" | "odelia" | "agency" | "done";
export type LedgerRow = {
  key: string;
  app: Application;
  group: LedgerGroup;
  /** Its nearest date (a due date; once approved, the renewal) and the days to it, negative when past. */
  date?: string;
  days?: number;
  /** The owner's step, when the row is theirs to move. */
  step?: FocusStep;
  /** What happens next, in a few words, and why, in fewer. */
  now: Bi;
  why?: Bi;
  /** The button, when the owner can do it from the row. */
  act?: Bi;
};
export const GROUP_SAID: Record<LedgerGroup, Bi> = {
  you: B("Needs you", "需要您处理"), waiting: B("Waiting on an earlier step", "在等前一步"), odelia: B("Odelia is on it", "Odelia 正在办理"),
  agency: B("With the agency", "机构审核中"), done: B("Approved", "已批准"),
};
const GROUP_ORDER: LedgerGroup[] = ["you", "waiting", "odelia", "agency", "done"];
/** The five places a license can be, from done to the owner's own turn: the order of the bar over the Licenses page
 *  (src/LicenseLedger.tsx) and of the counts under it. The words are the status column's own. */
export const LEDGER_KEYS: { g: LedgerGroup; en: string; zh: string }[] = [
  { g: "done", en: "Approved", zh: "已批准" }, { g: "agency", en: "With the agency", zh: "机构审核中" }, { g: "odelia", en: "Odelia is on it", zh: "Odelia 正在办理" },
  { g: "waiting", en: "Waiting", zh: "等待中" }, { g: "you", en: "Needs you", zh: "需要您处理" },
];
/** How many licenses are in each place: a license with two steps of the owner's is still one license. */
export function ledgerCounts(rows: Pick<LedgerRow, "group" | "app">[]): Record<LedgerGroup, number> {
  const seen: Record<LedgerGroup, Set<string>> = { you: new Set(), waiting: new Set(), odelia: new Set(), agency: new Set(), done: new Set() };
  for (const r of rows) seen[r.group].add(r.app.id);
  return { you: seen.you.size, waiting: seen.waiting.size, odelia: seen.odelia.size, agency: seen.agency.size, done: seen.done.size };
}

/** A line's first sentence, without its full stop: a row says one thing. */
const firstOf = (s: string) => sentenceOf(s).replace(/[.。]$/, "").trim();
/** Odelia's own line for a row, its first sentence; a line she wrote in one language only reads, in Chinese, as fb's
 *  Chinese (or as nothing, for a line that only adds a reason). */
const said = (n: Bi | undefined, fb?: Bi): Bi | undefined =>
  n && n.en.trim() ? B(firstOf(n.en), oneLanguage(n) ? (fb?.zh ?? "") : firstOf(n.zh)) : fb;

/** The owner's step as a row: what to do, why, and the button's word. */
export function stepRow(s: FocusStep): { now: Bi; why?: Bi; act: Bi } {
  const n = s.unblocks.length;
  const waits = n ? B(`${n === 1 ? "One step waits" : `${n} steps wait`} on it`, `${n} 步在等它`) : undefined;
  const doc = s.doc?.label;
  switch (s.kind) {
    case "approve": return { now: B("Approve the filing", "批准提交"), why: waits ?? B("Everything is in; Placetta files it", "资料已齐，批准后快哉即提交"), act: B("Review", "查看") };
    case "pay": return { now: s.approval?.fee ? B(`Pay the ${money(s.approval.fee, s.app.currency)} agency fee`, `缴纳 ${money(s.approval.fee, s.app.currency)} 机构费用`) : B("Pay the agency fee", "缴纳机构费用"),
      why: waits ?? B("The last thing before it goes in", "缴费后即可提交"), act: B("Pay", "付款") };
    case "upload": return { now: doc ? B(`Upload the ${lower(doc.en)}`, `上传${doc.zh}`) : s.approval ? B(firstOf(s.approval.title.en), firstOf(s.approval.title.zh)) : B("Upload a document", "上传文件"),
      why: waits ?? B("Odelia reads it and fills the rest", "Odelia 读取后填好其余部分"), act: B("Upload", "上传") };
    case "answer": return { now: B(`Answer ${s.empty} question${s.empty === 1 ? "" : "s"}`, `回答 ${s.empty} 个问题`), why: waits ?? B("Only you can answer these", "只有您能回答"), act: B("Answer", "填写") };
    case "go": return { now: B("Your answers are in", "资料已齐"), why: waits ?? B("Odelia checks, then you approve", "Odelia 核对后交您批准"), act: B("Send to Odelia", "交给 Odelia") };
    // what starting does, not "Not started" again beside a "Not started" status (Dec 9, the overview)
    case "start": return { now: B("Odelia checks the rules and fills it", "Odelia 核实要求并填写"), why: waits ?? B("You start it; she asks only what's missing", "您开始后，她只问缺的部分"), act: B("Start", "开始") };
    case "specialist": return { now: B("A licensed professional files it", "须由持证专业人士办理"), why: waits ?? B("Placetta prepares it", "快哉负责准备"), act: B("See who", "查看") };
    case "staff": return s.person && doc
      ? { now: B(`${doc.en} must get their own card`, `${doc.zh} 须自行取得此证`), why: B("Upload it once they have it", "拿到后上传即可"), act: B("Upload", "上传") }
      // a few words, whatever the license's own long line says ("Your staff earn this themselves with an approved course
      // or exam; Placetta doesn't file it" was a whole paragraph in a cell)
      : { now: B("Each employee gets their own", "由员工自行取得"), why: B("Keep a copy of each on site", "每张都在店内留存一份"), act: doc ? B("Upload", "上传") : B("Open", "查看") };
  }
}

/** Every license as one row, the owner's steps first in focus() order, the rest by group and then soonest date. */
export function ledger(ws: Ws, today: string, skip: string[] = []): LedgerRow[] {
  const f = focus(ws, today, skip), t0 = dayNum(today), apps = ws.apps;
  const order = new Map(apps.map((a, i) => [a.id, i]));
  const dated = (a: Application, kinds: Deadline["kind"][]): Pick<LedgerRow, "date" | "days"> => {
    const d = ws.deadlines.filter(x => x.app === a.id && kinds.includes(x.kind)).map(x => x.date).sort()[0];
    return d ? { date: d, days: dayNum(d) - t0 } : {};
  };
  // a license the agency turned down: its status says "Denied", so its line says what to do about it and who said no,
  // not "Your answers are in" beside "Denied" (Dec 9, the overview)
  const denied = (a: Application): Pick<LedgerRow, "now" | "why"> | undefined => {
    if (a.filed?.status !== "rejected") return undefined;
    const said1 = a.next ? firstOf(a.next.en) : "";
    const by = /denied|rejected|turned down/i.test(said1) && said1.length <= 48 ? B(said1, a.next!.zh.split(/[：:。，]/)[0].trim()) : B("The agency turned it down", "机构驳回了申请");
    return { now: B("Fix and file again, or appeal", "修改后重新提交，或提出上诉"), why: by };
  };
  const rows: LedgerRow[] = f.steps.map(s => ({ key: s.key, app: s.app, group: "you" as const, step: s, ...dated(s.app, ["due", "renewal"]), ...stepRow(s), ...denied(s.app) }));
  const more: LedgerRow[] = [];
  for (const a of f.waiting) {
    const d = waitsOn(a, apps)[0];
    if (d) {
      const st = THAT_STEP[shownStatus(d, apps)];
      more.push({ key: `${a.id}:waiting`, app: a, group: "waiting", ...dated(a, ["due", "renewal"]), now: B(`Waits on the ${lower(shortName(d).en)}`, `等${shortName(d).zh}完成`), ...(st ? { why: st } : {}) });
    } else more.push({ key: `${a.id}:waiting`, app: a, group: "waiting", ...dated(a, ["due", "renewal"]), now: said(a.next, B("Waiting", "等待中"))! });
  }
  // her own line says what she is doing ("Odelia is finishing it"); under it, what comes to the owner after, not the
  // same thing twice (Dec 9: the row read "Odelia is preparing it" over "Odelia is finishing it"). Not the estimate:
  // that is the agency's time, and under her line it read as hers.
  for (const a of f.odelia) more.push({ key: `${a.id}:odelia`, app: a, group: "odelia", ...dated(a, ["due", "renewal"]), now: said(a.next, B("Odelia is preparing it", "Odelia 正在准备"))!, why: B("Then you approve it", "随后交您批准") });
  // filed: its filing date is met and a renewal starts only once it is issued, so neither is its date (Dec 9: the
  // Business Tax Certificate under review read "Dec 7, 2027", next year's renewal). Under the line, when the agency
  // should decide; a typical time only when it is a few words (one read "If you pay during registration, ...").
  for (const a of f.agency) {
    const exp = ws.deadlines.filter(x => x.app === a.id && x.kind === "estimate").map(x => x.date).sort()[0];
    const yr = !!exp && exp.slice(0, 4) !== today.slice(0, 4), est = said(a.est);
    const why = exp ? (dayNum(exp) >= t0 ? B(`Decision expected ${fmtDay(exp, "en", yr)}`, `预计${fmtDay(exp, "zh", yr)}出结果`) : B(`Decision was expected ${fmtDay(exp, "en", yr)}`, `原预计${fmtDay(exp, "zh", yr)}出结果`))
      : est && est.en.length <= 44 ? est : undefined;
    more.push({ key: `${a.id}:agency`, app: a, group: "agency", ...dated(a, ["due"]), now: B("The agency is reviewing it", "机构正在审核"), ...(why ? { why } : {}) });
  }
  // an approved license's date is its renewal, said in its status cell ("Renew by ..."); its line is what comes after
  // the approval in its own words ("Issued. First sales tax return later this year" reads "First sales tax return later
  // this year"), else "Nothing to do now", not "Approved" again beside an "Approved" status (Dec 9, the overview)
  const after = (n?: Bi): Bi | undefined => {
    if (!n?.en.trim()) return undefined;
    const en = n.en.replace(/^(Issued|Approved|Granted|Registered)\.\s*/i, ""), zh = n.zh.replace(/^(已签发|已批准|已核发|已登记)[，。,；]\s*/, "");
    if (en === n.en || !en.trim()) return undefined;
    return B(firstOf(en), oneLanguage(n) ? "" : (zh.split("。")[0] ?? zh).trim());
  };
  for (const a of f.done) {
    const r = dated(a, ["renewal"]), line = after(a.next);
    more.push({ key: `${a.id}:done`, app: a, group: "done", ...r, now: line ? B(line.en, line.zh || "目前无需操作") : B("Nothing to do now", "目前无需操作") });
  }
  const g = (r: LedgerRow) => GROUP_ORDER.indexOf(r.group);
  more.sort((x, y) => g(x) - g(y) || (x.days ?? Infinity) - (y.days ?? Infinity) || (order.get(x.app.id) ?? 0) - (order.get(y.app.id) ?? 0));
  return [...rows, ...more];
}

/** The step's button and its one line of why, in the owner's words. short: a list row's line, which names no steps. */
export function stepSay(s: FocusStep, short = false): { act: Bi; why: Bi } {
  const n = s.unblocks.length;
  const names = s.unblocks.slice(0, 3).map(shortName), rest = n - names.length;
  const listEn = names.map(x => (/^[A-Z]{2,6}$/.test(x.en) ? `the ${x.en}` : `the ${lower(x.en)}`)), listZh = names.map(x => x.zh);
  const joinEn = (l: string[]) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
  const waits = !n ? undefined : short ? B(`${n === 1 ? "One step waits" : `${n} steps wait`} on it.`, `${n} 步在等它。`)
    : B(`${n === 1 ? "One step waits" : `${n} steps wait`} on it: ${joinEn(rest ? [...listEn, `${rest} more`] : listEn)}.`, `${n} 步在等它：${listZh.join("、")}${rest ? `等 ${n} 项` : ""}。`);
  const due = s.days == null ? undefined : s.days < 0 ? B(`It was due ${-s.days} day${s.days === -1 ? "" : "s"} ago.`, `已逾期 ${-s.days} 天。`)
    : s.days === 0 ? B("It is due today.", "今天到期。") : B(`It is due in ${s.days} day${s.days === 1 ? "" : "s"}.`, `${s.days} 天后到期。`);
  const lead = (x: Bi) => [due, waits ?? x].filter(Boolean) as Bi[];
  const join = (l: Bi[]) => B(l.map(x => x.en).join(" "), l.map(x => x.zh).join(""));
  switch (s.kind) {
    case "approve": return { act: B("Review and approve", "查看并批准"), why: join(lead(B("Everything is in. Placetta files it once you approve.", "资料已齐，您批准后快哉即提交。"))) };
    case "pay": return { act: B("Pay the agency", "去付款"), why: join(lead(B("The agency's fee is the last thing before it goes in.", "缴纳机构费用后即可提交。"))) };
    case "upload": return { act: B("Upload it", "上传"), why: join(lead(short ? B(`Placetta needs your ${lower(s.doc?.label.en ?? "document")}.`, `需要您的${s.doc?.label.zh ?? "文件"}。`)
      : B(`Placetta needs your ${lower(s.doc?.label.en ?? "document")}. Odelia reads it and fills the rest.`, `需要您的${s.doc?.label.zh ?? "文件"}。Odelia 读取后会填好其余部分。`))) };
    case "answer": return { act: B("Answer them", "去填写"), why: join(lead(B(`${s.empty} question${s.empty === 1 ? "" : "s"} only you can answer.`, `还有 ${s.empty} 个问题需要您回答。`))) };
    // the button names who it goes to, and the line what she does: checks the answers and puts it up for approval; nothing
    // is filed
    case "go": return { act: B("Send to Odelia", "交给 Odelia"), why: join(lead(short ? B("Your answers are in.", "资料已齐。") : B("Your answers are in. Odelia checks them and puts it up for your approval.", "您的资料已齐，Odelia 核对后交您批准。"))) };
    case "start": return { act: B("Start it", "开始办理"), why: join(lead(short ? B("Not started yet.", "尚未开始。") : B("Odelia fills it from what she already knows and asks only what's missing.", "Odelia 会用已有资料填好，只问缺少的部分。"))) };
    case "specialist": return { act: B("See who can file it", "查看谁能办理"), why: join(lead(B(s.app.specialist ? s.app.specialist.en : "A licensed professional files this one; Placetta prepares it.", s.app.specialist ? s.app.specialist.zh : "此项须由持证专业人士办理，快哉负责准备。"))) };
    case "staff": return s.person && s.doc
      ? { act: B("Upload it", "上传"), why: join(lead(B(`${s.doc.label.en} earns this card; upload it once they have it. Odelia reminds them.`, `${s.doc.label.zh} 须自行取得此证，拿到后上传即可。Odelia 会提醒对方。`))) }
      : { act: s.doc ? B("Upload it", "上传") : B("See what's needed", "查看要求"), why: join(lead(B(s.app.next?.en ?? "Your staff earn this themselves; keep it on site.", s.app.next && !oneLanguage(s.app.next) ? s.app.next.zh : "由员工自行取得，请留存于店内备查。"))) };
  }
}
