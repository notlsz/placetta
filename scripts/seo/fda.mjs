/* /fda-renewal: the FDA's food facility registration renewal, sold in one tap (the founder, 2026-12-23: "first goal is
   $20-100"; src/services/sell.ts holds the price and the dates, supabase/functions/service the order). Every registered
   food facility renews by December 31, 2026; this page says what that is, that the FDA charges nothing and that anyone
   can do it alone, and what $99 buys. Built by scripts/seo/build.mjs in English, Simplified and Traditional Chinese.

   Every fact is the FDA's own, read 2026-12-23:
     the window, "considered expired and will be removed from your account", the DUNS number:
       https://www.fda.gov/food/online-registration-food-facilities/food-facility-registration-user-guide-biennial-registration-renewal
     who renews ("manufactures, processes, packs, or holds food"), no fee, submitted electronically:
       https://www.fda.gov/food/hfp-constituent-updates/fda-reminds-food-facilities-biennial-renewal-requirements
     registered before October 1: renew too:
       https://www.fda.gov/animal-veterinary/animal-food-feeds/animal-food-facility-registration-and-qualified-facility-attestation-frequently-asked-questions
     restaurants and retail food stores are exempt: the registry's fda-ffr (src/forms/registry.ts).
   What others charge ($100 to $600 for a facility in the United States) was read the same day on four services' own
   pages; none is named (the founder, 2026-12-11: "competitor" or "others"). */
export const FDA = { usd: 99, max: 20, deadline: "2027-01-01T04:59:00Z", ordersUntil: "2026-12-31T17:00:00Z", others: [100, 600] };
export const FDA_PATHS = { en: "/fda-renewal", zh: "/zh/fda-renewal", hant: "/zh-hant/fda-renewal" };
const GUIDE = "https://www.fda.gov/food/online-registration-food-facilities/food-facility-registration-user-guide-biennial-registration-renewal";
const REMINDER = "https://www.fda.gov/food/hfp-constituent-updates/fda-reminds-food-facilities-biennial-renewal-requirements";

export const FDA_META = {
  title: { en: "FDA Food Facility Registration Renewal 2026, Filed for You: $99 | Placetta", zh: "FDA 食品设施注册 2026 年续期：12 月 31 日截止，代办 99 美元｜快哉 Placetta" },
  desc: { en: "Every FDA-registered food facility must renew by December 31, 2026. Placetta checks your DUNS number, prepares every line, and submits after you approve. $99 a facility. The FDA charges nothing.",
    zh: "所有在 FDA 注册的食品设施须在 2026 年 12 月 31 日前续期。快哉核对邓白氏编码、准备每一项内容，经您确认后提交。每处设施 99 美元，FDA 不收任何费用。" },
};

