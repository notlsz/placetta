// Opening any public web page from the server: the way in to read.ts. It answers with the page's words, or with a plain
// reason it can't have them, and it never argues with a site.
//
//   any site      http and https on the public internet, in any language and character set: a web page, a PDF, a Word
//                 file or plain text
//   safe          every address is checked before it is asked for, and again on every redirect: a name that points inside
//                 a private network is refused (the guard, _shared/mcp.ts). Nothing of the business's is ever sent: a
//                 page is asked for by its address alone, and an address carrying the business's own facts is refused
//                 before it gets here (src/live.ts)
//   polite        says who it is; does what the site's robots.txt says; two pages at a time from one site; a page read a
//                 moment ago isn't asked for again
//   honest        a site that refuses (401, 403, 429), asks for a person (a CAPTCHA, a "checking your browser" page) or
//                 forbids automated tools in its terms is reported as that. It is never worked around: no other address,
//                 no other name, no solving. The owner can open such a page in their own Chrome, where Odelia can help
//   fast          eight pages are read at once, in about the time the slowest takes to answer; no browser is started. A
//                 page that is blank without its scripts says needs_browser, and her real browser opens that one
//
// follow() reads on from a page to the pages it links to that speak about the same thing, best first, with no model in
// between: a dozen pages of an agency's site and their exact lines come back from one question.
//
// Runtime-free (Deno, Node): the caller gives it the network. Tests: open_test.ts; measured on real sites by
// scripts/real-web.mjs.
import { groupsOf, passages, plain, readHtml, says, type Doc, type Link, type Passage } from "./read.ts";

export const AGENT = "Mozilla/5.0 (compatible; Odelia/1.0; +https://www.placetta.com/trust#bot)";
/** What a site's robots.txt may call her. */
const NAMES = ["odelia", "placetta"];

/** Sites whose own terms forbid automated tools: she neither reads nor acts there. America.gov, as its terms read on
 *  2026-12-02 (CLAUDE.md, "America.gov's route first"); a site is added here only with the day its terms were read. */
const OFF_LIMITS = ["america.gov"];
export const offLimits = (u: string): boolean => { try { const h = new URL(u).hostname.toLowerCase(); return OFF_LIMITS.some((s) => h === s || h.endsWith("." + s)); } catch { return false; } };

export type Status =
  | "ok"
  /** the page is blank until its own scripts run: her real browser opens it */
  | "needs_browser"
  /** a PDF that is a picture of a page: nothing to read without eyes (web_fetch hands it to the model) */
  | "scan"
  | "not_found" | "refused" | "robot_check" | "robots" | "off_limits" | "private" | "sign_in" | "unreachable" | "slow" | "too_large" | "file" | "bad_address";
export type Opened = {
  /** the address asked for, and the one it ended at */
  asked: string; url: string; status: Status; http?: number; kind?: "html" | "pdf" | "word" | "text"; doc?: Doc; ms: number;
  /** pages of a PDF */
  pages?: number;
  /** the site's certificate chain is incomplete (many agencies forget its middle part): a browser fills the gap itself, so
   *  hers opens the page; one that is expired or somebody else's, no browser opens either */
  chain?: true;
};

export type Net = {
  fetch: typeof fetch;
  /** Is this host on the public internet? */
  guard(host: string): Promise<"ok" | "private" | "unreachable">;
  /** a PDF's words, page by page as lines, or null when they can't be read */
  pdf?(bytes: Uint8Array): Promise<{ text: string; pages: number } | null>;
  /** a zip's files (a .docx), or null */
  unzip?(bytes: Uint8Array, want: (name: string) => boolean): Record<string, Uint8Array> | null;
  /** headers of her own for this address (a signature) */
  headers?(url: string): Record<string, string>;
};

export const MAX_HTML = 6 * 1024 * 1024, MAX_FILE = 20 * 1024 * 1024, HOPS = 8;
const PORTS = new Set(["", "80", "443", "8080", "8443"]);

/** An address she may ask for: http or https, a public-looking name, no user name or password, a web port. */
export function address(raw: string): URL | null {
  let s = String(raw ?? "").trim();
  if (!s || s.length > 2000) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s) || /^[a-z0-9.-]+\.[a-z]{2,}:\d+/i.test(s)) s = "https://" + s.replace(/^\/\//, "");
  let u: URL;
  try { u = new URL(s); } catch { return null; }
  if ((u.protocol !== "https:" && u.protocol !== "http:") || u.username || u.password || !PORTS.has(u.port)) return null;
  if (!u.hostname.includes(".") && !u.hostname.startsWith("[")) return null;
  u.hash = "";
  return u;
}

