/* /door: the sign by the register, and the phone it opens (src/door). The page does what it says before it says it: the
   phone on it works, and the sign beside the form is the sign. One page a language, built by build.mjs as /why is.
   Rules of this page:
   - every step under "What to do" is src/door/data.ts's own, read when the page is built, so the page, the sign and the
     phone never disagree;
   - every rule names the agency's page it stands on (SOURCES), with the day it was read;
   - nothing is claimed that the sign doesn't do, and what anyone who scans it can see is said in plain words.
   Drawn again on 2026-12-26 (the founder: "make /door page 100,000x better than airbnb … use custom designed emojis like
   airbnb", and that morning, "make each page more professional not like a childrens toy"): the shop at the top is an
   architect's model (scripts/art/model), who walked in is a directory that works the phone, the sign is made in one sentence
   (src/door/maker.ts, site/book.css), and the agencies' pages it all stands on are out in the open, not folded away. The small
   pictures are scripts/art/emoji's, and stay small. */
import { buildSync } from "esbuild";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const code = buildSync({ stdin: { contents: 'export * from "./src/door/data.ts";', resolveDir: ROOT, loader: "ts" }, bundle: true, write: false, format: "esm", platform: "neutral", logLevel: "error" }).outputFiles[0].text;
const D = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
const { ISSUED, KINDS, PAPERS, SOURCES } = D;

export const DOOR_PATHS = { en: "/door", zh: "/zh/door", hant: "/zh-hant/door" };
export const DOOR_META = {
  title: { en: "Inspector here? What your staff should do, step by step", zh: "检查员来了怎么办？员工照着做的分步指引｜快哉" },
  // what a friend sees over the link
  said: { en: "The inspector is here. You're not.", zh: "检查员来了，您却不在店里。" },
  desc: { en: "A sign for the register. Whoever is on shift scans it, and their phone says what to do, speaks English for them and calls you. Make yours in a minute.",
    zh: "贴在收银台旁的一张标牌。当班员工扫一扫，手机就一步步告诉他怎么做，替他说英文，再打给您。一分钟就能做好。" },
};
const READ = { en: "December&nbsp;25, 2026", zh: "2026 年 12 月 25 日" };

