/* Customer stories: a reading page for each case study, at /customers/<slug>/ (Dec 7). Before this, every "Read the
   case study" on /customers went to /more.html#studies, which opened at the top of /more.html on the first case, whichever
   card was clicked (docs/LESSONS.md, 2026-12-07).

   The layout is Anthropic's and OpenAI's customer stories: breadcrumb, eyebrow, a one-line headline, the dek and a call
   to action on the left; the company's logo and facts on the right; the key numbers; the story; related stories; a
   closing call to action. The story is the plan Placetta made, step by step, with its sources.

   Nothing on these pages is written for them except the headline, the company's line and its markets (STORIES below)
   and the labels (UI). The dek, the numbers, every step and every source come from site/data/more.json's cases, the
   same data /more.html shows; the kinds of step and their marks are the landing page's copy (T). A case whose PROOF flag
   is off (site/landing.js: the company hasn't given its written OK to be named) gets no page: /more.html shows it
   unnamed, and a page at the company's own address would name it. No quote and no result is claimed here: none is on
   file for these five.

   Called by scripts/seo/build.mjs, which adds the head, the dates and the sitemap entries and checks the files with
   --check (npm run test:seo). The page's language switch, the footer and the styles are /customers' own, read from
   site/customers.html, so the two never drift. */
import vm from "node:vm";
import { cutDecl } from "./extract.mjs";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pair = v => (Array.isArray(v) ? v : [v, v]);
const run = code => vm.runInNewContext("(" + code + ")", {}, { timeout: 2000 });

/** A Chinese headline breaks only between its phrases (marked | in STORIES), never inside a word such as 日本. */
const phrases = v => v.split("|").map(x => `<span class="nb">${esc(x)}</span>`).join("<wbr>");

/** Each story: its address, the case it tells (index into more.json's cases), the logo /customers shows (ink: drawn
 *  in ink, as there; lh: its height here; ch: its height on a related card, the same as on /customers), the company's
 *  name where the case names its product instead (co) and the three lines written for this page. The order is
 *  /customers' order. */
export const STORIES = [
  { id: "s-wakimasu", slug: "wakimasu", k: 0, logo: "/logos/cases/wakimasu.svg", ink: true, lh: 104, ch: 48,
    h1: ["Wakimasu maps its path from Japan to a New York dining room", "Wakimasu 理清|从日本到纽约餐桌的|每一步"],
    ind: ["Japanese wagyu restaurant", "日本和牛餐厅"], mk: ["New York", "纽约"] },
  { id: "s-blank", slug: "blank-robotics", k: 4, logo: "/logos/ink/blank-robotics.svg", ink: true, lh: 24, ch: 18,
    h1: ["Blank Robotics plans its launch in the US and the EU", "Blank Robotics|规划进入美国和欧盟的|每一步"],
    ind: ["Home robots", "家用机器人"], mk: ["United States and the EU", "美国和欧盟"],
    fig: { src: "/media/customers/blank/lineup.webp", w: 1600, h: 782, alt: ["Four Blank robots side by side, each in its own height, face and finish", "四台并排站立的 Blank 机器人，身高、面孔和外观各不相同"] } },
  { id: "s-tor", slug: "tor-labs", k: 1, co: ["Tor Labs", "Tor Labs"], logo: "/logos/ink/tor-labs.svg", ink: true, lh: 36, ch: 26,
    h1: ["Tor charts its launch in the UK, the EU and Japan", "Tor 理清进入|英国、欧盟和日本的|每一步"],
    ind: ["Creator marketing platform", "创作者营销平台"], mk: ["UK, EU and Japan", "英国、欧盟和日本"] },
  { id: "s-yeesy", slug: "yeesy-capital", k: 2, logo: "/logos/cases/yeesy.svg", lh: 64, ch: 44,
    h1: ["Yeesy Capital plans 27 US warehouses across six states", "易赛资本规划|在美国六个州|开设 27 座仓库"],
    ind: ["Fulfillment warehouses", "仓储履约"], mk: ["United States, six states", "美国六个州"] },
  { id: "s-qiaomu", slug: "qiaomu-foods", k: 3, logo: "/logos/cases/qiaomu.svg", lh: 36, ch: 26,
    h1: ["Qiaomu Foods maps its first US factory, from site to first shipment", "乔木食品理清|美国首家工厂|从选址到首批发货的|每一步"],
    ind: ["Bubble tea ingredient maker", "奶茶原料生产商"], mk: ["Ontario, California", "加州安大略市"] },
];
export const storyPath = s => `/customers/${s.slug}/`;

