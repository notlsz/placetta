/* The pages that sell (the founder, 2026-12-21): /pricing and its Chinese twin, the Chinese services list, and the two
   wedge pages, opening a store in the USA and the US trademark, each in English and Chinese. Built by scripts/seo/build.mjs
   into real pages with their own canonical, hreflang for en, zh-Hans, zh-Hant and x-default, and a sitemap entry.

   Prices are the published ones (src/publishedPrices.ts, from site/landing.js): $149 a store a month, or $1,490 a store a
   year (two months free), $149 a license when approved, $999 for a liquor license, building plan review or import permit, $99 for a
   renewal outside the plan. The trademark prices are the founder's ($2,399 a class, $2,499 with a DBA) and depend on the
   partner US attorney: no partner firm has signed yet, so the pages never call the price guaranteed or name an attorney.
   The USPTO facts ($350 base fee a class; a US attorney for anyone domiciled outside the US) are the ones the answer guide
   cites (scripts/guides-answers.mts, us-trademark-for-chinese-companies, checked 2026-12-16).
   The US visa isn't sold (California's immigration consultant rules): L-1 is a link to free guidance only. */

export const TM = { class: 2399, dba: 2499, uspto: 350 };
const P = { store: 149, year: 1490, license: 149, complex: 999, renewal: 99 };
const usd = n => "$" + n.toLocaleString("en-US");
const usdZh = n => n.toLocaleString("en-US") + " 美元";