const T = {
  en: {
    eye: "FDA food facility registration",
    h1: "Renew before December\u00a031, or it expires",
    lead: "Every registered food facility has to renew this year. We check it, prepare it, and submit it when you say yes.",
    left: "days left", leftOne: "day left", last: "Last day", until: "FDA deadline: December\u00a031, 11:59\u00a0PM\u00a0Eastern",
    qty: "Facilities", fewer: "One fewer", more: "One more", pay: "Renew for", back: "Your fee back in full if we can't submit it in time.",
    closed: "Orders for the 2026 renewal are closed. If your registration has expired, we can help you register again.", closedBtn: "Write to us",
    freeH: "The FDA charges nothing for this", free: `You can renew by yourself, free, on the FDA's site. <a href="${GUIDE}" rel="noopener">Read the FDA's steps</a>. We're a private company and aren't connected with the FDA. What you pay us for is having it done, checked, before the date.`,
    getH: "What $99 gets you",
    get: [["We check it first", "Your DUNS number has to carry the same name and address as your registration. We compare them before anything goes in."],
      ["You approve every line", "You see the whole renewal first. Then, on a short call, you sign in to the FDA's site yourself and it goes in when you say yes. We never take your password."],
      ["You keep the proof", "The FDA's confirmation comes to you the day it's submitted."]],
    haveH: "Have these at hand",
    have: [["Registration number", "11 digits, from the FDA's confirmation."], ["DUNS number", "9 digits, for that same address."], ["What has changed", "A new name, address, contact or product since you last renewed."], ["Your U.S. agent", "Only if the facility is outside the United States."]],
    faqH: "Questions",
    faq: [
      ["Who has to renew?", `Any facility registered with the FDA because it makes, processes, packs or holds food for people or animals in the United States, wherever in the world it is. That includes importers' warehouses. Restaurants and retail food stores don't register. <a href="${REMINDER}" rel="noopener">The FDA's reminder</a>.`],
      ["I registered or updated it this year. Do I still renew?", "If you registered before October 1, yes. An update isn't a renewal: it has to be done on its own."],
      ["What happens if I miss it?", "The FDA considers the registration expired and removes it from your account. The facility then has to register again, and food from a facility abroad that isn't registered can be held at the port."],
      ["I don't have a DUNS number.", "Ask Dun & Bradstreet for one today: the renewal needs it, and getting one can take time. Tell us, and we'll say honestly whether there's still time before you pay."],
      ["What do others charge?", `Between $${FDA.others[0]} and $${FDA.others[1]} for one facility in the United States, from the prices four services publish (read December 23, 2026).`],
      ["Can you be our U.S. agent?", "Ask us. It's a separate yearly service, and it isn't part of the $99."],
    ],
    end: "It takes two minutes to start",
  },
  zh: {
    eye: "FDA 食品设施注册",
    h1: "12\u00a0月\u00a031\u00a0日前<wbr>不续期，<wbr>注册即失效",
    lead: "所有已注册的食品设施今年都必须续期。我们先核对，再准备，您点头后提交。",
    left: "天后截止", leftOne: "天后截止", last: "最后一天", until: "FDA 截止时间：12 月 31 日晚 11:59（美国东部时间）",
    qty: "设施数量", fewer: "减少一处", more: "增加一处", pay: "立即续期", back: "如无法按时提交，服务费全额退还。",
    closed: "2026 年续期订单已截止。如注册已失效，我们可以协助您重新注册。", closedBtn: "联系我们",
    freeH: "FDA 对续期不收任何费用", free: `您可以在 FDA 官网免费自行办理。<a href="${GUIDE}" rel="noopener">查看 FDA 官方步骤</a>。快哉是私营公司，与 FDA 无隶属关系。您付费购买的，是有人替您核对无误、按时办完。`,
    getH: "99 美元包含什么",
    get: [["先核对", "邓白氏编码（DUNS）上的名称和地址必须与注册信息一致。提交之前，我们先逐一比对。"],
      ["每一项由您确认", "整份续期内容先发给您过目。随后在一次简短通话中，由您本人登录 FDA 网站，您点头后提交。我们从不索取您的密码。"],
      ["凭证归您保存", "提交当天，FDA 的确认信息即发给您。"]],
    haveH: "请准备好",
    have: [["注册号", "11 位数字，见 FDA 的确认信息。"], ["邓白氏编码", "9 位数字，须对应同一地址。"], ["有何变更", "上次续期以来名称、地址、联系人或产品的变化。"], ["美国代理人", "仅美国境外的设施需要。"]],
    faqH: "常见问题",
    faq: [
      ["谁必须续期？", `凡因生产、加工、包装或储存供美国人食用或动物食用的食品而在 FDA 注册的设施，无论位于世界何处，包括进口商的仓库。餐厅和零售食品店无需注册。<a href="${REMINDER}" rel="noopener">FDA 官方提醒</a>。`],
      ["今年刚注册或更新过，还要续期吗？", "10 月 1 日之前注册的，需要。更新信息不等于续期，续期须单独办理。"],
      ["错过了会怎样？", "FDA 视该注册为已失效，并从您的账户中移除。设施须重新注册；境外未注册设施的食品到港后可能被扣留。"],
      ["我没有邓白氏编码。", "请今天就向邓白氏申请：续期必须提供，而办理需要时间。先告诉我们，付款之前我们会如实说明是否来得及。"],
      ["其他机构收多少？", `一处美国境内设施，四家服务机构的公开价格在 ${FDA.others[0]} 至 ${FDA.others[1]} 美元之间（2026 年 12 月 23 日查阅）。`],
      ["你们能做我们的美国代理人吗？", "可以咨询。这是另行按年计费的服务，不包含在 99 美元之内。"],
    ],
    end: "两分钟即可开始",
  },
};

