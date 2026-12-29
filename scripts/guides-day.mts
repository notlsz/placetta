// The days a guide page carries, and how a page keeps its "Updated" day while nothing it says has changed
// (scripts/build-guides.mts writes every page through datedPage; scripts/lessons-properties.ts holds it to its rule).
import { createHash } from "node:crypto";

type L = "en" | "zh";
/** The languages beyond English and Chinese (scripts/guides-world.mts), and a day as each writes it. */
export const WORLD_DAY = ["de", "fr", "el", "it", "es", "ja", "ko", "vi", "cs", "ru"] as const;
export const fmtWorld = (iso: string, code: string) => new Intl.DateTimeFormat(code, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso + "T12:00:00Z"));
export const fmtDay = (iso: string, l: L) => (l === "zh" ? iso.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1 年 $2 月 $3 日") : new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }));
// A day the page states about its sources ("Sources checked ...", "The official page, read ..."), not the page's own.
// Until 2026-12-07 it was written as plain text, so on the day the sources were re-read it was the same text as the
// page's own day and was masked with it: the next day every page's hash differed with nothing changed, and all 9,000
// were re-dated "Updated" today (and a page that kept its day could show its sources as checked on that older day). It is
// written as a mark the page's own day can't match, left out of the hash (a re-check alone doesn't make a page
// "Updated"), and put back as its own day.
export const seenDay = (iso: string, l: L | (typeof WORLD_DAY)[number]) => `\u0001${l}|${iso.replace(/-/g, "|")}\u0001`;
const SEEN_DAY = /\u0001(en|zh|de|fr|el|it|es|ja|ko|vi|cs|ru)\|(\d{4})\|(\d\d)\|(\d\d)\u0001/g;
const dayIn = (iso: string, l: string) => (l === "en" || l === "zh" ? fmtDay(iso, l) : fmtWorld(iso, l));
// The footer's copyright line ("Placetta © 2016–2026", the founder, 2026-12-10) is not what a page says: it hashes as the
// line it replaced ("© 2026 Placetta"), so changing it, now or in a new year, re-dates no page.
const COPYRIGHT = /<small>(?:Placetta|快哉) © \d{4}(?:–\d{4})?<\/small>|<small>© \d{4} (?:Placetta|快哉)<\/small>/g;
// the Chinese fonts' own sheet (scripts/fonts.mjs, 2026-12-10) is where the faces are, not what the page says
const ZH_FONTS = /\n?<link rel="stylesheet" href="\/fonts\/fonts-zh\.css">/g;
// a sponsor logo's width and the index's rule for readers with scripts off (2026-12-10) keep the page from moving as it
// loads; neither is something a page says
const STILL = /(<img src="\/guides\/sponsors\/[^"]+" alt="[^"]*") width="\d+"|<noscript><style>\.tabs\{display:none!important\}\.panel~\.panel\{display:block!important\}<\/style><\/noscript>/g;
// The plan box under every page opened "This guide covers the city" on pages that aren't a city's (a state's, a form's,
// an answer's) until 2026-12-17. Dropping the line there corrects the box, not what the page says of its subject: such a
// page hashes as it did with the line, so the correction alone re-dates none of them.
const CITY_LINE = /<p>(Your exact address decides the county|您的具体地址决定了所属的县)/g;
const cityLine = (_: string, rest: string) => `<p>${rest.startsWith("Your") ? "This guide covers the city. " : "这份指南适用于整座城市。"}${rest}`;
// The logo's window on the page (2026-12-25): it started at the drawing's own corner and cut the first bar off; it starts
// at 0 0 now, and hashes as it did, so the whole logo re-dates no page.
const LOGO_WINDOW = /(<svg class="wm-[a-z]+" viewBox=")0 0 (?=\d+ \d+")/g;
export const datedPage = (html: string, today: string, prev: { h: string; d: string } | undefined) => {
  const masked = WORLD_DAY.reduce((s, c) => s.split(fmtWorld(today, c)).join(`\u0000W${c}\u0000`), html.split(today).join("\u0000ISO").split(fmtDay(today, "en")).join("\u0000EN").split(fmtDay(today, "zh")).join("\u0000ZH"));
  // the Traditional twin's alternates and the link to it (scripts/hant.mjs, 2026-12-07) say where another script of the
  // page lives, not what it says, so they don't re-date it; the link to it hashes as the old ?script=hant link did
  // and so do the five other languages' (scripts/guides-world.mts, 2026-12-18) on the English and Chinese answers
  // and the sponsors strip's "Become a sponsor" (2026-12-18): it asks a company to sponsor, it doesn't change the guide
  // the footer's link to the renewal dates (2026-12-23), as the sponsors strip's: a way there, not what the page says
  // and a city guide's link to the comparison of the ways to get licensed (2026-12-29), for the same reason
  const unaddressed = masked.replace(/<a href="\/guides\/(?:zh\/)?renewal-deadlines\.html">(?:License renewal deadlines|执照续期截止日期)<\/a>/g, "").replace(/<a class="sp-you"[\s\S]*?<\/a>/g, "").replace(/<li><a class="cmp-way"[\s\S]*?<\/a><\/li>/g, "").replace(/<link rel="alternate" hreflang="(?:zh-(?:Hant|HK|TW|MO)|de|fr|el|it|es|ja|ko|vi|cs|ru)"[^>]*>\n?/g, "").replace(/<a class="lang" href="\/guides\/zh-hant(\/[^"]*)" hreflang="zh-Hant"/g, '<a class="lang" href="/guides/zh$1?script=hant" hreflang="zh-Hant"');
  const h = createHash("sha256").update(unaddressed.replace(LOGO_WINDOW, (_, at) => at + "42 -32 ").replace(CITY_LINE, cityLine).replace(ZH_FONTS, "").replace(STILL, "$1").replace(COPYRIGHT, "<small>© 2026 Placetta</small>").replace(SEEN_DAY, (_, l) => (l === "zh" ? "\u0000ZH" : l === "en" ? "\u0000EN" : `\u0000W${l}\u0000`))).digest("hex").slice(0, 16), d = prev && prev.h === h ? prev.d : today;
  const out = WORLD_DAY.reduce((s, c) => s.split(`\u0000W${c}\u0000`).join(fmtWorld(d, c)), masked.split("\u0000ISO").join(d).split("\u0000EN").join(fmtDay(d, "en")).split("\u0000ZH").join(fmtDay(d, "zh"))).replace(SEEN_DAY, (_, l, y, m, dd) => dayIn(`${y}-${m}-${dd}`, l));
  return { h, d, out };
};
