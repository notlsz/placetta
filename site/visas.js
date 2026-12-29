/* Placetta Visas (site/visas.html): the search in the sky, the pass that answers "which visa", and the one button that
   pays to have it prepared (a route Odelia doesn't prepare for a fee still asks with one field, an email).
   The answers are site/data/visas.json, written by scripts/visa-site.mjs from the visa library: only routes whose own
   sentence was seen on the government's page within the proof window. Nothing is asked of a model, and until the
   traveller sends their email nothing leaves the browser but two country codes: the passport's, when the globe further down
   asks what Odelia has read for it, and the trip's. A request is kept in public.plan_requests (source "visas"), the
   table the landing's form uses: the publishable key below can only add rows. No passport number is ever asked for.

   One drawing of the pass, two readers: the browser (below) and the build (scripts/seo/build.mjs runs this file with
   no document and takes the drawing, the words and the rule for which route fits, so the example the page is published
   with is the same markup the page draws). */
(() => {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NO_FLAG = { TW: 1 };   // scripts/visa-flags.mjs: the page reads the same in mainland China
  const flagSrc = code => "/img/flags/s/" + (code === "MAC" ? "mo" : code.toLowerCase()) + ".webp";
  const flag = code => !code || NO_FLAG[code] ? "" : `<img class="vz-flag" src="${flagSrc(code)}" alt="" width="40" height="30" decoding="async">`;
  const day = (iso, l) => new Date(iso + "T00:00:00Z").toLocaleDateString(l ? "zh-CN" : "en-GB", { year: "numeric", month: l ? "long" : "short", day: "numeric", timeZone: "UTC" });
  const PLANE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2c.8 0 1.5.9 1.5 2.2V9l7 4.2v1.9l-7-2.1v4.6l2.2 1.6V21L12 20l-3.7 1v-1.8l2.2-1.6V13l-7 2.1v-1.9l7-4.2V4.2C10.5 2.9 11.2 2 12 2z"/></svg>';
  const TICK = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* The words of the pass, in the page's two written languages. Keys are quoted so the catalog of the site's English
     (scripts/i18n-catalog.mjs) reads them for the other languages. */
  const WORDS = {
    en: {
      "kfrom": "Passport",
      "kto": "Going to",
      "any": "Any passport",
      "stay": "Good to know",
      "how": "How to apply",
      "online": "Online, on the government's site",
      "fee": "Government fee",
      "depends": "Choose your passport at the top and this says whether you need it.",
      "yours": "{f} passport holders need this before they travel.",
      "yours_eta": "{f} passport holders need this authorization before they travel.",
      "arr_too": "{f} passport holders can usually get a visa on arrival too.",
      "free_t": "You don't need a visa",
      "free_p": "{f} passport holders enter {c} without one for a short visit.",
      "free_d": "Up to {n} days",
      "move_p": "{f} passport holders travel freely in {c}, with no visa.",
      "move_g": "Citizens of the EU, Iceland, Liechtenstein, Norway and Switzerland move freely between these countries. The 90-day limit for other visitors doesn't apply to you.",
      "free_k": "You can stay",
      "free_g": "For travel, family visits or business meetings, not for work or study.",
      "held_t": "Have a US visa or green card?",
      "helds_t": "Already have one of these visas?",
      "helds_p": "With one, or a US green card, you may need nothing more for {c}.",
      "held_h": "You don't need another visa",
      "held_p": "Then you may need nothing more for {c}.",
      "held_yes": "Yes, I have one",
      "held_no": "I don't have a {v}",
      "held_k": "Bring",
      "held_b": "Your passport, and the {v} itself",
      "own_h": "You already have the visa",
      "own_s": "Your {v} is what {c} asks for. Check its dates and how many entries it allows before you book.",
      "arr_t": "You get this visa on arrival",
      "arr_p": "{f} passport holders can get their visa for {c} at the border.",
      "eta_t": "You need a travel authorization, not a visa",
      "eta_p": "{f} passport holders don't need a visa for a short visit to {c}, but they need its online travel authorization{e} before they travel. You apply on the government's own site.",
      "no_t": "Entry on this passport is barred or suspended",
      "no_p": "The public record shows entry to {c} barred or suspended for {f} passport holders. Ask its embassy before you book anything.",
      "chg_t": "Odelia reads this one first",
      "chg_p": "The rule for {f} passport holders going to {c} changed lately, or isn't on record. Odelia can read the government's own pages for you now. That's free.",
      "now_t": "She reads it while you wait",
      "now_n": "{g} own government pages, for a {f} passport. About a minute, no email.",
      "now_b": "Read it now",
      "now_w": "Odelia is reading {g} government pages",
      "now_wn": "About a minute. What she finds shows here by itself.",
      "got_t": "What {g} government says",
      "got_p": "Read by Odelia on its own pages, for {f} passport holders.",
      "got_s": "Found by Odelia in a search of its own pages, for {f} passport holders. Open the page to confirm.",
      "got_a": "Want Odelia to prepare it? Leave your email.",
      "got_x": "No line here says whether you need a visa.",
      "got_o": "These pages don't say whether you need a visa. Leave your email and our team confirms it, free.",
      "non_t": "Odelia couldn't confirm it on the government's own pages. Leave your email and our team reads it, free.",
      "per_t": "You need a travel permit, not a visa",
      "per_p": "From {f} to {c} you travel on this: {p}. Placetta doesn't prepare it.",
      "not_on": "Yours isn't on {c}'s own list of passports that enter without a visa.",
      "need_t": "You need a visa for {c}",
      "need_p": "{f} passport holders need a visa before they travel to {c}. Odelia reads the government's own rule, prepares the application on its form and lists what goes with it.",
      "rec_k": "Where this comes from",
      "rec": "The public record of entry rules says so, in {a} and again in {b}. Rules can change: look at the government's page before you fly.",
      "rec_form": "Some countries also ask every visitor for a free arrival form online.",
      "card_k": "Before landing",
      "time": "How long",
      "rec_go": "The government's page",
      "nil_t": "Nothing to pay",
      "nil_p": "Staying longer, working or studying? Odelia tells you which visa that takes, free.",
      "nil_a": "No visa to prepare before you go",
      "nil_ap": "Any fee is paid at the border. Staying longer or working there? Ask Odelia, free.",
      "nil_ask": "Ask Odelia, free",
      "nil_btn": "Ask Odelia",
      "ngo": "I work for a nonprofit, NGO or humanitarian organization: {p}% off",
      "ngo_org": "Your organization's name",
      "ngo_miss": "Type your organization's name, then pay.",
      "ngo_n": "We confirm it with your organization before Odelia prepares anything. If we can't, your fee comes back in full.",
      "also": "Also for this trip:",
      "src": "From the government's own page",
      "read": "Read it on",
      "stamp": "Seen at source",
      "none_t": "Odelia checks this one for you",
      "none_p": "Odelia reads that government's own rule for your passport and prepares what it asks for. If you don't need a visa, she tells you, and your fee comes back.",
      "pick": "This one is an example. Choose your trip and yours prints here.",
      "choose": "Choose my trip",
      "adv": "So for this country we show you the government's own page and stop there.",
      "adv_btn": "Open the government's page",
      "ok": "Got it. Odelia is on it. Look for our email within one business day.",
      "again": "Check another country",
      "ask_t": "Have Odelia prepare it",
      "none_ask": "Have Odelia check it",
      "email": "Email",
      "email_ph": "Your email",
      "btn": "Prepare it for me",
      "none_btn": "Check it for me",
      "note": "Checking is free. Any fee is quoted before you pay, and we never ask for your passport number.",
      "bad": "Please enter your email.",
      "sending": "Sending…",
      "err": "That didn't send. Please email support@placetta.com.",
      "fail": "The list didn't load. Email support@placetta.com with your trip and we'll reply.",
      "buy_t": "Have Odelia prepare it",
      "std": "Standard",
      "exp": "Express",
      "by": "Ready by {d}",
      "on": "Ready {d}",
      "get": "Everything your application needs, on the government's own form, with each step to submit it.",
      "p_us": "Odelia prepares it",
      "p_gov": "Government fee, paid to the government",
      "p_gov_x": "On its page",
      "p_due": "Total due today",
      "p_k": "Price details",
      "by_o": "Prepared by Odelia",
      "pay": "Pay {p}",
      "wal": "Apple Pay, Google Pay, Link or any card",
      "pay_n": "Your fee back in full if Odelia can't prepare it. Paid on Stripe's secure page. We never ask for your passport number here.",
      "need_from": "Choose your passport first, at the top.",
      "paying": "Opening payment…",
      "bar_v": "{c} visa",
      "chk_t": "Have Odelia check and prepare it",
      "chk_us": "Odelia checks and prepares it",
      "chk_gov": "Told with the rule",
      "chk_n": "Your fee back in full if you don't need a visa, or Odelia can't prepare it. Paid on Stripe's secure page. We never ask for your passport number here.",
      "blk_t": "Placetta can't prepare this trip",
      "blk_p": "A United States embargo covers {c}, so Placetta can't prepare or charge for a visa from or to it.",
      "blk_btn": "Read the Treasury's page",
      "mate": "Add a friend",
      "send": "Send to a friend",
      "send_ok": "Link copied",
      "send_t": "Do you need a visa for {c}? See for your passport:",
    },
    zh: {
      "kfrom": "护照",
      "kto": "目的地",
      "any": "任何护照",
      "stay": "须知",
      "how": "申请方式",
      "online": "在该国政府官网在线申请",
      "fee": "政府收费",
      "depends": "请先在上方选择护照，这里会告诉你是否需要它。",
      "yours": "持{f}护照，出行前需要办理。",
      "yours_eta": "持{f}护照，出行前需要办理这项许可。",
      "arr_too": "持{f}护照，通常也可以办理落地签证。",
      "free_t": "你不需要签证",
      "free_p": "持{f}护照短期前往{c}，无需签证。",
      "free_d": "最长 {n} 天",
      "move_p": "持{f}护照可自由前往{c}，无需签证。",
      "move_g": "欧盟、冰岛、列支敦士登、挪威和瑞士公民可在这些国家之间自由往来，其他旅客的 90 天限制不适用于你。",
      "free_k": "可停留",
      "free_g": "适用于旅游、探亲或商务会面，不适用于工作或学习。",
      "held_t": "有美国签证或绿卡吗？",
      "helds_t": "已有以下任一签证吗？",
      "helds_p": "有的话（美国绿卡也算），去{c}可能不用再办签证。",
      "held_h": "不需要另办签证",
      "held_p": "有的话，去{c}可能不用再办签证。",
      "held_yes": "有",
      "held_no": "我没有{v}",
      "held_k": "请携带",
      "held_b": "护照，以及{v}原件",
      "own_h": "这里的签证你已经有了",
      "own_s": "前往{c}需要的正是{v}。订票前请核对有效期和可入境次数。",
      "arr_t": "落地即可办理签证",
      "arr_p": "持{f}护照可在{c}边境办理签证。",
      "eta_t": "你需要的是电子旅行许可，不是签证",
      "eta_p": "持{f}护照短期前往{c}无需签证，但出行前须在线办理旅行许可{e}，在该国政府网站申请。",
      "no_t": "这本护照被禁止或暂停入境",
      "no_p": "公开记录显示，{c}禁止或暂停持{f}护照者入境。预订行程前，请先咨询其使馆。",
      "chg_t": "这一项由 Odelia 先替你查",
      "chg_p": "持{f}护照前往{c}的规定最近有变化，或尚无记录。Odelia 现在就可以替你查阅该国政府的官方页面，不收费。",
      "now_t": "当场替你查",
      "now_n": "针对{f}护照，只查{c}政府自己的页面。约一分钟，无需邮箱。",
      "now_b": "现在就查",
      "now_w": "Odelia 正在查阅{c}政府的官方页面",
      "now_wn": "约一分钟，查到后会自动显示在这里。",
      "got_t": "{c}政府的规定",
      "got_p": "以下来自其官方页面，针对{f}护照。",
      "got_s": "Odelia 在其官方页面的搜索结果中查到，针对{f}护照。请打开原文确认。",
      "got_a": "需要 Odelia 代为准备吗？留下邮箱。",
      "got_x": "以下内容没有写明你是否需要签证。",
      "got_o": "这些页面没有写明你是否需要签证。留下邮箱，由我们的团队免费确认。",
      "non_t": "Odelia 没能在官方页面上确认。留下邮箱，由我们的团队免费查阅。",
      "per_t": "你需要的是通行证，不是签证",
      "per_p": "从{f}前往{c}，使用：{p}。快哉不代办。",
      "not_on": "{c}政府公布的免签名单中没有这本护照。",
      "need_t": "前往{c}需要签证",
      "need_p": "持{f}护照，出行前须取得{c}签证。Odelia 会查阅该国政府的规定，用官方表格备好申请，并列出需要一并提交的材料。",
      "rec_k": "依据",
      "rec": "公开的入境规定记录如此，{a}与{b}两次一致。规定可能变化，出发前请再看一眼政府页面。",
      "rec_form": "有些国家还要求所有旅客在线填写免费的入境申报。",
      "card_k": "落地前",
      "time": "办理时间",
      "rec_go": "政府官方页面",
      "nil_t": "无需付费",
      "nil_p": "停留更久、工作或学习？Odelia 免费告诉你需要哪种签证。",
      "nil_a": "出发前无需办理签证",
      "nil_ap": "如有费用，在边境缴付。停留更久或在当地工作？问问 Odelia，免费。",
      "nil_ask": "问问 Odelia，免费",
      "nil_btn": "问 Odelia",
      "ngo": "我在非营利组织、NGO 或人道援助机构工作：优惠 {p}%",
      "ngo_org": "所在机构名称",
      "ngo_miss": "请先填写所在机构名称，再付款。",
      "ngo_n": "Odelia 开始准备前，我们会向您的机构核实。如无法核实，服务费全额退还。",
      "also": "这趟行程还可以：",
      "src": "摘自该国政府官网",
      "read": "原文见",
      "stamp": "官方原文已核对",
      "none_t": "这一行程由 Odelia 为你核查",
      "none_p": "Odelia 会查阅该国政府针对你护照的官方规定，并准备所需材料。如果你不需要签证，她会告诉你，服务费退还。",
      "pick": "这是一个示例。选好行程，你自己的签证就会出现在这里。",
      "choose": "选择我的行程",
      "adv": "因此对这个国家，我们只为你指向政府的官方页面。",
      "adv_btn": "打开政府官方页面",
      "ok": "收到。Odelia 已经开始处理，我们会在一个工作日内邮件回复。",
      "again": "再查一个国家",
      "ask_t": "交给 Odelia 准备",
      "none_ask": "交给 Odelia 核对",
      "email": "邮箱",
      "email_ph": "你的邮箱",
      "btn": "替我准备",
      "none_btn": "替我核对",
      "note": "查询免费。任何费用都会先报价再收取，我们从不索要护照号码。",
      "bad": "请填写邮箱。",
      "sending": "正在发送…",
      "err": "发送失败，请写信至 support@placetta.com。",
      "fail": "列表没有加载出来。请把行程发到 support@placetta.com，我们会回复。",
      "buy_t": "交给 Odelia 准备",
      "std": "标准",
      "exp": "加急",
      "by": "{d}前备好",
      "on": "{d}备好",
      "get": "申请所需的一切，用政府的官方表格备好，并附上提交的每一步。",
      "p_us": "Odelia 准备申请",
      "p_gov": "政府收费，付给政府",
      "p_gov_x": "见官方页面",
      "p_due": "今天应付合计",
      "p_k": "价格明细",
      "by_o": "由 Odelia 准备",
      "pay": "支付 {p}",
      "wal": "Apple Pay、Google Pay、Link 或银行卡",
      "pay_n": "如果 Odelia 无法准备，服务费全额退还。在 Stripe 的安全页面付款。我们在这里从不索要护照号码。",
      "need_from": "请先在上方选择你的护照。",
      "paying": "正在打开付款…",
      "bar_v": "{c}签证",
      "chk_t": "交给 Odelia 核查并准备",
      "chk_us": "Odelia 核查并准备",
      "chk_gov": "随规定告知",
      "chk_n": "如果你不需要签证，或 Odelia 无法准备，服务费全额退还。在 Stripe 的安全页面付款。我们在这里从不索要护照号码。",
      "blk_t": "快哉无法办理这一行程",
      "blk_p": "美国的全面禁运涵盖{c}，因此快哉无法办理往返该地的签证，也不会收费。",
      "blk_btn": "查看美国财政部页面",
      "mate": "加上朋友",
      "send": "发给朋友",
      "send_ok": "链接已复制",
      "send_t": "去{c}要不要签证？看看你的护照：",
    },
  };

  /* The pass: a stub (the passport, the way, the place) and a body (the visa, the government's sentence with its
     stamp, the strip that asks), two boxes cut where they meet, so either can grow with its words.
     v: { l (0 English, 1 Chinese), lang, example, from: {code, name} or null, to: {code, name},
     r: the route or null, also: a second route or null, depends, advise: [words, url] or null, sent, email,
     says: with no route, up to 2 of { say: [en, zh], quote, url, host } from that government's own page }. */
  /* Placetta's fee for preparing a visa and the business days it takes: src/visas/sell.ts VISA_TIERS, the same numbers
     (scripts/visas-page-test.mjs checks). */
  const TIERS = { standard: 49, express: 89 }, DAYS = { standard: 2, express: 1 };
  const usd = n => "$" + n;
  /* Each destination has its own price, by the kind of visa (src/visas/sell.ts VISA_PRICES): the route carries it in
     the data ([Standard, Express]); a trip Odelia checks first is the data's `check` price. TIERS is the eVisa's. */
  // the visitor, the session and the first source (site/track.js), so a payment is credited to what brought it
  const trackIds = () => { try { const x = window.plIds && window.plIds(); if (!x) return {}; let src = ""; try { src = localStorage.getItem("pl-first") || ""; } catch { /* none kept */ } return { sid: x.sid, vid: x.vid, src }; } catch { return {}; } };
  const listOf = (r, k) => { if (r && r.price) return r.price[k === "express" ? 1 : 0]; try { return data && data.check || TIERS.standard; } catch { return TIERS.standard; } };
  // the nonprofit rate (src/visas/sell.ts ngoPrice): a quarter off Placetta's fee, the same rounding as the checkout
  const ngo = { on: false, org: "" };
  const priceOf = (r, k) => { const n = listOf(r, k), off = data && data.ngo; return ngo.on && off ? Math.round(n * (100 - off) / 100) : n; };
  /* The day it is ready, as the order's email will name it (supabase/functions/visa/order.ts visaEmails): business
     days from today, counted in UTC on both sides so the page and the email promise the same day. */
  function readyBy(today, n) {
    const d = new Date((today || new Date().toISOString().slice(0, 10)) + "T00:00:00Z");
    while (n > 0) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() % 6 !== 0) n--; }
    return d;
  }
  const dueDay = (d, l, long) => d.toLocaleDateString(l ? "zh-CN" : "en-US", { weekday: long ? "long" : "short", month: long ? "long" : "short", day: "numeric", timeZone: "UTC" });
  /* What the pay form says for a trip, at each speed: the button, the day, the total. The phone's bar reads it too. */
  function OFFER(v, W) {
    const check = !v.r, l = v.l, t = check ? "standard" : v.tier === "express" ? "express" : "standard";
    const at = k => { const d = readyBy(v.today, DAYS[k]), n = priceOf(v.r, k); return { n, usd: usd(n), pay: W.pay.replace("{p}", usd(n)), by: W.by.replace("{d}", dueDay(d, l)), on: W.on.replace("{d}", dueDay(d, l)), ready: W.by.replace("{d}", dueDay(d, l, true)) }; };
    return { check, t, standard: at("standard"), express: at("express") };
  }
  /* Paying for it, as Airbnb closes a stay and Amazon names the day: nothing to type. The trip is already chosen, so
     the form is a speed, the day it is ready, the price itemized and one button; Stripe's page takes the email with
     the payment (a wallet there is one tap). A trip no one has checked has one speed (src/visas/sell.ts CHECK_TIER). */
  function BUY(v, W) {
    const r = v.r, o = OFFER(v, W), check = o.check, t = o.t, l = v.l, now = o[t];
    const gov = check ? W.chk_gov : r.fee ? r.fee[1] + " " + r.fee[0].toLocaleString(l ? "zh-CN" : "en-US") : W.p_gov_x;
    // text that changes with the speed carries both, so choosing one redraws nothing
    const both = k => `data-t-standard="${esc(o.standard[k])}" data-t-express="${esc(o.express[k])}"`;
    const tier = (k, name) => `<label class="vz-tier"><input type="radio" name="tier" value="${k}"${k === t ? " checked" : ""}><span class="vz-tier-n">${name}</span><span class="vz-tier-w">${esc(o[k].on)}</span><b class="vz-tier-p">${o[k].usd}</b></label>`;
    /* Airbnb's "Confirm and pay": the choice and what it gets on the left; on the right a card with the thing bought,
       its price details and the one button (Dec 17, second pass) */
    return `<form class="vz-ask vz-buy${check ? " vz-buy-chk" : ""}" data-visa-buy novalidate><p class="vz-ask-t">${check ? W.chk_t : W.buy_t}</p>`
      + `<div class="vz-buy-a">` + (check ? "" : `<div class="vz-tiers" role="radiogroup" aria-label="${W.buy_t}">${tier("standard", W.std)}${tier("express", W.exp)}</div>`)
      + `<p class="vz-get"><b ${both("ready")}>${esc(now.ready)}</b><span>${W.get}</span></p>`
      + `<p class="vz-ask-n">${check ? W.chk_n : W.pay_n}</p></div>`
      + `<div class="vz-buy-b"><p class="vz-sum-h">${flag(v.to.code)}<span><b>${esc(check ? v.to.name : r.name[l])}</b><small>${check ? W.chk_us : W.by_o}</small></span></p>`
      + `<p class="vz-sum-k">${W.p_k}</p><dl class="vz-price"><div><dt>${check ? W.chk_us : W.p_us}</dt><dd ${both("usd")}>${now.usd}</dd></div><div><dt>${check ? W.fee : W.p_gov}</dt><dd>${esc(gov)}</dd></div><div class="vz-price-due"><dt>${W.p_due}</dt><dd data-p-due ${both("usd")}>${now.usd}</dd></div></dl>`
      + (data && data.ngo ? `<label class="vz-ngo"><input type="checkbox" name="ngo"${ngo.on ? " checked" : ""}> <span>${esc(W.ngo.replace("{p}", data.ngo))}</span></label>`
        + (ngo.on ? `<input class="vz-ngo-org" name="org" autocomplete="organization" maxlength="120" placeholder="${esc(W.ngo_org)}" aria-label="${esc(W.ngo_org)}" value="${esc(ngo.org)}"><p class="vz-ngo-n" role="status">${esc(W.ngo_n)}</p>` : "") : "")
      + `<div class="vz-xp" data-wallets hidden></div>`
      + `<button class="gv-btn vz-pay" type="submit" ${both("pay")}>${esc(now.pay)}</button>`
      + `<p class="vz-wal">${W.wal}</p></div>`
      + `<p class="gv-status" role="status" aria-live="polite"></p></form>`;
  }
  function PASS(v, W) {
    const r = v.r, l = v.l, id = "vz-email-" + v.lang, st = v.st;
    // the words of this trip: the passport, the place, and whatever else the line names
    const say = (k, more) => { let t = W[k]; for (const [a, b] of Object.entries({ f: v.from ? v.from.name : "", c: l ? v.to.name : THE(v.to.name), g: THE(v.to.name) + (/s$/.test(v.to.name) ? "'" : "'s"), ...(more || {}) })) t = t.split("{" + a + "}").join(b); return esc(t); };
    const page = v.page ? `<p class="vz-src"><a href="${esc(v.page)}" target="_blank" rel="noopener">${W.rec_go}</a></p>` : "";
    const month = iso => new Date(iso + "T00:00:00Z").toLocaleDateString(l ? "zh-CN" : "en-GB", { year: "numeric", month: "long", timeZone: "UTC" });
    // a government that has settled it itself (need.gov) is quoted in the record's place, with its own page
    const record = () => v.gov ? `<div class="vz-proof"><p class="vz-k">${W.rec_k}</p><p class="vz-rec">${esc(v.gov[l])}</p><p class="vz-src"><a href="${esc(v.gov[2])}" target="_blank" rel="noopener">${W.rec_go}</a></p></div>` : `<div class="vz-proof"><p class="vz-k">${W.rec_k}</p><p class="vz-rec">${say("rec", { a: month(v.read[0]), b: month(v.read[1]) })}${v.card ? "" : (l ? "" : " ") + W.rec_form}</p>${page}</div>`;
    const long = n => n.split(/[ -]/).some(w => w.length > 9) ? " vz-long" : "";
    const stub = `<div class="vz-stub"><p class="vz-leg"><span class="vz-k">${W.kfrom}</span><span class="vz-place${v.from ? long(v.from.name) : ""}">${v.from ? flag(v.from.code) + `<b>${esc(v.from.name)}</b>` : `<b class="vz-any">${W.any}</b>`}</span></p>`
      + `<span class="vz-way" aria-hidden="true">${PLANE}</span>`
      + `<p class="vz-leg"><span class="vz-k">${W.kto}</span><span class="vz-place${long(v.to.name)}">${flag(v.to.code)}<b>${esc(v.to.name)}</b></span></p></div>`;
    // the free form that country has every visitor fill in online before landing (src/visas/arrival.ts), with its own address
    const card = v.card ? `<div><dt>${W.card_k}</dt><dd>${esc(v.card[l])} <a href="${esc(v.card[2])}" target="_blank" rel="noopener" translate="no" data-no-hant>${esc(v.card[2].replace(/^https:\/\/(www\.)?/, "").split("/")[0])}</a></dd></div>` : "";
    // what that government's own page says, where Placetta has read it (world_says): our plain words, and the page's sentence
    const told = v.says || [], lines = told.slice(0, 2).map(x => `<p class="vz-say">${esc(x.say[l])}</p>`).join("");
    // beside an answer that rests on something else (a visa is needed, a rule that moved), they are rows of facts: what it
    // costs, how long it takes, what else to know, each with the page it stands on
    const rowsOf = list => list.filter(x => x.kind !== "later").map(x => `<div><dt>${x.kind === "fee" || x.kind === "both" ? W.fee : x.kind === "time" ? W.time : W.stay}</dt><dd>${esc(x.say[l])} <a href="${esc(x.url)}" target="_blank" rel="noopener" translate="no" data-no-hant>${esc(x.host)}</a></dd></div>`).join("");
    // a trip read first: what Odelia found when a traveler asked (READS), in the place of what the record can't say
    const got = st === "changed" && v.asks && v.asks.state === "read" ? v.asks.facts : null, rows = rowsOf(got || told);
    const quoted = x => `<div class="vz-proof"><p class="vz-k">${W.src}</p><blockquote class="vz-q" cite="${esc(x.url)}" translate="no" data-no-hant>“${esc(x.quote)}”</blockquote><p class="vz-src">${W.read} <a href="${esc(x.url)}" target="_blank" rel="noopener" translate="no" data-no-hant>${esc(x.host)}</a></p></div>`;
    let main, proof = "";
    if (v.blocked) {
      main = `<div class="vz-main vz-main-none"><h2 class="vz-name">${W.blk_t}</h2><p class="vz-who">${esc(W.blk_p.replace("{c}", v.blocked.name))}</p></div>`;
    } else if (st && st !== "own" && st !== "need") {
      // answered before anything is offered: no visa, one given at the border, a permit, a passport not admitted, a rule that moved
      const K = { free: "free", held: "free", arrival: "arr", eta: "eta", no: "no", changed: "chg", permit: "per" }[st];
      // a visa on arrival the library has read on that government's page: its own sentence, and what it says to bring
      const there = st === "arrival" && v.r0 && (v.r0.on || "").includes("a") ? v.r0 : null, more = (there ? `<div><dt>${W.stay}</dt><dd>${esc(there.stay[l])}</dd></div>` : "") + (st === "changed" ? rows : "") + card;
      main = `<div class="vz-main vz-main-say vz-say-${st}"><h2 class="vz-name">${say(got ? "got_t" : st === "held" ? (v.held.own ? "own_h" : "held_h") : K + "_t")}</h2><p class="vz-who">${st === "held" ? v.held.own ? say("own_s", { v: v.held.name }) : esc(v.held.say) : say(got ? (got.some(x => x.via) ? "got_s" : "got_p") : v.move ? "move_p" : K + "_p", { p: v.permit || "", e: v.eta ? (l ? "（" + v.eta + "）" : " (" + v.eta + ")") : "" })}${got && !got.some(x => x.answers) ? (l ? "" : " ") + W.got_x : ""}</p>`
        + (st === "held" ? `<dl class="vz-facts">${v.held.days ? `<div><dt>${W.free_k}</dt><dd>${say("free_d", { n: v.held.days })}</dd></div>` : ""}<div><dt>${W.held_k}</dt><dd>${say("held_b", { v: v.held.name })}</dd></div>${card}</dl>` : st === "free" ? `<dl class="vz-facts">${v.days ? `<div><dt>${W.free_k}</dt><dd>${say("free_d", { n: v.days })}</dd></div>` : ""}<div><dt>${W.stay}</dt><dd>${v.move ? W.move_g : W.free_g}</dd></div>${card}</dl>` : more && st !== "no" && st !== "permit" ? `<dl class="vz-facts">${more}</dl>` : "")
        + (v.also ? `<p class="vz-also"><a href="${esc(v.also.url)}" target="_blank" rel="noopener">${esc(v.also.name[l])}</a> ${esc(v.also.stay[l])}</p>` : "") + (st === "changed" ? "" : lines) + `</div>`;
      if (st === "held") proof = v.held.quote ? quoted(v.held) : "";
      else if (got) proof = quoted(got.find(x => x.answers) || got.find(x => x.kind === "rule") || got[0]);
      else if ((told.length && st !== "changed") || there) proof = quoted(told[0] || there);
      else if (st !== "changed" && st !== "permit" && !v.move) proof = record();
      else if (page) proof = `<div class="vz-proof">${page}</div>`;
    } else if (r && st !== "need") {
      const facts = [...(v.none && v.days ? [[W.free_k, W.free_d.replace("{n}", v.days)]] : []), [W.stay, r.stay[l]]];
      if (r.online) facts.push([W.how, W.online]);
      if (r.fee) facts.push([W.fee, r.fee[1] + " " + r.fee[0].toLocaleString(l ? "zh-CN" : "en-US")]);
      main = `<div class="vz-main${v.none ? " vz-say-free" : ""}"><h2 class="vz-name">${v.none ? W.free_t : esc(r.name[l])}</h2>${v.via ? `<p class="vz-who"><a href="${esc(v.via[1])}" target="_blank" rel="noopener">${esc(v.via[0])}</a></p>` : ""}<p class="vz-who">${v.none ? say("free_p") + (v.days ? "" : (l ? "" : " ") + esc(r.who[l])) : esc(r.who[l])}</p>`
        + `<dl class="vz-facts">${facts.map(([k, x]) => `<div><dt>${k}</dt><dd>${esc(x)}</dd></div>`).join("")}${card}</dl>`
        + (v.example ? "" : v.needs ? `<p class="vz-dep">${say(v.needs)}</p>` : v.depends && !v.from ? `<p class="vz-dep">${W.depends}</p>` : "")
        + (v.also ? `<p class="vz-also">${W.also} <a href="${esc(v.also.url)}" target="_blank" rel="noopener">${esc(v.also.name[l])}</a></p>` : "") + `</div>`;
      const when = day(r.seen, l);
      proof = `<div class="vz-proof"><p class="vz-k">${W.src}</p><blockquote class="vz-q" cite="${esc(r.url)}" translate="no" data-no-hant>“${esc(r.quote)}”</blockquote>`
        + `<p class="vz-src">${W.read} <a href="${esc(r.url)}" target="_blank" rel="noopener" translate="no" data-no-hant>${esc(r.host)}</a></p>`
        + `<p class="vz-stamp" role="img" aria-label="${W.stamp}, ${when}"><b>${W.stamp}</b><span>${when}</span></p></div>`;
    } else {
      // a visa is needed and no route here is this passport's: its government's list or page, else the record
      const need = st === "need";
      main = `<div class="vz-main vz-main-none"><h2 class="vz-name">${need ? say("need_t") : W.none_t}</h2><p class="vz-who">${v.advise ? esc(v.advise[0]) : need ? say("need_p") : W.none_p}</p>${need && v.r0 && v.r0.full ? `<p class="vz-say">${say("not_on")}</p>` : ""}${need ? "" : lines}${card || (need && rows) ? `<dl class="vz-facts">${need ? rows : ""}${card}</dl>` : ""}</div>`;
      if (told.length && !need) proof = quoted(told[0]);
      else if (need) proof = v.r0 && v.r0.full ? quoted(v.r0) : record();
    }
    let ask;
    if (v.example) ask = `<div class="vz-ask vz-ask-x"><p class="vz-ask-t">${W.pick}</p><button type="button" class="gv-btn" data-choose>${W.choose}</button></div>`;
    else if (v.blocked) ask = `<div class="vz-ask vz-ask-x"><a class="gv-btn gv-ghost" href="${esc(v.blocked.url)}" target="_blank" rel="noopener">${W.blk_btn}</a></div>`;
    // where the law reserves paid advice: the government's page, and the rule only where there is something to apply for
    else if (v.move || (v.advise && (st === "free" || st === "arrival" || st === "no" || st === "permit"))) ask = `<div class="vz-ask vz-ask-x"><p class="vz-ask-t">${st === "free" ? W.nil_t : st === "arrival" ? W.nil_a : ""}</p><button type="button" class="gv-btn gv-ghost" data-choose>${W.again}</button></div>`;
    else if (v.advise) ask = `<div class="vz-ask vz-ask-x"><p class="vz-ask-t vz-ask-rule">${r || st ? esc(v.advise[0]) + " " : ""}${W.adv}</p><a class="gv-btn" href="${esc(v.go || (r ? r.url : v.page || v.advise[1]))}" target="_blank" rel="noopener">${W.adv_btn}</a></div>`;
    else if (st === "held") ask = `<div class="vz-ask vz-ask-x"><div class="vz-ask-h"><p class="vz-ask-t">${W.nil_t}</p><button type="button" class="vz-no-us" data-have-not="${v.held.v}">${say("held_no", { v: v.held.short })}</button></div><button type="button" class="gv-btn gv-ghost" data-choose>${W.again}</button></div>`;
    else if (st === "no" || st === "permit") ask = `<div class="vz-ask vz-ask-x"><button type="button" class="gv-btn gv-ghost" data-choose>${W.again}</button></div>`;
    else if (!v.sent && (st === "need" || (!st && (!r || r.sell)) || (st === "own" && r.sell))) ask = BUY(v, W);
    else if (v.sent) ask = `<div class="vz-ask vz-ask-x vz-ask-ok"><p class="vz-ask-t">${TICK}<span>${W.ok}</span></p><button type="button" class="gv-btn gv-ghost" data-choose>${W.again}</button></div>`;
    // a trip nobody has an answer for: one press, and she reads that government's pages while the traveler waits
    else if (st === "changed" && v.asks && v.asks.state === "reading") ask = `<div class="vz-ask vz-ask-now" role="status"><div class="vz-ask-h"><p class="vz-ask-t">${say("now_w")}</p><p class="vz-ask-s">${W.now_wn}</p></div><p class="vz-run" aria-hidden="true"><i></i></p></div>`;
    else if (st === "changed" && v.from && !v.asks) ask = `<div class="vz-ask"><div class="vz-ask-h"><p class="vz-ask-t">${W.now_t}</p><p class="vz-ask-s">${say("now_n")}</p></div><button type="button" class="gv-btn" data-read-now>${W.now_b}</button></div>`;
    else ask = `<form class="vz-ask" data-visa-form novalidate>${st && st !== "changed" ? `<div class="vz-ask-h"><p class="vz-ask-t">${st === "arrival" ? W.nil_a : W.nil_t}</p><p class="vz-ask-s">${st === "arrival" ? W.nil_ap : W.nil_p}</p></div>` : `<p class="vz-ask-t">${got ? (got.some(x => x.answers) ? W.got_a : W.got_o) : st === "changed" && v.asks ? W.non_t : st ? W.nil_ask : r ? W.ask_t : W.none_ask}</p>`}`
      + `<div class="vz-ask-f"><label class="vz-vh" for="${id}">${W.email}</label><input id="${id}" name="email" type="email" inputmode="email" autocomplete="email" required placeholder="${W.email_ph}" value="${esc(v.email || "")}">`
      + `<button class="gv-btn" type="submit">${st ? W.nil_btn : r ? W.btn : W.none_btn}</button></div>`
      + `<p class="vz-ask-n">${W.note}</p><p class="gv-status" role="status" aria-live="polite"></p></form>`;
    // asked before a price: many who need a visa for Mexico already hold what Mexico accepts in its place
    const have = v.takes && v.takes.length ? `<div class="vz-have"><p><b>${v.takes.length > 1 ? W.helds_t : W.held_t}</b><span>${say(v.takes.length > 1 ? "helds_p" : "held_p")}</span></p><div class="vz-have-b">${v.takes.map(([k, name]) => v.takes.length > 1 ? `<button type="button" data-have="${k}"><img src="${flagSrc(k === "SCH" ? "EU" : k)}" alt="" width="20" height="15" decoding="async"><span>${name}</span></button>` : `<button type="button" data-have="${k}">${W.held_yes}</button>`).join("")}</div></div>` : "";
    // an answer is worth passing on: a friend's passport beside this one (site/world.js), or this place sent to them
    const on = v.example || v.blocked ? "" : `<div class="vz-on"><button type="button" data-mate><img src="/img/friends/rabbit.webp" alt="" width="28" height="28" decoding="async"><span>${W.mate}</span></button><button type="button" data-send><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M10 12.5V3m0 0L6.4 6.6M10 3l3.6 3.6M4 10.5v4.2A2.3 2.3 0 0 0 6.3 17h7.4a2.3 2.3 0 0 0 2.3-2.3v-4.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${W.send}</span></button></div>`;
    return `<div class="vz-pass${r ? "" : " vz-pass-none"}">${stub}<div class="vz-body">${main}${proof}${have}${ask}</div></div>${on}`;
  }
  /* Which route answers a passport and a place: one for other passports is never shown as yours, and the ones written
     for your passport come first. Macau is MAC in the library and MO in some lists. */
  const same = (list, who) => list.includes(who) || (who === "MAC" && list.includes("MO")) || (who === "MO" && list.includes("MAC"));
  function FITS(place, who) {
    return place.routes.filter(r => !(r.notFor && who && same(r.notFor, who)) && (r.only ? (who ? same(r.only, who) : false) : true))
      .sort((a, b) => Number(!a.only) - Number(!b.only));
  }
  // the article some names take inside an English sentence: "enters the Bahamas", never "enters Bahamas"
  const THE = n => /^(United |Bahamas|Gambia|Maldives|Philippines|Netherlands|Comoros|Dominican R|Central African|Democratic R|Republic of|Caribbean N|Isle of|British |French S)|(Islands|Territory)$/.test(n) ? "the " + n : n;
  /* Whether this passport needs a visa there: the data's `need`, read by the same rule as src/visas/need.ts needOf
     (scripts/visas-page-test.mjs checks the two on every pair). */
  const KIND = { a: "arrival", e: "evisa", t: "eta", v: "visa", x: "no", "?": "changed", 0: "free", "-": "free" };
  const mac = c => c === "MO" ? "MAC" : c;
  function LETTER_OF(n, from, to) {
    const f = mac(from), d = mac(to), i = n.pass.split(" ").indexOf(n.as[f] || f), row = n.to[d] || n.to[n.place[d] || ""];
    return i >= 0 && row ? row[i] : ".";
  }
  function NEED(n, from, to) {
    if (!n || !from) return null;
    if (n.permit[mac(from) + ">" + mac(to)]) return { k: "permit" };
    const c = LETTER_OF(n, from, to);
    return n.days[c] ? { k: "free", days: n.days[c] } : KIND[c] ? { k: KIND[c] } : null;
  }
  /* The arrival card this passport fills in there (src/visas/arrival.ts arrivalCard, the same rule). */
  const APART = ["CN", "HK", "MAC", "MO", "TW"];
  const CARD = (d, to, from) => { const c = d && d.cards && d.cards[to]; return !c || from === to || (from && ((c[3] || []).includes(from) || (APART.includes(from) && APART.includes(to)))) ? null : c; };
  /* What a government's own page settles for this trip, where the table says the same (src/visas/need.ts govSays, the same rule). */
  const GOV = (n, from, to) => { const g = n && n.gov && from ? n.gov[(n.as[from] || from) + ">" + to] || n.gov["*>" + to] : null; return g && g[3] === LETTER_OF(n, from, to) ? g : null; };
  /* The visas a traveler already holds (src/visas/need.ts, the same rule), written after a passport's code as a link carries them:
     "-US-SCH". A visa opens its own country, and the places whose government takes it instead of theirs: those words, that page,
     the days. TAKES: the ones worth asking about before a price, which leaves out the country's own (nobody forgets that one). */
  const HOLDS = has => String(has || "").split("-").filter(Boolean);
  const FITS_HELD = (n, from, to, v) => n.held.v[v][4].includes(from) ? null : (n.held.by[to] || []).find(h => h[0].includes(v) && (!h[6] || h[6].includes(from)) && !(h[7] || []).includes(from)) || null;
  const TAKES = (n, from, to) => !n || !n.held || !from || from === to ? [] : Object.keys(n.held.v).filter(v => FITS_HELD(n, from, to, v));
  function HELD(n, from, to, has) {
    if (!n || !n.held || !from || from === to) return null; const V = n.held.v, mine = HOLDS(has).filter(v => V[v] && !V[v][4].includes(from));
    const name = v => ({ v, short: V[v].slice(0, 2), name: V[v].slice(2, 4) }), own = mine.find(v => V[v][4].includes(to) && (NEED(n, from, V[v][4][0]) || {}).k !== "no"); if (own) return { ...name(own), own: true, days: own === "SCH" ? 90 : 0 };
    for (const v of mine) { const h = FITS_HELD(n, from, to, v); if (h) return { ...name(v), say: [1, 2].map(k => h[k].replace("{v}", V[v][1 + k])), quote: h[3], url: h[4], days: h[5] }; }
    return null;
  }
  /* The one answer for a passport and a place, before a price is shown (src/visas/need.ts answerFor, the same rule; the
     checkout refuses what this doesn't offer). The government's own list naming this passport comes first, then a
     complete list that doesn't name it, then the public record. st: null, the route is this passport's; "own", its
     government's list names it; "free", "arrival", "eta", "no", "changed", "permit": nothing is sold, and why; "need",
     a visa is needed and no route here is this passport's, so Odelia reads the rule and prepares it. move: free movement,
     with no limit of days; none: a list named the passport, and it needs no visa. */
  const LETTER = { visa: "v", evisa: "e", arrival: "a", eta: "t", free: "f" };
  function ANSWER(p, who, n) {
    const fits = FITS(p, who), paid = fits.filter(x => !x.free), first = paid[0] || fits[0] || null;
    if (!who) return { st: null, r: first, also: fits.find(x => x !== first) || null };
    if (n && p.code !== who && n.eea.includes(p.code) && (n.eea.includes(who) || (who !== "FO" && n.eea.includes(n.as[who])))) return { st: "free", move: true, r: null, r0: null };
    let d = NEED(n, who, p.code);
    const own = fits[0] && fits[0].only ? fits[0] : null;
    if (own && !own.free && d && (d.k === "free" || d.k === "changed")) return p.advise ? { st: null, r: own, also: null } : { st: "changed", r: null, r0: own };
    if (own) return { st: "own", r: own, also: own.free ? null : paid.find(x => x !== own) || null, days: d ? d.days : undefined, none: !!own.free && (!d || d.k === "free" || d.k === "changed") };
    const list = p.routes.find(x => x.full) || null, r0 = list || first;
    if (list && p.code !== who) d = d && d.k === "free" ? (list.free ? { k: "changed" } : d) : !d || d.k === "changed" || d.k === "eta" ? { k: "visa" } : d;
    if (!d || d.k === "changed") return p.advise ? { st: null, r: first, also: paid[1] || null } : { st: "changed", r: null, r0 };
    if (d.k === "no" || d.k === "permit") return { st: d.k, r: null, r0 };
    const mine = paid.filter(x => (x.on || "").includes(LETTER[d.k])), r = mine[0] || null;
    if (d.k === "free" && !r) return { st: "free", days: d.days, r: null, r0, also: paid.find(x => x.auth) || null };
    if (r && (r.sell || p.advise)) return { st: null, r, also: mine[1] || null, needs: d.k === "arrival" ? "arr_too" : r.auth ? "yours_eta" : "yours" };
    if (d.k === "arrival" || d.k === "eta") return { st: d.k, r: null, r0: r || r0 };
    return { st: "need", r: null, r0 };
  }
  /* The same answer in one word, for a color, a chip and a line (the globe, the shortcuts, the pictured places): "home", "free"
     (nothing to apply for), "easy" (asked for online, or given at the border: `by` says which), "first" (a visa before the
     trip), "no" (barred or suspended) and "open" (no settled record: Odelia reads it when asked). */
  const EVISA = r => !!r && (!!r.online || /\be-?visa\b/i.test(r.name[0])) && !r.auth;
  function WAY(p, who, n, has) {
    const w = BASE(p, who, n), h = has && (w.k === "first" || w.k === "easy" || w.k === "open") && w.by !== "permit" ? HELD(n, who, p.code, has) : null;
    return h ? { k: "free", v: h.v, n: h.short, ...(h.own ? { own: 1 } : {}), ...(h.days ? { days: h.days } : {}) } : w;   // a visa already held does for it
  }
  function BASE(p, who, n) {
    if (mac(p.code) === mac(who)) return { k: "home" };
    const a = ANSWER(p, who, n), d = NEED(n, who, p.code), kind = d && { arrival: "arr", eta: "eta", evisa: "evi" }[d.k];
    if (a.st === "free") return { k: "free", days: a.days, move: a.move };
    if (a.st === "changed") return { k: "open" };
    if (a.st === "no") return { k: "no" };
    if (a.st === "permit") return { k: "first", by: "permit" };
    if (a.st === "arrival" || a.st === "eta") return { k: "easy", by: a.st === "eta" ? "eta" : "arr" };
    if (a.st === "need") return { k: "first" };
    // a place whose law reserves paid advice shows its route whatever the record says: with nothing settled, that isn't an answer
    if (!a.st && !a.needs && !(a.r && a.r.only)) return { k: "open" };
    if (a.r && a.r.free) return { k: "free", days: a.days };
    if (kind) return { k: "easy", by: kind };
    if (a.r && a.r.auth) return { k: "easy", by: "eta" };
    if (a.r && a.st === "own" && /on arrival/i.test(a.r.name[0])) return { k: "easy", by: "arr" };
    return EVISA(a.r) ? { k: "easy", by: "evi" } : { k: "first" };
  }
  /* and in words: a whole line, or the two that fit a chip */
  const WAYS = {
    en: { home: ["Home", "Home"], free: ["No visa", "No visa"], days: "No visa, up to {n} days", held: "No other visa, with your {v}", own: "Covered by your {v}", move: "No visa, free movement", arr: ["Visa on arrival", "On arrival"], eta: ["Online authorization", "Online"], evi: ["e-Visa, online", "e-Visa"],
      first: ["Visa first", "Visa first"], permit: ["Permit first", "Permit first"], no: ["Entry suspended", "Suspended"], open: ["Odelia reads this one", "Ask Odelia"] },
    zh: { home: ["本国", "本国"], free: ["免签", "免签"], days: "免签，最长 {n} 天", held: "持{v}免签", own: "已有{v}", move: "免签，自由往来", arr: ["落地签证", "落地签"], eta: ["在线旅行许可", "在线许可"], evi: ["在线电子签证", "电子签"],
      first: ["需先办签证", "需签证"], permit: ["需先办通行证", "需通行证"], no: ["暂停入境", "暂停入境"], open: ["由 Odelia 查阅", "Odelia 查阅"] },
  };
  const SAY = (w, l, short) => { const T = WAYS[l ? "zh" : "en"]; return !short && w.v ? T[w.own ? "own" : "held"].replace("{v}", w.n[l ? 1 : 0]) : !short && w.k === "free" && w.move ? T.move : !short && w.k === "free" && w.days ? T.days.replace("{n}", w.days) : T[w.by || w.k][short ? 1 : 0]; };
  if (typeof document === "undefined") { globalThis.__visaWay = WAY; globalThis.__visaSay = SAY; globalThis.__visaNeed = NEED; globalThis.__visaHeld = HELD; globalThis.__visaTakes = TAKES; globalThis.__visaThe = THE; globalThis.__visaAnswer = ANSWER; globalThis.__visaCard = CARD; globalThis.__visaGov = GOV; globalThis.__visaPass = PASS; globalThis.__visaFits = FITS; globalThis.__visaWords = WORDS; globalThis.__visaTiers = TIERS; globalThis.__visaDays = DAYS; globalThis.__visaReadyBy = readyBy; return; }

  const URL_ = "https://esquxzcfsylffuijvzec.supabase.co/rest/v1/plan_requests", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
  const uuid = () => crypto.randomUUID ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
  const zhNow = () => (document.documentElement.lang || "").startsWith("zh");
  const track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event, lang: document.documentElement.lang, ts: Date.now() }, more)); } catch { /* counting never stops the page */ } };
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the header's button opens a business owner's plan; a traveller on this page means to check a visa
  const cta = document.querySelector(".snav .cta");
  if (cta) {
    cta.removeAttribute("data-n");
    const set = () => { cta.textContent = zhNow() ? "查签证" : "Check my visa"; cta.href = document.querySelector("[data-visa]") ? "#check-" + (zhNow() ? "zh" : "en") : "/visas"; };
    set(); new MutationObserver(set).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  /* The answers, loaded once for everything on the page that reads them (the search here, the globe in site/world.js). */
  let loading = null;
  const answers = () => loading || (loading = fetch("/data/visas.json").then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch(e => { loading = null; throw e; }));
  const cards = [...document.querySelectorAll("[data-visa]")];
  const picked = { from: "", to: "", has: "" }, sent = {};
  try { picked.has = localStorage.getItem("pl-has") || ""; } catch { /* private window: asked again */ }   // one choice, shown in both languages' cards
  let data = null, failed = false, email = "", later = false, tier = "standard";   // later: something was chosen before the answers arrived
  const cardNow = () => cards.find(c => c.offsetParent !== null) || cards[0];
  // a checked place, or one of the rest: no route yet, and the law's stop when there is one (scripts/visa-site.mjs `more`)
  const place = code => {
    if (!data) return null;
    const p = data.places.find(x => x.code === code);
    if (p) return p;
    const m = (data.more || []).find(x => x[0] === code);
    return m ? { code: m[0], name: [m[1], m[2]], routes: [], ...(m[3] ? { advise: [m[3], m[4], m[5]] } : {}) } : null;
  };
  const passport = code => data && data.passports.find(p => p[0] === code);

  function view(card) {
    const l = +card.dataset.l, lang = l ? "zh" : "en";
    const example = !picked.to;
    const who = picked.from || (example ? card.dataset.exampleFrom || "" : "");
    // the example is a place whose answer holds for the passport shown, so it never opens on "not checked yet"
    const p = example ? [card.dataset.example, "VN", "KE", "ID"].map(place).find(x => x && ANSWER(x, who, data.need).r) || data.places[0] : place(picked.to);
    const n = data.need, base = ANSWER(p, who, n), open = !example && !blockedOf(p, who, l) && ["first", "easy", "open"].includes(BASE(p, who, n).k) && base.st !== "permit", h = open ? HELD(n, who, p.code, picked.has) : null, a = h ? { st: "held", r: null, r0: null } : base, from = who && passport(who), permit = n && n.permit[who + ">" + p.code];
    return { l, lang, example, from: from ? { code: from[0], name: from[1 + l] } : null, to: { code: p.code, name: p.name[l] }, ...a, r: a.r || null, also: a.also || null,
      page: a.st === "eta" && n.eta[p.code] ? n.eta[p.code][1] : a.r0 ? a.r0.url : null, eta: a.st === "eta" && n.eta[p.code] ? n.eta[p.code][0] : null, go: a.r && a.r.auth && n && n.eta[p.code] ? n.eta[p.code][1] : null, read: n ? n.read : ["", ""], permit: permit ? permit[l] : null, depends: !!a.r && !a.r.only, via: p.via ? [p.via[6 + l], p.via[3]] : null, advise: p.advise ? [p.advise[l], p.advise[2]] : null, sent: !!sent[p.code], email, tier,
      asks: !example && a.st === "changed" ? READS[who + ">" + p.code] || null : null,
      card: example ? null : CARD(data, p.code, who), gov: a.st === "own" || a.st === "changed" ? null : GOV(n, who, p.code),
      blocked: example ? null : blockedOf(p, who, l), held: h ? { ...h, short: h.short[l], name: h.name[l], say: h.say ? h.say[l] : "", host: h.url ? hostOf(h.url) : "" } : null,
      takes: open && !h && !p.advise ? TAKES(n, who, p.code).map(k => [k, n.held.v[k][l].replace(/ visa$|签证$/, "")]) : [],
      says: !example && !p.advise && a.st !== "permit" && a.st !== "no" && (!p.routes.length || a.st === "need" || a.st === "changed") ? says(p.code, a.st === "need" || a.st === "changed" ? who : "") : null,
      today: new Date().toISOString().slice(0, 10) };
  }
  /* What that government says about visiting, for a place with no checked route, a passport none of its routes here is for, or
     a rule that moved: the sentences Placetta's researcher found on its own pages and saw there in the last 60 days
     (world_says, supabase/functions/research). Asked for once a trip; until it answers, or when it has nothing, the card
     stands as it is. With a passport it also gives what Odelia found when somebody on that passport asked about this place
     in the last three weeks (topic "trip"), so the next one doesn't have to ask. */
  const SAID = {}, READS = {};
  const factOf = x => ({ kind: String(x.kind || "rule"), say: [String(x.say_en), String(x.say_zh)], quote: String(x.quote), url: x.url, host: hostOf(x.url), via: x.via === "search", answers: x.answers === true });
  const hostOf = u => { try { const x = new URL(u); return x.protocol === "https:" ? x.host.replace(/^www\./, "") : ""; } catch { return ""; } };
  function says(code, from) {
    const key = code + ">" + (from || "");
    if (SAID[key]) return SAID[key];
    SAID[key] = [];
    fetch(URL_.replace("plan_requests", "rpc/world_says"), { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(from ? { p_cc: code, p_from: from } : { p_cc: code }) })
      .then(r => r.ok ? r.json() : [])
      .then(rows => {
        const all = (Array.isArray(rows) ? rows : []).filter(x => hostOf(x.url)), trip = all.filter(x => x.topic === "trip").map(factOf), got = all.filter(x => x.topic === "visit").slice(0, 3).map(factOf);
        if (trip.length && !READS[from + ">" + code]) READS[from + ">" + code] = { state: "read", facts: trip };
        SAID[key] = trip.length ? trip.slice(0, 4) : got;
        if (SAID[key].length) redraw(from, code);
      }).catch(() => { /* the card says what it said */ });
    return SAID[key];
  }
  const redraw = (from, to) => { if (picked.to === to && (!from || picked.from === from)) for (const c of cards) draw(c); };
  /* One press and Odelia reads that government's own pages for this passport, free (the visa function's "ask"): asked again
     every six seconds until she has, for three and a half minutes at most. What she found stays for the page's life. */
  function readNow(card) {
    const from = picked.from, to = picked.to, k = from + ">" + to, t0 = Date.now();
    if (!from || !to || READS[k]) return;
    READS[k] = { state: "reading" }; redraw(from, to); track("visa_read", { to, from });
    const end = r => { READS[k] = r; redraw(from, to); track("visa_read_" + r.state, { to, from, ms: Date.now() - t0 }); if (picked.to === to && picked.from === from) show(card); };
    const ask = () => fetch(VISA_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "ask", to, from }) }).then(r => r.json()).then(j => {
      if (j && j.state === "reading" && Date.now() - t0 < 210000) { setTimeout(ask, 6000); return; }
      const facts = j && j.state === "read" && j.checked && Array.isArray(j.checked.facts) ? j.checked.facts.filter(x => hostOf(x.url)).map(factOf) : [];
      const w = facts.length && GOOD(j.checked.way);
      if (w) { learn(from); LEARNT[from].ways[to] = w; LEARNT[from].any = true; tell(from); }
      end(facts.length ? { state: "read", facts } : { state: "none" });
    }).catch(() => end({ state: "none" }));
    ask();
  }
  // a whole-country United States embargo on either side of the trip (the OFAC list, scripts/visa-site.mjs `blocked`)
  function blockedOf(p, who, l) {
    const b = data.blocked || {}, c = b[p.code] ? p.code : who && b[who] ? who : "";
    if (!c) return null;
    const n = c === p.code ? p.name[l] : (passport(c) || [c, c, c])[1 + l];
    return { code: c, name: n, url: b[c][2] };
  }
  function draw(card, stamped) {
    const W = WORDS[+card.dataset.l ? "zh" : "en"], out = card.querySelector("[data-out]");
    const from = card.querySelector("[data-from]"), to = card.querySelector("[data-to]");
    from.value = picked.from; to.value = picked.to;
    for (const b of card.querySelectorAll(".vz-try [data-pick]")) b.setAttribute("aria-pressed", String(b.dataset.pick === picked.to));
    if (window.vzPickSync) window.vzPickSync(card);   // site/visas-pick.js: the dropdowns show what the selects now hold
    if (!data) { later = true; if (failed) out.innerHTML = `<p class="vz-fail">${W.fail}</p>`; return; }
    const had = out.querySelector("input[name=email]"), typing = had && document.activeElement === had;
    out.innerHTML = PASS(view(card), W);
    if (typing) { const x = out.querySelector("input[name=email]"); if (x) x.focus(); }
    if (stamped && !calm) { out.firstElementChild.classList.add("vz-print"); const s = out.querySelector(".vz-stamp"); if (s) s.classList.add("vz-thump"); }
    bar(card); wallets(card);
  }
  /* On a phone the pay button is a long scroll below the visa, so the bar at the thumb carries it, as Airbnb's does:
     the trip, the day it is ready and the same button. With nothing to pay for, the bar is the way back to the search. */
  const payOf = new Map();   // each article's pay button, watched so the bar steps aside when the real one is on screen
  const askOf = new Map(), asked = new Set();   // "Have a US visa?" while a trip has it, and the trips where it has gone by: no price at the thumb before that
  let watch = null, paint = () => {};
  const seen = new Map();   // what is on the screen now: each pay button, search and page end
  function bar(card) {
    const a = card.closest("article"), b = a && a.querySelector("[data-bar]");
    const t = b && b.querySelector(".vz-bar-t"), pay = b && b.querySelector("[data-bar-pay]");
    if (!t || !pay) return;
    const f = card.querySelector("[data-out] form[data-visa-buy]"), btn = f && f.querySelector(".vz-pay"), old = payOf.get(a);
    if (old !== btn) { if (watch && old) watch.unobserve(old); payOf.set(a, btn || null); if (watch && btn) watch.observe(btn); }
    const have = f && card.querySelector("[data-out] .vz-have"), was = askOf.get(a);
    if (was !== have) { if (watch && was) watch.unobserve(was); askOf.set(a, have || null); if (have) { have.dataset.trip = `${picked.from}>${picked.to}`; if (watch) watch.observe(have); } }
    b.classList.toggle("vz-bar-buy", !!f); b.querySelector("a").hidden = !!f; t.hidden = pay.hidden = !f;
    if (f) {
      const v = view(card), W = WORDS[v.lang], o = OFFER(v, W);
      t.firstElementChild.textContent = W.bar_v.replace("{c}", v.to.name); t.lastElementChild.textContent = o[o.t].by; pay.textContent = o[o.t].pay; pay.disabled = btn.disabled;
    }
    paint();
  }
  const drawAll = stamped => cards.forEach(c => draw(c, stamped));
  /* What this passport needs, shown before anything is tapped: a word on each shortcut, and on the globe under it
     (site/world.js hears it). A shortcut to the traveler's own country steps aside. */
  const hears = [];
  function tell(read) {   // read: the passport a reading has just settled a trip for
    if (!data) return;
    for (const card of cards) for (const b of card.querySelectorAll(".vz-try [data-pick]")) {
      const p = picked.from ? place(b.dataset.pick) : null, w = p && wayOf(p, picked.from, picked.has); let t = b.querySelector("small");
      b.hidden = !!w && w.k === "home";
      if (!w) { if (t) t.remove(); continue; }
      if (!t) { t = document.createElement("small"); b.append(t); }
      t.textContent = SAY(w, +card.dataset.l, true); b.dataset.way = w.k;
    }
    for (const f of hears) f(read);
  }
  /* What Odelia's readings have settled for a passport since the page's data was made (public.visa_ways): asked for once, when
     the globe draws that passport. Only a trip the record left open takes it. */
  const LEARNT = {}, GOOD = w => w && (w.k === "free" ? { k: "free", ...(w.days > 0 && w.days < 366 ? { days: Math.round(w.days) } : {}) } : w.k === "easy" && ["arr", "eta", "evi"].includes(w.by) ? { k: "easy", by: w.by } : w.k === "first" ? { k: "first" } : null);
  function learn(who) {
    if (!LEARNT[who]) { const o = LEARNT[who] = { ways: {}, any: false };
      o.go = fetch("https://esquxzcfsylffuijvzec.supabase.co/rest/v1/rpc/visa_ways", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_from: who }) })
        .then(r => (r.ok ? r.json() : {})).then(j => { for (const [c, w] of Object.entries(j || {})) { const g = GOOD(w); if (g) { o.ways[c] = g; o.any = true; } } return o.any; }).catch(() => false); }
    return LEARNT[who].go;
  }
  const wayOf = (p, who, has) => { const w = WAY(p, who, data.need, has); return w.k === "open" && LEARNT[who] && LEARNT[who].ways[p.code] || w; };
  /* the visas somebody says are in their passport: in one order, without its own country's, said once and true for every place, on
     this device only */
  const fit = (who, has) => { const all = HOLDS(has), V = data ? data.need.held.v : {}; return Object.keys(V).filter(v => all.includes(v) && !V[v][4].includes(who)).map(v => "-" + v).join(""); };
  function setHas(has, how) {
    if (has === picked.has) return; picked.has = has; try { if (has) localStorage.setItem("pl-has", has); else localStorage.removeItem("pl-has"); } catch { /* asked again next time */ }
    drawAll(!!picked.to); tell(picked.from); track("visa_has", { n: HOLDS(has).length, from: picked.from || null, to: picked.to || null, how });
  }
  // a page about a visa hands it on (/visas/with-a-schengen-visa to /together#has=SCH): that one is ticked, and what was said before stays
  let handed = false;
  function brought() { const m = !handed && /^#has=([A-Z]{2,3})$/.exec(location.hash); handed = true; if (m && data.need.held.v[m[1]]) { const has = fit(picked.from || guess(), picked.has + "-" + m[1]); if (has) setHas(has, "page"); } }
  // each visa that opens something this passport doesn't, the most first: how many places, and how many of them its own
  const COUNTED = {};
  function visas(who) {
    if (!data || !who || !data.need.held) return []; if (COUNTED[who]) return COUNTED[who]; const H = data.need.held, by = Object.keys(H.by);
    return COUNTED[who] = Object.keys(H.v).map(v => { const w = [...new Set([...H.v[v][4], ...by])].map(place).filter(Boolean).map(p => WAY(p, who, data.need, "-" + v)).filter(x => x.v); return [v, w.length, w.filter(x => x.own).length]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  }
  const guess = () => { let kept = ""; try { kept = localStorage.getItem("pl-passport") || ""; } catch { /* private window: the guess */ } return (kept || (zhNow() ? "CN" : (navigator.language || "").split("-")[1] || "")).toUpperCase(); };
  function setFrom(code, how) {
    if (code === picked.from) return;
    picked.from = code; try { localStorage.setItem("pl-passport", code); } catch { /* remembered next time only where storage works */ }
    drawAll(!!picked.to); tell(); if (picked.to) track("visa_pick", { to: picked.to, from: code || null, how });
  }
  window.vzVisa = { answers, guess, track, the: THE, flag: flagSrc, noFlag: NO_FLAG, place: code => place(code), passport: code => passport(code), data: () => data, use: d => { data = data || d; brought(); },
    way: (code, who, has) => { const p = place(code); return p && wayOf(p, who, has); }, has: () => picked.has, setHas, fit, visas, visa: v => data.need.held.v[v], held: (code, who, has) => data && HELD(data.need, who, code, has), learn, say: SAY, from: () => picked.from, setFrom, hear: f => { hears.push(f); if (data) f(); },
    open: cards.length ? (code, how) => { choose(code, how); const card = cardNow(); if (card) show(card); } : null };
  // a choice made anywhere on the page (the search, a popular place, a picture, the list of every country)
  function choose(code, how) {
    if (code === picked.to) return;
    picked.to = code; drawAll(true); track("visa_pick", { to: code, from: picked.from || null, how });
  }
  function show(card, focusEmail) {
    const out = card.querySelector("[data-out]"), r = out.getBoundingClientRect();
    if (r.top < 72 || r.bottom > innerHeight) out.scrollIntoView({ block: r.height > innerHeight - 96 ? "start" : "center", behavior: calm ? "auto" : "smooth" });
    const x = focusEmail && out.querySelector("input[name=email]");
    if (x) x.focus({ preventScroll: true });
  }
  function askWhere(card) {
    const to = card.querySelector("[data-to]");
    if (window.vzPickOpen && window.vzPickOpen(to)) return;   // site/visas-pick.js opens its own list
    to.focus();
    try { to.showPicker && to.showPicker(); } catch { /* the list opens on the next press */ }
  }
  for (const card of cards) {
    card.querySelector("[data-from]").addEventListener("change", e => setFrom(e.target.value, "passport"));
    card.querySelector("[data-to]").addEventListener("change", e => { const c = e.target.value; if (!c) { picked.to = ""; drawAll(); return; } choose(c, "search"); show(card); });
    card.querySelector("[data-pill]").addEventListener("submit", e => { e.preventDefault(); if (picked.to) show(card, true); else askWhere(card); });
    const out = card.querySelector("[data-out]");
    out.addEventListener("input", e => { if (e.target.name === "email") email = e.target.value; if (e.target.name === "org") { ngo.org = e.target.value; if (e.target.classList.contains("vz-miss")) miss(e.target, false); } });
    out.addEventListener("change", e => {
      if (e.target.name === "ngo") { ngo.on = e.target.checked; track("visa_ngo", { on: ngo.on }); drawAll(); const x = card.querySelector("[data-out] input[name=org]"); if (x) x.focus({ preventScroll: true }); return; }
      if (e.target.name !== "tier") return;
      tier = e.target.value;
      for (const c of cards) {
        for (const x of c.querySelectorAll("[data-t-standard]")) x.textContent = x.dataset[tier === "express" ? "tExpress" : "tStandard"];
        for (const x of c.querySelectorAll("input[name=tier]")) x.checked = x.value === tier;
        bar(c); wallets(c); if (c === card) soon(c);
      }
    });
    out.addEventListener("click", e => { const y = e.target.closest("[data-have]"), no = e.target.closest("[data-have-not]"); if (y || no) { setHas(fit(picked.from, y ? picked.has + "-" + y.dataset.have : picked.has.split("-" + no.dataset.haveNot).join("")), "answer"); show(card); return; } if (e.target.closest("[data-choose]")) askWhere(card); if (e.target.closest("[data-read-now]")) readNow(card);
      if (e.target.closest("[data-mate]") && window.vzVisa.together) window.vzVisa.together(picked.to);
      const s = e.target.closest("[data-send]"); if (s) pass_on(card, s); });
    out.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.hidden = true; }, true);
    out.addEventListener("submit", e => {
      const f = e.target.closest("form[data-visa-form]"), b = e.target.closest("form[data-visa-buy]");
      if (f) { e.preventDefault(); send(card, f); }
      if (b) { e.preventDefault(); buy(card, b); }
    });
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-pick]");
    if (a) { e.preventDefault(); choose(a.dataset.pick, a.closest(".vz-try") ? "popular" : "list"); const card = cardNow(); if (card) show(card); return; }
    const bp = e.target.closest("[data-bar-pay]");
    if (bp) {   // the bar's button is the form's: if the form has something to say (no passport yet), it comes into view
      const card = bp.closest("article").querySelector("[data-visa]"), f = card.querySelector("[data-out] form[data-visa-buy]");
      if (f) buy(card, f).then(gone => { if (!gone) f.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); });
      return;
    }
    const go = e.target.closest('a[href^="#check-"]');
    if (go && !picked.to) { const card = document.getElementById(go.getAttribute("href").slice(1)); if (card) setTimeout(() => card.querySelector("[data-to]").focus({ preventScroll: true }), calm ? 0 : 450); }
  });

  /* The place, for a friend to see with their own passport: the phone's own share sheet, or the link on the clipboard. */
  function pass_on(card, b) {
    const v = view(card), l = +card.dataset.l, W = WORDS[l ? "zh" : "en"], url = "https://www.placetta.com/visas#to=" + v.to.code, text = W.send_t.replace("{c}", l ? v.to.name : THE(v.to.name)), say = b.querySelector("span");
    track("visa_send", { to: v.to.code });
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { navigator.share({ text, url }).catch(() => { /* closed without sending */ }); return; }
    const done = () => { say.textContent = W.send_ok; setTimeout(() => { say.textContent = W.send; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + " " + url).then(done, () => { say.textContent = url; });
    else say.textContent = url;
  }
  async function send(card, f) {
    const st = f.querySelector(".gv-status"), btn = f.querySelector("button[type=submit]"), W = WORDS[+card.dataset.l ? "zh" : "en"];
    const say = (t, bad) => { st.textContent = t; st.classList.toggle("bad", !!bad); };
    f.classList.add("tried");
    if (!f.checkValidity()) { say(W.bad, true); f.elements.email.focus(); return; }
    const v = view(card), lang = (card.closest("article") || document.documentElement).lang || "en";
    const row = {
      client_id: uuid(), source: "visas", page_lang: lang, industry: "travel", contact_method: "email", email: String(f.elements.email.value).trim().slice(0, 300), market: v.to.name,
      answers: { passport: v.from ? v.from.name : null, passport_code: v.from ? v.from.code : null, going_to: v.to.name, going_to_code: v.to.code, route: v.r ? v.r.id : null, need: v.st || null },
      page_url: location.href.slice(0, 500), referrer: document.referrer.slice(0, 500) || null, user_agent: navigator.userAgent.slice(0, 300),
    };
    btn.disabled = true; say(W.sending);
    try {
      const r = await fetch(URL_, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
      if (!r.ok && r.status !== 409) throw new Error(String(r.status));
      // the team hears of it the minute it's saved (supabase/functions/intent): it gets the saved row's id, and nothing else
      if (r.ok) fetch(URL_.replace("rest/v1/plan_requests", "functions/v1/intent"), { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead: row.client_id }) }).catch(() => { /* it's saved all the same */ });
      sent[v.to.code] = true; email = ""; track("visa_request", { to: v.to.code, from: v.from ? v.from.code : null, route: row.answers.route }); drawAll();
    } catch { say(W.err, true); btn.disabled = false; }
  }

  /* Pay for it: one press, nothing typed. The order (the trip, the route, the speed) goes to the visa function
     (supabase/functions/visa), which checks it against this same data and opens Stripe Checkout for Placetta's fee
     alone; Stripe's page takes the email with the payment. Nothing is charged here, and no passport number is asked.
     Answers true when the traveller is on their way to Stripe. */
  const VISA_API = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/visa";
  /* Stripe's page is made ready while the traveller is still reading, so the press only has to open it: the order is
     sent once the button is on the screen and the choice has stood for a moment (or at the first touch of the button),
     and kept for that exact choice. A change makes a new one; one older than twenty minutes, or that failed, is asked
     again at the press. Nothing is charged or recorded until the traveller pays on Stripe's page. */
  const AHEAD = new Map(), FRESH = 20 * 60e3;
  // something is for sale here: a route Odelia prepares, or a visa this passport needs and no route here covers
  // the one field paying can still be missing, and it asks for itself: Pay was pressed five times in seven seconds on
  // Dec 21 over a line under the button that read like a label
  const miss = (x, on) => { const W = WORDS[x.closest("[data-visa]").dataset.l === "1" ? "zh" : "en"], n = x.nextElementSibling; x.classList.toggle("vz-miss", on); if (on) x.setAttribute("aria-invalid", "true"); else x.removeAttribute("aria-invalid"); if (n) { n.textContent = on ? W.ngo_miss : W.ngo_n; n.classList.toggle("vz-miss-n", on); } };
  const SOLD = v => v.st === "need" || (!!v.r && !!v.r.sell && (!v.st || v.st === "own"));
  function orderOf(card) {
    const v = view(card);
    if (!v.from || v.example || v.blocked || v.advise || v.sent || !SOLD(v)) return null;
    const org = ngo.org.trim();
    if (ngo.on && org.length < 2) return null;
    return { action: "checkout", to: v.to.code, route: v.r ? v.r.id : "check", from: v.from.code, tier: v.r ? tier : "standard", lang: +card.dataset.l ? "zh" : "en", ...(ngo.on ? { ngo: 1, org } : {}) };
  }
  function ready(card) {
    const o = orderOf(card);
    if (!o) return null;
    const key = JSON.stringify(o), had = AHEAD.get(key);
    if (had && Date.now() - had.at < FRESH) return had.go;
    const go = fetch(VISA_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...o, ...trackIds() }) })
      .then(async r => ({ ok: r.ok, j: await r.json().catch(() => ({})) }));
    AHEAD.set(key, { at: Date.now(), go });
    const drop = () => { if (AHEAD.get(key) && AHEAD.get(key).go === go) AHEAD.delete(key); };
    go.then(x => { if (!x.ok || !x.j.url) drop(); }, drop);
    return go;
  }
  let soonT = 0;
  // a nonprofit's name is still being typed: that order waits for the press
  const soon = card => { clearTimeout(soonT); if (ngo.on) return; soonT = setTimeout(() => {
    const btn = card.querySelector("[data-out] .vz-pay");
    if (btn && btn.isConnected && !document.hidden && seen.get(btn)) ready(card);
  }, 700); };
  async function buy(card, f) {
    const st = f.querySelector(".gv-status"), btn = f.querySelector("button[type=submit]"), W = WORDS[+card.dataset.l ? "zh" : "en"];
    const say = (t, bad) => { st.textContent = t; st.classList.toggle("bad", !!bad); };
    const busy = on => { btn.disabled = on; for (const b of document.querySelectorAll("[data-bar-pay]")) b.disabled = on; };
    if (btn.disabled) return true;
    const v = view(card);
    if (!v.from) { say(W.need_from, true); card.querySelector("[data-from]").focus({ preventScroll: true }); return false; }
    if (ngo.on && ngo.org.trim().length < 2) { const x = f.querySelector("input[name=org]"); if (x) { miss(x, true); x.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); x.focus({ preventScroll: true }); } else say(W.ngo_miss, true); return false; }
    busy(true); say(W.paying);
    const k = v.r ? tier : "standard", route = v.r ? v.r.id : "check";
    try {
      const { ok, j } = await ready(card);
      if (ok && j.url) { track("visa_checkout", { to: v.to.code, from: v.from.code, route, tier: k, value: priceOf(v.r, k) }); location.assign(j.url); return true; }
      say((+card.dataset.l && j.error && j.error.message_zh) || (j.error && j.error.message) || W.err, true);
    } catch { say(W.err, true); }
    busy(false);
    return false;
  }
  // a finger or a mouse coming down on the button starts the order a moment before the press lands
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest && e.target.closest(".vz-pay,[data-bar-pay]"), card = b && (b.closest("[data-visa]") || (b.closest("article") && b.closest("article").querySelector("[data-visa]")));
    if (card && !b.disabled) ready(card);
  }, { passive: true });
  /* One tap, as Amazon's Buy Now: Apple Pay, Google Pay or Link right on the page, above the button to Stripe's page
     (Stripe's Express Checkout Element on a Checkout Session the visa function prices, supabase/functions/visa
     "express"). The session is made only once the trip and passport are chosen, once per trip and speed; Stripe.js
     loads only then, from js.stripe.com. With no wallet on the device, or the function saying express:false, nothing
     shows and the one button to Stripe's page stays, as before. */
  const XP = new Map();   // trip and speed -> Promise<{ checkout, actions } | null>
  let stripeJs = null;
  const loadStripe = () => stripeJs || (stripeJs = new Promise((ok, no) => {
    if (window.Stripe) return ok(window.Stripe);
    const s = document.createElement("script"); s.src = "https://js.stripe.com/endive/stripe.js"; s.async = true;
    s.onload = () => window.Stripe ? ok(window.Stripe) : no(new Error("Stripe.js")); s.onerror = () => { stripeJs = null; no(new Error("Stripe.js")); };
    document.head.appendChild(s);
  }));
  function session(key, body) {
    if (!XP.has(key)) XP.set(key, (async () => {
      const r = await fetch(VISA_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, ...trackIds(), action: "express" }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.express || !j.client_secret || !j.pk) return null;
      const Stripe = await loadStripe(), stripe = Stripe(j.pk);
      const checkout = stripe.initCheckoutElementsSdk({ clientSecret: j.client_secret, elementsOptions: { appearance: { variables: { borderRadius: "12px" } } } });
      const a = await checkout.loadActions();
      return a.type === "success" ? { checkout, actions: a.actions } : null;
    })().catch(() => { XP.delete(key); return null; }));
    return XP.get(key);
  }
  async function wallets(card) {
    const box = card.querySelector("[data-out] [data-wallets]");
    if (!box || !VISA_API || typeof fetch !== "function") return;
    const v = view(card);
    if (!v.from || v.blocked || !SOLD(v)) return;
    // the nonprofit rate goes through the button to Stripe's page, where the organization named is on the order
    if (ngo.on) { box.hidden = true; return; }
    const lang = +card.dataset.l ? "zh" : "en", k = v.r ? tier : "standard", route = v.r ? v.r.id : "check";
    const body = { to: v.to.code, route, from: v.from.code, tier: k, lang }, key = [v.to.code, v.from.code, route, k, lang].join(" ");
    const mine = card.dataset.xp = key;
    const s = await session(key, body);
    if (!s || card.dataset.xp !== mine || !box.isConnected) return;
    let el;
    try {
      el = s.checkout.createExpressCheckoutElement({ buttonHeight: 52, buttonType: { applePay: "buy", googlePay: "buy" },
        layout: { maxColumns: 1, maxRows: 0, overflow: "never" } });
      el.mount(box);
    } catch { return; }
    el.on("availablepaymentmethodschange", e => { box.hidden = !(e && e.paymentMethods); });
    el.on("confirm", async e => {
      const f = box.closest("form"), st = f && f.querySelector(".gv-status");
      track("visa_checkout", { to: v.to.code, from: v.from.code, route, tier: k, value: priceOf(v.r, k), via: "wallet" });
      const r = await s.actions.confirm({ expressCheckoutConfirmEvent: e }).catch(err => ({ type: "error", error: err }));
      if (r && r.type === "error") {
        XP.delete(key);   // a session that failed to pay is made again for the next try
        if (st) { st.textContent = (r.error && r.error.message) || WORDS[lang].err; st.classList.add("bad"); }
      }
    });
  }

  // a traveller who comes back from Stripe with the Back button finds the button ready again
  addEventListener("pageshow", e => { if (e.persisted) for (const b of document.querySelectorAll(".vz-pay,[data-bar-pay]")) b.disabled = false; });

  // on a phone the search scrolls away; a bar at the thumb brings it back, or pays once there is something to pay for
  const bars = [...document.querySelectorAll("[data-bar]")];
  if (bars.length && "IntersectionObserver" in window) {
    const foot = document.querySelector("footer.lf");
    paint = () => { for (const b of bars) {
      const a = b.closest("article"), pay = payOf.get(a), ask = askOf.get(a);
      b.classList.toggle("on", (!ask || (asked.has(ask.dataset.trip) && seen.get(ask) !== true)) && (pay ? seen.get(pay) === false : seen.get(a.querySelector("[data-visa]")) === false) && seen.get(a.querySelector(".wd-in")) !== true && seen.get(a.querySelector(".gv-end")) !== true && seen.get(foot) !== true);
    } };
    // the question has gone by when it is above the screen (the other language's copy is hidden, and has no height)
    const io = watch = new IntersectionObserver(es => { for (const e of es) { seen.set(e.target, e.isIntersecting); if (e.target.dataset.trip && e.boundingClientRect.height && e.boundingClientRect.bottom <= 0) asked.add(e.target.dataset.trip); if (e.isIntersecting && e.target.matches(".vz-pay")) soon(e.target.closest("[data-visa]")); } paint(); });
    for (const b of bars) { const a = b.closest("article"); io.observe(a.querySelector("[data-visa]")); for (const x of a.querySelectorAll(".gv-end,.wd-in")) io.observe(x); }
    if (foot) io.observe(foot);
  }

  /* The way back to an order paid for on this device (site/visas-thanks.js "remember"): somebody who closed the tab, with
     no email to open, finds it where they left. The newest one, named by its place; nothing of the traveler is kept. */
  const mine = document.querySelectorAll("[data-my-order]");
  if (mine.length) {
    let had = []; try { had = JSON.parse(localStorage.getItem("visaOrders") || "[]").filter(o => o && /^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(o.s) && /^[A-Z]{2,3}$/.test(o.to) && Date.now() - o.t < 200 * 864e5); } catch { /* private window */ }
    if (had.length) for (const a of mine) {
      const o = had[0], l = +a.dataset.l, opt = [...document.querySelectorAll("[data-visa]")].filter(c => +c.dataset.l === l).map(c => c.querySelector(`[data-to] option[value="${o.to}"]`))[0]; if (!opt) continue;
      a.href = "/visas-thanks.html?session_id=" + o.s; a.textContent = ""; const f = new Image(24, 18); f.alt = ""; f.onerror = () => f.remove(); f.src = flagSrc(o.to);
      const t = document.createElement("span"); t.textContent = l ? `继续你的${opt.textContent}签证订单` : `Continue your ${opt.textContent} visa order`; a.append(f, t); a.hidden = false;
    }
  }

  if (cards.length) {
    // A link can carry the trip (/visas?to=JP&from=CN, or after a # on our own pages: one address for a search engine). Else most Chinese-language visitors hold a Chinese passport, and
    // an English browser names its country: the search opens on that passport, and one tap changes it. The example the
    // page was published with stays as it is until a trip is chosen, so nothing moves while the answers load.
    const q = new URLSearchParams(/(^#|&)to=/.test(location.hash) ? location.hash.slice(1) : location.search), up = s => String(s || "").toUpperCase();
    const has = (sel, code) => !!code && [...cards[0].querySelector(sel).options].some(o => o.value === code);
    // the passport chosen on an earlier visit comes before the browser's guess (one tap less for a returning traveller)
    const lucky = guess();
    picked.from = has("[data-from]", up(q.get("from"))) ? up(q.get("from")) : has("[data-from]", lucky) ? lucky : "";
    const linked = has("[data-to]", up(q.get("to"))) ? up(q.get("to")) : "";
    for (const c of cards) c.querySelector("[data-from]").value = picked.from;
    answers().then(d => {
      data = d; brought(); tell();
      if (linked && !picked.to) { picked.to = linked; track("visa_pick", { to: linked, from: picked.from || null, how: "link" }); }
      if (picked.to || later) drawAll(!!picked.to);
    }).catch(() => { failed = true; drawAll(); });
  }
})();
/* a mistyped address is caught in its box (src/site/email-check.ts): asked for the first time someone steps into one */
if (typeof document !== "undefined") { const mail = e => { if (!e.target || e.target.type !== "email") return; document.removeEventListener("focusin", mail); const s = document.createElement("script"); s.src = "/email-check.js"; document.head.appendChild(s); };
  document.addEventListener("focusin", mail); mail({ target: document.activeElement }); }
