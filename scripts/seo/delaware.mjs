/* /delaware: what a Delaware corporation owes the state, counted both ways the law allows, and its annual report filled in
   for $99 (the founder, 2026-12-24: "figure out how we can actually make money and get our first order"). Every December the
   state sends each corporation a bill by the shares it's allowed to issue, $85,165 for the usual ten million, and most young
   companies owe $400. The count is free and needs no email; the $99 is for having the report filled in, ready to sign.
   Built by scripts/seo/build.mjs in English, Simplified and Traditional Chinese. The numbers are counted in the reader's
   own browser by src/services/delaware.ts (src/site/delaware.ts), the same file the checkout and its tests use.

   Every fact is the state's own, read 2026-12-24:
     both ways of counting, their minimums, "Use the method that results in the lesser tax":  corp.delaware.gov/frtaxcalc/
     March 1, online only, $50, $200 and 1.5% a month when late, the nature of the business:   corp.delaware.gov/paytaxes/
     who signs, every director listed, a saved session good for two weeks, notices in December:  corp.delaware.gov/faqs/
     part of a year, half for no business done, payments from $5,000:                          8 Del. C. §§ 503, 504
     an LLC: no report, $400 by June 1:                                       corp.delaware.gov/alt-entitytaxinstructions/

   The state warns companies about mail that looks like its own (corp.delaware.gov/consumeralert/). So this page says it's a
   private company's, that anyone can file alone and where, and nobody is ever mailed about it: people come to it. */
export const DE = { usd: 99, deadline: "2027-03-02T04:45:00Z", ordersUntil: "2027-02-26T17:00:00Z" };
export const DE_PATHS = { en: "/delaware", zh: "/zh/delaware", hant: "/zh-hant/delaware" };
const HOW = "https://corp.delaware.gov/paytaxes/", COUNT = "https://corp.delaware.gov/frtaxcalc/", LLC = "https://corp.delaware.gov/alt-entitytaxinstructions/";

export const DE_META = {
  title: { en: "Delaware Franchise Tax Calculator 2026: $85,165 or $400? | Placetta", zh: "特拉华州特许经营税计算器 2026：85,165 还是 400 美元？｜快哉 Placetta" },
  desc: { en: "Delaware bills a corporation with 10,000,000 shares $85,165. Counted the other way the law allows, it's often $400. Count yours free. We fill in the report, ready to sign, for $99.",
    zh: "授权 1,000 万股的公司，特拉华州账单为 85,165 美元；用法律允许的另一种方法计算，通常只需 400 美元。免费计算，99 美元代填年报，您核对后签署。" },
};

