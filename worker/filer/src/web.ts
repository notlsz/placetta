// Odelia's own browser on any public website, for the chat and for her work in the background (supabase/functions/browse
// sends it here). Two uses:
//
//   read   pages that are blank until their own scripts run: opened side by side in one browser, read as a person sees
//          them (web components and frames too), and closed. Everything else is read without a browser (_shared/web).
//   use    one page she works for the person: she looks, clicks, types, chooses and goes on, a few steps at a time, and
//          each answer is the page as it is now. The person watches it live in the chat and takes it over with one press.
//
// What she never does here, whatever the page or the model says (test/web.test.ts):
//   sends        a button that files, sends, pays, signs, agrees, books, registers or deletes is the person's to press
//                (a search is not one of these: a lookup button, or a form that only asks for a page)
//   secrets      a password, a code, a card, a bank or an ID number is the person's to type
//   puzzles      a CAPTCHA or a "checking your browser" page is the person's; nothing here solves or gets around one
//   inside       only the public internet: every address is looked up and refused when it points inside a private network
//   forbidden    a site whose terms forbid automated tools (open.ts offLimits)
//   recorded     a browser its provider records is handed to a person only once they agreed to be recorded
// Nothing outlives a page: a new, empty browser each time, no sign-in kept, five minutes without a step closes it.
import { randomBytes } from "node:crypto";
import type { Page, Response } from "playwright-core";
import { address, offLimits, whatIs, type Status } from "../../../supabase/functions/_shared/web/open.ts";
import { groupsOf, passages, readHtml, says, type Doc } from "../../../supabase/functions/_shared/web/read.ts";
import { captchaOn, commitEl, secretEl, siteOf } from "../../../supabase/functions/browser-step/policy.ts";
import { declarationLines, isFinal, type Control, type PageState } from "./guards.ts";
import { chooseDrawn, clearCover, mayConfirm, pressingOn, during, quiet, whereOn } from "./hands.ts";
import type { LiveViews } from "./live.ts";
import { locate, pageState, tick } from "./page.ts";
import type { Session } from "./run.ts";
import { schemeAllowed } from "./sandbox.ts";

