/* The referral page (/refer) and the gift card pages (/giftcards, /giftcards/thanks), in English and Chinese. Every
   number here is one of src/rewards.ts's, written out because this generator runs as plain Node; scripts/rewards-test.ts
   reads the built pages and fails when a number here and there differ. Styles: site/government.css, then
   site/rewards.css; behaviour: site/rewards.js. Layout copied from Airbnb's refer and gift card pages (the founder's
   screenshots, 2026-12-17): one 3D picture, one large line, the range, one button; no words or art of theirs. */

const N = { cashPerStore: 100, cashMax: 1000, licenseCash: 25, travelOff: 15, travelCash: 15, travelMin: 50, travelMaxYear: 500,
  govMonths: 3, govMonthsMax: 12, pilotUsd: 9500, hold: 60, giftMin: 25, giftMax: 5000, amounts: [50, 100, 250, 500, 1000] };
const usd = n => "$" + n.toLocaleString("en-US");
const img = (k, alt = "") => `<img class="rw-emo" src="/img/rewards/${k}.webp" alt="${alt}" width="120" height="120" decoding="async">`;

/* ---------------------------------------------------------------- /refer */
const REFER = {
  en: {
    tabs: [["biz", "Businesses"], ["travel", "Travelers"], ["gov", "Governments"]],
    share: "Share your referral link", copy: "Copy link", signin: "Sign in to get your link",
    biz: { emo: "store", h: "Refer a business, earn cash", range: `Earn ${usd(N.cashPerStore)} to ${usd(N.cashMax)} for each business that opens with Placetta.`,
      also: [`${usd(N.cashPerStore)} for each store they put on the plan`, "A month free for you, a month free for them"],
      steps: [["Share your link", "Send it to a business opening a store, a restaurant or a second location."],
        ["They open with Placetta", "They get a month free on the store plan for each store, up to ten, after their first payment."],
        ["You get paid", `${usd(N.cashPerStore)} for each store they put on the plan, up to ${usd(N.cashMax)}, plus a month free on your own plan. Paid ${N.hold} days after their first payment.`]],
      fine: [`A business that pays only for licenses earns you ${usd(N.licenseCash)} for each one approved, up to ${usd(N.cashMax)}. On month-to-month, cash is paid after their third month.`,
        "Their workspace must be new, made within 90 days of opening your link, and not yours. Partners keep their own terms."] },
    travel: { emo: "luggage", h: "Refer a traveler, earn cash", range: `Give ${usd(N.travelOff)} off their first visa, and get ${usd(N.travelCash)} when it's done.`,
      also: [`On visa orders of ${usd(N.travelMin)} or more`, `Up to ${usd(N.travelMaxYear)} a year`],
      steps: [["Share your link", "Send it to anyone with a trip coming up."], ["Their visa, prepared", `They get ${usd(N.travelOff)} off their first visa order, from the government's own form.`], ["You get paid", `${usd(N.travelCash)} once their order is paid and done, ${N.hold} days after they pay.`]],
      fine: ["One reward per traveler. A visa the government refuses still counts, as long as the order was paid and prepared."] },
    gov: { emo: "gov", h: "Refer an agency, extend your service", range: `Your agency gets ${N.govMonths} months of service at no charge for each agency that starts a pilot.`,
      also: ["The agency you refer adds a second permit type to its pilot at no charge", `Up to ${N.govMonthsMax} months`],
      steps: [["Introduce us", "Tell another permit office about your pilot, or send them this page."], ["They start a pilot", `A 90-day pilot at ${usd(N.pilotUsd)}, with a second permit type included at no charge.`], ["Your agency benefits", `${N.govMonths} more months of service, written into your agreement as a price term.`]],
      fine: ["Benefits go to agencies, never to people: no gift, payment or favor reaches any employee, under federal rules (5 CFR 2635.202) and the state and local rules like them. The same terms are offered to every agency, in writing."] },
    how: "How it works", terms: "The fine print",
  },
  zh: {
    tabs: [["biz", "企业"], ["travel", "旅行者"], ["gov", "政府机构"]],
    share: "分享您的推荐链接", copy: "复制链接", signin: "登录后获取链接",
    biz: { emo: "store", h: "推荐企业，赚取现金", range: `每推荐一家用快哉开店的企业，可得 ${N.cashPerStore} 至 ${N.cashMax.toLocaleString("en-US")} 美元。`,
      also: [`对方每开通一家门店，您得 ${N.cashPerStore} 美元`, "您免费一个月，对方也免费一个月"],
      steps: [["分享链接", "发给正在开店、开餐厅或开第二家分店的企业。"], ["对方用快哉开店", "首次付款后，对方每家门店的门店方案免费一个月，最多十家。"], ["您拿到奖励", `对方每开通一家门店您得 ${N.cashPerStore} 美元，最多 ${N.cashMax.toLocaleString("en-US")} 美元，另加您自己方案的一个月免费。对方首次付款 ${N.hold} 天后发放。`]],
      fine: [`对方只购买执照时，每获批一项您得 ${N.licenseCash} 美元，最多 ${N.cashMax.toLocaleString("en-US")} 美元。按月付费的，对方付满第三个月后发放现金。`, "对方的工作区须为新建，在打开您链接后 90 天内创建，且不是您自己的。合作伙伴另按其协议。"] },
    travel: { emo: "luggage", h: "推荐旅行者，赚取现金", range: `对方首次办签证立减 ${N.travelOff} 美元，办好后您得 ${N.travelCash} 美元。`,
      also: [`签证订单满 ${N.travelMin} 美元适用`, `每年最多 ${N.travelMaxYear} 美元`],
      steps: [["分享链接", "发给即将出行的任何人。"], ["替对方备好签证", `对方首个签证订单立减 ${N.travelOff} 美元，使用政府官方表格。`], ["您拿到奖励", `订单付款并办好后，您得 ${N.travelCash} 美元，于对方付款 ${N.hold} 天后发放。`]],
      fine: ["每位旅行者奖励一次。即使政府拒签，只要订单已付款并已备好，仍然计入。"] },
    gov: { emo: "gov", h: "推荐机构，延长服务", range: `每有一家机构开始试点，贵机构可免费获得 ${N.govMonths} 个月服务。`,
      also: ["被推荐的机构，试点免费增加第二种许可类型", `最多 ${N.govMonthsMax} 个月`],
      steps: [["介绍我们", "向其他许可办公室介绍您的试点，或把本页发给他们。"], ["对方开始试点", `90 天试点，费用 ${N.pilotUsd.toLocaleString("en-US")} 美元，免费包含第二种许可类型。`], ["贵机构受益", `再获 ${N.govMonths} 个月服务，作为价格条款写入贵机构的协议。`]],
      fine: ["福利只给机构，绝不给个人：依照联邦规定（5 CFR 2635.202）及各州和地方的同类规定，任何员工都不会收到礼物、款项或好处。所有机构适用同一书面条款。"] },
    how: "如何运作", terms: "细则",
  },
};

