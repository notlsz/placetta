// Government mail in the customer's own inbox: which senders count as a government's, what a document in it is, which
// links in it are the agency's own download, and how each file is named and deduplicated. Pure; the sweep that reads the
// mailbox and saves the files is integrations/inbox_docs.ts. Tested in gov_mail_test.ts.
//
// What it copies: Stripe Atlas and Doola keep a company's formation papers in one place, but only the ones they filed.
// Here every paper a government sends the business lands in Placetta, whoever filed it: the stamped articles, the EIN
// notice, a license, a deficiency letter, a tax account letter, in any country.
//
// The rules, so nothing that isn't a government's is ever saved as one:
//   - The sender's domain is a government's: one of the government name spaces below (.gov, gov.hk, gov.cn, gouv.fr,
//     gob.mx, go.jp, gc.ca ...) or an agency domain Placetta's destinations name (sunbiz.org, Florida's own). A domain
//     that only contains one ("gov.hk.example.com") is not.
//   - And the message is signed by that domain (DKIM, checked here against the domain's own key: _shared/dkim.ts).
//     Forwarded or rewritten mail fails that and is not saved; the owner is told how many were skipped.
//   - A link is followed only to a government host, over https, to a file that says it is a PDF.

/** The government name spaces, each as the end of a domain. The country ones are "<label>.<two letters>". */
const GOV_SUFFIX: RegExp[] = [
  /(^|\.)(gov|mil)$/,                                       // the United States' federal domains
  /(^|\.)(al|ak|az|ar|ca|co|ct|de|dc|fl|ga|hi|id|il|in|ia|ks|ky|la|me|md|ma|mi|mn|ms|mo|mt|ne|nv|nh|nj|nm|ny|nc|nd|oh|ok|or|pa|ri|sc|sd|tn|tx|ut|vt|va|wa|wv|wi|wy)\.us$/,   // a US state's own (sos.state.ny.us)
  /(^|\.)(gov|govt|gouv|gob|gub)\.[a-z]{2}$/,             // gov.hk, gov.mo, gov.cn, gov.uk, govt.nz, gob.mx
  /(^|\.)go\.(jp|kr|th|id|ke|tz|ug|cr|ci|ug)$/, /(^|\.)gc\.ca$/, /(^|\.)gv\.at$/,   // the countries whose government space is "go" (Japan, Korea ...)
  /(^|\.)gouv\.fr$/, /(^|\.)bund\.de$/, /(^|\.)admin\.ch$/, /(^|\.)canada\.ca$/, /(^|\.)europa\.eu$/,
  /(^|\.)government\.(bg|ru|se|nl)$/, /(^|\.)regjeringen\.no$/, /(^|\.)overheid\.nl$/, /(^|\.)belgium\.be$/,
];

const domainOf = (addr: string) => (/([a-z0-9.-]+\.[a-z]{2,})\s*>?\s*$/i.exec(String(addr ?? "").trim().toLowerCase().replace(/^.*@/, ""))?.[1] ?? "").replace(/\.$/, "");
export const senderDomain = domainOf;

/** A government's domain: in a government name space, or one of the agency domains Placetta's destinations name. */
export function isGovernment(domain: string, agencies: Iterable<string> = []): boolean {
  const d = domain.toLowerCase().replace(/^www\./, "");
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)) return false;
  if (GOV_SUFFIX.some((r) => r.test(d))) return true;
  for (const a of agencies) { const x = a.toLowerCase(); if (d === x || d.endsWith(`.${x}`)) return true; }
  return false;
}

/** Hosts that carry many agencies' pages, or anyone's: never a government's by themselves. */
const SHARED = /(accela\.com|govos\.com|formstack\.com|jotform\.com|gmail\.com|outlook\.com|hotmail\.com|qq\.com|163\.com|govdelivery\.com|granicus\.com|salesforce\.com|force\.com|amazonaws\.com|sendgrid\.net|mailchimp\.com)$/;
/** Agency domains from destinations (agencyDomains over DEST): the shared hosts taken out. */
export const agencyList = (domains: Iterable<string>) => [...new Set([...domains].map((d) => d.toLowerCase().replace(/^www\./, "")).filter((d) => d && !SHARED.test(d) && !/^\d/.test(d)))];