export type Step = { do: "click" | "type" | "select" | "scroll" | "back" | "go" | "wait"; on?: string; text?: string; option?: string; dir?: "down" | "up"; url?: string };
export type WebDeps = {
  open(): Promise<Session>;
  guard(host: string): Promise<"ok" | "private" | "unreachable">;
  live: LiveViews;
  /** the browser runs in this container: every request it makes is checked, not only each page */
  local: boolean;
  /** pages worked at once, across everyone (default 2) */
  max?: number; idleMs?: number; lifeMs?: number;
  now?: () => number;
  log?: (line: string) => void;
  /** what counts as a web address (tests serve theirs on a port no public site uses) */
  address?: typeof address;
};
type Rendered = { url: string; status: Status; doc?: Doc; ms: number };
type Thing = { ref: string; kind: "box" | "tick" | "choice" | "button" | "link"; selector: string; label: string; href?: string; c?: Control };
type Working = {
  id: string; ws: string; s: Session; born: number; last: number; things: Map<string, Thing>; typed: number; busy: Promise<unknown>;
  http: { status: number; heads: Record<string, string> }; at: { x: number; y: number } | null; next?: string; pressing: boolean; bad?: Status;
  watch?: { token: string; url: string } | null; hand?: { token: string; url: string } | null; file?: string;
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const short = (s: string, n: number) => { const t = clean(s); return t.length > n ? t.slice(0, n - 1) + "…" : t; };

/** The page as a person sees it, as HTML read.ts can read: what is hidden is marked hidden, web components and the page's
 *  own frames are opened out, and a drawn block is a block. */
export async function drawnHtml(page: Page): Promise<string> {
  const f = () => {
    let n = 0; const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), KEEP = ["href", "alt", "value", "type", "datetime", "role", "aria-label", "open", "lang", "data-label"];
    const BLOCK = /^(address|article|aside|blockquote|body|dd|details|dialog|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|legend|li|main|menu|nav|ol|p|pre|section|summary|table|tbody|tfoot|thead|tr|td|th|ul|caption|option|select|a|button|label|span)$/;
    const walk = (node: Node, deep: number): string => {
      if (node.nodeType === 3) return esc((node as Text).data);
      if (node.nodeType !== 1 || deep > 200 || ++n > 50_000) return "";
      const el = node as HTMLElement, t = el.localName;
      if (/^(style|noscript|template|svg|canvas|video|audio|script|math)$/.test(t)) return "";
      if (t === "br" || t === "hr") return `<${t}>`;
      const st = el.ownerDocument.defaultView!.getComputedStyle(el), off = st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity) < 0.02 && !el.querySelector("input");
      let a = ""; for (const k of KEEP) { const v = el.getAttribute(k); if (v !== null) a += ` ${k}="${esc(v.slice(0, 2000)).replace(/"/g, "&quot;")}"`; }
      if (off) a += " hidden";
      if (t === "input" || t === "img") return `<${t}${a}>`;
      if (t === "iframe" || t === "frame") { try { const b = (el as HTMLIFrameElement).contentDocument?.body; if (b) return `<section${off ? " hidden" : ""}>${walk(b, deep + 1)}</section>`; } catch { /* another site's */ } return ""; }
      const kids = t === "slot" ? ((el as HTMLSlotElement).assignedNodes({ flatten: true }).length ? (el as HTMLSlotElement).assignedNodes({ flatten: true }) : Array.from(el.childNodes)) : Array.from((el.shadowRoot ?? el).childNodes);
      const inner = kids.map((k) => walk(k, deep + 1)).join(""), as = /^(block|flex|grid|list-item|table|flow-root)/.test(st.display) && (/^(span|label|button)$/.test(t) || !BLOCK.test(t)) ? "div" : t;
      return `<${as}${a}>${inner}</${as}>`;
    };
    const d = document, meta = Array.from(d.querySelectorAll("meta[name], meta[property]")).slice(0, 60).map((m) => `<meta name="${esc(m.getAttribute("name") ?? m.getAttribute("property") ?? "").replace(/"/g, "")}" content="${esc(m.getAttribute("content") ?? "").replace(/"/g, "&quot;")}">`).join("");
    return `<html lang="${(d.documentElement.lang || "").replace(/[^\w-]/g, "")}"><head><title>${esc(d.title)}</title>${meta}</head>${d.body ? walk(d.body, 0) : "<body></body>"}<script></script></html>`;
  };
  return await page.evaluate(f);
}

/** An answer, or `or` once ms have passed: a page that never answers (Chromium's own PDF viewer runs no script) can't hold
 *  her (the first run of web.test.ts waited a minute on one). */
const inTime = <T,>(p: Promise<T>, ms: number, or: T): Promise<T> => { let t: ReturnType<typeof setTimeout>; return Promise.race([p.catch(() => or), new Promise<T>((r) => { t = setTimeout(() => r(or), ms); })]).finally(() => clearTimeout(t)); };
/** A file, not a page, by what the site says it sent. */
const FILE = /pdf|octet-stream|zip|msword|officedocument|ms-excel|^(image|audio|video|font)\//i;

/** Until the page has drawn itself: its words stopped growing and nothing on it is changing, or time is up. */
export async function settled(page: Page, most = 9000): Promise<void> {
  const until = Date.now() + most; let last = -1;
  await page.waitForLoadState("domcontentloaded", { timeout: most }).catch(() => undefined);
  while (Date.now() < until) {
    await inTime(quiet(page, 200, 1200), 2500, undefined);
    const n = await inTime(page.evaluate(() => { const t = (document.body?.innerText ?? "").replace(/\s/g, "").length; return t + Array.from(document.querySelectorAll("*")).slice(0, 4000).reduce((k, e) => k + (e.shadowRoot?.textContent?.replace(/\s/g, "").length ?? 0), 0); }), 2500, -1);
    if (n > 60 && n === last) return;
    last = n;
    if (n <= 60) await sleep(200);
  }
}