const T = {
  en: {
    eye: "Delaware franchise tax",
    h1: `Delaware's bill says $85,165. <span class="de-nb">You may owe $400.</span>`,
    lead: "The state bills by the shares a company may issue. The law lets you count a second way, and a young company with millions of shares usually owes far less.",
    a: "Shares authorized", i: "Shares issued", m: "Total assets", more: "More exact", par: "Par value a share", parHint: "Leave it empty if the stock has no par value.", formed: "Formed in 2026? The day",
    bill: "The state's bill", owe: "You owe", about: "You owe about", pay: "File it for", back: "Your $99 back in full if Delaware doesn't accept our number.",
    less: "{n} less than the bill. The state's $50 report fee is on top.", same: "The state's bill is already your lowest, so you could file this one yourself. The $50 report fee is on top.",
    needA: "Type how many shares the company is authorized to issue.", needI: "Type the shares issued and the total assets to count the second way.", tooMany: "Issued shares can't be more than authorized.",
    money: "${n}", free: "Counting is free, and stays in your browser.",
    fail: "The payment page didn't open. Try again. Nothing was charged.", soon: "Orders for this open within the hour. Nothing was charged.",
    closed: "Orders for the 2026 report are closed. You can still file it yourself on the state's site, by March\u00a01.", closedBtn: "Go to the state's site",
    freeH: "You can do this yourself", self: `Delaware's own site takes the report, and charges only the tax and its $50 fee. <a href="${HOW}" rel="noopener">Read the state's instructions</a>. We're a private company and aren't connected with the State of Delaware. What you pay us for is having it counted both ways, filled in, and ready to sign.`,
    getH: "What $99 gets you",
    get: [["We count it both ways", "By your shares and by your assets, from the numbers you give us, with your stock checked against the state's own record."],
      ["You read it on the state's site", "We fill in the whole report there and save it. You get the session number, open it, and read every line before you sign."],
      ["You pay Delaware, not us", "The tax and the $50 go from your own card or bank account straight to the state. We never see either."]],
    haveH: "Have these at hand",
    have: [["Shares authorized", "Every class, from the certificate of incorporation and its amendments."], ["Shares issued", "From the cap table: founders and investors, not options."], ["Total assets", "As on Form 1120, Schedule L, for the year that ended in 2026."], ["Directors", "Each one's name and address, and who signs."]],
    faqH: "Questions",
    faq: [
      ["When is it due?", "March 1, 2027, online only. After that the state adds a $200 penalty, and 1.5% a month on the tax and the penalty."],
      ["Why is the state's bill so high?", "It goes by the shares the company is allowed to issue, not by what it's worth. Ten million shares come to $85,165. The other way starts from total assets, and the least it comes to is $400."],
      ["Is the lower one allowed?", `Yes. Delaware's own page says to use the method that <a href="${COUNT}" rel="noopener">results in the lesser tax</a>. The bill shows the other one because the state doesn't have your assets until you report them.`],
      ["We're an LLC. Is this for us?", `No. A Delaware LLC files no annual report. It pays the state <a href="${LLC}" rel="noopener">a flat $400 by June 1</a>.`],
      ["We formed the company in 2026.", "You still file by March 1, and you owe only for the days it existed. Open \u201cMore exact\u201d and give the day."],
      ["We haven't done any business yet.", "The law halves the tax for any part of the year a corporation did none of the business it was formed for. Tell us once you've ordered and we'll show it in the report. The state may ask you to swear to it."],
      ["Ours comes to more than $5,000.", "Then Delaware expects it in payments: 40% by June 1, 20% by September 1, 20% by December 1 and the rest by March 1. Tell us what you've paid so far."],
      ["We do business in another state too.", "That state has its own report, its own tax, or both. The $99 covers Delaware."],
    ],
    end: "March 1 comes fast", endBtn: "Count yours",
  },
  zh: {
    eye: "特拉华州特许经营税",
    h1: "账单写着 85,165\u00a0美元，<wbr>您可能只需交 400\u00a0美元",
    lead: "特拉华州按授权股数寄账单。法律还允许另一种算法，股数以百万计的年轻公司通常少交很多。",
    a: "授权股数", i: "已发行股数", m: "总资产", more: "更精确", par: "每股面值", parHint: "股票无面值的，请留空。", formed: "2026 年成立？日期",
    bill: "该州的账单", owe: "您应缴", about: "您应缴约", pay: "代办年报", back: "如特拉华州不接受我们算出的税额，99 美元全额退还。",
    less: "比账单少{n}。该州另收 50 美元年报费。", same: "该州的账单已是最低，您完全可以自己申报。该州另收 50 美元年报费。",
    needA: "请填写公司的授权股数。", needI: "填写已发行股数和总资产，才能用第二种方法计算。", tooMany: "已发行股数不能超过授权股数。",
    money: " {n} 美元", free: "计算免费，数字只留在您的浏览器里。",
    fail: "没有打开付款页面，请再试一次。未收取任何费用。", soon: "本项服务将在一小时内开放下单，未收取任何费用。",
    closed: "2026 年度年报订单已截止。您仍可在 3 月 1 日前在该州官网自行申报。", closedBtn: "前往该州官网",
    freeH: "您可以自己办", self: `特拉华州官网即可提交年报，只收税款和 50 美元年报费。<a href="${HOW}" rel="noopener">查看该州官方说明</a>。快哉是私营公司，与特拉华州政府无隶属关系。您付费购买的，是有人用两种方法算好、填好，只等您签署。`,
    getH: "99 美元包含什么",
    get: [["两种方法都算", "按股数算一遍，按资产再算一遍，并将您的股本与该州的记录核对。"],
      ["您在该州官网核对", "我们在官网填好整份年报并保存，把会话编号发给您。您打开后逐项核对，再签署。"],
      ["款项直接付给特拉华州", "税款和 50 美元由您的银行卡或账户直接付给该州，我们看不到任何付款信息。"]],
    haveH: "请准备好",
    have: [["授权股数", "所有类别合计，见公司注册证书及其修正案。"], ["已发行股数", "见股权表：创始人和投资人的股份，不含期权。"], ["总资产", "2026 年结束的财年，1120 表附表 L 上的数字。"], ["董事", "每一位的姓名和地址，以及由谁签署。"]],
    faqH: "常见问题",
    faq: [
      ["什么时候截止？", "2027 年 3 月 1 日，只能在线提交。逾期该州加收 200 美元罚款，并对税款和罚款按每月 1.5% 计息。"],
      ["该州的账单为什么这么高？", "它按公司获准发行的股数计算，与公司价值无关。一千万股就是 85,165 美元。另一种方法从总资产算起，最低 400 美元。"],
      ["交较低的那个，合规吗？", `合规。特拉华州官网写明应采用<a href="${COUNT}" rel="noopener">税额较低的方法</a>。账单上是另一个数字，因为在您申报之前，该州并不知道公司的资产。`],
      ["我们是 LLC，适用吗？", `不适用。特拉华州的 LLC 无需提交年报，只需在 <a href="${LLC}" rel="noopener">6 月 1 日前缴纳 400 美元</a>。`],
      ["公司是 2026 年成立的。", "同样须在 3 月 1 日前申报，但只按存续天数缴税。请展开“更精确”，填写成立日期。"],
      ["公司还没开展业务。", "公司未从事其成立目的所列业务的期间，法律规定税额减半。下单后告诉我们，我们会在年报中注明，该州可能要求您出具宣誓书。"],
      ["我们的税额超过 5,000 美元。", "特拉华州要求分期预缴：6 月 1 日前 40%，9 月 1 日前 20%，12 月 1 日前 20%，其余在 3 月 1 日前缴清。请告诉我们已缴多少。"],
      ["我们在其他州也有业务。", "其他州有自己的年报、税款，或两者都有。99 美元只涵盖特拉华州。"],
    ],
    end: "3 月 1 日转眼就到", endBtn: "算一算",
  },
};

