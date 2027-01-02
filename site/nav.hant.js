/* The site's header on every page but the landing (site/nav.css): its words in the page's language, the current page
   marked, and the phone menu. The page's own script owns the language switch (legal.js on the info pages, the
   customer pages' own) and sets <html lang>; this follows it. Traditional Chinese comes from hant.js, which converts
   what this writes; the other 33 languages from locale.js, so this writes only English and Chinese. The words are
   the landing's own (site/landing.js: nav.how, nav.cases, foot.pricing, nav.faq, nav.login, cta.plan). */
(function () {
  "use strict";
  var W = document.querySelector(".snw");
  if (!W) return;
  var T = {
    how: ["How it works", "運作方式"], customers: ["Customers", "客戶案例"], pricing: ["Pricing", "價格"], faq: ["FAQ", "常見問題"],
    guides: ["License guides", "執照指南"], login: ["Log in", "登錄"], plan: ["Get my plan", "獲取我的計劃"],
    "vz.nav": ["Visas", "簽證"], "vz.get": ["Get a visa", "辦理簽證"], "vz.getd": ["Tourist or business, to every country and territory. Odelia prepares it the minute you pay, with no account.", "旅遊或商務，覆蓋全球每個國家和地區。付款後 Odelia 當場備好，無需註冊。"], "vz.tog": ["Where can we all go?", "我們能一起去哪？"], "vz.togd": ["Add your friends' passports and see where none of you needs a visa.", "加上朋友的護照，看看哪些地方大家都免簽。"], "vz.pop": ["Popular", "熱門"], "vz.all": ["Every destination", "全部目的地"], "vz.vn": ["Vietnam", "越南"], "vz.cn": ["China", "中國"], "vz.in": ["India", "印度"], "vz.tr": ["Türkiye", "土耳其"], "vz.ph": ["Philippines", "菲律賓"], "vz.ke": ["Kenya", "肯尼亞"],
    "cu.all": ["Customer stories", "客戶故事"], "cu.alld": ["From one restaurant to 27 warehouses.", "從一家餐廳，到 27 座倉庫。"], "cu.gov": ["Government", "政府機構"], "cu.govd": ["Faster permits, from the team you have.", "同樣的團隊，更快批出許可。"], "cu.uni": ["Universities", "高校"], "cu.unid": ["From class project to open for business.", "從課堂項目，到開門營業。"], "cu.np": ["Nonprofits", "公益機構"], "cu.npd": ["You do the good. We do the paperwork.", "你們做好事，我們辦手續。"], "cu.ent": ["Enterprise", "大型企業"], "cu.entd": ["The Permission Ontology, for programs across many locations.", "准入本體，面向多地點擴張的企業。"], "cu.fr": ["Franchises", "加盟品牌"], "cu.frd": ["The day every signed store can open.", "每家已簽約門店，最早哪天能開。"],
    menu: ["Menu", "菜單"], close: ["Close menu", "關閉菜單"], nav: ["Main", "主導航"], site: ["Site menu", "網站菜單"], lang: ["Language", "語言"]
  };
  var root = document.documentElement, mb = W.querySelector(".mnb"), sheet = mb && document.getElementById(mb.getAttribute("aria-controls"));
  var zh = function () { return /^zh/i.test(root.lang || ""); };
  var mine = function () { return /^(en|zh)/i.test(root.lang || "en"); };
  function words() {
    if (!mine()) return;
    var i = zh() ? 1 : 0;
    W.querySelectorAll("[data-n]").forEach(function (el) { var w = T[el.getAttribute("data-n")]; if (w && el.textContent !== w[i]) el.textContent = w[i]; });
    W.querySelectorAll("[data-n-aria]").forEach(function (el) { var w = T[el.getAttribute("data-n-aria")]; if (w) el.setAttribute("aria-label", w[i]); });
    if (mb) mb.setAttribute("aria-label", T[sheet && !sheet.hidden ? "close" : "menu"][i]);
    // a page with an address in each script is opened in the reader's own
    ["/permission-ontology", "/franchise"].forEach(function (u) { W.querySelectorAll('a[href$="' + u + '"]').forEach(function (el) { el.setAttribute("href", (/hant/i.test(root.lang) ? "/zh-hant" : i ? "/zh" : "") + u); }); });
  }
  // the page you're on
  var here = location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "").replace(/\/$/, "") || "/";
  W.querySelectorAll("nav a[href]").forEach(function (a) {
    var p = a.getAttribute("href").replace(/\/$/, "");
    if (p && p !== "/" && (here === p || here.indexOf(p + "/") === 0)) a.setAttribute("aria-current", "page");
  });
  function setMenu(open) {
    if (!sheet || !mb) return;
    sheet.hidden = !open;
    mb.setAttribute("aria-expanded", String(open));
    words();
  }
  if (mb && sheet) {
    mb.addEventListener("click", function () { setMenu(sheet.hidden); });
    sheet.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("click", function (e) { if (!sheet.hidden && !e.target.closest(".snw")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) { setMenu(false); mb.focus(); } });
    matchMedia("(min-width:1024px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });
  }

  // the Customers and Visas menus (nav.css/landing.css .dd): opens on hover, or from the keyboard with ArrowDown or Space on its word;
  // closed, its card is hidden, so Tab walks past it as it walks past any link. Escape or leaving it closes it.
  document.querySelectorAll(".dd").forEach(function (dd) {
    var t = dd.querySelector(".dd-t"); if (!t) return;
    t.setAttribute("aria-expanded", "false");
    var set = function (o) { dd.classList.toggle("open", o); t.setAttribute("aria-expanded", String(o)); };
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); set(true); var f = dd.querySelector(".dd-p a"); if (f) f.focus(); }
    });
    dd.addEventListener("keydown", function (e) { if (e.key === "Escape" && dd.classList.contains("open")) { set(false); t.focus(); } });
    dd.addEventListener("focusout", function (e) { if (!dd.contains(e.relatedTarget)) set(false); });
  });
  words();
  new MutationObserver(words).observe(root, { attributes: true, attributeFilter: ["lang"] });
})();