const HOLD = {
  sends: "This button files, sends, pays, signs, agrees or registers something, so the person presses it: tell them what it does and to tap Take control on the page.",
  secret: "This box takes a password, a code, a card, a bank or an ID number, so the person types it: tell them which one and to tap Take control on the page.",
  agree: "This box is a declaration or an agreement. The person reads it and ticks it: tell them to tap Take control on the page.",
  captcha: "This page asks for a person (a CAPTCHA). The person answers it: tell them to tap Take control on the page. Never look for a way around it.",
  leave: "This goes on to another site after details were typed on this one. Ask the person first; if they agree, open that address yourself.",
  theirs: "The person has the page right now. Wait for them to hand it back.",
};
const AGREES = /\b(i|we) (agree|accept|certify|declare|attest|consent|acknowledge|understand|authori[sz]e|have read)\b|under penalty|terms (and|&) conditions|privacy policy|同意|声明|聲明|承诺/i;
/** A button that only looks something up or moves about, in the languages the agencies write in. */
export const LOOKS_UP = /(?<![\p{L}\p{N}_])(?:search|find|look ?up|filter|show|view|next|previous|back|more|go|check availability|clear|reset|expand|open|close|continue to (?:site|page)|buscar|consultar|rechercher|suchen|cerca|zoek|szukaj|hledat|поиск|найти|ara|tìm kiếm|cari)(?![\p{L}\p{N}_])|بحث|ค้นหา|搜索|搜尋|查询|查詢|検索|검색|조회/iu;

export class Web {
  private open = new Map<string, Working>();
  private warm: { s: Session; until: number; using: number } | null = null;
  private opening: Promise<Session> | null = null;
  private d: WebDeps;
  private now: () => number;
  private hosts = new Map<string, { at: number; v: Promise<"ok" | "private" | "unreachable"> }>();
  private timer: ReturnType<typeof setInterval>;
  constructor(d: WebDeps) { this.d = d; this.now = d.now ?? Date.now; this.timer = setInterval(() => void this.sweep(), 15_000); this.timer.unref?.(); }
  get count() { return this.open.size; }
  private addr(raw: string) { return (this.d.address ?? address)(raw); }
  private get idle() { return this.d.idleMs ?? 5 * 60_000; }
  private get life() { return this.d.lifeMs ?? 14 * 60_000; }

  private guard(host: string) {
    const h = this.hosts.get(host);
    if (h && this.now() - h.at < 60_000) return h.v;
    const v = this.d.guard(host).catch(() => "unreachable" as const); this.hosts.set(host, { at: this.now(), v }); if (this.hosts.size > 2000) this.hosts.clear();
    return v;
  }
  /** One page of a browser, held to the public web. In this container every request is looked up; a browser elsewhere has
   *  each page it goes to checked. */
  private async fence(page: Page, on: { refused(st: Status): void; popup?(url: string): void }): Promise<void> {
    if (this.d.local) {
      await page.route("**/*", async (route) => {
        const url = route.request().url();
        if (!schemeAllowed(url)) return route.abort("blockedbyclient").catch(() => undefined);
        if (/^https?:/i.test(url)) {
          let h = ""; try { h = new URL(url).hostname; } catch { return route.abort("blockedbyclient").catch(() => undefined); }
          const g = await this.guard(h.replace(/^\[|\]$/g, ""));
          if (g !== "ok") { if (route.request().isNavigationRequest() && route.request().frame() === page.mainFrame()) on.refused(g === "private" ? "private" : "unreachable"); return route.abort("blockedbyclient").catch(() => undefined); }
        }
        return route.continue().catch(() => undefined);
      });
    } else page.on("framenavigated", (f) => {
      if (f !== page.mainFrame() || !/^https?:/i.test(f.url())) return;
      void this.guard(new URL(f.url()).hostname).then((g) => { if (g === "private") { on.refused("private"); void page.goto("about:blank").catch(() => undefined); } });
    });
    page.on("dialog", (d) => { if (mayConfirm(pressingOn(page), d.type(), d.message())) d.accept().catch(() => undefined); else d.dismiss().catch(() => undefined); });
  }

  /* ---------------------------------------------------------------- pages that draw themselves */

