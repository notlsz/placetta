// deno test -A supabase/functions/_shared/web/
// Opening any public page: safe, polite and honest about what it couldn't read (open.ts). No network: a made-up web.
import { deepStrictEqual as eq, ok } from "node:assert";
import { address, answerOf, bestLines, linksFor, mayRead, offLimits, pdfLines, Reader, readRobots, siteOf, textOf, type Net } from "./open.ts";
import { groupsOf } from "./read.ts";

type Page = { status?: number; body?: string | Uint8Array; type?: string; headers?: Record<string, string>; wait?: number; fail?: string };
function web(pages: Record<string, Page | ((req: { headers: Record<string, string> }) => Page)>, o: { inside?: string[] } = {}) {
  const asked: { url: string; headers: Record<string, string> }[] = []; let open = 0, most = 0;
  const net: Net = {
    guard: async (h) => ((o.inside ?? []).includes(h) ? "private" : Object.keys(pages).some((p) => new URL(p).hostname === h) ? "ok" : "unreachable"),
    fetch: (async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input), headers = (init?.headers ?? {}) as Record<string, string>; asked.push({ url, headers });
      let p = pages[url]; if (typeof p === "function") p = p({ headers });
      if (!p) return new Response(url.endsWith("/robots.txt") ? "" : "no", { status: 404 });
      if (p.fail) throw Object.assign(new Error(p.fail), { name: p.fail });
      open++; most = Math.max(most, open); if (p.wait) await new Promise((r) => setTimeout(r, p.wait)); open--;
      return new Response(typeof p.body === "string" || p.body === undefined ? p.body ?? "" : p.body.slice(), { status: p.status ?? 200, headers: { "content-type": p.type ?? "text/html; charset=utf-8", ...p.headers } });
    }) as typeof fetch,
  };
  return { net, asked, most: () => most };
}
const html = (t: string, body: string) => `<html lang="en"><head><title>${t}</title></head><body><main>${body}</main></body></html>`;
const LONG = "This page explains what the office does and when it is open to the public. ".repeat(6);

Deno.test("only web addresses on the public internet are asked for", () => {
  for (const bad of ["", "file:///etc/passwd", "ftp://a.gov/x", "http://localhost/x", "http://intranet/x", "https://user:pw@a.gov/", "https://a.gov:22/", "javascript:alert(1)", "data:text/html,x"]) eq(address(bad), null, bad);
  eq(address("cdtfa.ca.gov/services")?.href, "https://cdtfa.ca.gov/services"); eq(address("http://a.gov/x#y")?.href, "http://a.gov/x"); eq(address("//a.gov/x")?.href, "https://a.gov/x");
});

Deno.test("a reader with a ceiling leaves what is over it, and says the page was too large", async () => {
  const big = html("Big", LONG.repeat(40)), w = web({ "https://a.gov/1": { body: big }, "https://a.gov/2": { body: big }, "https://a.gov/3": { body: html("Small", LONG) } }), n = new TextEncoder().encode(big).length;
  const one = new Reader(w.net, { page: n - 1 }); eq([(await one.open("https://a.gov/1")).status, (await one.open("https://a.gov/3")).status], ["too_large", "ok"], "one page");
  const all = new Reader(w.net, { bytes: Math.round(n * 1.5) }); eq([(await all.open("https://a.gov/1")).status, (await all.open("https://a.gov/2")).status], ["ok", "too_large"], "all of them together"); eq((await new Reader(w.net).open("https://a.gov/2")).status, "ok", "without one, as before");
});

Deno.test("a name or a redirect that leads inside a private network is refused, and nothing is asked of it", async () => {
  const w = web({ "https://a.gov/go": { status: 302, headers: { location: "https://inside.example.com/admin" } }, "https://inside.example.com/admin": { body: "secret" } }, { inside: ["inside.example.com"] });
  eq((await new Reader(w.net).open("https://a.gov/go")).status, "private"); ok(!w.asked.some((a) => a.url.includes("inside")));
  const m = web({ "https://a.gov/go": { status: 302, headers: { location: "http://169.254.169.254/latest" } } }); m.net.guard = async (h) => (h === "a.gov" ? "ok" : "private"); eq((await new Reader(m.net).open("https://a.gov/go")).status, "private");
});