/** The labels this page adds, in English and Chinese. */
const UI = {
  bc: ["Customers", "客户案例"],
  co: ["Company", "公司"], ind: ["Industry", "行业"], mk: ["Markets", "市场"], plan: ["The plan", "计划"], src: ["Sources", "来源"],
  planV: [(n, m) => `${n} requirements in ${m} stages`, (n, m) => `${m} 个阶段，${n} 项要求`],
  srcV: [n => `${n}, linked under each stage`, n => `${n} 个，附在每个阶段之后`],
  all: ["All customer stories", "全部客户故事"],
  glance: ["At a glance", "要点"],
  first: ["What shapes the plan", "决定计划的关键"],
  steps: ["The plan, step by step", "逐步计划"],
  toc: ["In this plan", "本计划包括"],
  range: [(a, b) => (a === b ? `Step ${a}` : `Steps ${a} to ${b}`), (a, b) => (a === b ? `第 ${a} 步` : `第 ${a} 至 ${b} 步`)],
  count: [n => (n === 1 ? "1 step" : `${n} steps`), n => `${n} 步`],
  more: ["More customer stories", "更多客户故事"], seeAll: ["See all", "查看全部"],
  endH: ["See what your next market needs.", "看看您的下一个市场需要什么。"],
  endP: ["Every approval, filing and rule for your address, in order, with what each one takes. Free, ready in minutes.", "您的地址需要的每一项审批、备案和合规要求，按顺序排列，并说明每一项的要求和耗时。免费，几分钟即可生成。"],
  about: [n => `About ${n}`, n => `关于${n}`],
  title: [n => `Customer story: ${n} | Placetta`, n => `客户案例：${n} | 快哉`],
};

/** The dek and the line that shapes the plan: a case's paragraph ends on what comes first, or what the plan is built around, and why. */
export function splitLast(p, zh) {
  const parts = zh ? p.split(/(?<=。)/).filter(s => s.trim()) : p.split(/(?<=\.)\s+(?=[A-Z])/);
  if (parts.length < 2) return [p, ""];
  return [parts.slice(0, -1).join(zh ? "" : " ").trim(), parts[parts.length - 1].trim()];
}

