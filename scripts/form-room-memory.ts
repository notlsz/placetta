// The forms function's templates (supabase/functions/forms/room.ts) with a table in memory instead of the database: the
// same rules as supabase/migrations/20261226210000_form_molds.sql, whose merge scripts/fixtures/mold-merge.json holds to
// src/forms/formMold.ts. For tests that need several businesses to file one form.
import { room, type Reader } from "../supabase/functions/forms/room.ts";
import { learnCopy, newFormDraft, readerSheet, wordsOf } from "../src/forms/newForm";
import { merge, type Mold } from "../src/forms/formMold";

type Row = { name: string; url: string | null; official: boolean; boxes: Mold; by: string[] };
type Copy = { name: string; url: string | null; official: boolean; by: string; boxes: Mold; phrases: [string, string][] };
export function roomInMemory() {
  const molds = new Map<string, Row>(), held: { ws: string; app: string; fp: string; copy: Copy }[] = [], phrases = new Map<string, { phrase: string; holds: string; fp: string }>(), sent: unknown[] = [];
  const learn = (fp: string, c: Copy): number => {
    let m = molds.get(fp);
    if (m?.official && !c.official) return m.by.length;
    if (!m || (!m.official && c.official)) m = { name: c.name, url: c.url, official: c.official, boxes: {}, by: [] };
    m.boxes = merge(m.boxes, c.boxes); if (!m.by.includes(c.by)) m.by.push(c.by); molds.set(fp, m);
    if (c.official) for (const [phrase, holds] of c.phrases) phrases.set(`${phrase}|${fp}`, { phrase, holds, fp });
    return m.by.length;
  };
  const show = (m: Row) => ({ name: m.name, copies: m.by.length, boxes: m.boxes });
  const rpc = (fn: string, a: Record<string, unknown>) => {
    sent.push(JSON.parse(JSON.stringify(a)));
    const fp = a.p_fingerprint as string, names = (a.p_names ?? []) as string[];
    const data = fn === "form_mold_find" ? { same: molds.has(fp) ? show(molds.get(fp)!) : null, near: molds.has(fp) ? [] : [...molds.values()].filter(m => { const n = Object.keys(m.boxes), c = n.filter(x => names.includes(x)).length; return m.official && ((!!a.p_url && m.url === a.p_url) || (c > 0 && c * 2 >= Math.min(n.length, names.length))); }).map(show).slice(0, 4) }
      : fn === "form_phrases_say" ? Object.values([...phrases.values()].filter(p => (a.p_phrases as string[]).includes(p.phrase) && p.fp !== a.p_not).reduce<Record<string, { phrase: string; holds: string; forms: number }>>((s, p) => { const k = `${p.phrase}|${p.holds}`; (s[k] ??= { phrase: p.phrase, holds: p.holds, forms: 0 }).forms++; return s; }, {}))
      : fn === "form_mold_learn" ? learn(fp, a.p_copy as Copy)
      : fn === "form_mold_hold" ? (held.push({ ws: a.p_workspace as string, app: a.p_app as string, fp, copy: a.p_copy as Copy }), null) : null;
    return Promise.resolve({ data, error: null });
  };
  const reader = { learnCopy, newFormDraft, readerSheet, wordsOf } as unknown as Reader;
  return {
    /** Odelia's server's way in, as one workspace. */
    as: (workspace: string) => async (action: "words" | "work_out" | "learn", o: Record<string, unknown>) => JSON.parse(JSON.stringify(await room({ ...JSON.parse(JSON.stringify(o)), action, workspace }, rpc, reader) ?? null)) as Record<string, unknown> | null,
    /** The owner approved the filing: what its filled copy taught is learned (the trigger on filings). */
    approve(ws: string, app: string) { for (const h of held.filter(x => x.ws === ws && x.app === app)) { learn(h.fp, h.copy); held.splice(held.indexOf(h), 1); } },
    molds, held, sent,
  };
}
