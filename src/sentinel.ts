import { B, type Bi } from "./bi";
import { filingBlockers } from "./core";
import { answersHash, answersOf } from "./forms/answers";
import { overdue, stageOf, type FilingStage } from "./jobs";
import type { Application, Approval, Workspace } from "./model";
import { publishedDays } from "./plan";
import { cycleOf } from "./renewal";
import { preflight } from "./smart";
import { fmtDay } from "./time";

/* ------------------------------------------------------------------ *
 * Sentinel: a second pair of eyes on everything Odelia does for a business, at every stage of every item.
 *   before   an application not yet filed: its answers against the form, the agency's rules and the business's own
 *            records (preflight), what it says it has against what it has (marked ready with a line or a document
 *            missing), and the same business named the same way on every filing (one EIN everywhere)
 *   filled   the agency's form Odelia filled: read back against its answers, and still matching them
 *   pending  with Placetta's team or the agency: what the agency asked for or sent back, a wait past the agency's
 *            own published time, a filing the agency has with no confirmation on file
 *   done     issued: the approved copy on file, the renewal on the calendar, not expired
 *   store    an open store's permits: expired, or expiring with no renewal on the calendar
 * Pure: no network, no clock but the `today` it is given, so the app, Odelia's runs, the server's sweep and the
 * tests all see the same findings. Each finding has a stable id, so a sweep can tell new from known and cleared.
 * An error that holds stops a filing from going to the agency until it is fixed; nothing else here blocks.
 * ------------------------------------------------------------------ */

export type SentinelStage = "before" | "filled" | "pending" | "done" | "store";
export type Finding = {
  /** stable across runs: the item, what was found and the line it was found on */
  id: string;
  item: { kind: "app" | "store"; id: string };
  stage: SentinelStage;
  severity: "error" | "warn";
  /** a stable name for what was found, for counting and learning */
  kind: string;
  /** the item, as the person knows it */
  title: Bi;
  note: Bi;
  field?: string;
  /** what Odelia does about it when asked */
  fix?: Bi;
  /** an error that keeps this application from going to the agency until it's fixed */
  holds: boolean;
};

const DAY = 864e5;
const days = (from: string, to: string) => Math.round((Date.parse(to.slice(0, 10) + "T00:00:00Z") - Date.parse(from.slice(0, 10) + "T00:00:00Z")) / DAY);
const UNFILED: FilingStage[] = ["none", "approval"];
/** The card preflight reads, for an application that has none up yet (src/qa/grade.ts does the same). */
const cardFor = (w: Workspace, a: Application): Approval =>
  w.approvals.find(x => x.kind === "file" && x.app === a.id) ?? { id: "sentinel", kind: "file", app: a.id, title: a.name, does: [], action: a.name };

const EIN_LINE = /\b(f?ein)\b|employer identification|federal (tax|employer) id/i;
const einDigits = (v: string) => { const d = v.replace(/\D/g, ""); return d.length === 9 ? d : null; };

/** The EIN the business goes by: the one on its facts, else the one most of its applications give. */
function businessEin(w: Workspace): string | null {
  const fact = w.facts.find(f => EIN_LINE.test(f.label.en));
  const own = fact ? einDigits(fact.value.en) : null;
  if (own) return own;
  const n = new Map<string, number>();
  for (const a of w.apps) for (const f of a.fields) if (EIN_LINE.test(f.label.en)) { const d = einDigits(f.value); if (d) n.set(d, (n.get(d) ?? 0) + 1); }
  const top = [...n.entries()].sort((x, y) => y[1] - x[1]);
  // a tie is no majority: say nothing rather than call the right one wrong
  return top.length && (top.length === 1 || top[0][1] > top[1][1]) ? top[0][0] : null;
}
/** "1 day", "12 days" */
const nDays = (n: number) => (n === 1 ? "1 day" : `${n} days`);
const einShown = (d: string) => `${d.slice(0, 2)}-${d.slice(2)}`;