export function referBody(l) {
  const v = REFER[l];
  const panel = ([k]) => {
    const p = v[k];
    return `<section class="rw-panel" data-panel="${k}"${k === "biz" ? "" : " hidden"} aria-labelledby="rw-h-${k}-${l}">
<div class="rw-hero">${img(p.emo)}
<h1 id="rw-h-${k}-${l}">${p.h}</h1>
<p class="rw-range">${p.range}</p>
<ul class="rw-also">${p.also.map(x => `<li>${x}</li>`).join("")}</ul>
${k === "gov" ? `<a class="gv-btn rw-go" href="/government.html">${l === "zh" ? "介绍一家机构" : "Introduce an agency"}</a>`
  : `<a class="gv-btn rw-go" href="/app/settings/billing" data-share="${k}">${v.share}</a>`}
</div>
<h2 class="rw-h2">${v.how}</h2>
<ol class="rw-steps">${p.steps.map(([h, t], i) => `<li><b>${i + 1}</b><h3>${h}</h3><p>${t}</p></li>`).join("")}</ol>
<details class="rw-fine"><summary>${v.terms}</summary>${p.fine.map(x => `<p>${x}</p>`).join("")}</details>
</section>`;
  };
  return `<div class="rw" data-refer>
<div class="rw-top"><div class="rw-tabs" role="tablist">${v.tabs.map(([k, t], i) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${i === 0}">${t}</button>`).join("")}</div></div>
${v.tabs.map(panel).join("\n")}
</div>`;
}

/* ---------------------------------------------------------------- /giftcards */
const GIFT = {
  en: { h: "Placetta gift cards", lead: "Give someone their grand opening. A license, a permit, a visa, a year of the store plan: it pays for all of it.",
    buy: "Buy a gift card", pick: "Pick a design", amount: "Amount", other: "Other amount", to: "To", from: "From", msg: "A message", email: "Your email, for the receipt",
    toPh: "Mei", fromPh: "Your name", msgPh: "Congratulations on the new store", total: "Total", pay: "Continue to payment", busy: "One moment",
    note: "Paid securely with Stripe. The code appears right after you pay.",
    designs: [["open", "Grand opening"], ["travel", "Bon voyage"], ["thanks", "Thank you"], ["party", "Congratulations"]],
    uses: [["store", "Open a store", "The store plan and every license it needs"], ["plane", "Take a trip", "A visa, from the government's own form"], ["ticket", "Anything on Placetta", "Renewals, Odelia packs and partner services"]],
    how: "How it works", steps: [["Choose", "A design, an amount from $25 to $5,000, and a note."], ["Pay", "Securely, with Stripe. The code is yours at once."], ["Give", "Send the code, or print the card. They add it in Settings, Billing."]],
    terms: "The fine print", fine: ["Never expires. No fees of any kind.", "Pays for anything Placetta sells: the store plan, licenses and permits, renewals, visas, Odelia packs and the partner services sold on Placetta.", "Added to a Placetta account as credit, and used before any card is charged.", "Not reloadable, and not exchangeable for cash except where the law requires it.", "Agency fees are paid to the agency at cost; a gift card can cover them when Placetta pays them for you."],
    err: "Choose an amount from $25 to $5,000." },
  zh: { h: "快哉礼品卡", lead: "送对方一个开业大吉。执照、许可、签证、一整年的门店方案，都能用它支付。",
    buy: "购买礼品卡", pick: "选择卡面", amount: "金额", other: "其他金额", to: "送给", from: "来自", msg: "留言", email: "您的邮箱，用于接收收据",
    toPh: "美美", fromPh: "您的名字", msgPh: "恭喜新店开业", total: "合计", pay: "前往付款", busy: "请稍候",
    note: "通过 Stripe 安全付款。付款后立即显示卡号。",
    designs: [["open", "开业大吉"], ["travel", "一路顺风"], ["thanks", "谢谢你"], ["party", "恭喜"]],
    uses: [["store", "开一家店", "门店方案及所需的每一项执照"], ["plane", "出一趟门", "签证，使用政府官方表格"], ["ticket", "快哉上的一切", "续期、Odelia 加量包与合作伙伴服务"]],
    how: "如何运作", steps: [["选择", "卡面、25 至 5,000 美元的金额，以及一句留言。"], ["付款", "通过 Stripe 安全付款，卡号立即可用。"], ["送出", "发送卡号，或打印卡片。对方在“设置 > 账单”中兑换。"]],
    terms: "细则", fine: ["永不过期，没有任何费用。", "可用于快哉的任何服务：门店方案、执照与许可、续期、签证、Odelia 加量包，以及在快哉上销售的合作伙伴服务。", "兑换后作为余额存入快哉账户，扣款时优先使用。", "不可充值；除法律要求外，不可兑换现金。", "机构收取的官方费用按原价支付；由快哉代付时，可用礼品卡抵扣。"],
    err: "请选择 25 至 5,000 美元的金额。" },
};
const card = (design, amount, l, extra = "") => `<div class="gc-card" data-design="${design}"${extra}><span class="gc-brand">${l === "zh" ? "快哉" : "placetta"}</span>${img({ open: "store", travel: "plane", thanks: "gift", party: "party" }[design])}<span class="gc-amt" data-amt>${usd(amount)}</span></div>`;

export function giftBody(l) {
  const v = GIFT[l];
  return `<div class="gc" data-gift data-err="${v.err}" data-busy="${v.busy}">
