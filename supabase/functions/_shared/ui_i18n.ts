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

/** Where a line of the website stands: its page, the lines right before and after it, and a note on a line that can be
 *  read two ways (scripts/i18n-catalog.mjs, contexts; scripts/i18n-notes.json). A line of the app or a guide has none. */
export type About = { on?: string; before?: string; after?: string; note?: string } | undefined;

/** Words with two meanings, and the one Placetta means. Each is here because a language got it wrong (docs/LESSONS.md,
 *  2026-12-26: Japanese read "You're not." as "No, that's wrong.", "Press one." as the digit 1, and "Half the fee is due
 *  only if returns fall" the other way round). */
const WORDS = [
  "to file, a filing: to submit an application or form to a government agency",
  "a return, returned, comes back: an application the agency sends back to the applicant to be corrected (never a refund, a yield or a tax return)",
  "a plan: the list of licenses and permits a store needs, in order; only \"store plan\", or a plan with a price a month, is a subscription",
  "to open: to open a business to customers. a store: a shop",
  "a register: the cash register customers pay at. a counter: where the public is served",
  "a sign: a printed notice, or the board with a shop's name over its door",
  "an inspector: a government official who comes to check a business",
  "Press one, Tap one: press one of the things shown, never the digit 1",
  "live: up and running. credits: service credits, not a loan",
  "an executive order of a mayor or a governor: that office's own order, not a president's",
].join("; ");

/** What a translation may never change. */
const SAME = [
  "Say exactly what the English says: the same promise, the same condition (only if, until, unless), who pays, how much and when. Never add, drop or soften one.",
  "Never add \"per month\" or \"per year\" to a price that doesn't say so, and never leave it out where it does.",
  "Never convert a currency or a unit. Every number stays the number it is.",
  "911 is the emergency number in the United States, where the reader is: it stays 911, never another country's number.",
].join(" ");

const placed = (batch: [string, unknown][], about?: (key: string) => About) =>
  about ? Object.fromEntries(batch.map(([k]) => [k, about(k)]).filter((x): x is [string, NonNullable<About>] => !!x[1])) : {};

/** The request for one batch: a system prompt and the templates as a JSON object, key to English. With `about`, where
 *  each line stands follows, so a headline cut in two or a word with two meanings is read as it is meant. */
export function translateRequest(lang: string, batch: [string, string][], about?: (key: string) => About): { system: string; user: string } {
  const name = UI_LANGS[lang], where = placed(batch, about), some = Object.keys(where).length > 0;
  const system = [
    `You translate the website and the user interface of Placetta, a compliance product that gets businesses their licenses, permits and filings with government agencies. Translate every value into ${name}.`,
    `Write every value in ${name} only, in its own script. Place names (Chinese cities and provinces included) are written the way ${name} writes them, never in Chinese characters${lang === "ja-JP" ? " unless Japanese writes them so" : ""}.`,
    "These are buttons, menu items, labels, headings, short notes and sentences on screen. Write what a native product writer for that market would put there: short, plain, natural, polite and professional, the way the best local apps and government portals word it. Buttons and menu items stay short (a verb or a noun, as that language's apps do).",
    SAME,
    `What these words mean here: ${WORDS}.`,
    "Use the standard legal and government terms of that language for licenses, permits, filings, agencies, fees and renewals.",
    "Placeholders like {0}, {1} stand for a number, a date or a name: keep every one exactly as written, once each, placed where that language's grammar needs it.",
    `Keep unchanged: ${KEEP}.`,
    "Keep the punctuation conventions of that language. Never add quotes, notes, explanations or markdown.",
    ...(some ? ["After the lines comes where some of them stand: the page, the line right before, the line right after, a note on what is meant. Never translate that part; use it. Lines that follow each other may be one headline cut in two: translate each half so that they read as one, in that order."] : []),
    'Answer with one JSON object only: the same keys, each with its translation as a string. Example: {"k1": "…", "k2": "…"}',
  ].join("\n");
  return { system, user: JSON.stringify(Object.fromEntries(batch)) + (some ? `\n\nWhere they stand (not to be translated):\n${JSON.stringify(where)}` : "") };
}

