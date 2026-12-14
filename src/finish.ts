import { fmtDay } from "./time";
import { B, type Bi } from "./bi";
import { audit } from "./core";
import { continuePrompt, jobApps, nextAction, proofMet, reconcile, STOPPED_HERE, type DoneFiling, type DoneReport, type Filed, type Job } from "./jobs";
import type { Application, Deadline, Store, Workspace } from "./model";
import { sameName } from "./permitName";
import { appealFor, appealSay, deadlineFor, TIERS } from "./appeals";
import { datesFor } from "./appeals/flow";

/* ------------------------------------------------------------------ *
 * Finishing: a job runs until the work is done in the real world, not
 * until it's drafted.
 *   stampFilings     the filings table (what Placetta's team, its sending
 *                    and the agencies did) onto each application, so the
 *                    proof loop reads a confirmation number, a receipt or
 *                    the agency's approval from the record itself
 *   scheduleRenewals once the agency approves, the next renewal goes on
 *                    Deadlines (from the approval day and the agency's
 *                    published cycle), so the monitor starts it in time
 *   carryPermitDates the store's own permit record takes the date that
 *                    approval put on Deadlines, so a permit renewed last
 *                    week no longer reads as expiring on Stores
 *   finishWork       the proof loop (src/jobs.ts reconcile) plus the two
 *                    above, and a report on each job the moment it's done:
 *                    what was filed, where, and the proof
 *   resumable        jobs Odelia stopped partway, which she picks back up
 *                    on her own (the monitor starts them each morning)
 * Pure functions: the app, the server's runs, the monitor and the tests
 * all call them.
 * ------------------------------------------------------------------ */

/** A filing as the filings table has it (newest first by approval). */
export type FilingRow = {
  app_id: string; status: string; confirmation_number?: string | null; receipt_path?: string | null; submitted_at?: string | null; decided_at?: string | null;
  channel?: string | null; note?: string | null; payment_url?: string | null; customer_paid_at?: string | null;
};

/** The same record, field by field: a saved workspace comes back from the database (jsonb) with its keys in another
 *  order, and that's no change. */
const FILED_KEYS: (keyof Filed)[] = ["status", "confirmation", "receipt", "submitted", "decided", "channel", "note", "pay"];
const sameFiled = (a: Filed | undefined, b: Filed) => !!a && FILED_KEYS.every(k => (a[k] ?? null) === (b[k] ?? null)) && Object.keys(a).every(k => FILED_KEYS.includes(k as keyof Filed));
const day = (v: string | null | undefined) => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : undefined);

/** Each application's latest filing (a canceled one doesn't count), as the record the proof loop reads. Returns the
 *  same workspace when nothing changed, so it's safe to run whenever the filings are read. */
export function stampFilings<W extends Workspace>(w: W, rows: FilingRow[]): W {
  const latest = new Map<string, FilingRow>();
  for (const r of rows) if (r && r.status !== "canceled" && !latest.has(r.app_id)) latest.set(r.app_id, r);
  let changed = false;
  const apps = w.apps.map(a => {
    const r = latest.get(a.id);
    if (!r) { if (!a.filed) return a; changed = true; const { filed: _f, ...rest } = a; void _f; return rest as Application; }
    const filed: Filed = {
      status: r.status,
      ...(r.confirmation_number ? { confirmation: String(r.confirmation_number).slice(0, 80) } : {}),
      ...(r.receipt_path ? { receipt: String(r.receipt_path).slice(0, 300) } : {}),
      ...(day(r.submitted_at) ? { submitted: day(r.submitted_at) } : {}),
      ...(day(r.decided_at) ? { decided: day(r.decided_at) } : {}),
      ...(r.channel ? { channel: r.channel } : {}),
      ...(r.note ? { note: String(r.note).slice(0, 300) } : {}),
      ...(r.status === "needs_info" && r.payment_url && !r.customer_paid_at ? { pay: true } : {}),
    };
    if (sameFiled(a.filed, filed)) return a;
    changed = true;
    return { ...a, filed };
  });
  return changed ? { ...w, apps } : w;
}

