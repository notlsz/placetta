/* "In good company": the partners on the home page, and the way to become one (the founder, 2026-12-26: "make a partnership section
   make it 100,000x better than anthropic, openai, sierra.ai, and stripe"). Read that day: Anthropic's Claude Partner Network, OpenAI's
   Partner Network, Sierra's and Stripe's partner pages. Each shows logos and an application; none says on that page what a partner does for
   the customer, or what a partner would earn. So the nine names here each say what they are to an opening, in a sentence from their own
   announcement (/news) or our AI page, and the tenth place is the visitor's: a slider with what they'd earn, worked out from the prices
   and the 20% for three years that /partners has always published, and a letter with three blanks.

   The words and the first name are in the page's own markup (scripts/seo/company.mjs), so the section says all it says without this.
   The letter is site/places.js's, fetched when the section comes near. */
(() => {
  // Keys are quoted so the catalog of the site's English (scripts/i18n-catalog.mjs) reads them for the other languages.
  const WORDS = {
    en: {
      "h": "In good company.", "sub": "Nine partners, and a place for yours.", "list": "Placetta's partners", "news": "Read the announcement",
      "p": [
        ["Odelia runs on Claude.", "Anthropic builds AI that is safe, reliable and made for work that has to be right."],
        ["Your books fill in the form.", "Odelia takes last year's sales straight from QuickBooks, for the taxes and renewals priced by them."],
        ["Ready before the first sale.", "The company, licenses and FDA filings a brand needs before it sells on TikTok, prepared by Odelia."],
        ["The computing under AI.", "NVIDIA's computing powers much of the AI the world runs on."],
        ["Reach, in every language.", "Google's AI and cloud run behind products used by billions of people."],
        ["The cloud businesses open on.", "Amazon Web Services runs the cloud that millions of businesses around the world are built on."],
        ["What the inspector checks.", "Fire alarms, power, controls: Siemens makes many of the systems a building has to pass on. Placetta keeps the permits around them current."],
        ["Every site opens on paper first.", "bp supplies energy to homes, businesses and cities around the world, under as many rulebooks."],
        ["Preparation wins it.", "Fernando Mendoza, Heisman winner and the first pick of the 2026 NFL Draft, with our partner Tor Labs."],
      ],
      "yh": "Bring a store. <span>Earn on it for three years.</span>", "yl": "Stores you could bring in a year", "yb": "to you, about", "yn": "20% of what each store pays Placetta, for three years. An estimate for restaurants, from our own prices.", "ya": "How it's worked out",
    },
    zh: {
      "h": "与强者同行。", "sub": "九家合作伙伴，也给您留了位置。", "list": "快哉的合作伙伴", "news": "阅读公告",
      "p": [
        ["Odelia 基于 Claude 运行。", "Anthropic 打造安全、可靠、为不容出错的工作而生的 AI。"],
        ["账本直接填进表格。", "有些税费和续期按营业额计算，Odelia 直接从 QuickBooks 读取去年的销售额填上。"],
        ["第一单之前，先备齐。", "品牌在 TikTok 开卖之前所需的公司、执照和 FDA 申报，由 Odelia 准备。"],
        ["AI 背后的算力。", "英伟达的算力支撑着当今世界大部分的 AI。"],
        ["触达每一种语言。", "谷歌的 AI 与云服务，支撑着数十亿人使用的产品。"],
        ["企业开业所依托的云。", "亚马逊云科技（AWS）是全球数以百万计企业所依托的云平台。"],
        ["检查员要查的系统。", "火灾报警、供电、控制：建筑验收要过的许多系统出自西门子。快哉让相关的许可始终有效。"],
        ["每个站点，都先开在纸上。", "英国石油为世界各地的家庭、企业和城市供应能源，也面对同样多的法规。"],
        ["赢在准备。", "Fernando Mendoza，海斯曼奖得主、2026 年 NFL 选秀状元，经由我们的合作伙伴 Tor Labs 加入。"],
      ],
      "yh": "带来一家店，<span>三年都有您的分成。</span>", "yl": "您一年能带来多少家店", "yb": "归您，约", "yn": "每家店付给快哉的费用，三年内 20% 归您。以餐厅估算，按我们公布的价格计算。", "ya": "怎么算的",
    },
  };
  const root = document.querySelector("[data-company]"); if (!root) return;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)], RM = matchMedia("(prefers-reduced-motion: reduce)"), zh = () => /^zh/i.test(document.documentElement.lang), W = () => WORDS[zh() ? "zh" : "en"];
  const hant = s => { const h = window.PlacettaHant; try { return h && h.on && h.on() ? h.to(s) : s; } catch { return s; } }, track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event, ts: Date.now() }, more)); } catch { /* counting never stops the page */ } };

  /* ---- the nine: a wall of names, and what the one in hand is to an opening. It turns by itself until somebody touches it */
  const tabs = $$("[data-co]"), says = $$(".co-p>div"); let at = 0, turn = 0, seen = false, held = false;
  const show = i => { at = (i + tabs.length) % tabs.length; tabs.forEach((b, j) => { b.setAttribute("aria-selected", String(j === at)); b.tabIndex = j === at ? 0 : -1; says[j].classList.toggle("on", j === at); }); };
  const run = () => { clearInterval(turn); if (seen && !held && !RM.matches) turn = setInterval(() => show(at + 1), 4800); };
  tabs.forEach((b, i) => { b.addEventListener("click", () => { held = true; run(); show(i); track("partner_look", { n: b.dataset.co }); }); b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { held = true; run(); if (at !== i) show(i); } }); });
  $("[role=tablist]").addEventListener("keydown", e => { const k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key]; if (!k) return; e.preventDefault(); held = true; run(); show(at + k); tabs[at].focus(); });
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; run(); }, { threshold: .4 }).observe($(".co-g"));

  /* ---- the tenth: what they would earn, and the letter */
  const STEPS = [1, 2, 3, 5, 10, 15, 20, 30, 50, 75, 100, 150, 250, 500, 1000], per = Number(root.dataset.per), money = n => { const s = Math.round(n).toLocaleString("en-US"); return zh() ? s + " 美元" : "$" + s; };
  const range = $("[data-stores]"), count = () => { const n = STEPS[+range.value]; range.style.setProperty("--p", +range.value / (STEPS.length - 1) * 100 + "%"); range.setAttribute("aria-valuetext", String(n)); $("[data-n-out]").textContent = n.toLocaleString("en-US"); $("[data-earn]").textContent = hant(money(n * per)); };
  let moved = false; range.addEventListener("input", () => { if (!moved) { moved = true; track("partner_slide"); } count(); }); count();
  const words = () => { const x = W(); root.querySelectorAll("[data-w]").forEach(e => { const v = x[e.dataset.w]; if (typeof v !== "string") return; if (e.dataset.w === "yh") e.innerHTML = hant(v); else e.textContent = hant(v); }); says.forEach((d, i) => { d.querySelector("[data-ph]").textContent = hant(x.p[i][0]); d.querySelector("[data-pp]").textContent = hant(x.p[i][1]); }); count(); };
  let was = document.documentElement.lang; new MutationObserver(() => { if (document.documentElement.lang !== was) { was = document.documentElement.lang; words(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if ((root.dataset.l === "1") !== zh()) words();
  // the letter comes with its own script and style, when the section is near
  const get = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const letter = async () => { if (!window.plPlaces) await get("/places.js"); const P = window.plPlaces; for (const f of $$("form[data-co-form]")) P.book(f, { source: "partner", row: (val, way) => ({ company: val("org") || null, answers: { way, volume: moved ? String(STEPS[+range.value]) : null, from: "home" } }) }); };
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); letter().catch(() => { const f = $("form[data-co-form]"); if (f) f.addEventListener("submit", e => { e.preventDefault(); location.href = "/partners"; }); }); } }, { rootMargin: "900px 0px" }).observe($(".co-y"));
})();
