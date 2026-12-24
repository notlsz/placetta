// What the browse function does, apart from who is asking (index.ts): read pages, read on through a site, prove a
// sentence is on a page, and hand a page that needs a real browser to hers (worker/filer/src/web.ts). No model is called
// here: what comes back is the pages' own words, picked by code. Tests: browse_test.ts, with a made-up web.
import { address, answerOf, bestLines, Reader, type Answer, type Net, type Opened } from "../_shared/web/open.ts";
import { markedLink, quoteOn, type Doc } from "../_shared/web/read.ts";

export const MAX_READ = 10, MAX_FOLLOW = 20, MAX_QUOTES = 20, FULL = 24_000;
/** A step on the page she has open: the words her model writes, checked again where it is done (web.ts). */
export type Step = { do: "click" | "type" | "select" | "scroll" | "back" | "go" | "wait"; on?: string; text?: string; option?: string; dir?: "down" | "up"; url?: string };
export type Asked =
  | { action: "read"; urls: string[]; find: string[]; full: boolean; lang: string }
  | { action: "follow"; urls: string[]; find: string[]; pages: number; lang: string }
  | { action: "check"; quotes: { url: string; quote: string }[]; lang: string }
  | { action: "use"; session: string; url: string; steps: Step[]; find: string[]; lang: string; yes: string }
  | { action: "take"; session: string; agreed: boolean }
  | { action: "back"; session: string }
  | { action: "close"; session: string }
  | { action: "warm" };
const SESSION = /^[A-Za-z0-9_-]{16,64}$/;

const str = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const list = (v: unknown, n: number, len: number) => (Array.isArray(v) ? v.map((x) => str(x, len)).filter(Boolean).slice(0, n) : []);
const DO = new Set(["click", "type", "select", "scroll", "back", "go", "wait"]);
/** The request as sent, made safe: known actions, known steps, short words. Null when there is nothing to do. */
export function asked(b: Record<string, unknown>): Asked | null {
  const lang = /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/i.test(str(b.lang, 12)) ? str(b.lang, 12) : "en", find = list(b.find, 12, 80), urls = [...new Set(list(b.urls, MAX_READ, 2000))];
  switch (b.action) {
    case "read": return urls.length ? { action: "read", urls, find, full: b.full === true, lang } : null;
    case "follow": return urls.length && find.length ? { action: "follow", urls: urls.slice(0, 4), find, pages: Math.max(2, Math.min(MAX_FOLLOW, Math.floor(Number(b.pages)) || 12)), lang } : null;
    case "check": { const q = (Array.isArray(b.quotes) ? b.quotes : []).slice(0, MAX_QUOTES).map((x) => ({ url: str((x as { url?: unknown })?.url, 2000), quote: str((x as { quote?: unknown })?.quote, 1500) })).filter((x) => x.url && x.quote); return q.length ? { action: "check", quotes: q, lang } : null; }
    case "use": {
      const steps = (Array.isArray(b.steps) ? b.steps : []).slice(0, 12).map((x) => { const s = (x ?? {}) as Record<string, unknown>; return DO.has(String(s.do)) ? { do: s.do, ...(str(s.on, 60) ? { on: str(s.on, 60) } : {}), ...(typeof s.text === "string" ? { text: s.text.slice(0, 1000) } : {}), ...(str(s.option, 200) ? { option: str(s.option, 200) } : {}), ...(s.dir === "up" || s.dir === "down" ? { dir: s.dir } : {}), ...(str(s.url, 2000) ? { url: str(s.url, 2000) } : {}) } as Step : null; }).filter((x): x is Step => !!x);
      const session = SESSION.test(str(b.session, 64)) ? str(b.session, 64) : "", url = str(b.url, 2000);
      return session || url ? { action: "use", session, url, steps, find, lang, yes: str(b.yes, 200) } : null;
    }
    // the person's own hands on her page: taken with one press, given back with another (index.ts lets only a person do it)
    case "take": case "back": case "close": { const s = str(b.session, 64); return !SESSION.test(s) ? null : b.action === "take" ? { action: "take", session: s, agreed: b.agreed === true } : { action: b.action, session: s }; }
    case "warm": return { action: "warm" };
    default: return null;
  }
}

export type Rendered = { url: string; status: Opened["status"]; doc?: Doc; ms: number };
export type Deps = {
  net: Net;
  /** her real browser: null when it isn't set up. A page that draws itself is read there; use and close go there whole */
  browser: { read(urls: string[], lang: string, ms: number): Promise<Rendered[] | null>; use(q: Extract<Asked, { action: "use" }>, ws: string): Promise<Record<string, unknown>>; close(session: string, ws: string): Promise<void>; wake(): void; hands(q: { action: "take" | "back"; session: string; agreed?: boolean }, ws: string): Promise<Record<string, unknown>> } | null;
};