Deno.test("she says who she is, asks for nothing with anyone's details, and keeps a site's cookie only within one page", async () => {
  const w = web({ "https://a.gov/": (r) => (r.headers.Cookie === "s=1" ? { body: html("Home", LONG) } : { status: 302, headers: { location: "https://a.gov/", "set-cookie": "s=1; Path=/; HttpOnly" } }) });
  const r = new Reader(w.net); eq((await r.open("https://a.gov/")).status, "ok"); ok(w.asked.every((a) => /Odelia\/1\.0; \+https:\/\/www\.placetta\.com\/trust#bot/.test(a.headers["User-Agent"])));
  await new Reader(w.net).open("https://a.gov/"); ok(!w.asked.filter((a) => a.url === "https://a.gov/")[2].headers.Cookie);
});

Deno.test("robots.txt: her own group first, the longest rule wins, wildcards and line ends hold", () => {
  const r = readRobots("User-agent: *\nDisallow: /search\nDisallow: /*.php$\nAllow: /search/about\nCrawl-delay: 2\n\nUser-agent: GPTBot\nDisallow: /"), at = (p: string) => mayRead(r, new URL("https://a.gov" + p));
  ok(at("/") && at("/fees") && !at("/search?q=x") && at("/search/about") && !at("/a.php") && at("/a.php?x=1")); eq(r.delay, 2);
  ok(!mayRead(readRobots("User-agent: *\nAllow: /\nUser-agent: Odelia\nDisallow: /private"), new URL("https://a.gov/private/x"))); ok(mayRead(readRobots("User-agent: *\nDisallow:"), new URL("https://a.gov/x"))); ok(mayRead(readRobots("<html>"), new URL("https://a.gov/x")));
});

Deno.test("a page the site asks tools not to read isn't asked for; robots.txt is read once a site", async () => {
  const w = web({ "https://a.gov/robots.txt": { type: "text/plain", body: "User-agent: *\nDisallow: /inside" }, "https://a.gov/inside/x": { body: html("x", LONG) }, "https://a.gov/x": { body: html("x", LONG) } });
  const r = new Reader(w.net); eq((await r.open("https://a.gov/inside/x")).status, "robots"); eq((await r.open("https://a.gov/x")).status, "ok");
  eq(w.asked.filter((a) => a.url.endsWith("robots.txt")).length, 1); ok(!w.asked.some((a) => a.url.includes("/inside/")));
});

Deno.test("a refusal, a check for a person, a missing page and a sign-in are each called what they are, and asked once", async () => {
  const w = web({
    "https://a.gov/403": { status: 403, body: "Forbidden" }, "https://a.gov/429": { status: 429 }, "https://a.gov/cf": { status: 403, body: "<title>Just a moment...</title>", headers: { "cf-mitigated": "challenge" } }, "https://a.gov/f5": { body: "<html><body>Please enable JavaScript to view the page content. Your support ID is 123.</body></html>" },
    "https://a.gov/soft": { body: html("Page not found", "<p>Sorry, the page you wanted has moved.</p>") }, "https://a.gov/in": { body: html("Sign in", `<form><input type="password"></form>`) }, "https://a.gov/500": { status: 500 }, "https://a.gov/slow": { fail: "TimeoutError" }, "https://a.gov/zip": { type: "application/zip", body: "PK" }, "https://a.gov/app": { body: `<html><body><div id="app"></div><script src="a.js"></script></body></html>` },
  });
  const r = new Reader(w.net), s = async (p: string) => (await r.open("https://a.gov/" + p)).status;
  eq(await Promise.all(["403", "429", "cf", "f5", "soft", "in", "500", "slow", "zip", "app", "none"].map(s)), ["refused", "refused", "robot_check", "robot_check", "not_found", "sign_in", "unreachable", "slow", "file", "needs_browser", "not_found"]);
  await s("403"); eq(w.asked.filter((a) => a.url.endsWith("/403")).length, 1);
  eq((await r.open("https://www.america.gov/x")).status, "off_limits"); ok(offLimits("https://america.gov/") && !offLimits("https://notamerica.gov/"));
});

Deno.test("a sign-in page is one in any alphabet, and an agency named like one isn't", async () => {
  const titles = ["Войти", "Войти в личный кабинет", "تسجيل الدخول", "登录", "请登录", "登入 | 市民服务", "ログイン画面", "로그인", "Đăng nhập", "Log in to your account", "Se connecter"];
  const not = ["Loginov Trading Co", "登记指南", "Signing a lease", "Entrarium"];
  const page = (t: string) => ({ body: html(t, "<p>x</p>") }), w = web(Object.fromEntries([...titles, ...not].map((t, i) => [`https://a.gov/${i}`, page(t)])));
  const r = new Reader(w.net), st = await Promise.all([...titles, ...not].map(async (_, i) => (await r.open(`https://a.gov/${i}`)).status));
  eq(st.slice(0, titles.length), titles.map(() => "sign_in")); ok(!st.slice(titles.length).includes("sign_in"), st.slice(titles.length).join());
});

Deno.test("a page that answers with words about CAPTCHAs is a page, not a check", async () => {
  const w = web({ "https://a.gov/help": { body: html("Help with our site", `<p>If you are asked to verify you are human, tick the box. ${LONG.repeat(4)}</p>`) } });
  eq((await new Reader(w.net).open("https://a.gov/help")).status, "ok");
});

Deno.test("a page that says it moved is followed once, whether by header or in its own words", async () => {
  const w = web({ "https://a.gov/old": { body: `<html><head><meta http-equiv="refresh" content="0; url=/new?a=1&amp;b=2"></head></html>` }, "https://a.gov/new?a=1&b=2": { body: html("New", LONG) }, "https://a.gov/loop": { status: 301, headers: { location: "/loop" } } });
  const o = await new Reader(w.net).open("https://a.gov/old"); eq([o.status, o.url, o.asked], ["ok", "https://a.gov/new?a=1&b=2", "https://a.gov/old"]); eq((await new Reader(w.net).open("https://a.gov/loop")).status, "unreachable");
});

Deno.test("words come out right in the character sets agencies still use", () => {
  const b = (...x: number[]) => new Uint8Array(x), tag = (cs: string) => [...new TextEncoder().encode(`<meta charset="${cs}">`)];
  eq(textOf(b(...tag("gb2312"), 0xb7, 0xd1, 0xd3, 0xc3), "text/html").slice(-2), "费用"); eq(textOf(b(0x8e, 0xe8, 0x90, 0x94), "text/html; charset=Shift_JIS"), "手数"); eq(textOf(b(0xd1, 0xe1, 0xee, 0xf0), "text/html; charset=windows-1251"), "Сбор");
  eq(textOf(b(0xc3, 0xa9), "text/html; charset=iso-8859-1"), "é"); eq(textOf(b(0xe9), "text/html; charset=iso-8859-1"), "é"); eq(textOf(b(0xef, 0xbb, 0xbf, 0x61), "text/html"), "a");
});

Deno.test("eight pages at once, never more than three from one site", async () => {
  const pages: Record<string, Page> = {}; for (let i = 0; i < 8; i++) pages[`https://a.gov/${i}`] = { body: html(String(i), LONG), wait: 20 };
  const w = web(pages), r = new Reader(w.net); await Promise.all(Object.keys(pages).map((u) => r.open(u))); ok(w.most() <= 3, String(w.most()));
});

Deno.test("reading on: the pages about the question first, on the same site, and the news left alone", async () => {
  const w = web({
    "https://a.gov/": { body: html("Agency", `${LONG}<a href="/news/visa-minister">Minister speaks about visas</a><a href="/about">About us</a><a href="/visa">Visa requirements</a><a href="https://shop.example.com/visa">Buy a visa</a>`) },
    "https://a.gov/visa": { body: html("Visa requirements", `<p>${LONG}</p><a href="/visa/fees">Visa fees</a>`) }, "https://a.gov/visa/fees": { body: html("Visa fees", `<p>${LONG}</p><h2>Visa fees</h2><p>The visa costs USD 50.</p>`) }, "https://a.gov/news/visa-minister": { body: html("News", LONG) }, "https://shop.example.com/visa": { body: html("Shop", "The visa costs USD 900.") },
  });
  const got = await new Reader(w.net).follow(["https://a.gov/"], ["visa", "fee"], { pages: 3 });
  eq(got.map((g) => new URL(g.url).pathname).sort(), ["/", "/visa", "/visa/fees"]); ok(!w.asked.some((a) => a.url.includes("shop"))); const b = bestLines(got, ["visa", "fee"])[0]; ok(/USD 50/.test(b.text) && b.url.endsWith("/visa/fees"), JSON.stringify(b));
});

Deno.test("the answer for the model is small and says what it couldn't read", async () => {
  const w = web({ "https://a.gov/f": { body: html("Fees", `<h2>Fees</h2><p>The fee is $70.</p><p>${LONG}</p><a href="/apply">How to apply</a>`) }, "https://a.gov/no": { status: 403 } }), r = new Reader(w.net);
  const a = answerOf(await r.open("https://a.gov/f"), ["fee", "apply"], { links: 3 }); ok(a.lines!.some((l) => l.text === "The fee is $70." && l.heading === "Fees")); eq(a.links, [{ text: "How to apply", href: "https://a.gov/apply" }]); eq(answerOf(await r.open("https://a.gov/no"), ["fee"]).status, "refused");
});

Deno.test("a PDF set in two columns is read down each; a table keeps its rows", () => {
  const w = (str: string, x: number, y: number) => ({ str, x, y, w: str.length * 5, h: 10 });
  const two = Array.from({ length: 20 }, (_, i) => [w(`left column line number ${i} of the text`, 40, 700 - i * 12), w(`right column line number ${i} of the text`, 330, 700 - i * 12)]).flat();
  const t = pdfLines([w("A title that runs right across the whole width of the page, both of its columns", 60, 730), ...two]).replace(/\n/g, " "); ok(t.indexOf("left column line number 19") < t.indexOf("right column line number 0")); ok(t.startsWith("A title"));
  eq(pdfLines([w("Seller's permit", 40, 100), w("$0", 400, 100), w("Food permit", 40, 86), w("$635", 400, 86)]), "Seller's permit | $0\nFood permit | $635");
});

Deno.test("whose site a name belongs to", () => { eq(["www.ica.gov.sg", "bpd.cdn.sos.ca.gov", "a.b.example.com", "gov.uk", "service.berlin.de"].map(siteOf), ["ica.gov.sg", "sos.ca.gov", "example.com", "gov.uk", "berlin.de"]); eq(linksFor([{ text: "Photo gallery", href: "https://a.gov/g.jpg" }, { text: "Fees", href: "https://a.gov/fees" }], groupsOf(["fee"])).map((l) => l.href), ["https://a.gov/fees"]); });
