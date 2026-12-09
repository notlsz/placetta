// The screens in 32 more languages (site/locale.js, scripts/i18n-catalog.mjs, functions/i18n): which languages, how a
// batch of the catalog's English templates is put to the translate role, and what comes back is checked before it's
// kept. Pure: no database, no network, so it's tested on its own (ui_i18n_test.ts).

/** The languages the screens are translated into: src/langs.ts's 35 less English and the two Chinese: 32 (their own
 *  dictionaries). The name is what the model is told, with the regional variant that decides spelling and words. */
export const UI_LANGS: Record<string, string> = {
  am: "Amharic", ar: "Modern Standard Arabic", bn: "Bangla (Bengali)", bho: "Bhojpuri", da: "Danish", nl: "Dutch",
  fil: "Filipino (Tagalog)", fi: "Finnish", "fr-FR": "French as written in France", "de-DE": "German as written in Germany",
  gu: "Gujarati", ha: "Hausa", "hi-IN": "Hindi as written in India", "id-ID": "Indonesian", "it-IT": "Italian",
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
    "These are buttons, menu items, labels, headings, short notes and sentences on screen. Write what a native product writer for that market would put there: short, plain, natural, polite and professional, the way the best local apps and government portals word it. Buttons and menu items stay short (a verb or a noun, as that language's apps do).",
    "Use the standard legal and government terms of that language for licenses, permits, filings, agencies, fees and renewals.",
    "Placeholders like {0}, {1} stand for a number, a date or a name: keep every one exactly as written, once each, placed where that language's grammar needs it.",
    `Keep unchanged: ${KEEP}.`,
    "Keep the punctuation conventions of that language. Never add quotes, notes, explanations or markdown.",
    'Answer with one JSON object only: the same keys, each with its translation as a string. Example: {"k1": "…", "k2": "…"}',
  ].join("\n");
  return { system, user: JSON.stringify(Object.fromEntries(batch)) };
}

const slots = (s: string) => (s.match(/\{\d+\}/g) ?? []).sort().join(",");

/** A translation is kept only when it is a string, isn't empty or far too long, has exactly the source's placeholders,
 *  and carries no markup or quoting the model added. */
export function acceptable(src: string, out: unknown): out is string {
  if (typeof out !== "string") return false;
  const t = out.trim();
  if (!t || t.length > src.length * 4 + 40) return false;
  if (slots(t) !== slots(src)) return false;
  if (/[<>]/.test(t) && !/[<>]/.test(src)) return false;
  if (/^```|^["“«].*["”»]$/.test(t) && !/^["“«]/.test(src)) return false;
  return true;
}

/** The model's answer as key to translation, each checked against its source; anything else is dropped. */
export function readAnswer(text: string, batch: [string, string][]): Record<string, string> {
  const at = text.indexOf("{"), end = text.lastIndexOf("}");
  if (at < 0 || end <= at) return {};
  let got: Record<string, unknown>;
  try { got = JSON.parse(text.slice(at, end + 1)); } catch { return {}; }
  const out: Record<string, string> = {};
  for (const [k, src] of batch) if (acceptable(src, got[k])) out[k] = (got[k] as string).trim();
  return out;
}

/** The text of an Anthropic-format message (what callModel returns, whichever vendor answered). */
export const messageText = (data: Record<string, unknown> | undefined): string =>
  Array.isArray(data?.content) ? (data!.content as { type?: string; text?: string }[]).filter(b => b.type === "text").map(b => b.text ?? "").join("") : "";
