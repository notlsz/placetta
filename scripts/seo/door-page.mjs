/* /door: the sign by the register, and the phone it opens (src/door). The page does what it says before it says it: the
   phone on it works, and the sign beside the form is the sign. One page a language, built by build.mjs as /why is.
   Rules of this page:
   - every step under "What to do" is src/door/data.ts's own, read when the page is built, so the page, the sign and the
     phone never disagree;
   - every rule names the agency's page it stands on (SOURCES), with the day it was read;
   - nothing is claimed that the sign doesn't do, and what anyone who scans it can see is said in plain words. */
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const code = buildSync({ stdin: { contents: 'export * from "./src/door/data.ts";', resolveDir: ROOT, loader: "ts" }, bundle: true, write: false, format: "esm", platform: "neutral", logLevel: "error" }).outputFiles[0].text;
const D = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
const { KINDS, PAPERS, SOURCES, MAKER } = D;

export const DOOR_PATHS = { en: "/door", zh: "/zh/door", hant: "/zh-hant/door" };
export const DOOR_META = {
  title: { en: "Inspector here? What your staff should do, step by step", zh: "检查员来了怎么办？员工照着做的分步指引｜快哉" },
  // what a friend sees over the link
  said: { en: "The inspector is here. You're not.", zh: "检查员来了，您却不在店里。" },
  desc: { en: "A sign for the register. Whoever is on shift scans it, and their phone says what to do, speaks English for them and calls you. Make yours in a minute.",
    zh: "贴在收银台旁的一张标牌。当班员工扫一扫，手机就一步步告诉他怎么做，替他说英文，再打给您。一分钟就能做好。" },
};
const READ = { en: "December&nbsp;25, 2026", zh: "2026 年 12 月 25 日" };