/** Everything the pages are made of, read from the files they come from. */
export function storyInputs({ customersHtml, landingJs, more, T }) {
  const PROOF = run(cutDecl(landingJs, "PROOF").code);
  const ANON = run(cutDecl(landingJs, "CASE_ANON").code);
  // every stylesheet the page carries, in order: the site's base (header, footer, type) and the page's own (buttons, cards)
  const css = [...customersHtml.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
  if (!css.includes(".btn{") || !css.includes(".top")) throw new Error("stories: site/customers.html's styles have no .btn or header");
  const cut = (open, close) => { const i = customersHtml.indexOf(open), j = customersHtml.indexOf(close, i); if (i < 0 || j < 0) throw new Error(`stories: site/customers.html has no ${open}`); return customersHtml.slice(i, j + close.length); };
  const header = cut('<header class="top">', "</header>");
  const footer = cut("<footer>", "</footer>");
  const navM = customersHtml.match(/var NAV = (\{[^;]*\});/); if (!navM) throw new Error("stories: site/customers.html has no NAV");
  const sM = customersHtml.match(/var S = (\{[\s\S]*?\n\});/); if (!sM) throw new Error("stories: site/customers.html has no S");
  return { PROOF, ANON, css, header, footer, NAV: JSON.parse(navM[1]), S: run(sM[1]), T, cases: more.cases };
}

/** The stories that get a page: those whose company may be named (its PROOF flag is on). */
export function shownStories({ PROOF, ANON }) {
  return STORIES.filter(s => PROOF[(ANON[s.k] && ANON[s.k].flag) || "customerNames"]);
}

const STEP_KIND = { a: "bel.ya", f: "bel.yf", r: "bel.yr" }, STEP_SAYS = { a: "bel.sa", f: "bel.sf", r: "bel.sr" };

/** One story's page body (everything inside <body>) and the facts its head needs. */
export function storyPage(s, I) {
  const { T, S, NAV, header, footer, cases } = I;
  const c = cases[s.k]; if (!c) throw new Error(`stories: no case ${s.k} for ${s.slug}`);
  const name = s.co || pair(c.n), stats = c.st, stages = c.mk;   // the company's name; the case may name its product (Tor)
  const tr = (k, i) => { const v = (i ? T.zh : T.en)[k]; if (typeof v !== "string") throw new Error(`stories: no copy for ${k}`); return v; };
  const [dekEn, firstEn] = splitLast(c.p[0], false), [dekZh, firstZh] = splitLast(c.p[1], true);
  const total = stages.reduce((n, m) => n + m.r.length, 0), nSrc = stages.reduce((n, m) => n + m.src.length, 0);
  const en = {}, zh = {}, aria = {};
  // one text in both languages, keyed: the English is written into the page, the Chinese waits in the page's data
  const K = (key, e, z) => { en[key] = e; zh[key] = z; return `data-k="${key}"`; };
  const both = (key, v) => K(key, esc(v[0]), esc(v[1]));

  /* ---------------- hero: the story on the left, the company on the right */
  const logo = `<img class="${s.ink ? "ink" : ""}" src="${s.logo}" alt="${esc(name[0])}" style="--lh:${s.lh}px" decoding="async">`;
  const fact = (key, label, value) => `<div><dt ${both("f." + key, label)}>${esc(label[0])}</dt><dd ${both("v." + key, value)}>${esc(value[0])}</dd></div>`;
  aria.about = [UI.about[0](name[0]), UI.about[1](name[1])];
  const hero = `<section class="st-hero"><div class="ctr st-hg">
  <div class="st-hl">
    <nav class="st-bc" aria-label="Breadcrumb"><a href="/customers" ${both("bc", UI.bc)}>${UI.bc[0]}</a><span aria-hidden="true">/</span><span aria-current="page" ${both("bcn", name)}>${esc(name[0])}</span></nav>
    <p class="st-eye" ${both("eye", [S.en.case, S.zh.case])}>${esc(S.en.case)}</p>
    <h1 ${K("h1", esc(s.h1[0]), phrases(s.h1[1]))}>${esc(s.h1[0])}</h1>
    <p class="st-dek" ${both("dek", [dekEn, dekZh])}>${esc(dekEn)}</p>
    <div class="st-cta"><a class="btn" href="/#top" ${both("cta", [S.en.cta, S.zh.cta])}>${esc(S.en.cta)}</a><a class="tl" href="/customers#stories"><span ${both("all", UI.all)}>${UI.all[0]}</span><i aria-hidden="true">→</i></a></div>
  </div>
  <aside class="st-fact" aria-label="${esc(aria.about[0])}" data-ka="about">
    <div class="st-logo">${logo}</div>
    <dl class="st-dl">${fact("co", UI.co, name)}${fact("ind", UI.ind, s.ind)}${fact("mk", UI.mk, s.mk)}${fact("plan", UI.plan, [UI.planV[0](total, stages.length), UI.planV[1](total, stages.length)])}${fact("src", UI.src, [UI.srcV[0](nSrc), UI.srcV[1](nSrc)])}</dl>
  </aside>
</div></section>`;

  /* ---------------- the numbers */
  const glance = `<section class="st-glance" aria-labelledby="glH"><div class="ctr">
  <h2 class="st-k" id="glH" ${both("gl", UI.glance)}>${UI.glance[0]}</h2>
  <div class="st-stats">${stats.map((x, k) => `<div><strong ${both("sv" + k, [x[0], x[1]])}>${esc(x[0])}</strong><span ${both("sc" + k, [x[2], x[3]])}>${esc(x[2])}</span></div>`).join("")}</div>
</div></section>`;

  /* ---------------- the story: what shapes the plan, then every step, stage by stage, with its sources */
  const legend = `<ul class="st-legend">${["a", "f", "r"].map(y => `<li><span class="st-tag y-${y}" ${K("ly" + y, esc(tr(STEP_KIND[y], 0)), esc(tr(STEP_KIND[y], 1)))}>${esc(tr(STEP_KIND[y], 0))}</span><span ${K("ls" + y, esc(tr(STEP_SAYS[y], 0)), esc(tr(STEP_SAYS[y], 1)))}>${esc(tr(STEP_SAYS[y], 0))}</span></li>`).join("")}</ul>`;
  let n = 0;
  const ranges = [];
  const stageHtml = stages.map((m, si) => {
    const a = n + 1;
    const steps = m.r.map(r => {
      n++;
      const tags = `<span class="st-tag y-${r.y}" ${K(`y${n}`, esc(tr(STEP_KIND[r.y], 0)), esc(tr(STEP_KIND[r.y], 1)))}>${esc(tr(STEP_KIND[r.y], 0))}</span>` +
        (r.c ? `<span class="st-tag crit" ${K(`c${n}`, esc(tr(r.c, 0)), esc(tr(r.c, 1)))}>${esc(tr(r.c, 0))}</span>` : "");
      return `<li class="st-step" id="step-${n}"><span class="st-n" aria-hidden="true">${n}</span><div class="st-sb"><h4 ${both(`t${n}`, r.t)}>${esc(r.t[0])}</h4><p class="st-tags">${tags}</p><p class="st-d" ${both(`d${n}`, r.d)}>${esc(r.d[0])}</p></div></li>`;
    }).join("");
    ranges.push([a, n]);
    const srcs = i => esc(tr(m.src.length > 1 ? "bel.srcs" : "bel.src", i)) + m.src.map(x => `<a href="${esc(x[0])}" target="_blank" rel="noopener">${esc(x[1 + i])} ↗</a>`).join(i ? "、" : ", ");
    return `<section class="st-stage" id="stage-${si + 1}" aria-labelledby="sh${si + 1}">
      <div class="st-shd"><h3 id="sh${si + 1}" ${both(`s${si}`, m.n)}>${esc(m.n[0])}</h3><span class="st-rg" ${K(`r${si}`, UI.range[0](a, n), UI.range[1](a, n))}>${UI.range[0](a, n)}</span></div>
      <ol class="st-steps" start="${a}">${steps}</ol>
      <p class="st-src" ${K(`src${si}`, srcs(0), srcs(1))}>${srcs(0)}</p>
    </section>`;
  }).join("\n");
  if (n !== total) throw new Error(`stories: ${s.slug} counted ${n} steps, not ${total}`);
  const fig = s.fig ? `<figure class="st-fig"><img src="${s.fig.src}" width="${s.fig.w}" height="${s.fig.h}" alt="${esc(s.fig.alt[0])}" data-ka="fig" loading="lazy" decoding="async"></figure>` : "";
  if (s.fig) aria.fig = s.fig.alt;
  const toc = `<aside class="st-toc" aria-labelledby="tocH"><p class="st-k" id="tocH" ${both("toc", UI.toc)}>${UI.toc[0]}</p><nav>${stages.map((m, si) => `<a href="#stage-${si + 1}"><span ${both(`ts${si}`, m.n)}>${esc(m.n[0])}</span><span class="st-tn" ${K(`tn${si}`, UI.count[0](ranges[si][1] - ranges[si][0] + 1), UI.count[1](ranges[si][1] - ranges[si][0] + 1))}>${UI.count[0](ranges[si][1] - ranges[si][0] + 1)}</span></a>`).join("")}</nav><a class="btn st-tb" href="/#top" ${both("cta2", [S.en.cta, S.zh.cta])}>${esc(S.en.cta)}</a></aside>`;
  const body = `<div class="ctr st-body">
  <article class="st-art">
    ${firstEn ? `<section class="st-first" aria-labelledby="fH"><h2 class="st-k" id="fH" ${both("fh", UI.first)}>${UI.first[0]}</h2><p class="st-big" ${both("fb", [firstEn, firstZh])}>${esc(firstEn)}</p></section>` : ""}
    ${fig}
    <section class="st-plan" aria-labelledby="pH"><h2 class="st-h2" id="pH" ${both("ph", UI.steps)}>${UI.steps[0]}</h2>${legend}
    ${stageHtml}
    </section>
  </article>
  ${toc}
</div>`;

  /* ---------------- related stories and the closing call to action */
  const others = shownStories(I).filter(o => o !== s);
  const rel = others.map(o => {
    const oc = cases[o.k], on = o.co || pair(oc.n), ot = pair(oc.t);
    return `<a class="st-card" href="${storyPath(o)}"><span class="st-cl"><img class="${o.ink ? "ink" : ""}" src="${o.logo}" alt="${esc(on[0])}" style="--ch:${o.ch}px" decoding="async"></span><small ${both(`ri.${o.slug}`, o.ind)}>${esc(o.ind[0])}</small><h3 ${both(`rt.${o.slug}`, ot)}>${esc(ot[0])}</h3><span class="st-cm"><span ${both(`rr.${o.slug}`, [S.en.readc, S.zh.readc])}>${esc(S.en.readc)}</span><i aria-hidden="true">→</i></span></a>`;
  }).join("");
  const more = others.length ? `<section class="sec st-more" aria-labelledby="mH"><div class="ctr">
  <div class="st-mh"><h2 class="h2" id="mH" ${both("mh", UI.more)}>${UI.more[0]}</h2><a class="tl" href="/customers#stories"><span ${both("sa", UI.seeAll)}>${UI.seeAll[0]}</span><i aria-hidden="true">→</i></a></div>
  <div class="st-rel st-rel${others.length}">${rel}</div>
</div></section>` : "";
  const end = `<section class="sec st-endw"><div class="ctr"><div class="end">
  <h2 class="h2" ${both("eh", UI.endH)}>${UI.endH[0]}</h2>
  <p ${both("ep", UI.endP)}>${UI.endP[0]}</p>
  <div class="hcta"><a class="btn w" href="/#top" ${both("cta3", [S.en.cta, S.zh.cta])}>${esc(S.en.cta)}</a><a class="tl" href="/sample-plan"><span ${both("es", [S.en["end.s"], S.zh["end.s"]])}>${esc(S.en["end.s"])}</span><i aria-hidden="true">→</i></a></div>
</div></div></section>`;

  /* ---------------- the header and footer are /customers' own; the footer's words follow the language too */
  const foot = footer.replace('<a href="/#top">Get my plan</a>', `<a href="/#top" ${both("fcta", [S.en.cta, S.zh.cta])}>${esc(S.en.cta)}</a>`);
  const fkeys = [...new Set([...foot.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]))];
  const F = Object.fromEntries(fkeys.map(k => [k, [tr(k, 0), tr(k, 1)]]));
  const pageTitle = [UI.title[0](name[0]), UI.title[1](name[1])];
  const data = { t: pageTitle, en, zh, a: aria, f: F, nav: NAV };
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  const bodyHtml = `<body class="st">
${header}
<main class="sty">
${hero}
${glance}
${body}
${more}
${end}
</main>
${foot}
<script type="application/json" id="stI18n">${json}</script>
<script>
${SCRIPT}
</script>
</body>`;
  const desc = (() => { const d = dekEn; return d.length <= 158 ? d : d.slice(0, 157).replace(/\s+\S*$/, "") + "…"; })();
  return { path: storyPath(s), slug: s.slug, name, headline: s.h1[0], title: pageTitle[0], desc, bodyHtml, css: STORY_CSS };
}

