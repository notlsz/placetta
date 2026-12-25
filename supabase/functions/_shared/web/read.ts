// A web page's words, without a browser. Most pages Odelia needs (an agency's requirements, a fee table, a law) are
// plain HTML or a PDF: reading them this way takes about as long as downloading them, and eight can be read at once. A
// page that is blank until its own scripts run says so (needsBrowser), and only then does her real browser open it
// (worker/filer/src/web.ts).
//
//   text      what a person reads, top to bottom: headings marked, list lines and table rows kept as lines and rows
//   folded    words the page keeps shut until something is pressed (an accordion, a tab) or never shows at all; kept
//             apart, because it is also where a page can hide words meant for a machine (src/security/ingest.ts)
//   links     every link with its words, absolute, once each
//   lang      the language the page says it is in
//   updated   the day the page says it last changed, when it says one
//
// And the two things that make an answer checkable: passages (the page's own sentences about some words, exactly as they
// stand) and quoteOn (whether a sentence really is on the page). Both are plain code: no model says what a page says.
//
// Pure and free of any runtime (Deno, Node, the worker, the scripts all use it). Tests: read_test.ts, and
// scripts/real-web.mjs, which reads real public pages with this and with a real browser and compares the two.

export { markedLink } from "./link.ts";
import { IDEAS, ideaOf } from "./words.ts";

export type Link = { text: string; href: string };
export type Doc = {
  url: string; title: string; lang: string; text: string; folded: string; links: Link[]; updated?: string;
  /** frames and downloads the page points to, for a second read */
  frames: string[];
  /** the page has next to nothing to read without its scripts: open it in the browser */
  needsBrowser: boolean;
};

/* ------------------------------------------------------------------ entities */

const NAMED = "quot:34,amp:38,lt:60,gt:62,apos:39,nbsp:32,iexcl:161,cent:162,pound:163,curren:164,yen:165,brvbar:166,sect:167,uml:168,copy:169,ordf:170,laquo:171,not:172,shy:0,reg:174,macr:175,deg:176,plusmn:177,sup2:178,sup3:179,acute:180,micro:181,para:182,middot:183,cedil:184,sup1:185,ordm:186,raquo:187,frac14:188,frac12:189,frac34:190,iquest:191,Agrave:192,Aacute:193,Acirc:194,Atilde:195,Auml:196,Aring:197,AElig:198,Ccedil:199,Egrave:200,Eacute:201,Ecirc:202,Euml:203,Igrave:204,Iacute:205,Icirc:206,Iuml:207,ETH:208,Ntilde:209,Ograve:210,Oacute:211,Ocirc:212,Otilde:213,Ouml:214,times:215,Oslash:216,Ugrave:217,Uacute:218,Ucirc:219,Uuml:220,Yacute:221,THORN:222,szlig:223,agrave:224,aacute:225,acirc:226,atilde:227,auml:228,aring:229,aelig:230,ccedil:231,egrave:232,eacute:233,ecirc:234,euml:235,igrave:236,iacute:237,icirc:238,iuml:239,eth:240,ntilde:241,ograve:242,oacute:243,ocirc:244,otilde:245,ouml:246,divide:247,oslash:248,ugrave:249,uacute:250,ucirc:251,uuml:252,yacute:253,thorn:254,yuml:255,OElig:338,oelig:339,Scaron:352,scaron:353,Zcaron:381,zcaron:382,Ccaron:268,ccaron:269,Cacute:262,cacute:263,Dstrok:272,dstrok:273,Yuml:376,fnof:402,circ:710,tilde:732,Alpha:913,Beta:914,Gamma:915,Delta:916,Omega:937,alpha:945,beta:946,gamma:947,delta:948,epsilon:949,lambda:955,mu:956,pi:960,sigma:963,omega:969,ensp:32,emsp:32,thinsp:32,zwnj:0,zwj:0,lrm:0,rlm:0,ndash:8211,mdash:8212,lsquo:8216,rsquo:8217,sbquo:8218,ldquo:8220,rdquo:8221,bdquo:8222,dagger:8224,Dagger:8225,bull:8226,hellip:8230,permil:8240,prime:8242,Prime:8243,lsaquo:8249,rsaquo:8250,oline:8254,frasl:8260,euro:8364,trade:8482,larr:8592,uarr:8593,rarr:8594,darr:8595,harr:8596,rArr:8658,minus:8722,infin:8734,asymp:8776,ne:8800,le:8804,ge:8805,check:10003,star:9734,sol:47,colon:58,comma:44,period:46,lpar:40,rpar:41,num:35,dollar:36,percnt:37,plus:43,equals:61,quest:63,commat:64,lsqb:91,rsqb:93,lowbar:95,lbrace:123,rbrace:125,verbar:124,Tab:32,NewLine:32,excl:33,ast:42,hyphen:8208,horbar:8213";
const ENT = new Map(NAMED.split(",").map((x) => { const i = x.lastIndexOf(":"); return [x.slice(0, i), Number(x.slice(i + 1))] as const; }));
/** Windows-1252's own characters, which old pages write as &#146; and the like. */
const W1252 = [8364, 129, 8218, 402, 8222, 8230, 8224, 8225, 710, 8240, 352, 8249, 338, 141, 381, 143, 144, 8216, 8217, 8220, 8221, 8226, 8211, 8212, 732, 8482, 353, 8250, 339, 157, 382, 376];
export function decode(s: string): string {
  if (!s.includes("&")) return s;
  return s.replace(/&(#[xX][0-9a-fA-F]{1,6}|#\d{1,7}|[A-Za-z][A-Za-z0-9]{1,31});?/g, (m, e: string) => {
    let n: number | undefined;
    if (e[0] === "#") n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    else n = ENT.get(e);
    if (n === undefined) return m;
    if (n === 0) return "";
    if (n >= 128 && n <= 159) n = W1252[n - 128];
    if (n > 0x10ffff || (n >= 0xd800 && n <= 0xdfff) || (n < 32 && n !== 9 && n !== 10 && n !== 13)) return " ";
    return String.fromCodePoint(n);
  });
}