const T = {
  en: {
    h1: "The inspector is here.<br>You're not.",
    lead: "Put this sign by the register. Whoever's on shift scans it. Their phone tells them what to do, says it in English for them, and calls you.",
    make: "Make my sign", tap: "Tap it. The phone works.",
    makeH: "Make your sign.", makeP: "What you type goes into the code on the sign. It isn't sent to us.",
    whoH: "Three people, one sign.",
    who: [["On shift", "You know what to say, even in your second week, even if English is your second language. And you never have to guess: “I'm not sure. My manager can answer that.”"],
      ["Your shop", "They call you first, your number already on the screen. The steps remind them never to offer money, never to guess, and to get every result in writing."],
      ["Ten shops", "Every store, every shift, the same steps. Print one for each address: each sign knows its own papers and who to call."]],
    doH: "What to do, whoever walks in.", doP: "The same steps the sign opens, in writing. Read them with your team once.",
    says: "Say", papers: "They may ask to see",
    srcH: "Where the steps come from.", srcP: `The agencies' own pages, read on ${READ.en}.`,
    faqH: "Before you tape it up.",
    faq: [["What does it cost?", "Nothing. Any shop can print one, with no account and no card."],
      ["Do my staff need an app?", "No. The phone's own camera opens it, in English, Spanish, or Simplified or Traditional Chinese. What it says to the inspector is always in English."],
      ["What can someone see if they scan it?", "What you put on it: the shop's name and address, who to call and where the papers are. Use a number you'd be happy to give at the counter."],
      ["Where does it keep our information?", "In the code printed on the sign. The phone that scans it reads it there. We don't get a copy."],
      ["Does it work without a signal?", "After the first scan, yes: that phone keeps the page. Calls still need a signal."],
      ["Is this legal advice?", "No. It's general help from the agencies' own pages, each one linked above. For your own case, ask a lawyer."]],
    endH: "Better yet, have every paper ready.", endP: "Odelia gets each license and permit your store needs, and keeps them current.", endA: "See what your store needs",
    phone: "A working phone: what your staff see when they scan the sign", sign: "The sign: a drawing of a shopfront with the code in its door", nojs: "Turn on JavaScript to make a sign. The steps below work without it.",
  },
  zh: {
    h1: "检查员来了，<wbr>您却不在店里。",
    lead: "把这张标牌贴在收银台旁。谁当班，谁扫一扫：手机会一步步告诉他怎么做，替他说英文，再打给您。",
    make: "制作我的标牌", tap: "点点看，这部手机能用。",
    makeH: "制作您的标牌。", makeP: "您填写的内容都写进标牌上的二维码里，不会发送给我们。",
    whoH: "一张标牌，<wbr>三个人安心。",
    who: [["当班的人", "哪怕才上班两周，哪怕英文不好，也知道该说什么。不会的不用猜，手机替您说：“我不确定，我的经理可以回答。”"],
      ["开店的人", "员工第一个打给您，号码就在屏幕上。步骤还会提醒：不要给钱，不要乱猜，结果一定要拿到书面的。"],
      ["管十家店的人", "每家店、每个班次，都是同样的步骤。每个地址打印一张，每张都记得自己店里的文件和该打给谁。"]],
    doH: "不管谁来，<wbr>都知道怎么做。", doP: "这就是标牌打开后的步骤，写成了文字。和员工一起读一遍。",
    says: "这样说", papers: "对方可能会要看",
    srcH: "这些步骤的依据。", srcP: `均出自各机构的官方页面，${READ.zh}读取。`,
    faqH: "贴上之前。",
    faq: [["要花多少钱？", "不花钱。任何一家店都可以打印，不用注册，也不用绑卡。"],
      ["员工要装应用吗？", "不用。手机自带的相机就能打开，支持英文、西班牙文、简体中文和繁体中文。对检查员说的话，始终是英文。"],
      ["别人扫了能看到什么？", "看到的就是您填写的：店名、地址、该打给谁、文件放在哪里。请填一个您愿意在柜台上告诉别人的号码。"],
      ["我们的信息存在哪里？", "就在标牌上印的二维码里，由扫码的手机读取。我们不会拿到副本。"],
      ["没有信号也能用吗？", "扫过一次之后就可以，那部手机会保存这个页面。打电话仍然需要信号。"],
      ["这算法律意见吗？", "不算。这是依据各机构官方页面整理的一般性帮助，每个页面上面都有链接。具体情况请咨询律师。"]],
    endH: "更好的办法：<wbr>每份文件都早已备齐。", endP: "Odelia 为您的店办好每一张执照和许可，并让它们一直有效。", endA: "看看我的店需要什么",
    phone: "一部可以操作的手机：员工扫码后看到的画面", sign: "标牌：一间小店的门面，二维码就在门上", nojs: "请启用 JavaScript 来制作标牌。下面的步骤无需 JavaScript 也能阅读。",
  },
};
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const boss = { en: "your manager", zh: "经理" }, cap = s => s.charAt(0).toUpperCase() + s.slice(1), put = (x, l) => esc(cap(x[l].replace(/\{boss\}/g, boss[l])));
export const doorFaq = l => T[l].faq;
const DOWN = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const steps = (k, l) => `<ol>${k.steps.map(s => `<li><h4>${put(s.do, l)}</h4>${s.how ? `<p>${put(s.how, l)}</p>` : ""}${s.with === "911" && l === "en" ? `<p>Say what happened and give the address first.</p>` : s.with === "911" ? `<p>先说发生了什么，再报地址。</p>` : ""}${s.say ? `<p class="dq"><span>${T[l].says}</span> <q lang="en">${esc(s.say.en)}</q></p>` : ""}${s.src?.length ? `<p class="ds">${s.src.map(id => `<a href="${esc(SOURCES[id].url)}" target="_blank" rel="noopener" lang="en">${esc(SOURCES[id].name.split(",")[0])}</a>`).join("")}</p>` : ""}${s.only ? `<p class="do">${l === "zh" ? "仅适用于加州" : "California only"}</p>` : ""}</li>`).join("")}</ol>`;

