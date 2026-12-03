import type { Doc } from "./model";

/* One document, however many times it was filled. Each time an application's answers change, its official form is
   filled again and kept as a new file ("Form SS-4, filled, version 4.pdf", src/forms/versions.ts). Documents shows the
   newest one; the earlier ones sit behind it, in its version history, the way Google Drive and Dropbox keep a file's
   versions under the one file (Dec 3, 2026: four copies of one SS-4 side by side read as clutter). */

const VERSIONED = /^(.*), filled, version (\d+)\.pdf$/i;

/** A filled copy's form and version number, read from its name; undefined for any other file. */
export function versionOf(d: Pick<Doc, "name" | "app">): { base: string; n: number } | undefined {
  const m = d.app ? VERSIONED.exec(d.name) : null;
  return m ? { base: m[1], n: Number(m[2]) } : undefined;
}

/** A document and its earlier versions, newest first (none for a file that isn't a filled form). */
export type DocGroup = { head: Doc; older: Doc[] };

/** The documents as people see them: one entry per document, in the order its newest version comes, its earlier
 *  versions under it. Two applications' copies of the same form stay apart. */
export function groupDocs(docs: Doc[]): DocGroup[] {
  const out: DocGroup[] = [], by = new Map<string, DocGroup>();
  for (const d of docs) {
    const v = versionOf(d);
    if (!v) { out.push({ head: d, older: [] }); continue; }
    const key = `${d.app}\u0000${v.base.toLowerCase()}`, g = by.get(key);
    if (g) g.older.push(d);
    else { const n: DocGroup = { head: d, older: [] }; by.set(key, n); out.push(n); }
  }
  for (const g of by.values()) {
    const all = [g.head, ...g.older].sort((a, b) => versionOf(b)!.n - versionOf(a)!.n || b.at.localeCompare(a.at));
    g.head = all[0]; g.older = all.slice(1);
  }
  return out;
}

/** The name people read: a filled form by its form ("Form SS-4"); any other file by its name without its extension, a
 *  file name's dashes and underscores read as spaces ("sign-permit-application.pdf" is "Sign permit application"). A
 *  name a person typed with spaces is kept as they wrote it. */
export function titleOf(d: Pick<Doc, "name" | "app">): string {
  const v = versionOf(d);
  if (v) return v.base;
  const dot = d.name.lastIndexOf(".");
  const stem = dot > 0 ? d.name.slice(0, dot) : d.name;
  if (/\s/.test(stem) || !/[-_]/.test(stem)) return stem;
  // an agency's code reads in capitals: "ein-confirmation-cp575" is "EIN confirmation CP575"
  const words = stem.replace(/[-_]+/g, " ").trim().split(" ").map(w => (/^(ein|llc|irs|ssn|itin|sba|fda|usda|dba|w9|w2)$/i.test(w) || /^[a-z]+\d+[a-z\d]*$/i.test(w) ? w.toUpperCase() : w)).join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
