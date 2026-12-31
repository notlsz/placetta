/* /plan: a store's whole plan at an address of its own, free, with no account and no email (the founder, 2026-12-24: "people
   use us, tell their friends because ours is just so easy to use"). Before it, next to nobody who came got to see a plan:
   the answer sat under the first screen, showed five filings of sixteen, asked for an email for the rest, and had no
   address to send. Here every filing is listed with what it is, its time, its fee and the agency's own page; the
   store's name goes up on its sign; what's done is ticked and stays ticked; and the address, or a picture of the front with
   the name on it, is the thing people send.

   Built by scripts/seo/build.mjs in English, Simplified and Traditional Chinese (one page a script). Behaviour:
   src/site/plan.ts (site/plan.js), which writes no Chinese of its own: every word is in WORDS here, handed over in data-w,
   so the Traditional page's are Traditional. The filings are the guides' own (/guides/plan/<city>.json). */

export const PLAN_PATHS = { en: "/plan", zh: "/zh/plan", hant: "/zh-hant/plan" };
export const PLAN_META = {
  title: { en: "Every permit your store needs, in order and free | Placetta", zh: "开店要办哪些证？按顺序列好，免费查看｜快哉 Placetta" },
  desc: { en: "Pick your business and your city. See every license and permit it takes to open, in order, with the fee, the time and the agency's own page. Put your name on the door, tick them off, send it to a friend. Free, no account.",
    zh: "选好业务和城市，开店要办的每一项执照和许可按顺序列好，附费用、时长和机构官网。把店名挂上招牌，办完一项勾一项，还能发给朋友。免费，无需注册。" },
};

/** In the page's head, before anything is drawn: an address that holds a plan, or a plan kept in this browser, opens on that
 *  plan, so the question it answers is never flashed up first (plan.css, .pn-has; plan.ts takes it off, and if that never
 *  comes the question is there after six seconds). */
export const PLAN_EARLY = `if(/[?&](kind|city)=[a-z]/.test(location.search)||!location.search&&localStorage.getItem("placetta-plan")){var d=document.documentElement;d.classList.add("pn-has");setTimeout(function(){d.classList.remove("pn-has")},6e3)}`;

/** The kinds of business offered first, one tap each; the rest are behind "More". */
export const FIRST_KINDS = ["milk-tea-shop", "restaurant", "coffee-shop", "retail-store", "nail-salon", "bakery", "hot-pot-restaurant", "grocery-store", "hair-salon", "warehouse-3pl", "tech-office", "food-truck"];
/** The cities offered first: the most asked for in each part of the world Placetta covers, near ones first by language. */
export const FIRST_CITIES = { en: ["los-angeles", "new-york-city", "san-francisco", "houston", "seattle", "chicago", "san-jose", "miami", "london", "toronto", "singapore", "tokyo"], zh: ["los-angeles", "new-york-city", "san-francisco", "houston", "seattle", "hong-kong", "singapore", "tokyo", "shanghai", "shenzhen", "vancouver", "sydney"] };

