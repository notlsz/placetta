/* "In good company": the partners on the home page, and the way to become one (the founder, 2026-12-26: "make a partnership section
   make it 100,000x better than anthropic, openai, sierra.ai, and stripe"). Read that day: Anthropic's Claude Partner Network, OpenAI's
   Partner Network, Sierra's and Stripe's partner pages. Each shows logos and an application; none says on that page what a partner does for
   the customer, or what a partner would earn. So the nine partners here each say what they are to an opening, in a sentence from their own
   announcement (/news), and the last place is the visitor's: a slider with what they'd earn, worked out from the prices
   and the 20% for three years that /partners has always published, and a letter with three blanks.
   SpaceXSI stands before AWS, and SAP after it (the founder, 2026-12-26, 16:02 PT: "Add on landing page spacexsi before aws. Add SAP").
   Neither is a partner as far as anything on file says, so the line above the wall counts them apart, and each says what Placetta is
   built to do for a company like it, with a way to a plan where the nine have an announcement. The twelfth place is a blank with the
   reader's own name in it as they write it in the letter below.

   The words and the first name are in the page's own markup (scripts/seo/company.mjs), so the section says all it says without this.
   The letter is site/places.js's, fetched when the section comes near. */
(() => {
  // Keys are quoted so the catalog of the site's English (scripts/i18n-catalog.mjs) reads them for the other languages.
  const WORDS = {
    en: {
      "h": "In good company.", "sub": "Nine partners, two companies we're built for, and a place for yours.", "list": "Partners, and companies we're built for", "news": "Read the announcement", "own": "See what yours needs", "you": "Your company",
      "p": [
        ["AI for careful work.", "We've partnered with Anthropic, which builds AI that is safe, reliable and made for work that has to be right."],
        ["Your books fill in the form.", "Odelia takes last year's sales straight from QuickBooks, for the taxes and renewals priced by them."],
        ["Ready before the first sale.", "The company, licenses and FDA filings a brand needs before it sells on TikTok, prepared by Odelia."],
        ["The computing under AI.", "NVIDIA's computing powers much of the AI the world runs on."],
        ["Reach, in every language.", "Google's AI and cloud run behind products used by billions of people."],
        ["Built for this kind of speed.", "SpaceXSI builds AI to speed up scientific discovery. A team that moves that fast shouldn't wait on a permit."],
        ["The cloud businesses open on.", "Amazon Web Services runs the cloud that millions of businesses around the world are built on."],
        ["Licenses, run like the rest.", "SAP's software runs the books, the supply chain and the payroll of businesses around the world. Placetta is built to run their licenses."],
        ["What the inspector checks.", "Fire alarms, power, controls: Siemens makes many of the systems a building has to pass on. Placetta keeps the permits around them current."],
        ["Every site opens on paper first.", "bp supplies energy to homes, businesses and cities around the world, under as many rulebooks."],
        ["Preparation wins it.", "Fernando Mendoza, Heisman winner and the first pick of the 2026 NFL Draft, with our partner Tor Labs."],
      ],
      "yh": "Bring a store. <span>Earn on it for three years.</span>", "yl": "Stores you could bring in a year", "yb": "to you, about", "yn": "20% of what each store pays Placetta, for three years. An estimate for restaurants, from our own prices.", "ya": "How it's worked out",
    },
    zh: {
      "h": "與強者同行。", "sub": "九家合作伙伴，兩家我們為之打造的公司，也給您留了位置。", "list": "合作伙伴，以及我們為之打造的公司", "news": "閱讀公告", "own": "看看您需要哪些執照", "you": "貴公司",
      "p": [
        ["為嚴謹的工作而生的 AI。", "我們與 Anthropic 合作。它打造的 AI 安全、可靠，為不容出錯的工作而生。"],
        ["賬本直接填進表格。", "有些稅費和續期按營業額計算，Odelia 直接從 QuickBooks 讀取去年的銷售額填上。"],
        ["第一單之前，先備齊。", "品牌在 TikTok 開賣之前所需的公司、執照和 FDA 申報，由 Odelia 準備。"],
        ["AI 背後的算力。", "英偉達的算力支撐著當今世界大部分的 AI。"],
        ["觸達每一種語言。", "谷歌的 AI 與雲服務，支撐著數十億人使用的產品。"],
        ["為這樣的速度而生。", "SpaceXSI 打造加速科學發現的 AI。走得這麼快的團隊，不該停下來等一張許可。"],
        ["企業開業所依託的雲。", "亞馬遜雲科技（AWS）是全球數以百萬計企業所依託的雲平臺。"],
        ["執照，也該這樣管。", "SAP 的軟件管著世界各地企業的賬目、供應鏈和薪資。快哉，為管好它們的執照而生。"],
        ["檢查員要查的系統。", "火災報警、供電、控制：建築驗收要過的許多系統出自西門子。快哉讓相關的許可始終有效。"],
        ["每個站點，都先開在紙上。", "英國石油為世界各地的家庭、企業和城市供應能源，也面對同樣多的法規。"],
        ["贏在準備。", "Fernando Mendoza，海斯曼獎得主、2026 年 NFL 選秀狀元，經由我們的合作伙伴 Tor Labs 加入。"],
      ],
      "yh": "帶來一家店，<span>三年都有您的分成。</span>", "yl": "您一年能帶來多少家店", "yb": "歸您，約", "yn": "每家店付給快哉的費用，三年內 20% 歸您。以餐廳估算，按我們公佈的價格計算。", "ya": "怎麼算的",
    },
  };
  const root = document.querySelector("[data-company]"); if (!root) return;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)], RM = matchMedia("(prefers-reduced-motion: reduce)"), zh = () => /^zh/i.test(document.documentElement.lang), W = () => WORDS[zh() ? "zh" : "en"];
  const hant = s => { const h = window.PlacettaHant; try { return h && h.on && h.on() ? h.to(s) : s; } catch { return s; } }, track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event, ts: Date.now() }, more)); } catch { /* counting never stops the page */ } };

  /* ---- the wall of names, and what the one in hand is to an opening. It turns by itself until somebody touches it */
  const tabs = $$("[data-co]"), says = $$(".co-p>div"); let at = 0, turn = 0, seen = false, held = false;
  const show = i => { at = (i + tabs.length) % tabs.length; tabs.forEach((b, j) => { b.setAttribute("aria-selected", String(j === at)); b.tabIndex = j === at ? 0 : -1; says[j].classList.toggle("on", j === at); }); };
  const run = () => { clearInterval(turn); if (seen && !held && !RM.matches) turn = setInterval(() => show(at + 1), 4800); };
  tabs.forEach((b, i) => { b.addEventListener("click", () => { held = true; run(); show(i); track("partner_look", { n: b.dataset.co }); }); b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { held = true; run(); if (at !== i) show(i); } }); });
  $("[role=tablist]").addEventListener("keydown", e => { const k = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key]; if (!k) return; e.preventDefault(); held = true; run(); show(at + k); tabs[at].focus(); });
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; run(); }, { threshold: .4 }).observe($(".co-g"));

  /* ---- the reader's place: what they would earn, and the letter. The blank on the wall shows the name as they write it */
  const STEPS = [1, 2, 3, 5, 10, 15, 20, 30, 50, 75, 100, 150, 250, 500, 1000], per = Number(root.dataset.per), money = n => { const s = Math.round(n).toLocaleString("en-US"); return zh() ? s + " 美元" : "$" + s; };
  const range = $("[data-stores]"), count = () => { const n = STEPS[+range.value]; range.style.setProperty("--p", +range.value / (STEPS.length - 1) * 100 + "%"); range.setAttribute("aria-valuetext", String(n)); $("[data-n-out]").textContent = n.toLocaleString("en-US"); $("[data-earn]").textContent = hant(money(n * per)); };
  let moved = false; range.addEventListener("input", () => { if (!moved) { moved = true; track("partner_slide"); } count(); }); count();
  const words = () => { const x = W(); root.querySelectorAll("[data-w]").forEach(e => { const v = x[e.dataset.w]; if (typeof v !== "string") return; if (e.dataset.w === "yh") e.innerHTML = hant(v); else e.textContent = hant(v); }); says.forEach((d, i) => { d.querySelector("[data-ph]").textContent = hant(x.p[i][0]); d.querySelector("[data-pp]").textContent = hant(x.p[i][1]); }); count(); named(); root.querySelectorAll("[data-co-plan]").forEach(a => { const h = window.PlacettaHant; a.href = !zh() ? "/plan" : h && h.on && h.on() ? "/zh-hant/plan" : "/zh/plan"; }); };
  const you = $("[data-co-you]"), org = $("form[data-co-form] [name=org]"), named = () => { you.textContent = org.value.trim() || hant(W().you); }; org.addEventListener("input", named);
  you.addEventListener("click", e => { e.preventDefault(); track("partner_look", { n: "yours" }); held = true; run(); $(".co-y").scrollIntoView({ behavior: RM.matches ? "auto" : "smooth", block: "start" }); org.focus({ preventScroll: true }); });
  let was = document.documentElement.lang; new MutationObserver(() => { if (document.documentElement.lang !== was) { was = document.documentElement.lang; words(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if ((root.dataset.l === "1") !== zh()) words();
  // the letter comes with its own script and style, when the section is near
  const get = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const letter = async () => { if (!window.plPlaces) await get("/places.js"); const P = window.plPlaces; for (const f of $$("form[data-co-form]")) P.book(f, { source: "partner", row: (val, way) => ({ company: val("org") || null, answers: { way, volume: moved ? String(STEPS[+range.value]) : null, from: "home" } }) }); };
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); letter().catch(() => { const f = $("form[data-co-form]"); if (f) f.addEventListener("submit", e => { e.preventDefault(); location.href = "/partners"; }); }); } }, { rootMargin: "900px 0px" }).observe($(".co-y"));
})();
