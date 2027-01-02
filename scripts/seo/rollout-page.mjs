/* /franchise: a brand's signed stores that haven't opened, and the day each one could (the founder, 2027-01-01: "work backwards what will
   franchise hqs/corporate pay for identify their biggest pain they willing to pay money for that we can do. And build it make it feel like
   100,000x better like a top videogame").

   The country at night with every signed store dark on it. Press play and their own pace runs first; then time runs back, and it runs again
   with nothing waiting. What is left is how many days sooner, what that is in royalties, which store is last and why, and the days an agency
   itself sells. Any headquarters can do it with its own list, and nothing typed leaves the page until somebody presses Send.

   Built by scripts/seo/build.mjs in English, Simplified and Traditional Chinese. Behaviour: src/site/rollout.ts. The sums: src/hq/rollout.ts.
   Every figure in the lower half has its page beside it (docs/growth/markets/us.md, 2027-01-01). */
import { readFileSync } from "node:fs";
/** The store plan a month and from how many stores the licenses come with it, as the price list has them. */
const PRICES = readFileSync(new URL("../../src/pricing.ts", import.meta.url), "utf8"), pick = re => { const m = re.exec(PRICES); if (!m) throw new Error(`franchise: ${re} isn't in src/pricing.ts any more`); return m[1]; }, MONTH = pick(/planStoreMonthUsd: (\d+)/), YEAR = Number(pick(/planStoreYearUsd: (\d+)/)).toLocaleString("en-US"), HQ = Number(pick(/hqFromYear: (\d+)/)).toLocaleString("en-US");

