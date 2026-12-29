// What earlier copies of an agency's form taught, and what a new one teaches (src/forms/formMold.ts; the tables and the
// merge are supabase/migrations/20261226210000_form_molds.sql). Odelia's server asks with the monitor key:
//   words     the words printed beside each box of this same form, read on an earlier copy: nobody reads them off the page
//             again. For a PDF with no boxes, the places to write too.
//   sheet     the question that has a model read the whole form (src/forms/boxReader.ts), for a form no copy taught yet
//   work_out  the form worked out box by box, started from its template, or the last edition's, or what its words held on
//             other forms
//   learn     a finished copy: what each box was for, never what was written in it. Kept once the owner says yes; held
//             until the filing is approved otherwise
// deno-lint-ignore-file no-explicit-any

/** Her reader (src/forms/newForm.ts, built into ./newform.js; the app's tests hand over the source itself). */
export type Reader = { learnCopy: (...a: any[]) => any; newFormDraft: (...a: any[]) => Promise<any>; readerSheet: (...a: any[]) => string | null; wordsOf: (...a: any[]) => string[] };
type Rpc = (fn: string, args: Record<string, unknown>) => PromiseLike<{ data: any; error: unknown }>;
export type Asked = Record<string, unknown>;
export const ROOM = new Set(["words", "sheet", "work_out", "learn"]);

const list = <T,>(v: unknown, n: number): T[] => (Array.isArray(v) ? v.slice(0, n) : []) as T[];
const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const words = (v: unknown, n: number) => (w: string) => (isMap(v) && typeof v[w] === "string" ? (v[w] as string).slice(0, n) : undefined);
const print = (v: unknown) => (typeof v === "string" && /^[0-9a-f]{64}$/.test(v) ? v : "");
/** Who taught a template, so a second copy from the same business counts once: a hash of the workspace and the form. */
async function teacher(ws: string, fp: string): Promise<string> {
  const h = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${ws}|${fp}`)));
  return [...h.slice(0, 8)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
type Box = { l?: string; h?: string; m?: unknown; q?: unknown };
type Found = { same: { name: string; copies: number; boxes: Record<string, Box> } | null; near: { name: string; copies: number; boxes: Record<string, Box> }[] };

export async function room(o: Asked, rpc: Rpc, reader: Reader): Promise<unknown> {
  const fp = print(o.fp);
  if (o.action === "words") {
    if (!fp) return null;
    const { data } = await rpc("form_mold_find", { p_fingerprint: fp, p_names: [], p_url: null });
    const same = (data as Found | null)?.same;
    if (!same) return null;
    const of = (k: "l" | "h") => Object.fromEntries(Object.entries(same.boxes).filter(([, b]) => typeof b[k] === "string" && b[k]).map(([w, b]) => [w, b[k]]));
    return { copies: same.copies, labels: of("l"), heads: of("h") };
  }
  const book = { facts: list(o.facts, 400), apps: list(o.apps, 300) }, spots = list<any>(o.spots, 600), label = words(o.labels, 300), head = words(o.heads, 120);
  if (o.action === "sheet") {
    // a form an earlier copy taught is started from its template: nothing to ask a model
    if (fp) { const { data } = await rpc("form_mold_find", { p_fingerprint: fp, p_names: [], p_url: null }); if ((data as Found | null)?.same) return null; }
    const prompt = reader.readerSheet(String(o.name ?? "form").slice(0, 160), spots, label, head);
    return prompt ? { prompt } : null;
  }
  if (o.action === "work_out") {
    let taught: Record<string, unknown> | null = null;
    // a template that can't be reached never stops the form: it is worked out from its own words, as before
    try {
      const { data } = fp ? await rpc("form_mold_find", { p_fingerprint: fp, p_names: list(o.names, 1500).filter((n) => typeof n === "string"), p_url: typeof o.url === "string" ? o.url.slice(0, 600) : null }) : { data: null };
      const found = data as Found | null, phrases: Record<string, Record<string, number>> = {};
      if (!found?.same) {
        const { data: said } = await rpc("form_phrases_say", { p_phrases: reader.wordsOf(spots, label, head), p_not: fp || null });
        for (const r of list<{ phrase: string; holds: string; forms: number }>(said, 2000)) (phrases[r.phrase] ??= {})[r.holds] = Number(r.forms);
      }
      taught = { mold: found?.same?.boxes ?? null, copies: found?.same?.copies ?? 0, olds: found?.near ?? [], phrases };
    } catch { taught = null; }
    if (o.said && typeof o.said === "object") taught = { ...(taught ?? {}), said: o.said };
    return await reader.newFormDraft(spots, label, book, o.lang === "zh" ? "zh" : "en", head, taught);
  }
  // learn
  const ws = String(o.workspace ?? ""), app = typeof o.app === "string" ? o.app : "";
  if (!fp || !/^[0-9a-f-]{36}$/i.test(ws) || !isMap(o.values)) return null;
  const by = await teacher(ws, fp), values = Object.fromEntries(Object.entries(o.values).filter(([, v]) => typeof v === "string")) as Record<string, string>;
  const got = reader.learnCopy(spots, label, head, values, book, by) as { boxes: Record<string, unknown>; phrases: [string, string][]; means: number; asks: number };
  if (!got.means && !got.asks) return null;
  const copy = { name: String(o.name ?? "form").slice(0, 200), url: typeof o.url === "string" ? o.url.slice(0, 600) : null, official: o.official === true, by, boxes: got.boxes, phrases: got.phrases };
  if (o.confirmed === true) {
    const { data, error } = await rpc("form_mold_learn", { p_fingerprint: fp, p_copy: copy });
    return error ? null : { learned: true, copies: Number(data) || 1, boxes: got.means, asks: got.asks };
  }
  if (!app) return null;
  const { error } = await rpc("form_mold_hold", { p_workspace: ws, p_app: app, p_fingerprint: fp, p_copy: copy });
  return error ? null : { held: true, boxes: got.means, asks: got.asks };
}
