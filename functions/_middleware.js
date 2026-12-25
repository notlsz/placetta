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
var TAILS = "shop store com net org co us uk co.uk online site xyz top vip club sale info biz app io de fr eu ca com.au me live life world today boutique fashion clothing shoes jewelry beauty gifts toys furniture discount deals buzz click icu cyou sbs cfd pro cc lol fun space website asia it es nl se pl com.co ltd bond win us.com sa.com".split(" ");
var AFTER = "shop store sale sales outlet official us usa uk online eu ca au de fr deals deal discount discounts clearance global luxury boutique factory warehouse gift gifts christmas xmas holiday blackfriday vip new best direct mall market club world co hq inc app pro plus promo offers closing jp cn hk sg nz ie la nyc".split(" ");
var FRONT = "shop buy get the my official us uk try go best new sale store".split(" ");

// src/is.mjs
var SITE = "https://fakemustache.placetta.pages.dev/";
var esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function dress(html, d, at) {
  let j;
  try {
    j = JSON.parse(/<script type="application\/json" id="words">([\s\S]*?)<\/script>/.exec(html)[1]).j;
  } catch {
    return html;
  }
  const say = (t2) => esc(t2.replaceAll("{d}", d)), t = say(j.ft), s = say(j.fd), meta = (h, k, v) => h.replace(new RegExp(`(<meta (?:name|property)="${k}" content=")[^"]*`), (_, a) => a + v);
  html = html.replace(/<title>[^<]*/, () => "<title>" + t).replace(/<link rel="canonical"[^>]*>(?:<link rel="alternate"[^>]*>)*/, '<meta name="robots" content="noindex">').replace(/<h1 id="h1">[\s\S]*?<\/h1>/, () => `<h1 id="h1">${esc(j.robbed)}</h1>`).replace(/(<p class="lede" id="sub">)[^<]*/, (_, a) => a + say(j.robbeds)).replace(/(<input id="site"[^>]*?)>/, (_, a) => `${a} value="${d}">`);
  for (const [k, v] of [["description", s], ["og:title", t], ["og:description", s], ["og:image", `${SITE}card/${d}.jpg`], ["og:url", SITE.slice(0, -1) + at]]) html = meta(html, k, v);
  return html.replace('<meta property="og:type"', '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:type"');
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

// src/fn/any.mjs
var FILE = /\.(php\d?|html?|aspx?|jspx?|cfm|cgi|env|git|svn|js|mjs|css|json|xml|txt|yml|yaml|ini|conf|config|log|bak|old|sql|db|zip|gz|tar|rar|7z|png|jpe?g|gif|svg|ico|webp|avif|map|woff2?|ttf|eot|mp4|pdf|docx?|xlsx?|csv|lock|toml|example|local|webmanifest)$/;
async function onRequest(ctx) {
  if (!/^(GET|HEAD)$/.test(ctx.request.method)) return ctx.next();
  const url = new URL(ctx.request.url);
  let p = "";
  try {
    p = decodeURIComponent(url.pathname);
  } catch {
    return ctx.next();
  }
  const m = /^\/(?:(zh|hant)\/)?(?:https?:\/{1,2})?([^/]+)/i.exec(p), raw = m?.[2] ?? "", d = raw.startsWith(".") || FILE.test(raw.toLowerCase()) ? "" : home(raw);
  if (!d) return ctx.next();
  const at = `/${m[1] ? m[1].toLowerCase() + "/" : ""}${d}`;
  if (p !== at) return Response.redirect(url.origin + at, 302);
  const r = await kept(ctx, `${at}?${"62f602418bc2cdbc"}`, () => page(ctx.env, url, (s) => dress(s, d, at), 3600, `/${m[1] ? m[1] + "/" : ""}`));
  return ctx.request.method === "HEAD" ? new Response(null, r) : r;
}
export {
  onRequest
};