/** The language switch: English is in the page; Chinese (and back) comes from the page's own data. /hant.js adds 繁. */
const SCRIPT = `(function(){
  var D = JSON.parse(document.getElementById("stI18n").textContent);
  function all(sel){ return Array.prototype.slice.call(document.querySelectorAll(sel)); }
  function set(l){
    var i = l === "zh" ? 1 : 0, L = i ? D.zh : D.en;
    document.documentElement.lang = i ? "zh-CN" : "en";
    document.title = D.t[i];
    all("[data-k]").forEach(function(e){ var v = L[e.getAttribute("data-k")]; if (v != null) e.innerHTML = v; });
    all("[data-ka]").forEach(function(e){ var v = D.a[e.getAttribute("data-ka")]; if (v) { if (e.tagName === "IMG") e.alt = v[i]; else e.setAttribute("aria-label", v[i]); } });
    all("footer [data-i18n]").forEach(function(e){ var v = D.f[e.getAttribute("data-i18n")]; if (v) e.textContent = v[i]; });
    all("header.top nav a").forEach(function(a){ var v = D.nav[a.getAttribute("href")]; if (v) a.textContent = v[i]; });
    all(".lang [data-lang]").forEach(function(b){ if (!b.hasAttribute("data-script")) b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === (i ? "zh" : "en"))); });
  }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest(".lang [data-lang]"); if (!b) return;
    var l = b.getAttribute("data-lang") === "zh" ? "zh" : "en";
    try { localStorage.setItem("placetta-lang", l); } catch(x){}
    set(l);
  });
  var l0 = "en"; try { if (localStorage.getItem("placetta-lang") === "zh") l0 = "zh"; } catch(x){}
  if (l0 === "zh") set("zh");
})();`;

