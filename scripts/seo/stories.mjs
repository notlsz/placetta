/* Customer stories: a reading page for each case study, at /customers/<slug>/ (Dec 7). Before this, every "Read the
   case study" on /customers went to /more.html#studies, which opened at the top of /more.html on the first case, whichever
   card was clicked (docs/LESSONS.md, 2026-12-07).

   The layout is Anthropic's (claude.com/customers/pelanor) and OpenAI's (openai.com/index/stadler), read off the live
   pages on Dec 7: a breadcrumb; a centered eyebrow, headline and one button; a wide cover with the company's logo on its
   own colour; one quiet row of facts and key numbers between hairlines; then a narrow reading column (Anthropic's is
   557px, OpenAI's 589px): the lead, the line that shapes the plan set large across the column, and every step of the
   plan as text, stage by stage, with its sources; related stories as logo tiles; the closing call to action. No boxes
   around text, no side panel: the cover and the tiles carry the colour, the type carries the rest.

   Nothing on these pages is written for them except the headline, the company's line and its markets (STORIES below)
   and the labels (UI). The lead, the numbers, every step and every source come from site/data/more.json's cases, the
   same data /more.html shows; the kinds of step and their marks are the landing page's copy (T). A case whose PROOF flag
   is off (site/landing.js: the company hasn't given its written OK to be named) gets no page: /more.html shows it
   unnamed, and a page at the company's own address would name it. No quote and no result is claimed here: none is on
   file for these five.

   Called by scripts/seo/build.mjs, which adds the head, the dates and the sitemap entries and checks the files with
   --check (npm run test:seo). The page's language switch, the footer and the styles are /customers' own, read from
   site/customers.html, so the two never drift. npm run test:site-links opens every story in a real browser. */
import vm from "node:vm";
import { cutDecl } from "./extract.mjs";

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pair = v => (Array.isArray(v) ? v : [v, v]);
const run = code => vm.runInNewContext("(" + code + ")", {}, { timeout: 2000 });

/** A Chinese headline breaks only between its phrases (marked | in STORIES), never inside a word such as 日本. */
const phrases = v => v.split("|").map(x => `<span class="nb">${esc(x)}</span>`).join("<wbr>");

/** Each story: its address, the case it tells (index into more.json's cases), its logo, the company's name where the
 *  case names its product instead (co), the three lines written for this page, and its cover: the colour the logo sits
 *  on (bg, light or the logo's own dark), the hairlines drawn over it (line), and the logo's height on the cover at
 *  desktop and phone sizes (lh, lhm) and on a related story's tile (th). Each logo keeps its own colours: Wakimasu's
 *  cream crest and red seal are drawn for a dark ground. The order is /customers' order. */