const card = (l, i) => { const t = T[l]; return `<form class="fr-card" data-fda data-l="${l === "zh" ? 1 : 0}" data-deadline="${FDA.deadline}" data-until="${FDA.ordersUntil}" data-usd="${FDA.usd}" data-max="${FDA.max}"${i ? ` id="start-${l}"` : ""}>
<div class="fr-open" data-open>
<p class="fr-left"><b data-days></b><span data-left data-one="${t.leftOne}" data-last="${t.last}">${t.left}</span></p>
<p class="fr-until">${t.until}</p>
<div class="fr-qty"><span id="q${i}-${l}">${t.qty}</span><span class="fr-step"><button type="button" data-less aria-label="${t.fewer}">−</button><output data-qty aria-labelledby="q${i}-${l}">1</output><button type="button" data-more aria-label="${t.more}">+</button></span></div>
<button class="gv-btn fr-pay" type="submit"><span>${t.pay}</span><span data-total>$${FDA.usd}</span></button>
<p class="fr-err" data-err role="alert" hidden></p>
<p class="fr-back">${t.back}</p>
</div>
<div class="fr-closed" data-closed hidden><p>${t.closed}</p><a class="gv-btn" href="mailto:support@placetta.com?subject=FDA%20registration">${t.closedBtn}</a></div>
</form>`; };

export function fdaBody(l) {
  const t = T[l];
  return `<section class="gv-hero fr-hero"><div class="gv-w fr-two">
<div class="fr-say"><p class="gv-eye">${t.eye}</p>
<h1>${t.h1}</h1>
<p class="gv-lead">${t.lead}</p></div>
${card(l, 0)}
</div></section>
<section class="fr-sec"><div class="gv-w fr-honest"><h2>${t.freeH}</h2><p>${t.free}</p></div></section>
<section class="fr-sec"><div class="gv-w"><h2>${t.getH}</h2>
<div class="fr-3">${t.get.map(([h, p], i) => `<div><b class="fr-n" aria-hidden="true">${i + 1}</b><h3>${h}</h3><p>${p}</p></div>`).join("")}</div></div></section>
<section class="fr-sec"><div class="gv-w"><h2>${t.haveH}</h2>
<dl class="fr-have">${t.have.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join("")}</dl></div></section>
<section class="fr-sec"><div class="gv-w"><h2>${t.faqH}</h2>
<div class="fr-faq">${t.faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></div></section>
<section class="fr-sec fr-end"><div class="gv-w fr-two"><h2>${t.end}</h2>${card(l, 1)}</div></section>`;
}
/** The questions as the page prints them, for search and answer engines. */
export const fdaFaq = l => T[l].faq.map(([q, a]) => [q, a.replace(/<[^>]+>/g, "")]);

