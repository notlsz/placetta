/* /pricing (rebuilt 2026-12-30). The founder: "make fortune 500s, fortune 100, 50s, and hyperscaling startups all trust us instantly make us also offer enterprise
   plans and packages for big corporate deals … better than openai, anthropic, sierra.ai". Read that day: OpenAI's and Sierra's enterprise pages have no price and a
   form; Anthropic's has a seat price with usage on top. A company that asks all three waits for three calls. So this page says the whole price to anybody, for one store
   or five thousand, and hands them the proposal: made out to their company, as a PDF, before they have told us who they are.

   What it may say. Every price is the published list (docs/PRICING.md, src/pricing.ts), counted out: a package is the list times its locations, never a price of its own,
   and there is no discount to ask for. Ten or more locations on the plan: every new license included, the three complex ones too (Terms, "10 or more stores"). What an
   expediter charges is PermitPlace's published range for a rollout. No report, certificate or customer is claimed here that /trust or the partners page doesn't already
   show. The number in the picture is the number in the box: every store drawn is one they asked for (site/city.js).
   Words: this file, English and Chinese; Traditional is converted when the page is built. The script (site/price.js) reads its own words from the page. */
import { GO, OK } from "./government.mjs";
import { faqPart } from "./universities.mjs";

export const PRICE_PATHS = { en: "/pricing", zh: "/zh/pricing", hant: "/zh-hant/pricing" };
const P = { store: 149, monthly: 149, year: 1490, license: 149, complex: 999, renewal: 99, chain: 10, tm: 2399, dba: 2499 };
/** What a permit expediter charges a location in a multi-site rollout, before agency fees (PermitPlace's cost guide, docs/PRICING-RESEARCH.md). */
export const EXPEDITER = { low: 1000, high: 3500, url: "https://permitplace.com/permit-expediter-cost-guide/" };
/** The packages: the list price, counted. A year is the yearly plan ($1,490 a location, two months free); the pilot is month to month. */
export const PACKS = [{ id: "pilot", n: 10, month: true }, { id: "rollout", n: 100 }, { id: "portfolio", n: 500 }, { id: "national", n: 1000 }];
export const packUsd = p => p.n * (p.month ? P.monthly : P.year);
const usd = n => "$" + n.toLocaleString("en-US"), usdZh = n => n.toLocaleString("en-US") + " 美元";

export const PRICE_META = {
  title: { en: "Pricing: Fixed-Price US Licenses, Permits & Trademarks | Placetta", zh: "价格｜美国开店执照许可与商标固定价｜快哉 Placetta" },
  desc: { en: `Placetta's prices, for one store or five thousand: ${usd(P.store)} a location a month or ${usd(P.year)} a year, ${usd(P.license)} a license when approved, every new license included from ${P.chain} locations. In USD.`,
    zh: `快哉价格，一家店到五千家店都写在这里：每家门店每月 ${usdZh(P.store)}，或每年 ${usdZh(P.year)}；每项执照 ${usdZh(P.license)}，获批后收费；${P.chain} 家门店起新执照全部包含。以美元计价。` },
};

