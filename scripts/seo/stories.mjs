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
   file for these six. A story about a company tied to Placetta says so under its lead (note): Blankspace is the
   founder's own furniture company, as the landing page's PROOF rules ask of a quote from one.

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
/** A Chinese display line written from the case's data breaks between its clauses (after ，；：、。！？), not inside a word
 *  (Dec 9: the plan's line read "所以预订最 / 先开始", the challenge's "欧 / 盟"). Each clause is an inline block, so one
 *  longer than the line still wraps on a phone. */
const clauses = v => { const parts = String(v).match(/[^，；：、。！？]+[，；：、。！？]*/g) ?? []; return parts.length < 2 ? esc(v) : parts.map(x => `<span class="cl">${esc(x)}</span>`).join(""); };

/** Each story: its address, the case it tells (index into more.json's cases), its logo, the company's name where the
 *  case names its product instead (co), the three lines written for this page, and its cover: the colour the logo sits
 *  on (bg, light or the logo's own dark), the hairlines drawn over it (line), and the logo's height on the cover at
 *  desktop and phone sizes (lh, lhm) and on a related story's tile (th). Each logo keeps its own colours: Wakimasu's
 *  cream crest and red seal are drawn for a dark ground. A note, where there is one, discloses the company's tie to
 *  Placetta under the lead. The order is /customers' order. */
export const STORIES = [
  { id: "s-wakimasu", slug: "wakimasu", k: 0, logo: "/logos/cases/wakimasu.svg",
    cover: { bg: "#17130F", line: "rgba(239,234,223,.09)", lh: 236, lhm: 150, th: 96 },
    h1: ["Wakimasu maps its path from Japan to a New York dining room", "Wakimasu 理清|从日本到纽约餐桌的|每一步"],
    ind: ["Japanese wagyu restaurant", "日本和牛餐厅"], mk: ["New York", "纽约"] },
  { id: "s-blank", slug: "blank-robotics", k: 4, logo: "/logos/ink/blank-robotics.svg",
    cover: { bg: "#E8EDF3", line: "rgba(255,255,255,.85)", lh: 46, lhm: 25, th: 18 },
    h1: ["Blank Robotics plans its launch in the US and the EU", "Blank Robotics|规划进入美国和欧盟的|每一步"],
    ind: ["Home robots", "家用机器人"], mk: ["United States and the EU", "美国和欧盟"],
    fig: { src: "/media/customers/blank/lineup.webp", w: 1600, h: 782, alt: ["Four Blank robots side by side in Sand, Chalk, Sage and Navy, three on legs and one on a wheeled base", "四台 Blank 机器人并排站立，分别为沙色、白垩色、灰绿色和藏青色，三台用双腿，一台用轮式底座"] },
    pair: [{ src: "/media/customers/blank/kitchen.webp", w: 1200, h: 900, alt: ["A Navy Blank carrying a stack of plates beside a kitchen island", "一台藏青色 Blank 在厨房中岛旁端着一摞盘子"] },
      { src: "/media/customers/blank/bedroom.webp", w: 1200, h: 900, alt: ["A Chalk Blank carrying folded towels beside a bed in a bright bedroom", "一台白垩色 Blank 在明亮的卧室床边端着叠好的毛巾"] }] },
  { id: "s-tor", slug: "tor-labs", k: 1, co: ["Tor Labs", "Tor Labs"], logo: "/logos/ink/tor-labs.svg",
    cover: { bg: "#E8ECFF", line: "rgba(255,255,255,.85)", lh: 80, lhm: 44, th: 29 },
    h1: ["Tor charts its launch in the UK, the EU and Japan", "Tor 理清进入|英国、欧盟和日本的|每一步"],
    ind: ["Creator marketing platform", "创作者营销平台"], mk: ["UK, EU and Japan", "英国、欧盟和日本"] },
  { id: "s-yeesy", slug: "yeesy-capital", k: 2, logo: "/logos/cases/yeesy.svg",
    cover: { bg: "#EDECE7", line: "rgba(255,255,255,.85)", lh: 168, lhm: 104, th: 64 },
    h1: ["Yeesy Capital plans 27 US warehouses across six states", "易赛资本规划|在美国六个州|开设 27 座仓库"],
    ind: ["Fulfillment warehouses", "仓储履约"], mk: ["United States, six states", "美国六个州"] },
  { id: "s-qiaomu", slug: "qiaomu-foods", k: 3, logo: "/logos/cases/qiaomu.svg",
    cover: { bg: "#FBEEE5", line: "rgba(255,255,255,.9)", lh: 80, lhm: 44, th: 29 },
    h1: ["Qiaomu Foods maps its first US factory, from site to first shipment", "乔木食品理清|美国首家工厂|从选址到首批发货的|每一步"],
    ind: ["Bubble tea ingredient maker", "奶茶原料生产商"], mk: ["Ontario, California", "加州安大略市"] },
  { id: "s-blankspace", slug: "blankspace", k: 5, logo: "/logos/ink/blankspace.svg",
    cover: { bg: "#F1ECE1", line: "rgba(255,255,255,.85)", lh: 64, lhm: 36, th: 26 },
    h1: ["Blankspace maps the path from a custom order to a California home", "Blankspace 理清|从定制订单到|加州家庭的|每一步"],
    ind: ["Custom furniture", "定制家具"], mk: ["California", "加州"],
    note: ["Blankspace is the furniture company of Placetta's founder.", "Blankspace 是快哉创始人自己的家具公司。"] },
];
export const storyPath = s => `/customers/${s.slug}/`;
/** How many related stories a story shows: a full row of four on a desktop, two rows of two on a tablet. */
export const RELATED = 4;