/* ------------------------------------------------------------------ renewals */

export { renewalCycle, nextRenewal, PROJECTED_RENEWAL, type Cycle } from "./renewal";
import { cycleOf, nextRenewal, renewalInHand, reportOf, NEVER_RENEWS, PROJECTED_RENEWAL } from "./renewal";

const lower = (s: string) => (/^[A-Z][a-z]/.test(s) && !/^[A-Z][a-z]+ [A-Z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/** The renewal on Deadlines for an application approved by the agency, when the agency publishes a cycle and the
 *  approval day is on record: one per approval, never in the past, never twice. The monitor starts the renewal 60 days
 *  out (supabase/functions/monitor renewalJobs). */
/** The agency's own words for "this one never renews" (src/renewal.ts NEVER_RENEWS). */
const NO_EXPIRY = NEVER_RENEWS;
export function scheduleRenewals<W extends Workspace>(w: W, today: string): W {
  let n: W = w;
  // a renewal the agency approved ends the old licence's date: it stayed on Deadlines, overdue, beside the new one
  const done = w.deadlines.filter(d => d.kind === "renewal" && renewalInHand(w.apps, d.app, d.date) === "approved");
  if (done.length) n = { ...n, deadlines: n.deadlines.filter(d => !done.includes(d)) };
  const renewed = new Set(w.apps.filter(a => a.renewalOf && a.filed?.status === "accepted").map(a => a.renewalOf));
  for (const a of w.apps) {
    const decided = a.filed?.status === "accepted" ? a.filed.decided : undefined;
    if (!decided || renewed.has(a.id)) continue;   // renewed since: the renewal's own approval carries the next date
    const c = cycleOf(a.renews);
    if (!c) {
      // The agency says it renews, but the date hangs on something only the licence shows (the month the business
      // started, a term the owner chose, "valid up to 10 years"). No date is made up: she asks for the one printed on
      // it, once, so an approved licence never ends with nothing watching its expiry (found 2026-12-03: 5 of 69).
      const says = (a.renews?.en ?? "").trim(), id = `renew-date-${a.id}`;
      if (!says || NO_EXPIRY.test(says) || n.nudges.some(x => x.id === id) || n.deadlines.some(d => d.kind === "renewal" && d.app === a.id && d.date > decided)) continue;
      const zh = (a.renews?.zh || says).trim();
      // a company's recurring report ("Annual Report: Every year, by the corporation's due date") is printed on no licence:
      // its date follows the company's own dates, so she asks for the report's due date (until 2026-12-09 she said it
      // was on the licence)
      const rep = reportOf(says), repZh = reportOf(zh);
      if (rep) {
        n = { ...n, nudges: [...n.nudges, { id, tone: "info" as const,
          text: B(`Your ${lower(a.name.en)} is approved. Its ${rep.name} comes due again, on a date set by the company's own dates (${a.agency.en}: "${rep.rule.replace(/[.。]+$/, "")}").`, `${a.name.zh}已获批。其${repZh?.name ?? rep.name}需定期提交，日期取决于公司自身的日期（${a.agency.zh}：“${(repZh?.rule ?? zh).replace(/[.。]+$/, "")}”）。`),
          ask: B("Tell Odelia when it's due", "告诉 Odelia 截止日期"),
          prompt: B(`The ${lower(a.name.en)} was approved on ${decided}. Put its ${rep.name} on Deadlines. It is next due on: `, `${a.name.zh}已于 ${decided} 获批。请把其${repZh?.name ?? rep.name}加入截止日期。下次截止日期是：`) }] };
        continue;
      }
      n = { ...n, nudges: [...n.nudges, { id, tone: "info" as const,
        text: B(`Your ${lower(a.name.en)} is approved. It renews, and the date is on the licence itself (${a.agency.en}: "${says.replace(/[.。]+$/, "")}").`, `${a.name.zh}已获批。它需要续期，具体日期印在执照上（${a.agency.zh}：“${zh.replace(/[.。]+$/, "")}”）。`),
        ask: B("Tell Odelia the expiry date", "告诉 Odelia 到期日"),
        prompt: B(`The ${lower(a.name.en)} was approved on ${decided}. Put its renewal on Deadlines. The expiry date printed on it is: `, `${a.name.zh}已于 ${decided} 获批。请把续期加入截止日期。执照上印的到期日是：`) }] };
      continue;
    }
    const date = nextRenewal(decided, c);
    // a renewal the instant plan projected from the target opening gives way to the one counted from the approval
    const projected = (d: Deadline) => d.id.startsWith(PROJECTED_RENEWAL) && d.app === a.id;
    if (date < today || n.deadlines.some(d => d.kind === "renewal" && d.app === a.id && d.date > decided && !projected(d))) continue;
    const ag = a.agency;
    // a company's recurring report is filed, not renewed: it is named as itself ("File the Annual Report")
    const rep = reportOf(a.renews?.en), repZh = reportOf(a.renews?.zh), repName = repZh?.name ?? rep?.name;
    const dl: Deadline = rep ? {
      id: `renew-${a.id}-${date}`, date, kind: "renewal", app: a.id, agency: ag,
      title: B(`File the ${rep.name} (${a.name.en})`, `提交${repName}（${a.name.zh}）`),
      ask: B(`Prepare the ${rep.name}`, `准备${repName}`),
      prompt: B(`Prepare the ${rep.name} for the ${lower(a.name.en)}, due ${date}. Find ${ag.en}'s ${rep.name} form or online filing, prepare it, fill it from the workspace and put it up for my approval.`, `准备${a.name.zh}的${repName}，${date} 到期。找到${ag.zh}的${repName}表格或网上提交入口，准备好并根据工作区资料填写，然后提交给我批准。`),
    } : {
      id: `renew-${a.id}-${date}`, date, kind: "renewal", app: a.id, agency: ag,
      title: B(`Renew the ${lower(a.name.en)}`, `续办${a.name.zh}`),
      ask: B("Start the renewal", "开始续办"),
      prompt: B(`Start the renewal of the ${lower(a.name.en)}, due ${date}. Find ${ag.en}'s renewal form or online renewal, prepare it, fill it from the workspace and put it up for my approval.`, `开始续办${a.name.zh}，${date} 到期。找到${ag.zh}的续办表格或网上续办入口，准备好并根据工作区资料填写，然后提交给我批准。`),
    };
    const withDl: W = { ...n, deadlines: [...n.deadlines.filter(d => !projected(d)), dl] };
    n = { ...withDl, audit: audit("agent", B("Put the next renewal on Deadlines", "已把下次续办加入截止日期"), a.name,
      B(`${date}: counted from ${ag.en}'s approval on ${decided} and its published cycle ("${a.renews!.en}")`, `${date}：按${ag.zh}于 ${decided} 的批准日期及其公布的周期（“${a.renews!.zh || a.renews!.en}”）推算`))(withDl).audit };
  }
  return n;
}

/** How long before an expiry a renewal's approval counts as that expiry's (src/renewal.ts renewalInHand: 180 days). */
const THIS_ROUND = 180 * 864e5;
/** A licence's own name, without the ": renewal" a renewal round added. */
const licenceName = (n: Bi) => n.en.replace(/(: renewal)+$/i, "").trim();
const estimated = (n: Bi): Bi => B(n.en.replace(/\s*\(estimated\)\s*$/i, ""), n.zh.replace(/\s*[（(]估算[）)]\s*$/, ""));

/** The store's own permit record (Store.permits) after the agency approves: it takes the next date the approval put on
 *  Deadlines (scheduleRenewals counts it from the approval day and the agency's published cycle; a date the owner gave
 *  from the licence itself is the same Deadline), so Stores, the standing line, the morning's renewal reminders and
 *  the store check stop reading last year's expiry once the renewal is in. Until 2026-12-14 the record kept it, and the
 *  owner had to notice a renewed permit showing as expiring and correct it.
 *  Which permit: the store that holds the application (or the licence it renews), or the business's only store; the
 *  permit whose library form is the application's, else the one permit whose name is the licence's. Two that could be
 *  it, or none, and nothing moves. Whose date: an estimate (Mark opened) gives way to any approval's; a date on file
 *  only to the renewal of that expiry, so a first approval's counted date never overwrites one read off a certificate.
 *  A date only moves later, never earlier, and a projected one (the instant plan's) doesn't count. Pure; the same
 *  workspace when nothing changed. */
export function carryPermitDates<W extends Workspace>(w: W): W {
  const stores = w.stores ?? [];
  if (!stores.some(s => s.permits?.length)) return w;
  let n: W = w;
  for (const a of w.apps) {
    const decided = a.filed?.status === "accepted" ? a.filed.decided : undefined;
    if (!decided) continue;
    const next = w.deadlines.filter(d => d.kind === "renewal" && d.app === a.id && d.date > decided && !d.id.startsWith(PROJECTED_RENEWAL)).map(d => d.date).sort()[0];
    if (!next) continue;
    const before = a.renewalOf ? w.apps.find(x => x.id === a.renewalOf) : undefined;
    const ids = new Set([a.id, a.renewalOf].filter((x): x is string => !!x));
    const holding = (n.stores ?? []).filter(s => (s.apps ?? []).some(x => ids.has(x)));
    const where = holding.length ? holding : (n.stores ?? []).length === 1 ? (n.stores ?? []) : [];
    const official = a.official ?? before?.official, names = [licenceName(a.name), before && licenceName(before.name)].filter((x): x is string => !!x);
    for (const st of where) {
      const ps = st.permits ?? [];
      const byForm = official ? ps.map((p, i) => (p.official === official ? i : -1)).filter(i => i >= 0) : [];
      const byName = ps.map((p, i) => (!p.official || p.official === official) && names.some(x => sameName(estimated(p.name).en, x)) ? i : -1).filter(i => i >= 0);
      const hit = byForm.length ? byForm : byName;
      if (hit.length !== 1) continue;
      const p = ps[hit[0]];
      // whose date it is to replace: an estimate gives way to any approval's date; a date someone put on file gives way
      // only to the renewal of that expiry (approved inside the 180 days before it, as renewalInHand counts this
      // round), never to the first approval's counted date, nor to a renewal from a round before
      const estimate = /\(estimated\)\s*$/i.test(p.name.en);
      if (!(p.expires < next) || !(estimate || (a.renewalOf && Date.parse(decided) >= Date.parse(p.expires) - THIS_ROUND))) continue;
      const moved = { ...p, name: estimated(p.name), expires: next };
      const stores2: Store[] = (n.stores ?? []).map(s => (s.id === st.id ? { ...s, permits: ps.map((x, i) => (i === hit[0] ? moved : x)) } : s));
      const withDate: W = { ...n, stores: stores2 };
      n = { ...withDate, audit: audit("agent", B("Moved a permit's expiry on Stores", "已更新门店许可的到期日"), B(`${st.name.en}: ${moved.name.en}`, `${st.name.zh}：${moved.name.zh}`),
        B(`${p.expires} to ${next}: ${a.agency.en} approved ${a.renewalOf ? "the renewal" : "it"} on ${decided}, and that's the next date on Deadlines`, `${p.expires} 改为 ${next}：${a.agency.zh}已于 ${decided} 批准${a.renewalOf ? "续期" : ""}，这是截止日期上的下一个日期`))(withDate).audit };
    }
  }
  return n;
}

/* ------------------------------------------------------------------ appeals */

/** A denied application's way forward, for the permit drawer's "Denied? Appeal" panel: the playbook for it here, the
 *  deadline counted by its rule from the decision (null when the rule's days aren't confirmed, or there is no period),
 *  the file-by date a few days earlier, and the route said in sentences. null: not denied, or no playbook fits. */
export function denialAppeal(w: Workspace, a: Application, today: string, denial?: { decided?: string | null; reason?: string | null }) {
  const decided = (denial?.decided ?? (a.filed?.status === "rejected" ? a.filed.decided : undefined))?.slice(0, 10);
  if (!decided || a.id.startsWith("appeal-")) return null;
  const reason = denial?.reason ?? a.filed?.note ?? "";
  const ap = appealFor(a, addressOf(w, a), reason);
  if (!ap) return null;
  const dates = datesFor(ap, decided, today);
  return { ap, decided, reason, dl: dates?.dl ?? null, fileBy: dates?.fileBy ?? null, passed: !!dates?.passed, say: appealSay(ap, dates?.dl ?? null), tier: TIERS[ap.id], deadlineId: `appeal-${a.id}-${decided}` };
}
/** The address an application's appeal is routed by: its store's, else the business's city and state. A sample address
 *  without a ZIP still names its state ("Main St, Flushing, NY (sample)"). */
function addressOf(w: Workspace, a: Application) {
  const addr = (w.stores ?? []).find(s => s.apps?.includes(a.id))?.address ?? [w.meta?.city, w.meta?.region].filter(Boolean).join(", ");
  return /\b[A-Z]{2}\s*\d{5}/.test(addr) ? addr : addr.replace(/,\s*(CA|NY|TX)\b.*$/, ", $1 00000");
}

/** The last day to appeal or ask for a hearing goes on Deadlines the moment a filing is denied (src/appeals): counted
 *  from the agency's decision by the playbook's rule, once per decision, and only when the rule's days are confirmed on
 *  an official page. An unconfirmed one is read from the decision letter instead (the monitor asks Odelia to). */
export function scheduleAppeals<W extends Workspace>(w: W, today: string): W {
  let n: W = w;
  for (const a of w.apps) {
    const decided = a.filed?.status === "rejected" ? a.filed.decided : undefined;
    // an appeal that was itself denied: its outcome and next step come from appeal_case (src/appeals/flow.ts)
    if (!decided || a.id.startsWith("appeal-")) continue;
    const address = addressOf(w, a);
    const ap = appealFor(a, address, a.filed?.note ?? "");
    const dl = ap ? deadlineFor(ap.deadline, decided, ap.tz) : null;
    if (!ap || !dl || dl.date < today) continue;
    const id = `appeal-${a.id}-${decided}`;
    if (n.deadlines.some(d => d.id === id)) continue;
    const hearing = /hearing/i.test(ap.name.en) && !/appeal/i.test(ap.name.en);
    const d: Deadline = {
      id, date: dl.date, kind: "due", app: a.id, agency: ap.body,
      title: hearing ? B(`Last day to ask for a hearing: ${a.name.en}${dl.atLeast ? " (earliest; check the letter)" : ""}`, `申请听证截止：${a.name.zh}${dl.atLeast ? "（最早日期，请核对来函）" : ""}`)
        : B(`Last day to appeal: ${a.name.en}${dl.atLeast ? " (earliest; check the letter)" : ""}`, `上诉截止：${a.name.zh}${dl.atLeast ? "（最早日期，请核对来函）" : ""}`),
      ask: B("Prepare the appeal", "准备上诉"),
      prompt: B(`The ${lower(a.name.en)} was denied on ${decided}. Use appeal_options for it, explain the reason plainly, show me fixing and refiling against appealing, and prepare whichever I choose for my approval.`,
        `${a.name.zh}已于 ${decided} 被拒。请用 appeal_options 查看，用简单的话解释原因，对比修正重交和上诉两种做法，并按我的选择准备好交我批准。`),
    };
    const withDl: W = { ...n, deadlines: [...n.deadlines, d] };
    n = { ...withDl, audit: audit("agent", B("Put the appeal deadline on Deadlines", "已把上诉截止日期加入截止日期"), a.name,
      B(`${fmtDay(dl.date, "en", true)}: ${dl.counted} (${ap.name.en})`, `${fmtDay(dl.date, "zh", true)}：${dl.counted}（${ap.name.zh}）`))(withDl).audit };
  }
  return n;
}

/* ------------------------------------------------------------------ the done report */

/** A receipt's file name from its stored path: the file function and the portal worker keep receipts as
 *  "<workspace>/receipts/<filing id>-<time>-<name>", and a person reads only the name. */
export const receiptName = (path: string) => (path.split("/").pop() ?? path).replace(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-\d+-/i, "");

/** What a finished job filed, from the record: each application of the job's the agency has, with its proof. */
export function doneReport(w: Workspace, job: Job, at: string): DoneReport | null {
  const filed: DoneFiling[] = [];
  for (const id of jobApps(job)) {
    const a = w.apps.find(x => x.id === id);
    if (!a || !proofMet(w, id, "submitted")) continue;
    const issued = proofMet(w, id, "issued");
    // a receipt: the filing's own (by its stored path), or the application's
    const receipt = a.filed?.receipt ? (w.docs.find(d => d.path === a.filed!.receipt)?.name ?? receiptName(a.filed.receipt)) : a.receipt ? w.docs.find(d => d.id === a.receipt)?.name : undefined;
    filed.push({ app: a.id, name: a.name, agency: a.agency, stage: issued ? "issued" : "submitted",
      ...(a.filed?.confirmation ? { confirmation: a.filed.confirmation } : {}), ...(receipt ? { receipt } : {}),
      ...((issued ? a.filed?.decided : a.filed?.submitted) ? { date: issued ? a.filed!.decided : a.filed!.submitted } : {}),
      ...(a.filed?.channel ? { channel: a.filed.channel } : {}) });
  }
  return filed.length ? { at, filed } : null;
}

const CHANNEL: Record<string, Bi> = {
  email: B("by email", "通过邮件"), fax: B("by fax", "通过传真"), mail: B("by certified mail", "通过挂号信"), portal: B("on the agency's site", "在机构网站上"), team: B("by Placetta's filing team", "由快哉团队"),
};
/** The next renewal of an application as Deadlines has it, or the agency's published cycle when there's no date yet. */
export function renewalOf(w: Workspace, appId: string, today: string): { date?: string; cycle?: Bi } | null {
  const a = w.apps.find(x => x.id === appId);
  const d = w.deadlines.filter(x => x.kind === "renewal" && x.app === appId && x.date >= today).sort((x, y) => x.date.localeCompare(y.date))[0];
  if (d) return { date: d.date };
  if (a?.renews && !/not expire|永久/i.test(a.renews.en)) return { cycle: a.renews };
  return null;
}

/** The done report as lines for a person: what went where, the proof, and the next renewal. Empty for a job that
 *  filed nothing. */
export function reportLines(w: Workspace, job: Job, lang: "en" | "zh", today: string): string[] {
  const r = job.report;
  if (!r?.filed.length) return [];
  const t = (b: Bi) => b[lang] || b.en;
  return r.filed.map(f => {
    const proof = [f.confirmation && (lang === "zh" ? `确认号 ${f.confirmation}` : `confirmation ${f.confirmation}`), f.receipt && (lang === "zh" ? `回执 ${f.receipt}` : `receipt ${f.receipt}`)].filter(Boolean).join(lang === "zh" ? "，" : ", ");
    const how = f.channel && CHANNEL[f.channel] ? t(CHANNEL[f.channel]) : "";
    const rn = renewalOf(w, f.app, today);
    const renew = rn?.date ? (lang === "zh" ? `下次续办 ${rn.date}，已加入截止日期` : `next renewal ${rn.date}, on Deadlines`)
      : rn?.cycle ? (lang === "zh" ? `续办周期：${t(rn.cycle)}` : `renews: ${t(rn.cycle).replace(/\.$/, "").replace(/^./, c => c.toLowerCase())}`) : "";
    if (lang === "zh") return `${t(f.name)}：${f.stage === "issued" ? `${t(f.agency)}已批准` : `已${how}提交${t(f.agency)}`}${f.date ? `（${f.date}）` : ""}${proof ? `，${proof}` : ""}${renew ? `；${renew}` : ""}。`;
    return `${t(f.name)}: ${f.stage === "issued" ? `approved by ${t(f.agency)}` : `filed with ${t(f.agency)}${how ? ` ${how}` : ""}`}${f.date ? ` on ${f.date}` : ""}${proof ? `, ${proof}` : ""}${renew ? `; ${renew}` : ""}.`;
  });
}

/* ------------------------------------------------------------------ the whole pass */

/** Brings the workspace in line with what really happened: renewals for what the agencies approved, every open job
 *  checked against its proof (src/jobs.ts reconcile), and a report on each job the moment it's done (or once its proof
 *  arrives after a reviewer passed the rest). Returns the same workspace when nothing changed. */
export function finishWork<W extends Workspace>(w: W, now = new Date().toISOString()): W {
  const today = now.slice(0, 10);
  const n = reconcile(scheduleAppeals(carryPermitDates(scheduleRenewals(w, today)), today), now);
  const jobs = n.jobs ?? [];
  if (!jobs.some(j => j.status === "done" && !j.report && j.updated >= since(now))) return n;
  let changed = false;
  const next = jobs.map(j => {
    if (j.status !== "done" || j.report || j.updated < since(now)) return j;
    const r = doneReport(n, j, now);
    if (!r) return j;
    changed = true;
    return { ...j, report: r };
  });
  return changed ? { ...n, jobs: next } : n;
}
/** Reports are written for jobs finished in the last 30 days (older ones stay as they were). */
const since = (now: string) => new Date(Date.parse(now) - 30 * 864e5).toISOString();

/* ------------------------------------------------------------------ picking work back up */

/** How long a job sits before the monitor picks it back up: long enough that the person isn't mid-conversation. */
export const RESUME_AFTER_MS = 2 * 3600e3;
/** A run that left a job "running" this long ago died (the watchdog gave up on it): it's picked back up too. */
export const DEAD_RUN_MS = 6 * 3600e3;
/** Most times the monitor picks one job back up; after that it waits for the person. */
export const MAX_RESUMES = 3;

/** The jobs Odelia stopped partway and should pick back up on her own: hers to do next (not the person's, not an
 *  agency's), not a store's part (its own bot works it), not waiting on an owner's approval of its plan. With the
 *  prompt that carries on and a title for the Update. */
export function resumable(w: Workspace, now = Date.now(), lang: "en" | "zh" = "en"): { job: string; prompt: string; title: Bi }[] {
  const plans = new Set((w.controls?.plans ?? []).filter(p => p.state === "waiting").map(p => p.job));
  const out: { job: string; prompt: string; title: Bi }[] = [];
  for (const j of w.jobs ?? []) {
    if (j.parent || plans.has(j.id) || j.specialist) continue;   // a specialist's answer wakes it, not the clock
    const age = now - Date.parse(j.updated);
    const stopped = j.status === "waiting" && (j.on === "odelia" || (!j.on && j.waiting?.en === STOPPED_HERE.en)) && age >= RESUME_AFTER_MS;
    const dead = j.status === "running" && !j.children?.length && age >= DEAD_RUN_MS;
    if (!stopped && !dead) continue;
    if (nextAction(w, j)?.who !== "odelia") continue;
    out.push({ job: j.id, prompt: continuePrompt(j, lang), title: B(`Picked back up: ${j.title.en}`, `继续处理：${j.title.zh || j.title.en}`) });
  }
  return out;
}
