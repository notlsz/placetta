import { B, type Bi } from "./bi";
import type { Move, Need } from "./initiative";

/* How often the owner hears that something is waiting on them, and what the Updates page shows of it.

   What happened (the founder's Updates page, Dec 4): two things had been waiting for his approval for 22 days, and
   every morning the monitor wrote two notices about them, one from each of two places ("2 things waiting for your
   approval" and "2 things need you today"), each keyed by the day. Forty-four notices for two things, none of which
   could be answered where it was read, and a Monday line saying "all clear" beside them.

   The rule now, in one place for both the monitor and the app:

   - A notice is about a set of things, not a day. The same things waiting are the same notice, however many mornings
     pass (the key is made from the things, so the database's own uniqueness keeps it to one).
   - A reminder goes on day 3, day 10 and day 24, then once every 30 days. Nothing in between.
   - A new thing waiting is a new set, so it is told at once.
   - What Odelia started on her own is her progress: it stays in the timeline and is never an email.
   - The Updates page shows what is waiting once, live, with its one tap (src/pages.tsx NeedsNow), and folds every
     notice that only repeats it. */

/** Days after the first notice on which a reminder goes. After the last, one every REMIND_EVERY days. */
export const REMIND_AFTER = [3, 10, 24];
export const REMIND_EVERY = 30;

const dayNum = (iso: string) => Math.floor(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86_400_000);

/** The key of a set of things waiting: the same things give the same key, in any order, on any day. */
export function noticeKey(keys: string[]): string {
  const s = [...new Set(keys)].sort().join("\n");
  let a = 0x811c9dc5, b = 0x01000193;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ c, 0x85ebca6b) >>> 0; b = (b ^ (b >>> 13)) >>> 0; }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}

/** Which reminder is due: 0 before day 3, 1 from day 3, 2 from day 10, 3 from day 24, then one more every 30 days.
 *  The monitor writes reminder n once (its key carries n), so a morning it missed is made up the next day. */
export function reminderNo(first: string, today: string): number {
  const age = dayNum(today.slice(0, 10)) - dayNum(first.slice(0, 10));
  let n = 0;
  for (const d of REMIND_AFTER) if (age >= d) n++;
  const last = REMIND_AFTER[REMIND_AFTER.length - 1];
  if (age >= last + REMIND_EVERY) n += Math.floor((age - last) / REMIND_EVERY);
  return n;
}

export type Notice = { dedupe: string; title: Bi; body: Bi };

const list = (xs: Bi[], lang: "en" | "zh") => xs.slice(0, 5).map(x => `- ${x[lang]}`).join("\n") + (xs.length > 5 ? (lang === "zh" ? `\n- 另有 ${xs.length - 5} 项` : `\n- and ${xs.length - 5} more`) : "");
const SAFE = B("Nothing is filed, paid, signed or sent to an agency until you approve.", "您批准之前，不会提交、付款、签署或向机构发送任何内容。");

/** The one notice a morning may write about what is waiting on the owner, or about what Odelia started.
 *  first: the day the first notice for exactly these things went (null: never). reminded: the last reminder already
 *  written for them. oneTap: how many of them passed every check and can be approved together. Null when there is
 *  nothing new to say, which is most mornings. */
