/* Placetta for nonprofits (site/nonprofits.html). The founder, 2026-12-25: "Make a page for nonprofits make page
   100,000x better." Built as /universities is: used, not read. A group says what it does, in which state, and what it is
   called; its name goes up on the board outside, and the filings that start it are listed with the fee and the official
   page each was read on. The states' filings are site/data/nonprofits.json (scripts/nonprofit-site.mjs, from the library
   the plans are made of); the federal steps below were read on irs.gov on 2026-12-25 (the user fee page was last
   reviewed on 2026-10-09, the state registration page on 2026-06-28).
   What is Odelia's to fill in and what is the board's own says so on each line: the plans prepare the state's formation
   and the EIN; the application for tax-exempt status is not one of the forms she fills in (src/forms/entityKinds.ts).
   The nonprofit rate is the one /visas charges: 25% off Placetta's fee, never the government's (src/visas/sell.ts NGO_OFF),
   for staff of a nonprofit, NGO or humanitarian organization, confirmed before anything is prepared and refunded in full
   if it can't be. No other price is promised: it is quoted in writing. */
import { book, OK, page1, picker, place, thing } from "./government.mjs";
import { choices, faqPart, nameBox, PIN, things } from "./universities.mjs";
export const IRS = {
  ein: ["https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number", "You never have to pay a fee for an EIN."],
  exempt: ["https://www.irs.gov/charities-non-profits/form-1023-and-1023-ez-amount-of-user-fee", "The user fee for Form 1023 is $600."],
  ask: ["https://www.irs.gov/charities-non-profits/charitable-organizations/charitable-solicitation-initial-state-registration", "Approximately 40 states have enacted charitable solicitation statutes."],
};
const T = {
  en: {
    eye: "Placetta for nonprofits", h1: "You do the good.<br>We do the paperwork.", lead: "Starting an organization, opening a pantry, sending a team abroad. Odelia, Placetta's AI agent, finds what each government asks for, fills it in, and files it when you say yes.",
    what: "What do you do?", ideas: [["pantry", "Food pantry"], ["thrift", "Thrift shop"], ["rescue", "Animal rescue"], ["run", "Charity run"], ["kids", "Kids' programs"], ["arts", "Arts and music"]],
    where: "Which state?", wherePh: "Your state", clear: "Clear", name: "What's it called?", namePh: "Neighbors' Table",
    proof: ["Every plan is free", "25% off our fee on your team's visas", "Nothing is filed without your yes"], art: "Illustration: a yellow community house with a red roof and a heart over the door, volunteers handing out food in the yard, and the group's name on the sign above them",
    papers: [["Nonprofit formation", "California Secretary of State"], ["Employer Identification Number", "Internal Revenue Service"], ["501(c)(3) status", "Internal Revenue Service"]],
    rs: "To start Neighbors' Table in California:", rsSub: "Each fee is the agency's own, from the page it's published on.",
    rows: [["Nonprofit formation", "California Secretary of State", "$30", "Odelia fills it in, and files it when you say yes."], ["Employer Identification Number", "Internal Revenue Service", "Free", "Odelia fills it in."], ["501(c)(3) status, Form 1023 or 1023-EZ", "Internal Revenue Service", "$600 or $275", "Your board applies, once the state has said yes."], ["Charity registration", "Your state's charity office", "Varies", "Where your state asks for it, before you ask for donations."]],
    save: "Save the picture", copy: "Copy the list for your board", ask: "Ask about the rest", src: "Source",
    tr: { h: "Sending a team abroad?", h2: "Our fee is 25% less for nonprofits.", p: "For staff of a nonprofit, an NGO or a humanitarian organization, traveling for its work. Name your organization when you pay. We confirm it before preparing anything, and refund the fee in full if we can't.", to: "Where to?", places: [["ke", "Kenya", "kenya", 29], ["tz", "Tanzania", "tanzania", 49], ["in", "India", "india", 39], ["kh", "Cambodia", "cambodia", 49], ["vn", "Vietnam", "vietnam", 39], ["id", "Indonesia", "indonesia", 39]],
      n: "People traveling", say: "Placetta's fee for 8 people to Kenya, at the nonprofit rate. The government's own fee is on top, paid to the government.", btn: "Start the visas", b2: "Check everyone's passport" },
    fo: { h: "What comes off your desk.", h2: "One place for all of it.", items: [["sprout", "Starting up", "The state's formation and your EIN, filled in for your board to sign.", "/guides/", "License guides"], ["house", "Opening a place", "What your city asks of a kitchen, a shop or an office, with the agency and the fee for each.", "/guides/", "Find your city"], ["calendar", "Staying current", "Renewals and annual reports on one calendar, prepared before they're due.", "/how-it-works", "How it works"], ["suitcase", "Trips together", "Add everyone's passport and see where none of you needs a visa.", "/together", "Where can we all go?"]] },
    faq: { h: "FAQ", qs: [["What does it cost?", "The plan is free. Visas are 25% off our published fee. For filings, renewals and everything else, tell us about your organization and we'll put a price in writing before anything is filed. Government fees go to the agency, at cost."],
      ["How much does it cost to start a nonprofit?", "The state charges to form it: $30 in California, $75 in New York, $25 in Texas. The EIN is free. The IRS charges $600 for Form 1023, or $275 for Form 1023-EZ if you qualify for the short one."],
      ["Does Odelia apply for our 501(c)(3) status?", "No. She fills in the state's formation and your EIN. Your board applies to the IRS for tax-exempt status after that, on Form 1023 or 1023-EZ."],
      ["Do we have to register before asking for donations?", "In many states, yes. The IRS says approximately 40 states have a law on charitable solicitation, and that they usually ask a charity to register before it asks residents to give. Ask us about yours."],
      ["Who gets the 25% off on visas?", "Staff of a nonprofit, an NGO or a humanitarian organization, traveling for its work. It's taken off Placetta's fee, never the government's."],
      ["Can volunteers travel on a visitor visa?", "For meetings, visits and conferences, usually. Hands-on work can need a different permit in some countries, paid or not: ask that country's embassy before you book."],
      ["Do you give legal or tax advice?", "No. We prepare and file what your board approves. For advice on your status, ask a lawyer or an accountant who works with nonprofits."]] },
    form: { h: "Three blanks. <span>A price in writing comes back.</span>", head: "Your organization", dear: "Dear Placetta,", say: "We're {org}.|Please help us with {pick}.|Please write to {email}.", alt: `Or email <a href="mailto:support@placetta.com?subject=Nonprofit">support@placetta.com</a>.`,
      blanks: { org: ["text", "organization", "your organization", "Neighbors' Table"], email: ["email", "email", "your email", "you@yourgroup.org"] }, pickCap: ["one of these", "choose one below"], trayL: "What do you need?",
      picks: [["start", "sprout", "Starting up", "starting up"], ["place", "house", "Opening a place", "opening a place"], ["renew", "calendar", "Staying current", "staying current"], ["event", "mic", "An event", "an event"], ["travel", "passport", "Visas for a team", "our team's visas"]],
      end: { seal: "Received", who: "Placetta", fin: "Thank you.", then: "We'll write to {email} with what your state and city ask for, and a price in writing.", again: "Write another" } },
    consent: "We'll only use this to reply. We never sell it.", submit: "Send it", msg: { sending: "Sending…", err: "That didn't go through. Please email support@placetta.com.", bad: "Fill in the red blanks, and it's ready to go." },
  },
  zh: {
    eye: "快哉公益版", h1: "你们做好事，<br>我们办手续", lead: "成立机构、开办食物银行、派团队出国。快哉的 AI 代理 Odelia 找出各级政府的要求，替你们填好，点头后再提交。",
    what: "你们做什么？", ideas: [["pantry", "食物银行"], ["thrift", "二手义卖"], ["rescue", "动物救助"], ["run", "义跑活动"], ["kids", "儿童项目"], ["arts", "艺术与音乐"]],
    where: "在哪个州？", wherePh: "选择州", clear: "清除", name: "叫什么名字？", namePh: "邻里餐桌",
    proof: ["每一份方案都免费", "团队签证服务费优惠 25%", "未经你们同意，绝不提交"], art: "示意图：红屋顶、门上有一颗心的黄色社区小屋，志愿者在院子里分发食物，身后的招牌上写着机构的名字",
    papers: [["非营利公司设立", "加州州务卿"], ["雇主识别号", "美国国税局"], ["501(c)(3) 免税资格", "美国国税局"]],
    rs: "在加州成立邻里餐桌：", rsSub: "每一项费用都来自该机构公布收费的网页。",
    rows: [["非营利公司设立", "加州州务卿", "30 美元", "由 Odelia 填写，你们同意后提交。"], ["雇主识别号（EIN）", "美国国税局", "免费", "由 Odelia 填写。"], ["501(c)(3) 免税资格，1023 或 1023-EZ 表", "美国国税局", "600 或 275 美元", "州政府批准后，由你们的理事会申请。"], ["慈善机构登记", "所在州的慈善主管部门", "视情况而定", "如所在州有要求，须在募捐之前办理。"]],
    save: "保存图片", copy: "复制清单给理事会", ask: "咨询其他事项", src: "出处",
    tr: { h: "要派团队出国？", h2: "服务费为你们优惠 25%。", p: "适用于非营利机构、NGO 或人道援助机构因工作出行的员工。付款时填写机构名称，我们核实后再开始准备；如无法核实，服务费全额退还。", to: "去哪里？", places: [["ke", "肯尼亚", "kenya", 29], ["tz", "坦桑尼亚", "tanzania", 49], ["in", "印度", "india", 39], ["kh", "柬埔寨", "cambodia", 49], ["vn", "越南", "vietnam", 39], ["id", "印度尼西亚", "indonesia", 39]],
      n: "出行人数", say: "8 人前往肯尼亚的快哉服务费（公益价）。政府费用另计，直接付给对方政府。", btn: "开始办理签证", b2: "看看每个人的护照" },
    fo: { h: "这些都不用你们操心。", h2: "全在一个地方办好。", items: [["sprout", "成立机构", "州政府的设立文件和雇主识别号都已填好，理事会签字即可。", "/guides/zh/", "许可指南"], ["house", "开办场所", "所在城市对厨房、店铺或办公室有哪些要求，每一项的机构和费用都列明。", "/guides/zh/", "查找您的城市"], ["calendar", "保持合规", "续期和年度报告都在一张日历上，到期前就已备好。", "/how-it-works", "如何运作"], ["suitcase", "一起出行", "加上每个人的护照，看看哪些地方大家都不用签证。", "/together", "我们能一起去哪？"]] },
    faq: { h: "常见问题", qs: [["要花多少钱？", "方案免费。签证服务费比公开价优惠 25%。其他申报、续期等事项，请介绍一下你们的机构，我们会在提交任何材料之前给出书面报价。政府费用按原价交给相应机构。"],
      ["成立一个非营利机构要多少钱？", "州政府收取设立费：加州 30 美元，纽约州 75 美元，德州 25 美元。雇主识别号免费。国税局对 1023 表收费 600 美元；符合条件、使用简表 1023-EZ 的，收费 275 美元。"],
      ["Odelia 会替我们申请 501(c)(3) 免税资格吗？", "不会。她填写州政府的设立文件和雇主识别号。之后由你们的理事会用 1023 或 1023-EZ 表向国税局申请免税资格。"],
      ["募捐之前必须先登记吗？", "很多州要求如此。国税局称，约有 40 个州制定了慈善募捐法，通常要求机构在向当地居民募捐前先登记。所在州的情况可以问我们。"],
      ["谁能享受签证 25% 的优惠？", "非营利机构、NGO 或人道援助机构因工作出行的员工。优惠的是快哉的服务费，不含政府费用。"],
      ["志愿者可以持访客签证出行吗？", "参加会议、参观和研讨通常可以。在一些国家，动手做事无论是否有报酬都可能需要另一种许可：订票前请先咨询该国使馆。"],
      ["你们提供法律或税务建议吗？", "不提供。我们准备并提交理事会批准的材料。关于机构资格，请咨询熟悉非营利机构的律师或会计师。"]] },
    form: { h: "填三个空，书面报价就会寄来。", head: "贵机构", dear: "快哉团队：", say: "我们是{org}，|想请你们帮忙{pick}。|请回信到{email}。", alt: `也可发邮件至 <a href="mailto:support@placetta.com?subject=Nonprofit">support@placetta.com</a>。`,
      blanks: { org: ["text", "organization", "你们的机构", "邻里餐桌"], email: ["email", "email", "你们的邮箱", "name@yourgroup.org"] }, pickCap: ["选一样", "在下面选"], trayL: "需要什么？",
      picks: [["start", "sprout", "成立机构", "成立机构"], ["place", "house", "开办场所", "开办场所"], ["renew", "calendar", "保持合规", "保持合规"], ["event", "mic", "举办活动", "举办活动"], ["travel", "passport", "团队签证", "办理团队签证"]],
      end: { seal: "收讫", who: "快哉", fin: "谢谢您。", then: "我们会发邮件到 {email}，告诉你们所在州和城市的要求，并附上书面报价。", again: "再写一封" } },
    consent: "这些信息只用于回信，绝不出售。", submit: "寄出", msg: { sending: "正在寄出…", err: "没有寄出去，请发邮件至 support@placetta.com。", bad: "把红线上的空填好，就能寄出了。" },
  },
};
export const npFaq = l => T[l].faq.qs;
export const npBody = (l, ca) => {
  const g = T[l], id = s => `${s}-${l}`, t = g.tr, links = [[ca.url, ca.q], IRS.ein, IRS.exempt, IRS.ask];
  return `<section class="pl pl-hero" data-np><div class="gv-w pl-hero-in">
<div class="pl-tx">
<p class="gv-eye">${g.eye}</p>
<h1>${g.h1}</h1>
<p class="gv-lead">${g.lead}</p>
<div class="of" data-plan id="${id("plan")}">
${choices({ legend: g.what, name: id("idea"), items: g.ideas })}
<div class="ch-2">
${picker({ id: id("at"), label: g.where, ph: g.wherePh, clear: g.clear, icon: PIN })}
${nameBox({ id: id("name"), label: g.name, ph: g.namePh })}
</div>
</div>
</div>
${place({ kind: "house", pic: "house-pantry", w: 1320, h: 1040, alt: g.art, name: g.namePh, papers: g.papers, load: ' fetchpriority="high"' })}
<ul class="gv-proof pl-proof">${g.proof.map(x => `<li>${OK}<span>${x}</span></li>`).join("")}</ul>
<div class="pl-wide rs" id="${id("filings")}">
<h2 class="rs-h" data-rs-h aria-live="polite">${g.rs}</h2>
<p class="rs-sub">${g.rsSub}</p>
<ol class="rs-list rs-4" data-rs>${g.rows.map(([a, b, fee, who], i) => `<li><i>${i + 1}</i><b>${a}</b><em>${fee}</em><span>${b}. <a href="${links[i][0]}" target="_blank" rel="noopener">${g.src}</a></span><span>${who}</span></li>`).join("")}</ol>
<div class="gv-ctas"><button type="button" class="gv-btn" data-rs-copy>${g.copy}</button><button type="button" class="gv-btn gv-ghost" data-rs-save>${g.save}</button><a class="gv-btn gv-ghost" href="#${id("ask")}">${g.ask}</a></div>
</div>
</div></section>
<section class="gv-sec pl" id="${id("travel")}"><div class="gv-w tr">
<div><h2>${t.h} <span class="m">${t.h2}</span></h2><p class="as-p">${t.p}</p><div class="gv-ctas"><a class="gv-btn" href="/visas/kenya" data-tr-go>${t.btn}</a><a class="gv-btn gv-ghost" href="/together">${t.b2}</a></div></div>
<div><fieldset class="ch tr-f"><legend>${t.to}</legend><div class="tr-to">${t.places.map(([c, n, s, v], i) => `<label><input type="radio" name="${id("to")}" value="${s}" data-tr data-fee="${v}"${i ? "" : " checked"}><span>${thing({ ke: "giraffe", tz: "kilimanjaro", in: "rickshaw", kh: "angkor", vn: "nonla", id: "boat" }[c], 320)}<b>${n}</b></span></label>`).join("")}</div></fieldset>
<label class="tr-n"><span>${t.n}</span><output data-tr-n>8</output><input class="pl-range" type="range" min="1" max="40" step="1" value="8" data-tr-p style="--p:17.9%"></label>
<p class="tr-big" aria-live="polite"><b data-tr-now>$176</b><s data-tr-was>$232</s></p><p class="tr-say" data-tr-say>${t.say}</p></div>
</div></section>
<section class="gv-sec pl" id="${id("desk")}"><div class="gv-w">
<div class="gv-head"><h2>${g.fo.h} <span class="m">${g.fo.h2}</span></h2></div>
${things(g.fo.items)}
</div></section>
${faqPart(id("faq"), g.faq.h, g.faq.qs)}
<section class="gv-sec pl bk-sec" id="${id("ask")}"><div class="gv-w">
${book({ attr: "data-np-form", id: id("bk"), ...g.form, art: page1({ kind: "house", pic: "house-pantry", w: 1320, h: 1040, name: g.namePh }), consent: g.consent, submit: g.submit, msg: g.msg })}
</div></section>`;
};
export const NP_META = { title: "Placetta for nonprofits", titleZh: "快哉公益版", desc: "What it takes to start a nonprofit in your state, with each fee and the official page it's on. Permits for a pantry, a thrift shop or an event, and 25% off our fee on your team's visas." };
