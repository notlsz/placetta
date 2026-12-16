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
   - A new thing waiting is told at once, by itself: what they have already heard about is only counted beside it.
     A run of hers that ended with a card waiting was the owner's first word of that card (agent-run finish), so the
     next morning doesn't tell it again as new. Each notice records the things it named (body.keys), which is how the
     next one knows.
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

/** A notice's body, with the things it told the owner about ("a:<approval>" and the morning's other needs). */
export type ToldBody = Bi & { keys?: string[] };
export type Notice = { dedupe: string; title: Bi; body: ToldBody };

const list = (xs: Bi[], lang: "en" | "zh") => xs.slice(0, 5).map(x => `- ${x[lang]}`).join("\n") + (xs.length > 5 ? (lang === "zh" ? `\n- 另有 ${xs.length - 5} 项` : `\n- and ${xs.length - 5} more`) : "");
const SAFE = B("Nothing is filed, paid, signed or sent to an agency until you approve.", "您批准之前，不会提交、付款、签署或向机构发送任何内容。");

/** The one notice a morning may write about what is waiting on the owner, or about what Odelia started.
 *  first: the day the first notice for exactly these things went (null: never). reminded: the last reminder already
 *  written for them. news: the ones no notice has named yet, when some of them were (toldOf). mixed: they were first
 *  told on different days, and `first` is the oldest. oneTap: how many of them passed every check and can be approved together. Null when there is
 *  nothing new to say, which is most mornings. */
export function standingNotice(needs: Pick<Need, "key" | "title">[], started: Pick<Move, "title">[], today: string, o: { first?: string | null; reminded?: number; oneTap?: number; news?: string[]; mixed?: boolean } = {}): Notice | null {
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
  const body = (lead: Bi): ToldBody => ({ keys: needs.map(x => x.key), ...B(
    [lead.en, list(needs.map(x => x.title), "en"), how.en, k ? `Odelia is on these, and tells you if anything changes:\n${list(started.map(x => x.title), "en")}` : "", SAFE.en].filter(Boolean).join("\n\n"),
    [lead.zh, list(needs.map(x => x.title), "zh"), how.zh, k ? `Odelia 正在处理，有变化会告诉您：\n${list(started.map(x => x.title), "zh")}` : "", SAFE.zh].filter(Boolean).join("\n\n")) });
  const fresh = o.news ? needs.filter(x => o.news!.includes(x.key)) : [], rest = n - fresh.length;
  if (!o.first && fresh.length && rest) {
    const f = fresh.length, all = tap > 1 ? B(`Open Updates in Placetta: everything waiting is there, and ${tap === n ? (n === 2 ? "both" : `all ${n}`) : tap} can be approved in one tap.`, `打开快哉的“动态”：所有等您的事项都在那里，${tap === n ? `这 ${n} 项` : `其中 ${tap} 项`}可以一键批准。`)
      : B("Open Updates in Placetta: everything waiting is there, each with its one tap.", "打开快哉的“动态”：所有等您的事项都在那里，每一项都可以一键处理。");
    return {
      dedupe: `needs:${key}`,
      title: B(`${f} new thing${f === 1 ? " needs" : "s need"} you${k ? `. Odelia started ${k} on her own` : ""}`, `有 ${f} 项新事项需要您${k ? `。Odelia 已主动开始 ${k} 项` : ""}`),
      body: { keys: fresh.map(x => x.key), ...B(
        ["Only you can do " + (f === 1 ? "this:" : "these:"), list(fresh.map(x => x.title), "en"), `${rest} more you already know about ${rest === 1 ? "is" : "are"} still waiting.`, all.en, k ? `Odelia is on these, and tells you if anything changes:\n${list(started.map(x => x.title), "en")}` : "", SAFE.en].filter(Boolean).join("\n\n"),
        ["只有您能做：", list(fresh.map(x => x.title), "zh"), `另有 ${rest} 项您已知道的事项仍在等您。`, all.zh, k ? `Odelia 正在处理，有变化会告诉您：\n${list(started.map(x => x.title), "zh")}` : "", SAFE.zh].filter(Boolean).join("\n\n")) },
    };
  }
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
    title: B(`Still waiting on you: ${n} thing${n === 1 ? "" : "s"}, ${days <= 0 ? "since today" : `${o.mixed && n > 1 ? "the oldest for " : ""}${days} day${days === 1 ? "" : "s"}${o.mixed && n > 1 ? "" : " now"}`}`, `仍在等您：${n} 项，${days <= 0 ? "今天起" : `${o.mixed && n > 1 ? "最早的" : ""}已 ${days} 天`}`),
    body: body(B("These have not moved since they were put to you:", "以下事项自提交给您以来没有进展：")),
  };
}