/** The labels this page adds, in English and Chinese. */
const UI = {
  bc: ["Customers", "客户案例"],
  co: ["Company", "公司"], ind: ["Industry", "行业"], mk: ["Markets", "市场"], plan: ["The plan", "计划"], src: ["Sources", "来源"],
  planV: [(n, m) => `${n} requirements in ${m} stages`, (n, m) => `${m} 个阶段，${n} 项要求`],
  srcV: [n => `${n}, linked under each stage`, n => `${n} 个，附在每个阶段之后`],
  glance: ["At a glance", "要点"], bg: ["Background", "背景"],
  need: ["The challenge", "挑战"], planH: ["The plan", "计划"], every: ["Every step, in order", "每一步，按顺序"],
  needV: [(n, m, names) => `${n} requirements in ${m} stage${m === 1 ? "" : "s"}: ${names}. Below, each one says what it takes and links the rule it comes from.`,
    (n, m, names) => `${m} 个阶段，共 ${n} 项要求：${names}。下面逐项说明要求，并附上规定出处。`],
  first: ["What shapes the plan", "决定计划的关键"],
  steps: ["The plan, step by step", "逐步计划"],
  range: [(a, b) => (a === b ? `Step ${a}` : `Steps ${a} to ${b}`), (a, b) => (a === b ? `第 ${a} 步` : `第 ${a} 至 ${b} 步`)],
  more: ["Related stories", "相关案例"],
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

/** Anthropic marks each part of a customer story with a small drawing (a hand, a book); these are Placetta's own, in the
 *  same hand: ink outlines, round ends, one pale fill, drawn for what each part holds (Dec 9, the founder: "Add custom
 *  icons like anthropic"). A stack of forms under a seal is what the company needs; a folded map with its route to a
 *  flag is the plan; an open book is the stories beside it. Decoration: hidden from screen readers. */
const ICON_ATTR = 'viewBox="0 0 48 48" width="56" height="56" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
export const ICONS = {
  need: `<svg class="st-icon" ${ICON_ATTR}><path d="M10.2 13.1c5.9-1.1 11.9-2.1 17.8-2.9l4.6 28.8c-6 .9-12 1.8-18 2.8z" fill="var(--icf)"/><path d="M15.6 8.4c6.5.3 13 .8 19.4 1.4l-1.2 30.5c-6.5-.4-13-.8-19.5-1.1z" fill="#fff"/><path d="M19.6 15.4c3.6.1 7.1.3 10.7.5M19.4 20.2c3.7.1 7.3.3 10.9.6M19.3 25c2.4.1 4.8.2 7.2.4"/><circle cx="29.4" cy="33.1" r="4.2" fill="var(--icf)"/><path d="M27.6 33.2l1.3 1.4 2.4-2.7"/><path d="M37.4 35.2l6-12.4" stroke-width="5.4"/><path d="M37.4 35.2l6-12.4" stroke="#fff" stroke-width="2.4"/><path d="M36 38.6l.5-3.3 2.6 1.3z" fill="currentColor"/></svg>`,
  plan: `<svg class="st-icon" ${ICON_ATTR}><path d="M17.2 9.6l13.4 3.9v27.1l-13.4-3.9z" fill="var(--icf)"/><path d="M6.4 13.6l10.8-4 13.4 3.9 11-4v27.1l-11 4-13.4-3.9-10.8 4z"/><path d="M17.2 9.6v27.1M30.6 13.5v27.1"/><path d="M11 33.2c2.6-2.4 5-5.6 9.2-5.2 3.4.3 6.4-2.1 9.1-6.1" stroke-dasharray="2.1 2.6"/><circle cx="11" cy="33.2" r="1.7" fill="currentColor" stroke="none"/><path d="M33.4 21.8v-9.4l5.6 2.3-5.6 2.4" fill="#fff"/></svg>`,
  more: `<svg class="st-icon" ${ICON_ATTR}><path d="M8.4 15.2H5.7v23.4c6.4-.8 13.1-.2 18.3 2.2 5.2-2.4 11.9-3 18.3-2.2V15.2h-2.7" fill="var(--icf)"/><path d="M24 14.6c-3.6-2.8-9.6-3.6-15.6-2.8v23.9c6-.8 12 0 15.6 2.8 3.6-2.8 9.6-3.6 15.6-2.8V11.8c-6-.8-12 0-15.6 2.8z" fill="#fff"/><path d="M24 14.6v23.9"/><path d="M12.4 18.4c2.9-.3 5.8.1 7.8 1.1M12.4 23.2c2.9-.3 5.8.1 7.8 1.1M27.8 19.5c2-1 4.9-1.4 7.8-1.1"/></svg>`,
};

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

  /* ---------------- the hero band, on the page's tint: the breadcrumb bar, the eyebrow and the headline, centered, then
     the cover: the company's logo, large, on its own colour (Anthropic's Salesforce and AIG stories, Dec 7) */
  const hero = `<div class="st-crumbs"><div class="ctr"><nav class="st-bc" aria-label="Breadcrumb"><a href="/customers" ${both("bc", UI.bc)}>${UI.bc[0]}</a><span aria-hidden="true">/</span><span aria-current="page" ${both("bcn", name)}>${esc(name[0])}</span></nav></div></div>
<section class="st-hero"><div class="ctr">
  <div class="st-hc">
    <p class="st-eye" ${both("eye", [S.en.case, S.zh.case])}>${esc(S.en.case)}</p>
    <h1 ${K("h1", esc(s.h1[0]), phrases(s.h1[1]))}>${esc(s.h1[0])}</h1>
    <a class="btn st-hbtn" href="/#top" ${both("cta1", [S.en.cta, S.zh.cta])}>${esc(S.en.cta)}</a>
  </div>
  <div class="st-cv" style="--cbg:${cv.bg};--cline:${cv.line}">${LINES}<img src="${s.logo}" alt="${esc(name[0])}" data-ka="logo" style="--lh:${cv.lh}px;--lhm:${cv.lhm}px" decoding="async" fetchpriority="high"></div>
  <!--facts-->
</div></section>`;
  aria.logo = name;

  /* ---------------- under the cover, still on the tint: the facts and the three numbers in one row, each column on its
     own hairline (Anthropic's row of Industry, Company size, Product, Location and two figures) */
  const fact = (key, label, value) => `<div><dt ${both("f." + key, label)}>${esc(label[0])}</dt><dd ${both("v." + key, value)}>${esc(value[0])}</dd></div>`;
  aria.about = [UI.about[0](name[0]), UI.about[1](name[1])];
  const facts = `<div class="st-fact" role="group" aria-label="${esc(aria.about[0])}" data-ka="about">
    <dl class="st-dl">${fact("ind", UI.ind, s.ind)}${fact("mk", UI.mk, s.mk)}${fact("plan", UI.plan, [UI.planV[0](total, stages.length), UI.planV[1](total, stages.length)])}${fact("src", UI.src, [UI.srcV[0](nSrc), UI.srcV[1](nSrc)])}</dl>
    ${stats.map((x, k) => `<div class="st-num"><strong ${both("sv" + k, [x[0], x[1]])}>${esc(x[0])}</strong><span ${both("sc" + k, [x[2], x[3]])}>${esc(x[2])}</span></div>`).join("")}
  </div>`;

  /* ---------------- the story band, white: the lead in a reading column, then each part in two columns, its drawing and
     name on the left in large serif, what it says on the right (Anthropic's The challenge, The solution) */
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
      <div class="st-shd"><h4 id="sh${si + 1}" ${both(`s${si}`, m.n)}>${esc(m.n[0])}</h4><span class="st-rg" ${K(`r${si}`, UI.range[0](a, n), UI.range[1](a, n))}>${UI.range[0](a, n)}</span></div>
      <ol class="st-steps" start="${a}">${steps}</ol>
      <p class="st-src" ${K(`src${si}`, srcs(0), srcs(1))}>${srcs(0)}</p>
    </section>`;
  }).join("\n");
  if (n !== total) throw new Error(`stories: ${s.slug} counted ${n} steps, not ${total}`);
  const img = (f, key, cls = "") => `<img${cls ? ` class="${cls}"` : ""} src="${f.src}" width="${f.w}" height="${f.h}" alt="${esc(f.alt[0])}" data-ka="${key}" decoding="async" loading="lazy">`;
  const fig = s.fig ? `<figure class="st-fig">${img(s.fig, "fig")}</figure>` : "";
  if (s.fig) aria.fig = s.fig.alt;
  const pairFig = s.pair ? `<figure class="st-fig st-pair">${s.pair.map((f, k) => img(f, "pair" + k)).join("")}</figure>` : "";
  (s.pair || []).forEach((f, k) => { aria["pair" + k] = f.alt; });
  const names = [stages.map(m => m.n[0]), stages.map(m => m.n[1])];
  const join = (l, zh) => (zh ? l.join("、") : l.length < 3 ? l.join(" and ") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
  const part = (id, icon, label, body) => `<section class="st-part" aria-labelledby="${id}"><div class="st-pl"><span class="st-ic">${ICONS[icon]}</span><h2 class="st-h2" id="${id}" ${both(id + "t", label)}>${label[0]}</h2></div><div class="st-pr">${body}</div></section>`;
  const need = part("nH", "need", UI.need, `<h3 class="st-h3" ${K("nh3", esc(pair(c.t)[0]), clauses(pair(c.t)[1]))}>${esc(pair(c.t)[0])}</h3>
    <p class="st-p" ${K("np", esc(UI.needV[0](total, stages.length, join(names[0], false))), esc(UI.needV[1](total, stages.length, join(names[1], true))))}>${esc(UI.needV[0](total, stages.length, join(names[0], false)))}</p>`);
  const plan = part("pH", "plan", UI.planH, `<h3 class="st-h3" ${both("ph3", UI.every)}>${UI.every[0]}</h3>${legend}${stageHtml}`);
  // the line the plan turns on, set like Anthropic's large quote: centered, across the band, on white space alone
  const pull = firstEn ? `<figure class="st-pull"><blockquote ${K("fb", esc(firstEn), clauses(firstZh))}>${esc(firstEn)}</blockquote><figcaption ${both("fh", UI.first)}>${UI.first[0]}</figcaption></figure>` : "";
  const heroDone = hero.replace("<!--facts-->", facts);
  const story = `<div class="st-band"><div class="ctr">
  <div class="st-col"><p class="st-lead" ${both("dek", [dekEn, dekZh])}>${esc(dekEn)}</p>${s.note ? `<p class="st-note" ${both("note", s.note)}>${esc(s.note[0])}</p>` : ""}</div>
  ${fig}
  ${need}
  ${pull}
  ${pairFig}
  ${plan}
</div></div>`;

  /* ---------------- related stories as plates with the logo, back on the page's tint, and the closing call to action.
     Four of them, the next four in /customers' order: the row fills at every width (four across, two by two, one by
     one), and each story is shown on four others. Every other story was shown until a sixth story left five, one alone
     in the last row (Dec 9). */
  const shown = shownStories(I), at = shown.indexOf(s);
  const others = [...shown.slice(at + 1), ...shown.slice(0, Math.max(at, 0))].slice(0, RELATED);
  const rel = others.map(o => {
    const oc = cases[o.k], on = o.co || pair(oc.n), ot = pair(oc.t);
    return `<a class="st-card" href="${storyPath(o)}"><span class="st-tile" style="--cbg:${o.cover.bg};--cline:${o.cover.line}">${LINES}<img src="${o.logo}" alt="${esc(on[0])}" style="--th:${o.cover.th}px" decoding="async"></span><h3 ${both(`rt.${o.slug}`, ot)}>${esc(ot[0])}</h3></a>`;
  }).join("");
  const more = others.length ? `<section class="st-more" aria-labelledby="mH"><div class="ctr">
  <span class="st-ic st-mic">${ICONS.more}</span>
  <h2 class="st-mh" id="mH" ${both("mh", UI.more)}>${UI.more[0]}</h2>
  <div class="st-rel st-rel${others.length}">${rel}</div>
</div></section>` : "";
  const end = `<section class="st-endw"><div class="ctr"><div class="end">
  <h2 class="h2" ${both("eh", UI.endH)}>${UI.endH[0]}</h2>
  <p ${both("ep", UI.endP)}>${UI.endP[0]}</p>
  <div class="hcta"><a class="btn w" href="/#top" ${both("cta3", [S.en.cta, S.zh.cta])}>${esc(S.en.cta)}</a><a class="tl" href="/sample-plan"><span ${both("es", [S.en["end.s"], S.zh["end.s"]])}>${esc(S.en["end.s"])}</span><i aria-hidden="true">→</i></a></div>
</div></div></section>`;

  /* ---------------- the header and footer are /customers' own; the footer's words follow the language too */
  const cta = '<a href="/#top" data-t="cta">Get my plan</a>';
  if (!footer.includes(cta)) throw new Error("stories: site/customers.html's footer has no " + cta);
  const foot = footer.replace(cta, `<a href="/#top" ${both("fcta", [S.en.cta, S.zh.cta])}>${esc(S.en.cta)}</a>`);
  const fkeys = [...new Set([...foot.matchAll(/data-i18n(?:-ph|-aria)?="([^"]+)"/g)].map(m => m[1]))];
  const F = Object.fromEntries(fkeys.map(k => [k, [tr(k, 0), tr(k, 1)]]));
  const pageTitle = [UI.title[0](name[0]), UI.title[1](name[1])];
  const data = { t: pageTitle, en, zh, a: aria, f: F, nav: NAV };
  const json = JSON.stringify(data).replace(/</g, "\\u003c");

  const bodyHtml = `<body class="st">
${header}
<main class="sty">
${heroDone}
${story}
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
    all("footer [data-i18n-ph]").forEach(function(e){ var v = D.f[e.getAttribute("data-i18n-ph")]; if (v) e.placeholder = v[i]; });
    all("footer [data-i18n-aria]").forEach(function(e){ var v = D.f[e.getAttribute("data-i18n-aria")]; if (v) e.setAttribute("aria-label", v[i]); });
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

/** The story pages' own styles, after /customers' (whose header, footer, buttons and closing block they use). The
 *  template is Anthropic's newest (claude.com/customers/salesforce and /aig-case-study, read off the live pages Dec 7):
 *  the page's tint behind the breadcrumb bar, the centered eyebrow and headline and a 24px-round cover; a white band
 *  with a 720px reading column whose sections are titled in serif; the line the plan turns on set large between two
 *  hairlines; related stories as plates back on the tint. */
const STORY_CSS = `
/* ---------- customer story (Dec 9): Anthropic's story template, read off claude.com/customers/mvb-bank and
   /solve-intelligence. On the page's tint: the breadcrumb bar, a centered eyebrow, headline and one button, a 24px-round
   cover, and a row of facts and numbers, each column on its own hairline. On white: the lead in a reading column, then
   each part in two columns, a small drawing and its name in large serif on the left, the text on the right; the line
   the plan turns on set large and centered; related stories under their own drawing. No rules between parts: space
   does it. */
body.st{background:var(--bg)}
.sty{--hair:rgba(15,27,51,.1);--icf:#DCE3EC}
.st-crumbs{margin-top:6px;border-top:1px solid var(--hair);border-bottom:1px solid var(--hair)}
.st-bc{display:flex;align-items:center;gap:8px;height:48px;font-size:13px;line-height:20px;color:var(--muted)}
.st-bc a{color:var(--ink2);text-decoration:none}.st-bc a:hover{color:var(--ink)}
.st-hero{padding:clamp(56px,7vw,104px) 0 clamp(48px,6vw,72px)}
.st-hc{display:flex;flex-direction:column;align-items:center;text-align:center}
.st-eye{margin:0 0 24px;padding:7px 11px;border-radius:8px;background:#fff;box-shadow:inset 0 0 0 1px var(--hair);font-size:12.5px;line-height:14px;font-weight:500;color:var(--ink2)}
.st h1{max-width:980px;margin:0;font-family:var(--serif);font-weight:400;font-size:clamp(38px,5.2vw,68px);line-height:1.04;letter-spacing:-.024em;color:var(--ink);text-wrap:balance}
html[lang^="zh"] .st h1{font-family:var(--zhserif);font-weight:500;font-size:clamp(30px,4.2vw,52px);line-height:1.28;letter-spacing:0}
.st-hbtn{width:auto!important;margin-top:28px;height:44px;padding:0 22px}
.nb{white-space:nowrap}
.cl{display:inline-block}
@media (max-width:359px){.nb{white-space:normal}}
.st-cv,.st-tile{position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;background:var(--cbg);color:var(--cline)}
.st-cv{max-width:1088px;margin:clamp(48px,6vw,88px) auto 0;height:clamp(240px,36vw,500px);border-radius:24px}
.st-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.st-cv img{position:relative;display:block;height:var(--lh);width:auto;max-width:82%}

/* the facts and the three numbers: four equal columns, each on its own hairline */
.st-fact{display:grid;grid-template-columns:minmax(0,1.4fr) repeat(3,minmax(0,1fr));max-width:1088px;margin:clamp(40px,4vw,56px) auto 0}
.st-fact>*{min-width:0;padding:2px 28px 4px;border-left:1px solid var(--hair)}
.st-dl{margin:0;display:flex;flex-direction:column;gap:6px}
.st-dl div{display:grid;grid-template-columns:76px minmax(0,1fr);gap:12px;align-items:baseline}
.st-dl dt{font-size:13px;line-height:20px;color:var(--ink)}
.st-dl dd{margin:0;font-size:13px;line-height:20px;color:var(--ink2);text-wrap:pretty}
html[lang^="zh"] .st-dl div{grid-template-columns:44px minmax(0,1fr)}
.st-num{display:flex;flex-direction:column;gap:10px}
.st-num strong{font-family:var(--serif);font-weight:400;font-size:clamp(28px,2.6vw,34px);line-height:1.08;letter-spacing:-.018em;color:var(--ink)}
html[lang^="zh"] .st-num strong{font-family:var(--zhserif);font-weight:500;letter-spacing:0;font-size:clamp(24px,2.3vw,30px)}
.st-num span{font-size:13px;line-height:1.55;color:var(--ink2);text-wrap:pretty}

/* the story band */
.st-band{padding:clamp(72px,9vw,128px) 0 clamp(72px,9vw,120px);background:#fff;border-top:1px solid var(--hair)}
.st-col{max-width:660px;margin:0 auto}
.st-lead{margin:0;font-size:20px;line-height:1.6;color:var(--ink);text-wrap:pretty}
html[lang^="zh"] .st-lead{font-size:18px;line-height:1.85}
.st-note{margin:20px 0 0;font-size:14px;line-height:22px;color:var(--ink2)}
.st-fig{max-width:1088px;margin:clamp(64px,8vw,104px) auto 0}
.st-fig img{display:block;width:100%;height:auto;border-radius:20px;background:var(--bg)}
.st-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.st-pair img{aspect-ratio:4/3;object-fit:cover}

/* a part: its drawing and name on the left, the text on the right */
.st-part{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:0 clamp(32px,4vw,64px);max-width:1088px;margin:clamp(88px,10vw,136px) auto 0}
.st-pl{display:flex;flex-direction:column;align-items:flex-start;gap:18px}
.st-ic{display:block;width:56px;height:56px;color:var(--ink)}
.st-icon{display:block;width:56px;height:56px}
.st-h2{margin:0;font-family:var(--serif);font-weight:400;font-size:clamp(34px,3.6vw,48px);line-height:1.05;letter-spacing:-.022em;color:var(--ink)}
html[lang^="zh"] .st-h2{font-family:var(--zhserif);font-weight:500;letter-spacing:0;line-height:1.3;font-size:clamp(28px,3vw,38px)}
.st-pr{min-width:0;padding-top:74px}
.st-h3{margin:0;font-family:var(--serif);font-weight:400;font-size:clamp(26px,2.4vw,32px);line-height:1.2;letter-spacing:-.014em;color:var(--ink);text-wrap:balance}
html[lang^="zh"] .st-h3{font-family:var(--zhserif);font-weight:500;letter-spacing:0;line-height:1.45;font-size:clamp(22px,2vw,27px)}
.st-p{margin:20px 0 0;font-size:18px;line-height:1.65;color:var(--ink);text-wrap:pretty}
html[lang^="zh"] .st-p{font-size:17px;line-height:1.85}
@media (min-width:900px){.st-plan .st-pl{position:sticky;top:96px;align-self:start}}

/* the line the plan turns on */
.st-pull{max-width:900px;margin:clamp(96px,11vw,152px) auto 0;padding:0;text-align:center}
.st-pull blockquote{margin:0 auto;font-family:var(--serif);font-weight:400;font-size:clamp(30px,3.6vw,48px);line-height:1.16;letter-spacing:-.02em;color:var(--ink);text-wrap:balance}
html[lang^="zh"] .st-pull blockquote{font-family:var(--zhserif);font-weight:500;font-size:clamp(24px,2.8vw,34px);line-height:1.6;letter-spacing:0}
.st-pull figcaption{margin-top:24px;font-size:14px;line-height:20px;color:var(--ink2)}
.st-pull + .st-fig{margin-top:clamp(88px,10vw,136px)}

/* the plan's steps, in one ink: the kind is a word, not a colour */
.st-legend{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 24px;margin:24px 0 0;font-size:14px;line-height:22px;color:var(--ink2)}
.st-legend>span{display:flex;flex-direction:column}
@media (max-width:599px){.st-legend{grid-template-columns:minmax(0,1fr);gap:4px}.st-legend>span{flex-direction:row;align-items:baseline;gap:6px}}
.st-kd{font-size:13px;line-height:22px;font-weight:600;color:var(--ink)}
.st-kd.crit{padding:0 8px;border-radius:6px;background:var(--icf);font-weight:500}
.st-stage{margin-top:48px;scroll-margin-top:24px}
.st-shd{display:flex;align-items:baseline;justify-content:space-between;gap:16px}
.st-shd h4{margin:0;font-family:var(--serif);font-weight:400;font-size:24px;line-height:32px;letter-spacing:-.01em;color:var(--ink)}
html[lang^="zh"] .st-shd h4{font-family:var(--zhserif);font-weight:500;font-size:21px;letter-spacing:0}
.st-rg{font-size:13px;line-height:32px;color:var(--muted);white-space:nowrap}
.st-steps{list-style:none;margin:4px 0 0;padding:0}
.st-step{display:grid;grid-template-columns:32px minmax(0,1fr);gap:8px;margin-top:26px;scroll-margin-top:24px}
.st-n{font-family:var(--serif);font-size:19px;line-height:28px;color:var(--muted);font-variant-numeric:tabular-nums}
.st-sb h4{margin:0;font-size:18px;line-height:28px;font-weight:600;color:var(--ink)}
.st-kind{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;margin:2px 0 0}
.st-d{margin:6px 0 0;font-size:17px;line-height:1.65;color:var(--ink2);text-wrap:pretty}
html[lang^="zh"] .st-d{font-size:16px;line-height:1.85}
.st-src{margin:24px 0 0 40px;font-size:13px;line-height:1.7;color:var(--muted)}
.st-src a{color:var(--ink2);text-decoration:none;white-space:nowrap}.st-src a:hover{color:var(--ink);text-decoration:underline}

/* related stories */
.st-more{padding-top:clamp(96px,11vw,136px);text-align:center}
.st-mic{margin:0 auto 22px}
.st-mh{margin:0;text-align:center;font-family:var(--serif);font-weight:400;font-size:clamp(34px,4vw,52px);line-height:1.1;letter-spacing:-.022em;color:var(--ink)}
html[lang^="zh"] .st-mh{font-family:var(--zhserif);font-weight:500;letter-spacing:0;line-height:1.3}
.st-rel{display:grid;grid-template-columns:minmax(0,1fr);gap:40px 32px;margin-top:clamp(40px,5vw,72px);text-align:left}
@media (min-width:768px){.st-rel{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (min-width:1200px){.st-rel4{grid-template-columns:repeat(4,minmax(0,1fr))}.st-rel3{grid-template-columns:repeat(3,minmax(0,1fr))}}
.st-card{display:flex;flex-direction:column;color:var(--ink);text-decoration:none}
.st-tile{aspect-ratio:16/9;border-radius:12px}
.st-tile img{position:relative;display:block;height:var(--th);width:auto;max-width:78%;transition:transform .3s ease}
.st-card:hover .st-tile img{transform:scale(1.03)}
.st-card h3{margin:16px 0 0;font-family:var(--sans);font-weight:400;font-size:17px;line-height:1.6;color:var(--ink);text-wrap:pretty}
html[lang^="zh"] .st-card h3{font-size:16px;line-height:1.75}
.st-card:hover h3{color:var(--ink2)}
.st-endw{padding:clamp(96px,11vw,136px) 0 clamp(56px,7vw,96px)}

@media (max-width:1023px){
  .st-fact{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:32px}
}
@media (max-width:767px){
  .st-hero{padding:44px 0 40px}
  .st-eye{margin-bottom:20px}
  .st-hbtn{margin-top:24px}
  .st-cv{border-radius:20px}
  .st-cv img{height:var(--lhm)}
  .st-fact{grid-template-columns:minmax(0,1fr);row-gap:28px}
  .st-fact>*{padding:0 0 0 20px}
  .st-lead{font-size:18px}
  .st-part{grid-template-columns:minmax(0,1fr);gap:0}
  .st-pl{gap:14px}
  .st-pr{padding-top:24px}
  .st-pair{grid-template-columns:minmax(0,1fr);gap:12px}
  .st-step{grid-template-columns:26px minmax(0,1fr);gap:6px}
  .st-src{margin-left:32px}
}
@media (prefers-reduced-motion:reduce){.st-tile img{transition:none}}
`;
