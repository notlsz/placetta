/* /visas-thanks: the visa order Stripe just took, read back from the visa function by the Checkout session id in the
   address (supabase/functions/visa, "receipt"), and named from the same data the visas page draws (site/data/visas.json).
   The order may land a moment after the traveler: ask again for twenty seconds. No inline script (the site's CSP). */
(function () {
  var API = "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/visa";
  var roots = Array.prototype.slice.call(document.querySelectorAll("[data-visa-thanks]"));
  if (!roots.length) return;
  var sid = new URLSearchParams(location.search).get("session_id") || "";
  var each = function (f) { roots.forEach(f); };
  // the article some names take ("the Bahamas"), as on /visas (site/visas.js THE), and whose government it is
  var the = function (n) { return /^(United |Bahamas|Gambia|Maldives|Philippines|Netherlands|Comoros|Dominican R|Central African|Democratic R|Republic of|Caribbean N|Isle of|British |French S)|(Islands|Territory)$/.test(n) ? "the " + n : n; };
  var whose = function (n) { n = the(n); return n + (/s$/.test(n) ? "'" : "'s"); };
  // what this device keeps of the order: the prepared application, so the page opens on it again without an email
  var KEEP = "visaPrep:" + sid;
  var kept = function () { try { var k = JSON.parse(localStorage.getItem(KEEP) || "null"); if (k && Date.now() - k.t > 200 * 864e5) { localStorage.removeItem(KEEP); k = null; } return k && k.p ? k : null; } catch (e) { return null; } };
  var keep = function (k) { try { localStorage.setItem(KEEP, JSON.stringify(k)); } catch (e) {} };
  var none = function () { each(function (r) { r.querySelector("[data-status]").textContent = r.getAttribute("data-none"); }); };
  if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(sid)) { none(); return; }
  var day = function (iso, zh, short) { var d = new Date(iso + "T12:00:00Z"); return d.toLocaleDateString(zh ? "zh-CN" : "en-US", { weekday: short ? "short" : "long", month: short ? "short" : "long", day: "numeric", timeZone: "UTC" }); };
  var tries = 0, data = null, from = "";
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
  var show = function (o, j) {
    from = o.from;
    // the link opened on another device (a phone's email, on the computer): the application is there too
    if (j && j.prepared && !kept()) keep({ p: j.prepared, text: j.text, mailed: true, t: Date.now() });
    each(function (root) {
      var l = +root.getAttribute("data-l"), zh = !!l, set = function (k, t) { root.querySelector("[data-" + k + "]").textContent = t; };
      set("ref", o.ref);
      // the trip at the top of the card: where, its flag, and with what passport (Airbnb's booked trip)
      set("to", zh ? nameOf(o.to, l) : the(nameOf(o.to, l))); set("from", zh ? nameOf(o.from, l) + "护照" : nameOf(o.from, l) + " passport");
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
      if (o.route === "check") check(root, zh, o);
      trip(root, zh); along(root, zh, o);
    });
    follow(o);
    try { (window.dataLayer = window.dataLayer || []).push({ event: "visa_paid", value: o.cents / 100, currency: "USD", transaction_id: o.ref }); } catch (e) {}
  };
  /* Whoever is coming too: the same place, answered for their own passport. The link says where and nothing about the order. */
  var along = function (root, zh, o) {
    var box = root.querySelector("[data-with]"); if (!box) return;
    var to = nameOf(o.to, zh ? 1 : 0), b = box.querySelector("[data-with-send]"), url = "https://www.placetta.com/visas#to=" + o.to;
    var text = zh ? "一起去" + to + "。看看你的护照需不需要签证。" : "Coming to " + the(to) + " with me? See what your passport needs.", was = b.textContent;
    box.querySelector("[data-with-p]").textContent = zh ? "把行程发给对方，对方会看到自己的护照去" + to + "需要什么。" : "They see what their own passport needs for " + the(to) + ".";
    box.hidden = false;
    b.onclick = function () {
      try { (window.dataLayer = window.dataLayer || []).push({ event: "visa_send", to: o.to, how: "paid" }); } catch (e) {}
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
      var ok = function () { b.textContent = zh ? "链接已复制" : "Link copied"; setTimeout(function () { b.textContent = was; }, 1800); }, no = function () { b.textContent = url; };
      try { navigator.clipboard.writeText(text + " " + url).then(ok, no); } catch (e) { no(); }
    };
  };
  /* A trip Odelia checks first: she reads that government's own pages for this passport from the moment it is paid
     (supabase/functions/research, "check"), and what she found shows here by itself: each sentence in its own words, the
     government's sentence under it, and the page. No email in between. */
  var check = function (root, zh, o) {
    var box = root.querySelector("[data-check]"); if (!box) return;
    var l = zh ? 1 : 0, facts = (o.checked && o.checked.facts) || [], to = nameOf(o.to, l), pass = nameOf(o.from, l), st = facts.length ? "read" : o.checking ? "reading" : "team";
    if (box.dataset.state === st && !box.hidden) return;
    // found in a search engine's copy of the page, or no sentence yet that settles the visa itself: said, never glossed over
    var more = !facts.length ? "" : (facts.some(function (f) { return f.via; }) ? (zh ? "其中有来自搜索结果的内容，请打开原文确认。" : " Some of it comes from a search of those pages: open each one to confirm.") : "")
      + (facts.some(function (f) { return f.answers; }) ? "" : (zh ? "签证本身由我们的团队确认，" + day(o.due, zh) + "前写信给你。" : " Our team confirms the visa itself and writes to you by " + day(o.due, zh) + "."));
    box.dataset.state = st; box.hidden = false;
    box.querySelector("[data-check-bar]").hidden = st !== "reading";
    box.querySelector("[data-check-h]").textContent = st === "read" ? (zh ? to + "政府的规定" : "What " + whose(to) + " government says")
      : st === "reading" ? (zh ? "Odelia 正在查阅" + to + "政府的官方页面" : "Odelia is reading " + whose(to) + " government pages") : (zh ? "由团队查阅这项规定" : "Our team is reading this one");
    box.querySelector("[data-check-p]").textContent = st === "read" ? (zh ? day(o.checked.at.slice(0, 10), zh) + "在其官方页面查阅，针对" + pass + "护照。" : "Read on its own pages for " + (/^[AEIOU]/.test(pass) && !/^(United|European)/.test(pass) ? "an " : "a ") + pass + " passport on " + day(o.checked.at.slice(0, 10), zh) + ".") + more
      : st === "reading" ? (zh ? "只查该国政府自己的网站，针对" + pass + "护照。需要一两分钟，查到后会自动显示在这里。" : "Its own sites only, for your " + pass + " passport. It takes a minute or two, and what she finds shows here by itself.")
      : (zh ? "Odelia 没能在官方页面上确认针对" + pass + "护照的规定，因此由团队查阅。" + day(o.due, zh) + "前你会收到我们的回复。" : "Odelia couldn't confirm the rule for your " + pass + " passport on the government's own pages, so a person reads it. You'll hear from us by " + day(o.due, zh) + ".");
    var ul = box.querySelector("[data-check-list]"); ul.textContent = "";
    facts.forEach(function (f) {
      if (!/^https:\/\//.test(f.url)) return;
      var li = document.createElement("li"), p = document.createElement("p"), s = document.createElement("small"), q = document.createElement("span"), a = document.createElement("a");
      p.textContent = zh ? f.say_zh : f.say_en;
      q.textContent = "\u201c" + f.quote + "\u201d "; q.setAttribute("translate", "no"); q.setAttribute("data-no-hant", "");
      a.href = f.url; a.target = "_blank"; a.rel = "noopener"; a.textContent = new URL(f.url).host.replace(/^www\./, ""); a.setAttribute("translate", "no");
      s.appendChild(q); s.appendChild(a); li.appendChild(p); li.appendChild(s); ul.appendChild(li);
    });
    // the traveler sent the trip before she had finished: the application is made again, with her page and rule in it
    var k = kept();
    if (st === "read" && k && k.d && !k.p.where.url && !check.again) { check.again = true; send(k.d).then(function (j) { if (j && j.prepared) { keep({ p: j.prepared, text: j.text, mailed: j.mailed, t: Date.now() }); each(function (r) { prep(r, !!+r.getAttribute("data-l"), j.prepared); }); } }).catch(function () {}); }
  };
  var asked = 0, follow = function (o) {
    if (o.route !== "check" || (o.checked && o.checked.facts) || !o.checking || ++asked > 60) return;
    setTimeout(function () { receipt().then(function (j) { if (!j || !j.order) return follow(o); each(function (r) { check(r, !!+r.getAttribute("data-l"), j.order); }); follow(j.order); }).catch(function () { follow(o); }); }, asked < 8 ? 10000 : 20000);
  };
  var post = function (b) { return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(function (r) { return r.json(); }); };
  var receipt = function () { return post({ action: "receipt", session_id: sid }); }, send = function (d) { return post({ action: "details", session_id: sid, details: d }); };
  // the trip details, right here, the moment the order is confirmed: Odelia starts on them at once (visa "details")
  var trip = function (root, zh) {
    var f = root.querySelector("[data-trip-form]"), done = root.querySelector("[data-trip-done]"), err = root.querySelector("[data-trip-err]");
    if (!f || f.dataset.on) return;
    f.dataset.on = "1";
    var today = new Date().toISOString().slice(0, 10);
    f.elements.arrive.min = today; f.elements.leave.min = today; f.elements.born.max = today; f.elements.issued.max = today; f.elements.expires.min = today;
    f.elements.arrive.addEventListener("change", function () { f.elements.leave.min = f.elements.arrive.value || today; });
    var k = kept(); if (k) { prep(root, zh, k.p); return; }
    try { if (localStorage.getItem("visaTrip:" + sid)) { done.hidden = false; return; } } catch (e) {}
    f.hidden = false;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = {}; ["surname", "given", "sex", "born", "pob", "issued", "expires", "phone", "arrive", "leave", "purpose", "stay", "entry", "job", "home", "note"].forEach(function (k) { d[k] = (f.elements[k].value || "").trim(); });
      var btn = f.querySelector("button"); btn.disabled = true; err.hidden = true;
      send(d)
        .then(function (j) {
          if (j && j.ok) {
            f.hidden = true;
            if (j.prepared) { keep({ p: j.prepared, text: j.text, mailed: j.mailed, t: Date.now(), d: j.prepared.where.url ? undefined : d }); prep(root, zh, j.prepared); } else done.hidden = false;
            try { localStorage.setItem("visaTrip:" + sid, "1"); } catch (e) {}
            try { (window.dataLayer = window.dataLayer || []).push({ event: "visa_trip_details" }); } catch (e) {}
          } else { err.textContent = (j && j.error && (zh ? j.error.message_zh : j.error.message)) || (zh ? "没有发送成功，请再试一次。" : "That didn't go through. Try again."); err.hidden = false; btn.disabled = false; }
        })
        .catch(function () { err.textContent = zh ? "没有发送成功，请再试一次。" : "That didn't go through. Try again."; err.hidden = false; btn.disabled = false; });
    });
  };
  // one button that types these answers on the government's own page (src/fillPage.ts), in the traveler's own browser: a
  // bookmark, so it is for a computer; a phone is told where to find it. Only where the application is an online form
  var typed = function (box, p, zh) {
    var on = box.querySelector("[data-prep-fill]"), phone = box.querySelector("[data-prep-phone]"); if (!on || !p.where.online || !p.where.url) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) { phone.hidden = false; return; }
    var a = on.querySelector("[data-prep-grab]"), go = function () {
      window.PlacettaFill.visa(p.lines, from, zh ? "zh" : "en").then(function (href) { a.setAttribute("href", href); on.hidden = false;
        box.querySelector("[data-prep-lead]").textContent = zh ? "每一项都已填好。护照号码由你填写，确认声明，并在政府页面付费。" : "Every line is answered. You add your passport number, accept the declaration and pay, on the government's own page."; }).catch(function () {});
    };
    a.onclick = function (e) { e.preventDefault(); box.querySelector("[data-prep-bar]").textContent = zh ? "请按住它，拖到浏览器顶部的书签栏。没有书签栏？按 Ctrl+Shift+B，Mac 上按 Command+Shift+B。" : "Hold it and drag it up to the bookmarks bar. No bar? Press Ctrl+Shift+B, or Command+Shift+B on a Mac."; };
    a.addEventListener("dragstart", function () { try { (window.dataLayer = window.dataLayer || []).push({ event: "visa_fill_taken" }); } catch (e) {} }, { once: true });
    if (window.PlacettaFill) return go();
    var s = document.createElement("script"); s.src = "/fill-kit.js"; s.onload = go; document.head.appendChild(s);
  };
  // the application Odelia prepared from those details (src/visas/prepare.ts): the government's form to open, each line
  // answered in its order with a copy button, what to have at hand, and the steps. Kept on this device and saved as a
  // file on a press; the inbox is named only when the email went.
  var prep = function (root, zh, p) {
    var l = zh ? 1 : 0, box = root.querySelector("[data-prep]"); if (!box) return;
    var go = box.querySelector("[data-prep-go]"); go.href = p.where.url;
    // the card's own button led to the trip form, which is answered now
    var top = root.querySelector('.vt-main[href="#trip"]'); if (top) top.textContent = zh ? "查看你的申请" : "See your application";
    // not ready on its own (a line open, or the trip to check against the visa): said first, and the team finishes it
    if (!p.ready) box.querySelector(".vt-h2").textContent = zh ? "已备好，团队再核对一处" : "Prepared. The team checks one thing first";
    go.hidden = !p.where.url;
    if (!p.where.url) { box.querySelector(".vt-h2").textContent = zh ? "你的答案已备好" : "Your answers are ready"; var by = root.querySelector("[data-check]"), team = by && by.dataset.state === "team";
      box.querySelector("[data-prep-lead]").textContent = zh ? "按签证表格的提问顺序排列。" + (team ? "政府的页面会随我们的回复一并发给你。" : "Odelia 查到规定后，会把政府的页面加到这里。") : "In the order visa forms ask. " + (team ? "The government's page comes with our reply." : "Odelia adds the government's page here as soon as she has read it."); }
    else if (!p.where.online) { go.textContent = zh ? "阅读政府官方页面" : "Read the government's page"; box.querySelector("[data-prep-lead]").textContent = zh ? "每一项都已填好。官方页面说明在哪里申请，按栏目使用这些答案，亲自填写护照号码，并在那里付费。" : "Every line is answered. The government's page says where this visa is applied for: use these answers line for line, write your passport number yourself, and pay there."; }
    typed(box, p, zh);
    var warn = box.querySelector("[data-prep-warn]"); if (p.warn && p.warn.length) { warn.textContent = p.warn.map(function (w) { return w[l]; }).join(" "); warn.hidden = false; }
    var dl = box.querySelector("[data-prep-lines]"); dl.textContent = "";
    p.lines.forEach(function (x) {
      var row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = x.label[l].replace(/\s*[（(](YYYY-MM-DD|年-月-日)[)）]/, "");
      if (x.value) {
        var v = document.createElement("span"); v.textContent = x.value; dd.appendChild(v);
        var b = document.createElement("button"); b.type = "button"; b.className = "vt-copy"; b.textContent = zh ? "复制" : "Copy";
        b.setAttribute("aria-label", (zh ? "复制 " : "Copy ") + x.label[l]);
        b.addEventListener("click", function () {
          var ok = function () { b.textContent = zh ? "已复制" : "Copied"; setTimeout(function () { b.textContent = zh ? "复制" : "Copy"; }, 1400); };
          try { navigator.clipboard.writeText(x.value).then(ok, function () { var r = document.createRange(); r.selectNodeContents(v); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }); } catch (e) {}
        });
        dd.appendChild(b);
      } else { dd.className = "vt-yours"; dd.textContent = x.yours[l]; }
      row.appendChild(dt); row.appendChild(dd); dl.appendChild(row);
    });
    var fill = function (sel, arr) { var el = box.querySelector(sel); el.textContent = ""; arr.forEach(function (a) { var li = document.createElement("li"); li.textContent = a[l]; if (/^https:\/\//.test(a[2] || "")) { var u = document.createElement("a"); u.href = a[2]; u.target = "_blank"; u.rel = "noopener"; u.textContent = new URL(a[2]).host.replace(/^www\./, ""); u.setAttribute("translate", "no"); li.appendChild(document.createTextNode(" ")); li.appendChild(u); } el.appendChild(li); }); };
    fill("[data-prep-attach]", p.attach); fill("[data-prep-steps]", p.steps);
    var k = kept(), save = box.querySelector("[data-prep-save]"), ref = root.querySelector("[data-ref]").textContent;
    save.hidden = !(k && k.text);
    save.onclick = function () { var a = document.createElement("a"), u = URL.createObjectURL(new Blob([kept().text], { type: "text/plain;charset=utf-8" })); a.href = u; a.download = "placetta-visa-" + ref + ".txt"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); };
    box.querySelector("[data-prep-keep]").textContent = k && k.mailed ? (zh ? "也已发到你的邮箱。" : "It's in your inbox too.") : k ? (zh ? "在这台设备上，本页会一直保留它。" : "This page keeps it on this device.") : "";
    box.hidden = false;
    // what the page said would happen by the ready date has happened: only the support links stay under it
    [].forEach.call(root.querySelectorAll(".vt-next .vt-sec"), function (x, i) { if (i < 2) x.hidden = true; });
    try { box.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
    try { (window.dataLayer = window.dataLayer || []).push({ event: "visa_prepared", online: !!p.where.online }); } catch (e) {}
  };
  var ask = function () {
    receipt()
      .then(function (j) { if (j && j.order) { var go = function () { data || tries > 3 ? show(j.order, j) : (tries++, setTimeout(go, 300)); }; go(); } else if (++tries < 10) setTimeout(ask, 2000); else none(); })
      .catch(function () { if (++tries < 10) setTimeout(ask, 2000); else none(); });
  };
  ask();
})();