/** l: "en" or "zh"; lang: the page's own ("hant" too), for the phone and the maker, which speak Traditional by themselves. */
export function doorBody(l, lang) {
  const t = T[l];
  return `<section class="gv-hero dg-hero"><div class="gv-w dg-in">
<div class="dg-say"><h1>${t.h1}</h1><p class="gv-lead">${t.lead}</p><p class="dg-go"><a class="gv-btn" href="#make" data-track="door_hero">${t.make}</a><span class="dg-tap">${t.tap}</span></p></div>
<div class="dg-stage"><picture><source media="(min-width:640px)" srcset="/img/door/sign${lang === "hant" ? "-hant" : ""}.webp"><img class="dg-sign" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="${t.sign}" width="816" height="1056" decoding="async" fetchpriority="high"></picture><div class="dg-phone" role="group" aria-label="${t.phone}"><div class="dg-screen" data-door="${lang}" data-private></div></div></div>
</div></section>
<section class="gv-sec dg-make" id="make"><div class="gv-w"><div class="dg-head"><h2>${t.makeH}</h2><p>${t.makeP}</p></div>
<div data-maker="${lang}" data-private data-clarity-mask="true"><noscript><p>${t.nojs}</p></noscript></div></div></section>
<section class="gv-sec dg-who"><div class="gv-w"><h2>${t.whoH}</h2><div class="dg-3">${t.who.map(([h, p]) => `<div><h3>${h}</h3><p>${p}</p></div>`).join("")}</div></div></section>
<section class="gv-sec dg-do" id="steps"><div class="gv-w dg-two"><div class="dg-head"><h2>${t.doH}</h2><p>${t.doP}</p></div>
<div class="dg-kinds">${KINDS.map(k => `<details id="${k.id}"><summary><span aria-hidden="true">${k.icon}</span><h3>${put(k.name, l)}</h3>${DOWN}</summary>${steps(k, l)}${k.papers.length ? `<p class="dp"><b>${t.papers}</b> ${k.papers.map(p => put(PAPERS[p].name, l)).join(l === "zh" ? "、" : ", ")}${l === "zh" ? "。" : "."}</p>` : ""}</details>`).join("")}</div></div></section>
<section class="gv-sec dg-src"><div class="gv-w dg-two"><div class="dg-head"><h2>${t.srcH}</h2><p>${t.srcP}</p></div><ul>${Object.values(SOURCES).map(s => `<li lang="en"><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a></li>`).join("")}</ul></div></section>
<section class="gv-sec dg-faq"><div class="gv-w dg-two"><div class="dg-head"><h2>${t.faqH}</h2></div><dl>${t.faq.map(([q, a]) => `<div><dt>${q}</dt><dd>${a}</dd></div>`).join("")}</dl></div></section>
<section class="gv-sec dg-end"><div class="gv-w"><h2>${t.endH}</h2><p>${t.endP}</p><p class="dg-go"><a class="gv-btn" href="/start" data-track="door_end">${t.endA}</a></p></div></section>`;
}