/** A thing no notice has named for this long is not "already told" any more: the longest wait between two reminders, and a
 *  day for a morning missed. One answered and back a year later is news again. */
const FORGET = REMIND_EVERY + 1;
type ToldRow = { body?: unknown; created_at: string };

/** When the owner first and last heard of each thing, from the notices that recorded what they named. */
export function toldKeys(rows: ToldRow[], today: string): Map<string, { first: string; last: string }> {
  const out = new Map<string, { first: string; last: string }>();
  for (const r of [...rows].sort((x, y) => x.created_at.localeCompare(y.created_at))) {
    const keys = (r.body as { keys?: unknown } | null)?.keys;
    for (const k of Array.isArray(keys) ? keys : []) {
      if (typeof k !== "string") continue;
      const was = out.get(k);
      out.set(k, was && dayNum(r.created_at) - dayNum(was.last) <= FORGET ? { first: was.first, last: r.created_at } : { first: r.created_at, last: r.created_at });
    }
  }
  for (const [k, v] of out) if (dayNum(today) - dayNum(v.last) > FORGET) out.delete(k);
  return out;
}

/** What the owner has been told of the things waiting now. `exact`: this very set's own rows (its first notice's day, and
 *  the last reminder written for it), which is all a notice from before 2026-12-10 left. Every one told: reminders run
 *  from the oldest. Some not: those are the news. */
export function toldOf(rows: ToldRow[], keys: string[], today: string, exact: { first: string | null; reminded: number } = { first: null, reminded: 0 }): { first: string | null; reminded: number; news?: string[]; mixed?: boolean } {
  const told = toldKeys(rows, today), all = [...new Set(keys)], known = all.map(k => told.get(k)).filter(x => !!x);
  if (all.length && known.length === all.length) {
    const old = known.reduce((x, y) => (y.first < x.first ? y : x));
    return { first: old.first, reminded: Math.max(exact.reminded, reminderNo(old.first, old.last)), mixed: known.some(x => dayNum(x.first) !== dayNum(old.first)) };
  }
  if (exact.first) return exact;
  return { first: null, reminded: exact.reminded, ...(known.length ? { news: all.filter(k => !told.has(k)) } : {}) };
}

/** A text an approval went out in (odelia_outbox): to whom, when it went (null: still queued or put back), and its note
 *  ("unnamed": it went inside a text too long to name it; dropped rows are never read). */
export type SentText = { approval_id?: string | null; user_id?: string | null; sent_at?: string | null; note?: string | null };

/** The run Updates whose cards went by text (their body's `byText`: the cards texted and to how many owners, written only
 *  when every other owner was emailed), turned into what toldOf reads: a card counts as told once a text naming it
 *  reached every one of those owners, on the day the last of them went. A text still queued, dropped by the day's limit,
 *  or sent without naming the card tells nobody. */
export function textedRows(updates: ToldRow[], sent: SentText[]): ToldRow[] {
  const out: ToldRow[] = [];
  for (const u of updates) {
    const by = (u.body as { byText?: { keys?: unknown; n?: unknown } } | null)?.byText;
    const n = typeof by?.n === "number" && by.n > 0 ? by.n : 0;
    if (!n || !Array.isArray(by?.keys)) continue;
    for (const k of by.keys) {
      if (typeof k !== "string" || !k.startsWith("a:")) continue;
      const went = new Map<string, string>();
      for (const s of sent) {
        if (s.approval_id !== k.slice(2) || !s.user_id || !s.sent_at || s.note) continue;
        if ((went.get(s.user_id) ?? "") < s.sent_at) went.set(s.user_id, s.sent_at);
      }
      if (went.size < n) continue;
      out.push({ created_at: [...went.values()].sort().pop()!, body: { keys: [k] } });
    }
  }
  return out;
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
