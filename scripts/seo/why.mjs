/* /why (Dec 24): Placetta's case in one minute, for whoever is deciding whether to back it or bet a store on it. It shows
   before it tells: the first screen is the wall of forms (site/wall.js, the landing page's own), and everything under it
   can be checked. Rules of this page:
   - every number is counted from the library (site/guides/plan/wall.json), read from src/pricing.ts, or linked to its source;
   - no person is named and no backer implied, nothing is offered for sale to investors, and no private number is printed;
   - what isn't proven yet is said on the page (the share approved the first time, /stats).
   One page a language, built by build.mjs. Words are plain strings; {n} and the rest are filled in below. */
import { readFileSync } from "node:fs";
import { wallAttrs, wallBody, wallCount } from "./wall.mjs";
import { paperFigure } from "./paper.mjs";
import { landingData } from "./extract.mjs";

const PRICES = readFileSync("src/pricing.ts", "utf8"), pick = re => { const m = PRICES.match(re); if (!m) throw new Error("why: src/pricing.ts no longer has " + re); return +m[1]; };
/** A typical restaurant opening, priced as src/pricing.ts prices it (TYPICAL_OPENING, SIMPLE, EXPEDITER_RESTAURANT_USD). */
export const WHY = (() => {
  const each = pick(/licenseOnApprovalUsd: (\d+)/), complex = pick(/complexOnApprovalUsd: (\d+)/), plan = pick(/planStoreMonthUsd: (\d+)/);
  const a = pick(/TYPICAL_OPENING = \{[\s\S]*?licenses: (\d+)/), b = pick(/TYPICAL_OPENING = \{[\s\S]*?complex: (\d+)/);
  return { licenses: a + b, total: a * each + b * complex, plan, low: pick(/EXPEDITER_RESTAURANT_USD = \{ low: (\d+)/), high: pick(/EXPEDITER_RESTAURANT_USD = \{ low: \d+, high: (\d+)/) };
})();
export const WHY_PATHS = { en: "/why", zh: "/zh/why", hant: "/zh-hant/why" };
export const WHY_META = {
  title: { en: "Why Placetta: every business needs a government's yes", zh: "为什么是快哉：每一门生意，都要政府点头" },
  desc: { en: "Placetta's case in one minute: government forms you can check one by one, a fee charged when the agency says yes, and the number it should be judged on.",
    zh: "一分钟看懂快哉：逐张可核对的官方表格，机构批准才收费，以及衡量成败的那个数字。" },
};
// counties, municipalities and townships: "38,736 were general-purpose governments" (2022 Census of Governments, read 2026-12-24)
const GOV = { n: "38,736", url: "https://www.census.gov/library/publications/2026/econ/govtorg2225.html" };
// the twelve months of 2025, not seasonally adjusted, add up to 5,671,836 (Business Formation Statistics, read 2026-12-24)
const BFS = { url: "https://www.census.gov/econ/bfs/" };
const EXPEDITER = "https://permitplace.com/permit-expediter-cost-guide/";
// every PDF Odelia fills, and every answer read back off its pages, in one run of `npm run test:forms` (it runs in CI before
// every release; the count is that run's own last line, written here by it: scripts/forms-roundtrip.mts --count)
const FILLED = JSON.parse(readFileSync("scripts/seo/forms-count.json", "utf8"));
const out = (href, t) => `<a href="${href}" target="_blank" rel="noopener">${t}</a>`;

const T = {
  en: {
    h1: "Every business needs a government's yes.",
    lead: "Placetta is the agent that gets it. These are {n} government forms, one sheet each. Every one carries the agency's own sentence, read again on {d}.",
    ask: "Check any one.",
    vsH: "Expediters sell hours.<br>Software sells lists.<br><em>We sell the yes.</em>",
    vs: [`An expediter charges $${WHY.low.toLocaleString("en-US")} to $${WHY.high.toLocaleString("en-US")} for one restaurant's permits, before the city's own fees (${out(EXPEDITER, "PermitPlace")}).`,
      `With Placetta, an opening like it is ${WHY.licenses} licenses and $${WHY.total.toLocaleString("en-US")}. Each is charged when the agency approves it. Turned down because of our mistake, it's free.`,
      `After that, $${WHY.plan} a store a month keeps every license current.`],
    doneH: "The form.<br><em>Finished.</em>",
    done: ["Los Angeles County's own application, filled in by the same code that fills a customer's.",
      "Odelia holds {f} official PDFs like it. Before any change ships, each one is filled in twice with test answers, and all {a} answers are read back off the pages."],
    partsH: "One permit, taken apart.", partsP: "Four parts. Only the last belongs to the government.",
    parts: [["Find it", "Which forms, from which agencies, in what order. Odelia reads it from the library, with the agency's sentence beside each."],
      ["Fill it", "The agency's own form, line by line, from what the store has already told her once."],
      ["File it", "On the agency's site, after the owner has seen every line and said yes. Without that yes, nothing goes in."],
      ["Wait", "The agency decides. She watches for its answer, and for every renewal that comes after."]],
    loopH: "Each yes makes the next one easier.",
    loop: [["Read every night", "Each sentence is read again at its source. One that can't be confirmed for 90 days leaves the library."],
      ["Learned once", "The first filing through a portal records the steps. The next store's filing replays them."],
      ["Proven, then shared", "What an agency approves or sends back becomes a lesson. A second business, or the agency's own page, has to confirm it before anyone relies on it."],
      ["Kept for life", "A store opens once. Its licenses come up for renewal for as long as it trades."]],
    smallH: "Small first.<br><em>Then everything around&nbsp;it.</em>",
    small: [["Every yes a government gives", "Visas, food facilities, imports, renewals. The wall above already reaches {c} countries."],
      ["Every store opening in America", `${out(GOV.url, `${GOV.n} counties, cities and towns`)} write rules of their own. Americans filed ${out(BFS.url, "5.6 million applications")} to start a business in 2025.`],
      ["Chinese food brands opening in America", "We start here: one kind of store, two languages, one county after another."]],
    oneH: "One number decides this.",
    one: "The share of filings an agency approves the first time. It isn't here yet. We publish it once 20 real filings stand behind it, whatever it says.",
    oneA: "Where it will appear",
    endH: "Ask us the hard question.", endA: "Write to the founder", endB: "See what a store needs",
  },
  zh: {
    h1: "每一门生意，<wbr>都要政府点头。",
    lead: "快哉，替您拿到这一声“可以”。这里有 {n} 张官方表格，一张一页，张张附有机构官网的原文，{d}重读过。",
    ask: "随便挑一张来核对。",
    vsH: "代办卖工时，<br>软件卖清单，<br><em>我们卖的是“批准”。</em>",
    vs: [`找代办办齐一家餐厅的许可，要 ${WHY.low.toLocaleString("en-US")} 到 ${WHY.high.toLocaleString("en-US")} 美元，还不含市政府规费（${out(EXPEDITER, "PermitPlace")}）。`,
      `用快哉，类似的一次开店共 ${WHY.licenses} 项执照，${WHY.total.toLocaleString("en-US")} 美元，每一项都在机构批准时收取。因我们的失误被退回，分文不收。`,
      `此后每店每月 ${WHY.plan} 美元，让每一张执照持续有效。`],
    doneH: "这张表格，<br><em>已经填好。</em>",
    done: ["洛杉矶县自己的申请表。填写它的，和为客户填表的是同一套代码。",
      "这样的官方 PDF，Odelia 手上有 {f} 份。每次改动上线之前，每份都用两套测试答案填写一遍，再把 {a} 处答案从页面上逐一读回核对。"],
    partsH: "把一张许可<wbr>拆开来看。", partsP: "一共四步，只有最后一步属于政府。",
    parts: [["找", "要哪些表格，找哪些机构，先后怎么排。Odelia 从表格库里读出来，每一项旁边都有机构的原文。"],
      ["填", "机构自己的表格，逐行填好。店里的资料，只需告诉她一次。"],
      ["交", "店主看过每一行、点了头，才在机构网站提交。没有这一声“可以”，什么都不会交出去。"],
      ["等", "由机构决定。她盯着答复，也盯着之后的每一次续期。"]],
    loopH: "每一次批准，<wbr>都让下一次更容易。",
    loop: [["每晚重读", "每句原文都回到官网重读。90 天内无法确认的，就离开表格库。"],
      ["学一次就会", "第一份申请走通一个网站，步骤就记录下来，下一家店照着走。"],
      ["证实了才共享", "机构批准或退回的原因，会成为一条经验。要有第二家企业或机构官网证实，才会被采用。"],
      ["一直守着", "店只开一次。只要还在营业，执照就要一次次续期。"]],
    smallH: "先做小，<br><em>再做周围的一切。</em>",
    small: [["政府给出的<wbr>每一个“可以”", "签证、食品设施、进口、续期。上面这面墙，已覆盖 {c} 个国家和地区。"],
      ["在美国开的<wbr>每一家店", `${out(GOV.url, `${GOV.n} 个县、市、镇`)}各有各的规定。2025 年，美国人递交了 ${out(BFS.url, "560 多万份创业申请")}。`],
      ["来美国开店的<wbr>中国餐饮品牌", "我们从这里开始：一类门店，两种语言，一个县接一个县。"]],
    oneH: "成败，<wbr>只看一个数字。",
    one: "机构第一次就批准的比例。这里暂时还没有。满 20 份真实申请，我们就公布，无论结果如何。",
    oneA: "它会出现在这里",
    endH: "尽管问<wbr>最难的问题。", endA: "写信给创始人", endB: "看看开一家店要办什么",
  },
};
// the landing page's own words for the sheet (site/landing.js)
const PAPER_WORDS = Object.fromEntries(["en", "zh"].map(l => [l, landingData(readFileSync("site/landing.js", "utf8")).T[l]]));
const num = n => n.toLocaleString("en-US");
const day = (d, l) => { const x = new Date(d + "T12:00:00Z"); return l === "zh" ? `${x.getUTCMonth() + 1} 月 ${x.getUTCDate()} 日` : x.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" }); };
const put = (s, o) => Object.keys(o).reduce((x, k) => x.split("{" + k + "}").join(o[k]), s);

export function whyBody(l) {
  const t = T[l], c = wallCount(), o = { n: num(c.n), d: day(c.read, l), c: c.countries };
  return `<section class="wl wy-hero" id="wall" ${wallAttrs(l)} aria-labelledby="whyH"><div class="gv-w">
${wallBody(l, { top: `<div class="wl-top wy-top"><h1 id="whyH">${t.h1}</h1><p class="wl-sub">${put(t.lead, o)} <b>${t.ask}</b></p></div>`, h: "h2" })}
</div></section>
<section class="wy-sec"><div class="gv-w wy-two"><h2>${t.vsH}</h2><div class="wy-say">${t.vs.map(p => `<p>${p}</p>`).join("")}</div></div></section>
<section class="wy-sec"><div class="gv-w wy-two wy-done"><div class="wy-say"><h2>${t.doneH}</h2>${t.done.map(p => `<p>${put(p, { f: num(FILLED.forms), a: num(FILLED.answers) })}</p>`).join("")}</div>${paperFigure(l === "zh" ? 1 : 0, k => PAPER_WORDS[l][k], { attrs: 'id="whyPap"' })}</div></section>
<section class="wy-sec"><div class="gv-w"><div class="wy-head"><h2>${t.partsH}</h2><p>${t.partsP}</p></div>
<ol class="wy-cut">${t.parts.map(([h, p], i) => `<li${i === 3 ? ' class="gov"' : ""}><h3>${h}</h3><p>${p}</p></li>`).join("")}</ol></div></section>
<section class="wy-sec"><div class="gv-w"><h2>${t.loopH}</h2>
<div class="wy-4">${t.loop.map(([h, p], i) => `<div><i class="wy-i" data-c="${i}" aria-hidden="true"></i><h3>${h}</h3><p>${p}</p></div>`).join("")}</div></div></section>
<section class="wy-sec"><div class="gv-w"><h2>${t.smallH}</h2>
<div class="wy-n" data-c="4"><h3>${t.small[0][0]}</h3><p>${put(t.small[0][1], o)}</p><div class="wy-n" data-c="1"><h3>${t.small[1][0]}</h3><p>${t.small[1][1]}</p><div class="wy-n" data-c="0"><h3>${t.small[2][0]}</h3><p>${t.small[2][1]}</p></div></div></div></div></section>
<section class="wy-sec"><div class="gv-w wy-two"><h2>${t.oneH}</h2><div class="wy-say"><p>${t.one}</p><p><a href="/stats">${t.oneA}</a></p></div></div></section>
<section class="wy-sec wy-end"><div class="gv-w"><h2>${t.endH}</h2><p class="wy-go"><a class="gv-btn" href="mailto:support@placetta.com?subject=For%20the%20founder">${t.endA}</a><a class="gv-btn gv-ghost" href="/start">${t.endB}</a></p></div></section>`;
}

/** Odelia's face, from the landing page: the wall draws her riding the sheet in focus. */
export const odSymbol = html => { const m = html.match(/<symbol id="od-av"[\s\S]*?<\/symbol>/); if (!m) throw new Error("why: the landing page no longer holds #od-av"); return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${m[0]}</svg>`; };

/** /why.css: this page's own rules, then the wall's, copied from landing.css between its marks so there is one of them. */
export function whyCss(landing) {
  const a = landing.indexOf("/* wall:css"), b = landing.indexOf("/* /wall:css */"); if (a < 0 || b < a) throw new Error("why: landing.css lost its wall:css marks");
  const c = landing.indexOf("/* paper:css"), d = landing.indexOf("/* /paper:css */"); if (c < 0 || d < c) throw new Error("why: landing.css lost its paper:css marks");
  return CSS + landing.slice(c, d) + "/* /paper:css */\n" + landing.slice(a, b) + "/* /wall:css */\n" + AFTER;
}
const FOLD = (n) => `clip-path:polygon(0 0,calc(100% - ${n}px) 0,100% ${n}px,100% 100%,0 100%)`;
const CSS = `/* /why, built by scripts/seo/why.mjs: don't edit here. On the government page's type and buttons (government.css). One
   motif, the wall's own paper sheet: whole on the wall, cut in four, and one laid on another. */
.gvm{overflow-x:clip}
@media (min-width:1024px){.gv .wy-hero .gv-w,.gv .wy-sec .gv-w{max-width:1264px}}
.wy-sec{padding-block:56px}
.wy-sec h2{text-wrap:balance}
.gv .wy-sec h2{font-size:clamp(36px,4.4vw,60px);line-height:1.06}
.wy-sec h2 em,.wl h1 em{font-style:italic}
.wy-two{display:grid;gap:28px;grid-template-columns:minmax(0,1fr)}
.wy-say{display:grid;gap:18px;font-size:18px;line-height:28px;color:var(--fg2);max-width:34em}
.wy-say a,.wy-n a{color:var(--fg);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.wy-done{align-items:center}
.wy-done h2{margin-bottom:10px}
.wy-done .pap{width:100%;max-width:520px;color:var(--fg2)}
.wy-done .pap b{color:var(--fg)}
.wy-done .pap-w{box-shadow:0 1px 2px rgba(15,14,13,.08),0 34px 70px -30px rgba(15,14,13,.4)}
.wy-done .pap.wait .pap-i>*{animation-play-state:paused}
@media (min-width:900px){.wy-done .pap{justify-self:end}}
.wy-head{display:grid;gap:14px}
.wy-head p{font-size:18px;line-height:28px;color:var(--fg2)}
.gv .wy-cut{display:grid;gap:6px;grid-template-columns:minmax(0,1fr);margin-top:36px}
.gv .wy-cut li{display:flex;flex-direction:column;gap:14px;padding:26px 24px;background:#fff;color:var(--fg)}
.gv .wy-cut li:first-child{border-radius:22px 22px 0 0}
.gv .wy-cut li.gov{border-radius:0 0 22px 22px;background:#C4DCD0}
.gv .wy-cut h3{font-family:var(--serif);font-weight:400;font-size:32px;line-height:36px;letter-spacing:-.015em}
.wy-cut p{font-size:16px;line-height:24px;color:rgba(15,14,13,.74)}
.wy-4{display:grid;gap:34px;grid-template-columns:minmax(0,1fr);margin-top:36px}
.wy-i{--c:#F6E09A;--f:#E2C35A;position:relative;display:block;width:30px;height:38px;border-radius:4px 0 4px 4px;background:var(--c);${FOLD(10)}}
.wy-i::before{content:"";position:absolute;top:0;right:0;width:10px;height:10px;border-radius:0 0 0 3px;background:var(--f)}
.wy-i[data-c="1"]{--c:#BFDDF0;--f:#8FC0DF}.wy-i[data-c="2"]{--c:#C4DCD0;--f:#93BDA9}.wy-i[data-c="3"]{--c:#F6CDB8;--f:#E8A688}
.gv .wy-4 h3{margin-top:18px;font-size:20px;line-height:27px}
.wy-4 p{margin-top:8px;font-size:16px;line-height:25px;color:var(--fg2)}
.wy-n{--c:#D6CEEE;--f:#B2A4DC;position:relative;padding:26px 22px 0;border-radius:22px 0 0 0;background:var(--c);color:#0F0E0D;${FOLD(40)}}
.wy-n::before{content:"";position:absolute;top:0;right:0;width:40px;height:40px;border-radius:0 0 0 10px;background:var(--f)}
.wy-n[data-c="1"]{--c:#BFDDF0;--f:#8FC0DF}.wy-n[data-c="0"]{--c:#F6E09A;--f:#E2C35A}
.wy-sec>.gv-w>.wy-n{margin-top:36px;border-radius:22px 0 22px 22px}
.wy-n .wy-n{margin:26px -22px 0 14px}
.wy-n[data-c="0"]{padding-bottom:30px}
.gv .wy-n h3{padding-right:34px;font-family:var(--serif);font-weight:400;font-size:27px;line-height:32px;letter-spacing:-.015em;text-wrap:balance}
.gv .wy-n p{margin-top:8px;font-size:16px;line-height:24px;color:rgba(15,14,13,.76);max-width:38em}
.wy-end{padding-bottom:104px}
.wy-go{display:flex;flex-wrap:wrap;gap:12px;margin-top:28px!important}
.gv .wy-go .gv-btn{height:48px;padding:0 24px}
html[lang^="zh"] .gv{--serif:"Noto Serif SC","Noto Serif SC Songti","Songti SC",STSong,serif}
html[lang^="zh"] .gv :is(.wy-top h1,.wy-sec h2,.wy-cut h3,.wy-n h3){font-family:var(--serif);font-weight:500;letter-spacing:0;word-break:keep-all}
html[lang^="zh"] .gv .wy-sec h2{font-size:clamp(27px,8.4vw,32px);line-height:1.3}
@media (min-width:640px){html[lang^="zh"] .gv .wy-sec h2{font-size:clamp(32px,3.7vw,50px)}}
html[lang^="zh"] :is(.wy-sec h2,.wl h1) em{font-style:normal}
html[lang^="zh"] .gv .wy-cut li{padding:26px 24px}
@media (min-width:640px){.wy-n{padding:30px 32px 0}.wy-n .wy-n{margin:28px -32px 0 40px}}
@media (min-width:768px){.gv .wy-cut{grid-template-columns:repeat(2,minmax(0,1fr))}.gv .wy-cut li{min-height:220px}.gv .wy-cut li:first-child{border-radius:22px 0 0 0}.gv .wy-cut li:nth-child(3){border-radius:0 0 0 22px}.gv .wy-cut li.gov{border-radius:0 0 22px 0}
 .wy-4{grid-template-columns:repeat(2,minmax(0,1fr));gap:44px 48px}}
@media (min-width:1024px){.wy-sec{padding-block:84px}.wy-two{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:80px;align-items:center}
 .gv .wy-cut{grid-template-columns:repeat(4,minmax(0,1fr));margin-top:48px}.gv .wy-cut li,html[lang^="zh"] .gv .wy-cut li{min-height:330px;padding:32px 28px 30px}.gv .wy-cut li:first-child{border-radius:22px 0 0 22px}.gv .wy-cut li:nth-child(3){border-radius:0}
 .gv .wy-cut li.gov{position:relative;border-radius:0 0 22px 0;${FOLD(52)}}.gv .wy-cut li.gov::before{content:"";position:absolute;top:0;right:0;width:52px;height:52px;border-radius:0 0 0 12px;background:#93BDA9}
 .gv .wy-cut p{margin-top:auto}.gv .wy-cut h3{font-size:38px;line-height:42px}
 .wy-4{grid-template-columns:repeat(4,minmax(0,1fr));gap:48px;margin-top:48px}
 .wy-sec>.gv-w>.wy-n{margin-top:48px}.wy-n{padding:36px 44px 0;${FOLD(52)}}.wy-n::before{width:52px;height:52px}.wy-n .wy-n{margin:34px -44px 0 150px}.wy-n[data-c="0"]{padding-bottom:44px}
 .gv .wy-n h3{font-size:34px;line-height:40px}.gv .wy-n p{font-size:17px;line-height:26px}}
`;
const AFTER = `.gv .wy-hero{padding-block:20px 56px}
.gv .wy-top h1{font-size:clamp(40px,4.7vw,64px);line-height:1.04}
.wy-top .wl-sub b{font-weight:600;color:#0F0E0D;white-space:nowrap}
html[lang^="zh"] .gv .wy-top h1{font-size:clamp(34px,4vw,54px);line-height:1.24}
@media (min-width:1024px){.gv .wy-hero{padding-block:36px 72px}.wy-top{margin-bottom:36px}}
`;