/* ------------------------------------------------------------------ the reader */

const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
/** Elements whose content isn't words: skipped whole, to their own closing tag. */
const RAW = new Set(["script", "style", "noscript", "template", "svg", "math", "object", "canvas", "video", "audio", "iframe", "xmp", "noembed", "noframes"]);
const BLOCK = new Set(["address", "article", "aside", "blockquote", "body", "center", "dd", "details", "dialog", "dir", "div", "dl", "dt", "fieldset", "figcaption", "figure", "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "header", "hgroup", "hr", "legend", "li", "main", "menu", "nav", "ol", "optgroup", "option", "p", "pre", "search", "section", "select", "summary", "table", "tbody", "tfoot", "thead", "tr", "ul", "caption"]);
/** A page's own furniture: its menus, its head and foot. Its links are kept; its words only when there's little else. */
const FURNITURE = new Set(["nav", "footer", "aside", "header"]);
const FOLD_TAG = new Set(["div", "section", "article", "ul", "ol", "dl", "table", "tbody", "tr", "span", "p", "form", "dialog", "aside", "nav", "details"]);

type Attrs = Record<string, string>;
const ATTR = /([^\s"'<>/=\u0000]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
function attrsOf(s: string): Attrs {
  const out: Attrs = {};
  if (!s) return out;
  for (const m of s.matchAll(ATTR)) { const k = m[1].toLowerCase(); if (!(k in out)) out[k] = decode(m[2] ?? m[3] ?? m[4] ?? ""); }
  return out;
}
const HIDDEN_STYLE = /display\s*:\s*none|visibility\s*:\s*hidden/i;
const FOLD_CLASS = /(^|\s)(collapse|collapsed|accordion-(content|body|panel|collapse)|tab-pane|panel-collapse|usa-accordion__content|hidden|visually-hidden|sr-only|screen-reader-text)(\s|$)/i;
const abs = (href: string, base: string): string | null => {
  const h = href.trim();
  if (!h || /^(javascript|mailto|tel|data|blob|about|file|sms|whatsapp|intent):/i.test(h) || h === "#") return null;
  try { const u = new URL(h, base); return u.protocol === "https:" || u.protocol === "http:" ? u.href : null; } catch { return null; }
};
const tidy = (s: string) => s.replace(/[ \t\u00a0\u2000-\u200a\u202f\u205f\u3000]+/g, " ").replace(/[\u200b-\u200f\u202a-\u202e\u2060\ufeff\u00ad]/g, "").trim();

/** The end tag that closes the element opened just before `from`: nested ones of the same name are stepped over. */
function closeOf(html: string, low: string, tag: string, from: number): number {
  let depth = 1, i = from;
  const open = `<${tag}`, shut = `</${tag}`;
  while (i < html.length) {
    const c = low.indexOf(shut, i);
    if (c < 0) return -1;
    let o = low.indexOf(open, i);
    while (o >= 0 && o < c) {
      const ch = low[o + open.length];
      if (ch === undefined || /[\s/>]/.test(ch)) { depth++; }
      o = low.indexOf(open, o + open.length);
    }
    depth--;
    i = c + shut.length;
    if (depth <= 0) return c;
  }
  return -1;
}

class Pen {
  private lines: string[] = [];
  private cur = "";
  /** a table row's cells, joined when the row ends */
  private cells: string[] | null = null;
  word(s: string) { this.cur += s; }
  /** The line ends. A mark still waiting for its words (a list line whose text sits in its own paragraph) keeps waiting. */
  brk() { const t = tidy(this.cur); if (t === "-" || t === "##") { this.cur = t + " "; return; } this.cur = ""; if (t) this.lines.push(t); }
  mark(prefix: string) { this.drop(); this.brk(); this.cur = prefix; }
  /** a mark with no words after it (an empty heading, an empty list line) leaves nothing */
  drop() { const t = tidy(this.cur); if (t === "-" || t === "##") this.cur = ""; }
  row() { this.drop(); this.brk(); this.cells = []; }
  cell() { if (this.cells) { const t = tidy(this.cur); if (this.started) this.cells.push(t); this.cur = ""; this.started = true; } }
  private started = false;
  endRow() { if (this.cells) { const t = tidy(this.cur); if (this.started) this.cells.push(t); this.cur = ""; const r = this.cells.filter((x) => x).join(" | "); if (r) this.lines.push(r); } this.cells = null; this.started = false; }
  get inRow() { return this.cells !== null; }
  text(): string { this.endRow(); this.drop(); this.brk(); return this.lines.join("\n"); }
}

const DATE_META = /^(dcterms\.modified|dc\.date\.modified|article:modified_time|og:updated_time|last-modified|lastmod|revised|date\.modified|datemodified)$/i;

/** The page's words, links and language, from its HTML as it was sent. */
export function readHtml(html: string, url: string): Doc {
  const src = html.length > 6_000_000 ? html.slice(0, 6_000_000) : html, low = src.toLowerCase();
  let base = url, title = "", lang = "", updated: string | undefined, scripts = 0, i = 0, main = false;
  const pen = new Pen(), side = new Pen(), shut = new Pen();
  const links: Link[] = [], frames: string[] = [], seen = new Set<string>();
  const stack: string[] = [];
  let furniture = 0, inMain = 0, inHead = false, link: { href: string; from: string } | null = null;
  const say = (s: string) => { (furniture > 0 && inMain === 0 ? side : pen).word(s); if (link) link.from += s; };
  const at = () => (furniture > 0 && inMain === 0 ? side : pen);
  while (i < src.length) {
    const lt = src.indexOf("<", i);
    if (lt < 0) { if (!inHead) say(decode(src.slice(i))); break; }
    if (lt > i && !inHead) say(decode(src.slice(i, lt)).replace(/\s+/g, " "));
    if (src.startsWith("<!--", lt)) { const e = src.indexOf("-->", lt + 4); i = e < 0 ? src.length : e + 3; continue; }
    if (src[lt + 1] === "!" || src[lt + 1] === "?") { const e = src.indexOf(">", lt); i = e < 0 ? src.length : e + 1; continue; }
    const m = /^<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)/.exec(src.slice(lt, lt + 60));
    if (!m) { if (!inHead) say("<"); i = lt + 1; continue; }
    const tag = m[2].toLowerCase(), end = m[1] === "/";
    // the tag's own end: a ">" outside its quotes
    let j = lt + m[0].length, q = "";
    for (; j < src.length; j++) { const c = src[j]; if (q) { if (c === q) q = ""; } else if (c === '"' || c === "'") { if (src[j - 1] === "=" || /=\s*$/.test(src.slice(Math.max(0, j - 6), j))) q = c; } else if (c === ">") break; }
    const inner = src.slice(lt + m[0].length, j);
    i = j + 1;
    if (end) {
      if (tag === "head") { inHead = false; continue; }
      if (tag === "a" && link) { const t = tidy(link.from); if (t && !seen.has(link.href + "\n" + t)) { seen.add(link.href + "\n" + t); links.push({ text: t.slice(0, 200), href: link.href }); } link = null; }
      const k = stack.lastIndexOf(tag);
      if (k >= 0) { for (const x of stack.splice(k)) { if (FURNITURE.has(x)) furniture = Math.max(0, furniture - 1); if (x === "main") inMain = Math.max(0, inMain - 1); } }
      const p = at();
      if (tag === "tr") p.endRow();
      else if (/^h[1-6]$/.test(tag)) { p.drop(); p.brk(); }
      else if (tag === "li") { if (!p.inRow) { p.drop(); p.brk(); } else p.word(" "); }
      else if (tag === "td" || tag === "th") { /* the next cell or the row's end closes it */ }
      else if (tag === "table") p.endRow();
      else if (BLOCK.has(tag)) { if (p.inRow) p.word(" "); else p.brk(); }
      continue;
    }
    if (tag === "body") { inHead = false; const a = attrsOf(inner); if (!lang && a.lang) lang = a.lang; stack.push("body"); continue; }
    if (tag === "html") { const a = attrsOf(inner); lang = a.lang ?? a["xml:lang"] ?? lang; continue; }
    if (tag === "head") { inHead = true; continue; }
    if (tag === "base") { const a = attrsOf(inner); const b = a.href ? abs(a.href, url) : null; if (b) base = b; continue; }
    if (tag === "title") { const e = low.indexOf("</title", i); const t = tidy(decode(src.slice(i, e < 0 ? i : e)).replace(/\s+/g, " ")); if (!title) title = t; i = e < 0 ? i : src.indexOf(">", e) + 1 || src.length; continue; }
    if (tag === "meta") {
      const a = attrsOf(inner), n = a.name ?? a.property ?? a["http-equiv"] ?? a.itemprop ?? "";
      if (!updated && DATE_META.test(n)) updated = dayIn(a.content ?? "") ?? updated;
      if (!lang && /^content-language$/i.test(n)) lang = a.content ?? "";
      if (!title && /^og:title$/i.test(n)) title = tidy(a.content ?? "");
      continue;
    }
    if (tag === "iframe" || tag === "frame" || tag === "embed" || tag === "object") { const a = attrsOf(inner), f = abs(a.src ?? a.data ?? "", base); if (f && !frames.includes(f)) frames.push(f); if (tag === "iframe" || tag === "object") { const e = closeOf(src, low, tag, i); if (e >= 0) i = src.indexOf(">", e) + 1 || src.length; } continue; }
    if (RAW.has(tag)) {
      if (tag === "script") scripts++;
      if (/\/\s*$/.test(inner) && tag !== "script" && tag !== "style") continue;
      const e = tag === "script" || tag === "style" || tag === "noscript" ? low.indexOf(`</${tag}`, i) : closeOf(src, low, tag, i);
      i = e < 0 ? (tag === "script" || tag === "style" ? src.length : i) : src.indexOf(">", e) + 1 || src.length;
      continue;
    }
    if (inHead && !["link"].includes(tag)) inHead = false;   // a head left open: the first thing that isn't head's begins the body
    if (VOID.has(tag)) {
      const p = at();
      if (tag === "br") { if (p.inRow) p.word(" "); else p.brk(); }
      else if (tag === "hr") { if (!p.inRow) p.brk(); }
      else if (tag === "img") { const a = attrsOf(inner); if (link && a.alt && !tidy(link.from)) link.from += a.alt; }
      else if (tag === "input") { const a = attrsOf(inner); if (/^(submit|button)$/i.test(a.type ?? "") && a.value) say(` [${a.value}] `); }
      continue;
    }
    const a = attrsOf(inner);
    // what the page keeps shut: read, but apart
    if (FOLD_TAG.has(tag) && ("hidden" in a || HIDDEN_STYLE.test(a.style ?? "") || a["aria-hidden"] === "true" || FOLD_CLASS.test(a.class ?? "") && !/\b(in|show|active|is-active|open|current)\b/.test(a.class ?? "") || (tag === "details" && !("open" in a)))) {
      const e = closeOf(src, low, tag, i);
      if (e >= 0 && e - i < 400_000) {
        const d = readHtml(`<body>${src.slice(i, e)}</body>`, base);
        const words = [d.text, d.folded].filter(Boolean).join("\n");
        if (words) { shut.word(words.split("\n").join("\u0001")); shut.brk(); }
        for (const l of d.links) if (!seen.has(l.href + "\n" + l.text)) { seen.add(l.href + "\n" + l.text); links.push(l); }
        // a "details" shows its summary line even when it is shut
        if (tag === "details") { const s = /<summary[^>]*>([\s\S]*?)<\/summary/i.exec(src.slice(i, e)); if (s) { at().brk(); say(decode(s[1].replace(/<[^>]*>/g, " "))); at().brk(); } }
        i = src.indexOf(">", e) + 1 || src.length;
        continue;
      }
    }
    if (/\/\s*$/.test(inner) && tag.includes("-")) continue;   // a self-closed component
    stack.push(tag);
    if (stack.length > 4000) stack.splice(0, 2000);
    if (FURNITURE.has(tag)) furniture++;
    if (tag === "main" || a.role === "main") { inMain++; main = true; if (tag !== "main") stack[stack.length - 1] = "main"; }
    const p = at();
    if (tag === "a") { if (link) { const t = tidy(link.from); if (t) links.push({ text: t.slice(0, 200), href: link.href }); } const h = a.href ? abs(a.href, base) : null; link = h ? { href: h, from: "" } : null; if (link && a["aria-label"]) { /* its words win; the label is for a link with none */ link.from = ""; } }
    else if (/^h[1-6]$/.test(tag)) p.mark("## ");
    else if (tag === "li") { if (p.inRow) p.word(" "); else p.mark("- "); }
    else if (tag === "tr") p.row();
    else if (tag === "td" || tag === "th") p.cell();
    else if (tag === "time" && a.datetime && !updated && /updated|modified|review/i.test(src.slice(Math.max(0, lt - 160), lt))) { updated = dayIn(a.datetime) ?? undefined; }
    else if (BLOCK.has(tag)) { if (p.inRow) p.word(" "); else p.brk(); }
  }
  let text = pen.text();
  const around = side.text();
  // with no main part and almost nothing outside the menus, the menus are the page
  if (text.replace(/\s/g, "").length < 200 && !main) text = [text, around].filter(Boolean).join("\n");
  const folded = shut.text().split("\u0001").join("\n");
  updated ??= updatedIn(text) ?? updatedIn(around) ?? undefined;
  const said = text.replace(/\s/g, "").length + folded.replace(/\s/g, "").length;
  return { url, title: title.slice(0, 300), lang: lang.toLowerCase().slice(0, 12), text, folded, links: links.slice(0, 600), frames: frames.slice(0, 20), ...(updated ? { updated } : {}),
    needsBrowser: said < 160 && (scripts > 0 || frames.length > 0 || src.length > 2000) };
}

/* ------------------------------------------------------------------ dates */

const MONTHS: Record<string, number> = {};
["jan|january|janvier|enero|januar|gennaio|janeiro|januari", "feb|february|février|fevrier|febrero|februar|febbraio|fevereiro|februari", "mar|march|mars|marzo|märz|março|marco|maart", "apr|april|avril|abril|aprile", "may|mai|mayo|maggio|maio|mei", "jun|june|juin|junio|juni|giugno|junho", "jul|july|juillet|julio|juli|luglio|julho", "aug|august|août|aout|agosto|augustus", "sep|sept|september|septembre|septiembre|settembre|setembro", "oct|october|octobre|octubre|oktober|ottobre|outubro|okt", "nov|november|novembre|noviembre|novembro", "dec|december|décembre|decembre|diciembre|dezember|dicembre|dezembro|dez"].forEach((w, i) => { for (const x of w.split("|")) MONTHS[x] = i + 1; });
const iso = (y: number, m: number, d: number) => (y >= 1995 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : null);
/** A day written in the text, only when it can be read one way: 2026-12-03, 3 December 2026, December 3, 2026, 2026年12月3日. */
export function dayIn(s: string): string | null {
  let m = /(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s); if (m) return iso(+m[1], +m[2], +m[3]);
  m = /(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/.exec(s) ?? /(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/.exec(s); if (m) return iso(+m[1], +m[2], +m[3]);
  m = /(\d{1,2})(?:st|nd|rd|th|\.|º)?\s+(?:de\s+)?([\p{L}]{3,12})\.?,?\s+(?:de\s+)?(\d{4})/u.exec(s); if (m && MONTHS[m[2].toLowerCase()]) return iso(+m[3], MONTHS[m[2].toLowerCase()], +m[1]);
  m = /([\p{L}]{3,12})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/u.exec(s); if (m && MONTHS[m[1].toLowerCase()]) return iso(+m[3], MONTHS[m[1].toLowerCase()], +m[2]);
  // 03/12/2026 can be two days; only one with a part over 12 says which it is
  m = /\b(\d{1,2})[/.](\d{1,2})[/.](\d{4})\b/.exec(s); if (m) { const a = +m[1], b = +m[2]; if (a > 12 && b <= 12) return iso(+m[3], b, a); if (b > 12 && a <= 12) return iso(+m[3], a, b); if (a === b) return iso(+m[3], a, b); }
  return null;
}
const UPDATED = /(last\s+(updated|reviewed|modified|revised|changed)|page\s+(last\s+)?(updated|reviewed)|(updated|reviewed|modified)\s*(on|:)|date modified|mise à jour|dernière (mise à jour|modification)|última (actualización|modificación|atualização)|atualizado em|actualizado|stand:|zuletzt (aktualisiert|geändert)|aggiornat[oa]|ultimo aggiornamento|laatst (gewijzigd|bijgewerkt)|更新日期|更新日|更新時間|更新时间|最后更新|最終更新|최종\s*수정|수정일|дата обновления|обновлено)/iu;
/** "Last updated 3 December 2026", in the page's own words, near the words that say so. */
export function updatedIn(text: string): string | null {
  for (const l of text.split("\n")) { if (l.length > 400) continue; const m = UPDATED.exec(l); if (m) { const d = dayIn(l.slice(m.index, m.index + 90)); if (d) return d; } }
  return null;
}

/* ------------------------------------------------------------------ what a page says about something */

/** Letters and digits only, lower case, no accents: how two spellings of the same words are compared. */
export const plain = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

export type Passage = { text: string; heading?: string; score: number; about?: string[] };
type Word = { t: string; at: string; cjk: boolean; parts: string[]; own: boolean };
/** One thing looked for: its spellings, sorted by how a line is asked for them. Hundreds of single words are looked up
 *  by the line's own words, not one after another through the line: a site's 300,000-letter page took a third of a second
 *  of the server's two (docs/LESSONS.md, 2026-12-23). */
type Group = { name: string; /** the words as they were asked, ready to be compared */ own: string[]; idea: string | null; whole: Set<string>; stems: Set<string>; stemMin: number; stemMax: number; phrases: Word[]; cjk: Word[] };
const readyWords = new Map<string, Word[]>();
const ready = (t: string, own: boolean): Word => { const p = plain(t), cjk = CJK.test(p), w = cjk ? p.replace(/\s+/g, "") : p; return { t: w, at: ` ${w} `, cjk, parts: p.split(" "), own }; };
/** a word of six letters or more is also found with another ending: license, licenses; стоимость, стоимости */
const stemOf = (w: string) => (w.length >= 6 ? w.slice(0, Math.max(5, w.length - 2)) : "");
/** What to look for: each thing asked, with every spelling of the idea it names (words.ts). One asked with a | in it is one
 *  thing said in several ways ("China|Chinese|中国"), and goes by the first. */
export function groupsOf(find: string[]): Group[] {
  return [...new Set(find.map((f) => String(f ?? "").trim()).filter(Boolean))].slice(0, 16).flatMap((f) => {
    if (!plain(f)) return [];
    const mine = f.split("|").map((x) => x.trim()).filter((x) => plain(x)), idea = ideaOf(mine[0]);
    if (idea && !readyWords.has(idea)) readyWords.set(idea, IDEAS[idea].map((w) => ready(w, false)).filter((w) => w.t));
    const words = [...mine.map((x) => ready(x, true)), ...(idea ? readyWords.get(idea)! : [])], single = words.filter((w) => !w.cjk && w.parts.length === 1).map((w) => w.t), stems = new Set(single.map(stemOf).filter(Boolean)), size = [...stems].map((x) => x.length);
    return [{ name: mine[0], own: mine.map(plain), idea, whole: new Set(single), stems, stemMin: Math.min(99, ...size), stemMax: Math.max(0, ...size), phrases: words.filter((w) => !w.cjk && w.parts.length > 1), cjk: words.filter((w) => w.cjk && w.t.length >= 2) }];
  });
}
/** A line made ready to be asked: its words with a space around each, the same without spaces for scripts that use none,
 *  and the set of them. */
type Said = { p: string; tight: string; words: string[]; has: Set<string> };
const said = (l: string): Said => { const p = ` ${plain(l)} `, words = p.slice(1, -1).split(" "); return { p, tight: CJK.test(l) ? p.replace(/\s+/g, "") : "", words, has: new Set(words) }; };
/** How well a line says one thing looked for: 0 when it doesn't. */
function hits(g: Group, l: Said): number {
  let best = 0;
  find: for (const x of l.has) {
    if (g.whole.has(x)) { best = 1.2; break; }
    for (let n = g.stemMin; n <= g.stemMax && n <= x.length; n++) if (g.stems.has(x.slice(0, n))) { best = 1.2; break find; }
  }
  for (const w of g.phrases) {
    let s = 0;
    if (l.has.has(w.parts[0]) && l.p.includes(w.at)) s = 1 + 0.5 * w.parts.length;
    else if (w.own) { const k = w.parts.filter((x) => x.length > 2 && wordIn(l, x)).length, need = w.parts.filter((x) => x.length > 2).length; if (need && k === need) s = 0.8 + 0.3 * k; else if (need > 2 && k >= need - 1) s = 0.5 + 0.2 * k; }
    if (s > best) best = s;
  }
  if (l.tight) for (const w of g.cjk) { const s = 1.4 + Math.min(1, w.t.length / 6); if (s > best && l.tight.includes(w.t)) best = s; }
  return best;
}
/** How well some short words (a link, a title) speak about one thing: 0 when they don't. */
export const says = (words: string, g: Group): number => hits(g, said(words));
const wordIn = (l: Said, w: string) => l.has.has(w) || (!!stemOf(w) && l.words.some((x) => x.startsWith(stemOf(w))));
const MONEY = /[$€£¥₹₩₫₽₺₴₦₱฿₡₲₵₸₼₾]|\b(?:USD|EUR|GBP|[A-Z]{2}\$|[A-Z]{3})\s?\d|\d[\d.,\s]*\s?(?:USD|EUR|GBP|[A-Z]{3}\b|kr\b|zł|Kč|Ft\b|лв|руб|грн|сом|元|円|원|บาท|đồng|đ(?!\p{L})|ريال|درهم|دينار|جنيه|₪)/u;
/** The page's own lines about these things, best first, each exactly as it stands and with the heading over it. One word
 *  finds the idea in the page's own language (words.ts). A heading or a table's first row that matches brings the lines
 *  under it; a line is never cut inside a sentence. */
export function passages(text: string, find: string[], n = 6, max = 700): Passage[] {
  const groups = groupsOf(find);
  if (!groups.length) return [];
  const lines = text.split("\n"), out: (Passage & { at: number; to: number })[] = [];
  const own = groups.flatMap((g) => g.own);
  let head = "", headScore = 0, headAbout: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], isHead = l.startsWith("## "), it = said(l);
    let score = 0; const about: string[] = [];
    for (const g of groups) { const h = hits(g, it); if (h) { score += h; about.push(g.name); } }
    if (isHead) { head = l.slice(3); headScore = score; headAbout = about; }
    // a line under a heading that names what is asked is about it too, when it gives a number or an amount
    const under = !isHead && !score && headScore > 0 && /\d/.test(l) ? headScore * 0.55 : 0;
    if (!score && !under) continue;
    if (under) about.push(...headAbout);
    let sc = score || under, body = l, to = i;
    if (isHead || / \| /.test(l) && !/\d/.test(l) || /[:：]$/.test(l)) {
      // the heading, the table's first row or the "fees:" line, with what stands under it
      let j = i + 1, len = l.length;
      while (j < lines.length && !lines[j].startsWith("## ") && len + lines[j].length + 1 <= max) { len += lines[j].length + 1; j++; }
      body = (isHead ? lines.slice(i + 1, j) : lines.slice(i, j)).join("\n"); to = j - 1;
      if (!body) continue;
      sc *= isHead ? 0.9 : 1;
    }
    if (/\d/.test(body)) sc += 0.4;
    if (MONEY.test(body) && groups.some((g) => g.idea === "fee")) sc += 1.1;
    if (body.length < 25 && !/\d/.test(body)) sc *= 0.7;
    out.push({ text: cut(body, max, own), ...(head && !(isHead && !head) ? { heading: head } : {}), score: Math.round(sc * 100) / 100, about: [...new Set(about)], at: i, to });
  }
  const kept: typeof out = [];
  for (const x of out.sort((a, b) => b.score - a.score || a.at - b.at)) {
    if (kept.length >= n) break;
    // a line and the part of the page it stands in are one thing, said once
    if (kept.some((k) => k.text.includes(x.text) || (x.at <= k.to && x.to >= k.at))) continue;
    kept.push(x);
  }
  // every thing asked for that the page speaks about gets a line, even when others score higher
  for (const g of groups) {
    if (kept.some((k) => k.about?.includes(g.name))) continue;
    const x = out.find((o) => o.about?.includes(g.name) && !kept.includes(o));
    if (x) { if (kept.length >= n) kept.pop(); kept.push(x); }
  }
  return kept.map(({ at: _a, to: _t, ...x }) => x);
}
/** A long line cut to whole sentences around the words looked for. */
function cut(l: string, max: number, terms: string[]): string {
  if (l.length <= max) return l;
  const s = sentences(l); let best = 0, top = -1;
  s.forEach((x, i) => { const p = ` ${plain(x)} `; const k = terms.reduce((a, t) => a + (p.includes(t) ? 1 : 0), 0) + (/\d/.test(x) ? 0.5 : 0); if (k > top) { top = k; best = i; } });
  let a = best, b = best, len = s[best].length;
  while (len < max && (a > 0 || b < s.length - 1)) {
    if (b < s.length - 1 && len + s[b + 1].length <= max) len += s[++b].length;
    else if (a > 0 && len + s[a - 1].length <= max) len += s[--a].length;
    else break;
  }
  return s.slice(a, b + 1).join("").trim();
}
/** Sentences, in any script, each with the space after it (joined again they are the text). */
export function sentences(t: string): string[] {
  const S = (Intl as unknown as { Segmenter?: new (l: string | undefined, o: { granularity: string }) => { segment(s: string): Iterable<{ segment: string }> } }).Segmenter;
  if (S) { try { return [...new S(undefined, { granularity: "sentence" }).segment(t)].map((x) => x.segment); } catch { /* below */ } }
  return t.match(/[^.!?。！？]+[.!?。！？]*\s*/g) ?? [t];
}

/** One spelling for comparing a quote with a page: spaces, quotes, dashes, bullets and table bars don't count. */
const squash = (s: string) => {
  const map: number[] = []; let out = "";
  for (let i = 0; i < s.length; i++) {
    const n = s[i].normalize("NFKC").toLowerCase();
    for (const c of n) if (/[\p{L}\p{N}$€£¥₹%]/u.test(c)) { out += c; map.push(i); }
  }
  return { out, map };
};
/** The page's own words for this quote, exactly as they stand there, or null when they aren't on it. A quote of fewer
 *  than eight letters and digits proves nothing and is never found. */
export function quoteOn(text: string, quote: string): string | null {
  const q = squash(quote.replace(/^[\s"“”'‘’«»「」]+|[\s"“”'‘’«»「」]+$/g, "")).out;
  if (q.length < 8) return null;
  const t = squash(text), at = t.out.indexOf(q);
  if (at < 0) return null;
  let end = t.map[at + q.length - 1] + 1;
  while (end < text.length && /[.!?。！？)\]»”]/.test(text[end])) end++;
  return text.slice(t.map[at], end).replace(/\s*\n\s*/g, " ").trim();
}