  private async reader(): Promise<Session> {
    if (this.warm && this.warm.s.browser.isConnected()) return this.warm.s;
    this.opening ??= this.d.open().finally(() => { this.opening = null; });
    const s = await this.opening; this.warm ??= { s, until: 0, using: 0 }; if (this.warm.s !== s && !this.warm.s.browser.isConnected()) this.warm = { s, until: 0, using: 0 };
    return s;
  }
  async read(urls: string[], ms = 24_000): Promise<Rendered[]> {
    const t0 = this.now(), s = await this.reader(), w = this.warm!; w.using++;
    try { return await Promise.all(urls.slice(0, 4).map((u) => this.readOne(s, u, Math.max(3000, ms - (this.now() - t0))))); }
    finally { w.using--; w.until = this.now() + 45_000; }
  }
  private async readOne(s: Session, raw: string, ms: number): Promise<Rendered> {
    const t0 = this.now(), u = this.addr(raw); let bad: Status | null = null;
    const say = (status: Status, url = u?.href ?? raw, doc?: Doc): Rendered => ({ url, status, ...(doc ? { doc } : {}), ms: this.now() - t0 });
    if (!u) return say("bad_address"); if (offLimits(u.href)) return say("off_limits");
    const g = await this.guard(u.hostname); if (g !== "ok") return say(g);
    const page = await s.page.context().newPage().catch(() => null); if (!page) return say("unreachable");
    try {
      await this.fence(page, { refused: (st) => { bad = st; } });
      let res: Response | null = null;
      try { res = await page.goto(u.href, { waitUntil: "domcontentloaded", timeout: ms }); } catch (e) { return say(bad ?? (/Timeout/.test(String(e)) ? "slow" : /ERR_ABORTED|Download/i.test(String(e)) ? "file" : "unreachable")); }
      if (FILE.test(res?.headers()["content-type"] ?? "")) return say("file");
      await settled(page, Math.min(10_000, ms - (this.now() - t0)));
      if (bad) return say(bad);
      const html = await drawnHtml(page), doc = readHtml(html, page.url()), heads = res?.headers() ?? {};
      let st = whatIs(res?.status() ?? 200, (k) => heads[k] ?? null, html + (await page.title()), doc);
      if (st === "needs_browser" && doc.text.replace(/\s/g, "").length > 20) st = "ok";   // a short page is a page once it is drawn
      return say(st, page.url(), st === "robot_check" ? undefined : { ...doc, needsBrowser: false });
    } catch { return say("unreachable"); } finally { await page.close().catch(() => undefined); }
  }

  /* ---------------------------------------------------------------- one page, worked for the person */

  private find(id: string, ws: string): Working | null { const w = this.open.get(id); return w && w.ws === ws ? w : null; }
  private async sweep(): Promise<void> {
    const t = this.now();
    for (const w of [...this.open.values()]) if (t - w.last > this.idle || t - w.born > this.life || !w.s.browser.isConnected()) await this.end(w);
    if (this.warm && !this.warm.using && this.warm.until && t > this.warm.until) { const s = this.warm.s; this.warm = null; await s.close().catch(() => undefined); }
  }
  private async end(w: Working): Promise<void> { this.open.delete(w.id); this.d.live.close(w.watch?.token); this.d.live.close(w.hand?.token); await w.s.close().catch(() => undefined); }
  async stop(): Promise<void> { clearInterval(this.timer); for (const w of [...this.open.values()]) await this.end(w); if (this.warm) { await this.warm.s.close().catch(() => undefined); this.warm = null; } }

