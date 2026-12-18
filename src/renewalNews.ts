import { B, type Bi } from "./bi.ts";
import { renewalInHand } from "./renewal.ts";

/* ------------------------------------------------------------------ *
 * What the owner hears about a renewal Odelia started by herself (monitor renewalJobs), said once she knows.
 *
 * Until 2026-12-10 an urgent renewal wrote "Approve it soon so it doesn't lapse" the moment its job started, before
 * anyone knew whether there would be anything to approve; and a run whose card Autopilot had already filed still told
 * its owners, by email and by text, that one item was waiting for their approval. Now the job starts without a word,
 * and when it ends (agent-run finish) they hear one of three things: it waits for you, by when and why; it was filed
 * for you; or it isn't ready, in Odelia's own words.
 * Pure: the server's run calls it, and the monitor's date notices read the same stage.
 * ------------------------------------------------------------------ */

// the monitor imports this file straight into Deno, so it names only what it reads of the model
type App = { id: string; renewalOf?: string; status?: string };
type Card = { id?: string; kind?: string; app?: string; autopilot?: unknown; autopilotWhy?: Bi[] };
/** The cards of a run that still need a person: not one Autopilot marked or filed, nor one taken back or approved while
 *  she worked. */
export function stillWaiting(w: { approvals?: unknown } | undefined, ids: string[] | undefined): string[] {
  if (!ids?.length) return [];
  if (!w || !Array.isArray(w.approvals)) return [...new Set(ids)];
  const up = new Set((w.approvals as Card[]).filter(a => a?.id && !a.autopilot).map(a => a.id!));
  return [...new Set(ids)].filter(id => up.has(id));
}

/** The waiting cards every owner was emailed about when a run ended, as the morning's keys ("a:<approval>",
 *  src/initiative.ts). Empty when the email didn't go, or when any owner is reached by text: a text is queued, and the
 *  three-a-day limit may still drop it. An ask told twice is better than one never told. */
export function announced(up: string[], sent: { emails: number; mailed: boolean; texted: number }): string[] {
  return sent.emails && sent.mailed && !sent.texted ? up.map(id => `a:${id}`) : [];
}

/** The cards a run texted (the first three, one text a card, agent-run queueApprovalTexts) and to how many owners, kept on
 *  the run's Update so the morning can count each as told once its text went (src/notice.ts textedRows). Null when an
 *  owner was left with neither: an email that didn't go, or an owner who hears the run's words by text but not its cards. */
export const TEXT_CARDS = 3;
export function announcedByText(up: string[], sent: { emails: number; mailed: boolean; texters: number; texts: number }): { keys: string[]; n: number } | null {
  if (!up.length || !sent.texters || sent.texts || (sent.emails && !sent.mailed)) return null;
  return { keys: up.slice(0, TEXT_CARDS).map(id => `a:${id}`), n: sent.texters };
}

export type RenewalStage = { stage: "waiting"; card: string; why?: Bi } | { stage: "filed" | "preparing" | "none" };
/** Where the renewal of the licence `app` stands for the expiry `expires`. `cards`: the run's own cards, for a permit
 *  that has no application on file to be the renewal of. */
export function renewalStage(apps: unknown, approvals: unknown, app: string | null | undefined, expires: string, cards: string[] = []): RenewalStage {
  const aps = Array.isArray(approvals) ? (approvals as Card[]) : [], all = Array.isArray(apps) ? (apps as App[]) : [];
  if (renewalInHand(apps, app, expires)) return { stage: "filed" };
  // the open one: a renewal the agency approved in an earlier round isn't this one
  const open = app ? all.filter(a => a?.renewalOf === app && a.status !== "approved") : [];
  const card = aps.find(a => a?.kind === "file" && !a.autopilot && !!a.id && (app ? open.some(x => x.id === a.app) : cards.includes(a.id)));
  if (card) return { stage: "waiting", card: card.id!, ...(card.autopilotWhy?.[0] ? { why: card.autopilotWhy[0] } : {}) };
  return { stage: open.length ? "preparing" : "none" };
}