export const DOOR_CSS = `/* /door, built by scripts/seo/door-page.mjs: don't edit here. The page's own layout, on the government page's type and
   buttons (government.css); the phone's and the maker's styles are src/door's own, copied in after it by the build. */
.gvm{overflow-x:clip}
.dg-hero{padding-block:24px 40px}
.gv .dg-hero .gv-lead{max-width:29em;text-wrap:pretty}
.dg-in{display:grid;gap:36px;grid-template-columns:minmax(0,1fr)}
/* the first sentence on one line, the second under it: at every width */
.gv .dg-hero h1{margin-top:12px;font-size:clamp(32px,10.1vw,58px);line-height:1.08}
html[lang^="zh"] .gv .dg-hero h1{font-size:clamp(34px,9.6vw,60px);line-height:1.22;word-break:keep-all}
.dg-go{display:flex;flex-wrap:wrap;align-items:center;gap:14px 20px;margin-top:32px!important}
.gv .dg-go .gv-btn{height:52px;padding:0 26px;font-size:17px;font-weight:600}
.dg-tap{font-size:16px;line-height:24px;color:var(--fg2)}
.dg-stage{position:relative;display:grid;justify-items:center}
.dg-sign{display:none}
.dg-phone{position:relative;width:min(100%,356px);height:min(720px,calc(100svh - 96px));min-height:560px;padding:9px;border-radius:50px;background:#14171B;box-shadow:0 40px 70px -40px rgba(20,23,27,.55)}
.dg-screen{height:100%;border-radius:41px;overflow:hidden;background:#FAF9F5}
@media (min-width:640px) and (max-width:1023px){.dg-stage{min-height:740px}.dg-sign{display:block;position:absolute;left:11px;top:30px;width:min(46%,340px);height:auto;transform:rotate(-3deg);background:#fff;box-shadow:0 0 0 1px rgba(20,23,27,.08),0 40px 60px -40px rgba(20,23,27,.45)}.dg-phone{justify-self:end}}
@media (min-width:1024px){
  .dg-hero{padding-block:20px 56px}
  .dg-in{grid-template-columns:minmax(0,1fr) 604px;gap:24px;align-items:center}
  .dg-stage{height:724px;display:block}
  .dg-sign{display:block;position:absolute;left:0;top:92px;width:288px;height:auto;transform:rotate(-3deg);background:#fff;box-shadow:0 0 0 1px rgba(20,23,27,.08),0 40px 60px -40px rgba(20,23,27,.45)}
  .dg-phone{position:absolute;right:0;top:4px;width:338px;height:712px}
}
@media (min-width:1024px) and (max-width:1199px){.dg-in{grid-template-columns:minmax(0,1fr) 480px;gap:28px}.dg-sign{width:270px;top:96px}.gv .dg-hero h1{font-size:44px}}
@media (min-width:1024px){.gv .gv-sec[class*="dg-"]{padding-block:84px}}
.dg-head{display:grid;gap:12px;align-content:start}
.gv [class*="dg-"] h2{font-size:clamp(34px,4.2vw,56px);line-height:1.06}
html[lang^="zh"] .gv [class*="dg-"] h2{font-size:clamp(30px,3.5vw,46px);line-height:1.26;word-break:keep-all}
.dg-head p{max-width:34em;font-size:18px;line-height:28px;color:var(--fg2)}
.dg-make .dg-head{margin-bottom:40px}
.gv .dg-make .dm h3,.gv .dg-kinds h3,.gv .dg-kinds h4{font-family:inherit}
.dg-3{display:grid;gap:36px;grid-template-columns:minmax(0,1fr);margin-top:40px}
@media (min-width:900px){.dg-3{grid-template-columns:repeat(3,minmax(0,1fr));gap:56px;margin-top:56px}}
.gv .dg-3 h3{font-size:22px;line-height:30px;font-weight:600}
.dg-3 p{margin-top:10px!important;font-size:17px;line-height:27px;color:var(--fg2)}
.dg-two{display:grid;gap:36px;grid-template-columns:minmax(0,1fr)}
@media (min-width:1024px){.dg-two{grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:72px;align-items:start}.dg-two>.dg-head{position:sticky;top:104px}}
.dg-kinds{display:grid;gap:4px}
.dg-kinds summary{display:flex;align-items:center;gap:14px;min-height:60px;cursor:pointer;list-style:none}
.dg-kinds summary::-webkit-details-marker{display:none}
.dg-kinds summary span{flex:none;width:34px;font-size:26px;line-height:34px;text-align:center;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.gv .dg-kinds summary h3{flex:1;min-width:0;text-wrap:balance;font-size:20px;line-height:28px;font-weight:600}
.dg-kinds summary svg{flex:none;color:var(--fg3);transition:transform .18s}
.dg-kinds details[open] summary svg{transform:rotate(180deg)}
.gv .dg-kinds ol{display:grid;gap:22px;margin:6px 0 0 48px;counter-reset:s}
.gv .dg-kinds li{position:relative;padding:0}
.gv .dg-kinds h4{margin:0;font-size:17px;line-height:26px;font-weight:600;color:var(--fg)}
.dg-kinds li p{margin-top:3px!important;font-size:16px;line-height:25px;color:var(--fg2)}
.dg-kinds li .dq{margin-top:8px!important;color:var(--fg)}
.dg-kinds .dq span{color:var(--fg2)}
.dg-kinds .dq q{color:#1B3FC4;font-weight:500}
.dg-kinds li .ds{display:flex;flex-wrap:wrap;gap:2px 16px;margin-top:6px!important;font-size:14px;line-height:22px}
.dg-kinds .ds a{color:var(--fg3);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.dg-kinds li .do{font-size:14px;color:var(--fg3)}
.dg-kinds .dp{margin:18px 0 26px 48px!important;font-size:16px;line-height:25px;color:var(--fg2)}
.dg-kinds .dp b{color:var(--fg);font-weight:600}
@media (max-width:639px){.gv .dg-kinds ol{margin-left:0}.dg-kinds .dp{margin-left:0!important}}
.dg-src ul{display:grid;gap:14px;font-size:16px;line-height:25px}
.dg-src a{text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px;text-decoration-color:rgba(20,20,19,.35)}
.dg-faq dl{display:grid;gap:30px;margin:0}
.dg-faq dt{font-size:19px;line-height:28px;font-weight:600;color:var(--fg)}
.dg-faq dd{margin:6px 0 0;font-size:17px;line-height:27px;color:var(--fg2)}
.dg-end p:not(.dg-go){margin-top:16px!important;max-width:34em;font-size:18px;line-height:28px;color:var(--fg2)}
`;