/** Everything Sentinel finds on one application. */
function appFindings(w: Workspace, a: Application, today: string, ein: string | null): Finding[] {
  if (a.abstain || a.yours) return [];
  const out: Finding[] = [];
  const title = a.name;
  const add = (f: Omit<Finding, "id" | "item" | "title">) => out.push({ id: `${a.id}:${f.kind}${f.field ? ":" + f.field : ""}`, item: { kind: "app", id: a.id }, title, ...f });
  const stage = stageOf(w, a);

  if (UNFILED.includes(stage)) {
    // every line against the form, the agency's rules and the business's records
    const pf = preflight(w, cardFor(w, a), today);
    for (const c of [...pf.errors, ...pf.warnings]) {
      const k = c.kind ?? "line";
      add({ stage: "before", severity: c.level, kind: `line.${k}`, field: c.field, note: B(`${c.label.en}: ${c.note.en}`, `${c.label.zh}：${c.note.zh}`),
        fix: B(`Fix "${c.label.en}" on ${a.name.en}`, `更正${a.name.zh}的“${c.label.zh}”`), holds: c.level === "error" });
    }
    // what it says against what it has: "ready" means nothing is missing
    if (a.status === "ready") {
      const left = filingBlockers(a), gone = [...left.empty, ...left.missing];
      if (gone.length) add({ stage: "before", severity: "error", kind: "ready.missing",
        note: B(`Marked ready, but ${gone.length === 1 ? "this is" : "these are"} still missing: ${gone.map(x => x.en).join(", ")}.`, `已标为就绪，但仍缺少：${gone.map(x => x.zh).join("、")}。`),
        fix: B(`Find what ${a.name.en} still needs: ${gone.map(x => x.en).join(", ")}`, `找齐${a.name.zh}还缺的：${gone.map(x => x.zh).join("、")}`), holds: true });
    }
    // the same business on every filing: one EIN
    if (ein) for (const f of a.fields) {
      if (!EIN_LINE.test(f.label.en)) continue;
      const d = einDigits(f.value);
      if (d && d !== ein) add({ stage: "before", severity: "error", kind: "same.ein", field: f.id,
        note: B(`${f.label.en} says ${einShown(d)}, but the business's EIN is ${einShown(ein)}. An agency matches it to the IRS record digit for digit.`, `${f.label.zh}填的是 ${einShown(d)}，而企业的 EIN 是 ${einShown(ein)}。机构会与国税局记录逐位核对。`),
        fix: B(`Correct the EIN on ${a.name.en} to ${einShown(ein)}`, `把${a.name.zh}上的 EIN 改为 ${einShown(ein)}`), holds: true });
    }
    // Odelia's estimates wait for the person
    const est = a.fields.filter(f => f.confirm).length;
    if (est) add({ stage: "before", severity: "warn", kind: "estimates",
      note: B(est === 1 ? "One answer is Odelia's estimate and waits for you to confirm it." : `${est} answers are Odelia's estimates and wait for you to confirm them.`, `有 ${est} 项是 Odelia 的估填，等您确认。`), holds: false });
    // the form Odelia filled
    // (./forms/versions.ts reads the same, but bundles the forms themselves; the server's sweep runs this without them)
    const v = a.versions?.at(-1), now = answersHash(a);
    if (v && v.hash === now && !v.read.ok) for (const p of v.read.problems) add({ stage: "filled", severity: "error", kind: `read.${p.kind}`, field: p.id,
      note: B(`On the filled form, ${p.label.en}: ${p.note.en}`, `已填写的表格上，${p.label.zh}：${p.note.zh}`),
      fix: B(`Fill ${a.name.en}'s form again and fix "${p.label.en}"`, `重新填写${a.name.zh}的表格并更正“${p.label.zh}”`), holds: true });
    else if (v && v.hash !== now && Object.keys(answersOf(a)).length) add({ stage: "filled", severity: "warn", kind: "read.stale",
      note: B("The answers changed after the form was filled, so the filled copy is out of date.", "表格填好之后答案又改了，已填的副本已过时。"),
      fix: B(`Fill ${a.name.en}'s form again with the current answers`, `用最新答案重新填写${a.name.zh}的表格`), holds: false });
    return out;
  }

  const agency = a.agency.en, agencyZh = a.agency.zh;
  if (stage === "needs" || stage === "returned") {
    const said = a.filed?.note?.trim();
    add({ stage: "pending", severity: "error", kind: stage === "needs" ? "agency.asks" : "agency.returned",
      note: stage === "needs"
        ? B(`${agency} needs something before it can go on${said ? `: ${said}` : "."}`, `${agencyZh}需要补充材料才能继续${said ? `：${said}` : "。"}`)
        : B(`${agency} sent it back${said ? `: ${said}` : "."}`, `${agencyZh}已退回${said ? `：${said}` : "。"}`),
      fix: stage === "needs" ? B(`Answer what ${agency} asked for on ${a.name.en}`, `回复${agencyZh}就${a.name.zh}提出的要求`)
        : B(`Fix what ${agency} sent ${a.name.en} back for and get it ready to send again`, `按${agencyZh}退回的原因修改${a.name.zh}，准备重新提交`), holds: false });
  }
  if (stage === "submitted") {
    const sent = a.filed?.submitted;
    const late = overdue(sent, publishedDays(a.est), today);
    if (late) add({ stage: "pending", severity: "warn", kind: "agency.late",
      note: B(`With ${agency} for ${nDays(late.waited)}; it publishes about ${nDays(late.usual)}.`, `已在${agencyZh}处理 ${late.waited} 天，其公布的办理时间约 ${late.usual} 天。`),
      fix: B(`Ask ${agency} where ${a.name.en} stands`, `向${agencyZh}询问${a.name.zh}的进度`), holds: false });
    if (!(a.filed?.confirmation || a.filed?.receipt || a.receipt) && sent && days(sent, today) >= 3) add({ stage: "pending", severity: "warn", kind: "proof.sent",
      note: B(`Sent ${nDays(days(sent, today))} ago with no confirmation number or receipt on file.`, `已提交 ${days(sent, today)} 天，但没有存档的确认号或回执。`),
      fix: B(`Get ${agency}'s confirmation for ${a.name.en} and save it`, `取得${agencyZh}对${a.name.zh}的确认并存档`), holds: false });
  }
  if (stage === "issued") {
    const copy = a.receipt || a.filed?.receipt || w.docs.some(d => d.app === a.id);
    if (!copy) add({ stage: "done", severity: "warn", kind: "proof.issued",
      note: B("Approved, but no copy of the approval is in Documents.", "已获批，但“文件”里没有批准文件的副本。"),
      fix: B(`Get the approved copy of ${a.name.en} and save it to Documents`, `取得${a.name.zh}的批准副本并存入“文件”`), holds: false });
    const renewal = w.deadlines.filter(d => d.kind === "renewal" && d.app === a.id).sort((x, y) => x.date.localeCompare(y.date)).at(-1);
    if (renewal && renewal.date < today) add({ stage: "done", severity: "error", kind: "expired",
      note: B(`Its renewal date, ${fmtDay(renewal.date, "en", true)}, has passed.`, `续期日期${fmtDay(renewal.date, "zh", true)}已过。`),
      fix: B(`Renew ${a.name.en}`, `为${a.name.zh}办理续期`), holds: false });
    else if (!renewal && cycleOf(a.renews)) add({ stage: "done", severity: "warn", kind: "renewal.missing",
      note: B("It renews, but no renewal date is on the calendar.", "需要续期，但日历上没有续期日期。"),
      fix: B(`Put ${a.name.en}'s renewal date on the calendar`, `把${a.name.zh}的续期日期加到日历`), holds: false });
  }
  return out;
}

