/* The store plan's own pay page (site/start.html, written by scripts/seo/start-page.mjs). What this does: turns the page
   into the visitor's own store when they arrive with one or pick one (the filings, agencies and fees are the guides' own,
   /guides/plan/<city>.json), keeps what they chose, and pays: one press opens Stripe's page, made ready the moment the
   renewal terms are agreed to, or a wallet pays right here. The buy function (supabase/functions/buy) prices the order;
   nothing here can. No account is asked for: Stripe takes the email with the payment, and the app opens on it after.

   A press before the box is ticked points at the box and goes on by itself once it's ticked. Until 2026-12-23 the app's
   pay button answered that press with one small line under it, and a visitor's only try at paying ended there. */
(() => {
  const roots = [...document.querySelectorAll("[data-start]")];   // the page in English and in Chinese, one on the screen
  if (!roots.length) return;
  // Keys are quoted so the catalog of the site's English (scripts/i18n-catalog.mjs) reads them for the other languages.
  const WORDS = {
    en: {
      "h": "Your {k}, open in {c}.",
      "hb": "{b}, open in {c}.",
      "lead": "{n} filings with {a} agencies. Odelia does them in order, and files only when you say yes.",
      "part": "The first {n} filings, with {a} agencies. Odelia finds the rest for your address, and files only when you say yes.",
      "title": "{k}, {c}",
      "all": "Show all {n}",
      "fees": "Fixed government fees",
      "feesv": "Set by your space",
      "feesn": "{n} more are set by your space or business. All of them are paid to the agencies, at cost.",
      "feesp": "Paid to the agencies, at cost.",
      "src": "Filings and fees come from each agency's own page.",
      "guide": "Read the full guide",
      "back": "Nothing was charged. Your choices are still here.",
      "opening": "Opening payment…",
      "err": "Payment didn't open. Nothing was charged. Try again, or write to support@placetta.com.",
      "bary": "Billed yearly",
      "barm": "Billed monthly",
      "bar": "{p} a store a month",
      "bary_p": "{p} a store a year",
    },
    zh: {
      "h": "把{k}开到{c}。",
      "hb": "把{b}开到{c}。",
      "lead": "{a} 个机构，{n} 项申请。Odelia 按顺序办理，您点头后才提交。",
      "part": "先列出 {a} 个机构的 {n} 项申请。其余的由 Odelia 按您的地址查清，您点头后才提交。",
      "title": "{c}{k}",
      "all": "显示全部 {n} 项",
      "fees": "固定金额的政府规费",
      "feesv": "按场所计算",
      "feesn": "另有 {n} 项按场所或业务计算。所有规费均按实际金额付给各机构。",
      "feesp": "按实际金额付给各机构。",
      "src": "申请和费用均来自各机构官网。",
      "guide": "阅读完整指南",
      "back": "未收取任何费用。您的选择都还在。",
      "opening": "正在打开付款页…",
      "err": "付款页未能打开，未收取任何费用。请重试，或写信至 support@placetta.com。",
      "bary": "按年付费",
      "barm": "按月付费",
      "bar": "每家门店每月 {p}",
      "bary_p": "每家门店每年 {p}",
    },
  };
  // what to call the business inside "Your …, open in …", where the guides' own name is a list or a trade
  const CALL = {
    "importer-ecommerce": ["import business", "进口生意"], "warehouse-3pl": ["warehouse", "仓库"], "consumer-products-brand": ["brand", "消费品品牌"],
    "medical-device-importer": ["medical device business", "医疗器械公司"], "light-manufacturing": ["factory", "工厂"], "furniture-importer": ["furniture business", "家具公司"], "furniture-maker": ["furniture workshop", "家具工厂"],
  };
  const API = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/buy";
  const KEPT = "placetta-start", PAID = "placetta-paid", HAND = "placetta-handoff", DAY = 864e5;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event, lang: document.documentElement.lang, ts: Date.now() }, more)); } catch { /* counting never stops the page */ } };
  const kept = (k, days) => { try { const x = JSON.parse(localStorage.getItem(k) || "null"); return x && Date.now() - Number(x.at || 0) < days * DAY ? x : null; } catch { return null; } };
  const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(Object.assign({ v: 1, at: Date.now() }, v))); } catch { /* a private window: this page still knows */ } };
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1), num = n => n.toLocaleString("en-US");
  const put = (s, o) => Object.keys(o).reduce((x, k) => x.split("{" + k + "}").join(o[k]), s);
  const cfgs = roots.map(r => JSON.parse(r.dataset.cfg)), MAX = cfgs[0].max;
  /** What they called their store on their plan (the app keeps it beside the line): the page they pay on is that store's. */
  const NAMED = String((kept(HAND, 3) || {}).company || "").replace(/\s+/g, " ").trim().slice(0, 40);
  const S = { kind: "", city: "", typed: "", stores: 1, interval: (roots[0].querySelector("input[name=interval]:checked") || { value: "month" }).value, agreed: false, asked: false, all: false, busy: false, back: false };
  const here = () => roots.find(r => r.offsetParent !== null) || roots[0];
  const usdOf = (l, n) => (l ? num(n) + " 美元" : "$" + num(n));

  /* ---- what they're opening */
  let idx = null; const plans = {};
  const cityOf = () => idx && idx.cities.find(c => c[0] === S.city), kindOf = () => idx && idx.kinds.find(k => k[0] === S.kind);
  /** Their store in one line, as the app reads it back after they pay: with the state, or the country, that settles the
   *  place ("Milk tea shop in Tampa, FL"). What they typed on the site is kept when it names the same place. */
  function line(l) {
    const c = cityOf(), k = kindOf();
    if (!c || !k) return S.typed.slice(0, 160);
    const us = c[5] === "United States", st = c[7] || "";
    if (S.typed) {
      const at = S.typed.toLowerCase().indexOf(c[1].toLowerCase()), rest = at < 0 ? "" : S.typed.slice(at + c[1].length);
      if (at >= 0 && /^\s*,/.test(rest)) return S.typed.slice(0, 160);
      if (at >= 0) return (S.typed.slice(0, at + c[1].length) + ", " + (us ? st : c[5]) + rest.replace(new RegExp("^\\s+" + st + "\\b"), "")).slice(0, 160);
      if (S.typed.includes(c[2])) return S.typed.slice(0, 160);
    }
    return l ? k[2] + "，" + (us ? "" : c[6]) + c[2] : cap(k[1]) + " in " + c[1] + (us ? (st && !c[1].endsWith(st) ? ", " + st : "") : ", " + c[5]);
  }
  const fold = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[.,，。、]/g, " ").replace(/\s+/g, " ").trim();
  /** The business and city a link's words name (/start?for=milk tea shop in los angeles), the longest name first. The app
   *  calls some of them by one word ("Coffee", 奶茶), and says that word when their plan was drawn there. */
  function named(text) {
    const f = " " + fold(text) + " ", best = rows => { let b = "", n = 0; for (const [id, words] of rows) for (const w of words) { const x = fold(w); if (x.length > n && (/[^\x00-\x7f]/.test(x) ? f.includes(x) : f.includes(" " + x + " "))) { b = id; n = x.length; } } return b; };
    return { city: best(idx.cities.map(c => [c[0], [c[1], c[2], ...c[3]]])), kind: best(idx.kinds.map(k => [k[0], [k[1], k[2], k[6], k[7]]])) };
  }
  function choices() {
    roots.forEach((r, i) => {
      const l = +r.dataset.l, k = r.querySelector("[data-kind]"), c = r.querySelector("[data-city]"), opt = (v, t) => `<option value="${esc(v)}">${esc(t)}</option>`;
      if (k.options.length < 2) k.insertAdjacentHTML("beforeend", idx.kinds.map(x => opt(x[0], l ? x[2] : cap(x[1]))).join(""));
      if (c.options.length < 2) {
        const by = new Map(); for (const x of idx.cities) { const g = x[5 + l]; if (!by.has(g)) by.set(g, []); by.get(g).push(x); }
        c.insertAdjacentHTML("beforeend", [...by].map(([g, xs]) => `<optgroup label="${esc(g)}">${xs.map(x => opt(x[0], x[1 + l])).join("")}</optgroup>`).join(""));
      }
      k.disabled = c.disabled = false;
    });
  }
  /* an American city has a file of its own; elsewhere a country's cities share one, named last on the city's row of the
     index: r is its rows, and a city's f says which of them are its own */
  const cities = fetch("/guides/plan/index.json").then(r => (r.ok ? r.json() : null)).catch(() => null);
  const plan = city => plans[city] || (plans[city] = cities.then(i => { const c = i && i.cities && i.cities.find(x => x[0] === city), at = c && c[9];
    return fetch("/guides/plan/" + (at || city) + ".json").then(r => (r.ok ? r.json() : null)).then(j => { const own = j && at ? j.c[city] : j; return own && at ? { ...own, f: own.f.map(n => j.r[n]) } : own; });
  }).then(j => (j && j.g ? (plans[city].got = j) : null)).catch(() => { delete plans[city]; return null; }));

  /* ---- drawing: the words change in place, so nothing a person is touching is redrawn under them */
  const text = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  const first = roots.map(r => ({ h: r.querySelector("[data-h]").textContent, lead: r.querySelector("[data-lead]").textContent, title: r.querySelector("[data-title]").textContent }));
  /* a link that names a store ("coffee shop in Seattle", or its two slugs) has the headline right before the lists have
     arrived, so nothing under it moves when they do. The words are the link's, so they're letters only, and once the lists
     are here only a business and a city they hold are ever shown */
  const told = () => { const m = S.kind && S.city ? [0, S.kind.replace(/-/g, " "), S.city.replace(/-/g, " ")] : /^([a-z][a-z '&-]{2,38}) in ([a-z][a-z .'-]{1,38})$/i.exec(S.typed); return !idx && m ? { k: m[1].toLowerCase(), c: m[2].replace(/(^|[ -])([a-z])/g, (x, a, b) => a + b.toUpperCase()) } : null; };
  function draw() {
    const c = cityOf(), k = kindOf(), got = c && plans[S.city] && plans[S.city].got, kd = got && k && got.g[S.kind];
    roots.forEach((r, i) => {
      const l = +r.dataset.l, W = WORDS[l ? "zh" : "en"], C = cfgs[i][S.interval], $ = s => r.querySelector(s), name = k && ((CALL[S.kind] || [])[l] || k[1 + l]);
      const ks = $("[data-kind]"), cs = $("[data-city]"); ks.value = S.kind; cs.value = S.city;
      ks.parentElement.classList.toggle("none", !S.kind); cs.parentElement.classList.toggle("none", !S.city);
      text($("[data-h]"), c && k ? (NAMED ? put(W.hb, { b: NAMED, c: c[1 + l] }) : put(W.h, { k: name, c: c[1 + l] })) : !l && told() ? put(W.h, told()) : first[i].h);
      text($("[data-lead]"), kd ? put(got.partial ? W.part : W.lead, { n: kd.f.length, a: kd.k }) : first[i].lead);
      text($("[data-title]"), c && k ? (NAMED || put(W.title, { k: l ? name : cap(name), c: c[1 + l] })) : S.typed && !(c && k) ? S.typed : first[i].title);
      list($("[data-list]"), $("[data-rows]"), kd, got, l, W);
      // the money: what's due, the terms the box agrees to, and the same amount on both buttons
      const due = "$" + num(C.unit * S.stores), go = $("[data-go]"), pay = put(go.dataset.t, { p: due });
      for (const x of r.querySelectorAll("input[name=interval]")) x.checked = x.value === S.interval;
      text($("[data-stores]"), String(S.stores));
      for (const b of r.querySelectorAll("[data-step]")) b.disabled = +b.dataset.step < 0 ? S.stores <= 1 : S.stores >= MAX;
      text($("[data-due]"), due); text($("[data-terms]"), put(C.terms[S.stores === 1 ? 0 : 1], { n: S.stores, u: num(C.unit * S.stores) }));
      const saves = $("[data-saves]"); text(saves, put(saves.dataset.saves, { p: num(cfgs[i].saves * S.stores) }));
      const plus = $("[data-plus]"); text(plus, S.stores >= cfgs[i].chain ? plus.dataset.every : plus.dataset.some);
      const soon = $(".st-soon"); if (soon) soon.hidden = S.stores >= cfgs[i].chain || Date.now() >= Date.parse(soon.dataset.until);   // the next price: nothing to say once it is the price
      const tick = $("[data-tick]"), ask = S.asked && !S.agreed; tick.checked = S.agreed; tick.setAttribute("aria-invalid", String(ask));
      $("[data-agree]").classList.toggle("ask", ask); $("[data-ask]").hidden = !ask;
      if (!S.busy) text(go, pay);
      go.disabled = S.busy;
      const back = $("[data-back]"); back.hidden = !S.back; text(back, S.back ? W.back : "");
      const free = $("[data-free]"); free.href = (l ? (document.documentElement.dataset.zhScript === "hant" ? "/zh-hant" : "/zh") : "") + "/plan" + (c && k ? "?kind=" + S.kind + "&city=" + S.city : "");
      const bar = r.parentElement.querySelector("[data-bar]");
      text(bar.querySelector("[data-bar-p]"), put(S.interval === "year" ? W.bary_p : W.bar, { p: usdOf(l, C.month) })); text(bar.querySelector("[data-bar-s]"), S.interval === "month" ? W.barm : W.bary);
      const bg = bar.querySelector("[data-bar-go]"); text(bg, pay); bg.disabled = S.busy;
    });
    wallets();
  }
  function list(box, out, kd, got, l, W) {
    box.hidden = !kd;
    const key = kd ? [S.city, S.kind, l, S.all].join(" ") : "";
    if (out.dataset.k === key) return;
    out.dataset.k = key;
    if (!kd) { out.innerHTML = ""; return; }
    const rows = kd.f.map(n => got.f[n]), few = rows.length > 7 && !S.all ? rows.slice(0, 6) : rows;
    out.className = "st-rows";
    out.innerHTML = few.map(x => `<p class="st-row"><b>${esc(x[l])}</b><em>${esc(x[4 + l])}</em><small>${esc(x[2 + l])}</small></p>`).join("")
      + (few.length < rows.length ? `<button type="button" class="st-all" data-all>${esc(put(W.all, { n: rows.length }))}</button>` : "")
      + `<p class="st-sum"><b>${W.fees}</b><em>${esc(kd.c[0] || W.feesv)}</em><small>${kd.c[1] ? put(W.feesn, { n: kd.c[1] }) : W.feesp}</small></p>`
      + `<p class="st-src">${W.src} <a href="${esc(kd.u[l])}" target="_blank" rel="noopener">${W.guide}</a></p>`;
  }
  const save = () => keep(KEPT, { kind: S.kind, city: S.city, typed: S.typed, stores: S.stores, interval: S.interval });
  function choose(more, how) {
    Object.assign(S, more, { all: false, back: false }); if (how) { S.typed = ""; track("start_plan", { city: S.city, kind: S.kind, how }); }
    save(); draw();
    if (S.city) plan(S.city).then(draw);
  }

  /* ---- paying. The order is sent once the terms are agreed to (or at the first touch of the button), so Stripe's page is
     ready by the time the press lands; a change makes a new one, and one older than twenty minutes is asked again.
     Nothing is charged or recorded until they pay on Stripe's page or in their wallet. */
  const AHEAD = new Map(), FRESH = 20 * 60e3;
  const ids = () => { try { const x = window.plIds && window.plIds(); if (!x) return {}; let src = ""; try { src = localStorage.getItem("pl-first") || ""; } catch { /* none kept */ } return { sid: x.sid, vid: x.vid, src }; } catch { return {}; } };
  // no email goes with it, though the homepage may have one: Stripe's page won't let one it was given be corrected, so a
  // slip there ("gmail.con") would send the receipt and the way in to no one (supabase/functions/buy/logic.ts)
  function order() { const l = +here().dataset.l; return { stores: S.stores, interval: S.interval, renewal_consent: S.agreed, line: line(l), lang: l ? "zh" : "en" }; }
  const post = body => fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, ...ids() }) }).then(async r => ({ ok: r.ok, j: await r.json().catch(() => ({})) }));
  function ready() {
    if (!S.agreed) return null;
    const o = order(), key = JSON.stringify(o), had = AHEAD.get(key);
    if (had && Date.now() - had.at < FRESH) return had.go;
    const go = post({ ...o, action: "checkout" }), drop = () => { if (AHEAD.get(key) && AHEAD.get(key).go === go) AHEAD.delete(key); };
    AHEAD.set(key, { at: Date.now(), go }); go.then(x => { if (!x.ok || !x.j.url) drop(); }, drop);
    return go;
  }
  /** Said under the button; <other> also shows the way that doesn't need this page's payment: an account, and the pay screen inside. */
  const say = (t, bad, other) => { for (const r of roots) { const st = r.querySelector("[data-status]"); text(st, t); st.classList.toggle("bad", !!bad); r.querySelector("[data-other]").hidden = !other; } };
  /** The box is pointed at: it comes into view with its reason, and ticking it goes on to payment. */
  function point() {
    S.asked = true; track("start_unticked", { interval: S.interval, stores: S.stores }); draw();
    const row = here().querySelector("[data-agree]"); row.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
    row.classList.remove("ask"); void row.offsetWidth; row.classList.add("ask");   // it moves again on a second press
    row.querySelector("input").focus({ preventScroll: true });
  }
  async function pay(via) {
    if (S.busy) return;
    if (!S.agreed) { point(); return; }
    const r = here(), l = +r.dataset.l, W = WORDS[l ? "zh" : "en"];
    S.busy = true; S.back = false; say(""); draw();
    for (const b of r.parentElement.querySelectorAll("[data-go],[data-bar-go]")) text(b, W.opening);
    track("start_pay", { interval: S.interval, stores: S.stores, value: cfgs[0][S.interval].unit * S.stores, city: S.city, kind: S.kind, via });
    // Stripe's page is a second away; twenty without an answer is a press that went nowhere, so say so
    const slow = new Promise(ok => setTimeout(() => ok({ ok: false, j: {} }), 20e3));
    let x = null; try { x = await Promise.race([ready(), slow]); } catch { /* no connection: said below */ }
    if (x && x.ok && x.j.url) { save(); location.assign(x.j.url); return; }
    const e = (x && x.j && x.j.error) || {};
    // our server's own answer says what to do; with none at all (it can't be reached, or isn't there), another door is offered
    S.busy = false; draw(); say((l && e.message_zh) || e.message || W.err, true, !e.code); track("start_error", { code: e.code || "none" });
  }

  /* One tap: Apple Pay, Google Pay or Link right here, under the button, once the terms are agreed to (Stripe's Express
     Checkout Element on a checkout the buy function prices, as /visas has it). No wallet on the device, or no answer, and
     nothing shows: the button to Stripe's page is always there. */
  const XP = new Map(); let stripeJs = null;
  const loadStripe = () => stripeJs || (stripeJs = new Promise((ok, no) => {
    if (window.Stripe) return ok(window.Stripe);
    const s = document.createElement("script"); s.src = "https://js.stripe.com/endive/stripe.js"; s.async = true;
    s.onload = () => (window.Stripe ? ok(window.Stripe) : no(new Error("Stripe.js"))); s.onerror = () => { stripeJs = null; no(new Error("Stripe.js")); };
    document.head.appendChild(s);
  }));
  function session(key, o) {
    if (!XP.has(key)) XP.set(key, (async () => {
      const x = await post({ ...o, action: "express" });
      if (!x.ok || !x.j.express || !x.j.client_secret || !x.j.pk) return null;
      const Stripe = await loadStripe(), checkout = Stripe(x.j.pk).initCheckoutElementsSdk({ clientSecret: x.j.client_secret, elementsOptions: { appearance: { variables: { borderRadius: "14px" } } } });
      const a = await checkout.loadActions();
      return a.type === "success" ? { checkout, actions: a.actions } : null;
    })().catch(() => { XP.delete(key); return null; }));
    return XP.get(key);
  }
  let wait = 0;
  function wallets() {
    const r = here(), box = r.querySelector("[data-wallets]"), o = S.agreed ? order() : null, key = o ? JSON.stringify(o) : "";
    if (box.dataset.k === key) return;
    box.dataset.k = key; box.hidden = true; box.innerHTML = ""; clearTimeout(wait);
    if (o) wait = setTimeout(async () => {   // the choice has stood for a moment: one checkout per choice, not one per tap of the stepper
      const s = await session(key, o);
      if (!s || box.dataset.k !== key) return;
      let el; try { el = s.checkout.createExpressCheckoutElement({ buttonHeight: 52, layout: { maxColumns: 1, maxRows: 0, overflow: "never" } }); el.mount(box); } catch { return; }
      el.on("availablepaymentmethodschange", e => { box.hidden = !(e && e.paymentMethods); });
      el.on("confirm", async e => {
        const l = +r.dataset.l; track("start_pay", { interval: S.interval, stores: S.stores, value: cfgs[0][S.interval].unit * S.stores, city: S.city, kind: S.kind, via: "wallet" });
        const got = await s.actions.confirm({ expressCheckoutConfirmEvent: e }).catch(err => ({ type: "error", error: err }));
        if (got && got.type === "error") { XP.delete(key); say((got.error && got.error.message) || WORDS[l ? "zh" : "en"].err, true); }
      });
    }, 600);
  }

  /* ---- what a person does */
  for (const r of roots) {
    r.addEventListener("change", e => {
      const t = e.target;
      if (t.matches("[data-kind]")) choose({ kind: t.value }, "pick");
      else if (t.matches("[data-city]")) choose({ city: t.value }, "pick");
      else if (t.name === "interval") { S.interval = t.value; S.back = false; say(""); track("start_interval", { interval: S.interval }); save(); draw(); ready(); }
      else if (t.matches("[data-tick]")) { S.agreed = t.checked; say(""); const go = S.agreed && S.asked; S.asked = false; draw(); if (S.agreed) { track("start_agreed", {}); ready(); } if (go) pay("tick"); }
    });
    r.addEventListener("click", e => {
      const step = e.target.closest("[data-step]"), all = e.target.closest("[data-all]"), free = e.target.closest("[data-free]"), acct = e.target.closest("[data-acct]");
      if (step) { S.stores = Math.min(MAX, Math.max(1, S.stores + +step.dataset.step)); S.back = false; say(""); track("start_stores", { stores: S.stores }); save(); draw(); }
      if (all) { S.all = true; draw(); const n = r.querySelectorAll(".st-row")[6]; if (n) { n.tabIndex = -1; n.focus({ preventScroll: true }); } }
      if (free || acct) { track(free ? "start_free" : "start_account", { city: S.city, kind: S.kind }); const c = cityOf(), l = +r.dataset.l; if (c && S.kind) keep(HAND, { ...(kept(HAND, 3) || {}), line: line(l), market: c[1] + (c[7] && !c[1].endsWith(c[7]) ? ", " + c[7] : ""), plang: l ? "zh" : "en" }); }
    });
    r.querySelector("[data-pay]").addEventListener("submit", e => { e.preventDefault(); pay("button"); });
    r.parentElement.querySelector("[data-bar-go]").addEventListener("click", () => pay("bar"));
  }
  // a finger or a mouse coming down on the button starts the order a moment before the press lands
  document.addEventListener("pointerdown", e => { if (e.target.closest && e.target.closest("[data-go],[data-bar-go]") && !S.busy) ready(); }, { passive: true });
  // back from Stripe with the Back button, the page as it was left: ready again, and nothing was charged
  addEventListener("pageshow", e => { if (e.persisted && S.busy) { S.busy = false; S.back = true; say(""); draw(); } });
  // the language is one choice for the whole page: the other language's copy already holds the same state
  new MutationObserver(() => { say(""); draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // the bar at the thumb while the button is off the screen (a phone); it steps aside for the button and the page's end
  if ("IntersectionObserver" in window) {
    const seen = new Map(), foot = document.querySelector("footer.lf"), bars = roots.map(r => [r.parentElement.querySelector("[data-bar]"), r.querySelector("[data-go]")]);
    // on the screen is nearly all of the button, clear of the header: an edge of it isn't something to press
    const io = new IntersectionObserver(es => { for (const e of es) seen.set(e.target, e.target === foot ? e.isIntersecting : e.intersectionRatio >= .9); for (const [b, go] of bars) b.classList.toggle("on", seen.get(go) === false && seen.get(foot) !== true && !paid); }, { threshold: [0, .9], rootMargin: "-64px 0px 0px 0px" });
    for (const [, go] of bars) io.observe(go);
    if (foot) io.observe(foot);
  }

  /* ---- arriving: with a store in the link, one kept from the homepage or from before Stripe, or none */
  const q = new URLSearchParams(location.search), was = kept(KEPT, 3), paid = kept(PAID, 60);
  if (paid && /^cs_(test|live)_[A-Za-z0-9]{8,200}$/.test(paid.id || "")) for (const r of roots) {   // paid already on this browser: the way in, never a second payment
    r.querySelector("[data-pay]").hidden = true; r.querySelector("[data-paid]").hidden = false; r.querySelector("[data-open]").href = "/app/?paid=" + encodeURIComponent(paid.id);
  }
  if (was) Object.assign(S, { typed: String(was.typed || "").slice(0, 160), stores: Math.min(MAX, Math.max(1, Math.round(+was.stores) || 1)), interval: /^(year|month)$/.test(was.interval) ? was.interval : S.interval });
  if (/^\d{1,2}$/.test(q.get("stores") || "")) S.stores = Math.min(MAX, Math.max(1, +q.get("stores")));
  if (/^(year|month)$/.test(q.get("billing") || "")) S.interval = q.get("billing");
  S.back = q.has("back");
  if (S.back) { q.delete("back"); history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "")); }
  const slug = s => (/^[a-z0-9-]{2,40}$/.test(s || "") ? s : ""), asked = { kind: slug(q.get("kind")), city: slug(q.get("city")) }, words = (q.get("for") || "").slice(0, 160);
  const from = asked.kind || asked.city || words ? "link" : was && was.city ? "kept" : "none";
  if (words || ((asked.kind || asked.city) && was && (was.kind !== asked.kind || was.city !== asked.city))) S.typed = words;
  Object.assign(S, asked.kind || asked.city ? asked : words || !was ? {} : { kind: slug(was.kind), city: slug(was.city) });
  if (S.city) plan(S.city).then(() => idx && draw());
  draw();
  cities.then(j => {
    if (!j || !j.cities || !j.kinds) return;
    idx = j; choices();
    if (S.typed && !S.kind && !S.city) { Object.assign(S, named(S.typed)); if (!S.kind && was && was.sell && was.typed === S.typed) S.kind = named(was.sell).kind; }   // words with no slugs: the app's free plan, a link's "for"
    if (S.city && !cityOf()) S.city = ""; if (S.kind && !kindOf()) S.kind = "";
    if (S.city) plan(S.city).then(draw);
    draw();
  }).catch(() => { /* the page sells without it */ }).then(() => track("start_view", { city: S.city, kind: S.kind, from, back: S.back, paid: !!paid }));
})();
