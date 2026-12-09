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
