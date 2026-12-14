import type { Doc } from "./model";

/* ------------------------------------------------------------------ *
 * Every file an account has stored, as Documents shows it. A file an
 * owner adds on the Documents page, a licence the mailbox sweep found
 * and what an agency sent are rows in the documents table and never in
 * the workspace's saved state; the app lays them over the state when it
 * shows Documents. Odelia's server runs and the answers to an agency
 * read the same list through here, so nobody is asked for a file that
 * is already in Documents (docs/LESSONS.md, 2026-12-10).
 *
 * The ids ("doc-" and the row's id) are the app's own, so a checklist
 * line a server run ties to one opens in the app. These are never saved
 * into the state: a run lays them over what it reads and saves only its
 * own changes.
 * ------------------------------------------------------------------ */

export type StoredRow = { id: string; app_id: string | null; filing_id: string | null; name: string; path: string; size: number; source: string; created_at: string; kind?: string | null };
/** What to read of the documents table for it. */
export const STORED_COLS = "id, app_id, filing_id, name, path, size, source, created_at, kind";

const same = (en: string, zh: string) => ({ en, zh });
const kindOf = (name: string) => (name.split(".").pop()?.toLowerCase() ?? "pdf") as Doc["kind"];

/** The stored files the state doesn't already list, newest first as they come. */
export function storedDocs(known: { path?: string }[], rows: StoredRow[]): Doc[] {
  const have = new Set(known.map(d => d.path).filter(Boolean));
  return rows.filter(d => !have.has(d.path)).map(d => ({
    id: "doc-" + d.id, name: d.name, kind: kindOf(d.name), size: d.size, at: d.created_at, app: d.app_id ?? undefined, path: d.path,
    by: d.source === "agency" ? "agency" : d.source === "team" ? "team" : d.source === "agent" ? "agent" : "you",
    tag: d.filing_id ? same("Receipt", "收据") : d.source === "agency" ? same("From the agency", "机构发来") : same("Uploaded", "已上传"),
  }) as Doc);
}

/** The workspace with every stored file in its Documents; the same object when there is nothing to add. */
export function withStored<W extends { docs: Doc[] }>(w: W, rows: StoredRow[]): W {
  const extra = storedDocs(w.docs, rows);
  return extra.length ? { ...w, docs: [...extra, ...w.docs] } : w;
}
