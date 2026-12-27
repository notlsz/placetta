/* The answers a fill button carries (./fillPage.ts), from what the person approved or told us, and the bookmark itself.
   Never a passport number, a Social Security number, an account or a password: those lines are left out here, and the
   page's own boxes for them are never typed in. */
import { conceptOfLabel, shaped } from "./forms/draft";
import { CONCEPTS, type Concept } from "./forms/meaning";
import { SECRET_LABEL } from "./placettaFill";
import type { Kit } from "./fillPage";

export type { Kit } from "./fillPage";
type Line = { id?: string; label: { en: string; zh: string }; value: string };
/** How long a button works: a person's answers don't stay in a browser's bookmarks for good. */
export const FILL_DAYS = 14;
const until = (now: number) => now + FILL_DAYS * 864e5;
const PARTS: Record<string, string[]> = { address: ["", "street", "streetno", "city", "state", "zip", "statezip", "citystatezip"], name: ["", "first", "last", "mi"], phone: ["", "phone1", "phone2", "phone3"], date: ["", "date"] };
const blank = (v: string) => !v.trim() || /^(-|—|tbd|n\/a|unknown)$/i.test(v.trim());

/** A business's filing: each approved line under what it means and every part of it a site may ask for by itself (the
 *  street, the city, a first name), and the lines only this form asks in their own words. */
export function filingKit(fields: Line[], lang: "en" | "zh", now = Date.now()): Kit {
  // a visa filed from the app: its lines are the traveler's (src/visas/prepare.ts), whatever else is on the card
  if (fields.some(f => /^vp_/.test(f.id ?? ""))) return visaKit(fields.map(f => ({ id: f.id ?? "", value: f.value ?? "" })), "", lang, now);
  const by: Record<string, string> = {}, lines: Kit["lines"] = [];
  for (const f of fields) {
    const v = f.value ?? ""; if (blank(v) || SECRET_LABEL.test(f.label.en) || SECRET_LABEL.test(f.label.zh)) continue;
    const c = conceptOfLabel(f.id ?? f.label.en, f.label.en) as Concept | null;
    if (c) for (const p of PARTS[CONCEPTS[c].kind] ?? [""]) { const part = shaped(c, p, v, { name: "", kind: "box" }), k = `${c}|${p === "date" ? "" : p}`; if (part && !by[k]) by[k] = part; }
    lines.push({ q: [f.label.en, f.label.zh].filter(Boolean), v: v.trim() });
  }
  return { by, lines, lang, until: until(now) };
}
/** A traveler's visa: the lines Odelia answered (src/visas/prepare.ts), and their passport's country for its lists. */
export function visaKit(lines: { id: string; value: string }[], country: string, lang: "en" | "zh", now = Date.now()): Kit {
  return { by: Object.fromEntries(lines.filter(l => l.value && l.id !== "vp_passport").map(l => [l.id, l.value])), lines: [], country: country.toUpperCase(), lang, until: until(now), visa: true };
}
/** The bookmark: the page's script (site/fill-page.js) with these answers in it. It asks nothing of the network, so a
 *  site that lets no other site in still runs it, and the answers go nowhere but the page the person is on. */
export const fillBookmark = (code: string, kit: Kit): string => "javascript:" + `void(()=>{window.__placettaKit=${JSON.stringify(kit)};${code.trim()}})()`
  // only what an address can't hold is escaped: Firefox keeps no bookmark over 64 KB, and escaping every bracket took it to 71
  .replace(/[%#"<>`\s]|[^\x00-\x7f]+/g, encodeURIComponent);