export function standingNotice(needs: Pick<Need, "key" | "title">[], started: Pick<Move, "title">[], today: string, o: { first?: string | null; reminded?: number; oneTap?: number } = {}): Notice | null {
  const n = needs.length, k = started.length, tap = Math.min(n, o.oneTap ?? 0);
  const startedNote = (): Notice | null => !k ? null : {
    dedupe: `started:${today}`,
    title: B(`Odelia started ${k} thing${k === 1 ? "" : "s"} on her own`, `Odelia 已主动开始 ${k} 项`),
    body: B(`Odelia is on these, and tells you if anything changes:\n${list(started.map(x => x.title), "en")}`, `Odelia 正在处理，有变化会告诉您：\n${list(started.map(x => x.title), "zh")}`),
  };
  if (!n) return startedNote();
  const key = noticeKey(needs.map(x => x.key));
  const how = tap > 1
    ? B(`Open Updates in Placetta: ${tap === n ? (n === 2 ? "both" : `all ${n}`) : `${tap} of them`} can be approved in one tap.`, `打开快哉的“动态”：${tap === n ? `这 ${n} 项` : `其中 ${tap} 项`}可以一键批准。`)
    : B("Open Updates in Placetta: each has its one tap there.", "打开快哉的“动态”：每一项都可以在那里一键处理。");
  const body = (lead: Bi): Bi => B(
    [lead.en, list(needs.map(x => x.title), "en"), how.en, k ? `Odelia is on these, and tells you if anything changes:\n${list(started.map(x => x.title), "en")}` : "", SAFE.en].filter(Boolean).join("\n\n"),
    [lead.zh, list(needs.map(x => x.title), "zh"), how.zh, k ? `Odelia 正在处理，有变化会告诉您：\n${list(started.map(x => x.title), "zh")}` : "", SAFE.zh].filter(Boolean).join("\n\n"));
  if (!o.first) return {
    dedupe: `needs:${key}`,
    title: B(`${n} thing${n === 1 ? " needs" : "s need"} you${k ? `. Odelia started ${k} on her own` : ""}`, `有 ${n} 项需要您${k ? `。Odelia 已主动开始 ${k} 项` : ""}`),
    body: body(B("Only you can do these:", "只有您能做：")),
  };
  const r = reminderNo(o.first, today);
  // told already, and no new reminder is due: quiet, unless she started something today
  if (r <= (o.reminded ?? 0)) return startedNote();
  const days = dayNum(today.slice(0, 10)) - dayNum(o.first.slice(0, 10));
  return {
    dedupe: `needs:${key}:r${r}`,
    title: B(`Still waiting on you: ${n} thing${n === 1 ? "" : "s"}, ${days <= 0 ? "since today" : `${days} day${days === 1 ? "" : "s"} now`}`, `仍在等您：${n} 项，${days <= 0 ? "今天起" : `已 ${days} 天`}`),
    body: body(B("These have not moved since they were put to you:", "以下事项自提交给您以来没有进展：")),
  };
}

/** The changeover from a notice every morning: a workspace that was already told about exactly these things by the old
 *  daily notices (their words name each thing) is not told again as if for the first time. Returns when the oldest
 *  and the newest such notice went (every old morning counted as a reminder, so reminders carry on from the newest),
 *  or null when none names every one of them. */
export function toldBefore(rows: { body?: Bi | null; created_at: string }[], titles: string[]): { first: string; last: string } | null {
  if (!titles.length) return null;
  const hits = rows.filter(r => titles.every(t => t && (r.body?.en ?? "").includes(t))).map(r => r.created_at).sort();
  return hits.length ? { first: hits[0], last: hits[hits.length - 1] } : null;
}

/* ------------------------------------------------------------------ the Updates page */

export type Foldable = { id: string; title: Bi; body?: Bi; at: string; read: boolean; key?: string };

/** A notice that only says "something is waiting on you": today's and the two older kinds it replaced. */
export const isStanding = (key?: string) => /^(needs|approvals|morning):/.test(key ?? "");
const isAllClear = (u: Foldable) => /^week:/.test(u.key ?? "") && /all clear|一切正常/.test(u.title.en + u.title.zh);
const startedToo = (u: Foldable) => /Odelia started|Odelia 已主动开始/.test(u.title.en + u.title.zh);

/** The Updates list as the owner should read it: newest first, with
 *  - every "waiting on you" notice left out (the page shows those things once, live, with their one tap),
 *    except an older morning's note that Odelia also started something, which is news of its own;
 *  - a Monday "all clear" left out (no news is not a notice);
 *  - the same words twice shown once, with how many times they came. */
export function foldUpdates<T extends Foldable>(items: T[]): (T & { times?: number; since?: string })[] {
  const out: (T & { times?: number; since?: string })[] = [], seen = new Map<string, number>();
  for (const u of [...items].sort((x, y) => y.at.localeCompare(x.at))) {
    if (isAllClear(u)) continue;
    if (isStanding(u.key) && !(/^morning:/.test(u.key ?? "") && startedToo(u))) continue;
    const k = u.title.en + "\n" + (u.body?.en ?? "");
    const at = seen.get(k);
    if (at === undefined) { seen.set(k, out.length); out.push({ ...u }); continue; }
    const first = out[at];
    first.times = (first.times ?? 1) + 1; first.since = u.at;
    if (!u.read) first.read = false;
  }
  return out;
}