/** The renewal claim's key (monitor renewalKey) as the licence's application: "renewal:app:x" is x. */
export const permitApp = (key: string): string | null => /^renewal:app:(.+)$/.exec(key)?.[1] ?? null;
const dayNum = (iso: string) => Math.floor(Date.parse(iso.slice(0, 10) + "T00:00:00Z") / 864e5);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayEn = (iso: string) => `${MON[+iso.slice(5, 7) - 1]} ${+iso.slice(8, 10)}`, dayZh = (iso: string) => `${+iso.slice(5, 7)}月${+iso.slice(8, 10)}日`;
/** The permit in the job's title: "Urgent renewal started: Sign permit" is "Sign permit", and so is the title of the run
 *  that picked that job back up ("Picked back up: Urgent renewal started: Sign permit", src/finish.ts resumable). */
const whatOf = (t: Bi): Bi => B(t.en.replace(/^picked back up:\s*/i, "").replace(/^(urgent renewal started|lapsed permit, renewal started|renewal started):\s*/i, ""),
  t.zh.replace(/^继续处理：/, "").replace(/^(已开始紧急续办|许可已过期，已开始续办|已开始续办)：/, ""));

/** A claim in routine_runs: the monitor's "renewal:<permit>" (day = the expiry) or its "resume:<job>" (day = the day it
 *  picked the job back up), with the run it started. */
export type Claim = { routine_id?: string | null; day?: string | null; run_id?: string | null };
/** The job a pick-up claim is for: "resume:job-3" is job-3. */
export const resumedJob = (claims: Claim[], run: string): string | null => {
  const c = claims.find(x => x?.run_id === run && /^resume:./.test(String(x.routine_id ?? "")));
  return c ? String(c.routine_id).slice("resume:".length) : null;
};
/** The runs that worked a job before this one: where its renewal claim, if it has one, points. */
export const earlierRuns = (jobs: unknown, job: string | null, run: string): string[] => !job || !Array.isArray(jobs) ? []
  : ((jobs as { id?: string; runs?: unknown }[]).find(j => j?.id === job)?.runs as unknown[] | undefined ?? []).filter((r): r is string => typeof r === "string" && r !== run);
/** The renewal a run works, as its claim's key and expiry: the run's own claim, or, for a run that picked a renewal's job
 *  back up, the claim of the run that started that job. Until 2026-12-14 a picked-up renewal ended as "Picked back up:
 *  ..." with Odelia's words alone, and never said whether it waited for the owner, by when or why. Null when it isn't a
 *  renewal's run, and when two renewals' claims point at the job (never a guess). */
export function renewalClaim(run: string, claims: Claim[], jobs: unknown): { key: string; expires: string } | null {
  const isRenewal = (c: Claim) => /^renewal:./.test(String(c?.routine_id ?? "")) && /^\d{4}-\d{2}-\d{2}/.test(String(c?.day ?? ""));
  const of = (c: Claim) => ({ key: String(c.routine_id), expires: String(c.day).slice(0, 10) });
  const own = claims.find(c => c?.run_id === run && isRenewal(c));
  if (own) return of(own);
  const before = new Set(earlierRuns(jobs, resumedJob(claims, run), run));
  const found = claims.filter(c => isRenewal(c) && !!c.run_id && before.has(c.run_id));
  return new Set(found.map(c => c.routine_id)).size === 1 ? of(found.sort((a, b) => String(b.day).localeCompare(String(a.day)))[0]) : null;
}