const T = {
  en: {
    h1: 'One store or five thousand. <span class="m">The price is on the page.</span>', who: "Whose stores?", whoPh: "Your company", loc: "locations", loc1: "location", slide: "How many locations",
    each: "a location a month", sum: "{t} a year, billed yearly, two months free.", inc: "Every new license included.", not: "New licenses $149 each, when approved.", get: "Get the proposal", call: "Book a call",
    withL: "We partner with Fortune 500s and hyper-scaling companies across 100+ industries.",
    pp: { h: 'Your proposal is written. <span class="m">Send it to procurement today.</span>', co: "Company", n: "Locations", o: "Opening this year", b: "Billing", y: "Yearly", mo: "Month to month", pdf: "Download the PDF", mail: "Email it", copy: "Copy a link to it", copied: "Copied",
      doc: "Proposal", for: "Prepared for", you: "Your company", total: "{n} locations, 12 months", total1: "1 location, 12 months", totalM: "{n} locations, one month", totalM1: "1 location, one month", at: "{p} a location a month", atY: "{p} a location a year",
      rows: [["Every new license, permit and registration", "lic"], ["Renewals Odelia files on her own", "inc"], ["Odelia, for your whole team", "inc"], ["Agency fees", "cost"]], inc: "Included", each: "$149 each, when approved", cost: "At cost",
      big: "A named person, invoices with 30 days to pay, a report every week", vs: "To open {o}, an expediter charges {a} to {b} before agency fees.", vsIn: "Here it's included.", vsOut: "Here each license is $149.", src: "PermitPlace's range for a rollout", terms: "Prices as published today, in US dollars. Work starts once both sides have signed an agreement, or when a plan is paid online." },
    plans: { h: 'One price list. <span class="m">It doesn\'t change when we hear your name.</span>', c: [
      ["Start here", "Free", "", "Every license, permit and registration your store needs, with its agency, its fee and its place in line.", "See my list", "/plan", ""],
      ["One store", P.store, "a store a month", `Month to month, or ${usd(P.year)} a year, two months free. Every date watched, every renewal Odelia can file, filed. New licenses ${usd(P.license)} each, charged when the agency approves.`, "Get the store plan", "/start", ""],
      ["10 stores or more", P.store, "a store a month", "The same plan, and every new license is included. Liquor, plan review and import permits too.", "Make my proposal", "#proposal", "10"],
      ["100 locations or more", P.store, "a location a month", "All of that, with a named person, invoices with 30 days to pay, your contract or ours, and a report every week.", "Book a call", "", ""]] },
    packs: { h: 'Four ways a big company starts. <span class="m">The same price in each.</span>', load: "Make this my proposal", c: [
      ["pilot", "Pilot", "10 locations, month to month", "a month", "Ten addresses, in any US cities you pick. Stop any month."],
      ["rollout", "Rollout", "100 locations", "a year", "Every opening mapped, filed and followed to a decision."],
      ["portfolio", "Portfolio", "500 locations", "a year", "Every brand and every state on one list, with the licenses you already hold."],
      ["national", "National", "1,000 locations", "a year", "Coast to coast. A second country is quoted in writing first."]] },
    dep: { h: 'Your four hardest meetings. <span class="m">Already answered.</span>', c: [
      ["Procurement", ["One public price. No setup fee, no seats to count.", "Invoices on your purchase order, 30 days to pay.", "Your vendor forms and our W-9, filled in and sent back."], ["mailto:support@placetta.com?subject=Vendor%20forms", "Send us your forms"]],
      ["Security", ["Encrypted in transit and at rest, and every customer walled off in the database itself.", "Four roles, SCIM, and an audit trail you can export.", "Your content never trains a model."], ["/trust", "Trust and security"]],
      ["Legal", ["Your contract or ours.", "Our Data Processing Agreement is already public.", "Nothing is filed, paid or sent without a yes from your side."], ["/dpa", "Read the DPA"]],
      ["Finance", ["The plan renews at the same price.", "Agency fees at cost, never marked up.", "Turned down because of our mistake? You pay nothing for it, and we pay back the agency's fee."], ["/terms", "Read the Terms"]]] },
    all: { h: "Every price", head: ["Service", "Price", "Who does it"], rows: [
      ["Free plan preview", "Free", "Placetta"],
      ["Store plan", `${usd(P.store)} a store a month, cancel anytime; ${usd(P.year)} a store a year, two months free`, "Placetta"],
      [`New license, with ${P.chain} or more stores on the plan`, "Included", "Placetta"],
      ["New license, permit or registration", `${usd(P.license)}, charged when the agency approves it`, "Placetta"],
      ["FDA food facility registration, new or expired", `${usd(P.license)}, back in full if the FDA doesn't confirm it. <a href="/fda-registration">Order it</a>`, "Placetta"],
      ["Complex license: liquor license, building plan review or import permit", usd(P.complex), "Placetta"],
      ["Renewal outside the plan", `${usd(P.renewal)}. <a href="/fda-renewal">FDA food facility</a>`, "Placetta"],
      ["Delaware corporation's annual report", `${usd(P.renewal)}. <a href="/delaware">Count the tax free</a>`, "Placetta"],
      ["US trademark, one class, all in", `${usd(P.tm)}. <a href="/us-trademark-for-chinese-companies">What's included</a>`, "Partner US attorney"],
      ["US trademark and DBA", usd(P.dba), "Partner US attorney, with Placetta"]],
      notes: [`In US dollars. Each filing shows its price before you approve it, and nothing is charged without your approval. On February 1 a new license becomes $199; a workspace that pays before then keeps ${usd(P.license)}.`,
        `An example: a restaurant in San José has 9 licenses at ${usd(P.license)} and 2 building plan reviews at ${usd(P.complex)}: $3,339 to open, plus agency fees at cost. An expediter charges $2,000 to $7,500 for one restaurant opening, <a href="${EXPEDITER.url}" target="_blank" rel="noopener">PermitPlace says</a>.`,
        "Trademark prices depend on the partner US attorney who files for you: we confirm the final price before you pay."] },
    faq: { h: "What big companies ask first", qs: [
      ["Is there a volume discount?", `No. Everybody pays the price on this page, so nobody has to wonder what the next company got. From ${P.chain} locations every new license is included, so the more you open, the less each opening costs.`],
      ["What counts as a location?", "One address: a store, a restaurant, an office or a warehouse. However many licenses it needs and however many people work there."],
      ["We just bought a chain. What happens to its licenses?", "Health permits and many other licenses don't pass to a new owner. Odelia lists the ones that must be filed again in your name, prepares each one, and files it on your approval. On ten or more locations they're included."],
      ["Can you take over the licenses we already hold?", "Yes. Send them as they are: PDFs, scans, photos of a wall. Odelia reads each one, finds its date and its agency, and starts on what's due first."],
      ["Who pays, headquarters or the franchisee?", 'Either. Usually each franchisee pays for its own locations and headquarters sees all of them. A brand can also pay for every store itself. <a href="/franchise">See what opening sooner is worth to a brand</a>.'],
      ["Do we have to replace our expediter or our lawyer?", "No. Give them a seat: it costs nothing. They see the same list you do, and where a step needs an attorney, yours does it."],
      ["Which countries?", 'We file in the United States. Permissions in 66 countries are already mapped, on <a href="/permission-ontology">the Permission Ontology</a>, and a new country is quoted in writing before any work starts.']] },
    end: { h: "Bring us the whole map.", start: "Start with one store" }, tableL: "Every price",
  },
  zh: {
    h1: '一家店，或者五千家。<span class="m">价格就在这一页。</span>', who: "谁家的门店？", whoPh: "您的公司", loc: "家门店", loc1: "家门店", slide: "门店数量",
    each: "每家门店每月", sum: "每年 {t}，按年计费，免两个月。", inc: "新执照全部包含。", not: "新执照每项 149 美元，获批后收费。", get: "生成报价方案", call: "预约通话",
    withL: "我们与财富 500 强企业和高速成长的公司合作，覆盖 100 多个行业。",
    pp: { h: '方案已经写好。<span class="m">今天就能发给采购。</span>', co: "公司", n: "门店数量", o: "今年新开", b: "付款方式", y: "按年", mo: "按月", pdf: "下载 PDF", mail: "用邮件发送", copy: "复制链接", copied: "已复制",
      doc: "报价方案", for: "致", you: "您的公司", total: "{n} 家门店，12 个月", total1: "1 家门店，12 个月", totalM: "{n} 家门店，1 个月", totalM1: "1 家门店，1 个月", at: "每家门店每月 {p}", atY: "每家门店每年 {p}",
      rows: [["每一项新执照、许可和登记", "lic"], ["Odelia 可自行提交的续期", "inc"], ["整个团队使用 Odelia", "inc"], ["机构规费", "cost"]], inc: "已包含", each: "每项 149 美元，获批后收费", cost: "按成本",
      big: "专属负责人、发票 30 天付款、每周一份报告", vs: "新开 {o} 家，许可代办公司收费 {a} 至 {b}，不含规费。", vsIn: "在这里已经包含。", vsOut: "在这里每项执照 149 美元。", src: "PermitPlace 公布的多店代办价格", terms: "价格以今日公布为准，以美元计价。双方签署协议后，或在线支付方案后，开始办理。" },
    plans: { h: '一份价目表。<span class="m">不会因为您是谁而改变。</span>', c: [
      ["从这里开始", "免费", "", "您的门店需要的每一项执照、许可和登记，写明主管机构、规费和办理顺序。", "查看我的清单", "/zh/plan", ""],
      ["一家门店", P.store, "每家门店每月", `按月付费，或每年 ${usdZh(P.year)}，免两个月。每个日期都有人盯着，Odelia 能办的续期都办好。新执照每项 ${usdZh(P.license)}，机构批准后收取。`, "开通门店方案", "/start?lang=zh", ""],
      ["10 家及以上", P.store, "每家门店每月", "同一个方案，新执照全部包含，酒类执照、图纸审查和进口许可也在内。", "生成我的方案", "#proposal", "10"],
      ["100 家及以上", P.store, "每家门店每月", "以上全部，另有专属负责人、发票 30 天付款、用您的合同或我们的合同，以及每周一份报告。", "预约通话", "", ""]] },
    packs: { h: '大公司的四种开始方式。<span class="m">价格都一样。</span>', load: "用作我的方案", c: [
      ["pilot", "试点", "10 家门店，按月付费", "每月", "美国任意城市，任选十个地址。任何一个月都可以停。"],
      ["rollout", "扩张", "100 家门店", "每年", "每一家新店：梳理、提交，一直跟到有结果。"],
      ["portfolio", "多品牌", "500 家门店", "每年", "每个品牌、每个州都在一张清单上，已有的执照也一起管。"],
      ["national", "全国", "1,000 家门店", "每年", "从东岸到西岸。如需进入第二个国家，先书面报价。"]] },
    dep: { h: '最难的四场会议。<span class="m">答案已经备好。</span>', c: [
      ["采购", ["一个公开价格。没有开通费，也不按人数收费。", "按您的采购订单开具发票，30 天内付款。", "您的供应商表格和我们的 W-9，填好发回。"], ["mailto:support@placetta.com?subject=%E4%BE%9B%E5%BA%94%E5%95%86%E8%A1%A8%E6%A0%BC", "把表格发给我们"]],
      ["安全", ["传输和存储全程加密，每个客户的数据在数据库层面彼此隔离。", "四种角色、SCIM，以及可导出的审计记录。", "您的内容不会用于训练模型。"], ["/trust", "信任与安全"]],
      ["法务", ["用您的合同，或我们的合同。", "数据处理协议已经公开。", "没有您的同意，不提交、不付款、不发送。"], ["/dpa", "阅读数据处理协议"]],
      ["财务", ["方案按同一价格续费。", "机构规费按成本收取，绝不加价。", "因我们的失误被退回？您无需付费，机构规费也由我们退还。"], ["/terms", "阅读服务条款"]]] },
    all: { h: "全部价格", head: ["服务", "价格", "办理方"], rows: [
      ["免费开店许可清单", "免费", "快哉自办"],
      ["门店方案", `每家门店每月 ${usdZh(P.store)}，可随时取消；每家门店每年 ${usdZh(P.year)}，免两个月`, "快哉自办"],
      [`新执照（方案内有 ${P.chain} 家及以上门店）`, "已包含", "快哉自办"],
      ["新执照、许可或登记", `每项 ${usdZh(P.license)}，机构批准后才收取`, "快哉自办"],
      ["FDA 食品设施注册，新注册或失效后重新注册", `${usdZh(P.license)}，FDA 未予确认则全额退还。<a href="/zh/fda-registration">立即办理</a>`, "快哉自办"],
      ["复杂执照：酒类执照、建筑图纸审查或进口许可", `每项 ${usdZh(P.complex)}`, "快哉自办"],
      ["方案外续期", `每次 ${usdZh(P.renewal)}。<a href="/zh/fda-renewal">FDA 食品设施续期</a>`, "快哉自办"],
      ["特拉华州公司年报", `${usdZh(P.renewal)}。<a href="/zh/delaware">免费计算税额</a>`, "快哉自办"],
      ["美国商标注册，单一类别全包", `${usdZh(P.tm)}。<a href="/zh/us-trademark">包含内容</a>`, "合作美国律师"],
      ["美国商标注册 + DBA 品牌名", usdZh(P.dba), "合作美国律师与快哉"]],
      notes: [`以美元计价。每一项申报在您批准前都会显示价格，未经您批准不收取任何费用。2 月 1 日起，新执照每项 199 美元；在此之前付款的工作区一直是 ${usdZh(P.license)}。`,
        `一个例子：圣何塞一家餐厅有 9 项执照（每项 ${usdZh(P.license)}）和 2 项建筑图纸审查（每项 ${usdZh(P.complex)}），开业共 3,339 美元，另加按成本支付的机构规费。许可代办公司办一家餐厅开业收费 2,000 至 7,500 美元（<a href="${EXPEDITER.url}" target="_blank" rel="noopener">PermitPlace</a>）。`,
        "商标价格取决于为您代理提交的合作美国律师：付款前我们会确认最终价格。"] },
    faq: { h: "大公司最先问的问题", qs: [
      ["有批量折扣吗？", `没有。每个人付的都是这一页上的价格，谁也不用猜下一家公司拿到了什么。${P.chain} 家门店起新执照全部包含，所以开得越多，每家店的成本越低。`],
      ["一家门店怎么算？", "一个地址算一家：门店、餐厅、办公室或仓库都可以。不管它需要多少执照，也不管有多少员工。"],
      ["我们刚收购了一家连锁，它的执照怎么办？", "卫生许可和许多执照不会随转让自动过户。Odelia 列出需要以您的名义重新办理的每一项，逐项准备好，经您批准后提交。十家及以上门店，全部包含。"],
      ["已有的执照可以交给你们管吗？", "可以，原样发来即可：PDF、扫描件，或者墙上的照片。Odelia 逐份读取，找到日期和主管机构，从最先到期的开始办。"],
      ["由总部付费还是加盟商付费？", '都可以。通常每位加盟商为自己的门店付费，总部能看到全部门店。品牌也可以为所有门店统一付费。<a href="/zh/franchise">看看早开业对品牌值多少</a>。'],
      ["需要换掉我们现有的代办或律师吗？", "不需要。给他们开一个账号，不收费。他们看到的清单和您的一样；需要律师办理的步骤，由您的律师来办。"],
      ["覆盖哪些国家？", '我们在美国提交申请。66 个国家的许可已经梳理在<a href="/zh/permission-ontology">准入本体</a>中；进入新的国家，会先书面报价再开始。']] },
    end: { h: "把整张版图交给我们。", start: "从一家门店开始" }, tableL: "全部价格",
  },
};