const box = (name, label, value, attrs = "", pre = "") => `<label class="de-row"><span>${label}</span><span class="de-in">${pre ? `<i aria-hidden="true">${pre}</i>` : ""}<input name="${name}" value="${value}" autocomplete="off"${attrs}></span></label>`;
const card = l => { const t = T[l]; return `<form class="fr-card de-card" id="count-${l}" data-de data-l="${l === "zh" ? 1 : 0}" data-until="${DE.ordersUntil}" data-usd="${DE.usd}" data-less="${t.less}" data-same="${t.same}" data-need-a="${t.needA}" data-need-i="${t.needI}" data-too-many="${t.tooMany}" data-owed="${t.owe}" data-about="${t.about}" data-money="${t.money}" data-fail="${t.fail}" data-soon="${t.soon}" novalidate>
<div class="de-nums">
${box("authorizedShares", t.a, "10,000,000", ` inputmode="text" maxlength="24"`)}
${box("issued", t.i, "8,000,000", ` inputmode="text" maxlength="24"`)}
${box("assets", t.m, "100,000", ` inputmode="text" maxlength="24"`, "$")}
<details class="de-more"><summary>${t.more}</summary>
${box("par", t.par, "0.0001", ` inputmode="decimal" maxlength="14"`, "$")}
<p class="de-hint">${t.parHint}</p>
${box("formed", t.formed, "", ` type="date" min="2026-01-02" max="2026-12-31"`)}
</details>
</div>
<div class="de-out" aria-live="polite">
<p class="de-bill"><span>${t.bill}</span><s class="off" data-bill>$85,165</s></p>
<p class="de-owe"><span data-owed>${t.owe}</span><b data-owe>$400</b></p>
<p class="de-say" data-say>${t.less.replace("{n}", () => t.money.replace("{n}", "84,765"))}</p>
</div>
<div data-open>
<button class="gv-btn fr-pay" type="button" data-pay><span>${t.pay}</span><span>$${DE.usd}</span></button>
<p class="fr-err" data-err role="alert" hidden></p>
<p class="fr-back">${t.back}</p>
<p class="fr-instead">${t.free}</p>
</div>
<div class="fr-closed" data-closed hidden><p>${t.closed}</p><a class="gv-btn" href="${HOW}" rel="noopener">${t.closedBtn}</a></div>
</form>`; };

