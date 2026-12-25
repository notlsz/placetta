// server/names.ts
var TWO = new Set("co.uk org.uk me.uk ltd.uk com.au net.au org.au co.nz net.nz co.jp ne.jp or.jp com.cn net.cn org.cn com.hk com.tw org.tw com.sg com.my co.kr or.kr com.br net.br com.mx co.in net.in firm.in co.za com.tr com.ar com.co com.pe com.ph com.vn co.id co.th com.sa com.ua com.pl com.es com.pt co.il com.ec com.uy com.ve com.gt com.do com.pk com.bd com.ng co.ke com.gh com.eg com.kw com.qa sa.com us.com uk.com eu.com de.com jpn.com".split(" "));
function home(v) {
  let s = String(v ?? "").trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/^[^@\/\s]*@/, "").split(/[\/?#:\s]/)[0].replace(/\.$/, "");
  if (/[^\x00-\x7f]/.test(s)) try {
    s = new URL("https://" + s).hostname;
  } catch {
    return "";
  }
  if (!/^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,30}$/.test(s) || /\.(local|localhost|internal|test|example|invalid|onion|arpa)$/.test(s)) return "";
  return s.replace(/^www\d?\./, "");
}
function split(host) {
  const p = host.split("."), two = p.slice(-2).join("."), k = p.length > 2 && TWO.has(two) ? 3 : 2, root = p.slice(-k).join(".");
  return { name: root.split(".")[0], tail: root.split(".").slice(1).join("."), root };
}
var LANDLORD = /\.(myshopify\.com|etsy\.com|square\.site|squarespace\.com|wixsite\.com|weebly\.com|webflow\.io|bigcartel\.com|carrd\.co|vercel\.app|netlify\.app|pages\.dev|github\.io|wordpress\.com|blogspot\.com|gumroad\.com|substack\.com)$/;
var brand = (host) => LANDLORD.test(host) ? host.split(".")[0] : split(host).name;
var TAILS = "shop store com net org co us uk co.uk online site xyz top vip club sale info biz app io de fr eu ca com.au me live life world today boutique fashion clothing shoes jewelry beauty gifts toys furniture discount deals buzz click icu cyou sbs cfd pro cc lol fun space website asia it es nl se pl com.co ltd bond win us.com sa.com".split(" ");
var AFTER = "shop store sale sales outlet official us usa uk online eu ca au de fr deals deal discount discounts clearance global luxury boutique factory warehouse gift gifts christmas xmas holiday blackfriday vip new best direct mall market club world co hq inc app pro plus promo offers closing jp cn hk sg nz ie la nyc".split(" ");
var FRONT = "shop buy get the my official us uk try go best new sale store".split(" ");

// src/is.mjs
var API = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/fake-mustache";
var SITE = "https://fakemustache.placetta.pages.dev/";
var esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var num = (n) => Number(n).toLocaleString("en-US");
var flat = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "");
var called = (name, host) => {
  const n = String(name ?? "").replace(/&#x27;|&#39;/g, "’").replace(/&amp;/g, "&").trim(), a = flat(n), b = flat(brand(host));
  return a.length >= 2 && n.length <= 40 && (a.includes(b) || b.includes(a)) ? n : host;
};
var put = (shell, o) => shell.replace('<meta name="robots" content="noindex">', `<link rel="canonical" href="${SITE}${o.p}">`).replaceAll("@T@", esc(o.t)).replaceAll("@D@", esc(o.d)).replaceAll("@P@", o.p).replace("@A@", () => o.a).replace("@B@", () => o.b);
function many(list, shell) {
  const by = /* @__PURE__ */ new Map();
  for (const [f, r, n2] of list) {
    if (!home(f) || !home(r)) continue;
    if (!by.has(r)) by.set(r, { r, s: called(n2, r), f: [] });
    by.get(r).f.push(f);
  }
  const all = [...by.values()].sort((a, b) => flat(a.s).localeCompare(flat(b.s))), n = all.reduce((k, x) => k + x.f.length, 0);
  return put(shell, {
    p: "is",
    t: `The fake shop list: ${num(n)} copies and the real shops`,
    d: `${num(n)} fake shops, and the ${num(all.length)} real ones they copy. Paste a shop’s address before you pay.`,
    a: `<div class="full"><h1>${num(n)} fake shops, and who they copy.</h1><p class="lede">Paste the address before you pay.</p><form id="hunt" class="pill" action="/real" novalidate><input id="q" type="text" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="that-cheap-store.shop" aria-label="A shop’s address or name" maxlength="120"><button class="btn" type="submit">Check it</button></form><p id="none" class="note" role="status"></p></div>`,
    b: `<section class="sec"><div class="wrap"><ul class="wall" id="list">${all.map((x) => `<li><b>${esc(x.s)}</b>${x.s === x.r ? "" : `<span>${esc(x.r)}</span>`}${x.f.map((f) => `<a href="/is/${esc(f)}">${esc(f)}</a>`).join("")}</li>`).join("")}</ul></div></section>`
  });
}
var page = async (env, url, fill, keep = 3600, from = "/shell") => {
  const r = await env.ASSETS.fetch(new URL(from, url)), h = new Headers(r.headers);
  for (const k of ["etag", "content-length", "content-encoding", "last-modified"]) h.delete(k);
  h.set("Content-Type", "text/html; charset=utf-8");
  h.set("Cache-Control", `public, max-age=300, s-maxage=${keep}`);
  return new Response(fill(await r.text()), { headers: h });
};
async function kept(ctx, path, make) {
  const c = globalThis.caches?.default, key = new Request(new URL(path, ctx.request.url).href), had = await c?.match(key).catch(() => null);
  if (had) return had;
  const r = await make();
  if (c && r.status === 200 && !r.headers.get("x-plain")) ctx.waitUntil(c.put(key, r.clone()).catch(() => 0));
  return r;
}

// src/fn/many.mjs
var onRequestGet = (ctx) => kept(ctx, "/is", async () => {
  const r = await fetch(API + "?all=1", { signal: AbortSignal.timeout(25e3) }).catch(() => null), l = r?.ok ? await r.json().catch(() => null) : null;
  return l?.length ? page(ctx.env, new URL(ctx.request.url), (s) => many(l, s)) : Response.redirect(new URL("/real", ctx.request.url).href, 302);
});
export {
  onRequestGet
};
