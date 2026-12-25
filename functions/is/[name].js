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
var day = (v) => new Date(v).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "America/New_York" });
var flat = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "");
var called = (name, host) => {
  const n = String(name ?? "").replace(/&#x27;|&#39;/g, "’").replace(/&amp;/g, "&").trim(), a = flat(n), b = flat(brand(host));
  return a.length >= 2 && n.length <= 40 && (a.includes(b) || b.includes(a)) ? n : host;
};
var proven = (c) => !!(c && c.seen?.verdict === "copy" && c.seen.good?.name && (c.seen.crew || c.trace?.crew) && home(c.fake) && home(c.real));
var put = (shell, o) => shell.replace('<meta name="robots" content="noindex">', `<link rel="canonical" href="${SITE}${o.p}">`).replaceAll("@T@", esc(o.t)).replaceAll("@D@", esc(o.d)).replaceAll("@P@", o.p).replace("@A@", () => o.a).replace("@B@", () => o.b);
var sign = (f) => {
  const t = brand(f).replace(/[-_]+/g, " ").toUpperCase().slice(0, 22), n = [...t].length || 1;
  return `<div id="shop" class="still drop"><img src="/art/shop.webp" width="864" height="772" alt=""><span class="sign" style="font-size:min(calc(var(--w) * .078), calc(var(--w) * ${(0.47 / (n * 0.6)).toFixed(4)}))">${esc(t)}</span><img class="mask" src="/art/mask.webp" width="864" height="772" alt=""></div>`;
};
var nb = (d) => `<span class="nb">${esc(d).replace(/\./g, "<wbr>.")}</span>`;
function one(c, shell) {
  const f = c.fake, r = c.real, s = called(c.shop, r), g = c.seen.good, t = c.trace ?? {}, also = (c.also ?? []).filter((x) => x.id), crew = (c.crew || 0) + 1, cut = Number(String(g.now).replace(/[^\d.]/g, "")) / Number(String(g.was).replace(/[^\d.]/g, "")), say = `Careful, ${f} is a fake shop. It copies ${s}, and the real one is ${r}. ${SITE}is/${f}`;
  const facts = [g.was ? `It sells “${g.name}” for ${g.now}. The real shop charges ${g.was}.` : `It sells “${g.name}”, the real shop’s own product, for ${g.now}.`, g.was && Math.abs(cut - 0.3) < 4e-3 && "That’s exactly 70% off, like everything its network sells.", crew > 100 && `It’s one of ${num(crew)} fake shops we’ve caught from the same network, called DoppelCart.`, t.born && `Its address was registered on ${day(t.born)}.`, t.moved && `It moved to new machines on ${day(t.moved)}.`, `We caught it on ${day(c.made_at)}.`].filter(Boolean);
  return put(shell, {
    p: `is/${f}`,
    t: `Is ${f} real? No, it’s a copy of ${s}`,
    d: `${f} is a fake shop that copies ${s}. The real one is ${r}.${g.was ? ` It sells ${g.name} for ${g.now} instead of ${g.was}.` : ""} What to do if you already paid.`,
    a: `<div><h1>Is ${nb(f)} real? No.</h1><p class="lede">It’s a copy of ${s === r ? `<b>${esc(r)}</b>, which is the real one` : `<b>${esc(s)}</b>. The real shop is at <b>${esc(r)}</b>`}.</p><div class="row"><a class="btn" href="https://${esc(r)}/" rel="nofollow noopener">Go to the real one</a><button class="btn line" id="warn" type="button" data-say="${esc(say)}" data-done="Copied">Warn a friend</button></div></div><div>${sign(f)}</div>`,
    b: `<section class="sec"><div class="wrap duo2"><div><h2>How we know</h2><ul class="facts">${facts.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div><div><h2>Already paid?</h2><p class="lede">Call the number on the back of your card today. Say you paid a fake shop and want the money back, then ask for a new card, because they have the number of the old one.</p></div></div></section>${also.length ? `<section class="sec soft"><div class="wrap"><h2>${also.length === 1 ? "There’s one more" : `There are ${also.length} more`}</h2><p class="lede">${also.length === 1 ? "It copies" : "They all copy"} ${esc(s)} too.</p><ul class="names">${also.map((x) => `<li><a href="/is/${esc(x.d)}">${esc(x.d)}</a></li>`).join("")}</ul></div></section>` : ""}
<section class="sec"><div class="wrap"><div class="cards"><a class="plan" href="/caught?${esc(c.id)}"><h3>Is ${esc(s)} your shop?</h3><p>See what it took from you and who can switch it off. Reporting it yourself is free.</p><span class="btn">Show me</span></a><a class="plan k" href="/"><h3>Got a website of your own?</h3><p>Rob it before somebody else does. You’ll see what a thief would get, and how the copy gives itself away.</p><span class="btn">Rob my website</span></a></div><p class="note wrong">Did we get this one wrong? Write to <a href="mailto:support@placetta.com">support@placetta.com</a> and a person will fix it. <a href="/is">See the whole list</a></p></div></section>`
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

// src/fn/one.mjs
async function onRequestGet(ctx) {
  const url = new URL(ctx.request.url), raw = decodeURIComponent(String(ctx.params.name ?? "")), name = home(raw);
  if (!name) return Response.redirect(url.origin + "/real", 302);
  if (name !== raw) return Response.redirect(`${url.origin}/is/${name}`, 301);
  return kept(ctx, "/is/" + name, async () => {
    const r = await fetch(`${API}?is=${name}`, { signal: AbortSignal.timeout(25e3) }).catch(() => null), c = r?.ok ? await r.json().catch(() => null) : null;
    return proven(c) && c.fake === name ? page(ctx.env, url, (s) => one(c, s)) : Response.redirect(`${url.origin}/real?${name}`, 302);
  });
}
export {
  onRequestGet
};