export const WORDS = {
  en: {
    askKind: "What are you opening?", askKindIn: "What are you opening in {c}?", missh: "{K} in {c}", miss: "This one isn't ready made. Odelia can draw it up now, free, or pick the closest below.", askCity: "Where will it be?", find: "Find your city", more: "More", back: "Back",
    none: "No ready list for {q} yet.", ask: "Have Odelia draw it up", else: "Something else, for a company or for yourself",
    h: "Open {a} {k} in {c}", pickKind: "Your business", pickCity: "City",
    sub: "{n} filings with {g} agencies. {f} in fixed government fees, plus the ones that depend on your store.", subv: "{n} filings with {g} agencies. Their fees depend on your store.", subf: "{n} filings with {g} agencies, {f} in government fees.", subfree: "{n} filings with {g} agencies, all of them free.", subn: "{n} filings with {g} agencies.",
    part: "The first {n} filings, with {g} agencies. The city's own offices can ask for more.",
    name: "Name your store", nameL: "Store name", soon: "Soon", whenL: "Opening", month: "{M} {y}", short: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    mon: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    colorL: "Sign color", colors: ["White", "Black", "Blue", "Red", "Green", "Yellow"], render: "A rendering",
    alt: "A storefront at dusk with {name} on its sign.", yours: "your store's name",
    send: "Send", list: "What to do, in order", count: "{d} of {n} done", first: "Start here", next: "Next", after: "After you open", done: "Done",
    fee: "Fee", takes: "Takes", renews: "Renews", how: "How", file: "File it", form: "Form", site: "Official page", fill: "How to fill it in",
    all: "All done", allp: "Every filing is done and the paper is off the windows. Tell people you're open.",
    once: "Type it once", oncep: "Answer a few quick questions and all {n} of the agencies' own forms are filled in at once, ready to save.", oncep2: "Answer a few quick questions and both of the agencies' own forms are filled in at once, ready to save.", oncep1: "Answer a few quick questions and the agency's own form is filled in, ready to save.", oncem: " For {n} more, filed on the agencies' sites, your answers are laid out to copy.", oncem1: " For 1 more, filed on the agency's site, your answers are laid out to copy.", oncef: " Free.", oncego: "Fill in my forms", oncego1: "Fill in my form", oncerow: "Fill it in here", onceans: "Get my answers for it",
    hire: "Hire Odelia", offer: "Have Odelia file them", offerp: "She fills each one on the agency's own form and files it when you say yes.", renew: "Have Odelia keep them current", renewp: "She watches every renewal date and files each one when you say yes.", price: "$149 a month, or $1,490 a year (two months free). No account needed first.",
    keep: "Keep it for later", keepp: "It's saved on this device. Leave an email or a WeChat ID and our team keeps it too.", keepL: "Email or WeChat ID", keepb: "Save my plan", kept: "Saved for {c}. Our team has your plan.", keepbad: "Type an email or a WeChat ID.", did: "Did you mean {m}?",
    paper: "{f}, with your store on it.", paper0: "{f}. Name your store and it goes on it.", paper1: "{f}. It takes a store's name in English letters.", papn: "Your store's name",
    guest: "This is {name}'s plan.", guest0: "Somebody sent you their plan.", own: "Make my own",
    sendh: "Send {name}", sendh0: "Send your plan", pic: "Send the picture", savepic: "Save the picture", link: "Copy the link", copied: "Link copied", print: "Print the list", hold: "Press and hold the picture to send it.", close: "Close",
    text: "{name} is coming to {c}. Everything it takes to open:", texto: "{name} is open in {c}. Everything it took:", text0: "Everything it takes to open {a} {k} in {c}:",
    wall: ["Coming soon", "to {c}"], wallm: ["Opening in {M}", "{c}, {y}"], wallo: ["Now open", "in {c}"], foot: "Every permit, in order, free", footsite: "placetta.com/plan",
    any: "Need another license?", anyp: "{n} more for {p}, from the government's own lists. Look one up by name.", anyL: "Look up a license by name", anyq: "Valet, kennel, tanning, food truck", anyo: "Its official page", anyg: "Have Odelia get it", anyw: "Its official page says who needs it. Read it first.", any0: "Nothing called {q} on those lists. Try another word for it.", anyf1: "It has a fee.", anyt: "Takes {t}.", any_day: "day", any_week: "week", any_month: "month", any_year: "year", any_to: " to ",
    src: "Filings and fees come from each agency's own page, read by {d}. Check it before you file.", guide: "Read the full guide", fail: "The list didn't load.", again: "Try again", day: "{M} {d}",
    call: { "importer-ecommerce": "import business", "warehouse-3pl": "warehouse", "consumer-products-brand": "consumer brand", "medical-device-importer": "medical device business", "light-manufacturing": "factory", "furniture-importer": "furniture import business", "furniture-maker": "furniture workshop" },
  },
  zh: {
    askKind: "您想开什么店？", askKindIn: "您想在{c}开什么店？", missh: "在{c}开{k}", miss: "这一份还没有现成的清单。Odelia 现在就能为您列出来，免费；也可以在下面选最接近的一项。", askCity: "开在哪座城市？", find: "搜索城市", more: "更多", back: "返回",
    none: "暂时没有{q}的现成清单。", ask: "让 Odelia 来列", else: "办别的事，公司的、个人的都可以",
    h: "在{c}开{k}", pickKind: "您的业务", pickCity: "城市",
    sub: "共 {n} 项，涉及 {g} 个机构。固定金额的政府规费约 {f}，其余的按店铺情况计算。", subv: "共 {n} 项，涉及 {g} 个机构。费用按店铺情况计算。", subf: "共 {n} 项，涉及 {g} 个机构，政府规费约 {f}。", subfree: "共 {n} 项，涉及 {g} 个机构，全部免费。", subn: "共 {n} 项，涉及 {g} 个机构。",
    part: "先列出 {g} 个机构的 {n} 项。当地主管部门可能另有要求。",
    name: "给店起个名字", nameL: "店名", soon: "即将", whenL: "开业", month: "{y} 年 {m} 月", mon: null, short: null,
    colorL: "招牌颜色", colors: ["白色", "黑色", "蓝色", "红色", "绿色", "黄色"], render: "效果图",
    alt: "傍晚的店面，招牌上写着{name}。", yours: "您的店名",
    send: "发送", list: "按这个顺序办", count: "已完成 {d}/{n}", first: "从这里开始", next: "下一步", after: "开业之后", done: "已完成",
    fee: "费用", takes: "时长", renews: "续期", how: "办理", file: "申报入口", form: "申请表", site: "机构官网", fill: "填写说明",
    all: "全部完成", allp: "每一项都办完了，窗上的纸也揭下来了。告诉大家您开业了。",
    once: "只填一次", oncep: "回答几个简单的问题，{n} 份官方表格一次全部填好，可以直接保存。", oncep2: "回答几个简单的问题，两份官方表格一次全部填好，可以直接保存。", oncep1: "回答几个简单的问题，官方表格就填好了，可以直接保存。", oncem: "另外 {n} 项在机构网站上提交，答案也替您排好，点一下就能复制。", oncem1: "另外 1 项在机构网站上提交，答案也替您排好，点一下就能复制。", oncef: "免费。", oncego: "帮我填好表格", oncego1: "帮我填好表格", oncerow: "在这里填写", onceans: "排好我的答案",
    hire: "交给 Odelia", offer: "交给 Odelia 办理", offerp: "她用机构自己的表格逐项填好，您点头后才提交。", renew: "交给 Odelia 续期", renewp: "每一项到期前她都会盯着，您点头后才提交。", price: "每家门店每月 149 美元，按年付费为 1,490 美元（免两个月），无需先注册。",
    keep: "先存着", keepp: "计划已保存在这台设备上。留下邮箱或微信号，我们的团队也替您存一份。", keepL: "邮箱或微信号", keepb: "保存计划", kept: "已保存：{c}。我们的团队已收到您的计划。", keepbad: "请填写邮箱或微信号。", did: "您是想写 {m} 吗？",
    paper: "{f}，已写上您的店名。", paper0: "{f}。给店起个名字，就会写上去。", paper1: "{f}。表格上的店名要用英文填写。", papn: "您的店名",
    guest: "这是{name}的开店计划。", guest0: "有人把开店计划发给了您。", own: "我也做一份",
    sendh: "发送{name}", sendh0: "发送计划", pic: "发送图片", savepic: "保存图片", link: "复制链接", copied: "链接已复制", print: "打印清单", hold: "长按图片，发给朋友或保存。", close: "关闭",
    text: "{name}即将在{c}开业。开店要办的每一项都在这里：", texto: "{name}在{c}开业了。开店要办的每一项都在这里：", text0: "在{c}开{k}，要办的每一项都在这里：",
    wall: ["即将开业", "{c}"], wallm: ["{m}月开业", "{c}，{y}"], wallo: ["开业了", "{c}"], foot: "开店要办的每一项，免费列好", footsite: "长按识别二维码，打开这份计划",
    any: "还需要别的执照？", anyp: "{p}的政府官方名录里还有 {n} 项，输入名称即可查找。", anyL: "按名称查找执照", anyq: "餐车、按摩、短租、代客泊车", anyo: "官方页面", anyg: "交给 Odelia 办理", anyw: "谁需要办，请先看官方页面。", any0: "名录里没有找到“{q}”，换个说法试试。", anyf1: "需缴费。", anyt: "约需 {t}。", any_day: "天", any_week: "周", any_month: "个月", any_year: "年", any_to: "至 ",
    src: "申请和费用均来自各机构官网，最近核对于{d}。提交前请再次确认。", guide: "阅读完整指南", fail: "清单没有加载出来。", again: "重试", day: "{m} 月 {d} 日",
    call: { "importer-ecommerce": "进口公司", "warehouse-3pl": "仓库", "consumer-products-brand": "消费品品牌", "medical-device-importer": "医疗器械公司", "light-manufacturing": "工厂", "furniture-importer": "家具进口公司", "furniture-maker": "家具工厂" },
  },
};