/** An open store's permits: expired, or within 30 days with no renewal on the calendar. */
function storeFindings(w: Workspace, today: string): Finding[] {
  const out: Finding[] = [];
  for (const s of w.stores ?? []) {
    if (s.stage !== "open") continue;
    for (const p of s.permits ?? []) {
      if (!/^\d{4}-\d{2}-\d{2}/.test(p.expires ?? "")) continue;
      const left = days(today, p.expires);
      const named = (d: { title: Bi }) => d.title.en.toLowerCase().includes(p.name.en.toLowerCase());
      const onCal = w.deadlines.some(d => d.kind === "renewal" && d.date >= today && named(d));
      const base = { item: { kind: "store" as const, id: s.id }, stage: "store" as const, title: B(`${s.name.en}: ${p.name.en}`, `${s.name.zh}：${p.name.zh}`), holds: false, fix: B(`Renew ${p.name.en} for ${s.name.en}`, `为${s.name.zh}续期${p.name.zh}`) };
      if (left < 0) out.push({ ...base, id: `${s.id}:expired:${p.name.en}`, severity: "error", kind: "store.expired", note: B(`Expired on ${fmtDay(p.expires, "en", true)}.`, `已于${fmtDay(p.expires, "zh", true)}过期。`) });
      else if (left <= 30 && !onCal) out.push({ ...base, id: `${s.id}:expiring:${p.name.en}`, severity: "warn", kind: "store.expiring", note: B(`Expires on ${fmtDay(p.expires, "en", true)}, in ${nDays(left)}, with no renewal on the calendar.`, `将于${fmtDay(p.expires, "zh", true)}过期（还有 ${left} 天），日历上没有续期安排。`) });
    }
  }
  return out;
}

