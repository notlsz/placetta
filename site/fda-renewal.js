/* /fda-renewal, /fda-registration and the thank-you page they share (scripts/seo/fda.mjs; supabase/functions/service). One
   tap to pay: the page asks only how many facilities, and Stripe's page takes the rest. The renewal counts the days to the
   FDA's own deadline and closes before it, with a button to the registration; the registration has no last day. After
   paying, the facilities are given here and what has to be settled first is said at once. No inline script (the CSP). */
(function () {
  var API = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/service";
  var all = function (r, q) { return Array.prototype.slice.call(r.querySelectorAll(q)); };
  var push = function (e) { try { (window.dataLayer = window.dataLayer || []).push(e); } catch (x) {} };
  var post = function (b) { return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(function (r) { return r.json(); }); };
  // a page is live within minutes of a push and the payment function within the hour: until it knows a service, say when
  var said = function (j, zh, or) { var m = j && j.error && j.error.message; return !m ? or : /isn't on the list/.test(m) ? (zh ? "本项服务将在一小时内开放下单，未收取任何费用。" : "Orders for this open within the hour. Nothing was charged.") : zh ? j.error.message_zh : m; };

  // ---- the order card, at the top of the page and again at its end: one number for both
  var cards = all(document, "[data-fda]"), qty = 1;
  var draw = function () {
    var now = Date.now();
    cards.forEach(function (c) {
      var open = !c.dataset.until || now < Date.parse(c.dataset.until), shut = c.querySelector("[data-closed]"), say = c.querySelector("[data-left]");
      c.querySelector("[data-open]").hidden = !open; if (shut) shut.hidden = open;
      if (say) {
        var days = Math.floor((Date.parse(c.dataset.deadline) - now) / 864e5);
        if (!say.dataset.many) say.dataset.many = say.textContent;
        c.querySelector("[data-days]").textContent = days > 0 ? String(days) : "";
        say.textContent = days > 1 ? say.dataset.many : days === 1 ? say.dataset.one : say.dataset.last;
      }
      c.querySelector("[data-qty]").textContent = String(qty);
      c.querySelector("[data-total]").textContent = "$" + (qty * +c.dataset.usd).toLocaleString("en-US");
      c.querySelector("[data-less]").disabled = qty <= 1; c.querySelector("[data-more]").disabled = qty >= +c.dataset.max;
      // the cheaper way, for as long as it's there
      all(c, "[data-before]").forEach(function (e) { e.hidden = now >= Date.parse(e.dataset.before); });
    });
  };
  cards.forEach(function (c) {
    var ID = c.dataset.fda, zh = c.dataset.l === "1", btn = c.querySelector("[type=submit]"), err = c.querySelector("[data-err]");
    c.querySelector("[data-less]").addEventListener("click", function () { if (qty > 1) { qty--; draw(); } });
    c.querySelector("[data-more]").addEventListener("click", function () { if (qty < +c.dataset.max) { qty++; draw(); } });
    c.addEventListener("submit", function (e) {
      e.preventDefault(); if (btn.disabled) return;
      btn.disabled = true; btn.setAttribute("aria-busy", "true"); err.hidden = true;
      push({ event: "service_checkout", service: ID, qty: qty, value: qty * +c.dataset.usd });
      var ids = window.plIds ? window.plIds() : {}, src = ""; try { src = localStorage.getItem("pl-first") || ""; } catch (x) {}
      post({ action: "checkout", service: ID, qty: qty, lang: zh ? "zh" : "en", sid: ids.sid, vid: ids.vid, src: src })
        .then(function (j) { if (j && j.url) { location.href = j.url; return; } throw j; })
        .catch(function (j) { err.textContent = said(j, zh, zh ? "没有打开付款页面，请再试一次。未收取任何费用。" : "The payment page didn't open. Try again. Nothing was charged."); err.hidden = false; btn.disabled = false; btn.removeAttribute("aria-busy"); });
    });
  });
  if (cards.length) { draw(); setInterval(draw, 60000); addEventListener("pageshow", function () { all(document, "[data-fda] [type=submit]").forEach(function (b) { b.disabled = false; b.removeAttribute("aria-busy"); }); }); }

  // ---- after paying
  var roots = all(document, "[data-fda-thanks]"); if (!roots.length) return;
  var sid = new URLSearchParams(location.search).get("session_id") || "", tries = 0;
  var none = function () { roots.forEach(function (r) { r.querySelector("[data-status]").textContent = r.dataset.none; }); };
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sid)) { none(); return; }
  var show = function (o) {
    roots.forEach(function (r) {
      var zh = r.dataset.l === "1", form = r.querySelector("[data-form]"), facs = r.querySelector("[data-facs]"), add = r.querySelector("[data-add]"), err = r.querySelector("[data-ferr]"), first = facs.querySelector("[data-fac]");
      r.querySelector("[data-status]").hidden = true; r.querySelector("[data-order]").hidden = false;
      r.querySelector("[data-ref]").textContent = o.ref; r.querySelector("[data-paid]").textContent = "$" + (o.cents / 100).toLocaleString("en-US");
      all(r, "[data-mail]").forEach(function (a) { a.href = "mailto:support@placetta.com?subject=" + encodeURIComponent("FDA order " + o.ref); });
      all(r, "[data-for]").forEach(function (e) { e.hidden = e.dataset.for !== o.service; });
      if (o.details) { r.querySelector("[data-done]").hidden = false; return; }
      form.hidden = false;
      var count = function () { var n = all(facs, "[data-fac]"); n.forEach(function (f, i) { f.querySelector("[data-i]").textContent = o.qty > 1 ? String(i + 1) : ""; }); add.hidden = n.length >= o.qty; };
      var wire = function (f) { var a = f.querySelector("[name=foreign]"); a.addEventListener("change", function () { f.querySelector("[data-agent]").hidden = !a.checked; }); };
      wire(first); count();
      add.addEventListener("click", function () { var f = first.cloneNode(true); all(f, "input").forEach(function (i) { if (i.type === "checkbox") i.checked = false; else i.value = ""; }); f.querySelector("[data-agent]").hidden = true; facs.appendChild(f); wire(f); count(); f.querySelector("input").focus(); });
      form.addEventListener("submit", function (e) {
        e.preventDefault(); var b = form.querySelector("[type=submit]"); if (b.disabled) return;
        var v = function (f, n) { return (f.querySelector("[name=" + n + "]").value || "").trim(); };
        var d = { contact: v(form, "contact"), email: v(form, "email"), phone: v(form, "phone"), authorized: form.querySelector("[name=authorized]").checked,
          facilities: all(facs, "[data-fac]").map(function (f) { return { name: v(f, "name"), address: v(f, "address"), number: v(f, "number"), duns: v(f, "duns"), foreign: f.querySelector("[name=foreign]").checked, agent: v(f, "agent"), changed: v(f, "changed"), does: v(f, "does") }; }) };
        b.disabled = true; err.hidden = true;
        post({ action: "details", session_id: sid, lang: zh ? "zh" : "en", details: d }).then(function (j) {
          if (!j || !j.ok) throw j;
          form.hidden = true; r.querySelector("[data-done]").hidden = false;
          var stops = (j.checks || []).filter(function (c) { return c.level === "stop"; }), ol = r.querySelector("[data-checks]");
          stops.forEach(function (c) { var li = document.createElement("li"); li.textContent = zh ? c.zh : c.en; ol.appendChild(li); });
          r.querySelector("[data-first]").hidden = !stops.length;
          push({ event: "service_details", service: o.service }); scrollTo({ top: 0, behavior: "smooth" });
        }).catch(function (j) { err.textContent = said(j, zh, r.dataset.err); err.hidden = false; b.disabled = false; });
      });
    });
    push({ event: "service_paid", service: o.service, value: o.cents / 100, currency: "USD", transaction_id: o.ref });
  };
  (function ask() {
    post({ action: "receipt", session_id: sid }).then(function (j) { if (j && j.order) show(j.order); else if (++tries < 10) setTimeout(ask, 2000); else none(); })
      .catch(function () { if (++tries < 10) setTimeout(ask, 2000); else none(); });
  })();
})();
/* a mistyped address is caught in its box (src/site/email-check.ts): asked for the first time someone steps into one */
{ const mail = e => { if (!e.target || e.target.type !== "email") return; document.removeEventListener("focusin", mail); const s = document.createElement("script"); s.src = "/email-check.js"; document.head.appendChild(s); };
  document.addEventListener("focusin", mail); mail({ target: document.activeElement }); }
