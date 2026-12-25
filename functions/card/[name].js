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
var API = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/fake-mustache";
async function kept(ctx, path, make) {
  const c = globalThis.caches?.default, key = new Request(new URL(path, ctx.request.url).href), had = await c?.match(key).catch(() => null);
  if (had) return had;
  const r = await make();
  if (c && r.status === 200 && !r.headers.get("x-plain")) ctx.waitUntil(c.put(key, r.clone()).catch(() => 0));
  return r;
}

// src/fn/card.mjs
async function onRequest(ctx) {
  if (!/^(GET|HEAD)$/.test(ctx.request.method)) return ctx.next();
  let n = "";
  try {
    n = home(decodeURIComponent(String(ctx.params.name ?? "")).replace(/\.jpg$/i, ""));
  } catch {
  }
  const plain = async () => {
    const r2 = await ctx.env.ASSETS.fetch(new URL("/card-en.jpg", ctx.request.url));
    return new Response(r2.body, { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=30", "x-plain": "1", "X-Robots-Tag": "noindex" } });
  };
  const AT = globalThis.FM_API ?? API, r = n ? await kept(ctx, `/card/${n}.jpg`, async () => {
    let r2 = null;
    for (let i = 0; i < 5; i++) {
      r2 = await fetch(`${AT}?card=${n}`, { signal: AbortSignal.timeout(15e3) }).catch(() => null);
      if (r2 && r2.status < 500) break;
      await new Promise((f) => setTimeout(f, 300 + 350 * i + Math.random() * 400));
    }
    return r2?.ok && /image\/jpeg/.test(r2.headers.get("content-type") ?? "") ? new Response(await r2.arrayBuffer(), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400", "X-Robots-Tag": "noindex", "X-Content-Type-Options": "nosniff" } }) : plain();
  }) : await plain();
  return ctx.request.method === "HEAD" ? new Response(null, r) : r;
}
export {
  onRequest
};
