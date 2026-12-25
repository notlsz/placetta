// server/names.ts
var TWO = new Set("co.uk org.uk me.uk ltd.uk com.au net.au org.au co.nz net.nz co.jp ne.jp or.jp com.cn net.cn org.cn com.hk com.tw org.tw com.sg com.my co.kr or.kr com.br net.br com.mx co.in net.in firm.in co.za com.tr com.ar com.co com.pe com.ph com.vn co.id co.th com.sa com.ua com.pl com.es com.pt co.il com.ec com.uy com.ve com.gt com.do com.pk com.bd com.ng co.ke com.gh com.eg com.kw com.qa sa.com us.com uk.com eu.com de.com jpn.com".split(" "));
var TAILS = "shop store com net org co us uk co.uk online site xyz top vip club sale info biz app io de fr eu ca com.au me live life world today boutique fashion clothing shoes jewelry beauty gifts toys furniture discount deals buzz click icu cyou sbs cfd pro cc lol fun space website asia it es nl se pl com.co ltd bond win us.com sa.com".split(" ");
var AFTER = "shop store sale sales outlet official us usa uk online eu ca au de fr deals deal discount discounts clearance global luxury boutique factory warehouse gift gifts christmas xmas holiday blackfriday vip new best direct mall market club world co hq inc app pro plus promo offers closing jp cn hk sg nz ie la nyc".split(" ");
var FRONT = "shop buy get the my official us uk try go best new sale store".split(" ");

// src/is.mjs
var API = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/fake-mustache";

// src/fn/list.mjs
async function onRequestGet({ request }) {
  const k = new URL(request.url).searchParams.get("k") ?? "", r = /^[a-z0-9]{24,64}$/.test(k) ? await fetch(`${API}?list=${k}`, { signal: AbortSignal.timeout(25e3) }).catch(() => null) : null;
  if (!r?.ok) return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  return new Response(r.body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="doppelcart.csv"', "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" } });
}
export {
  onRequestGet
};