const TM_GUIDE = { en: "/guides/answers/us-trademark-for-chinese-companies.html", zh: "/guides/zh/answers/us-trademark-for-chinese-companies.html" };
const CTA = {
  en: `<p class="mcta"><a class="btn b-ink" href="/plan">Get my free plan preview</a> <a class="btn b-out" href="mailto:support@placetta.com?subject=Placetta%20quote">Ask for a quote</a></p>`,
  zh: `<p class="mcta"><a class="btn b-ink" href="/zh/plan">免费获取开店许可清单</a> <a class="btn b-out" href="mailto:support@placetta.com?subject=%E5%BF%AB%E5%93%89%E6%8A%A5%E4%BB%B7">咨询报价</a></p>`,
};
const tmNote = {
  en: `Trademark prices depend on the partner US attorney who files for you: we confirm the final price before you pay, and nothing is charged until you approve it.`,
  zh: `商标价格取决于为您代理提交的合作美国律师：付款前我们会确认最终价格，未经您确认不收取任何费用。`,
};
const table = (head, rows) => `<div class="mtw"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;

/* On the pages about opening a store, the first button takes the store plan's payment (/start, with no account first,
   2026-12-24); the free preview and a quote come after it. The trademark page keeps CTA: a store plan isn't a trademark. */
const START = {
  en: `<p class="mcta"><a class="btn b-ink" href="/start">Get the store plan</a> <a class="btn b-out" href="/plan">Get my free plan preview</a> <a class="btn b-out" href="mailto:support@placetta.com?subject=Placetta%20quote">Ask for a quote</a></p>`,
  zh: `<p class="mcta"><a class="btn b-ink" href="/start?lang=zh">开通门店方案</a> <a class="btn b-out" href="/zh/plan">免费获取开店许可清单</a> <a class="btn b-out" href="mailto:support@placetta.com?subject=%E5%BF%AB%E5%93%89%E6%8A%A5%E4%BB%B7">咨询报价</a></p>`,
};
/* the catalog, one row per service: name, price, who does it */
const catalog = {
  en: table(["Service", "Price", "Who does it"], [
    ["Free plan preview", "Free", "Placetta"],
    ["Store plan", `${usd(P.store)} a store a month, cancel anytime; ${usd(P.year)} a store a year, two months free`, "Placetta"],
    ["New license, permit or registration", `${usd(P.license)}, charged when the agency approves it`, "Placetta"],
    ["FDA food facility registration, new or expired", `${usd(P.license)}, back in full if the FDA doesn't confirm it. <a href="/fda-registration">Order it</a>`, "Placetta"],
    ["Complex license: liquor license, building plan review or import permit", `${usd(P.complex)}`, "Placetta"],
    ["Renewal outside the plan", `${usd(P.renewal)}. <a href="/fda-renewal">FDA food facility</a>`, "Placetta"],
    ["Delaware corporation's annual report", `${usd(P.renewal)}. <a href="/delaware">Count the tax free</a>`, "Placetta"],
    ["US trademark, one class, all in", `${usd(TM.class)}`, "Partner US attorney"],
    ["US trademark and DBA", `${usd(TM.dba)}`, "Partner US attorney, with Placetta"],
  ]),
  zh: table(["服务", "价格", "办理方"], [
    ["免费开店许可清单", "免费", "快哉自办"],
    ["门店方案", `每家门店每月 ${usdZh(P.store)}，可随时取消；每家门店每年 ${usdZh(P.year)}，免两个月`, "快哉自办"],
    ["新执照、许可或登记", `每项 ${usdZh(P.license)}，机构批准后才收取`, "快哉自办"],
    ["FDA 食品设施注册，新注册或失效后重新注册", `${usdZh(P.license)}，FDA 未予确认则全额退还。<a href="/zh/fda-registration">立即办理</a>`, "快哉自办"],
    ["复杂执照：酒类执照、建筑图纸审查或进口许可", `每项 ${usdZh(P.complex)}`, "快哉自办"],
    ["方案外续期", `每次 ${usdZh(P.renewal)}。<a href="/zh/fda-renewal">FDA 食品设施续期</a>`, "快哉自办"],
    ["特拉华州公司年报", `${usdZh(P.renewal)}。<a href="/zh/delaware">免费计算税额</a>`, "快哉自办"],
    ["美国商标注册，单一类别全包", usdZh(TM.class), "合作美国律师"],
    ["美国商标注册 + DBA 品牌名", usdZh(TM.dba), "合作美国律师与快哉"],
  ]),
};
const offersRow = {
  en: [["Free compliance check", "Free", "Every license, permit and registration your store needs, in the order agencies want them.", "/plan", "Get it free"],
    ["Store plan", `${usd(P.store)}<small> a store a month</small>`, `Cancel anytime, or ${usd(P.year)} a year, two months free. Every license and renewal date tracked, and the renewals Odelia files on her own.`, "/start", "Start with one store"],
    ["Trademark, all in", `${usd(TM.class)}<small> a class</small>`, "Search, the USPTO fee, a partner US attorney, a substantive refusal response and the Statement of Use.", "/us-trademark-for-chinese-companies", "See what's included"],
    ["Trademark and DBA", `${usd(TM.dba)}`, "Your US trademark, plus the DBA that lets your store trade under the brand name.", "/us-trademark-for-chinese-companies", "See what's included"]],
  zh: [["免费合规检查", "免费", "列出您的门店所需的每一项执照、许可和登记，按各机构要求的顺序排好。", "/zh/plan", "免费获取"],
    ["门店方案", `${usdZh(P.store)}<small>/门店/月</small>`, `可随时取消，或每年 ${usdZh(P.year)}，免两个月。跟踪每一项执照和续期日期，到期续期由 Odelia 自动办理。`, "/start?lang=zh", "从一家门店开始"],
    ["商标全包", `${usdZh(TM.class)}<small>/类</small>`, "含商标检索、USPTO 官费、合作美国律师、实质性驳回答复和使用声明。", "/zh/us-trademark", "查看包含内容"],
    ["商标 + DBA", usdZh(TM.dba), "美国商标注册，加上让门店以品牌名经营的 DBA 登记。", "/zh/us-trademark", "查看包含内容"]],
};
const offerCards = l => `<div class="moffers">${offersRow[l].map(([n, p, d, h, c]) => `<div class="moff"><h2>${n}</h2><p class="mp">${p}</p><p>${d}</p><a href="${h}">${c}</a></div>`).join("")}</div>`;

