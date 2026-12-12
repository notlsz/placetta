// The nightly sweep's second and third reads of a page (scripts/qa/run.ts). A site that keeps one address for several
// languages picks one for a reader who names none, and may pick differently from one day to the next: on 2026-12-12
// Spain's Seguridad Social answered its employer registration page in English, and the Spanish sentence the library
// quotes, still there for anyone who asks in Spanish, was reported as a changed rule (docs/LESSONS.md). So a sentence a
// first read doesn't find is asked for in the country's own language, then in English, before it is called changed.
// What chose the language was the site's cache ("vary: Accept-Encoding", "cdn-cache; desc=HIT"): every reader of one
// address gets the language of whoever asked first after the cache emptied. So each language is asked for at the page's
// own address, then at one the cache has never seen (one more query parameter), which reaches the site itself.
// The same table as OWN_LANGUAGE in scripts/eval/proof-read.py (test:lessons holds the two equal).
import { sweepFinding, type Finding, type Page, type Proofed } from "./sweep";

export const OWN_LANGUAGE: Record<string, string> = {
  es: "es-ES,es;q=0.9", mx: "es-MX,es;q=0.9", ar: "es-AR,es;q=0.9", cl: "es-CL,es;q=0.9", co: "es-CO,es;q=0.9", pe: "es-PE,es;q=0.9",
  de: "de-DE,de;q=0.9", at: "de-AT,de;q=0.9", ch: "de-CH,de;q=0.9,fr-CH;q=0.8,it-CH;q=0.7", fr: "fr-FR,fr;q=0.9", it: "it-IT,it;q=0.9",
  pt: "pt-PT,pt;q=0.9", br: "pt-BR,pt;q=0.9", nl: "nl-NL,nl;q=0.9", be: "nl-BE,nl;q=0.9,fr-BE;q=0.8", se: "sv-SE,sv;q=0.9", dk: "da-DK,da;q=0.9",
  no: "nb-NO,nb;q=0.9,no;q=0.8", fi: "fi-FI,fi;q=0.9", pl: "pl-PL,pl;q=0.9", cz: "cs-CZ,cs;q=0.9", hu: "hu-HU,hu;q=0.9", ro: "ro-RO,ro;q=0.9",
  gr: "el-GR,el;q=0.9", tr: "tr-TR,tr;q=0.9", ru: "ru-RU,ru;q=0.9", ua: "uk-UA,uk;q=0.9", il: "he-IL,he;q=0.9", sa: "ar-SA,ar;q=0.9",
  ae: "ar-AE,ar;q=0.9", jp: "ja-JP,ja;q=0.9", kr: "ko-KR,ko;q=0.9", cn: "zh-CN,zh;q=0.9", tw: "zh-TW,zh;q=0.9", hk: "zh-HK,zh;q=0.9",
  mo: "zh-MO,zh;q=0.9,pt;q=0.8", th: "th-TH,th;q=0.9", vn: "vi-VN,vi;q=0.9", id: "id-ID,id;q=0.9",
};
export const ENGLISH = "en-US,en;q=0.9";

/** The languages to ask a page in after a first read that named none: its country's own, by the ending of its address,
 *  then English. */
export function languagesToAsk(url: string): string[] {
  const host = /^https?:\/\/([^/:?#]+)/i.exec(url)?.[1] ?? "";
  const own = OWN_LANGUAGE[host.split(".").pop()!.toLowerCase()];
  return own ? [own, ENGLISH] : [ENGLISH];
}

/** The same page at an address no cache holds yet: one more query parameter, before any fragment. */
export function freshAddress(url: string, now = Date.now()): string {
  const i = url.indexOf("#"), page = i < 0 ? url : url.slice(0, i), frag = i < 0 ? "" : url.slice(i);
  return `${page}${page.includes("?") ? "&" : "?"}_=${now}${frag}`;
}

/** One rule against its page, read again in another language when the first read reports a changed sentence: each
 *  language at the page's own address, then at a fresh one (`read(lang, fresh)`). The first reading that holds the
 *  sentence decides; a sentence in no reading is changed, as before, and a reading that can't be fetched decides
 *  nothing. */
export async function sweepInLanguages(p: Proofed, first: Page, read: (lang: string, fresh: boolean) => Promise<Page>, today: string, staleDays = 90): Promise<Finding | null> {
  const f = sweepFinding(p, first, today, staleDays);
  if (!p.quote || f?.kind !== "drift") return f;
  for (const lang of languagesToAsk(p.url)) for (const fresh of [false, true]) {
    const g = sweepFinding(p, await read(lang, fresh), today, staleDays);
    if (!g || (g.kind !== "drift" && g.kind !== "unreachable")) return g;
  }
  return f;
}