export function deBody(l) {
  const t = T[l];
  return `<section class="gv-hero fr-hero"><div class="gv-w fr-two">
<div class="fr-say de-hero"><p class="gv-eye">${t.eye}</p>
<h1>${t.h1}</h1>
<p class="gv-lead">${t.lead}</p></div>
${card(l)}
</div></section>
<section class="fr-sec"><div class="gv-w fr-honest"><h2>${t.freeH}</h2><p>${t.self}</p></div></section>
<section class="fr-sec"><div class="gv-w"><h2>${t.getH}</h2>
<div class="fr-3">${t.get.map(([h, p], i) => `<div><b class="fr-n" aria-hidden="true">${i + 1}</b><h3>${h}</h3><p>${p}</p></div>`).join("")}</div></div></section>
<section class="fr-sec"><div class="gv-w"><h2>${t.haveH}</h2>
<dl class="fr-have">${t.have.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join("")}</dl></div></section>
<section class="fr-sec"><div class="gv-w"><h2>${t.faqH}</h2>
<div class="fr-faq">${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></section>
<section class="fr-sec fr-end"><div class="gv-w de-end"><h2>${t.end}</h2><a class="gv-btn" href="#count-${l}">${t.endBtn}</a></div></section>`;
}
/** The questions as the page prints them, for search and answer engines. */
export const deFaq = l => T[l].faq.map(([q, a]) => [q, a.replace(/<[^>]+>/g, "")]);

/* the thank-you page: the order read back, then the company, then what has to be settled first (src/site/delaware.ts). The
   numbers typed into the count are already in it. */