/* ------------------------------------------------------------------ robots.txt (RFC 9309) */

type Rules = { allow: boolean; path: string }[];
export type Robots = { rules: Rules; delay: number };
export function readRobots(txt: string): Robots {
  const groups: { agents: string[]; rules: Rules; delay: number }[] = []; let cur: (typeof groups)[number] | null = null, open = false;
  for (const raw of txt.slice(0, 500_000).split(/\r\n|\r|\n/)) {
    const m = /^\s*([a-z-]+)\s*:\s*([^#]*)/i.exec(raw); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === "user-agent") { if (!cur || !open) { cur = { agents: [], rules: [], delay: 0 }; groups.push(cur); } cur.agents.push(v.toLowerCase()); open = true; continue; }
    if (!cur) continue;
    if (k === "allow" || k === "disallow") { open = false; if (v) cur.rules.push({ allow: k === "allow", path: v }); else if (k === "disallow") { /* an empty Disallow allows everything */ } }
    else if (k === "crawl-delay") { open = false; cur.delay = Math.min(30, Number(v) || 0); }
  }
  const mine = groups.filter((g) => g.agents.some((a) => NAMES.some((n) => a.split("/")[0].trim() === n)));
  const use = mine.length ? mine : groups.filter((g) => g.agents.includes("*"));
  return { rules: use.flatMap((g) => g.rules), delay: Math.max(0, ...use.map((g) => g.delay)) };
}
const matches = (path: string, rule: string): boolean => {
  const end = rule.endsWith("$"), parts = (end ? rule.slice(0, -1) : rule).split("*");
  if (!path.startsWith(parts[0])) return false;
  let at = parts[0].length;
  for (let i = 1; i < parts.length; i++) {
    if (end && i === parts.length - 1) { const j = path.length - parts[i].length; if (j < at || !path.endsWith(parts[i])) return false; return true; }
    const j = path.indexOf(parts[i], at); if (j < 0) return false; at = j + parts[i].length;
  }
  return !end || at === path.length;
};
/** The longest rule that fits decides; as long as each other, Allow wins. */
export function mayRead(r: Robots, u: URL): boolean {
  const path = u.pathname + u.search; let best: Rules[number] | null = null;
  for (const x of r.rules) if (matches(path, x.path) && (!best || x.path.length > best.path.length || (x.path.length === best.path.length && x.allow))) best = x;
  return best ? best.allow : true;
}

/* ------------------------------------------------------------------ one page */

const CHALLENGE = /just a moment\.\.\.|attention required! \| cloudflare|cf-browser-verification|challenge-platform|cf_chl_|captcha-delivery\.com|_incapsula_resource|request unsuccessful\. incapsula|please enable javascript to view the page content\.\s*your support id|\/tspd\/|verify(ing)? (that )?you are (a )?human|checking (if the site connection is secure|your browser)|are you a robot|access to this page has been denied|px-captcha|awswafcookiedomainlist|gokuprops|hcaptcha\.com\/1\/api|人机验证|安全验证|滑动验证/i;
const GONE = /^\W*(404|410)\b|\b(page|file|resource) (not|could not be|cannot be|can't be) found\b|\bnot found\b|página no encontrada|página não encontrada|page (introuvable|non trouvée)|seite (wurde )?nicht gefunden|pagina non trovata|pagina niet gevonden|nie znaleziono|stránka nenalezena|страница не найдена|页面不存在|找不到(网页|頁面|页面)|ページが見つかりません|페이지를 찾을 수 없습니다|الصفحة غير موجودة|không tìm thấy trang|ไม่พบหน้า|halaman tidak ditemukan/i;
const SIGN_IN = /^[^\p{L}\p{N}]*(?:(?:sign[ -]?in|log[ -]?in|login|iniciar sesión|entrar|connexion|se connecter|anmelden|accedi|تسجيل الدخول|đăng nhập|masuk|войти)(?![\p{L}\p{N}_])|(?:请|請)?(?:登录|登入)|ログイン|로그인)/iu;

/** What a page that answered really is: itself, a refusal, a check for a person, a missing page, a sign-in, or nothing
 *  until its scripts run. The same for a page read plainly and one her browser drew (worker/filer/src/web.ts). */
export function whatIs(http: number, head: (k: string) => string | null, html: string, doc: Doc | null): Status {
  const check = /challenge/i.test(head("cf-mitigated") ?? "") || /captcha|challenge/i.test(head("x-amzn-waf-action") ?? "") || !!head("x-datadome");
  if (http === 401 || http === 407) return "sign_in";
  if (http === 404 || http === 410) return "not_found";
  if (http >= 400) return check || CHALLENGE.test(html.slice(0, 60_000)) ? "robot_check" : http === 403 || http === 429 || http === 451 || http === 406 ? "refused" : http >= 500 ? "unreachable" : "not_found";
  const size = doc ? doc.text.replace(/\s/g, "").length : 0;
  if (check || (html.length < 60_000 && size < 900 && CHALLENGE.test(html))) return "robot_check";
  if (!doc) return "ok";
  if (size < 1500 && (GONE.test(doc.title) || GONE.test(doc.text.split("\n").slice(0, 6).join(" ")))) return "not_found";
  if (size < 700 && (SIGN_IN.test(doc.title) || /<input[^>]+type\s*=\s*["']?password/i.test(html))) return "sign_in";
  return doc.needsBrowser ? "needs_browser" : "ok";
}

const charsetIn = (ct: string) => /charset\s*=\s*["']?\s*([\w:.-]+)/i.exec(ct)?.[1]?.toLowerCase();
/** The page's bytes as text, in the character set it says it is in (its header, then its own tags, then UTF-8). */
export function textOf(b: Uint8Array, contentType: string): string {
  if (b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) return new TextDecoder("utf-8").decode(b);
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder("utf-16le").decode(b);
  if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder("utf-16be").decode(b);
  const head = new TextDecoder("latin1").decode(b.subarray(0, 4096));
  let cs = charsetIn(contentType) ?? charsetIn(/<meta[^>]+charset[^>]*>/i.exec(head)?.[0] ?? "") ?? /<\?xml[^>]+encoding=["']([\w-]+)/i.exec(head)?.[1]?.toLowerCase() ?? "utf-8";
  if (cs === "gb2312" || cs === "gbk") cs = "gb18030";
  if (cs === "tis-620") cs = "windows-874";
  if (cs === "x-sjis") cs = "shift_jis";
  if (cs === "none" || cs === "utf8") cs = "utf-8";
  const as = (c: string, fatal = false) => new TextDecoder(c, { fatal }).decode(b);
  // a page that says one thing and is another: words that aren't valid UTF-8 are never UTF-8, and most that are, are
  if (cs === "utf-8") { try { return as("utf-8", true); } catch { const bad = (as("utf-8").match(/\ufffd/g) ?? []).length; return bad > 40 ? as("windows-1252") : as("utf-8"); } }
  try { const t = as(cs); if (/^(iso-8859-1|latin1|us-ascii|windows-1252)$/.test(cs)) { try { const u = as("utf-8", true); if (/[^\x00-\x7f]/.test(u)) return u; } catch { /* it is what it says */ } } return t; } catch { return as("utf-8"); }
}

async function bytesOf(res: Response, max: number): Promise<Uint8Array | null> {
  if (Number(res.headers.get("content-length") ?? 0) > max) { await res.body?.cancel().catch(() => {}); return null; }
  if (!res.body) return new Uint8Array();
  const r = res.body.getReader(), chunks: Uint8Array[] = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { await r.cancel().catch(() => {}); return null; } chunks.push(value); }
  const out = new Uint8Array(n); let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
}

/** a Word file's words: its paragraphs as lines, its table rows as rows */
function wordText(b: Uint8Array, net: Net): string | null {
  const f = net.unzip?.(b, (n) => n === "word/document.xml"); const x = f?.["word/document.xml"];
  if (!x) return null;
  const html = new TextDecoder().decode(x).replace(/<w:tr[ >]/g, "<tr ").replace(/<\/w:tr>/g, "</tr>").replace(/<w:tc[ >]/g, "<td ").replace(/<\/w:tc>/g, "</td>").replace(/<w:pStyle w:val="Heading\d"\/>/g, "\u0002").replace(/<w:p[ >]/g, "<p ").replace(/<\/w:p>/g, "</p>").replace(/<w:tab\/>/g, " ").replace(/<w:br\/>/g, "<br>").replace(/<\/?w:[^>]*>|<\/?(?:wp|a|pic|mc|v|o|r|wps|wpg|m):?[^>]*>/g, "");
  return readHtml(`<body>${html}</body>`, "https://file.invalid/").text.replace(/^\u0002\s*/gm, "## ");
}

type Jar = Map<string, Map<string, string>>;
const cookiesFor = (jar: Jar, host: string) => [...(jar.get(host) ?? [])].map(([k, v]) => `${k}=${v}`).join("; ");
function keepCookies(jar: Jar, host: string, res: Response) {
  const set = (res.headers as unknown as { getSetCookie?: () => string[] }).getSetCookie?.() ?? [];
  for (const c of set.slice(0, 30)) { const m = /^\s*([^=;\s]+)=([^;]*)/.exec(c); if (!m || m[2].length > 4000) continue; if (!jar.has(host)) jar.set(host, new Map()); jar.get(host)!.set(m[1], m[2]); }
}

/** Her way of reading: one per question (its memory of robots.txt, of pages already read and of how many are open on
 *  one site). lang: the language to ask for first, when the site has more than one. */
export class Reader {
  private robots = new Map<string, Promise<Robots | "down">>();
  private seen = new Map<string, Promise<Opened>>();
  private busy = new Map<string, number>();
  private waiting = new Map<string, (() => void)[]>();
  private hosts = new Map<string, Promise<"ok" | "private" | "unreachable">>();
  private lastAt = new Map<string, number>();
  private net: Net;
  private o: { lang?: string; perSite?: number; ms?: number; page?: number; bytes?: number };
  private bytes = 0;
  /** page: the largest web page taken apart. bytes: how much of them in all; past it, a page is too large. A page's words
   *  cost the server's own time (Supabase gives one call two seconds of it), which waiting for a site doesn't. */
  constructor(net: Net, o: { lang?: string; perSite?: number; ms?: number; page?: number; bytes?: number } = {}) { this.net = net; this.o = o; }

  private async turn<T>(host: string, f: () => Promise<T>): Promise<T> {
    const max = this.o.perSite ?? 3;
    while ((this.busy.get(host) ?? 0) >= max) await new Promise<void>((r) => { this.waiting.set(host, [...(this.waiting.get(host) ?? []), r]); });
    this.busy.set(host, (this.busy.get(host) ?? 0) + 1);
    try { return await f(); } finally { this.busy.set(host, (this.busy.get(host) ?? 1) - 1); const w = this.waiting.get(host) ?? []; w.shift()?.(); this.waiting.set(host, w); }
  }
  private guard(host: string) { if (!this.hosts.has(host)) this.hosts.set(host, this.net.guard(host).catch(() => "unreachable" as const)); return this.hosts.get(host)!; }
  private ask(u: URL, ms: number, jar: Jar): Promise<Response> {
    const cookie = cookiesFor(jar, u.host), lang = this.o.lang;
    return this.net.fetch(u.href, { redirect: "manual", signal: AbortSignal.timeout(ms), headers: { "User-Agent": AGENT, Accept: "text/html,application/xhtml+xml,application/pdf;q=0.9,*/*;q=0.6", "Accept-Language": lang && lang !== "en" ? `${lang},en;q=0.8,*;q=0.5` : "en,*;q=0.5", ...(cookie ? { Cookie: cookie } : {}), ...(this.net.headers?.(u.href) ?? {}) } });
  }
  /** The site's robots.txt, read once. One that isn't there (4xx) allows everything; "down": it couldn't be had. */
  robotsOf(u: URL): Promise<Robots | "down"> {
    const key = u.origin;
    if (!this.robots.has(key)) this.robots.set(key, (async () => {
      let at = new URL("/robots.txt", u.origin);
      for (let hop = 0; hop < 4; hop++) {
        try {
          if (await this.guard(at.hostname) !== "ok") return "down";
          const r = await this.ask(at, 6000, new Map());
          if (r.status >= 300 && r.status < 400) { await r.body?.cancel().catch(() => {}); const n = address(new URL(r.headers.get("location") ?? "", at).href); if (!n) return { rules: [], delay: 0 }; at = n; continue; }
          if (r.status >= 500) { await r.body?.cancel().catch(() => {}); return "down"; }
          if (!r.ok) { await r.body?.cancel().catch(() => {}); return { rules: [], delay: 0 }; }
          const b = await bytesOf(r, 600_000), t = b ? new TextDecoder().decode(b) : "";
          return /<html|<!doctype/i.test(t.slice(0, 400)) ? { rules: [], delay: 0 } : readRobots(t);
        } catch { return "down"; }
      }
      return "down";
    })());
    return this.robots.get(key)!;
  }

  /** Read one page. The same address is read once, however often it is asked for. */
  open(raw: string): Promise<Opened> {
    const u = address(raw), t0 = Date.now();
    if (!u) return Promise.resolve({ asked: raw, url: raw, status: "bad_address", ms: 0 });
    const key = u.href;
    if (!this.seen.has(key)) this.seen.set(key, this.turn(u.hostname, () => this.read(raw, u)).catch((): Opened => ({ asked: raw, url: u.href, status: "unreachable", ms: Date.now() - t0 })));
    return this.seen.get(key)!;
  }
  private async read(asked: string, start: URL): Promise<Opened> {
    const t0 = Date.now(), jar: Jar = new Map(), total = this.o.ms ?? 20000;
    const say = (status: Status, more: Partial<Opened> = {}): Opened => ({ asked, url: u.href, status, ms: Date.now() - t0, ...more });
    let u = start, refreshed = false;
    for (let hop = 0; hop <= HOPS; hop++) {
      if (offLimits(u.href)) return say("off_limits");
      const g = await this.guard(u.hostname);
      if (g !== "ok") return say(g === "private" ? "private" : "unreachable");
      const rb = await this.robotsOf(u);
      if (rb !== "down" && !mayRead(rb, u)) return say("robots");
      if (rb !== "down" && rb.delay) { const wait = (this.lastAt.get(u.hostname) ?? 0) + Math.min(rb.delay, 5) * 1000 - Date.now(); if (wait > 0) await new Promise((r) => setTimeout(r, wait)); }
      this.lastAt.set(u.hostname, Date.now());
      const left = total - (Date.now() - t0);
      if (left < 500) return say("slow");
      let res: Response;
      try { res = await this.ask(u, left, jar); } catch (e) {
        const why = `${(e as Error)?.name} ${(e as Error)?.message} ${((e as Error)?.cause as { code?: string })?.code ?? ""}`, slow = /timeout|timed out|aborted/i.test(why);
        if (/UNABLE_TO_VERIFY_LEAF|UNABLE_TO_GET_ISSUER|UnknownIssuer/i.test(why)) return say("needs_browser", { chain: true });
        // many agencies still answer only on http: tried once, and only when https itself didn't answer
        if (!slow && u.protocol === "https:" && hop === 0 && !/^https:/i.test(asked)) { u = new URL(u.href.replace(/^https:/, "http:")); continue; }
        return say(slow ? "slow" : "unreachable");
      }
      keepCookies(jar, u.host, res);
      if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
        await res.body?.cancel().catch(() => {});
        let n: URL | null = null; try { n = address(new URL(res.headers.get("location")!, u).href); } catch { n = null; }
        if (!n) return say("unreachable", { http: res.status });
        u = n; continue;
      }
      const ct = (res.headers.get("content-type") ?? "").toLowerCase(), http = res.status;
      const head = (k: string) => res.headers.get(k);
      if (http === 401 || http === 407 || http === 404 || http === 410) { await res.body?.cancel().catch(() => {}); return say(whatIs(http, head, "", null), { http }); }
      const pdfish = /pdf/.test(ct) || (/octet-stream|download/.test(ct) && /\.pdf($|\?)/i.test(u.href)), wordish = /wordprocessingml/.test(ct) || (/octet-stream|zip/.test(ct) && /\.docx($|\?)/i.test(u.href));
      let b: Uint8Array | null;
      try { b = await bytesOf(res, pdfish || wordish ? MAX_FILE : MAX_HTML); } catch { return say(Date.now() - t0 > total - 1000 ? "slow" : "unreachable", { http }); }
      if (!b) return say("too_large", { http });
      if (http >= 400) return say(whatIs(http, head, new TextDecoder("latin1").decode(b.subarray(0, 60_000)), null), { http });
      if (pdfish || (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46)) {
        const p = this.net.pdf ? await this.net.pdf(b).catch(() => null) : null;
        if (!p) return say("file", { http, kind: "pdf" });
        const text = p.text.trim(), first = text.split("\n").find((l) => l.length > 8) ?? "";
        const doc: Doc = { url: u.href, title: first.slice(0, 160), lang: "", text, folded: "", links: [], frames: [], needsBrowser: false };
        return say(text.replace(/\s/g, "").length < 40 * Math.max(1, Math.min(p.pages, 3)) ? "scan" : "ok", { http, kind: "pdf", pages: p.pages, doc });
      }
      if (wordish) { const t = wordText(b, this.net); return t ? say("ok", { http, kind: "word", doc: { url: u.href, title: t.split("\n")[0]?.slice(0, 160) ?? "", lang: "", text: t, folded: "", links: [], frames: [], needsBrowser: false } }) : say("file", { http, kind: "word" }); }
      if (/^(image|audio|video|font)\//.test(ct) || /zip|msword|ms-excel|spreadsheetml|presentationml|octet-stream/.test(ct)) return say("file", { http });
      if (b.length > (this.o.page ?? MAX_HTML) || (this.bytes += b.length) > (this.o.bytes ?? Infinity)) return say("too_large", { http });
      const t = textOf(b, ct);
      if (/^text\/plain/.test(ct) || /json/.test(ct)) return say("ok", { http, kind: "text", doc: { url: u.href, title: "", lang: "", text: t.slice(0, 400_000), folded: "", links: [], frames: [], needsBrowser: false } });
      // "this page has moved" written in the page itself
      const mv = !refreshed && t.length < 30_000 ? /<meta[^>]+http-equiv\s*=\s*["']?refresh["']?[^>]*content\s*=\s*["']?\s*\d+\s*;\s*url\s*=\s*['"]?([^"'>\s]+)/i.exec(t) ?? /<body[^>]*>\s*<script[^>]*>\s*(?:window\.|document\.)?location(?:\.href)?\s*=\s*["']([^"']+)["']/i.exec(t) : null;
      if (mv) { let n: URL | null = null; try { n = address(new URL(mv[1].replace(/&amp;/g, "&"), u).href); } catch { n = null; } if (n && n.href !== u.href) { u = n; refreshed = true; continue; } }
      const doc = readHtml(t, u.href), st = whatIs(http, head, t, doc);
      return say(st, { http, kind: "html", ...(st === "robot_check" ? {} : { doc }) });
    }
    return say("unreachable");
  }

  /** Read on from these pages to the ones they link to that speak about the same things, best first, on the same sites
   *  (a government's pages may lead to another office of that government). Stops at o.pages, or when time is up. */
  async follow(start: string[], find: string[], o: { pages?: number; depth?: number; ms?: number } = {}): Promise<Opened[]> {
    const want = Math.min(o.pages ?? 12, 30), deep = o.depth ?? 2, until = Date.now() + (o.ms ?? 25000), groups = groupsOf(find), each = 9000;
    const read: Opened[] = [], known = new Set<string>(), queue: { url: string; score: number; depth: number }[] = [];
    const key = (x: string) => x.split("#")[0].replace(/\/$/, "").replace(/^http:/, "https:");
    const homes = new Set(start.map((s) => siteOf(address(s)?.hostname ?? "")));
    const add = (url: string, score: number, depth: number) => { const k = key(url); if (known.has(k)) return; known.add(k); queue.push({ url, score, depth }); };
    for (const s of start) add(s, 100, 0);
    const running = new Set<Promise<void>>(); let best = 0;
    const next = () => { queue.sort((a, b) => b.score - a.score); return queue.shift(); };
    while ((queue.length || running.size) && Date.now() < until) {
      while (queue.length && running.size < 6 && read.length + running.size < want) {
        const q = next()!;
        // a much weaker link waits for what the pages being read now may lead to
        if (running.size && q.score < best * 0.45) { queue.unshift(q); break; }
        best = Math.max(best * 0.9, q.depth ? q.score : 0);
        const p: Promise<void> = (async () => {
          const got = await Promise.race([this.open(q.url), new Promise<Opened>((r) => setTimeout(() => r({ asked: q.url, url: q.url, status: "slow", ms: each }), Math.min(each, Math.max(500, until - Date.now()))))]);
          read.push(got); known.add(key(got.url));
          const h = siteOf(new URL(got.url).hostname); if (q.depth === 0) homes.add(h);
          if (q.depth >= deep || !got.doc) return;
          for (const l of linksFor(got.doc.links, groups)) {
            let lh = ""; try { lh = siteOf(new URL(l.href).hostname); } catch { continue; }
            // the site she was sent to first; another office of the same government only when little is left here
            const here = homes.has(lh); if (!here && !(governmentName(lh) && [...homes].some((x) => governmentName(x)))) continue;
            add(l.href, (here ? l.score : l.score * 0.35) - q.depth, q.depth + 1);
          }
        })().finally(() => { running.delete(p); });
        running.add(p);
      }
      if (!running.size) break;
      await Promise.race([...running, new Promise((r) => setTimeout(r, Math.max(0, until - Date.now())))]);
      if (read.length >= want) break;
    }
    return read;
  }
}

/** the part of a host's name one owner holds: ica.gov.sg, cdtfa.ca.gov, gov.uk's own pages */
export function siteOf(h: string): string {
  const p = h.toLowerCase().replace(/^www\d?\./, "").split(".");
  if (p.length <= 2) return p.join(".");
  const two = p.slice(-2).join(".");
  return /^(gov|gob|gouv|govt|go|gc|com|co|org|net|ac|edu|or|ne|nic|admin|mil|int|gub|govern)\.[a-z]{2}$/.test(two) || /^(ca|ny|tx|fl|wa|il|nj|pa|ma|oh|ga|nc|va|az|co|md|mi|mn|or|nv|hi)\.(gov|us)$/.test(two) ? p.slice(-3).join(".") : two;
}
export const governmentName = (h: string) => /\.(gov|mil)$/i.test(h) || /(^|\.)(gov|gob|gouv|govt|go|gc|gub|admin|gv|govern|government|regierung)\.[a-z]{2,3}$/i.test(h) || /\.(europa\.eu|eu\.int)$/i.test(h);

const FILE_LINK = /\.(jpe?g|png|gif|svg|webp|mp[34]|zip|rar|xlsx?|pptx?|css|js|ics|rss|xml)(\?|$)/i;
const FURNITURE = /\b(login|log-in|signin|sign-in|logout|register-account|facebook|twitter|instagram|youtube|linkedin|whatsapp|share|print|sitemap|cookie|privacy|terms-of-use|accessibility|careers?|jobs|vacanc|press-release|newsroom|news|noticias|actualites|gallery|photo|video|event|calendar|tender|procurement|archive)\b/i;
/** The page's links that speak about these things, best first. */
export function linksFor(links: Link[], groups: ReturnType<typeof groupsOf>, n = 40): (Link & { score: number })[] {
  const out: (Link & { score: number })[] = [], seen = new Set<string>();
  for (const l of links) {
    const k = l.href.split("#")[0]; if (seen.has(k) || FILE_LINK.test(k)) continue;
    let path = ""; try { path = decodeURIComponent(new URL(k).pathname); } catch { try { path = new URL(k).pathname; } catch { continue; } }
    const t = l.text, p = plain(path.replace(/\.\w{2,5}$/, "").replace(/[-_/]+/g, " ")); let score = 0;
    for (const [i, g] of groups.entries()) {
      const inText = says(t, g), inPath = p ? says(p, g) : 0;
      // the first thing asked is what the page has to be about; the others are what to find on it
      score += (Math.max(inText * 2, inPath * 1.2) + (inText && inPath ? 0.5 : 0)) * (i === 0 ? 1.6 : 1);
    }
    if (!score) continue;
    if (FURNITURE.test(path) || FURNITURE.test(t)) score *= 0.35;
    seen.add(k); out.push({ ...l, score: Math.round(score * 100) / 100 });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, n);
}

type Word = { str: string; x: number; y: number; w: number; h: number };
/** Lines of a PDF page from where its words stand: words on one height are one line, a wide gap is a table's column, and
 *  a page set in two columns of prose is read down the left one, then down the right one. */
export function pdfLines(items: Word[]): string {
  const words = items.filter((i) => i.str.trim()).sort((a, b) => b.y - a.y || a.x - b.x), rows: Word[][] = [];
  for (const i of words) { const r = rows[rows.length - 1], h = Math.max(i.h, 6); if (r && Math.abs(r[0].y - i.y) <= h * 0.45) r.push(i); else rows.push([i]); }
  for (const r of rows) r.sort((a, b) => a.x - b.x);
  const g = gutter(rows);
  if (g === null) return joined(rows);
  // between two lines that run across the page, the left column first, then the right
  const out: string[] = []; let left: Word[][] = [], right: Word[][] = [];
  const flush = () => { for (const s of [left, right]) if (s.length) out.push(joined(s)); left = []; right = []; };
  for (const r of rows) {
    if (r.some((w) => w.x < g - 2 && w.x + w.w > g + 2)) { flush(); out.push(joined([r])); continue; }
    const l = r.filter((w) => w.x + w.w <= g + 2), rr = r.filter((w) => w.x + w.w > g + 2);
    if (l.length) left.push(l); if (rr.length) right.push(rr);
  }
  flush();
  return out.filter(Boolean).join("\n");
}
/** Where the empty strip between two columns of prose is, or null: few lines cross it, many have words on both sides,
 *  and both sides read as sentences (a table's cells don't). */
function gutter(rows: Word[][]): number | null {
  if (rows.length < 14) return null;
  const x0 = Math.min(...rows.map((r) => r[0].x)), x1 = Math.max(...rows.map((r) => Math.max(...r.map((w) => w.x + w.w)))), W = x1 - x0;
  if (W < 200) return null;
  let best: { g: number; cross: number } | null = null;
  for (let g = x0 + W * 0.35; g <= x0 + W * 0.65; g += 3) { const cross = rows.filter((r) => r.some((w) => w.x < g - 1 && w.x + w.w > g + 1)).length; if (!best || cross < best.cross) best = { g, cross }; }
  if (!best || best.cross > rows.length * 0.2) return null;
  const g = best.g, two = rows.filter((r) => r.some((w) => w.x + w.w <= g + 1) && r.some((w) => w.x >= g - 1));
  if (two.length < rows.length * 0.3) return null;
  const len = (f: (w: Word) => boolean) => two.reduce((n, r) => n + r.filter(f).reduce((k, w) => k + w.str.length, 0), 0) / two.length;
  return len((w) => w.x + w.w <= g + 1) >= 24 && len((w) => w.x >= g - 1) >= 24 ? g : null;
}
function joined(rows: Word[][]): string {
  const lines = rows.map((r) => {
    let s = "", end = 0;
    for (const i of r) { const gap = i.x - end, h = Math.max(i.h, 6); s += s ? (gap > h * 1.8 ? " | " : gap > h * 0.12 && !/\s$/.test(s) && !/^\s/.test(i.str) ? " " : "") : ""; s += i.str; end = i.x + i.w; }
    return { t: s.replace(/\s+/g, " ").trim(), y: r[0].y, h: Math.max(...r.map((x) => x.h)) };
  });
  // a sentence that runs on to the next line is one line again; a gap, a bullet or a number starts a new one
  const wide = Math.max(...lines.map((l) => l.t.length)), out: string[] = []; let last: (typeof lines)[number] | null = null;
  for (const l of lines) {
    const near = last && last.y - l.y < Math.max(last.h, l.h, 8) * 1.75;
    const runs = last && !/[.:;!?。：；]$/.test(last.t) && !/^([-•●▪◦*\u2022]|\(?\d{1,2}[.)]|\(?[a-z][.)])\s/i.test(l.t) && !l.t.includes(" | ") && !last.t.includes(" | ") && last.t.length > wide * 0.6;
    if (near && runs && out.length) { const w = out[out.length - 1]; out[out.length - 1] = /[\p{L}]-$/u.test(w) && /^[\p{Ll}]/u.test(l.t) ? w.slice(0, -1) + l.t : w + " " + l.t; } else out.push(l.t);
    last = l;
  }
  return out.join("\n");
}

/** The best lines of everything read, each with the page it is on: a page whose title is about the first thing asked
 *  counts for more than one that only mentions it. */
export function bestLines(read: Opened[], find: string[], n = 14, each = 4): (Passage & { url: string; title: string; updated?: string })[] {
  const g = groupsOf(find), out: (Passage & { url: string; title: string; updated?: string })[] = [], seen = new Set<string>();
  for (const o of read) {
    if (o.status !== "ok" || !o.doc) continue;
    const d = o.doc, about = g[0] ? Math.min(1, says(`${d.title} ${decodeURI_(o.url)}`, g[0]) / 1.2) : 0;
    for (const p of passages([d.text, d.folded].filter(Boolean).join("\n"), find, each)) { const k = plain(p.text).slice(0, 160); if (seen.has(k)) continue; seen.add(k); out.push({ ...p, score: Math.round(p.score * (1 + about * 0.6) * 100) / 100, url: o.url, title: d.title, ...(d.updated ? { updated: d.updated } : {}) }); }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, n);
}
const decodeURI_ = (u: string) => { try { return decodeURIComponent(new URL(u).pathname).replace(/[-_/.]+/g, " "); } catch { return ""; } };

/** What came back for a question, small enough to read: each page with its best lines, and where to look next. */
export type Answer = { url: string; asked?: string; title?: string; lang?: string; updated?: string; status: Status; http?: number; kind?: Opened["kind"]; pages?: number; lines?: Passage[]; text?: string; more?: boolean; links?: Link[]; ms: number };
export function answerOf(o: Opened, find: string[], k: { lines?: number; text?: number; links?: number } = {}): Answer {
  const d = o.doc, all = d ? [d.text, d.folded].filter(Boolean).join("\n") : "";
  const lines = d && find.length ? passages(all, find, k.lines ?? 6) : [];
  const text = d && k.text ? all.slice(0, k.text) : undefined;
  return { url: o.url, ...(o.asked !== o.url ? { asked: o.asked } : {}), ...(d?.title ? { title: d.title } : {}), ...(d?.lang ? { lang: d.lang } : {}), ...(d?.updated ? { updated: d.updated } : {}), status: o.status, ...(o.http ? { http: o.http } : {}), ...(o.kind && o.kind !== "html" ? { kind: o.kind } : {}), ...(o.pages ? { pages: o.pages } : {}),
    ...(find.length ? { lines } : {}), ...(text !== undefined ? { text, more: all.length > text.length } : {}), ...(d && (k.links ?? 0) > 0 ? { links: linksFor(d.links, groupsOf(find), k.links).map(({ text: t, href }) => ({ text: t, href })) } : {}), ms: o.ms };
}