const HI = KINDS.find(k => k.id === "health").steps[0].say;   // what the phone says first, word for word
const T = {
  en: {
    h1: "The inspector is here.<br>You're not.",
    lead: "Put one sign by the register. Whoever's on shift scans it, and their phone tells them what to do, says it in English for them, and calls you.",
    make: "Make my sign", see: "Try the phone", proof: ["Free for any shop", "No account, no app", "English, Spanish and Chinese"],
    art: "Illustration: a small tea shop. An inspector with a clipboard stands at the door; behind the counter, beside the sign and the register, someone on shift holds up a phone.", store: "Moonleaf Tea", they: "Hi, I'm from the Health Department.",
    whoH: "Who just walked in?", whoP: "Press one. This phone does what your staff's will.", write: "Every step, in writing",
    makeH: "Make your sign.", makeP: "Fill in the blanks. What you type goes into the code on the sign. It isn't sent to us.",
    forH: "One sign, three people.",
    who: [["On shift", "You know what to say.", "Even in your second week, even if English is your second language. And you never have to guess: “I'm not sure. My manager can answer that.”"],
      ["Your shop", "They call you first.", "Your number is already on the screen. The steps remind them never to offer money, never to guess, and to get every result in writing."],
      ["Ten shops", "Every store does it the same way.", "Every shift, the same steps. Print one for each address: each sign knows its own papers and who to call."]],
    doH: "Every step, in writing.", doP: "The same steps the sign opens. Read them with your team once.",
    says: "Say", papers: "They may ask to see",
    srcH: "Where the steps come from.", srcP: `${Object.keys(SOURCES).length} pages, each one the agency's own. Read on ${READ.en}.`,
    faqH: "Before you tape it up.",
    faq: [["What does it cost?", "Nothing. Any shop can print one, with no account and no card."],
      ["Do my staff need an app?", "No. The phone's own camera opens it, in English, Spanish, or Simplified or Traditional Chinese. What it says to the inspector is always in English."],
      ["What can someone see if they scan it?", "What you put on it: the shop's name and address, who to call and where the papers are. Use a number you'd be happy to give at the counter."],
      ["Where does it keep our information?", "In the code printed on the sign. The phone that scans it reads it there. We don't get a copy."],
      ["Does it work without a signal?", "After the first scan, yes: that phone keeps the page. Calls still need a signal."],
      ["Is this legal advice?", "No. It's general help from the agencies' own pages, each one linked above. For your own case, ask a lawyer."]],
    endH: "Better yet, have every paper ready.", endP: "Odelia gets each license and permit your store needs, and keeps them current.", endA: "See what your store needs", endL: "What inspectors ask for that an agency issues",
    phone: "A working phone: what your staff see when they scan the sign", nojs: "Turn on JavaScript to make a sign. The steps below work without it.",
  },
  zh: {
    h1: "检查员来了，<wbr>您却不在店里。",
    lead: "在收银台旁贴一张标牌。谁当班，谁扫一扫：手机会一步步告诉他怎么做，替他说英文，再打给您。",
    make: "制作我的标牌", see: "试试这部手机", proof: ["任何一家店都免费", "不用注册，不用装应用", "中文、英文、西班牙文"],
    art: "示意图：一间小茶饮店。检查员拿着写字板站在门口；柜台后面，标牌和收银机旁边，当班的人举着手机。", store: "月叶茶", they: "Hi, I'm from the Health Department.",
    whoH: "谁来了？", whoP: "点一个，这部手机就会像员工手里的那部一样。", write: "全部步骤，写成文字",
    makeH: "制作您的标牌。", makeP: "把空填上就好。您填写的内容都写进标牌上的二维码里，不会发送给我们。",
    forH: "一张标牌，<wbr>三个人安心。",
    who: [["当班的人", "知道该说什么。", "哪怕才上班两周，哪怕英文不好。不会的不用猜，手机替您说：“我不确定，我的经理可以回答。”"],
      ["开店的人", "第一个接到电话。", "您的号码就在员工的屏幕上。步骤还会提醒：不要给钱，不要乱猜，结果一定要拿到书面的。"],
      ["管十家店的人", "每家店都一样做。", "每个班次，同样的步骤。每个地址打印一张，每张都记得自己店里的文件和该打给谁。"]],
    doH: "全部步骤，<wbr>写成文字。", doP: "这就是标牌打开后的步骤。和员工一起读一遍。",
    says: "这样说", papers: "对方可能会要看",
    srcH: "这些步骤的依据。", srcP: `${Object.keys(SOURCES).length} 个页面，都是各机构的官方页面，${READ.zh}读取。`,
    faqH: "贴上之前。",
    faq: [["要花多少钱？", "不花钱。任何一家店都可以打印，不用注册，也不用绑卡。"],
      ["员工要装应用吗？", "不用。手机自带的相机就能打开，支持英文、西班牙文、简体中文和繁体中文。对检查员说的话，始终是英文。"],
      ["别人扫了能看到什么？", "看到的就是您填写的：店名、地址、该打给谁、文件放在哪里。请填一个您愿意在柜台上告诉别人的号码。"],
      ["我们的信息存在哪里？", "就在标牌上印的二维码里，由扫码的手机读取。我们不会拿到副本。"],
      ["没有信号也能用吗？", "扫过一次之后就可以，那部手机会保存这个页面。打电话仍然需要信号。"],
      ["这算法律意见吗？", "不算。这是依据各机构官方页面整理的一般性帮助，每个页面上面都有链接。具体情况请咨询律师。"]],
    endH: "更好的办法：<wbr>每份文件都早已备齐。", endP: "Odelia 为您的店办好每一张执照和许可，并让它们一直有效。", endA: "看看我的店需要什么", endL: "检查员会要看、由机构签发的文件",
    phone: "一部可以操作的手机：员工扫码后看到的画面", nojs: "请启用 JavaScript 来制作标牌。下面的步骤无需 JavaScript 也能阅读。",
  },
};
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const boss = { en: "your manager", zh: "经理" }, cap = s => s.charAt(0).toUpperCase() + s.slice(1), put = (x, l) => esc(cap(x[l].replace(/\{boss\}/g, boss[l])));
export const doorFaq = l => T[l].faq;
const DOWN = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const steps = (k, l) => `<ol>${k.steps.map(s => `<li><h4>${put(s.do, l)}</h4>${s.how ? `<p>${put(s.how, l)}</p>` : ""}${s.with === "911" && l === "en" ? `<p>Say what happened and give the address first.</p>` : s.with === "911" ? `<p>先说发生了什么，再报地址。</p>` : ""}${s.say ? `<p class="dq"><span>${T[l].says}</span> <q lang="en">${esc(s.say.en)}</q></p>` : ""}${s.src?.length ? `<p class="ds">${s.src.map(id => `<a href="${esc(SOURCES[id].url)}" target="_blank" rel="noopener" lang="en">${esc(SOURCES[id].name.split(",")[0])}</a>`).join("")}</p>` : ""}${s.only ? `<p class="do">${l === "zh" ? "仅适用于加州" : "California only"}</p>` : ""}</li>`).join("")}</ol>`;