export const priceFaq = l => T[l].faq.qs;
const LOGO = `<svg class="pp-logo" viewBox="42 40 480 430" aria-hidden="true"><path fill-rule="evenodd" d="M43 51L252 51L252 213.15A82.5 82.5 0 0 0 258.16 368.98L243.12 423.21A145.5 145.5 0 0 1 198 164.2L198 107L103 107L103 458L43 458ZM521 51L312 51L312 213.15A82.5 82.5 0 0 1 305.84 368.98L320.88 423.21A145.5 145.5 0 0 0 366 164.2L366 107L461 107L461 458L521 458Z"/></svg>`;

/** The page's body. logos: the partners page's own row, one list for both. */
export const priceBody = (l, { logos }) => {
  const t = T[l], p = t.pp, d = t.dep, $ = l === "zh" ? usdZh : usd, big = n => (l === "zh" ? `${n.toLocaleString("en-US")}<small> 美元</small>` : usd(n)), wl = s => s.replace(/<[^>]+>/g, ""), start = 100, open = 20, book = `<a class="gv-btn gv-ghost" data-call href="mailto:support@placetta.com?subject=${encodeURIComponent(l === "zh" ? "快哉企业方案" : "Placetta for our company")}">${t.call}</a>`;
  const words = { money: l === "zh" ? "{n} 美元" : "${n}", loc: t.loc, loc1: t.loc1, sum: t.sum, inc: t.inc, not: t.not, pp: { total: p.total, total1: p.total1, totalM: p.totalM, totalM1: p.totalM1, at: p.at, atY: p.atY, inc: p.inc, each: p.each, vs: p.vs, vsIn: p.vsIn, vsOut: p.vsOut, you: p.you, copied: p.copied, doc: p.doc }, packs: Object.fromEntries(PACKS.map(x => [x.id, [x.n, x.month ? "m" : "y"]])), rate: { y: P.year, m: P.monthly }, ex: [EXPEDITER.low, EXPEDITER.high], chain: P.chain,
    mail: l === "zh" ? ["快哉报价方案：{who}", "快哉为 {who} 准备的报价方案：\n{line}：{sum}\n\n{link}"] : ["Placetta proposal for {who}", "Placetta's proposal for {who}.\n{line}: {sum}\n\n{link}"] };
  return `<section class="pr-hero" data-pr>
<div class="gv-w pr-in">
<h1>${t.h1}</h1>
<p class="pr-one"><b>${big(P.store)}</b><span>${t.each}</span></p>
<div class="pr-stage"><canvas data-city aria-hidden="true"></canvas></div>
<form class="pr-set" data-set action="#proposal">
<label class="pr-who"><span>${t.who}</span><input type="text" data-who maxlength="24" placeholder="${t.whoPh}" autocomplete="organization" spellcheck="false"></label>
<p class="pr-n"><input type="text" data-count inputmode="numeric" autocomplete="off" value="${start}" maxlength="5" aria-label="${t.slide}"><span data-loc data-one="${t.loc1}" data-many="${t.loc}">${t.loc}</span></p>
<input class="pr-r" type="range" data-range min="0" max="1000" value="541" aria-label="${t.slide}" aria-valuetext="${start} ${t.loc}">
<p class="pr-k">${[1, 10, 100, 1000, 5000].map(n => `<button type="button" data-to="${n}">${n.toLocaleString("en-US")}</button>`).join("")}</p>
</form>
<div class="pr-say">
<p class="pr-sum"><span data-sum>${t.sum.replace("{t}", $(start * P.year))}</span> <span data-inc>${t.inc}</span></p>
<p class="gv-ctas"><a class="gv-btn" href="#proposal" data-get>${t.get}</a>${book}</p>
</div>
</div>
</section>

<section class="pr-with"><div class="gv-w"><p>${t.withL}</p>${logos}</div></section>

<section class="gv-sec pp" id="proposal"><div class="gv-w">
<div class="gv-head"><h2>${p.h}</h2></div>
<div class="pp-in">
<div class="pp-sheet" data-sheet>
<div class="pp-top">${LOGO}<p><b>${p.doc}</b><time data-day></time></p></div>
<p class="pp-for"><span>${p.for}</span><b data-name>${p.you}</b></p>
<div class="pp-big"><p><b data-line>${p.total.replace("{n}", start)}</b><b data-total>${$(start * P.year)}</b></p><p><span data-at>${p.atY.replace("{p}", $(P.year))}</span></p></div>
<ul class="pp-rows">${p.rows.map(([a, k]) => `<li><span>${a}</span><b${k === "lic" ? " data-lic" : ""}>${k === "cost" ? p.cost : p.inc}</b></li>`).join("")}<li data-bigrow><span>${p.big}</span><b>${p.inc}</b></li></ul>
<p class="pp-vs"><span data-vs>${p.vs.replace("{o}", open).replace("{a}", $(open * EXPEDITER.low)).replace("{b}", $(open * EXPEDITER.high))} ${p.vsIn}</span></p>
<p class="pp-terms">${p.terms}</p>
</div>
<form class="pp-set" data-form action="#proposal">
<label><span>${p.co}</span><input type="text" data-who2 maxlength="60" placeholder="${t.whoPh}" autocomplete="organization" spellcheck="false"></label>
<div class="pp-two"><label><span>${p.n}</span><input type="text" data-count2 inputmode="numeric" autocomplete="off" value="${start}" maxlength="5"></label>
<label><span>${p.o}</span><input type="text" data-open inputmode="numeric" autocomplete="off" value="${open}" maxlength="5"></label></div>
<fieldset><legend>${p.b}</legend><div class="pp-seg"><label><input type="radio" name="bill" value="y" checked><span>${p.y}</span></label><label><input type="radio" name="bill" value="m"><span>${p.mo}</span></label></div></fieldset>
<button class="gv-btn pp-pdf" type="button" data-pdf>${p.pdf}</button>
<p class="pp-more"><a class="gv-link" data-mail href="mailto:">${p.mail}</a><button type="button" class="gv-link" data-copy>${p.copy}</button><a class="gv-link" data-call href="mailto:support@placetta.com">${t.call}</a></p>
<p class="gv-status" role="status" data-said></p>
<p class="pp-src"><a href="${EXPEDITER.url}" target="_blank" rel="noopener">${p.src}</a></p>
</form>
</div></div></section>

<section class="gv-sec pc-plans"><div class="gv-w">
<div class="gv-head"><h2>${t.plans.h}</h2></div>
<div class="pr-four">${t.plans.c.map(([n, price, per, say, cta, href, to], i) => `<div class="pr-plan"><h3>${n}</h3><p class="pr-p"><b>${typeof price === "number" ? big(price) : price}</b>${per ? `<span>${per}</span>` : ""}</p><p>${say}</p>${href ? `<a class="gv-btn${i === 1 ? "" : " gv-ghost"}" href="${href}"${to ? ` data-load="${to}"` : ""}>${cta}</a>` : `<a class="gv-btn gv-ghost" data-call href="mailto:support@placetta.com">${cta}</a>`}</div>`).join("")}</div>
</div></section>

<section class="gv-sec pk-sec"><div class="gv-w">
<div class="gv-head"><h2>${t.packs.h}</h2></div>
<div class="pr-four" data-hscroll>${t.packs.c.map(([id, n, what, per, say]) => { const k = PACKS.find(x => x.id === id); return `<div class="pk-c"><canvas data-pack="${k.n}" aria-hidden="true"></canvas><h3>${n}</h3><p class="pk-w">${what}</p><p class="pk-p"><b>${big(packUsd(k))}</b><span>${per}</span></p><p>${say}</p><button type="button" class="gv-btn" data-load="${k.n}" data-bill="${k.month ? "m" : "y"}">${t.packs.load}</button></div>`; }).join("")}</div>
</div></section>

<section class="gv-sec"><div class="gv-w">
<div class="gv-head"><h2>${d.h}</h2></div>
<div class="pr-four pr-dep">${d.c.map(([n, xs, [href, a]]) => `<div><h3>${n}</h3><ul>${xs.map(x => `<li>${OK}<span>${x}</span></li>`).join("")}</ul><a class="gv-link" href="${href}">${a} ${GO}</a></div>`).join("")}</div>
</div></section>

<section class="gv-sec" id="every"><div class="gv-w">
<div class="gv-head"><h2>${t.all.h}</h2></div>
<div class="pr-t"><table><caption class="gv-sr">${t.tableL}</caption><thead><tr>${t.all.head.map(h => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${t.all.rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((c, i) => `<td data-h="${wl(t.all.head[i + 1])}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
<div class="pr-notes">${t.all.notes.map(n => `<p>${n}</p>`).join("")}</div>
</div></section>

${faqPart(`faq-${l}`, t.faq.h, t.faq.qs)}

<section class="gv-sec pr-end"><div class="gv-w"><h2>${t.end.h}</h2><p class="gv-ctas"><a class="gv-btn" data-call href="mailto:support@placetta.com">${t.call}</a><a class="gv-btn gv-ghost" href="${l === "zh" ? "/start?lang=zh" : "/start"}">${t.end.start}</a></p></div></section>
<script type="application/json" data-words>${JSON.stringify(words).replace(/</g, "\\u003c")}</script>`;
};