/** The Update a renewal job ends with. `title`: the job's; `said`: what Odelia said; `cards`: what the run put up. */
export function renewalNews(w: { apps?: unknown; approvals?: unknown }, key: string, expires: string, today: string, o: { title: Bi; said: Bi; cards?: string[] }): { stage: RenewalStage["stage"]; title: Bi; body: Bi } {
  const s = renewalStage(w.apps, w.approvals, permitApp(key), expires, o.cards), what = whatOf(o.title), n = dayNum(expires) - dayNum(today);
  const when = n < 0 ? B(`It expired ${expires}.`, `已于 ${expires} 过期。`)
    : n === 0 ? B(`It expires today, ${expires}.`, `今天（${expires}）到期。`)
    : B(`It expires ${expires}, ${n === 1 ? "tomorrow" : `in ${n} days`}.`, `${expires} 到期，${n === 1 ? "就是明天" : `还有 ${n} 天`}。`);
  const body = (en: (string | undefined)[], zh: (string | undefined)[]) => B([...en, o.said.en].filter(Boolean).join(" "), [...zh, o.said.zh].filter(Boolean).join(""));
  if (s.stage === "waiting") return { stage: s.stage,
    title: n < 0 ? B(`Approve the renewal now: ${what.en}`, `请立即批准续办：${what.zh}`) : B(`Approve by ${dayEn(expires)}: ${what.en}, renewal`, `请在${dayZh(expires)}前批准：${what.zh}续期`),
    body: body([when.en, s.why ? `Why it waits for you: ${s.why.en}` : "It's filled in and goes to the agency once you approve."], [when.zh, s.why ? `需要您批准的原因：${s.why.zh}` : "已填好，您批准后即提交给机构。"]) };
  if (s.stage === "filed") return { stage: s.stage, title: B(`Filed for you: ${what.en}, renewal`, `已为您提交：${what.zh}续期`),
    body: body([when.en, "It's filed, so there's nothing to approve."], [when.zh, "已提交，无需您批准。"]) };
  // nothing to approve: a permit that renews itself, or lines only the owner can answer. Her words say which
  return { stage: s.stage, title: n < 0 ? B(`Lapsed: ${what.en}`, `已过期：${what.zh}`) : B(`${what.en}: expires ${dayEn(expires)}`, `${what.zh}：${dayZh(expires)}到期`), body: body([when.en], [when.zh]) };
}

/** The end of a job that failed before it finished: tried again the next morning, three times in all. After that the
 *  owner hears it, instead of a permit running out in silence. */
export const RENEWAL_TRIES = 3;
/** The failed run's job is still hers to pick up (src/finish.ts resumable starts it again by itself), so the renewal
 *  isn't started a second time beside it. */
export const jobCarries = (jobs: unknown, run: string): boolean => Array.isArray(jobs)
  && (jobs as { status?: string; runs?: string[] }[]).some(j => (j?.status === "running" || j?.status === "waiting") && !!j.runs?.includes(run));
/** Which failed runs count as tries at this renewal: the job's title in each of its three wordings (it turns from
 *  "Renewal started" to "Urgent" to "Lapsed" as the date nears, and stays the same renewal), started no earlier than
 *  RENEW_AHEAD days before this expiry, when the monitor first starts one. Until 2026-12-10 every failed run with the
 *  same title counted, ever, so a permit whose renewal failed twice last year was given up on at this year's first
 *  failure, and one that turned urgent started its count again. */
export const RENEW_AHEAD_DAYS = 60;
export function renewalTries(title: Bi, expires: string): { titles: string[]; since: string } {
  const w = whatOf(title).en;
  const since = new Date((dayNum(expires) - RENEW_AHEAD_DAYS) * 864e5).toISOString();
  return { titles: [`Renewal started: ${w}`, `Urgent renewal started: ${w}`, `Lapsed permit, renewal started: ${w}`], since };
}
export function renewalStuck(title: Bi, expires: string, tries: number): { title: Bi; body: Bi } | null {
  if (tries < RENEWAL_TRIES) return null;
  const w = whatOf(title);
  return { title: B(`Not renewed yet: ${w.en}`, `尚未续办：${w.zh}`),
    body: B(`Its date is ${expires}. Odelia tried ${tries} times and couldn't finish the renewal. Ask her again, or renew it on the agency's own page before then.`, `日期为 ${expires}。Odelia 尝试了 ${tries} 次，仍未能完成续办。可以让她再试一次，或在此日期前到机构网站自行续办。`) };
}