/** Everything Sentinel finds in a workspace, errors first, then by stage. */
export function review(w: Workspace, today: string): Finding[] {
  const ein = businessEin(w);
  const all = [...w.apps.flatMap(a => appFindings(w, a, today, ein)), ...storeFindings(w, today)];
  const seen = new Set<string>();
  const order: SentinelStage[] = ["pending", "before", "filled", "done", "store"];
  return all.filter(f => !seen.has(f.id) && !!seen.add(f.id))
    .sort((x, y) => (x.severity === y.severity ? 0 : x.severity === "error" ? -1 : 1) || order.indexOf(x.stage) - order.indexOf(y.stage));
}

/** What Sentinel finds on one application. */
export function reviewApp(w: Workspace, appId: string, today: string): Finding[] {
  const a = w.apps.find(x => x.id === appId);
  return a ? appFindings(w, a, today, businessEin(w)).sort((x, y) => (x.severity === y.severity ? 0 : x.severity === "error" ? -1 : 1)) : [];
}
/** The errors that keep this application from going to the agency. */
export const holdsFor = (w: Workspace, appId: string, today: string) => reviewApp(w, appId, today).filter(f => f.holds);

/** "3 to fix, 2 to look at": the count a person reads. */
export function tallyOf(fs: Finding[]): { errors: number; warnings: number } {
  return { errors: fs.filter(f => f.severity === "error").length, warnings: fs.filter(f => f.severity === "warn").length };
}

/** Sentinel's findings for Odelia's instructions: the errors first, at most `max` lines, each with the item and what to
 *  do. Empty when there's nothing. Odelia works through these before she calls a job done. */
export function sentinelBrief(w: Workspace, today: string, max = 12): string {
  const fs = review(w, today);
  if (!fs.length) return "";
  const line = (f: Finding) => `- [${f.severity}${f.holds ? ", holds filing" : ""}] ${f.title.en}${f.item.kind === "app" ? ` (application_id ${f.item.id})` : ""}: ${f.note.en}${f.fix ? ` Next: ${f.fix.en}.` : ""}`;
  const more = fs.length - max;
  return fs.slice(0, max).map(line).join("\n") + (more > 0 ? `\n- and ${more} more` : "");
}

/** A finding as a line in the person's language. */
export const findingLine = (f: Finding, lang: "en" | "zh"): string => `${f.title[lang] || f.title.en}: ${f.note[lang] || f.note.en}`;

/* ------------------------------------------------------------------ the server's sweep (supabase/functions/monitor) */

/** What the server keeps of a finding (public.sentinel_findings), one row per workspace and finding. */
export type FindingRow = { workspace_id: string; finding_id: string; item_kind: "app" | "store"; item_id: string; stage: SentinelStage; severity: "error" | "warn"; kind: string; title: Bi; note: Bi; fix: Bi | null; holds: boolean; last_seen: string };
/** An Update in the business's feed (public.updates). */
export type SentinelUpdate = { workspace_id: string; kind: "agent"; title: Bi; body: Bi; app_id: string | null; dedupe: string };
/** At most this many new errors reach a business's feed from one sweep; the rest are on each application. */
export const NOTIFY_MAX = 3;

/** One sweep of one workspace: the rows to write, the open rows that cleared, and the Updates for errors that are new
 *  since the last sweep (an error the business already heard about isn't told again; one that cleared and came back is). */
export function sweepPlan(wsId: string, found: Finding[], open: { finding_id: string }[], at: string): { rows: FindingRow[]; cleared: string[]; notify: SentinelUpdate[] } {
  const known = new Set(open.map(o => o.finding_id)), now = new Set(found.map(f => f.id));
  const rows = found.map(f => ({ workspace_id: wsId, finding_id: f.id, item_kind: f.item.kind, item_id: f.item.id, stage: f.stage, severity: f.severity, kind: f.kind, title: f.title, note: f.note, fix: f.fix ?? null, holds: f.holds, last_seen: at }));
  const cleared = open.map(o => o.finding_id).filter(id => !now.has(id));
  const notify = found.filter(f => f.severity === "error" && !known.has(f.id)).slice(0, NOTIFY_MAX).map(f => ({
    workspace_id: wsId, kind: "agent" as const,
    title: B(`Sentinel found a problem: ${f.title.en}`, `Sentinel 发现问题：${f.title.zh}`),
    body: B(`${f.note.en}${f.fix ? ` Odelia can ${f.fix.en.charAt(0).toLowerCase()}${f.fix.en.slice(1)}.` : ""}`, `${f.note.zh}${f.fix ? `Odelia 可以${f.fix.zh}。` : ""}`),
    app_id: f.item.kind === "app" ? f.item.id : null,
    dedupe: `sentinel:${f.id}:${at.slice(0, 10)}`,
  }));
  return { rows, cleared, notify };
}
