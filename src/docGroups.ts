import { B, type Bi } from "./bi";
import type { Application, Doc, Store } from "./model";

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
  if (/\s/.test(stem) || !/[-_]/.test(stem)) return stem === stem.toLowerCase() ? stem.charAt(0).toUpperCase() + stem.slice(1) : stem;
  // an agency's code reads in capitals: "ein-confirmation-cp575" is "EIN confirmation CP575"
  const words = stem.replace(/[-_]+/g, " ").trim().split(" ").map(w => (/^(ein|llc|irs|ssn|itin|sba|fda|usda|dba|w9|w2)$/i.test(w) || /^[a-z]+\d+[a-z\d]*$/i.test(w) ? w.toUpperCase() : w)).join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/* ------------------------------ the catalog: documents sorted into shelves ------------------------------ *
 * Documents puts each document on a shelf by itself, with no one filing them: by what it's for (the purpose), by the
 * agency it's for or from, or by the store it belongs to. The way Notion groups a database by a property and Apple
 * Files groups by kind: one choice, every file under exactly one heading (Dec 3, 2026, the founder's ask). */

export type CatalogBy = "purpose" | "agency" | "store" | "none";
export type Shelf = { key: string; label: Bi; groups: DocGroup[] };

/** What a document is for, in the order the shelves are shown. The first whose words appear in the document's licence
 *  (its name, agency and form), or for a file with no licence its own name, wins. */
const PURPOSES: { key: string; label: Bi; re: RegExp }[] = [
  { key: "alcohol", label: B("Alcohol", "酒类"), re: /liquor|alcohol|\babc\b|\bsla\b|\bttb\b|beer|wine|spirits/i },
  { key: "food", label: B("Food and health", "食品与卫生"), re: /food|health|kitchen|sanitar|handler|\bdeh\b|restaurant permit|food protection|fda food/i },
  { key: "people", label: B("Employer and staff", "雇主与员工"), re: /employer(?! identification)|payroll|\bedd\b|\bde ?1\b|workers'? comp|unemployment|\bwages?\b|labou?r|\btwc\b|\bwcb\b|\bi-?9\b/i },
  { key: "building", label: B("Building and signs", "建筑与招牌"), re: /sign|awning|building|plan check|plan review|occupancy|\bfire\b|zoning|construction|electrical|plumb|hazard|\bcupa\b|build-?out|alteration|finish/i },
  { key: "trade", label: B("Import and products", "进口与产品"), re: /customs|\bcbp\b|import|\bbond\b|prior notice|\bcpsc\b|conformity|cosmetic|mocra|trademark|uspto|\bfda\b|facility registration/i },
  { key: "company", label: B("Company and tax", "公司与税务"), re: /\bein\b|employer identification|\bllc\b|articles|statement of information|incorporat|formation|franchise tax|sales tax|seller'?s permit|sellers permit|certificate of authority|business tax|tax registration|\bdba\b|assumed name|fictitious|boir|beneficial owner|\birs\b|ss-?4|5472|itin|w-?7|\bvat\b|trade licen|commercial registration|tax id|operating agreement/i },
  { key: "property", label: B("Lease and premises", "租约与场地"), re: /lease|landlord|storefront|premises|photos?|insurance|deed|floor plan|site plan/i },
];
const OTHER: Shelf["label"] = B("Other files", "其他文件");

/** The shelf a document sits on by purpose. */
export function purposeOf(d: Doc, app?: Application): { key: string; label: Bi } {
  const text = app ? [app.name.en, app.agency.en, app.form?.en ?? "", d.name].join(" ") : d.name.replace(/[-_]+/g, " ");
  return PURPOSES.find(p => p.re.test(text)) ?? { key: "other", label: OTHER };
}

/** The documents on their shelves. by "none": one shelf, unlabelled. Empty shelves are never shown; within a shelf the
 *  documents keep their order (newest first). */
export function catalog(groups: DocGroup[], by: CatalogBy, apps: Application[], stores: Store[] = []): Shelf[] {
  if (by === "none" || !groups.length) return groups.length ? [{ key: "all", label: B("All documents", "全部文件"), groups }] : [];
  const appOf = (d: Doc) => (d.app ? apps.find(a => a.id === d.app) : undefined);
  const shelves = new Map<string, Shelf>();
  const put = (key: string, label: Bi, g: DocGroup) => { const s = shelves.get(key) ?? { key, label, groups: [] }; s.groups.push(g); shelves.set(key, s); };
  for (const g of groups) {
    const app = appOf(g.head);
    if (by === "purpose") { const p = purposeOf(g.head, app); put(p.key, p.label, g); }
    else if (by === "agency") {
      if (app) put("a:" + app.agency.en.toLowerCase(), app.agency, g);
      else put("~you", g.head.by === "you" ? B("Your own files", "您自己的文件") : B("No agency", "无对应机构"), g);
    } else {
      const st = app ? stores.find(s => (s.apps ?? []).includes(app.id)) : undefined;
      if (st) put("s:" + st.id, st.name, g);
      else put("~all", B("The whole business", "整个企业"), g);
    }
  }
  const out = [...shelves.values()];
  const order = (s: Shelf) => {
    if (by === "purpose") { const i = PURPOSES.findIndex(p => p.key === s.key); return i < 0 ? PURPOSES.length : i; }
    if (by === "store") { const i = stores.findIndex(x => "s:" + x.id === s.key); return i < 0 ? stores.length : i; }
    return s.key.startsWith("~") ? 1 : 0;
  };
  return out.sort((a, b) => order(a) - order(b) || (by === "agency" ? a.label.en.localeCompare(b.label.en) : 0));
}

/** Which ways to sort this account's documents make sense: by store only with two or more stores, by agency only when
 *  the documents come from two or more agencies. */
export function catalogChoices(groups: DocGroup[], apps: Application[], stores: Store[] = []): CatalogBy[] {
  const agencies = new Set(groups.map(g => apps.find(a => a.id === g.head.app)?.agency.en).filter(Boolean));
  return ["purpose", ...(agencies.size > 1 ? ["agency" as const] : []), ...(stores.length > 1 ? ["store" as const] : []), "none"];
}