<section class="gc-hero">
<div class="gc-hero-art">${card("open", 100, l)}</div>
<div class="gc-hero-tx"><h1>${v.h}</h1><p>${v.lead}</p><a class="gv-btn" href="#buy-${l}">${v.buy}</a></div>
</section>
<ul class="gc-uses">${v.uses.map(([k, h, t]) => `<li>${img(k)}<h2>${h}</h2><p>${t}</p></li>`).join("")}</ul>
<section class="gc-buy" id="buy-${l}">
<div class="gc-preview">${card("open", 100, l, " data-preview")}<p class="gc-note-to" data-note></p></div>
<form class="gc-form" novalidate>
<fieldset><legend>${v.pick}</legend><div class="gc-designs">${v.designs.map(([k, t], i) => `<label class="gc-d" data-d="${k}"><input type="radio" name="design" value="${k}"${i === 0 ? " checked" : ""}>${img({ open: "store", travel: "plane", thanks: "gift", party: "party" }[k])}<span>${t}</span></label>`).join("")}</div></fieldset>
<fieldset><legend>${v.amount}</legend><div class="gc-amts">${N.amounts.map(a => `<label class="gc-a"><input type="radio" name="amt" value="${a}"${a === 100 ? " checked" : ""}><span>${usd(a)}</span></label>`).join("")}<label class="gc-a gc-other"><input type="radio" name="amt" value="other"><span>${v.other}</span></label></div>
<label class="gc-custom" hidden><span>$</span><input type="number" name="custom" inputmode="numeric" min="${N.giftMin}" max="${N.giftMax}" step="1" placeholder="200" aria-label="${v.other}"></label></fieldset>
<div class="gc-row"><label class="gc-f"><span>${v.to}</span><input name="to" maxlength="60" placeholder="${v.toPh}" autocomplete="off"></label><label class="gc-f"><span>${v.from}</span><input name="from" maxlength="60" placeholder="${v.fromPh}" autocomplete="name"></label></div>
<label class="gc-f"><span>${v.msg}</span><textarea name="message" maxlength="240" rows="2" placeholder="${v.msgPh}"></textarea></label>
<label class="gc-f"><span>${v.email}</span><input name="email" type="email" maxlength="200" autocomplete="email" placeholder="you@company.com"></label>
<div class="gc-pay"><p class="gc-total"><span>${v.total}</span><b data-total>${usd(100)}</b></p><button type="submit" class="gv-btn">${v.pay}</button></div>
<p class="gc-err" role="alert" hidden></p>
<p class="gc-note">${v.note}</p>
</form>
</section>
<h2 class="rw-h2">${v.how}</h2>
<ol class="rw-steps">${v.steps.map(([h, t], i) => `<li><b>${i + 1}</b><h3>${h}</h3><p>${t}</p></li>`).join("")}</ol>
<details class="rw-fine"><summary>${v.terms}</summary>${v.fine.map(x => `<p>${x}</p>`).join("")}</details>
</div>`;
}

export function giftThanksBody(l) {
  const zh = l === "zh";
  return `<div class="gc gc-thanks" data-gift-thanks data-wait="${zh ? "正在确认付款" : "Confirming your payment"}" data-none="${zh ? "还没找到这张卡。如果您已付款，请稍后刷新本页，或写信至 support@placetta.com。" : "We can't find this card yet. If you paid, refresh in a minute, or write to support@placetta.com."}" data-copied="${zh ? "已复制" : "Copied"}">
<div class="gc-preview">${card("open", 100, l, " data-preview")}</div>
<h1>${zh ? "礼品卡已备好" : "Your gift card is ready"}</h1>
<p class="gc-lead" data-status role="status">${zh ? "正在确认付款" : "Confirming your payment"}</p>
<div class="gc-code" hidden><code data-code></code><button type="button" class="gv-btn" data-copy>${zh ? "复制卡号" : "Copy code"}</button></div>
<p class="gc-note">${zh ? "对方在快哉的“设置 > 账单 > 兑换礼品卡”中输入卡号。永不过期，没有任何费用。" : "They enter the code in Placetta under Settings, Billing, Redeem a gift card. It never expires and has no fees."}</p>
</div>`;
}