/** The story pages' own styles, after /customers' (whose header, footer, buttons, headings and closing block they use). */
const STORY_CSS = `
/* ---------- customer story (Dec 7): Anthropic's and OpenAI's story layout */
body.st{background:#fff}
.st-hero{padding-top:clamp(32px,5vw,72px)}
.st-hg{display:grid;grid-template-columns:minmax(0,1fr);gap:40px}
@media (min-width:1024px){.st-hg{grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:72px;align-items:start}}
.st-bc{display:flex;align-items:center;gap:8px;margin:0 0 32px;font-size:14px;line-height:20px;color:var(--muted)}
.st-bc a{color:var(--ink2);text-decoration:none}.st-bc a:hover{color:var(--ink)}
.st-eye{margin:0 0 16px;font-size:12px;line-height:16px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.st h1{font-family:var(--serif);font-weight:400;font-size:clamp(38px,5vw,62px);line-height:1.06;letter-spacing:-.02em;color:var(--ink);text-wrap:balance}
html[lang^="zh"] .st h1{font-family:var(--zhserif);font-weight:500;font-size:clamp(30px,4.2vw,50px);line-height:1.25;letter-spacing:0}
.nb{white-space:nowrap}
@media (max-width:359px){.nb{white-space:normal}}
.st-dek{margin:24px 0 0;max-width:620px;font-size:19px;line-height:1.55;color:var(--ink2);text-wrap:pretty}
.st-cta{display:flex;align-items:center;flex-wrap:wrap;gap:16px 28px;margin-top:36px}
.st-fact{border-radius:24px;background:var(--bg);padding:28px}
@media (min-width:1024px){.st-fact{padding:36px}}
.st-logo{display:flex;align-items:center;justify-content:center;height:184px;margin:0 0 28px;padding:0 24px;border-radius:16px;background:#fff}
.st-logo img{display:block;height:var(--lh,40px);width:auto;max-width:100%}
.st-dl{margin:0;display:flex;flex-direction:column;gap:14px}
.st-dl div{display:grid;grid-template-columns:104px minmax(0,1fr);gap:16px;align-items:baseline}
.st-dl dt{font-size:14px;line-height:22px;color:var(--muted)}
.st-dl dd{margin:0;font-size:15px;line-height:22px;color:var(--ink)}
html[lang^="zh"] .st-dl div{grid-template-columns:64px minmax(0,1fr)}
.st-k{margin:0 0 20px;font-family:var(--sans);font-size:14px;line-height:20px;font-weight:400;color:var(--ink2)}
.st-glance{margin-top:clamp(56px,7vw,96px)}
.st-stats{display:grid;grid-template-columns:minmax(0,1fr);gap:28px}
@media (min-width:768px){.st-stats{grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}}
.st-stats div{display:flex;flex-direction:column;gap:10px;padding:28px;border-radius:20px;background:var(--bg)}
.st-stats strong{font-family:var(--serif);font-weight:300;font-size:clamp(40px,4.4vw,56px);line-height:1;letter-spacing:-.02em;color:var(--ink)}
html[lang^="zh"] .st-stats strong{font-family:var(--zhserif);font-weight:500;letter-spacing:0;font-size:clamp(34px,3.6vw,46px)}
.st-stats span{font-size:15px;line-height:1.45;color:var(--ink2);text-wrap:pretty}
.st-body{display:grid;grid-template-columns:minmax(0,1fr);gap:56px;margin-top:clamp(64px,8vw,112px)}
@media (min-width:1024px){.st-body{grid-template-columns:minmax(0,760px) 280px;justify-content:space-between;gap:72px}}
.st-first .st-big{margin:0;font-family:var(--serif);font-weight:400;font-size:clamp(26px,2.8vw,34px);line-height:1.3;letter-spacing:-.01em;color:var(--ink);text-wrap:pretty}
html[lang^="zh"] .st-first .st-big{font-family:var(--zhserif);font-weight:500;font-size:clamp(22px,2.4vw,28px);line-height:1.55;letter-spacing:0}
.st-fig{margin:56px 0 0}
.st-fig img{display:block;width:100%;height:auto;border-radius:20px;background:var(--bg)}
.st-plan{margin-top:72px}
.st-h2{margin:0;font-family:var(--serif);font-weight:400;font-size:clamp(30px,3.2vw,40px);line-height:1.15;letter-spacing:-.015em;color:var(--ink)}
html[lang^="zh"] .st-h2{font-family:var(--zhserif);font-weight:500;letter-spacing:0;line-height:1.35}
.st-legend{list-style:none;margin:24px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:12px 28px}
.st-legend li{display:flex;align-items:center;gap:10px;font-size:14px;line-height:24px;color:var(--ink2)}
.st-tag{display:inline-flex;align-items:center;height:24px;padding:0 10px;border-radius:999px;font-size:12.5px;line-height:1;font-weight:500;white-space:nowrap}
.st-tag.y-a{background:rgba(63,154,98,.1);color:#2F7A4C}
.st-tag.y-f{background:rgba(208,87,74,.1);color:#B5473B}
.st-tag.y-r{background:rgba(59,111,217,.1);color:#2F5CB8}
.st-tag.crit{background:var(--ink);color:#fff}
.st-stage{margin-top:56px;scroll-margin-top:24px}
.st-shd{display:flex;align-items:center;justify-content:space-between;gap:16px}
.st-shd h3{margin:0;font-family:var(--serif);font-weight:400;font-size:26px;line-height:32px;letter-spacing:-.01em;color:var(--ink)}
html[lang^="zh"] .st-shd h3{font-family:var(--zhserif);font-weight:500;font-size:22px;letter-spacing:0}
.st-rg{font-size:14px;line-height:32px;color:var(--muted);white-space:nowrap}
.st-steps{list-style:none;margin:20px 0 0;padding:0;display:flex;flex-direction:column;gap:12px}
.st-step{display:grid;grid-template-columns:40px minmax(0,1fr);gap:8px;padding:24px 24px 24px 20px;border-radius:20px;background:var(--bg);scroll-margin-top:24px}
.st-n{font-size:17px;line-height:26px;font-weight:500;color:var(--muted);font-variant-numeric:tabular-nums;text-align:center}
.st-sb h4{margin:0;font-size:17px;line-height:26px;font-weight:600;color:var(--ink)}
.st-tags{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 0}
.st-d{margin:12px 0 0;font-size:16px;line-height:1.6;color:var(--ink2);text-wrap:pretty}
.st-src{margin:16px 0 0;font-size:14px;line-height:1.6;color:var(--muted)}
.st-src a{color:var(--ink2);text-decoration:none;white-space:nowrap}.st-src a:hover{color:var(--ink);text-decoration:underline}
.st-toc{display:none}
@media (min-width:1024px){
  .st-toc{display:flex;flex-direction:column;align-self:start;position:sticky;top:32px;padding:28px;border-radius:20px;background:var(--bg)}
  .st-toc .st-k{margin-bottom:12px}
  .st-toc nav{display:flex;flex-direction:column}
  .st-toc nav a{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;font-size:15px;line-height:22px;color:var(--ink);text-decoration:none}
  .st-toc nav a:hover{color:var(--ink2)}
  .st-tn{font-size:14px;line-height:22px;color:var(--muted);font-variant-numeric:tabular-nums}
  .st-tb{margin-top:20px;align-self:stretch}
}
.st-more .st-mh{display:flex;align-items:center;justify-content:space-between;gap:16px 24px;flex-wrap:wrap}
.st-rel{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;margin-top:40px}
@media (min-width:768px){.st-rel{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (min-width:1280px){.st-rel4{grid-template-columns:repeat(4,minmax(0,1fr))}.st-rel3{grid-template-columns:repeat(3,minmax(0,1fr))}}
.st-card{display:flex;flex-direction:column;gap:12px;min-height:300px;padding:28px;border-radius:20px;background:var(--bg);color:var(--ink);text-decoration:none;transition:background .2s}
.st-card:hover{background:var(--card)}
.st-cl{display:flex;align-items:center;height:56px;margin-bottom:12px}
.st-cl img{display:block;height:var(--ch,26px);width:auto;max-width:100%}
.st-card small{font-size:13px;line-height:18px;color:var(--muted)}
.st-card h3{margin:0;font-family:var(--serif);font-weight:400;font-size:22px;line-height:1.3;letter-spacing:-.005em;text-wrap:pretty}
html[lang^="zh"] .st-card h3{font-family:var(--zhserif);font-weight:500;font-size:19px;line-height:1.55;letter-spacing:0}
.st-cm{display:flex;align-items:center;justify-content:space-between;margin-top:auto;padding-top:16px;font-size:15px;line-height:22px}
.st-cm i{font-style:normal;transition:transform .2s}.st-card:hover .st-cm i{transform:translateX(3px)}
.st-endw{margin-bottom:clamp(56px,7vw,96px)}
@media (max-width:767px){
  .st-fact{padding:20px}
  .st-logo{height:152px;margin-bottom:20px}
  .st-dl div{grid-template-columns:92px minmax(0,1fr);gap:12px}
  .st-stats{gap:12px}
  .st-stats div{padding:22px 24px}
  .st-step{grid-template-columns:28px minmax(0,1fr);padding:20px 20px 20px 14px}
  .st-dek{font-size:18px}
}
`;
