/* /refer: the three programs' switch. /giftcards: the card follows each choice, and Continue opens Stripe Checkout
   through the gift function. /giftcards/thanks: the card's code, once Stripe says it's paid. No inline script (the
   site's CSP), nothing kept in the browser. */
(function () {
  var API = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/gift";
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return "$" + Number(n).toLocaleString("en-US"); };
  var lang = function (el) { var a = el.closest("[lang]"); return a && /^zh/.test(a.getAttribute("lang")) ? "zh" : "en"; };
  var post = function (body) { return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); }); };

  // ---- /refer
  $$("[data-refer]").forEach(function (root) {
    var show = function (k) {
      $$("[data-tab]", root).forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-tab") === k)); });
      $$("[data-panel]", root).forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== k; });
    };
    $$("[data-tab]", root).forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-tab")); try { history.replaceState(null, "", "#" + b.getAttribute("data-tab")); } catch (e) {} }); });
    var h = (location.hash || "").slice(1);
    if (/^(biz|travel|gov)$/.test(h)) show(h);
  });

  // ---- /giftcards
  $$("[data-gift]").forEach(function (root) {
    var f = root.querySelector("form"), card = root.querySelector("[data-preview]"), amtEl = card && card.querySelector("[data-amt]"), note = root.querySelector("[data-note]");
    var custom = root.querySelector(".gc-custom"), total = root.querySelector("[data-total]"), err = root.querySelector(".gc-err"), btn = f.querySelector("button[type=submit]"), btnText = btn.textContent;
    var heroImg = { open: "store", travel: "plane", thanks: "gift", party: "party" };
    var amount = function () { var v = (f.querySelector("input[name=amt]:checked") || {}).value; return v === "other" ? Math.floor(Number(f.custom.value)) : Number(v); };
    var sync = function () {
      var d = (f.querySelector("input[name=design]:checked") || {}).value || "open", a = amount();
      card.setAttribute("data-design", d);
      var im = card.querySelector("img"); if (im) im.src = "/img/rewards/" + heroImg[d] + ".webp";
      custom.hidden = (f.querySelector("input[name=amt]:checked") || {}).value !== "other";
      var ok = a >= 25 && a <= 5000;
      amtEl.textContent = ok ? money(a) : "$";
      total.textContent = ok ? money(a) : "$0";
      var to = f.to.value.trim(), from = f.from.value.trim(), m = f.message.value.trim(), zh = lang(root) === "zh";
      note.textContent = m ? "\u201C" + m + "\u201D" + (from ? (zh ? "\uFF0C" : ", ") + from : "") : to ? (zh ? "\u9001\u7ED9 " : "For ") + to : "";
      err.hidden = true;
    };
    f.addEventListener("input", sync); f.addEventListener("change", sync);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var a = amount();
      if (!(a >= 25 && a <= 5000)) { err.textContent = root.getAttribute("data-err"); err.hidden = false; return; }
      btn.disabled = true; btn.textContent = root.getAttribute("data-busy");
      post({ action: "checkout", usd: a, design: (f.querySelector("input[name=design]:checked") || {}).value, to: f.to.value, from: f.from.value, message: f.message.value, email: f.email.value })
        .then(function (r) {
          if (r.ok && r.j.url) { try { (window.dataLayer = window.dataLayer || []).push({ event: "gift_checkout", value: a }); } catch (x) {} location.assign(r.j.url); return; }
          var m = r.j && r.j.error; err.textContent = (lang(root) === "zh" && m && m.message_zh) || (m && m.message) || "Try again."; err.hidden = false;
          btn.disabled = false; btn.textContent = btnText;
        })
        .catch(function () { err.textContent = lang(root) === "zh" ? "\u7F51\u7EDC\u672A\u8FDE\u63A5\uFF0C\u672A\u6536\u53D6\u4EFB\u4F55\u8D39\u7528\u3002" : "No connection. Nothing was charged."; err.hidden = false; btn.disabled = false; btn.textContent = btnText; });
    });
    sync();
  });

  // ---- /giftcards/thanks
  $$("[data-gift-thanks]").forEach(function (root) {
    var sid = new URLSearchParams(location.search).get("session_id") || "", status = root.querySelector("[data-status]"), box = root.querySelector(".gc-code"), code = root.querySelector("[data-code]"), card = root.querySelector("[data-preview]");
    var heroImg = { open: "store", travel: "plane", thanks: "gift", party: "party" }, tries = 0;
    var none = function () { status.textContent = root.getAttribute("data-none"); };
    if (!/^cs_(test|live)_/.test(sid)) { none(); return; }
    var ask = function () {
      post({ action: "receipt", session_id: sid }).then(function (r) {
        var c = r.ok && r.j.card;
        if (!c) { if (++tries < 10) setTimeout(ask, 2000); else none(); return; }
        code.textContent = c.code; box.hidden = false;
        card.setAttribute("data-design", c.design); card.querySelector("[data-amt]").textContent = money(c.cents / 100);
        var im = card.querySelector("img"); if (im) im.src = "/img/rewards/" + (heroImg[c.design] || "store") + ".webp";
        status.textContent = (c.to ? (lang(root) === "zh" ? "\u9001\u7ED9 " : "For ") + c.to + ". " : "") + money(c.cents / 100);
      }).catch(function () { if (++tries < 10) setTimeout(ask, 2000); else none(); });
    };
    root.querySelector("[data-copy]").addEventListener("click", function () {
      var t = code.textContent, b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = root.getAttribute("data-copied"); }).catch(function () { var s = getSelection(), rg = document.createRange(); rg.selectNodeContents(code); s.removeAllRanges(); s.addRange(rg); });
    });
    ask();
  });
})();
/* a mistyped address is caught in its box (src/site/email-check.ts): asked for the first time someone steps into one */
{ const mail = e => { if (!e.target || e.target.type !== "email") return; document.removeEventListener("focusin", mail); const s = document.createElement("script"); s.src = "/email-check.js"; document.head.appendChild(s); };
  document.addEventListener("focusin", mail); mail({ target: document.activeElement }); }
