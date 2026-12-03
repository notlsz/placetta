/* The last part of a storage key, from a file's own name.

   Supabase Storage takes only ASCII letters, digits and a few marks in a key, and answers "Invalid key" to anything
   else. A name in Chinese, with an accent or with an emoji is an ordinary name for the people Placetta is built for,
   so it must never reach the key. The name a person sees is the document row's `name`, which keeps every character;
   this is only where the bytes are kept.

   Used by every upload that names its key after a file: the browser (src/cloud/api.ts) and the server functions that
   save an attachment (agent-run, odelia-mail, _shared/odelia_db.ts). One function, so they can't drift apart again. */

/** A short stable mark of the original name (FNV-1a), so two names that lose different characters stay different. */
const mark = (s: string) => { let h = 0x811c9dc5; for (const ch of s) { h ^= ch.codePointAt(0)!; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, "0").slice(0, 6); };

/** `Placetta-客户介绍-v101.pdf` becomes `Placetta-v101-3fa9c1.pdf`: what ASCII the name has, a mark when anything was
 *  dropped, and its extension. Never empty, never more than 100 characters, always `[A-Za-z0-9._-]`. */
export function storageName(name: string): string {
  const n = String(name ?? "").trim(), dot = n.lastIndexOf(".");
  const rawBase = dot > 0 ? n.slice(0, dot) : n, rawExt = dot > 0 ? n.slice(dot + 1) : "";
  const ext = /^[A-Za-z0-9]{1,10}$/.test(rawExt) ? rawExt.toLowerCase() : "";
  const plain = (ext ? rawBase : n).normalize("NFKD").replace(/[̀-ͯ]/g, "");
  const base = plain.replace(/[^A-Za-z0-9._-]+/g, "_").replace(/_*-_*/g, "-").replace(/_+/g, "_").replace(/-+/g, "-").replace(/^[._-]+|[._-]+$/g, "").slice(0, 80);
  // anything other than spaces and plain punctuation lost on the way: mark it, so 报告.pdf and 合同.pdf are two keys
  const lost = /[^\x20-\x7e]/.test(plain);
  return (base || "file") + (lost ? "-" + mark(n) : "") + (ext ? "." + ext : "");
}