const attr = s => JSON.stringify(s).replace(/&/g, "&amp;").replace(/'/g, "&#39;").replace(/</g, "&lt;");
const SEND = `<svg viewBox="0 0 20 20" width="19" height="19" aria-hidden="true"><path d="M10 12.6V2.9M6.4 6.2 10 2.6l3.6 3.6M4.4 9.4v6.2c0 .9.7 1.6 1.6 1.6h8c.9 0 1.6-.7 1.6-1.6V9.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const X = `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M5 5l10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;

/** The page's body. l: "en" or "zh" (Traditional is converted from zh). leads: where a kept plan is sent (site/landing.js
 *  LEADS). kinds and cities: names from the guides' own index, so the first choices are there before any script runs.
 *  papers: whose form each of the seventeen drawn ones is (site/landing.js PAPERS). */
export function planBody(l, { leads, kinds, cities, papers, hant = false }) {
  const w = WORDS[l], zh = l === "zh", i = zh ? 1 : 0, cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const kind = s => kinds.find(k => k[0] === s), city = s => cities.find(c => c[0] === s);
  const tile = s => { const k = kind(s); return k ? `<button type="button" class="pn-tile" data-k="${s}"><img src="/img/kinds/${s}.webp" alt="" width="72" height="72" loading="lazy" decoding="async"><span>${cap(w.call[s] ?? k[1 + i])}</span></button>` : ""; };
  return `<div class="gv-w pn" data-plan data-l="${i}" data-hant="${hant ? 1 : 0}" data-w='${attr(w)}' data-leads='${attr(leads)}' data-first='${attr({ kinds: FIRST_KINDS, cities: FIRST_CITIES[l], us: cities.filter(c => c[5] === "United States").map(c => c[0]) })}' data-desk="/desk.js" data-desk-css="/desk.css" data-papers='${attr(Object.fromEntries(Object.entries(papers).map(([k, v]) => [k, v[i]])))}'>
<header class="pn-head"><h1 data-h tabindex="-1">${w.askKind}</h1><p class="pn-sub" data-sub hidden></p><p class="pn-miss" data-miss hidden><a class="gv-btn" data-draw href="/app/">${w.ask}</a></p></header>
<section class="pn-ask" data-ask>
<div class="pn-tiles" data-tiles>${FIRST_KINDS.map(tile).join("")}<button type="button" class="pn-tile pn-tile-m" data-more><span>${w.more}</span></button></div>
<p class="pn-else"><a href="${hant ? "/zh-hant" : zh ? "/zh" : ""}/ask">${w.else}</a></p>
<div class="pn-where" data-where hidden><label class="pn-find"><span class="gv-sr">${w.find}</span><input type="search" data-find placeholder="${w.find}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="search"></label><div class="pn-chips" data-chips>${FIRST_CITIES[l].map(s => { const c = city(s); return c ? `<button type="button" data-c="${s}">${c[1 + i]}</button>` : ""; }).join("")}</div><p class="pn-none" data-none hidden></p></div>
</section>
<aside class="pn-card" data-card hidden>
<div class="pn-pic"><canvas data-pic width="864" height="864" role="img" aria-label=""></canvas><span class="pn-render">${w.render}</span></div>
<p class="pn-guest" data-guest hidden><span data-guest-t></span><button type="button" class="gv-btn" data-own>${w.own}</button></p>
<div class="pn-mine" data-mine>
<div class="pn-nr"><label class="pn-name"><span class="gv-sr">${w.nameL}</span><input data-name maxlength="40" placeholder="${w.name}" autocomplete="organization" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label><button type="button" class="gv-btn pn-send" data-send>${SEND}<span>${w.send}</span></button></div>
<div class="pn-look"><div class="pn-colors" role="radiogroup" aria-label="${w.colorL}" data-colors></div><label class="pn-when"><span>${w.whenL}</span><select data-when><option value="">${w.soon}</option></select></label></div>
</div>
<div class="pn-acts"><button type="button" class="gv-btn" data-once="" hidden>${w.oncego}</button><a class="gv-btn gv-ghost pn-hire" data-hire data-offer href="/start?lang=${l}${hant ? "#script=hant" : ""}">${w.offer}</a></div>
</aside>
<section class="pn-list" data-list hidden aria-labelledby="pn-lh"><div class="pn-once" data-oncec hidden><img src="/media/plan/once.webp" alt="" width="300" height="232" loading="lazy" decoding="async"><div><h2>${w.once}</h2><p data-oncep></p><button type="button" class="gv-btn" data-once="">${w.oncego}</button></div></div><header><h2 id="pn-lh">${w.list}</h2><p data-count role="status"></p></header><ol data-rows></ol><h3 class="pn-after" data-after hidden>${w.after}</h3><ol data-later hidden></ol>
<p class="pn-src" data-src></p>
<div class="pn-any" data-any hidden><h2>${w.any}</h2><p data-anyp></p><label class="pn-find"><span class="gv-sr">${w.anyL}</span><input data-anyq placeholder="${w.anyq}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label><ol data-anyr></ol><p class="pn-src" data-anyn role="status" hidden></p></div></section>
<section class="pn-end" data-end hidden>
<div class="pn-offer"><h2 data-offer>${w.offer}</h2><p data-offerp>${w.offerp}</p><a class="gv-btn" data-hire data-offer href="/start?lang=${l}${hant ? "#script=hant" : ""}">${w.offer}</a><small>${w.price}</small></div>
<form class="pn-keep" data-keep novalidate><h2>${w.keep}</h2><p>${w.keepp}</p><div class="pn-kr"><label><span class="gv-sr">${w.keepL}</span><input data-contact placeholder="${w.keepL}" autocomplete="email" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="160" enterkeyhint="send"></label><button type="submit" class="gv-btn gv-ghost">${w.keepb}</button></div><p class="pn-said" data-said role="status" hidden></p></form>
</section>
<dialog class="pn-sheet" data-sheet aria-labelledby="pn-sh"><button type="button" class="pn-x" data-close aria-label="${w.close}">${X}</button><div class="pn-shin"><h2 id="pn-sh" data-sheet-h></h2><img data-poster alt="" width="1080" height="1440"><div class="pn-ways"><p class="pn-hold" data-hold hidden>${w.hold}</p><button type="button" class="gv-btn" data-way="pic" autofocus>${w.pic}</button><button type="button" class="gv-btn gv-ghost" data-way="link">${w.link}</button><button type="button" class="gv-btn gv-ghost" data-way="print">${w.print}</button></div></div></dialog>
</div>
<div class="pn-bar" data-bar aria-hidden="true"><p data-bar-n></p><button type="button" class="gv-btn gv-ghost" data-send tabindex="-1" aria-label="${w.send}">${SEND}</button><button type="button" class="gv-btn" data-once="" tabindex="-1" hidden>${w.oncego}</button><a class="gv-btn" data-hire href="/start?lang=${l}${hant ? "#script=hant" : ""}" tabindex="-1">${w.hire}</a></div>`;
}