const pic = (name, side = 128, lazy = true) => `<img src="/img/3d/${name}.webp" alt="" width="${side}" height="${side}"${lazy ? ' loading="lazy"' : ""} decoding="async">`;
const OK = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const DOOR_PIC = { src: "/img/places/shop.webp", set: "/img/places/shop-680.webp 680w, /img/places/shop.webp 1320w", sizes: "(min-width: 1024px) 54vw, (min-width: 600px) 560px, 100vw" };

/** l: "en" or "zh"; lang: the page's own ("hant" too), for the phone and the maker, which speak Traditional by themselves. */
export function doorBody(l, lang) {
  const t = T[l], zh = l === "zh";
  return `<section class="pl pl-hero dg-hero"><div class="gv-w pl-hero-in">
<div class="pl-tx"><h1>${t.h1}</h1><p class="gv-lead">${t.lead}</p><p class="dg-go"><a class="gv-btn" href="#make" data-track="door_hero">${t.make}</a><a class="gv-btn gv-ghost" href="#who">${t.see}</a></p></div>
<figure class="sc sc-shop" data-scene="shop"><div class="sc-box" style="--w:1320;--h:1100"><img class="sc-img" src="${DOOR_PIC.src}" srcset="${DOOR_PIC.set}" sizes="${DOOR_PIC.sizes}" alt="${t.art}" width="1320" height="1100" fetchpriority="high" decoding="async"><p class="sc-sign" aria-hidden="true"><b>${t.store}</b></p><p class="dg-says dg-they" lang="en" dir="ltr" aria-hidden="true">${t.they}</p><p class="dg-says dg-we" dir="ltr" aria-hidden="true"><span lang="en">${esc(HI.en)}</span>${zh ? `<small>${esc(HI.zh)}</small>` : ""}</p></div></figure>
<ul class="gv-proof pl-proof">${t.proof.map(x => `<li>${OK}<span>${x}</span></li>`).join("")}</ul>
</div></section>
<section class="gv-sec pl dg-whos" id="who"><div class="gv-w dg-try">
<div class="dg-pick"><div class="dg-head"><h2>${t.whoH}</h2><p>${t.whoP}</p></div>
<ul class="dg-tiles" data-hscroll>${KINDS.map(k => `<li><a href="#${k.id}" data-who="${k.id}">${pic(k.pic, 192)}<b>${put(k.name, l)}</b></a></li>`).join("")}<li><a href="#steps">${pic("clipboard", 192)}<b>${t.write}</b></a></li></ul></div>
<div class="dg-phone" role="group" aria-label="${t.phone}"><div class="dg-screen" data-door="${lang}" data-private></div></div>
</div></section>
<section class="gv-sec pl dg-make" id="make"><div class="gv-w"><div class="dg-head"><h2>${t.makeH}</h2><p>${t.makeP}</p></div>
<div data-maker="${lang}" data-private data-clarity-mask="true"><noscript><p>${t.nojs}</p></noscript></div></div></section>
<section class="gv-sec pl dg-for"><div class="gv-w"><div class="dg-head"><h2>${t.forH}</h2></div><ul class="dg-three">${t.who.map(([w, h, x]) => `<li><p class="dw">${w}</p><h3>${h}</h3><p>${x}</p></li>`).join("")}</ul></div></section>
<section class="gv-sec pl dg-do" id="steps"><div class="gv-w"><div class="dg-head"><h2>${t.doH}</h2><p>${t.doP}</p></div>
<div class="dg-kinds">${KINDS.map(k => `<details id="${k.id}"><summary>${pic(k.pic)}<h3>${put(k.name, l)}</h3>${DOWN}</summary>${steps(k, l)}${k.papers.length ? `<p class="dp"><b>${t.papers}</b> ${k.papers.map(p => put(PAPERS[p].name, l)).join(zh ? "、" : ", ")}${zh ? "。" : "."}</p>` : ""}</details>`).join("")}</div></div></section>
<section class="gv-sec pl dg-src" id="sources"><div class="gv-w gv-split"><div class="gv-split-h"><h2>${t.srcH}</h2><p>${t.srcP}</p></div>
<ul>${Object.values(SOURCES).map(x => { const i = x.name.indexOf(","), who = x.name.slice(0, i), what = x.name.slice(i + 1).trim(); return `<li lang="en"><a href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(what)}</b><span>${esc(who)}</span></a></li>`; }).join("")}</ul></div></section>
<section class="gv-sec pl dg-faq" id="faq"><div class="gv-w gv-split"><div class="gv-split-h"><h2>${t.faqH}</h2></div>
<div class="gv-faq-g">${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></section>
<section class="gv-sec pl dg-end"><div class="gv-w"><div class="dg-last"><div><h2>${t.endH}</h2><p>${t.endP}</p><p class="dg-go"><a class="gv-btn" href="/start" data-track="door_end">${t.endA}</a><a class="gv-btn gv-ghost" href="${{ en: "/inspect", zh: "/zh/inspect", hant: "/zh-hant/inspect" }[lang]}" data-track="door_inspect">${zh ? "当一分钟检查员" : "Be the inspector for a minute"}</a></p></div><div class="dg-has"><p>${t.endL}</p><ul>${ISSUED.map(p => `<li>${OK}<span>${put(PAPERS[p].name, l)}</span></li>`).join("")}</ul></div></div></div></section>`;
}

