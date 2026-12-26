// The screens in 32 more languages (site/locale.js, scripts/i18n-catalog.mjs, functions/i18n): which languages, how a
// batch of the catalog's English templates is put to the translate role, and what comes back is checked before it's
// kept. Pure: no database, no network, so it's tested on its own (ui_i18n_test.ts).

/** The languages the screens are translated into: src/langs.ts's 35 less English and the two Chinese: 32 (their own
 *  dictionaries). The name is what the model is told, with the regional variant that decides spelling and words. */
export const UI_LANGS: Record<string, string> = {
  am: "Amharic", ar: "Modern Standard Arabic", bn: "Bangla (Bengali)", bho: "Bhojpuri", da: "Danish", nl: "Dutch",
  fil: "Filipino (Tagalog)", fi: "Finnish", "fr-FR": "French as written in France", "de-DE": "German as written in Germany",
  el: "Greek", gu: "Gujarati", ha: "Hausa", "hi-IN": "Hindi as written in India", "id-ID": "Indonesian", "it-IT": "Italian",
  "ja-JP": "Japanese", kn: "Kannada", "ko-KR": "Korean as written in South Korea", ml: "Malayalam", mr: "Marathi",
  nb: "Norwegian Bokmål", "pt-BR": "Brazilian Portuguese", ru: "Russian", "es-419": "Latin American Spanish (as written in Mexico)",
  "es-ES": "Spanish as written in Spain", sw: "Swahili", sv: "Swedish", ta: "Tamil", te: "Telugu", th: "Thai", tr: "Turkish",
  vi: "Vietnamese",
};

/** Names and terms that stay as they are in every language. */
const KEEP = "Placetta, Odelia, 快哉, the names of US and other agencies when written as acronyms (IRS, EIN, LLC, DBA, COI, SBA, FDA, TTB, ABC, TABC, DOHMH, CDTFA, EDD, USCIS, ICE, OSHA), form numbers (SS-4, I-9, W-9), file types (PDF, CSV, XLSX), product names (Slack, Lark, WeChat, WhatsApp, Stripe, Google, Microsoft, Toast, Square, Shopify), email addresses, web addresses, and units and currency signs";

/** The request for one batch: a system prompt and the templates as a JSON object, key to English. */
export function translateRequest(lang: string, batch: [string, string][]): { system: string; user: string } {
  const name = UI_LANGS[lang];
  const system = [
    `You translate the user interface of Placetta, a compliance product that gets businesses their licenses, permits and filings with government agencies. Translate every value into ${name}.`,
    `Write every value in ${name} only, in its own script. Place names (Chinese cities and provinces included) are written the way ${name} writes them, never in Chinese characters${lang === "ja-JP" ? " unless Japanese writes them so" : ""}.`,
    "These are buttons, menu items, labels, headings, short notes and sentences on screen. Write what a native product writer for that market would put there: short, plain, natural, polite and professional, the way the best local apps and government portals word it. Buttons and menu items stay short (a verb or a noun, as that language's apps do).",
    "Use the standard legal and government terms of that language for licenses, permits, filings, agencies, fees and renewals.",
    "Placeholders like {0}, {1} stand for a number, a date or a name: keep every one exactly as written, once each, placed where that language's grammar needs it.",
    `Keep unchanged: ${KEEP}.`,
    "Keep the punctuation conventions of that language. Never add quotes, notes, explanations or markdown.",
    'Answer with one JSON object only: the same keys, each with its translation as a string. Example: {"k1": "…", "k2": "…"}',
  ].join("\n");
  return { system, user: JSON.stringify(Object.fromEntries(batch)) };
}