/* the thank-you page: the order read back, then the facilities, then what has to be settled first (site/fda-renewal.js) */
const TH = {
  en: { h: "Paid. Now tell us which facility", wait: "Confirming your payment", none: "We can't find this order yet. If you paid, refresh in a minute, or write to support@placetta.com.", order: "Order", paid: "Paid",
    note: "Two minutes. Leave out what you don't have at hand, and never write a password or PIN here.",
    who: "Who we talk to", contact: "Your name", email: "Email", phone: "Phone or WeChat (optional)", fac: "Facility", name: "Name, as registered", address: "Street address, city, state, country", number: "FDA registration number, 11 digits", duns: "DUNS number, 9 digits",
    abroad: "It's outside the United States", agent: "Your U.S. agent: name and phone", changed: "Anything changed since you last renewed?", add: "Add a facility",
    auth: "I own or run this facility, or I'm authorized to renew its registration. Placetta may submit the renewal once I approve it.", send: "Send",
    doneH: "We have it", done: "We write to you with every line of the renewal. It's submitted after you say yes.", first: "To settle first", help: "Questions about this order", err: "That didn't go through. Try again." },
  zh: { h: "已付款，请告诉我们是哪处设施", wait: "正在确认付款", none: "暂时找不到这笔订单。如已付款，请一分钟后刷新，或写信至 support@placetta.com。", order: "订单", paid: "已付",
    note: "约两分钟。手边没有的可以留空，请勿在此填写密码或 PIN 码。",
    who: "联系人", contact: "您的姓名", email: "邮箱", phone: "电话或微信（选填）", fac: "设施", name: "注册名称", address: "街道地址、城市、州/省、国家", number: "FDA 注册号，11 位", duns: "邓白氏编码，9 位",
    abroad: "位于美国境外", agent: "美国代理人：姓名和电话", changed: "上次续期以来有何变更？", add: "再加一处设施",
    auth: "我是该设施的所有人或经营者，或已获授权办理其注册续期。经我确认后，快哉可代为提交续期。", send: "发送",
    doneH: "已收到", done: "我们会把续期内容逐项发给您，您点头后提交。", first: "需先处理", help: "咨询此订单", err: "没有发送成功，请再试一次。" },
};
export function fdaThanks(l) {
  const t = TH[l], f = (name, label, attrs = "", wide = false) => `<label class="fr-f${wide ? " fr-wide" : ""}"><span>${label}</span><input name="${name}"${attrs}></label>`;
  return `<div class="gv-w fr-thanks" data-fda-thanks data-l="${l === "zh" ? 1 : 0}" data-none="${t.none}" data-err="${t.err}">
<h1>${t.h}</h1>
<p class="gv-lead" data-status role="status">${t.wait}</p>
<p class="fr-ref" data-order hidden><span>${t.order} <b data-ref></b></span><span>${t.paid} <b data-paid></b></span></p>
<form data-form hidden novalidate>
<p class="fr-note">${t.note}</p>
<fieldset><legend>${t.who}</legend>${f("contact", t.contact, ` autocomplete="name" required maxlength="120"`)}${f("email", t.email, ` type="email" autocomplete="email" required maxlength="200"`)}${f("phone", t.phone, ` type="tel" autocomplete="tel" maxlength="40"`, true)}</fieldset>
<div data-facs><fieldset data-fac><legend>${t.fac} <span data-i></span></legend>${f("name", t.name, ` autocomplete="organization" required maxlength="160"`, true)}${f("address", t.address, ` autocomplete="street-address" required maxlength="240"`, true)}${f("number", t.number, ` inputmode="numeric" maxlength="20"`)}${f("duns", t.duns, ` inputmode="numeric" maxlength="16"`)}<label class="fr-check fr-wide"><input type="checkbox" name="foreign"><span>${t.abroad}</span></label><div class="fr-wide" data-agent hidden>${f("agent", t.agent, ` maxlength="200"`, true)}</div>${f("changed", t.changed, ` maxlength="500"`, true)}</fieldset></div>
<button class="fr-add" type="button" data-add hidden>${t.add}</button>
<label class="fr-check"><input type="checkbox" name="authorized"><span>${t.auth}</span></label>
<p class="fr-err" data-ferr role="alert" hidden></p>
<button class="gv-btn fr-pay" type="submit">${t.send}</button>
</form>
<section data-done hidden><h2>${t.doneH}</h2><p class="gv-lead">${t.done}</p><div data-first hidden><h3>${t.first}</h3><ol class="fr-first" data-checks></ol></div></section>
<p class="fr-help"><a data-mail href="mailto:support@placetta.com">${t.help}</a></p>
</div>`;
}