export const DOOR_CSS = `/* /door, built by scripts/seo/door-page.mjs: don't edit here. The page's own layout, on the parts it shares with
   /government, /universities and /nonprofits (government.css, places.css, book.css); the phone's and the maker's styles are
   src/door's own, copied in after it by the build. */
.gvm{overflow-x:clip}
/* the first sentence on one line, the second under it: at every width */
.gv .dg-hero h1{margin-top:0;font-size:clamp(33px,9.6vw,62px);line-height:1.06}
@media (min-width:1024px){.gv .dg-hero h1{font-size:clamp(44px,4.5vw,58px)}}
html[lang^="zh"] .gv .dg-hero h1{font-size:clamp(34px,9.6vw,58px);line-height:1.22;word-break:keep-all}
@media (min-width:1024px){html[lang^="zh"] .gv .dg-hero h1{font-size:clamp(42px,4.3vw,56px)}}
.dg-go{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:30px!important}
.gv .dg-go .gv-btn{height:54px;padding:0 28px;font-size:17px;font-weight:600}
/* what's said across the counter: theirs from the door, and what the phone says for whoever is on shift */
.gv .dg-says{position:absolute;box-sizing:border-box;padding:12px 16px 13px;border-radius:18px;background:#FFFFFF;box-shadow:0 0 0 1px rgba(20,20,19,.05),0 12px 30px rgba(20,28,46,.17);font-size:14.5px;line-height:20px;font-weight:500;color:var(--fg)}
.gv .dg-we{background:#1B3FC4;color:#FFFFFF}
.dg-we small{display:block;margin-top:5px;font-size:13px;line-height:19px;font-weight:400;color:rgba(255,255,255,.88)}
/* who says it is where they stand in the picture: placed with inset and in the line's own direction, which a page in Arabic doesn't turn around */
.dg-they{inset:17% auto auto 1.5%;width:29%;min-width:142px;border-end-end-radius:5px!important}
.dg-we{inset:25.5% auto auto 57%;width:40%;min-width:196px;border-end-start-radius:5px!important}
@media (max-width:519px){.gv .dg-says{padding:9px 12px 10px;border-radius:15px;font-size:12.5px;line-height:17px}.dg-we small{font-size:11.5px;line-height:16px}.dg-they{inset:3% auto auto 0;min-width:122px}.dg-we{inset:66% 1% auto auto;width:52%;min-width:186px;border-end-start-radius:15px!important;border-start-start-radius:5px!important}}
@media (prefers-reduced-motion:no-preference){.sc-on .dg-they{animation:sc-pop .5s cubic-bezier(.2,1.4,.4,1) both .5s}.sc-on .dg-we{animation:sc-pop .5s cubic-bezier(.2,1.4,.4,1) both 1.25s}}
/* a heading and its one line */
.dg-head{display:grid;gap:12px;margin-bottom:36px}
.gv .dg-head h2,.gv .dg-last h2{font-size:clamp(34px,4.2vw,54px);line-height:1.07}
html[lang^="zh"] .gv .dg-head h2,html[lang^="zh"] .gv .dg-last h2{font-size:clamp(30px,3.5vw,44px);line-height:1.28;word-break:keep-all}
@media (max-width:639px){html[lang^="zh"] .gv .dg-last h2{font-size:clamp(21px,6.8vw,30px)}}
.dg-head p{max-width:36em;font-size:18px;line-height:28px;color:var(--fg2);text-wrap:balance}
html[lang^="zh"] .dg-head p{word-break:keep-all;overflow-wrap:anywhere}
/* who walked in: eleven pictures that work the phone beside them, and the way to all of it in writing */
.dg-try{display:grid;grid-template-columns:minmax(0,1fr);gap:26px}
.dg-pick{min-width:0}
.gv .dg-tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.gv .dg-tiles li{min-width:0}
.dg-tiles a{display:flex;align-items:center;gap:12px;height:100%;min-height:86px;box-sizing:border-box;padding:10px 14px 10px 12px;border-radius:18px;background:var(--field);color:var(--fg);text-decoration:none;transition:background-color .15s,box-shadow .15s}
.dg-tiles img{flex:none;display:block;width:56px;height:56px}
.dg-tiles b{min-width:0;font-size:16px;line-height:20px;font-weight:500;text-wrap:balance}
@media (hover:hover){.dg-tiles a:hover{background:#E9E7E0}}
.dg-tiles a[aria-current="true"]{background:#FFFFFF;box-shadow:inset 0 0 0 2px var(--fg)}
.dg-tiles a:focus-visible{outline:2px solid var(--fg);outline-offset:3px}
.dg-phone{position:relative;justify-self:center;box-sizing:border-box;width:min(100%,364px);height:min(724px,calc(100svh - 96px));min-height:560px;padding:9px;border-radius:52px;background:#14171B;box-shadow:0 40px 70px -40px rgba(20,23,27,.55)}
.dg-screen{height:100%;border-radius:43px;overflow:hidden;background:#FAF9F5}
@media (min-width:1024px){.dg-try{grid-template-columns:minmax(0,1fr) 364px;gap:64px;align-items:center}}
@media (min-width:1024px) and (max-width:1199px){.dg-try{grid-template-columns:minmax(0,1fr) 340px;gap:32px}.gv .dg-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* narrower than that the pictures are one row to swipe, and the phone is in sight under them */
@media (max-width:1023px){.gv .dg-tiles{display:flex;flex-flow:row nowrap;gap:8px;margin-inline:-16px;padding:4px 16px 8px;overflow-x:auto;scroll-snap-type:x proximity;scroll-padding-inline:16px;scrollbar-width:none}.gv .dg-tiles::-webkit-scrollbar{display:none}.gv .dg-tiles li{flex:0 0 clamp(100px,27.4vw,116px);scroll-snap-align:start}.dg-tiles a{flex-direction:column;gap:2px;min-height:0;padding:10px 6px 10px;border-radius:18px;text-align:center}.dg-tiles img{width:60px;height:60px}.dg-tiles b{display:grid;align-content:center;min-height:36px;font-size:14px;line-height:18px}.dg-whos .dg-head{margin-bottom:20px}.dg-whos{scroll-margin-top:0}}
@media (min-width:640px) and (max-width:1023px){.gv .dg-tiles{margin-inline:-24px;padding-inline:24px;scroll-padding-inline:24px}}
.dg-make .dg-head{margin-bottom:30px}
.gv .dg-make .dm h3,.gv .dg-kinds h3,.gv .dg-kinds h4{font-family:inherit}
/* three people, in type alone */
.gv .dg-three{display:grid;grid-template-columns:minmax(0,1fr);gap:40px}
.gv .dg-three h3{margin:6px 0 0;font-family:var(--serif);font-weight:400;font-size:clamp(27px,2.35vw,33px);line-height:1.16;letter-spacing:-.018em;text-wrap:balance}
html[lang^="zh"] .gv .dg-three h3{font-size:clamp(24px,2vw,28px);letter-spacing:0;line-height:1.36}
.gv .dg-three p{margin-top:12px;font-size:17px;line-height:27px;color:var(--fg2);text-wrap:pretty}
.gv .dg-three .dw{margin:0;font-size:15px;line-height:22px;font-weight:500;color:var(--fg2)}
@media (min-width:760px){.gv .dg-three{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto auto 1fr;gap:0 clamp(28px,4.4vw,64px)}.gv .dg-three li{display:grid;grid-row:span 3;grid-template-rows:subgrid}}
/* all of it in writing, two to a row */
.dg-kinds{display:grid;grid-template-columns:minmax(0,1fr);gap:12px;align-items:start}
@media (min-width:900px){.dg-kinds{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 20px}.dg-kinds details[open],.dg-kinds details:last-child:nth-child(odd){grid-column:1/-1}}
.dg-kinds details{border-radius:24px;background:#FFFFFF;box-shadow:var(--soft);scroll-margin-top:84px}
.dg-kinds summary{display:flex;align-items:center;gap:14px;min-height:76px;padding:0 22px 0 18px;cursor:pointer;list-style:none}
.dg-kinds summary::-webkit-details-marker{display:none}
.dg-kinds summary img{flex:none;display:block;width:46px;height:46px}
.gv .dg-kinds summary h3{flex:1;min-width:0;text-wrap:balance;font-size:19px;line-height:26px;font-weight:500}
.dg-kinds summary svg{flex:none;color:var(--fg3);transition:transform .18s}
.dg-kinds details[open] summary svg{transform:rotate(180deg)}
.dg-kinds summary:focus-visible{outline:2px solid var(--fg);outline-offset:-2px;border-radius:24px}
.gv .dg-kinds ol{display:grid;gap:22px;margin:6px 24px 0 78px}
.gv .dg-kinds ol li{position:relative;padding:0}
.gv .dg-kinds h4{margin:0;font-size:17px;line-height:26px;font-weight:600;color:var(--fg)}
.dg-kinds li p{margin-top:3px!important;max-width:44em;font-size:16px;line-height:25px;color:var(--fg2)}
.dg-kinds li .dq{margin-top:8px!important;color:var(--fg)}
.dg-kinds .dq span{color:var(--fg2)}
.dg-kinds .dq q{color:#1B3FC4;font-weight:500}
.dg-kinds li .ds{display:flex;flex-wrap:wrap;gap:2px 16px;margin-top:6px!important;font-size:14px;line-height:22px}
.dg-kinds .ds a{color:var(--fg3);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.dg-kinds li .do{font-size:14px;color:var(--fg3)}
.dg-kinds .dp{margin:18px 24px 26px 78px!important;font-size:16px;line-height:25px;color:var(--fg2)}
.dg-kinds .dp b{color:var(--fg);font-weight:600}
@media (max-width:639px){.gv .dg-kinds ol{margin-inline:18px}.dg-kinds .dp{margin-inline:18px!important}}
/* the agencies' own pages, every one of them a link */
.gv .dg-src .gv-split-h p{margin-top:16px;font-size:17px;line-height:27px;color:var(--fg2);text-wrap:pretty}
.gv .dg-src ul{display:grid;grid-template-columns:minmax(0,1fr);gap:20px 40px}
@media (min-width:700px){.gv .dg-src ul{grid-template-columns:repeat(2,minmax(0,1fr))}}
.gv .dg-src li a{display:block;color:var(--fg);text-decoration:none}
.dg-src li b{display:block;font-size:17px;line-height:24px;font-weight:500;text-wrap:pretty;text-decoration:underline;text-decoration-color:rgba(20,20,19,.28);text-decoration-thickness:1px;text-underline-offset:4px}
@media (hover:hover){.dg-src li a:hover b{text-decoration-color:currentColor}}
.dg-src li span{display:block;margin-top:2px;font-size:15px;line-height:22px;color:var(--fg2)}
.dg-src li a:focus-visible{outline:2px solid var(--fg);outline-offset:4px;border-radius:4px}
/* the last thing on the page */
.dg-last{display:grid;grid-template-columns:minmax(0,1fr);gap:30px;padding:36px 26px 34px;border-radius:28px;background:#EEECE6}
.dg-last p:not(.dg-go){max-width:32em;font-size:18px;line-height:28px;color:var(--fg2)}
.dg-last h2+p{margin-top:14px!important}
.dg-has{align-self:center;box-sizing:border-box;padding:26px 26px 28px;border-radius:14px;background:#FFFFFF;box-shadow:0 1px 2px rgba(20,24,36,.07),0 18px 44px -18px rgba(20,24,36,.24)}
.dg-last .dg-has p{font-size:15px;line-height:22px}
.gv .dg-has ul{display:grid;grid-template-columns:minmax(0,1fr);gap:9px 24px;margin-top:16px}
.gv .dg-has li{display:flex;align-items:center;gap:9px;font-size:16px;line-height:24px;color:var(--fg)}
.dg-has svg{flex:none;color:#1D6B47}
@media (min-width:640px){.gv .dg-has ul{grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);gap:9px 18px}.dg-last{padding:44px 40px}.dg-has{padding:32px 34px 34px}}
@media (min-width:960px){.dg-last{grid-template-columns:minmax(0,1fr) minmax(0,1.14fr);align-items:center;gap:48px;padding:52px}}
.gv .dg-end{padding-bottom:110px}
`;