export const BATCH = 60;
// a batch is also held to a length of English: a language written in its own script takes several times the tokens,
// and a batch of the privacy policy's paragraphs ran past the answer's limit, so its JSON was cut off and all 60 lost
// (Amharic and Bengali, 2026-12-10)
const LATIN = new Set(["da", "nl", "fil", "fi", "fr-FR", "de-DE", "ha", "id-ID", "it-IT", "nb", "pt-BR", "es-419", "es-ES", "sw", "sv", "tr", "vi"]);
const budget = (lang: string) => LATIN.has(lang) ? 6000 : 2500;
export function batchesOf(lang: string, items: [string, string][]): [string, string][][] {
  const out: [string, string][][] = []; let cur: [string, string][] = [], len = 0;
  for (const it of items) {
    if (cur.length && (cur.length >= BATCH || len + it[1].length > budget(lang))) { out.push(cur); cur = []; len = 0; }
    cur.push(it); len += it[1].length;
  }
  if (cur.length) out.push(cur);
  return out;
}

const slots = (s: string) => (s.match(/\{\d+\}/g) ?? []).sort().join(",");

/** The script each language is written in, where it isn't the Latin alphabet: a translation into one of these with
 *  letters but none of its script is in another language (on 2026-12-09, 57 Arabic translations came back in Chinese). */
const SCRIPT: Record<string, RegExp> = {
  ar: /[\u0600-\u06FF]/, am: /[\u1200-\u137F]/, bn: /[\u0980-\u09FF]/, bho: /[\u0900-\u097F]/, gu: /[\u0A80-\u0AFF]/,
  "hi-IN": /[\u0900-\u097F]/, mr: /[\u0900-\u097F]/, "ja-JP": /[\u3040-\u30FF\u4E00-\u9FFF]/, kn: /[\u0C80-\u0CFF]/,
  "ko-KR": /[\uAC00-\uD7AF\u1100-\u11FF]/, ml: /[\u0D00-\u0D7F]/, ru: /[\u0400-\u04FF]/, ta: /[\u0B80-\u0BFF]/,
  te: /[\u0C00-\u0C7F]/, th: /[\u0E00-\u0E7F]/, el: /[\u0370-\u03FF]/,
};
const HAN = /[\u4E00-\u9FFF]/;

/** A translation is kept only when it is a string, isn't empty or far too long, has exactly the source's placeholders,
 *  carries no markup or quoting the model added, and is written in the language's own script: no Chinese characters
 *  the English didn't have (Japanese aside), and for a language with its own script, some of it unless the value is
 *  the source kept as it is (a name). */
export function acceptable(src: string, out: unknown, lang?: string): out is string {
  if (typeof out !== "string") return false;
  const t = out.trim();
  if (lang && lang !== "ja-JP" && HAN.test(t) && !HAN.test(src)) return false;
  if (lang && SCRIPT[lang] && t !== src.trim() && /\p{L}/u.test(t) && !SCRIPT[lang].test(t)) return false;
  if (!t || t.length > src.length * 4 + 40) return false;
  if (slots(t) !== slots(src)) return false;
  if (/[<>]/.test(t) && !/[<>]/.test(src)) return false;
  if (/^```|^["“«].*["”»]$/.test(t) && !/^["“«]/.test(src)) return false;
  return true;
}

/** The model's answer as key to translation, each checked against its source; anything else is dropped. */
export function readAnswer(text: string, batch: [string, string][], lang?: string): Record<string, string> {
  const at = text.indexOf("{"), end = text.lastIndexOf("}");
  if (at < 0 || end <= at) return {};
  let got: Record<string, unknown>;
  try { got = JSON.parse(text.slice(at, end + 1)); } catch { return {}; }
  const out: Record<string, string> = {};
  for (const [k, src] of batch) if (acceptable(src, got[k], lang)) out[k] = (got[k] as string).trim();
  return out;
}

/** The text of an Anthropic-format message (what callModel returns, whichever vendor answered). */
export const messageText = (data: Record<string, unknown> | undefined): string =>
  Array.isArray(data?.content) ? (data!.content as { type?: string; text?: string }[]).filter(b => b.type === "text").map(b => b.text ?? "").join("") : "";