/** The request that has a second model read a batch again beside the English: it answers only with the lines to change. */
export function proofRequest(lang: string, batch: [string, string][], got: Record<string, string>, about?: (key: string) => About): { system: string; user: string } {
  const name = UI_LANGS[lang];
  const system = [
    `You are a native ${name} editor. You check the website of Placetta, a compliance product that gets businesses their licenses, permits and filings with government agencies, before it is published. For each key you get the English (en), its ${name} translation (tr), and where the line stands: its page (on), the line right before (before), the line right after (after), a note on what is meant (note).`,
    `${SAME} What these words mean here: ${WORDS}.`,
    `Change a line when it says something else than the English, when a reader could misunderstand it, when two halves of a headline don't read as one in that order, or when no ${name} company would write it that way. Leave a good line alone, even if you would have worded it differently.`,
    `Placeholders like {0}, {1} stay, once each. Keep unchanged: ${KEEP}.`,
    `Answer with one JSON object only: the keys of the lines you changed, each with the whole corrected line in ${name}. When every line is right, answer {}.`,
  ].join("\n");
  return { system, user: JSON.stringify(Object.fromEntries(batch.filter(([k]) => got[k]).map(([k, en]) => [k, { en, tr: got[k], ...about?.(k) }]))) };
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

/** The numbers of a text, whatever script they are written in and however its thousands are set apart (31,000 is 31.000 in
 *  German, 31 000 in French, 1,00,000 in Hindi). */
const ZEROS = [0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xe50];
const numbers = (s: string): number[] => (s.replace(/\{\d+\}/g, " ").replace(/[\u0660-\u0e59]/g, c => {
  const v = c.charCodeAt(0), z = ZEROS.find(x => v >= x && v < x + 10); return z == null ? c : String(v - z);
}).replace(/\d{1,3}(?:[,.'’٬\u00a0\u202f ]\d{2,3})*[,.'’٬\u00a0\u202f ]\d{3}(?!\d)/g, m => m.replace(/\D/g, "")).match(/\d+/g) ?? []).map(Number);
/** Every number of the English is in the translation. "Call 911 now." came back in Japanese with 119, Japan's own number,
 *  and "$378 an hour" in Korean as 508,000 won (2026-12-26). Small ones and "the 15th" may be words ("five months"), a time
 *  may be told in 24 hours, a year as Thailand counts it, and Japanese and Korean count money in ten thousands.
 *  site/locale.js keeps to the same rule. */
export function sameNumbers(src: string, t: string): boolean {
  if (/[万億만억]/.test(t) && /\d,\d{3}|million|billion/i.test(src)) return true;
  const got = new Set(numbers(t)), late = /\d\s?p\.?m\b/i.test(src);
  return numbers(src.replace(/\d+(st|nd|rd|th)\b/g, " ")).every(n => (n <= 12 && !(late && !got.has(n) && !got.has(n + 12))) || got.has(n) || (n > 1900 && n < 2100 && got.has(n + 543)));
}
/** "Per month" and "per year", as each language writes them on a price. */
const PER: Record<string, RegExp> = {
  "ja-JP": /月額|年額|毎月|毎年|\/月|[ヶかカケ]月|月々/, "ko-KR": /(^|[^\d])월 ?[\$\d]|매월|매년|연간|월간|개월|달러\/월/, "fr-FR": /par mois|par an|mensuel|annuel|\/ ?mois/i,
  "de-DE": /monat|jahr|jährlich/i, "es-ES": /al mes|por mes|mensual|al año|anual/i, "es-419": /al mes|por mes|mensual|al año|anual/i, "it-IT": /al mese|mensil|all'anno|annu/i,
  "pt-BR": /por mês|ao mês|mensa|por ano|ao ano|anua/i, nl: /per maand|maandelijks|per jaar|jaarlijks/i, sv: /månad|per år|årlig/i, nb: /måned|per år|årlig/i, da: /måned|om året|pr\.? år|årlig/i,
  fi: /kuukau|vuode/i, tr: /ayda|aylık|yılda|yıllık/i, ar: /شهري|في الشهر|سنوي|في السنة/, "id-ID": /per bulan|bulanan|per tahun|tahunan/i, th: /ต่อเดือน|รายเดือน|ต่อปี|รายปี/,
  vi: /(mỗi|hàng|một) (tháng|năm)|\/tháng|\/năm/i, "hi-IN": /प्रति माह|मासिक|महीने|सालाना|प्रति वर्ष/, bn: /প্রতি মাসে|মাসিক|প্রতি বছর|বার্ষিক/, ru: /в месяц|ежемесячно|в год|ежегодно/i,
  el: /τον μήνα|μηνιαί|τον χρόνο|ετήσι/i, fil: /bawat buwan|buwanan|bawat taon|taunan/i,
};
/** A price that names no month or year in English names none in the translation ("From $29", a visa, paid once, came back in
 *  Japanese as 29 dollars a month). */
export const samePeriod = (src: string, t: string, lang?: string): boolean =>
  !/\$\s?\d/.test(src) || /\b(months?|mo|years?|yrs?|annual|annually|monthly|yearly|weeks?|days?|hours?)\b/i.test(src) || !(lang && PER[lang]?.test(t));

/** A translation is kept only when it is a string, isn't empty or far too long, has exactly the source's placeholders and
 *  every one of its numbers, names no price a month where the English names none,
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
  if (!sameNumbers(src, t) || !samePeriod(src, t, lang)) return false;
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