const TH = {
  en: { h: "Paid. Now tell us about the company", wait: "Confirming your payment", none: "We can't find this order yet. If you paid, refresh in a minute, or write to support@placetta.com.", order: "Order", paid: "Paid",
    note: "Three minutes. Leave out what you don't have at hand, and never write a password, a card number or a Social Security number here.",
    who: "Who we talk to", contact: "Your name", email: "Email", phone: "Phone or WeChat (optional)",
    co: "The company", company: "Name, as on its certificate of incorporation", file: "Delaware file number (optional)", does: "What it does, in a few words", address: "Main address: street, city, state, country",
    nums: "Its numbers", a: "Shares authorized, every class", i: "Shares issued", m: "Total assets, in dollars", par: "Par value a share", noPar: "The stock has no par value", formed: "Formed in 2026? The day", changed: "Did the stock change in 2026? What and when (optional)",
    on: "Who's on the report", directors: "Every director, one to a line: name and address", signer: "Who signs: name, title and address",
    auth: "I'm an officer or director of this company, or one has authorized me to order this.", send: "Send",
    doneH: "We have it", done: "Within 3 business days of having your numbers, we write to you with the state's session number. You read it, sign it and pay Delaware there.", first: "To settle first", help: "Questions about this order", err: "That didn't go through. Try again." },
  zh: { h: "已付款，请填写公司信息", wait: "正在确认付款", none: "暂时找不到这笔订单。如已付款，请一分钟后刷新，或写信至 support@placetta.com。", order: "订单", paid: "已付",
    note: "约三分钟。手边没有的可以留空，请勿在此填写密码、银行卡号或社会安全号码。",
    who: "联系人", contact: "您的姓名", email: "邮箱", phone: "电话或微信（选填）",
    co: "公司", company: "公司名称，与注册证书一致", file: "特拉华州档案号（选填）", does: "业务简述", address: "主要地址：街道、城市、州/省、国家",
    nums: "公司的数字", a: "授权股数，所有类别合计", i: "已发行股数", m: "总资产（美元）", par: "每股面值", noPar: "股票无面值", formed: "2026 年成立？日期", changed: "2026 年股本有变更吗？内容和时间（选填）",
    on: "年报上的人员", directors: "每一位董事，每行一位：姓名和地址", signer: "签署人：姓名、职务和地址",
    auth: "我是该公司的高管或董事，或已获其授权下单。", send: "发送",
    doneH: "已收到", done: "收齐数字后 3 个工作日内，我们会把该州的会话编号发给您，由您在官网核对、签署并向特拉华州付款。", first: "需先处理", help: "咨询此订单", err: "没有发送成功，请再试一次。" },
};
export function deThanks(l) {
  const t = TH[l], f = (name, label, attrs = "", wide = false) => `<label class="fr-f${wide ? " fr-wide" : ""}"><span>${label}</span><input name="${name}"${attrs}></label>`;
  return `<div class="gv-w fr-thanks" data-de-thanks data-l="${l === "zh" ? 1 : 0}" data-none="${t.none}" data-err="${t.err}">
<h1>${t.h}</h1>
<p class="gv-lead" data-status role="status">${t.wait}</p>
<p class="fr-ref" data-order hidden><span>${t.order} <b data-ref></b></span><span>${t.paid} <b data-paid></b></span></p>
<form data-form hidden novalidate>
<p class="fr-note">${t.note}</p>
<fieldset><legend>${t.who}</legend>${f("contact", t.contact, ` autocomplete="name" required maxlength="120"`)}${f("email", t.email, ` type="email" autocomplete="email" required maxlength="200"`)}${f("phone", t.phone, ` type="tel" autocomplete="tel" maxlength="40"`, true)}</fieldset>
<fieldset><legend>${t.co}</legend>${f("company", t.company, ` autocomplete="organization" required maxlength="200"`, true)}${f("does", t.does, ` required maxlength="300"`)}${f("file", t.file, ` inputmode="numeric" maxlength="12"`)}${f("address", t.address, ` autocomplete="street-address" required maxlength="300"`, true)}</fieldset>
<fieldset><legend>${t.nums}</legend>${f("authorizedShares", t.a, ` maxlength="24"`)}${f("issued", t.i, ` maxlength="24"`)}${f("assets", t.m, ` maxlength="24"`)}${f("formed", t.formed, ` type="date" min="2026-01-02" max="2026-12-31"`)}${f("par", t.par, ` inputmode="decimal" maxlength="14"`)}<label class="fr-check de-nopar"><input type="checkbox" name="noPar"><span>${t.noPar}</span></label>${f("changed", t.changed, ` maxlength="500"`, true)}</fieldset>
<fieldset><legend>${t.on}</legend><label class="fr-f fr-wide"><span>${t.directors}</span><textarea name="directors" rows="4" maxlength="4000"></textarea></label>${f("signer", t.signer, ` maxlength="400"`, true)}</fieldset>
<label class="fr-check"><input type="checkbox" name="authorized"><span>${t.auth}</span></label>
<p class="fr-err" data-ferr role="alert" hidden></p>
<button class="gv-btn fr-pay" type="submit">${t.send}</button>
</form>
<section data-done hidden><h2>${t.doneH}</h2><p class="gv-lead">${t.done}</p><div data-first hidden><h3>${t.first}</h3><ol class="fr-first" data-checks></ol></div></section>
<p class="fr-help"><a data-mail href="mailto:support@placetta.com">${t.help}</a></p>
</div>`;
}
