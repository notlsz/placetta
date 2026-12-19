/* /visas-thanks: the visa order Stripe just took, read back from the visa function by the Checkout session id in the
   address (supabase/functions/visa, "receipt"), and named from the same data the visas page draws (site/data/visas.json).
   The order may land a moment after the traveler: ask again for twenty seconds. No inline script (the site's CSP). */
(function () {
  var API = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/visa";
  var roots = Array.prototype.slice.call(document.querySelectorAll("[data-visa-thanks]"));
  if (!roots.length) return;
  var sid = new URLSearchParams(location.search).get("session_id") || "";
  var each = function (f) { roots.forEach(f); };
  var none = function () { each(function (r) { r.querySelector("[data-status]").textContent = r.getAttribute("data-none"); }); };
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sid)) { none(); return; }
  var day = function (iso, zh, short) { var d = new Date(iso + "T12:00:00Z"); return d.toLocaleDateString(zh ? "zh-CN" : "en-US", { weekday: short ? "short" : "long", month: short ? "short" : "long", day: "numeric", timeZone: "UTC" }); };
  var tries = 0, data = null;
  fetch("/data/visas.json").then(function (r) { return r.json(); }).then(function (d) { data = d; }).catch(function () {});
  var nameOf = function (code, l) {
    if (!data) return code;
    var p = data.places.find(function (x) { return x.code === code; }); if (p) return p.name[l];
    var m = (data.more || []).find(function (x) { return x[0] === code; }); if (m) return m[1 + l];
    var q = data.passports.find(function (x) { return x[0] === code; }); return q ? q[1 + l] : code;
  };
  var routeOf = function (o, l) {
    if (o.route === "check") return l ? "签证核查与准备" : "Visa check and preparation";
    var p = data && data.places.find(function (x) { return x.code === o.to; }), r = p && p.routes.find(function (x) { return x.id === o.route; });
    return r ? r.name[l] : o.route;
  };
  var show = function (o) {
    each(function (root) {
      var l = +root.getAttribute("data-l"), zh = !!l, set = function (k, t) { root.querySelector("[data-" + k + "]").textContent = t; };
      set("ref", o.ref);
      // the trip at the top of the card: where, its flag, and with what passport (Airbnb's booked trip)
      set("to", nameOf(o.to, l)); set("from", zh ? nameOf(o.from, l) + "护照" : nameOf(o.from, l) + " passport");
      // Airbnb's confirmation, line for line: the picture of the place, the thing bought with its flag beside it as
      // Airbnb puts the host, the two facts that matter left and right, then the rows
      var art = root.querySelector("[data-art]"), pic = root.querySelector("[data-pic]"), big = root.querySelector("[data-bigflag]"), fl = root.querySelector("[data-flag]");
      var tile = (art.getAttribute("data-tiles") || "").split(",").map(function (x) { return x.split(":"); }).find(function (x) { return x[0] === o.to; });
      var fsrc = /^[A-Z]{2,3}$/.test(o.to) && o.to !== "TW" ? "/img/flags/s/" + (o.to === "MAC" ? "mo" : o.to.toLowerCase()) + ".webp" : "";
      if (tile) { pic.src = "/img/visas/" + tile[1] + ".webp"; pic.hidden = false; art.style.background = tile[2]; }
      else if (fsrc) { big.src = fsrc; big.hidden = false; big.onerror = function () { big.hidden = true; }; }
      if (fsrc) { fl.src = fsrc; fl.hidden = false; fl.onerror = function () { fl.hidden = true; }; }
      set("what", routeOf(o, l));
      set("tier", o.tier === "express" ? (zh ? "加急" : "Express") : (zh ? "标准" : "Standard"));
      set("tier-n", zh ? "速度" : "Speed");
      var d = new Date(o.due + "T12:00:00Z");
      set("due", zh ? d.toLocaleDateString("zh-CN", { month: "long", day: "numeric", timeZone: "UTC" }) + "\n" + d.toLocaleDateString("zh-CN", { weekday: "long", timeZone: "UTC" })
        : d.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }) + ",\n" + d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }));
      set("paid", "$" + (o.cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 }));
      root.querySelectorAll("[data-mail]").forEach(function (a) { a.href = "mailto:support@placetta.com?subject=" + encodeURIComponent((zh ? "签证订单 " : "Visa order ") + o.ref); });
      root.querySelector("[data-status]").hidden = true; root.querySelector("[data-going]").hidden = false;
      root.querySelector(".vt-order").hidden = false;
      trip(root, zh);
    });
    try { (window.dataLayer = window.dataLayer || []).push({ event: "visa_paid", value: o.cents / 100, currency: "USD", transaction_id: o.ref }); } catch (e) {}
  };
  // the trip details, right here, the moment the order is confirmed: Odelia starts on them at once (visa "details")
  var trip = function (root, zh) {
    var f = root.querySelector("[data-trip-form]"), done = root.querySelector("[data-trip-done]"), err = root.querySelector("[data-trip-err]");
    if (!f || f.dataset.on) return;
    f.dataset.on = "1";
    var today = new Date().toISOString().slice(0, 10);
    f.elements.arrive.min = today; f.elements.leave.min = today; f.elements.born.max = today;
    f.elements.arrive.addEventListener("change", function () { f.elements.leave.min = f.elements.arrive.value || today; });
    try { if (localStorage.getItem("visaTrip:" + sid)) { done.hidden = false; return; } } catch (e) {}
    f.hidden = false;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = {}; ["name", "born", "phone", "arrive", "leave", "purpose", "stay", "note"].forEach(function (k) { d[k] = (f.elements[k].value || "").trim(); });
      var btn = f.querySelector("button"); btn.disabled = true; err.hidden = true;
      fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "details", session_id: sid, details: d }) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j && j.ok) {
            f.hidden = true; done.hidden = false;
            try { localStorage.setItem("visaTrip:" + sid, "1"); } catch (e) {}
            try { (window.dataLayer = window.dataLayer || []).push({ event: "visa_trip_details" }); } catch (e) {}
          } else { err.textContent = (j && j.error && (zh ? j.error.message_zh : j.error.message)) || (zh ? "没有发送成功，请再试一次。" : "That didn't go through. Try again."); err.hidden = false; btn.disabled = false; }
        })
        .catch(function () { err.textContent = zh ? "没有发送成功，请再试一次。" : "That didn't go through. Try again."; err.hidden = false; btn.disabled = false; });
    });
  };
  var ask = function () {
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "receipt", session_id: sid }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.order) { var go = function () { data || tries > 3 ? show(j.order) : (tries++, setTimeout(go, 300)); }; go(); } else if (++tries < 10) setTimeout(ask, 2000); else none(); })
      .catch(function () { if (++tries < 10) setTimeout(ask, 2000); else none(); });
  };
  ask();
})();