/* the Chinese services list (spec order), each linked */
const SERVICES_ZH = [
  ["/zh/open-store-usa", "美国开店", "门店所需的联邦、州、县和城市执照、许可与登记，经您确认后逐项提交。每项 149 美元，获批后收费。"],
  ["/zh/us-trademark", "美国商标注册", `由合作美国律师代理，单一类别全包 ${usdZh(TM.class)}，含检索、官费、实质性驳回答复和使用声明。`],
  ["/zh/us-trademark", "DBA品牌名", `让门店以品牌名经营的 DBA（虚拟商号）登记，每项 ${usdZh(P.license)}；与商标一起办理共 ${usdZh(TM.dba)}。`],
  ["/guides/zh/answers/get-an-ein-without-an-ssn.html", "公司注册与EIN", `成立 LLC 或公司、外州公司登记、没有 SSN 申请 EIN，每项 ${usdZh(P.license)}。`],
  ["/visas/united-states", "L1签证", "美国 L-1 跨国公司调派签证的免费指引：要求与官方来源。美国签证申请我们不代办。"],
  ["/guides/zh/answers/fda-food-facility-registration.html", "FDA与产品合规", `FDA 食品设施注册、进口预先通报、化妆品登记等，每项 ${usdZh(P.license)}；进口许可 ${usdZh(P.complex)}。`],
  ["/guides/zh/answers/california-sellers-permit.html", "销售税", `各州销售税许可登记，每项 ${usdZh(P.license)}。`],
  ["/guides/zh/permits/renewals.html", "执照续期", `门店方案内的续期由 Odelia 自动办理；方案外续期每次 ${usdZh(P.renewal)}。`],
];

/* the documents and steps of opening a store, for the open-store pages */
const STORE_STEPS = {
  en: [["Company", "Form an LLC or corporation, or register your existing company in the state, and get an EIN (a foreign owner can get one without an SSN)."],
    ["Tax", "Register for sales tax, and for payroll taxes once you hire."],
    ["City and county", "The business license, the zoning and occupancy sign-off, and the sign permit."],
    ["Food and health", "For a restaurant, tea shop or bakery: the plan review, the health permit and the staff food handler cards."],
    ["Brand", "A DBA to trade under your brand name, and a US trademark to own it."],
    ["Imports", "Importer of record, customs bond, and FDA registration and prior notice for food."]],
  zh: [["公司", "成立 LLC 或公司，或将现有公司在所在州登记，并申请 EIN（外国股东没有 SSN 也能申请）。"],
    ["税务", "登记销售税；开始雇人后登记工资税。"],
    ["市与县", "营业执照、分区与使用许可（入住许可）、招牌许可。"],
    ["餐饮与卫生", "餐厅、奶茶店、烘焙店需要：图纸审查、卫生许可、员工食品从业证。"],
    ["品牌", "用 DBA 以品牌名经营，用美国商标拥有品牌。"],
    ["进口", "进口商登记、海关保证金，食品还需 FDA 注册和预先通报。"]],
};
const steps = l => table(l === "zh" ? ["环节", "需要办什么"] : ["Step", "What it takes"], STORE_STEPS[l]);

const TM_SCOPE = {
  en: table(["", "US trademark, one class"], [
    ["Included", "Clearance search, the USPTO application fee for one class, filing by a partner US-licensed attorney (required by the USPTO for applicants domiciled outside the US), one response to a substantive refusal, and the Statement of Use."],
    ["Not included", "Oppositions, appeals and renewals, which are quoted on their own."],
    ["Price", `${usd(TM.class)} a class, all in; ${usd(TM.dba)} with a DBA for your store`],
  ]),
  zh: table(["", "美国商标注册，单一类别"], [
    ["包含", "商标检索、单一类别的 USPTO 申请官费、由合作美国执业律师代理提交（USPTO 要求住所在美国境外的申请人必须委托美国律师）、一次实质性驳回答复、使用声明。"],
    ["不包含", "异议、上诉和续展，另行报价。"],
    ["价格", `单一类别全包 ${usdZh(TM.class)}；加门店 DBA 品牌名共 ${usdZh(TM.dba)}`],
  ]),
};

const p = s => `<p>${s}</p>`;