/** Pages that are blank without their scripts, opened in her real browser: at most three a question, in the time left. */
async function drawn(got: Opened[], d: Deps, lang: string, ms: number): Promise<Opened[]> {
  const blank = got.filter((o) => o.status === "needs_browser").slice(0, 3);
  if (!blank.length || !d.browser || ms < 4000) return got;
  const r = await d.browser.read(blank.map((o) => o.url), lang, ms).catch(() => null);
  if (!r) return got;
  return got.map((o) => { const k = blank.indexOf(o), x = k >= 0 ? r[k] : undefined; return x ? { ...o, status: x.status, url: x.url || o.url, ...(x.doc ? { doc: x.doc, kind: "html" as const } : {}), ms: o.ms + x.ms } : o; });
}

const SAY: Record<string, string> = {
  refused: "The site refused the request. Don't try another way around it: use another official page, or offer the person their own Chrome (Odelia in Chrome).",
  robot_check: "The site asks for a person (a CAPTCHA or a browser check). Never worked around: use another official page, or offer the person their own Chrome (Odelia in Chrome).",
  robots: "The site asks automated tools not to read this page (robots.txt). Use another official page.",
  off_limits: "This site's terms forbid automated tools. Use the agency's own page it links to.",
  needs_browser: "This page is blank until its scripts run. Open it with use_browser.",
  scan: "This PDF is a picture of a page, with no words in it. Read it with web_fetch, which shows it to you.",
  sign_in: "This page is behind a sign-in. Only the person can open it.", not_found: "There is no page at this address.", private: "Not a public website.", unreachable: "The site didn't answer.", slow: "The site took too long to answer.",
  too_large: "The page is too large to read here.", file: "This is a file with no words to read here.", bad_address: "That isn't a web address.",
};
const withWhy = (a: Answer) => (a.status === "ok" ? a : { ...a, why: SAY[a.status] ?? "" });

export async function handle(q: Asked, d: Deps, ws: string): Promise<Record<string, unknown>> {
  const t0 = Date.now();
  // her browser sleeps when nobody needs it, and takes a minute to wake: asked while the person is still typing
  if (q.action === "warm") { d.browser?.wake(); return { ok: true }; }
  if (q.action === "close") { await d.browser?.close(q.session, ws).catch(() => undefined); return { closed: true }; }
  if (q.action === "take" || q.action === "back") return d.browser ? await d.browser.hands(q, ws) : { error: "Her browser isn't set up here." };
  if (q.action === "use") return d.browser ? await d.browser.use(q, ws) : { error: "Her browser isn't set up here. Read pages with read_web." };
  const r = new Reader(d.net, { lang: q.lang, bytes: 9_000_000 });
  if (q.action === "read") {
    const got = await drawn(await Promise.all(q.urls.map((u) => r.open(u))), d, q.lang, 26_000 - (Date.now() - t0));
    // one page asked for in full gets its words; several get their best lines each
    const text = q.full ? Math.floor(FULL / Math.min(got.length, 4)) : q.find.length ? 0 : Math.floor(12_000 / got.length);
    return { pages: got.map((o) => withWhy(answerOf(o, q.find, { lines: 6, links: q.find.length ? 6 : 0, ...(text ? { text } : {}) }))), ms: Date.now() - t0 };
  }
  if (q.action === "follow") {
    const got = await drawn(await r.follow(q.urls, q.find, { pages: q.pages, ms: 22_000 }), d, q.lang, 30_000 - (Date.now() - t0));
    return { best: bestLines(got, q.find, 16).map((b) => ({ ...b, link: markedLink(b.url, b.text) })), read: got.map((o) => ({ url: o.url, ...(o.doc?.title ? { title: o.doc.title } : {}), status: o.status, ...(o.doc?.updated ? { updated: o.doc.updated } : {}) })), ms: Date.now() - t0 };
  }
  // a quote is on the page or it isn't: read today, compared by code
  const got = new Map<string, Opened>(), urls = [...new Set(q.quotes.map((x) => address(x.url)?.href ?? x.url))];
  const opened = await drawn(await Promise.all(urls.map((u) => r.open(u))), d, q.lang, 26_000 - (Date.now() - t0));
  urls.forEach((u, i) => got.set(u, opened[i]));
  return { quotes: q.quotes.map((x) => {
    const o = got.get(address(x.url)?.href ?? x.url)!;
    if (o.status !== "ok" || !o.doc) return { url: x.url, quote: x.quote, on_page: null, why: SAY[o.status] ?? "The page couldn't be read." };
    const said = quoteOn([o.doc.text, o.doc.folded].filter(Boolean).join("\n"), x.quote);
    return said ? { url: o.url, quote: said, on_page: true, link: markedLink(o.url, said), ...(o.doc.updated ? { updated: o.doc.updated } : {}) } : { url: o.url, quote: x.quote, on_page: false };
  }), ms: Date.now() - t0 };
}