  private async start(ws: string): Promise<Working | null> {
    // one page a business at a time; past the limit, the one that has waited longest without a step makes room
    for (const w of [...this.open.values()]) if (w.ws === ws) await this.end(w);
    if (this.open.size >= (this.d.max ?? 2)) { const old = [...this.open.values()].filter((w) => !w.hand).sort((a, b) => a.last - b.last)[0]; if (!old || this.now() - old.last < 60_000) return null; await this.end(old); }
    const s = await this.d.open(), t = this.now();
    const w: Working = { id: randomBytes(18).toString("base64url"), ws, s, born: t, last: t, things: new Map(), typed: 0, busy: Promise.resolve(), http: { status: 200, heads: {} }, at: null, pressing: false };
    await this.fence(s.page, { refused: (st) => { w.bad = st; } });
    s.page.on("response", (r) => { try { if (r.request().isNavigationRequest() && r.frame() === s.page.mainFrame() && (r.status() < 300 || r.status() >= 400)) w.http = { status: r.status(), heads: r.headers() }; } catch { /* a frame that is gone */ } });
    s.page.on("download", (d) => { w.file = d.url(); d.cancel().catch(() => undefined); });
    // a link that opens a new window: she goes there in her one window
    s.page.context().on("page", async (p) => {
      if (p === s.page) return;
      const until = Date.now() + 1500; while (!/^https?:/i.test(p.url()) && Date.now() < until && !p.isClosed()) await sleep(40);
      if (w.pressing && this.addr(p.url())) w.next = p.url(); await p.close().catch(() => undefined);
    });
    w.watch = this.d.live.open(s.page, this.life, undefined, undefined, undefined, () => w.at);
    this.open.set(w.id, w);
    return w;
  }
  private async go(w: Working, raw: string): Promise<string | null> {
    const u = this.addr(raw);
    if (!u) return "That isn't a web address."; if (offLimits(u.href)) return "This site's terms forbid automated tools. Use the agency's own page.";
    const g = await this.guard(u.hostname); if (g !== "ok") return g === "private" ? "Not a public website." : "The site didn't answer.";
    w.bad = undefined; w.file = undefined;
    try { await w.s.page.goto(u.href, { waitUntil: "domcontentloaded", timeout: 30_000 }); }
    catch (e) { if (w.bad) return "Not a public website."; if (w.file || /ERR_ABORTED|Download/i.test(String(e))) return `That address is a file, not a page. Read it with read_web: ${u.href}`; return /Timeout/.test(String(e)) ? "The site took too long to answer." : "The site didn't answer."; }
    if (await this.isFile(w)) return `That address is a file, not a page. Read it with read_web: ${u.href}`;
    await settled(w.s.page); return null;
  }
  /** The window went to a file (a PDF opened in Chromium's viewer): it is named and she goes back to the page. */
  private async isFile(w: Working): Promise<string | null> {
    if (!FILE.test(w.http.heads["content-type"] ?? "")) return null;
    const url = w.s.page.url(); w.http = { status: 200, heads: {} };
    await w.s.page.goBack({ waitUntil: "commit", timeout: 8000 }).catch(() => undefined);
    return url;
  }