export const ROLL_PATHS = { en: "/franchise", zh: "/zh/franchise", hant: "/zh-hant/franchise" };
export const ROLL_META = {
  title: { en: "Franchise openings: the day every signed store can open | Placetta", zh: "加盟门店开业：每家已签约门店最早哪天能开｜快哉 Placetta" },
  desc: { en: "Sold isn't open. Paste your signed stores and see the day each one could open, every permit it waits for, and what the wait costs in royalties. Free, no account.",
    zh: "签了约，不等于开了业。粘贴您已签约的门店，看到每家最早哪天能开、在等哪项许可、等待让您少收多少特许权使用费。免费，无需注册。" },
};
const S = {
  en: {
    h: "Sold isn't open.", lead: "{n} stores signed. {m} a month in royalties that isn't arriving.", one: "One store signed. {m} a month in royalties that isn't arriving.",
    play: "Play", again: "Play again", mine: "Use my stores", eg: "Moonleaf is an example.", of: "{k} of {n} open", missed: "{m} missed so far",
    now: "At your pace", none: "Nothing waits", sooner: "{d} days sooner.", sooner1: "One day sooner.", gain: "That's the average store. Together it's {m} in royalties you'd already have.", gain1: "That's {m} in royalties you'd already have.", even: "These open as fast as the agencies allow.", evenp: "There's nothing here for us to speed up.",
    last: "{s} opens last, on {d}.", lastwhy: "{x} takes {k} days.", lastbuild: "It's waiting for the builder.", buy: "In {s}, {m} buys back {k} days.", buyq: "In {s}, the agency sells {k} days back.", buyt: "{m} there buys back {k} days.", buyqt: "The agency there sells {k} of them back.", bought: "{k} days bought.",
    plan: "Take the plan", odelia: "Open them with Odelia", link: "Copy the link", copied: "Copied", back: "Back to the map", its: "See its {n} permits", its_h: "Every permit here, in order", every: "Every store",
    store: "Opens {d}", start: "Goes in {d}", hand: "In hand {d}", build: "Your build-out", buildp: "Your own {k} days, after the building permit", own: "The agency's own time", thirty: "No time published, so 30 days", read: "Read it at {h}", see: "See {h}", fast: "Faster lane: {k} days", stand: "You gave only the state, so this is one of its largest cities.",
    lanes: "Days for sale", lanesp: "Some agencies sell a faster lane. The fee is theirs. This is what each one buys you.", lane: "{k} days sooner", lanen: "{n} stores", fee: "The agency sets the fee", add: "Buy", drop: "Undo",
    brand: "Your brand", what: "What you open", list: "Signed, not open", listph: "Austin, TX\nTexas 12\nDenver, Phoenix, 3 in Miami", months: "months", over: "Months until the last one has a space", open: "Months from a space to opening day", fit: "Months of that spent building", sales: "A store's sales in a year", royalty: "Your royalty",
    s1: "{brand} opens {what}. These are signed and not open.", s2: "The last of them finds its space in {over} months.", s3: "From there, opening day is {open} months away, {fit} of them building.", s4: "A store sells {sales} a year, and {royalty} of it is yours.",
    listp: "Cities, states, or rows from a spreadsheet. Or press the map.", found: "{n} stores in {c} places.", found1: "One store.", lost: "Couldn't place: {l}", reading: "Reading", most: "That's {n}, the most this page takes. Send us the rest.", none_: "Type a city to begin.", ask_what: "First, what do you open?", brandph: "Your brand", whatph: "what you open", reset: "Back to the example", close: "Done", map: "{t}", undo: "Take it back",
    mail: "Work email", mailph: "you@company.com", send: "Send", sending: "Sending", sent: "We'll write to {e}.", sentp: "Your stores and this plan went with it.", bad: "That email doesn't look right.", err: "That didn't send. Try once more.", ask: "One link opens each store.", askp: "It holds that store's permits, in order. You see every store for free. Odelia files them for ${m} a store a month, paid by the franchisee or you.", begin: "Make the links", or: "Or have us do it with you", own_n: "{k} of {n} times are the agencies' own. The rest have none published, so each counts as 30 days.", est: "An estimate, not a promise.",
    files: "{n} filings can go in today.", files1: "One filing can go in today.", list_h: "Every store, soonest first", th: ["Store", "Could open", "At your pace", "Sooner", "Waiting for"], days: "{d} days", more: "Show all {n}", csv: ["Store", "Permission", "Agency", "Goes in", "Latest day to file it", "In hand", "Days at the agency", "Where the time is from", "Source", "Store opens"], csvown: "Agency's published time", csvnone: "None published, counted as 30 days", file: "{b} openings", nojs: "This page plays with JavaScript on. Below is what it works out, and how.",
    sky: "The night sky over the country, with a light for every store", scrub: "The calendar", value: "{d}: {k} of {n} open",
  },
  zh: {
    h: "签了约，不等于开了业。", lead: "已签约 {n} 家。每月 {m}的特许权使用费还没到账。", one: "已签约 1 家。每月 {m}的特许权使用费还没到账。",
    play: "开始", again: "再来一次", mine: "换成我的门店", eg: "Moonleaf 为示例品牌。", of: "{n} 家中已开 {k} 家", missed: "到此已少收 {m}",
    now: "按现在的速度", none: "一天都不等", sooner: "提前 {d} 天。", sooner1: "提前 1 天。", gain: "这是每家店的平均数。合起来，早到手的特许权使用费是 {m}。", gain1: "也就是早到手的特许权使用费 {m}。", even: "这些门店已经是各机构允许的最快速度。", evenp: "这里没有可以再提前的。",
    last: "最后一家是{s}，{d}开业。", lastwhy: "其中“{x}”要 {k} 天。", lastbuild: "它在等装修完工。", buy: "在{s}，花 {m}能买回 {k} 天。", buyq: "在{s}，机构自己出售其中 {k} 天。", buyt: "在那里，花 {m}能买回 {k} 天。", buyqt: "那里的机构自己出售其中 {k} 天。", bought: "已买回 {k} 天。",
    plan: "带走这份计划", odelia: "让 Odelia 来开", link: "复制链接", copied: "已复制", back: "回到地图", its: "查看这家店的 {n} 项许可", its_h: "这家店的每一项许可，按顺序", every: "全部门店",
    store: "{d}可开业", start: "{d}提交", hand: "{d}拿到", build: "您的装修", buildp: "按您自己的 {k} 天，从建筑许可批下来算起", own: "机构公布的时间", thirty: "未公布时间，按 30 天计", read: "原文见 {h}", see: "见 {h}", fast: "加急通道：{k} 天", stand: "您只写了州，这里用的是该州最大的城市之一。",
    lanes: "可以买的天数", lanesp: "有些机构自己就卖加急，费用归机构。每一笔能买到多少天，都在这里。", lane: "提前 {k} 天", lanen: "{n} 家店", fee: "费用由机构核定", add: "买", drop: "撤销",
    brand: "您的品牌", what: "开什么店", list: "已签约、未开业", listph: "奥斯汀\n德州 12\n丹佛，菲尼克斯，迈阿密 3家", months: "个月", over: "最后一家找到铺面还要几个月", open: "从有铺面到开业要几个月", fit: "其中装修几个月", sales: "一家店一年的销售额", royalty: "特许权使用费比例",
    s1: "{brand} 开的是{what}。下面这些已签约，还没开业。", s2: "最后一家会在 {over} 个月内找到铺面。", s3: "从那时到开业要 {open} 个月，其中装修 {fit} 个月。", s4: "一家店一年卖 {sales}，其中 {royalty} 是您的。",
    listp: "写城市、写州，或从表格里直接粘贴。也可以点地图。", found: "{c} 个地方，共 {n} 家店。", found1: "1 家店。", lost: "没认出：{l}", reading: "正在读取", most: "已有 {n} 家，是本页的上限。其余的请发给我们。", none_: "先写一个城市。", ask_what: "先写您开什么店。", brandph: "您的品牌", whatph: "什么店", reset: "回到示例", close: "完成", map: "{t}", undo: "撤回",
    mail: "工作邮箱", mailph: "you@company.com", send: "发送", sending: "正在发送", sent: "我们会联系 {e}。", sentp: "您的门店和这份计划已一并发出。", bad: "这个邮箱看起来不对。", err: "没有发送成功，请再试一次。", ask: "一家店，一个链接。", askp: "链接里是那家店排好顺序的许可。每家店的进度，总部免费查看。由 Odelia 提交，每店每月 ${m}，加盟商或总部支付。", begin: "生成链接", or: "也可以由我们陪您一起做", own_n: "{n} 项时间里，{k} 项是机构自己公布的。其余未公布，每项按 30 天计。", est: "这是估算，不是承诺。",
    files: "今天就能提交 {n} 项。", files1: "今天就能提交 1 项。", list_h: "全部门店，最早开业的在前", th: ["门店", "最早开业", "按现在的速度", "提前", "在等"], days: "{d} 天", more: "显示全部 {n} 家", csv: ["门店", "许可", "机构", "可提交日", "最晚提交日", "拿到日", "机构办理天数", "时间来源", "原文", "开业日"], csvown: "机构公布的时间", csvnone: "未公布，按 30 天计", file: "{b} 开业计划", nojs: "本页需要启用 JavaScript 才能运行。下面写明了它算什么、怎么算。",
    sky: "夜空下的国土，每家门店一盏灯", scrub: "日历", value: "{d}：{n} 家中已开 {k} 家",
  },
};
/* the lower half: what it's for, in the order a headquarters asks */
const T = {
  en: {
    whyH: "The wait is getting longer.", why: [
      ["11.6 months", "of sold, unopened stores on the average franchise brand's books in 2026, about twice what it was two years before.", "Franchising.com, October 27, 2026", "https://www.franchising.com/articles/20261027_more_than_selling_it.html"],
      ["$17 million", "is what one franchisor agreed to pay in March 2026 to settle federal charges, among them that its studios took far longer to open than its disclosure document said.", "Federal Trade Commission, March 18, 2026", "https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-secures-settlement-against-xponential-fitness-franchise-rule-violations"],
      ["Item 11", "of your disclosure document has to say how long a store takes to open. Item 20 counts, state by state, the ones you've signed that haven't.", "16 CFR 436.5", "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-D/part-436/subpart-C/section-436.5"]],
    doH: "What Odelia does about it.", do: [["She files each one the day it can go.", "She knows what every permit at every store is waiting for. When it's ready, she fills in the agency's own form and asks for a yes."], ["You see all of them.", "Every franchisee's stores on one page: what's in, what's with the agency, what's still owed and by whom. It costs headquarters nothing."], ["Your franchisees keep the yes.", "Nothing is filed, paid or sent until the store's owner approves it. Each one joins from a link you send."]],
    priceH: "${m} a store a month.", price: "Cancel anytime, or ${yr} a year, two months free. From 10 stores, every new license is included. Each franchisee can pay for its own stores, and you see them all for free. Or you pay for every store, from ${hq} a year. Agency fees are at cost.", priceL: "Every price",
    qH: "How the days are counted.", q: [["How do you get to a day?", "We take every permit a store needs, in the order they wait for each other. Each one gets a week to put together and the time its own agency publishes. Where an agency publishes none, we count 30 days. Your build-out goes in after the building permit, and the permits that need a finished space go after that. It assumes each one is approved the first time. It's an estimate, not a promise."], ["What isn't in it?", "Finding the space, the loan and the contractor. On many stores those are the longer wait, and they're yours. That's why the page asks for your own numbers first."], ["What are the days for sale?", "Some agencies sell a faster review. Philadelphia's health department reads a kitchen's plans in two rounds of up to 30 business days. For $380 more it does it in 10. The fee goes to the agency. We show it only where it opens a store sooner."], ["Where does my list go?", "Nowhere. It's worked out on your own device. It reaches us only if you press Send, or open an account and make your franchisees' invites."], ["Do you do stores outside the United States?", "Yes. Type cities anywhere. Less is on file abroad, and each store says which of its times the agency published."]], phl: ["Philadelphia's own page", "https://www.phila.gov/services/permits-violations-licenses/get-a-license/business-licenses/food-businesses/apply-for-a-plan-review-for-a-stationary-food-business/"], top: "Play it with your stores",
  },
  zh: {
    whyH: "等待越来越长。", why: [
      ["11.6 个月", "2026 年，平均每个加盟品牌手上已签约未开业的门店，要这么久才能开完，约为两年前的两倍。", "Franchising.com，2026 年 10 月 27 日", "https://www.franchising.com/articles/20261027_more_than_selling_it.html"],
      ["1,700 万美元", "2026 年 3 月，一家特许经营商为了结联邦指控同意支付的金额。指控之一：门店开业所需时间远比披露文件写的长。", "美国联邦贸易委员会，2026 年 3 月 18 日", "https://www.ftc.gov/news-events/news/press-releases/2026/03/ftc-secures-settlement-against-xponential-fitness-franchise-rule-violations"],
      ["第 11 项", "您的特许经营披露文件必须写明一家店多久能开业。第 20 项则要逐州列出已签约、未开业的数量。", "美国联邦法规 16 CFR 436.5", "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-D/part-436/subpart-C/section-436.5"]],
    doH: "Odelia 怎么做。", do: [["能提交的那天，就提交。", "每家店的每项许可在等什么，她都清楚。一旦可以办，她就填好机构自己的表格，请人点头。"], ["每家店您都看得到。", "所有加盟商的门店都在一页上：哪些已提交，哪些在机构手里，还差什么、差谁的。总部查看不收费。"], ["点头的始终是加盟商。", "门店老板批准之前，不提交、不付款、不发送任何东西。您发一个链接，他们就能加入。"]],
    priceH: "每家店每月 ${m}。", price: "可随时取消，或每年 {yr} 美元，免两个月。10 家起，新执照全部包含。加盟商可以各付各的，总部免费查看全部门店；也可以由总部统一支付，每年 {hq} 美元起。机构规费按实际金额。", priceL: "查看全部价格",
    qH: "天数是怎么算的。", q: [["一家店的开业日是怎么来的？", "我们列出这家店需要的每一项许可，按谁等谁排好顺序。每项留一周准备，再加上机构自己公布的时间。机构没有公布的，按 30 天计。您的装修排在建筑许可之后，需要店面完工才能办的许可排在装修之后。以上假定每项一次通过。这是估算，不是承诺。"], ["哪些没算进去？", "找铺面、办贷款、找施工队。很多门店真正耗时的是这几件事，它们在您这边。所以本页先请您填自己的数字。"], ["“可以买的天数”是什么？", "有些机构自己就卖加急审查。费城卫生局审厨房图纸分两轮，每轮最多 30 个工作日；多付 380 美元，10 个工作日内完成。费用归机构。只有能让门店提前开业的，我们才列出来。"], ["我的门店名单会传到哪里？", "哪里都不去，全在您自己的设备上算。只有您按下“发送”，或注册账户并生成加盟商邀请时，我们才会收到。"], ["美国以外的门店可以吗？", "可以，写世界各地的城市都行。海外收录的内容较少，每家店都会标明哪些时间是机构公布的。"]], phl: ["费城官网原文", "https://www.phila.gov/services/permits-violations-licenses/get-a-license/business-licenses/food-businesses/apply-for-a-plan-review-for-a-stationary-food-business/"], top: "换成您的门店试试",
  },
};
const attr = s => JSON.stringify(s).replace(/&/g, "&amp;").replace(/'/g, "&#39;").replace(/</g, "&lt;"), put = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => (k in o ? String(o[k]) : m));
const IC = { play: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.6v12.8L16.4 10z"/></svg>', down: '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="l" d="M10 3.4v9.4M5.9 8.9 10 13l4.1-4.1M4 16.6h12"/></svg>' };

/** The page's body. mark: the wordmark, as every page has it. */
export function rollBody(l, { leads, mark, lang, legal }) {
  const w = S[l], t = T[l], m = MONTH, to = [["en", "EN", "en"], ["zh", "简", "zh-Hans"], ["hant", "繁", "zh-Hant"]], home = { en: "/", zh: "/zh", hant: "/zh-hant" }[lang], price = { en: "/pricing", zh: "/zh/pricing", hant: "/zh-hant/pricing" }[lang];
  return `<header class="ak-top"><a class="ak-wm" href="${home}" aria-label="Placetta">${mark}</a><div class="ak-side"><nav aria-label="${l === "zh" ? "语言" : "Language"}" data-no-hant translate="no">${to.map(([k, x, h]) => `<a href="${ROLL_PATHS[k]}" hreflang="${h}" lang="${h}"${k === lang ? ' aria-current="page"' : ""}>${x}</a>`).join("")}</nav></div></header>
<main class="ro" data-ro data-engine="/ask-engine.js" data-eg="/data/ask/moonleaf.json" data-w='${attr(Object.fromEntries(Object.entries(w).map(([k, v]) => [k, k === "askp" ? put(v, { m }) : v])))}' data-leads='${attr(leads)}'>
<section class="ro-stage" data-stage aria-labelledby="ro-h">
<div class="ro-sky"><canvas data-sky role="img" aria-label="${w.sky}"></canvas><div class="ro-tags" data-tags aria-hidden="true"></div></div>
<div class="ro-in" data-in>
<div class="ro-at" data-at="start"><h1 id="ro-h">${w.h}</h1><p class="ro-lead" data-lead>${put(w.lead, { n: 40, m: `<b>${l === "zh" ? "30 万美元" : "$300,000"}</b>` })}</p><div class="ro-act"><button type="button" class="ro-btn" data-play>${IC.play}<span>${w.play}</span></button><button type="button" class="ro-btn ro-line" data-mine>${w.mine}</button></div><p class="ro-eg" data-egp>${w.eg}</p></div>
<div class="ro-at ro-run" data-at="run" hidden><p class="ro-pace" data-pace></p><p class="ro-date" data-date></p><p class="ro-count"><b data-count></b><span data-month></span></p></div>
<div class="ro-at ro-end" data-at="end" hidden><h2 data-sooner tabindex="-1"></h2><p class="ro-lead" data-gain></p><p class="ro-last" data-last></p><div class="ro-act"><button type="button" class="ro-btn" data-odelia>${w.odelia}</button><button type="button" class="ro-btn ro-line" data-plan>${IC.down}<span>${w.plan}</span></button></div><p class="ro-eg"><button type="button" data-again>${w.again}</button><button type="button" data-mine>${w.mine}</button><button type="button" data-link>${w.link}</button></p></div>
<div class="ro-at ro-mail" data-at="mail" hidden><h2 tabindex="-1">${w.ask}</h2><p class="ro-lead">${put(w.askp, { m })}</p><div class="ro-act"><a class="ro-btn" data-begin href="/app/?start=franchise">${w.begin}</a></div><p class="ro-or">${w.or}</p><form data-mail novalidate><input type="email" name="email" autocomplete="email" maxlength="160" placeholder="${w.mailph}" aria-label="${w.mail}" autocapitalize="off" spellcheck="false"><button type="submit" class="ro-btn ro-line">${w.send}</button></form><p class="ro-err" role="status" data-err></p><p class="ro-eg"><button type="button" data-home>${w.back}</button></p></div>
<div class="ro-at ro-store" data-at="store" hidden><button type="button" class="ro-back" data-home>${w.back}</button><h2 data-st-name tabindex="-1"></h2><p class="ro-lead" data-st-open></p><p class="ro-eg" data-st-note hidden></p><p class="ro-eg ro-its"><button type="button" data-st-see></button></p><ol class="ro-steps" data-st-steps></ol></div>
</div>
<div class="ro-time" data-time><div class="ro-tabs" role="group" aria-label="${w.scrub}"><button type="button" data-pace-of="0" aria-pressed="false">${w.now}</button><button type="button" data-pace-of="1" aria-pressed="true">${w.none}</button></div><div class="ro-line_"><svg data-curve aria-hidden="true" preserveAspectRatio="none"></svg><div class="ro-ticks" data-ticks aria-hidden="true"></div><input type="range" min="0" max="500" step="1" value="0" data-scrub aria-label="${w.scrub}"></div></div>
<p class="ak-sr" role="status" data-told></p><noscript><p class="ro-nojs">${w.nojs}</p></noscript>
</section>
<aside class="ro-panel" data-panel hidden aria-label="${w.mine}"><form data-set><p class="ro-say">${say(l, w)}</p></form></aside>
<section class="ro-more" data-st-more hidden aria-labelledby="ro-mh"><h2 id="ro-mh">${w.its_h}</h2></section>
<section class="ro-lanes" data-lanes hidden aria-labelledby="ro-lh"><h2 id="ro-lh">${w.lanes}</h2><p class="ro-sub">${w.lanesp}</p><ul data-lane-list></ul></section>
<section class="ro-list" data-list hidden aria-labelledby="ro-eh"><h2 id="ro-eh">${w.list_h}</h2><p class="ro-sub" data-list-p></p><div class="ro-tw"><table><thead><tr>${w.th.map(x => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody data-rows></tbody></table></div><p class="ro-eg"><button type="button" data-all hidden></button></p></section>
<section class="ro-why"><h2>${t.whyH}</h2><div class="ro-3">${t.why.map(([a, b, s, u]) => `<div><h3>${a}</h3><p>${b}</p><p class="ro-src"><a href="${u}" target="_blank" rel="noopener">${s}</a></p></div>`).join("")}</div></section>
<section class="ro-do"><h2>${t.doH}</h2><div class="ro-3">${t.do.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join("")}</div></section>
<section class="ro-price"><h2>${put(t.priceH, { m })}</h2><p class="ro-sub">${t.price.replace("{hq}", HQ).replace("{yr}", YEAR)}</p><div class="ro-act"><a class="ro-btn" href="#ro-h" data-top>${t.top}</a><a class="ro-btn ro-line" href="${price}">${t.priceL}</a></div></section>
<section class="ro-q"><h2>${t.qH}</h2>${t.q.map(([a, b], i) => `<details${i ? "" : " open"}><summary>${a}</summary><p>${b}${i === 2 ? ` <a href="${t.phl[1]}" target="_blank" rel="noopener">${t.phl[0]}</a>` : ""}</p></details>`).join("")}</section>
</main>
<footer class="ak-foot">${legal.map(([h, x]) => `<a href="${h}">${x}</a>`).join("")}</footer>`;
}
/** The setup, said as one paragraph: each thing they may change is a box in the sentence. */
function say(l, w) {
  const gap = l === "zh" ? "" : " ", box = (name, value, o = "") => `<input name="${name}" value="${value}" aria-label="${w[name]}" autocomplete="off" spellcheck="false" ${o}>`, num = (name, value) => box(name, value, 'inputmode="decimal" class="n" maxlength="12"');
  return `${put(w.s1, { brand: box("brand", "Moonleaf", `maxlength="40" placeholder="${w.brandph}"`), what: box("what", l === "zh" ? "奶茶店" : "milk tea shops", `maxlength="60" placeholder="${w.whatph}"`) })}</p>
<div class="ro-box"><textarea name="list" rows="5" aria-label="${w.list}" placeholder="${w.listph.replace(/\n/g, "&#10;")}" spellcheck="false" autocomplete="off"></textarea><p class="ro-found" role="status" data-found></p><p class="ro-eg">${w.listp}</p></div>
<p class="ro-say">${put(w.s2, { over: num("over", "6") })}${gap}${put(w.s3, { open: num("open", "10"), fit: num("fit", "3") })}${gap}${put(w.s4, { sales: num("sales", "$1,500,000"), royalty: num("royalty", "6%") })}</p>
<div class="ro-act"><button type="button" class="ro-btn" data-play>${IC.play}<span>${w.play}</span></button><button type="button" class="ro-btn ro-line" data-close>${w.close}</button></div><p class="ro-eg"><button type="button" data-reset>${w.reset}</button>`;
}
