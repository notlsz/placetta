/* /visas-thanks: a visa order's own page, from the payment to the government's decision (docs/VISAS.md, "From paid to
   decided"). The visa function reads the order back by the Checkout session id in the address (supabase/functions/visa,
   "receipt") and every press here goes to it: the trip and its corrections (details), sent, approved, refused and undo
   (step), a fee sent back (refund). What it answers is drawn by one function, draw(), so the page always shows what the
   order says and never what a button hoped. Named from the same data the visas page draws (site/data/visas.json).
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
  var tries = 0, data = null, from = "", order = null, app = null, mailOn = true, editing = false;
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
  var track = function (x) { try { (window.dataLayer = window.dataLayer || []).push(x); } catch (e) {} };
  // the order and its application as the function last gave them. A copy stays on this device for a day it can't be reached
  var take = function (o, j) {
    if (o) order = o;
    if (j && typeof j.mail === "boolean") mailOn = j.mail;
    if (j && j.prepared) { app = { p: j.prepared, text: j.text }; keep({ p: j.prepared, text: j.text, t: Date.now() }); }
    else if (!app) app = kept();
  };
  // the visas page shows the way back to an order this device paid for (site/visas.js "mine"): the place, never the traveler
  var remember = function (o) { try {
    var all = JSON.parse(localStorage.getItem("visaOrders") || "[]").filter(function (x) { return x && x.s !== sid && Date.now() - x.t < 200 * 864e5; }), over = /^(approved|refunded)$/.test(o.status);
    if (!over) all.unshift({ s: sid, to: o.to, t: Date.now() });
    localStorage.setItem("visaOrders", JSON.stringify(all.slice(0, 5)));
  } catch (e) {} };
  var copy = function (b, text, zh) { var was = b.textContent, ok = function () { b.textContent = zh ? "已复制" : "Copied"; setTimeout(function () { b.textContent = was; }, 1600); };
    try { navigator.clipboard.writeText(text).then(ok, function () { b.textContent = zh ? "请手动复制" : "Copy it by hand"; }); } catch (e) {} };
  var FAIL = ["That didn't go through. Try again.", "没有发送成功，请再试一次。"];
  var show = function (o, j) {
    from = o.from;
    take(o, j);
    remember(o);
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
      wire(root, zh); along(root, zh, o);
    });
    draw();
    follow(o);
    // counted once an order: this page is opened many times on its way to a decision
    try { if (!localStorage.getItem("visaPaid:" + sid)) { localStorage.setItem("visaPaid:" + sid, "1"); track({ event: "visa_paid", value: o.cents / 100, currency: "USD", transaction_id: o.ref }); } } catch (e) {}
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
      + (facts.some(function (f) { return f.answers; }) ? "" : (zh ? "这些页面没有写明你是否需要签证。如果到" + day(o.due, zh) + "仍无法确认，服务费会自动全额退还。" : " Those pages don't say whether you need a visa. If it isn't confirmed by " + day(o.due, zh) + ", your fee comes back in full by itself."));
    box.dataset.state = st; box.hidden = false;
    box.querySelector("[data-check-bar]").hidden = st !== "reading";
    box.querySelector("[data-check-h]").textContent = st === "read" ? (zh ? to + "政府的规定" : "What " + whose(to) + " government says")
      : st === "reading" ? (zh ? "Odelia 正在查阅" + to + "政府的官方页面" : "Odelia is reading " + whose(to) + " government pages") : (zh ? "这项规定还没有确认" : "This rule isn't confirmed yet");
    box.querySelector("[data-check-p]").textContent = st === "read" ? (zh ? day(o.checked.at.slice(0, 10), zh) + "在其官方页面查阅，针对" + pass + "护照。" : "Read on its own pages for " + (/^[AEIOU]/.test(pass) && !/^(United|European)/.test(pass) ? "an " : "a ") + pass + " passport on " + day(o.checked.at.slice(0, 10), zh) + ".") + more
      : st === "reading" ? (zh ? "只查该国政府自己的网站，针对" + pass + "护照。需要一两分钟，查到后会自动显示在这里。" : "Its own sites only, for your " + pass + " passport. It takes a minute or two, and what she finds shows here by itself.")
      : (zh ? "Odelia 还没能在官方页面上确认针对" + pass + "护照的规定。如果到" + day(o.due, zh) + "仍无法确认，服务费会自动全额退还。" : "Odelia couldn't confirm the rule for your " + pass + " passport on the government's own pages. If it isn't confirmed by " + day(o.due, zh) + ", your fee comes back in full by itself.");
    var ul = box.querySelector("[data-check-list]"); ul.textContent = "";
    facts.forEach(function (f) {
      if (!/^https:\/\//.test(f.url)) return;
      var li = document.createElement("li"), p = document.createElement("p"), s = document.createElement("small"), q = document.createElement("span"), a = document.createElement("a");
      p.textContent = zh ? f.say_zh : f.say_en;
      q.textContent = "\u201c" + f.quote + "\u201d "; q.setAttribute("translate", "no"); q.setAttribute("data-no-hant", "");
      a.href = f.url; a.target = "_blank"; a.rel = "noopener"; a.textContent = new URL(f.url).host.replace(/^www\./, ""); a.setAttribute("translate", "no");
      s.appendChild(q); s.appendChild(a); li.appendChild(p); li.appendChild(s); ul.appendChild(li);
    });
  };
  // while she reads, the page asks again; her rule and the application made with it come in the same answer
  var asked = 0, follow = function (o) {
    if (o.route !== "check" || (o.checked && o.checked.facts) || !o.checking || ++asked > 60) return;
    setTimeout(function () { receipt().then(function (j) { if (!j || !j.order) return follow(o); if (!editing) { take(j.order, j); draw(); } follow(j.order); }).catch(function () { follow(o); }); }, asked < 8 ? 10000 : 20000);
  };
  var post = function (b) { b.session_id = sid; return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(function (r) { return r.json(); }); };
  var receipt = function () { return post({ action: "receipt" }); };
  // one button that types these answers on the government's own page (src/fillPage.ts), in the traveler's own browser: a
  // bookmark, so it is for a computer; a phone is told where to find it. Only where the application is an online form
  var typed = function (box, p, zh) {
    var on = box.querySelector("[data-prep-fill]"), phone = box.querySelector("[data-prep-phone]"); on.hidden = phone.hidden = true; if (!p.where.online || !p.where.url) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) { phone.hidden = false; return; }
    var a = on.querySelector("[data-prep-grab]"), go = function () {
      window.PlacettaFill.visa(p.lines, from, zh ? "zh" : "en").then(function (href) { a.setAttribute("href", href); on.hidden = false;
 }).catch(function () {});
    };
    a.onclick = function (e) { e.preventDefault(); box.querySelector("[data-prep-bar]").textContent = zh ? "请按住它，拖到浏览器顶部的书签栏。没有书签栏？按 Ctrl+Shift+B，Mac 上按 Command+Shift+B。" : "Hold it and drag it up to the bookmarks bar. No bar? Press Ctrl+Shift+B, or Command+Shift+B on a Mac."; };
    a.addEventListener("dragstart", function () { track({ event: "visa_fill_taken" }); }, { once: true });
    if (window.PlacettaFill) return go();
    var s = document.createElement("script"); s.src = "/fill-kit.js"; s.onload = go; document.head.appendChild(s);
  };
  /* ---- the page, drawn from the order ---- */
  var usd = function (c) { return "$" + (c / 100).toLocaleString("en-US", { minimumFractionDigits: c % 100 ? 2 : 0 }); };
  // why a fee went back, in the words of the email that says so (supabase/functions/visa/tell.ts WHY)
  var WHY = {
    unneeded: ["Odelia read that government's own rule, and your passport has no visa to apply for before a short visit. If you're going to work or study, ask its embassy first.", "Odelia 查阅了该国政府的官方规定：持你的护照短期前往，出行前无需申请签证。如果是去工作或学习，请先咨询该国使馆。"],
    unconfirmed: ["Odelia couldn't confirm the rule for your passport on the government's own pages in time. Ask that country's embassy before you book anything.", "Odelia 未能按时从政府官方页面确认针对你护照的规定。预订前请先咨询该国使馆。"],
    unprepared: ["Odelia couldn't prepare the application by the day we promised.", "Odelia 未能在约定日期前备好申请。"],
    duplicate: ["You paid for this trip twice. Your other order carries on as it was.", "你为同一行程付了两次款。另一笔订单照常办理。"],
    purpose: ["Odelia couldn't confirm that this visa covers why you're going.", "Odelia 无法确认此签证是否涵盖你的出行目的。"],
  };
  var gone = function (v) { try { if (v) localStorage.setItem("visaGone:" + sid, "1"); return !!localStorage.getItem("visaGone:" + sid); } catch (e) { return !!v; } };
  var blocked = function (k) { return !!app && (app.p.blocks || []).indexOf(k) >= 0; };
  var stage = function () { return order.refund || order.status === "refunded" ? "refunded" : /^(submitted|approved|refused)$/.test(order.status) ? order.status : app ? "prepared" : order.twin && !notTwin() ? "twin" : "paid"; };
  var notTwin = function (v) { try { if (v) localStorage.setItem("visaMine:" + sid, "1"); return !!localStorage.getItem("visaMine:" + sid); } catch (e) { return !!v; } };
  var draw = function (to) {
    var st = stage(), free = (order.refund || {}).reason === "unneeded";
    each(function (root) {
      var zh = !!+root.getAttribute("data-l"), l = zh ? 1 : 0, q = function (k) { return root.querySelector("[data-" + k + "]"); }, place = nameOf(order.to, l);
      root.dataset.st = st;
      // the application, or the one thing to press, comes first; the order itself is under it once there is something to do
      var held = st === "prepared" && (blocked("purpose") || blocked("passport")), card = root.querySelector(".vt-order"), first = st === "paid";
      if (first) root.insertBefore(card, q("now")); else root.insertBefore(card, q("next"));
      root.querySelector("[data-art]").hidden = !first;
      if (st === "prepared") prepTitle(root, zh, app.p, held);
      q("h1").textContent = st === "prepared" ? (held ? (zh ? "申请前先确认一件事" : "One thing to settle first") : q("prep-h").textContent) : st === "twin" ? (zh ? "这趟行程你之前已付过款" : "You've already paid for this trip") : st === "refunded" ? (free ? (zh ? "你无需申请签证" : "No visa to apply for") : zh ? "服务费已退还" : "Your fee is on its way back") : st === "approved" ? (zh ? "签证已获批" : "Your visa is approved") : st === "refused" ? (zh ? "签证被拒" : "Your visa was refused")
        : st === "submitted" ? (zh ? "已提交，等待政府审批" : "Sent. Now the government decides") : (zh ? "你的签证订单已确认" : "Your visa order is confirmed");
      q("going").hidden = (st === "refunded" && !free) || st === "refused";
      // four steps, the one it's on in ink
      var at = { paid: 0, twin: 0, prepared: app && !app.p.ready ? 0 : 1, submitted: 2, approved: 3, refused: 3 }[st];
      q("way").hidden = st === "refunded";
      [].forEach.call(q("way").children, function (li, i) { li.className = i <= at ? "on" : ""; if (i === at) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
      q("top").hidden = !first;
      if (order.route === "check" && (st !== "refunded" || free)) check(root, zh, order); else q("check").hidden = true;
      now(root, zh, st, place);
      q("trip-form").hidden = !(st === "paid" || editing);
      q("prep").hidden = !app || editing || st === "refunded" || st === "approved";
      if (app && st !== "refunded") prep(root, zh, app.p, st);
      // what these two say will happen has happened once the application is here
      [].forEach.call(root.querySelectorAll("[data-before]"), function (x) { x.hidden = st !== "paid" && st !== "twin"; });
      if (st === "refused" || (st === "refunded" && !free && order.refund.reason !== "duplicate")) q("with").hidden = true;
      q("link").hidden = st === "refunded" || st === "approved";
      if (!mailOn) q("link-p").textContent = zh ? "这个链接就是你的订单，在任何设备上都能打开。请先保存好，不要发给别人。" : "This page's link is your order, on any device. Save it somewhere now, and keep it to yourself.";
      var go = to && q(to === "prep" || to === "now" ? "h1" : to);   // both begin with the page's own heading
       if (go && root.offsetParent) try { go.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); } catch (e) {}
    });
    if (app && st === "prepared" && app.p.where.online && app.p.where.url) portal();
  };
  /* One section says where it stands and holds the one or two things to press. Each press goes to the function, and the page
     is drawn again from its answer. */
  var act = function (root, zh, b, name, to) {
    var err = root.querySelector("[data-now-err]"), all = [].slice.call(root.querySelectorAll("[data-now] button")); err.hidden = true;
    all.forEach(function (x) { x.disabled = true; });
    return post(b).then(function (j) {
      if (!j || !j.ok) throw j;
      if (name) track({ event: name });
      take(j.order, j); draw(to || "now"); remember(order);
    }).catch(function (j) { err.textContent = j && j.error ? (zh ? j.error.message_zh : j.error.message) : FAIL[zh ? 1 : 0]; err.hidden = false; })
      .then(function () { all.forEach(function (x) { x.disabled = false; }); });
  };
  var now = function (root, zh, st, place) {
    var box = root.querySelector("[data-now]"), q = function (k) { return box.querySelector("[data-now-" + k + "]"); }, acts = q("acts"), ul = q("list"), undo = q("undo"), l = zh ? 1 : 0;
    var btn = function (t, f, main) { var b = document.createElement("button"); b.type = "button"; b.className = main ? "vt-go" : "vt-alt"; b.textContent = t; b.onclick = f; acts.appendChild(b); return b; };
    var item = function (t, u) { var li = document.createElement("li"); li.textContent = t; if (/^https:\/\//.test(u || "")) { var a = document.createElement("a"); a.href = u; a.target = "_blank"; a.rel = "noopener"; a.textContent = new URL(u).host.replace(/^www\./, ""); a.setAttribute("translate", "no"); li.appendChild(document.createTextNode(" ")); li.appendChild(a); } ul.appendChild(li); };
    acts.textContent = ul.textContent = ""; ul.hidden = undo.hidden = q("err").hidden = true;
    box.hidden = editing || st === "paid" || (st === "prepared" && !blocked("purpose") && !blocked("passport")); if (box.hidden) return;
    var say = function (h, p) { q("h").textContent = h; q("p").textContent = p; };
    if (st === "refunded") {
      var why = WHY[(order.refund || {}).reason];
      say(zh ? usd(order.cents) + " 全额退还" : "All " + usd(order.cents) + " goes back to you", ((order.refund || {}).state === "asked" ? (zh ? "退款正在处理，会退回你付款时使用的银行卡或钱包。" : "The refund is being made now, to the card or wallet you paid with.") : (zh ? "款项会退回你付款时使用的银行卡或钱包，银行通常需要 5 到 10 个工作日入账。" : "It goes to the card or wallet you paid with. Banks usually take 5 to 10 business days to show it.")) + (why ? (zh ? "" : " ") + why[l] : ""));
    } else if (st === "twin") {
      say(zh ? "这趟行程你之前已付过款" : "You've already paid for this trip", zh ? "订单 " + order.twin + " 是同一行程、同一邮箱。这一笔是给另一位旅客的吗？" : "Order " + order.twin + " is for the same trip, with the same email. Is this one for another traveler?");
      btn(zh ? "是，另一位旅客" : "Yes, another traveler", function () { notTwin(true); draw("trip-form"); }, true);
      btn(zh ? "不是，退还 " + usd(order.cents) : "No, refund " + usd(order.cents), function () { act(root, zh, { action: "refund", reason: "duplicate" }, "visa_refund_duplicate"); });
    } else if (st === "prepared") {
      var w = (app.p.warn || []).filter(function (x) { return blocked("purpose") ? /confirm/.test(x[0]) : /runs out before/.test(x[0]); }).map(function (x) { return x[l]; }).join(zh ? "" : " ");
      say(zh ? "申请前先确认一件事" : "One thing to settle first", w);
      btn(blocked("purpose") ? (zh ? "修改出行目的" : "Change why I'm going") : (zh ? "修改我的答案" : "Change an answer"), function () { edit(root); }, true);
      if (blocked("purpose")) btn(zh ? "退还 " + usd(order.cents) : "Refund my " + usd(order.cents), function () { act(root, zh, { action: "refund", reason: "purpose" }, "visa_refund_purpose"); });
    } else if (st === "submitted") {
      say(zh ? "已于" + day(order.sent, zh) + "提交" : "You sent it on " + day(order.sent, zh), (order.gov_ref ? (zh ? "申请编号：" + order.gov_ref + "。" : "Application number: " + order.gov_ref + ". ") : "") + (zh ? "审批结果由政府直接发给你，不会发给我们。请留意你的邮箱和垃圾邮件，收到后在这里点一下。" : "The government sends its decision to you, not to us. Watch your inbox and its spam folder, then press here."));
      btn(zh ? "已获批" : "It's approved", function () { act(root, zh, { action: "step", step: "approved" }, "visa_approved"); }, true);
      btn(zh ? "被拒了" : "It was refused", function () { act(root, zh, { action: "step", step: "refused" }, "visa_refused"); });
      undo.textContent = zh ? "我还没有提交" : "I haven't sent it yet"; undo.hidden = false; undo.onclick = function () { act(root, zh, { action: "step", step: "undo" }, "", "prep"); };
    } else if (st === "approved") {
      var card = app && app.p.steps.filter(function (x) { return x[2]; })[0];
      say(zh ? "出发前，请核对这几项" : "Check these before you fly", ""); ul.hidden = false;
      item(zh ? "签证上的姓名、护照号码和日期与护照一致" : "The name, passport number and dates on the visa match your passport");
      item(zh ? "手机里存一份签证，再打印一份" : "One copy of the visa on your phone, and one on paper");
      if (card) item(card[l], card[2]);
      if (dates()) btn(zh ? "把行程加入日历" : "Add the trip to my calendar", function () { ics(zh, place, card); }, true);
      undo.textContent = zh ? "点错了，还没有结果" : "I pressed this by mistake"; undo.hidden = false; undo.onclick = function () { act(root, zh, { action: "step", step: "undo" }); };
    } else if (st === "refused") {
      say(zh ? "先看拒签信写的理由" : "Start with the reason in the government's letter", zh ? "你的答案都还在。改好信中指出的问题后可以重新提交，快哉不再收费，政府可能会再次收费。如果信中写明了申诉期限，请在期限前决定。" : "Your answers are all still here. Fix what the letter names and send it again: Placetta doesn't charge you twice, though the government may. If the letter gives a day to appeal by, decide before it.");
      btn(zh ? "修改答案，重新提交" : "Fix my answers and send again", function () { act(root, zh, { action: "step", step: "again" }, "visa_again").then(function () { if (order.status === "ready") edit(root); }); }, true);
      undo.textContent = zh ? "点错了，没有被拒" : "I pressed this by mistake"; undo.hidden = false; undo.onclick = function () { act(root, zh, { action: "step", step: "undo" }); };
    }
    q("p").hidden = !q("p").textContent; q("h").hidden = st === "prepared" || st === "twin";   // those two are the page's own heading
  };
  var line = function (id) { var x = app && app.p.lines.filter(function (y) { return y.id === id; })[0]; return (x && x.value) || ""; };
  var dates = function () { return /^\d{4}-\d{2}-\d{2}$/.test(line("vp_arrive")); };
  // the trip as a calendar file: the days away, and a reminder three days before for the arrival card and the copies
  var ics = function (zh, place, card) {
    var n = function (d, add) { var x = new Date(d + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + add); return x.toISOString().slice(0, 10).replace(/-/g, ""); }, a = line("vp_arrive"), b = line("vp_leave") || a, t = function (x) { return x.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n"); };
    var note = (zh ? "核对签证与护照一致，手机和纸质各备一份。" : "Check the visa against your passport, and carry a copy on your phone and on paper.") + (card ? " " + card[zh ? 1 : 0] + " " + card[2] : "");
    var text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Placetta//Visas//EN", "BEGIN:VEVENT", "UID:" + order.ref + "@placetta.com", "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\.\d+/g, ""), "DTSTART;VALUE=DATE:" + n(a, 0), "DTEND;VALUE=DATE:" + n(b, 1),
      "SUMMARY:" + t(zh ? "前往" + place : "Trip to " + the(place)), "DESCRIPTION:" + t(note), "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P3D", "DESCRIPTION:" + t(note), "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    save(text, "text/calendar", "placetta-trip-" + order.ref + ".ics"); track({ event: "visa_calendar" });
  };
  var save = function (text, type, name) { var a = document.createElement("a"), u = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" })); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); };
  // the answers opened again in the form they were given in, whatever device they were given on
  var FIELD = { surname: "vp_surname", given: "vp_given", born: "vp_dob", pob: "vp_pob", issued: "vp_issued", expires: "vp_expires", phone: "vp_phone", arrive: "vp_arrive", leave: "vp_leave", stay: "vp_stay", entry: "vp_entry", job: "vp_job", home: "vp_home" };
  var WHYGO = { "Tourism": "tourism", "Business": "business", "Visiting family or friends": "family", "Transit": "transit", "Study": "study", "Other": "other" };
  var edit = function (root, first) {
    editing = true;
    each(function (r) {
      var zh = !!+r.getAttribute("data-l"), f = r.querySelector("[data-trip-form]");
      for (var k in FIELD) f.elements[k].value = line(FIELD[k]);
      f.elements.sex.value = line("vp_sex").toLowerCase(); f.elements.purpose.value = WHYGO[line("vp_purpose")] || "other";
      f.querySelector(".vt-more").open = true;
      f.querySelector("[data-form-h]").textContent = zh ? "修改你的答案" : "Change your answers";
      f.querySelector("[data-form-p]").textContent = zh ? "改好后，Odelia 立即重新备好申请。" : "Odelia prepares the application again the moment you save.";
      f.querySelector("[data-form-go]").textContent = zh ? "更新我的申请" : "Update my application"; f.querySelector("[data-form-back]").hidden = false;
    });
    draw("trip-form");
    var el = first && root.querySelector('[data-trip-form] [name="' + first + '"]'); if (el) el.focus({ preventScroll: false });
  };
  /* What each button does, bound once. */
  var wire = function (root, zh) {
    var f = root.querySelector("[data-trip-form]"), done = root.querySelector("[data-trip-done]"), err = root.querySelector("[data-trip-err]"), q = function (k) { return root.querySelector("[data-" + k + "]"); };
    if (!f || f.dataset.on) return;
    f.dataset.on = "1";
    var today = new Date().toISOString().slice(0, 10);
    f.elements.arrive.min = today; f.elements.leave.min = today; f.elements.born.max = today; f.elements.issued.max = today; f.elements.expires.min = today;
    f.elements.arrive.addEventListener("change", function () { f.elements.leave.min = f.elements.arrive.value || today; });
    q("top").addEventListener("click", function (e) { e.preventDefault(); q("trip-form").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); });
    f.querySelector("[data-form-back]").onclick = function () { editing = false; draw("prep"); };
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = {}; ["surname", "given", "sex", "born", "pob", "issued", "expires", "phone", "arrive", "leave", "purpose", "stay", "entry", "job", "home", "note"].forEach(function (k) { d[k] = (f.elements[k].value || "").trim(); });
      var btn = q("form-go"), bad = function (t) { err.textContent = t; err.hidden = false; btn.disabled = false; }; btn.disabled = true; err.hidden = true;
      post({ action: "details", details: d }).then(function (j) {
        btn.disabled = false;
        if (!j || !j.ok) return bad((j && j.error && (zh ? j.error.message_zh : j.error.message)) || FAIL[zh ? 1 : 0]);
        track({ event: editing ? "visa_trip_changed" : "visa_trip_details" }); editing = false;
        take(j.order, j);
        if (app) { track({ event: "visa_prepared", online: !!app.p.where.online }); draw(app.p.ready || !(blocked("purpose") || blocked("passport")) ? "prep" : "now"); }
        else { draw(); each(function (r) { r.querySelector("[data-trip-form]").hidden = true; r.querySelector("[data-trip-done]").hidden = false; }); }
      }).catch(function () { bad(FAIL[zh ? 1 : 0]); });
    });
    q("prep-edit").onclick = function () { edit(root); };
    q("prep-go").addEventListener("click", function () { if (app && app.p.where.online) { gone(true); track({ event: "visa_form_opened" }); } });
    q("prep-save").onclick = function () { save(app.text, "text/plain", "placetta-visa-" + order.ref + ".txt"); };
    q("letter-copy").onclick = function () { copy(q("letter-copy"), app.p.letter, zh); };
    q("link-copy").onclick = function () { copy(q("link-copy"), location.origin + location.pathname + "?session_id=" + sid, zh); };
    q("sent-go").onclick = function () {
      var b = q("sent-go"), bad = q("sent-err"), ref = q("sent-ref").value.trim(); b.disabled = true; bad.hidden = true;
      post({ action: "step", step: "submitted", gov_ref: ref }).then(function (j) { b.disabled = false; if (!j || !j.ok) { bad.textContent = (j && j.error && (zh ? j.error.message_zh : j.error.message)) || FAIL[zh ? 1 : 0]; bad.hidden = false; return; } track({ event: "visa_sent" }); take(j.order, j); draw("now"); })
        .catch(function () { b.disabled = false; bad.textContent = FAIL[zh ? 1 : 0]; bad.hidden = false; });
    };
  };
  // back from the government's form in the other tab: the next thing is saying it was sent
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && order && app && !editing && stage() === "prepared" && gone()) draw("sent"); });
  // is that government's site answering? Asked once a visit; said only when it isn't
  var knocked = false, portal = function () { if (knocked) return; knocked = true; post({ action: "portal" }).then(function (j) { each(function (r) { r.querySelector("[data-prep-down]").hidden = !(j && j.up === false); }); }).catch(function () {}); };
  var prepTitle = function (root, zh, p, held) { root.querySelector("[data-prep-h]").textContent = !p.where.url || blocked("rule") ? (zh ? "你的答案已备好" : "Your answers are ready") : held ? (zh ? "你的申请草稿" : "Your application so far") : (zh ? "你的申请已备好" : "Your application is ready to send"); };
  // the application Odelia prepared from those details (src/visas/prepare.ts): the government's form to open, each line
  // answered in its order with a copy button, the letter where one is needed, what to have at hand, and the steps
  var prep = function (root, zh, p, st) {
    var l = zh ? 1 : 0, box = root.querySelector("[data-prep]"), q = function (k) { return box.querySelector("[data-" + k + "]"); }, live = st === "prepared", held = blocked("purpose") || blocked("passport"), missing = p.of - p.filled, unread = !p.where.url;
    if (!live) q("prep-h").textContent = zh ? "你提交的内容" : "What you sent"; q("prep-h").hidden = live;
    var by = root.querySelector("[data-check]").dataset.state;
    q("prep-lead").textContent = !live ? (zh ? "如果政府来信询问，答案都在这里。" : "Your answers stay here, in case the government writes with a question.")
      : unread ? (zh ? "按签证表格的提问顺序排列。" + (by === "reading" ? "Odelia 查到规定后，会把政府的页面加到这里。" : "") : "In the order visa forms ask." + (by === "reading" ? " Odelia adds the government's page here as soon as she has read it." : ""))
      : blocked("rule") ? (zh ? "按签证表格的提问顺序排列。" : "In the order visa forms ask.")
      : held ? (zh ? "确认上面这件事后即可提交。" : "Settle the one thing above and it's ready to send.")
      : (missing ? (zh ? "Odelia 已填好 " + p.of + " 项中的 " + p.filled + " 项。" : "Odelia answered " + p.filled + " of " + p.of + " lines. ") : (zh ? "每一项都已填好。" : "Every line is answered. "))
        + (p.where.online ? (zh ? "护照号码由你填写，确认声明，并在政府页面付费。" : "You add your passport number, accept the declaration and pay, on the government's own page.") : (zh ? "官方页面说明在哪里申请。护照号码由你填写，并在那里付费。" : "The government's page says where this visa is applied for. You add your passport number and pay there."));
    var warn = (p.warn || []).filter(function (w) { return !held || !/confirm|runs out before/.test(w[0]); }).map(function (w) { return w[l]; }).join(zh ? "" : " "); q("prep-warn").textContent = warn; q("prep-warn").hidden = !warn || !live;
    var go = q("prep-go"); go.hidden = unread || !live || held; if (!unread) go.href = p.where.url; go.textContent = p.where.online ? (zh ? "打开政府官方表格" : "Open the government's form") : (zh ? "阅读政府官方页面" : "Read the government's page");
    if (live && !held) typed(box, p, zh); else q("prep-fill").hidden = q("prep-phone").hidden = true;
    // the lines nobody gave, offered where they are seen: one press opens the form on the first of them
    var dl = q("prep-lines"), blank = p.lines.filter(function (x) { return !x.value && x.id !== "vp_passport"; }), names = blank.map(function (x) { for (var k in FIELD) if (FIELD[k] === x.id) return k; return ""; }).filter(Boolean); dl.textContent = "";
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
      } else if (live && x.id !== "vp_passport" && blank.indexOf(x) >= 0 && names.length) {
        var g = document.createElement("span"), k = ""; for (var y in FIELD) if (FIELD[y] === x.id) k = y;
        g.textContent = zh ? "未填写" : "Not given"; dd.className = "vt-yours"; dd.appendChild(g);
        if (k) { var add = document.createElement("button"); add.type = "button"; add.className = "vt-copy"; add.textContent = zh ? "补充" : "Add"; add.setAttribute("aria-label", (zh ? "补充 " : "Add ") + x.label[l]); add.addEventListener("click", function () { edit(root, k); }); dd.appendChild(add); }
      } else { dd.className = "vt-yours"; dd.textContent = x.yours[l]; }
      row.appendChild(dt); row.appendChild(dd); dl.appendChild(row);
    });
    q("prep-edit").hidden = !live;
    q("letter").hidden = !p.letter || !live || blocked("rule"); q("letter-t").textContent = p.letter || "";
    var fill = function (k, arr) { var el = q(k); el.textContent = ""; arr.forEach(function (a) { var li = document.createElement("li"); li.textContent = a[l]; if (/^https:\/\//.test(a[2] || "")) { var u = document.createElement("a"); u.href = a[2]; u.target = "_blank"; u.rel = "noopener"; u.textContent = new URL(a[2]).host.replace(/^www\./, ""); u.setAttribute("translate", "no"); li.appendChild(document.createTextNode(" ")); li.appendChild(u); } el.appendChild(li); }); };
    fill("prep-attach", p.attach); fill("prep-steps", p.steps); q("prep-todo").hidden = !live || blocked("rule");
    // sent? Under the steps, and first of all once their form has been opened
    var sent = q("sent"); sent.hidden = !live || held || blocked("rule"); q("sent-ref").parentNode.hidden = !p.where.online;
    if (gone() && !sent.hidden) box.insertBefore(sent, box.firstChild); else box.insertBefore(sent, q("prep-todo").nextSibling);
    q("prep-save").hidden = !(app && app.text);
    q("prep-keep").textContent = zh ? "每次打开本页，它都在这里。" : "It's here whenever you open this page.";
  };
  /* No order yet: the webhook is a moment behind, or the money isn't in. Said as it is, with the one thing to do about it. */
  var PAY = {
    clearing: [["Your bank is still sending the payment", "你的银行正在处理付款"], ["This page fills in by itself once it lands. You don't need to pay again.", "到账后本页会自动更新，无需重复付款。"]],
    open: [["You haven't paid yet", "尚未付款"], ["Nothing was charged. Your trip is still in the checkout.", "未收取任何费用，你的行程仍保留在付款页面。"], ["Finish paying", "继续付款"]],
    expired: [["This checkout ran out", "付款页面已过期"], ["Nothing was charged. Start again and it takes one press.", "未收取任何费用。重新开始只需点一下。"], ["Start again", "重新开始"]],
    failed: [["Your bank didn't send the payment", "银行未完成付款"], ["Nothing was charged. Start again and pay another way.", "未收取任何费用。请重新开始，换一种付款方式。"], ["Start again", "重新开始"]],
    paid: [["Your payment is in", "已收到付款"], ["We're matching it to your order. Write to support@placetta.com and we'll finish it with you.", "我们正在核对你的订单。请写信至 support@placetta.com，我们会协助你完成。"]],
  };
  var unpaid = function (j) {
    var w = PAY[j.pay]; if (!w) return false;
    each(function (root) {
      var l = +root.getAttribute("data-l"), go = root.querySelector("[data-pay-go]");
      root.querySelector("[data-h1]").textContent = w[0][l]; root.querySelector("[data-status]").textContent = w[1][l];
      go.hidden = !w[2]; if (w[2]) { go.textContent = w[2][l]; go.href = j.pay === "open" && /^https:\/\/checkout\.stripe\.com\//.test(j.url || "") ? j.url : "/visas" + (/^[A-Z]{2,3}$/.test(j.to || "") ? "#to=" + j.to + (/^[A-Z]{2,3}$/.test(j.from || "") ? "&from=" + j.from : "") : ""); }
    });
    return true;
  };
  var paying = function () { tries = 0; each(function (root) { var h = root.querySelector("[data-h1]"); h.textContent = +root.getAttribute("data-l") ? "你的签证订单已确认" : "Your visa order is confirmed"; root.querySelector("[data-pay-go]").hidden = true; }); };
  var slow = 0, ask = function () {
    receipt()
      .then(function (j) {
        if (j && j.order) { if (slow) paying(); var go = function () { data || tries > 3 ? show(j.order, j) : (tries++, setTimeout(go, 300)); }; go(); }
        // a bank transfer can take days: asked less and less often while the page stays open
        else if (j && j.pay && unpaid(j)) { if (j.pay === "clearing" && ++slow < 40) setTimeout(ask, Math.min(60000, 5000 * slow)); }
        else if (++tries < 10) setTimeout(ask, 2000); else none();
      })
      .catch(function () { if (++tries < 10) setTimeout(ask, 2000); else none(); });
  };
  ask();
})();