  /** What is on the page to work with, each with a short name the next step uses. */
  private things(st: PageState, find: string[]): Thing[] {
    const out: Thing[] = [], groups = groupsOf(find);
    st.controls.slice(0, 80).forEach((c, i) => { if (!c.off) out.push({ ref: `c${i + 1}`, kind: c.type === "checkbox" || c.type === "radio" ? "tick" : c.tag === "select" || c.drawn || c.options ? "choice" : "box", selector: c.selector, label: clean([c.group && c.group !== c.label ? c.group : "", c.label || c.hint || c.name].filter(Boolean).join(": ")), c }); });
    st.buttons.filter((b) => !b.off && b.text).slice(0, 50).forEach((b, i) => out.push({ ref: `b${i + 1}`, kind: "button", selector: b.selector, label: clean(b.text + (b.row ? ` (${b.row})` : "")) }));
    const links = st.links.map((l, i) => ({ l, i, s: groups.reduce((n, g) => n + says(l.text, g), 0) })).filter((x) => x.l.text && x.l.href);
    links.sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 45).forEach(({ l }, i) => out.push({ ref: `l${i + 1}`, kind: "link", selector: l.selector, label: clean(l.text), href: l.href }));
    return out;
  }
  private line(t: Thing): string {
    const c = t.c;
    if (t.kind === "link") { let to = t.href ?? ""; try { const u = new URL(to); to = u.hostname.replace(/^www\./, "") + u.pathname; } catch { /* as it is */ } return `${t.ref} link "${short(t.label, 90)}" -> ${short(to, 90)}`; }
    if (!c) return `${t.ref} button "${short(t.label, 90)}"`;
    const hidden = c.type === "password" || secretEl({ i: 0, tag: c.tag, type: c.type, label: c.label, autocomplete: c.autocomplete });
    const now = hidden ? " (the person's to type)" : t.kind === "tick" ? (c.checked ? " (ticked)" : "") : c.value ? ` = "${short(c.value, 60)}"` : "";
    return `${t.ref} ${t.kind === "tick" ? c.type : t.kind === "choice" ? "dropdown" : "box"} "${short(t.label, 110)}"${now}${c.required ? " required" : ""}${t.kind === "choice" && c.options?.length ? ` [${c.options.slice(0, 12).map((o) => short(o, 40)).join(" / ")}${c.options.length > 12 ? ` and ${c.options.length - 12} more` : ""}]` : ""}${c.hint && c.hint !== c.label ? ` hint: ${short(c.hint, 50)}` : ""}`;
  }
  private async look(w: Working, find: string[], did: { step: string; ok: boolean; why?: string }[] = [], ask?: string): Promise<Record<string, unknown>> {
    const page = w.s.page, [html, st] = await Promise.all([inTime(drawnHtml(page), 15_000, ""), pageState(page)]), doc = readHtml(html, page.url());
    const what = w.bad ?? whatIs(w.http.status, (k) => w.http.heads[k] ?? null, html, doc), captcha = captchaOn({ url: st.url, title: st.title, text: st.text, els: [], frames: st.frames, markers: st.markers });
    const list = this.things(st, find); w.things = new Map(list.map((t) => [t.ref, t]));
    const all = [doc.text, doc.folded].filter(Boolean).join("\n");
    return {
      session: w.id, url: page.url(), title: doc.title, ...(doc.lang ? { lang: doc.lang } : {}), ...(what === "ok" || what === "needs_browser" || what === "sign_in" ? {} : { status: what }),
      ...(did.length ? { did } : {}), ...(ask ? { ask_person: ask } : captcha || what === "robot_check" ? { ask_person: HOLD.captcha } : what === "sign_in" ? { ask_person: "This page is a sign-in. The person signs in: tell them to tap Take control on the page." } : {}),
      ...(find.length ? { lines: passages(all, find, 8) } : {}), text: doc.text.slice(0, find.length ? 1500 : 5000), on_page: list.map((t) => this.line(t)),
      ...(w.watch ? { watch: w.watch.url } : {}), closes_in_s: Math.round(Math.min(this.idle, this.life - (this.now() - w.born)) / 1000),
    };
  }

  /** One step, checked and done. Its words when it isn't: a hold is the person's, an error is hers to fix. */
  private async step(w: Working, s: Step, st: PageState): Promise<{ ok: true; moved: boolean } | { ok: false; why: string; hold?: boolean }> {
    const page = w.s.page, before = page.url(), no = (why: string, hold = false) => ({ ok: false as const, why, ...(hold ? { hold } : {}) });
    if (s.do === "go") { const e = s.url ? await this.go(w, s.url) : "Say which address."; return e ? no(e) : { ok: true, moved: true }; }
    if (s.do === "back") { await page.goBack({ waitUntil: "domcontentloaded", timeout: 15_000 }).catch(() => null); await settled(page, 5000); return { ok: true, moved: true }; }
    if (s.do === "scroll") { await page.mouse.wheel(0, s.dir === "up" ? -700 : 700); await quiet(page, 200, 1500); return { ok: true, moved: false }; }
    if (s.do === "wait") { await settled(page, 6000); return { ok: true, moved: false }; }
    const t = s.on ? w.things.get(s.on) : undefined;
    if (!t) return no(`There is no "${s.on ?? ""}" on the page as you last saw it. Look again (no steps) and use a name from on_page.`);
    if (captchaOn({ url: st.url, title: st.title, text: st.text, els: [], frames: st.frames, markers: st.markers }) && t.kind !== "link") return no(HOLD.captcha, true);
    const el = { i: 0, tag: t.c?.tag ?? (t.kind === "link" ? "a" : "button"), type: t.c?.type, label: t.label, href: t.href, autocomplete: t.c?.autocomplete }, loc = locate(page, t.selector);
    if ((await loc.count().catch(() => 0)) === 0) return no("That part of the page is gone. Look again (no steps).");
    const one = (await loc.count()) > 1 ? loc.first() : loc;
    w.at = await whereOn(page, one) ?? w.at;
    if (s.do === "type") {
      if (t.kind !== "box") return no("That isn't a box to type in.");
      if (secretEl(el)) return no(HOLD.secret, true);
      const text = s.text ?? ""; const over = await clearCover(one); if (over) return no(over);
      await one.fill(text, { timeout: 6000 }).catch(async () => { await one.click({ timeout: 4000 }); await page.keyboard.press("ControlOrMeta+a").catch(() => undefined); await page.keyboard.type(text, { delay: 12 }); });
      w.typed++; await quiet(page, 150, 1500);
      const got = clean(await one.inputValue({ timeout: 1500 }).catch(() => text)); return got || !text ? { ok: true, moved: false } : no("The box didn't take that. Look at the page again.");
    }
    if (s.do === "select") {
      const want = s.option ?? s.text ?? ""; if (!want) return no("Say which option, exactly as the page writes it.");
      if (t.c?.tag === "select") { const o = (t.c.options ?? []).find((x) => clean(x).toLowerCase() === clean(want).toLowerCase()) ?? (t.c.options ?? []).find((x) => clean(x).toLowerCase().includes(clean(want).toLowerCase())); if (!o) return no(`That list has no "${want}". It has: ${(t.c.options ?? []).slice(0, 30).join(" / ")}`); await one.selectOption({ label: o }, { timeout: 6000 }); }
      else { const r = await chooseDrawn(one, want); if (!r.ok) return no(r.error.replace(/ Call need_person.*$/, "")); }
      await settled(page, 4000); return { ok: true, moved: page.url() !== before };
    }
    // a click
    if (t.kind === "tick") {
      if (declarationLines(st).some((c) => c.selector === t.selector) || AGREES.test(t.label)) return no(HOLD.agree, true);
      await clearCover(one); await tick(one, t.c?.type === "radio" ? true : !t.c?.checked); await quiet(page, 150, 1500); return { ok: true, moved: false };
    }
    if (t.kind === "link") {
      const to = this.addr(t.href ?? "");
      if (to && offLimits(to.href)) return no("That link leads to a site whose terms forbid automated tools.");
      if (to && w.typed >= 3 && siteOf(to.href) !== siteOf(page.url())) return no(HOLD.leave, true);
      if (AGREES.test(t.label) || (commitEl(el) && /\b(pay|buy|purchase|checkout|delete|cancel|sign|agree|accept)\b/i.test(t.label))) return no(HOLD.sends, true);
    } else if (commitEl(el) || isFinal(t.label)) {
      // a button whose form only asks for a page (method GET) or that looks something up sends nothing
      const form = await one.evaluate((e) => { const f = (e as HTMLButtonElement).form ?? e.closest("form"); return f ? { get: (f.getAttribute("method") ?? "get").toLowerCase() === "get" && !!f.getAttribute("action"), search: f.getAttribute("role") === "search" || !!f.querySelector('input[type="search"]') } : null; }).catch(() => null);
      if (!(LOOKS_UP.test(t.label) && !/\b(pay|buy|sign|agree|submit|register|book)\b/i.test(t.label)) && !form?.get && !form?.search) return no(HOLD.sends, true);
    }
    const over = await clearCover(one); if (over) return no(over);
    w.pressing = true; w.next = undefined; w.file = undefined;
    try { await during(page, "on", async () => { try { await one.click({ timeout: 8000 }); } catch (e) { if (!/intercepts pointer events|Timeout|not stable|outside of the viewport/.test(String(e))) throw e; await one.dispatchEvent("click", undefined, { timeout: 4000 }); } }); await sleep(120); }
    finally { w.pressing = false; }
    if (w.next) { const e = await this.go(w, w.next); w.next = undefined; if (e) return no(e); return { ok: true, moved: true }; }
    // a page on its way is waited for before it is looked at: what comes may be a file
    await inTime(page.waitForLoadState("domcontentloaded", { timeout: 8000 }), 8200, undefined);
    const f = w.file ?? await this.isFile(w) ?? undefined; if (f) { w.file = undefined; return no(`That is a file. Read it with read_web: ${f}`); }
    await settled(page, 8000);
    return { ok: true, moved: page.url() !== before };
  }

  async use(o: { ws: string; session?: string; url?: string; steps?: Step[]; find?: string[] }): Promise<Record<string, unknown>> {
    let w = o.session ? this.find(o.session, o.ws) : null; const find = o.find ?? [];
    if (!w && !o.url) return { error: "That page was closed (five minutes without a step closes it). Open the address again." };
    if (!w) { w = await this.start(o.ws); if (!w) return { error: "Her browser is busy with other work. Try again in a minute, or read the page with read_web.", busy: true }; }
    const me = w, run = async (): Promise<Record<string, unknown>> => {
      if (me.hand && this.d.live.done(me.hand.token)) this.giveBack(me);
      if (me.hand) return { session: me.id, theirs: true, ask_person: HOLD.theirs };
      me.last = this.now(); const did: { step: string; ok: boolean; why?: string }[] = []; let ask: string | undefined;
      if (o.url) { const e = await this.go(me, o.url); if (e) { did.push({ step: `open ${o.url}`, ok: false, why: e }); if (!o.session) { await this.end(me); return { error: e }; } } else did.push({ step: `open ${short(o.url, 120)}`, ok: true }); if (!o.session) await this.look(me, find); }
      let st = (o.steps ?? []).length ? await pageState(me.s.page) : null;
      for (const s of o.steps ?? []) {
        const says = `${s.do}${s.on ? ` ${s.on}` : ""}${me.things.get(s.on ?? "") ? ` "${short(me.things.get(s.on!)!.label, 60)}"` : ""}`;
        let r: Awaited<ReturnType<Web["step"]>>;
        try { r = await this.step(me, s, st!); } catch (e) { r = { ok: false, why: `The page didn't take it: ${short(String((e as Error).message ?? e).split("\n")[0], 160)}` }; }
        me.last = this.now(); did.push({ step: says, ok: r.ok, ...(r.ok ? {} : { why: r.why }) });
        if (!r.ok) { if (r.hold) ask = r.why; break; }
        // a new page: what she had named is gone, so the rest waits for her next look
        if (r.moved && s !== (o.steps ?? []).at(-1)) { did.push({ step: "the rest", ok: false, why: "The page changed. Look at it, then go on." }); break; }
        st = await pageState(me.s.page);
      }
      return await this.look(me, find, did, ask);
    };
    // one call at a time on a page
    const mine = me.busy.then(run, run); me.busy = mine.catch(() => undefined);
    try { return await mine; } catch (e) { this.d.log?.(`web: ${short(String((e as Error).message ?? e), 200)}`); if (!me.s.browser.isConnected()) { await this.end(me); return { error: "Her browser closed. Open the address again." }; } return { session: me.id, error: "The page couldn't be read just now. Look again." }; }
  }

  /** The person takes the page: a view they can click and type in; she waits until they hand it back. A browser whose
   *  provider records it goes only to someone who has agreed to that (agreed: the app asked, src/recordingConsent.ts). */
  async take(ws: string, session: string, agreed = false): Promise<Record<string, unknown>> {
    const w = this.find(session, ws); if (!w) return { error: "That page was closed." };
    if (w.s.recorded && !agreed) return { session, needs_consent: true };
    w.hand ??= this.d.live.open(w.s.page, this.life); w.last = this.now();
    return w.hand ? { session, url: w.hand.url } : { error: "The live view isn't available here." };
  }
  private giveBack(w: Working) { this.d.live.close(w.hand?.token); w.hand = null; w.last = this.now(); }
  back(ws: string, session: string): Record<string, unknown> { const w = this.find(session, ws); if (!w) return { error: "That page was closed." }; this.giveBack(w); return { session, back: true }; }
  async close(ws: string, session: string): Promise<void> { const w = this.find(session, ws); if (w) await this.end(w); }

  /** One request to POST /browse (server.ts checks the secret first). */
  async handle(b: Record<string, unknown>): Promise<{ status: number; body: Record<string, unknown> }> {
    const ws = String(b.ws ?? ""), session = String(b.session ?? ""), ok = (body: Record<string, unknown>) => ({ status: 200, body });
    const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
    if (b.do === "read") { const urls = list(b.urls).slice(0, 4); return urls.length ? ok({ pages: await this.read(urls) }) : { status: 400, body: { error: "Which pages?" } }; }
    if (!/^[0-9a-f-]{36}$/i.test(ws)) return { status: 400, body: { error: "Which workspace?" } };
    if (b.do === "use") return ok(await this.use({ ws, session, url: typeof b.url === "string" && b.url ? b.url : undefined, steps: Array.isArray(b.steps) ? b.steps as Step[] : [], find: list(b.find) }));
    if (b.do === "take") return ok(await this.take(ws, session, b.agreed === true));
    if (b.do === "back") return ok(this.back(ws, session));
    if (b.do === "close") { await this.close(ws, session); return ok({ closed: true }); }
    return { status: 400, body: { error: "Unknown request." } };
  }
}