/* ------------------------------ what the document is ------------------------------ */

export type DocKind = "formation" | "ein" | "license" | "tax" | "report" | "notice" | "receipt" | "other";
const KINDS: [DocKind, RegExp][] = [
  // a notice outranks the paper it is about: "your articles were rejected" is a notice, not the articles
  ["notice", /\b(deficien\w*|reject\w*|denied|denial|request for (additional )?information|correction|notice of|delinquen\w*|penalt\w*|revoked|forfeit\w*)\b|补正|驳回|不予|通知书|催告/i],
  ["ein", /\b(employer identification number|EIN|CP ?575|147C|SS-4)\b/i],
  ["formation", /\b(certificate of (formation|incorporation|organi[sz]ation|good standing|status|existence|registration)|articles of (organi[sz]ation|incorporation|association)|certificate of authority|filed[- ]stamped|endorsed[- ]filed|business registration certificate|incorporation form|NNC1)\b|营业执照|设立登记|公司注册证明书|公司註冊證明書|商業登記證|商业登记证|法人登記|商業登記/i],
  ["tax", /\b(seller'?s permit|sales tax|tax (account|registration|id)|withholding|VAT|GST|franchise tax|unemployment insurance account)\b|税务登记|稅務|增值税|纳税人/i],
  ["license", /\b(licen[cs]e|permit|certificate of occupancy|approval letter)\b|许可证|許可證|牌照|执照|執照/i],
  ["report", /\b(annual (report|return|list)|statement of information|biennial|renewal)\b|年报|年報|周年申報/i],
  ["receipt", /\b(receipt|payment (confirmation|received)|order confirmation|invoice|transaction)\b|收据|收據|回执|回執/i],
];
/** What a government's file is, from its name first, then the mail's subject and text. */
export function docKind(name: string, subject: string, text = ""): DocKind {
  for (const where of [name.replace(/[_-]+/g, " "), subject, text.slice(0, 3000)]) {
    const hit = KINDS.find(([, r]) => r.test(where));
    if (hit) return hit[0];
  }
  return "other";
}

export const KIND_LABEL: Record<DocKind, { en: string; zh: string }> = {
  formation: { en: "Formation papers", zh: "公司设立文件" }, ein: { en: "EIN notice", zh: "EIN 通知" },
  license: { en: "License or permit", zh: "许可证" }, tax: { en: "Tax account", zh: "税务登记" },
  report: { en: "Annual report", zh: "年报" }, notice: { en: "Notice from the agency", zh: "机构通知" },
  receipt: { en: "Receipt", zh: "收据" }, other: { en: "From the agency", zh: "机构文件" },
};

/* ------------------------------ which files ------------------------------ */

/** The types the documents bucket takes (20261016114500_security_hardening.sql), with their extensions. */
const TYPES: Record<string, string> = {
  "application/pdf": "pdf", "image/jpeg": "jpg", "image/png": "png", "image/tiff": "tif", "image/heic": "heic",
  "application/msword": "doc", "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.ms-excel": "xls", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
};
const BY_EXT: Record<string, string> = Object.fromEntries(Object.entries(TYPES).map(([m, e]) => [e, m]));
BY_EXT.jpeg = "image/jpeg"; BY_EXT.tiff = "image/tiff";
export const MAX_FILE = 25 * 1024 * 1024;

/** The file's type as saved, or null when it isn't a document: a logo, a signature file, a calendar invite, a script. */
export function fileType(name: string, mime: string, size: number): string | null {
  const ext = /\.([a-z0-9]{2,5})$/i.exec(name)?.[1]?.toLowerCase() ?? "";
  const m = mime.toLowerCase().split(";")[0].trim();
  // a generic type is read from the name; a named type must agree with the name when the name has one we know
  const type = TYPES[m] ? m : (m === "application/octet-stream" || m === "application/x-pdf" || !m) ? BY_EXT[ext] ?? null : null;
  if (!type) return null;
  if (ext && BY_EXT[ext] && BY_EXT[ext] !== type && !(type === "image/jpeg" && ext === "jpeg")) return null;
  if (size <= 0 || size > MAX_FILE) return null;
  // images under 20 KB are a seal, a logo or a spacer in the mail's design, not a scan
  if (type.startsWith("image/") && size < 20_000) return null;
  return type;
}

/** The file really is what its type says: a PDF starts %PDF, a PNG and a JPEG with their signatures, Office with a zip. */
export function sniffOk(type: string, b: Uint8Array): boolean {
  const at = (sig: number[]) => sig.every((x, i) => b[i] === x);
  if (type === "application/pdf") return at([0x25, 0x50, 0x44, 0x46]);
  if (type === "image/png") return at([0x89, 0x50, 0x4e, 0x47]);
  if (type === "image/jpeg") return at([0xff, 0xd8, 0xff]);
  if (type === "image/tiff") return at([0x49, 0x49, 0x2a, 0]) || at([0x4d, 0x4d, 0, 0x2a]);
  if (/openxmlformats/.test(type)) return at([0x50, 0x4b, 3, 4]);
  if (type === "application/msword" || type === "application/vnd.ms-excel") return at([0xd0, 0xcf, 0x11, 0xe0]);
  return type === "image/heic";
}

/** A name the owner recognizes, safe as a storage key: the agency's own file name, else the kind and the day. */
export function fileName(name: string, kind: DocKind, day: string, type: string): string {
  const ext = TYPES[type] ?? "pdf";
  const base = name.replace(/[\r\n\t]/g, " ").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/\s+/g, " ").trim().slice(0, 100);
  const generic = !base || /^(attachment|document|file|scan|image|untitled|noname)\d*$/i.test(base);
  return `${generic ? `${KIND_LABEL[kind].en} ${day}` : base}.${ext}`;
}
export const storageKey = (name: string) => name.replace(/[^\w.-]+/g, "_").slice(0, 120);

export async function sha256Hex(b: Uint8Array): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", b as BufferSource));
  return [...d].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/* ------------------------------ links to the agency's own copy ------------------------------ */

/** The https links in a government's mail that lead to a document on a government host: the certificate's download, the
 *  filed articles. Never a link to anywhere else, and at most five. */
export function docLinks(text: string, html: string | null, agencies: Iterable<string> = []): string[] {
  const found = new Set<string>();
  const src = `${text}\n${(html ?? "").replace(/&amp;/g, "&")}`;
  for (const m of src.matchAll(/https:\/\/[^\s"'<>()\]]+/gi)) {
    let u: URL;
    try { u = new URL(m[0].replace(/[.,;:!?]+$/, "")); } catch { continue; }
    if (u.protocol !== "https:" || u.username || u.password || (u.port && u.port !== "443")) continue;
    if (!isGovernment(u.hostname, agencies)) continue;
    const path = `${u.pathname}${u.search}`.toLowerCase();
    if (!/\.pdf$|download|document|certificate|getdoc|viewdoc|image|copy|filing/.test(path)) continue;
    found.add(u.toString());
    if (found.size >= 5) break;
  }
  return [...found];
}

/* ------------------------------ how far back, and how much at a time ------------------------------ */

/** The first sweep reaches back two years, so papers that came before Placetta are in it too. */
export const BACKFILL_DAYS = 730;
/** Each sweep reads one window of the mailbox, oldest first, and moves the cursor to its end. */
export const WINDOW_DAYS = 15;
export function nextWindow(cursor: string, now: number): { from: number; to: number; done: boolean } {
  const from = Date.parse(cursor);
  const to = Math.min(now, from + WINDOW_DAYS * 864e5);
  return { from, to, done: to >= now - 60_000 };
}

/** Gmail's search for a window: government senders, by their name spaces (local checks still decide). */
export function gmailQuery(from: number, to: number, agencies: string[] = []): string {
  const s = (ms: number) => Math.floor(ms / 1000);
  const who = [".gov", ".mil", ".us", "gov.", "gouv.", "gob.", "go.jp", "go.kr", "govt.nz", "gc.ca", "canada.ca", "europa.eu", "admin.ch", "bund.de", ...agencies.slice(0, 20)];
  return `after:${s(from)} before:${s(to)} {${who.map((w) => `from:${w}`).join(" ")}}`;
}