export const MONEY = [
  { key: "pricing", en: "/pricing", zh: "/zh/pricing", hant: "/zh-hant/pricing", service: true,
    title: { en: "Pricing: Fixed-Price US Licenses, Permits & Trademarks | Placetta", zh: "价格｜美国开店执照许可与商标固定价｜快哉 Placetta" },
    h1: { en: "Fixed prices for every US license, permit and trademark", zh: "美国开店执照、许可与商标，全部固定价" },
    desc: { en: `Placetta's prices: ${usd(P.license)} a license, charged when approved; ${usd(P.store)} a store a month, or ${usd(P.year)} a year; ${usd(P.complex)} for a liquor license, plan review or import permit; US trademark ${usd(TM.class)} a class, all in. In USD.`,
      zh: `快哉价格：每项执照 ${usdZh(P.license)}，获批后收费；门店方案每家门店每月 ${usdZh(P.store)}，或每年 ${usdZh(P.year)}；酒类执照、图纸审查或进口许可 ${usdZh(P.complex)}；美国商标单一类别全包 ${usdZh(TM.class)}。以美元计价。` },
    body: {
      en: [p(`Prices in USD. Each filing shows its price in its approval card before you approve it, and nothing is charged without your approval. Agency fees are paid at cost.`), offerCards("en"), `<h2>Every price</h2>`, catalog.en,
        p(`With 10 or more stores on the store plan, every new license is included. If a license is turned down because of a mistake on our side, you pay nothing for it.`), p(`Opening across many locations or countries? That is a program, scoped to your footprint: <a href="/permission-ontology">the Permission Ontology</a>.`), p(tmNote.en),
        `<h2>An example</h2>`, p(`Placetta's own plan for a restaurant in San José has 9 licenses at ${usd(P.license)} and 2 building plan reviews at ${usd(P.complex)}: $3,339 to open, plus agency fees at cost. A permit expediter charges $2,000 to $7,500 for one restaurant opening, before agency fees.`),
        p(`More: <a href="/open-a-store-in-the-usa">what it takes to open a store in the USA</a>, <a href="/us-trademark-for-chinese-companies">the US trademark, for companies based abroad too</a>, <a href="/services">every service</a> and <a href="/help/billing/plans/">plans and billing in the Help Center</a>.`), START.en],
      zh: [p(`以美元计价。每一项申报在您批准前都会在审批卡片中显示价格，未经您批准不收取任何费用。政府规费按实际金额支付。`), offerCards("zh"), `<h2>全部价格</h2>`, catalog.zh,
        p(`门店方案达到 10 家及以上门店，所有新执照均包含在内。如因我们的失误导致执照被驳回，该项执照您无需付费。`), p(`要在多个地点或国家开业？我们按您的布局单独定案：<a href="/zh/permission-ontology">准入本体</a>。`), p(tmNote.zh),
        `<h2>一个例子</h2>`, p(`快哉为圣何塞一家餐厅制定的计划包含 9 项执照（每项 ${usdZh(P.license)}）和 2 项建筑图纸审查（每项 ${usdZh(P.complex)}）：开业共 3,339 美元，另加按实际金额支付的机构规费。许可代办公司办一家餐厅开业收费 2,000 至 7,500 美元，不含政府规费。`),
        p(`更多：<a href="/zh/open-store-usa">美国开店</a>、<a href="/zh/us-trademark">美国商标注册</a>、<a href="/zh/services">全部服务</a>、<a href="/visas/united-states">L1签证（免费指引）</a>。`), START.zh],
    } },
  { key: "services", en: "/services", zh: "/zh/services", hant: "/zh-hant/services", enExists: true,
    title: { zh: "服务｜签证、执照、许可、商标、公司注册｜快哉 Placetta" },
    h1: { zh: "中国品牌在美国开店，需要的每一项服务" },
    desc: { zh: "快哉为中国品牌出海美国提供：美国开店执照许可、美国商标注册、DBA 品牌名、公司注册与 EIN、L1 签证指引、FDA 与产品合规、销售税、执照续期。固定价，中英文服务。" },
    body: {
      zh: [p("覆盖全球 180 多个国家的执照、许可和签证；从中国品牌在美国开店做起。每项服务都标明价格和办理方。"),
        table(["服务", "说明"], SERVICES_ZH.map(([h, n, d]) => [`<a href="${h}">${n}</a>`, d])),
        p(`<a href="/zh/pricing">查看全部价格</a>。`), START.zh],
    } },
  { key: "open-store", en: "/open-a-store-in-the-usa", zh: "/zh/open-store-usa", hant: "/zh-hant/open-store-usa",
    title: { en: "Opening a Store in the USA: Every License and Permit | Placetta", zh: "中国品牌美国开店需要什么手续？执照许可一次办好｜快哉 Placetta" },
    h1: { en: "Open your store in the USA, every filing done", zh: "中国品牌美国开店，全部手续一次办好" },
    desc: { en: `What a brand files to open a store in the USA: company and EIN, sales tax, the city business license, health permits, a DBA and a trademark. Placetta files each one on your approval, ${usd(P.license)} a license.`,
      zh: `中国品牌在美国开店要办哪些手续：公司与 EIN、销售税、营业执照、卫生许可、DBA 与商标。快哉经您确认后逐项提交，每项执照 ${usdZh(P.license)}，获批后收费。` },
    body: {
      en: [p(`A store in the USA needs filings at four levels: federal, state, county and city. Which ones depends on the exact address and the business. Odelia, Placetta's AI agent, maps them for your address, fills the official forms from your documents, and files each one when you approve, in English or Chinese.`),
        `<h2>What it takes</h2>`, steps("en"), `<h2>What it costs</h2>`,
        p(`${usd(P.license)} a license, charged when the agency approves it; ${usd(P.complex)} for a liquor license, building plan review or import permit; ${usd(P.store)} a store a month, or ${usd(P.year)} a year, to keep every license current. <a href="/pricing">See every price</a>.`),
        p(`Guides by city: <a href="/guides/">license guides for every US city we cover</a>. Brand protection: <a href="/us-trademark-for-chinese-companies">the US trademark, for companies based abroad too</a>.`), START.en],
      zh: [p(`在美国开一家门店，需要在联邦、州、县、市四个层级办理手续，具体办哪些取决于门店地址和业态。快哉的 AI 代理 Odelia 按您的地址梳理清单，用您的资料填好官方表格，经您确认后逐项提交，中英文均可。`),
        `<h2>需要办什么</h2>`, steps("zh"), `<h2>费用</h2>`,
        p(`每项执照 ${usdZh(P.license)}，机构批准后才收取；酒类执照、建筑图纸审查或进口许可每项 ${usdZh(P.complex)}；门店方案每家门店每月 ${usdZh(P.store)}，或每年 ${usdZh(P.year)}，保持每项执照有效。<a href="/zh/pricing">查看全部价格</a>。`),
        p(`按城市查看：<a href="/guides/zh/">各城市开店执照指南</a>。保护品牌：<a href="/zh/us-trademark">美国商标注册</a>。外派员工：<a href="/visas/united-states">L1签证（免费指引）</a>。`), START.zh],
    } },
  { key: "trademark", en: "/us-trademark-for-chinese-companies", zh: "/zh/us-trademark", hant: "/zh-hant/us-trademark", service: "trademark",
    title: { en: `US Trademark for Companies Abroad: ${usd(TM.class)} a Class, All In | Placetta`, zh: `美国商标注册费用 ${usd(TM.class)}/类全包｜中国公司美国商标｜快哉 Placetta` },
    h1: { en: "Your US trademark, all in", zh: "美国商标注册，一次全包" },
    desc: { en: `A US trademark for a company based abroad, ${usd(TM.class)} a class all in: search, the USPTO fee, a partner US attorney, a refusal response and the Statement of Use. ${usd(TM.dba)} with a DBA.`,
      zh: `中国公司注册美国商标，单一类别全包 ${usdZh(TM.class)}：含检索、USPTO 官费、合作美国律师、实质性驳回答复和使用声明。加 DBA 共 ${usdZh(TM.dba)}。` },
    body: {
      en: [p(`The USPTO requires every applicant domiciled outside the US to be represented by a US-licensed attorney, and its base fee is ${usd(TM.uspto)} for each class of goods or services (<a href="${TM_GUIDE.en}">our sourced answer</a>). Placetta prepares the application with you and a partner US attorney files it.`),
        `<h2>What's included</h2>`, TM_SCOPE.en, p(tmNote.en),
        p(`Opening a store too? <a href="/open-a-store-in-the-usa">Every filing to open a store in the USA</a>, and <a href="/pricing">every price</a>.`), CTA.en],
      zh: [p(`USPTO 要求住所在美国境外的申请人（包括中国公司）委托持美国执照的律师代理，每个商品或服务类别的基本申请费为 ${usdZh(TM.uspto)}（<a href="${TM_GUIDE.zh}">查看来源</a>）。快哉和您一起准备申请，由合作美国律师代理提交。`),
        `<h2>包含内容</h2>`, TM_SCOPE.zh, p(tmNote.zh),
        p(`同时在美国开店？<a href="/zh/open-store-usa">美国开店的全部手续</a>，以及<a href="/zh/pricing">全部价格</a>。`), CTA.zh],
    } },
];