export const STORIES = [
  { id: "s-wakimasu", slug: "wakimasu", k: 0, logo: "/logos/cases/wakimasu.svg",
    cover: { bg: "#17130F", line: "rgba(239,234,223,.09)", lh: 236, lhm: 150, th: 104 },
    h1: ["Wakimasu maps its path from Japan to a New York dining room", "Wakimasu 理清|从日本到纽约餐桌的|每一步"],
    ind: ["Japanese wagyu restaurant", "日本和牛餐厅"], mk: ["New York", "纽约"] },
  { id: "s-blank", slug: "blank-robotics", k: 4, logo: "/logos/ink/blank-robotics.svg",
    cover: { bg: "#E8EDF3", line: "rgba(255,255,255,.85)", lh: 46, lhm: 25, th: 19 },
    h1: ["Blank Robotics plans its launch in the US and the EU", "Blank Robotics|规划进入美国和欧盟的|每一步"],
    ind: ["Home robots", "家用机器人"], mk: ["United States and the EU", "美国和欧盟"],
    fig: { src: "/media/customers/blank/lineup.webp", w: 1600, h: 782, alt: ["Four Blank robots side by side, each in its own height, face and finish", "四台并排站立的 Blank 机器人，身高、面孔和外观各不相同"] } },
  { id: "s-tor", slug: "tor-labs", k: 1, co: ["Tor Labs", "Tor Labs"], logo: "/logos/ink/tor-labs.svg",
    cover: { bg: "#E8ECFF", line: "rgba(255,255,255,.85)", lh: 80, lhm: 44, th: 31 },
    h1: ["Tor charts its launch in the UK, the EU and Japan", "Tor 理清进入|英国、欧盟和日本的|每一步"],
    ind: ["Creator marketing platform", "创作者营销平台"], mk: ["UK, EU and Japan", "英国、欧盟和日本"] },
  { id: "s-yeesy", slug: "yeesy-capital", k: 2, logo: "/logos/cases/yeesy.svg",
    cover: { bg: "#EDECE7", line: "rgba(255,255,255,.85)", lh: 168, lhm: 104, th: 70 },
    h1: ["Yeesy Capital plans 27 US warehouses across six states", "易赛资本规划|在美国六个州|开设 27 座仓库"],
    ind: ["Fulfillment warehouses", "仓储履约"], mk: ["United States, six states", "美国六个州"] },
  { id: "s-qiaomu", slug: "qiaomu-foods", k: 3, logo: "/logos/cases/qiaomu.svg",
    cover: { bg: "#FBEEE5", line: "rgba(255,255,255,.9)", lh: 80, lhm: 44, th: 31 },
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
  first: ["What shapes the plan", "决定计划的关键"],
  steps: ["The plan, step by step", "逐步计划"],
  range: [(a, b) => (a === b ? `Step ${a}` : `Steps ${a} to ${b}`), (a, b) => (a === b ? `第 ${a} 步` : `第 ${a} 至 ${b} 步`)],
  more: ["More customer stories", "更多客户故事"],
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

/** The hairlines drawn over a cover, as Anthropic draws its customers' covers: a few long arcs, never a pattern. */
const LINES = `<svg class="st-lines" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"><circle cx="1010" cy="-150" r="430"/><circle cx="150" cy="700" r="410"/><path d="M-60 330C210 210 470 470 760 330S1110 170 1270 250"/></g></svg>`;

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
  const cv = s.cover;

  /* ---------------- hero: breadcrumb, then the eyebrow, the headline and one button, centered */
  const hero = `<section class="st-hero"><div class="ctr">
  <nav class="st-bc" aria-label="Breadcrumb"><a href="/customers" ${both("bc", UI.bc)}>${UI.bc[0]}</a><span aria-hidden="true">/</span><span aria-current="page" ${both("bcn", name)}>${esc(name[0])}</span></nav>
  <div class="st-hc">
    <p class="st-eye" ${both("eye", [S.en.case, S.zh.case])}>${esc(S.en.case)}</p>
    <h1 ${K("h1", esc(s.h1[0]), phrases(s.h1[1]))}>${esc(s.h1[0])}</h1>
    <a class="btn st-go" href="/#top" ${both("cta", [S.en.cta, S.zh.cta])}>${esc(S.en.cta)}</a>
  </div>
</div></section>`;

  /* ---------------- the cover: the company's logo, large, on its own colour */
  const cover = `<div class="ctr st-cover"><div class="st-cv" style="--cbg:${cv.bg};--cline:${cv.line}">${LINES}<img src="${s.logo}" alt="${esc(name[0])}" data-ka="logo" style="--lh:${cv.lh}px;--lhm:${cv.lhm}px" decoding="async" fetchpriority="high"></div></div>`;
  aria.logo = name;

  /* ---------------- one row: who the company is, then the plan's three numbers */
  const fact = (key, label, value) => `<div><dt ${both("f." + key, label)}>${esc(label[0])}</dt><dd ${both("v." + key, value)}>${esc(value[0])}</dd></div>`;
  aria.about = [UI.about[0](name[0]), UI.about[1](name[1])];
  const facts = `<section class="ctr st-facts"><div class="st-fact" role="group" aria-label="${esc(aria.about[0])}" data-ka="about">
  <dl class="st-dl">${fact("co", UI.co, name)}${fact("ind", UI.ind, s.ind)}${fact("mk", UI.mk, s.mk)}${fact("plan", UI.plan, [UI.planV[0](total, stages.length), UI.planV[1](total, stages.length)])}${fact("src", UI.src, [UI.srcV[0](nSrc), UI.srcV[1](nSrc)])}</dl>
  ${stats.map((x, k) => `<div class="st-stat"><strong ${both("sv" + k, [x[0], x[1]])}>${esc(x[0])}</strong><span ${both("sc" + k, [x[2], x[3]])}>${esc(x[2])}</span></div>`).join("")}
</div></section>`;

  /* ---------------- the story: the lead, what shapes the plan, then every step, stage by stage, with its sources */
  const legend = `<p class="st-legend">${["a", "f", "r"].map(y => `<span><b class="st-kd y-${y}" ${K("ly" + y, esc(tr(STEP_KIND[y], 0)), esc(tr(STEP_KIND[y], 1)))}>${esc(tr(STEP_KIND[y], 0))}</b><span ${K("ls" + y, esc(tr(STEP_SAYS[y], 0)), esc(tr(STEP_SAYS[y], 1)))}>${esc(tr(STEP_SAYS[y], 0))}</span></span>`).join("")}</p>`;
  let n = 0;
  const stageHtml = stages.map((m, si) => {
    const a = n + 1;
    const steps = m.r.map(r => {
      n++;
      const kinds = `<b class="st-kd y-${r.y}" ${K(`y${n}`, esc(tr(STEP_KIND[r.y], 0)), esc(tr(STEP_KIND[r.y], 1)))}>${esc(tr(STEP_KIND[r.y], 0))}</b>` +
        (r.c ? `<b class="st-kd crit" ${K(`c${n}`, esc(tr(r.c, 0)), esc(tr(r.c, 1)))}>${esc(tr(r.c, 0))}</b>` : "");
      return `<li class="st-step" id="step-${n}"><span class="st-n" aria-hidden="true">${n}</span><div class="st-sb"><h4 ${both(`t${n}`, r.t)}>${esc(r.t[0])}</h4><p class="st-kind">${kinds}</p><p class="st-d" ${both(`d${n}`, r.d)}>${esc(r.d[0])}</p></div></li>`;
    }).join("");
    const srcs = i => esc(tr(m.src.length > 1 ? "bel.srcs" : "bel.src", i)) + m.src.map(x => `<a href="${esc(x[0])}" target="_blank" rel="noopener">${esc(x[1 + i])} ↗</a>`).join(i ? "、" : ", ");
    return `<section class="st-stage" id="stage-${si + 1}" aria-labelledby="sh${si + 1}">
      <div class="st-shd"><h3 id="sh${si + 1}" ${both(`s${si}`, m.n)}>${esc(m.n[0])}</h3><span class="st-rg" ${K(`r${si}`, UI.range[0](a, n), UI.range[1](a, n))}>${UI.range[0](a, n)}</span></div>
      <ol class="st-steps" start="${a}">${steps}</ol>
      <p class="st-src" ${K(`src${si}`, srcs(0), srcs(1))}>${srcs(0)}</p>
    </section>`;
  }).join("\n");
  if (n !== total) throw new Error(`stories: ${s.slug} counted ${n} steps, not ${total}`);
  const fig = s.fig ? `<figure class="st-fig"><img src="${s.fig.src}" width="${s.fig.w}" height="${s.fig.h}" alt="${esc(s.fig.alt[0])}" data-ka="fig" decoding="async"></figure>` : "";
  if (s.fig) aria.fig = s.fig.alt;
  const art = `<article class="st-art">
  <div class="st-col"><p class="st-lead" ${both("dek", [dekEn, dekZh])}>${esc(dekEn)}</p></div>
  ${fig}
  ${firstEn ? `<figure class="st-pull"><figcaption ${both("fh", UI.first)}>${UI.first[0]}</figcaption><blockquote ${both("fb", [firstEn, firstZh])}>${esc(firstEn)}</blockquote></figure>` : ""}
  <div class="st-col st-plan">
    <h2 class="st-h2" ${both("ph", UI.steps)}>${UI.steps[0]}</h2>
    ${legend}
    ${stageHtml}
  </div>
</article>`;

  /* ---------------- related stories as logo tiles, and the closing call to action */
  const others = shownStories(I).filter(o => o !== s);
  const rel = others.map(o => {
    const oc = cases[o.k], on = o.co || pair(oc.n), ot = pair(oc.t);
    return `<a class="st-card" href="${storyPath(o)}"><span class="st-tile" style="--cbg:${o.cover.bg};--cline:${o.cover.line}">${LINES}<img src="${o.logo}" alt="${esc(on[0])}" style="--th:${o.cover.th}px" decoding="async"></span><h3 ${both(`rt.${o.slug}`, ot)}>${esc(ot[0])}</h3><small ${both(`ri.${o.slug}`, o.ind)}>${esc(o.ind[0])}</small></a>`;
  }).join("");
  const more = others.length ? `<section class="st-more" aria-labelledby="mH"><div class="ctr">
  <h2 class="st-mh" id="mH" ${both("mh", UI.more)}>${UI.more[0]}</h2>
  <div class="st-rel st-rel${others.length}">${rel}</div>
</div></section>` : "";
  const end = `<section class="st-endw"><div class="ctr"><div class="end">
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
${cover}
${facts}
${art}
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

/** The story pages' own styles, after /customers' (whose header, footer, buttons and closing block they use). Sizes are
 *  read off Anthropic's and OpenAI's story pages (Dec 7): a 60px serif headline, a 520px cover, a ~590px reading column
 *  at 17 to 21px, hairlines only between the facts. */
const STORY_CSS = `
/* ---------- customer story (Dec 7): Anthropic's and OpenAI's story pages */
body.st{background:#fff}
.sty{--hair:#E6E8EC}
.st-hero{padding-top:clamp(16px,2.4vw,28px)}
.st-bc{display:flex;align-items:center;gap:8px;font-size:13px;line-height:20px;color:var(--muted)}
.st-bc a{color:var(--ink2);text-decoration:none}.st-bc a:hover{color:var(--ink)}
.st-hc{display:flex;flex-direction:column;align-items:center;text-align:center;padding:clamp(48px,6.4vw,84px) 0 clamp(40px,5vw,64px)}
.st-eye{margin:0 0 24px;padding:8px 12px;border-radius:8px;background:var(--bg);font-size:12px;line-height:12px;font-weight:500;color:var(--ink2)}
.st h1{max-width:940px;font-family:var(--serif);font-weight:400;font-size:clamp(38px,5vw,64px);line-height:1.06;letter-spacing:-.022em;color:var(--ink);text-wrap:balance}
html[lang^="zh"] .st h1{font-family:var(--zhserif);font-weight:500;font-size:clamp(30px,4.2vw,52px);line-height:1.28;letter-spacing:0}
.nb{white-space:nowrap}
@media (max-width:359px){.nb{white-space:normal}}
.st-go{margin-top:32px}
.st-cv,.st-tile{position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;background:var(--cbg);color:var(--cline)}
.st-cv{height:clamp(240px,40vw,520px);border-radius:24px}
.st-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.st-cv img{position:relative;display:block;height:var(--lh);width:auto;max-width:82%}
.st-facts{margin-top:clamp(28px,3vw,40px)}
.st-fact{display:grid;grid-template-columns:minmax(0,1fr);gap:28px}
.st-dl{margin:0;display:flex;flex-direction:column;gap:6px}
.st-dl div{display:grid;grid-template-columns:92px minmax(0,1fr);gap:12px;align-items:baseline}
.st-dl dt{font-size:13px;line-height:20px;color:var(--muted)}
.st-dl dd{margin:0;font-size:13px;line-height:20px;color:var(--ink)}
html[lang^="zh"] .st-dl div{grid-template-columns:56px minmax(0,1fr)}
.st-stat{display:flex;flex-direction:column;gap:8px}
.st-stat strong{font-family:var(--serif);font-weight:400;font-size:30px;line-height:1.1;letter-spacing:-.015em;color:var(--ink)}
html[lang^="zh"] .st-stat strong{font-family:var(--zhserif);font-weight:500;letter-spacing:0;font-size:26px}
.st-stat span{font-size:14px;line-height:1.5;color:var(--ink2);text-wrap:pretty}
@media (min-width:768px) and (max-width:1023px){.st-fact{grid-template-columns:repeat(3,minmax(0,1fr));gap:28px 24px}.st-dl{grid-column:1/-1}}
@media (min-width:1024px){.st-fact{grid-template-columns:minmax(0,1.3fr) repeat(3,minmax(0,1fr));gap:0}.st-fact>*{padding:6px 28px;border-left:1px solid var(--hair)}}
.st-art{margin-top:clamp(72px,8vw,112px)}
.st-col{max-width:640px;margin:0 auto;padding-inline:max(24px,env(safe-area-inset-left,0px)) max(24px,env(safe-area-inset-right,0px))}
.st-lead{margin:0;font-size:21px;line-height:1.6;color:var(--ink);text-wrap:pretty}
html[lang^="zh"] .st-lead{font-size:19px;line-height:1.85}
.st-fig{max-width:1048px;margin:clamp(48px,6vw,72px) auto 0;padding-inline:24px}
.st-fig img{display:block;width:100%;height:auto;border-radius:20px;background:var(--bg)}
.st-pull{max-width:880px;margin:clamp(56px,7vw,96px) auto 0;padding-inline:24px;text-align:center}
.st-pull figcaption{font-size:13px;line-height:20px;color:var(--muted)}
.st-pull blockquote{margin:14px 0 0;font-family:var(--serif);font-weight:400;font-size:clamp(26px,3vw,36px);line-height:1.28;letter-spacing:-.012em;color:var(--ink);text-wrap:balance}
html[lang^="zh"] .st-pull blockquote{font-family:var(--zhserif);font-weight:500;font-size:clamp(22px,2.6vw,30px);line-height:1.6;letter-spacing:0}
.st-plan{margin-top:clamp(64px,8vw,104px)}
.st-h2{margin:0;font-family:var(--serif);font-weight:400;font-size:clamp(30px,3vw,36px);line-height:1.2;letter-spacing:-.015em;color:var(--ink)}
html[lang^="zh"] .st-h2{font-family:var(--zhserif);font-weight:500;letter-spacing:0;line-height:1.4}
.st-legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 24px;margin:20px 0 0;font-size:14px;line-height:22px;color:var(--ink2)}
.st-legend>span{display:flex;flex-direction:column}
@media (max-width:599px){.st-legend{grid-template-columns:minmax(0,1fr);gap:4px}.st-legend>span{flex-direction:row;align-items:baseline;gap:6px}}
.st-kd{font-size:13px;line-height:22px;font-weight:600}
.st-kd.y-a{color:#2F7A4C}.st-kd.y-f{color:#B5473B}.st-kd.y-r{color:#2F5CB8}.st-kd.crit{color:var(--ink)}
.st-stage{margin-top:52px;scroll-margin-top:24px}
.st-shd{display:flex;align-items:center;justify-content:space-between;gap:16px}
.st-shd h3{margin:0;font-family:var(--serif);font-weight:400;font-size:26px;line-height:34px;letter-spacing:-.01em;color:var(--ink)}
html[lang^="zh"] .st-shd h3{font-family:var(--zhserif);font-weight:500;font-size:22px;letter-spacing:0}
.st-rg{font-size:13px;line-height:34px;color:var(--muted);white-space:nowrap}
.st-steps{list-style:none;margin:4px 0 0;padding:0}
.st-step{display:grid;grid-template-columns:32px minmax(0,1fr);gap:8px;margin-top:26px;scroll-margin-top:24px}
.st-n{font-family:var(--serif);font-size:19px;line-height:28px;color:var(--muted);font-variant-numeric:tabular-nums}
.st-sb h4{margin:0;font-size:18px;line-height:28px;font-weight:600;color:var(--ink)}
.st-kind{display:flex;flex-wrap:wrap;gap:2px 14px;margin:2px 0 0}
.st-d{margin:6px 0 0;font-size:17px;line-height:1.65;color:var(--ink2);text-wrap:pretty}
html[lang^="zh"] .st-d{font-size:16px;line-height:1.85}
.st-src{margin:24px 0 0 40px;font-size:13px;line-height:1.7;color:var(--muted)}
.st-src a{color:var(--ink2);text-decoration:none;white-space:nowrap}.st-src a:hover{color:var(--ink);text-decoration:underline}
.st-more{margin-top:clamp(96px,11vw,152px)}
.st-mh{margin:0;text-align:center;font-family:var(--serif);font-weight:400;font-size:clamp(34px,4vw,48px);line-height:1.1;letter-spacing:-.02em;color:var(--ink)}
html[lang^="zh"] .st-mh{font-family:var(--zhserif);font-weight:500;letter-spacing:0;line-height:1.3}
.st-rel{display:grid;grid-template-columns:minmax(0,1fr);gap:40px 24px;margin-top:clamp(40px,5vw,64px)}
@media (min-width:768px){.st-rel{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (min-width:1200px){.st-rel4{grid-template-columns:repeat(4,minmax(0,1fr))}.st-rel3{grid-template-columns:repeat(3,minmax(0,1fr))}}
.st-card{display:flex;flex-direction:column;color:var(--ink);text-decoration:none}
.st-tile{aspect-ratio:16/10;border-radius:14px}
.st-tile img{position:relative;display:block;height:var(--th);width:auto;max-width:78%;transition:transform .3s ease}
.st-card:hover .st-tile img{transform:scale(1.03)}
.st-card h3{margin:18px 0 0;font-family:var(--sans);font-weight:500;font-size:17px;line-height:1.45;color:var(--ink);text-wrap:pretty}
html[lang^="zh"] .st-card h3{font-size:16px;line-height:1.7}
.st-card small{margin-top:6px;font-size:13px;line-height:18px;color:var(--muted)}
.st-card:hover h3{color:var(--ink2)}
.st-endw{margin:clamp(96px,11vw,152px) 0 clamp(56px,7vw,96px)}
@media (max-width:767px){
  .st-hc{padding:40px 0 36px}
  .st-eye{margin-bottom:20px}
  .st-go{margin-top:28px}
  .st-cv{border-radius:20px}
  .st-cv img{height:var(--lhm)}
  .st-lead{font-size:19px}
  .st-step{grid-template-columns:26px minmax(0,1fr);gap:6px}
  .st-src{margin-left:32px}
}
@media (prefers-reduced-motion:reduce){.st-tile img{transition:none}}
`;
