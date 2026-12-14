/* Count on: the motion on the Customers page (site/customers.html), copied from claude.com/customers. Its hero
   (CountOnHero) and its closing band (CountOnCloser) were read off the live page's code on 2026-12-07: the timings,
   the eases and the order of things below are theirs, the code is ours.

   The hero is a stack of panels. Each is a photo with the first half of a sentence on it ("Over 17,000 students count
   on Stanford") and a sky that rises from below to the name's baseline with the second half ("counts on Placetta").
   A panel arrives in three beats: its lines ink in one by one, heavy and blurred, and thin to their weight as they
   rise into place; the whole block rises as the sky comes up past the name and settles back on its baseline (the name
   turns from light to medium while the sky covers it, so it reads as the subject of the second half); and the last
   lines ink in as the sky reaches each of them. The photo eases out of a 1.3x zoom for seven seconds. Moving to the
   next panel wipes the current one upward from its bottom edge in 1.2s, while the next one rises the last 45% of the
   way underneath it and the leaving words lift at half the wipe's speed. A flick during an arrival first plays the
   rest of it in at most 0.4s, so a sentence always ends before it leaves.

   The closing band: "Count on [mark] Placetta" over a photo that drifts 16% as the page scrolls past it. When the
   band's top crosses 75% of the window, the words arrive heavy and tight (weight 800, -0.16em, a hairline stroke,
   1.22 tall) and open up to their weight in 0.75s, the mark turns in from -30 degrees, and the line under them and
   the buttons rise 14px into place. Scrolled back out of view below, it resets, so it plays again.

   Reduced motion: every panel and the band are drawn in their final state, by the stylesheet alone, and nothing
   moves. Touch screens and Safari: no SVG ink filter (it costs too much there); the lines fade in instead, which is
   Anthropic's "plain ink".

   Every number that becomes an opacity, a scale, a weight, a radius or a position goes through num/clamp here, where
   it is computed (docs/LESSONS.md, the first lesson); npm run test:lessons renders both at and past their ends. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ------------------------------------------------------------------ math, clamped where it is computed */
  function num(x, d) { return typeof x === "number" && isFinite(x) ? x : (d === undefined ? 0 : d); }
  function clamp(x, a, b) { x = num(x, a); return x < a ? a : x > b ? b : x; }
  function clamp01(x) { return clamp(x, 0, 1); }
  function smooth(x, a, b) { var t = b === a ? (x >= b ? 1 : 0) : clamp01((num(x) - a) / (b - a)); return t * t * (3 - 2 * t); }
  function logistic(x) { return 1 / (1 + Math.exp(-1.702 * num(x))); }
  /** cubic-bezier(x1, y1, x2, y2) as a function of progress, solved on x by bisection (as theirs is) */
  function bez(x1, y1, x2, y2) {
    var X = function (t) { return ((1 - 3 * x2 + 3 * x1) * t + 3 * x2 - 6 * x1) * t * t + 3 * x1 * t; };
    var Y = function (t) { return ((1 - 3 * y2 + 3 * y1) * t + 3 * y2 - 6 * y1) * t * t + 3 * y1 * t; };
    return function (p) {
      p = num(p);
      if (p <= 0) return 0;
      if (p >= 1) return 1;
      var lo = 0, hi = 1, t = p;
      for (var i = 0; i < 40 && hi - lo > 1e-7; i++) { if (X(t) < p) lo = t; else hi = t; t = (lo + hi) / 2; }
      return Y(t);
    };
  }
  function outPow(n) { return function (t) { return 1 - Math.pow(1 - clamp01(t), n + 1); }; }
  var LIN = function (t) { return clamp01(t); };
  var E = {
    move: bez(.9, 0, 0, 1),        // a panel's wipe
    own: bez(.9006, 0, 0, 1),      // a line rising as it inks in
    stack: bez(.9025, 0, 0, 1),    // the block rising
    seam: bez(.9043, 0, 0, 1),     // the sky rising past the name
    settle: bez(.6, 0, .2, 1),     // the sky settling back on the name's baseline
    fade: bez(.25, .6, .3, 1),     // plain ink's fade
    ink: bez(.908, 0, 0, 1),       // how a line's ink closes
    glide: bez(.16, 1, .3, 1),     // a wipe redirected halfway
    zoom: bez(1 / 3, 2 / 3, 2 / 3, 1),
    out1: outPow(1),
    out3: outPow(3)
  };

  /* The ink: how far a line's ink has spread at x seconds into its curve (theirs: aeInk, 14/15s lead, 2s span) */
  var INK_LEAD = 14 / 15, INK_SPAN = 2;
  function inkAt(x) { return 1 - E.ink((num(x) + INK_LEAD) / INK_SPAN); }
  var GOO0 = inkAt(0), INK_END = INK_SPAN - INK_LEAD;
  /** 0 to 1 as the ink closes, over a line's ink time */
  var INK = function (t) { return (inkAt(clamp01(t) * INK_END) - GOO0) / -GOO0; };
  var TRACK0 = -.27 * GOO0 * .25;    // a line starts this much tighter, in em
  /* A line rises from below as it inks in: the nth line from (1 - c) * 1.733em, finishing the curve from where it is */
  function riseOf(n) { var s = Math.min(.6, ((1 + n) / 6 - .002 - (-.533 + n / 15)) / 2), c = E.own(s); return { s: s, c: c, y0: (1 - c) * 1.733 }; }
  function riseEase(R) { return function (e) { return (E.own(R.s + clamp01(e) * (1 - R.s)) - R.c) / (1 - R.c); }; }

  /* the Chinese faces' sheet, when the page is in Chinese: added if site/hant.js hasn't yet (it checks the same way), and
     resolved once it has loaded (or failed), so a font load() after it finds the faces */
  function zhSheet() {
    if (!/^zh/i.test(document.documentElement.lang || "")) return Promise.resolve();
    var l = document.querySelector('link[href^="/fonts/fonts-zh.css"]');
    if (!l) { l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/fonts/fonts-zh.css"; (document.head || document.documentElement).appendChild(l); }
    if (l.sheet) return Promise.resolve();
    return new Promise(function (r) { l.addEventListener("load", r, { once: true }); l.addEventListener("error", r, { once: true }); setTimeout(r, 3000); });
  }

  /* the downloadable slices' sheet (/fonts/fonts-zh-web.css), which site/hant.js adds when the device's own faces find
     no font: resolved once it has loaded, or after 2s when it never comes (hant.js is deferred and asks the device first) */
  function zhWeb() {
    return new Promise(function (r) {
      var n = 0;
      (function look() {
        var l = document.querySelector('link[href^="/fonts/fonts-zh-web.css"]');
        if (l) { if (l.sheet) return r(); l.addEventListener("load", r, { once: true }); l.addEventListener("error", r, { once: true }); return; }
        if (++n > 40) return r();
        setTimeout(look, 50);
      })();
    });
  }

  /* ------------------------------------------------------------------ a timeline: values per element, at any time */
  var TF = { y: 1, scale: 1, scaleY: 1, rotate: 1 };
  var cache = new WeakMap();
  function put(el, p, v) {
    var m = cache.get(el); if (!m) cache.set(el, m = {});
    if (m[p] === v) return;
    m[p] = v;
    if (p === "opacity") el.style.opacity = v;
    else if (p === "fontWeight") el.style.fontWeight = v;
    else if (p === "transform") el.style.transform = v;
    else el.style.setProperty(p, v);
  }
  function forget(el) { cache.delete(el); }
  function TL() { this.t = new Map(); this.end = 0; }
  TL.prototype.to = function (els, from, to, at, dur, ease) {
    els = Array.isArray(els) ? els : [els];
    at = num(at); dur = Math.max(0, num(dur)); ease = ease || LIN;
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (!el) continue;
      var m = this.t.get(el); if (!m) this.t.set(el, m = {});
      for (var p in to) {
        var b = num(to[p]), a = p in from ? num(from[p], b) : b;
        (m[p] || (m[p] = [])).push({ a: a, b: b, at: at, d: dur, e: ease });
        m[p].sort(function (x, y) { return x.at - y.at; });
      }
    }
    this.end = Math.max(this.end, at + dur);
    return this;
  };
  TL.prototype.v = function (el, p, t) {
    var m = this.t.get(el), s = m && m[p];
    if (!s || !s.length) return undefined;
    t = num(t, t === Infinity ? 1e9 : -1e9);
    var k = -1;
    for (var i = 0; i < s.length; i++) if (s[i].at <= t) k = i;
    if (k < 0) return s[0].a;
    var x = s[k], f = x.d > 0 ? clamp01((t - x.at) / x.d) : (t > x.at ? 1 : 0);
    return x.a + (x.b - x.a) * num(x.e(f), f);
  };
  TL.prototype.render = function (t) {
    var self = this;
    this.t.forEach(function (m, el) {
      var tf = null;
      for (var p in m) {
        var v = self.v(el, p, t);
        if (TF[p]) { tf = tf || { y: 0, scale: 1, scaleY: 1, rotate: 0 }; tf[p] = v; }
        else if (p === "opacity") put(el, p, String(+clamp01(v).toFixed(4)));
        else if (p === "fontWeight") put(el, p, clamp(v, 1, 1000).toFixed(1));
        else put(el, p, String(+num(v).toFixed(4)));
      }
      if (tf) {
        var sc = clamp(tf.scale, .01, 10), sy = clamp(tf.scaleY, .01, 10);
        put(el, "transform", "translateY(" + num(tf.y).toFixed(2) + "px) rotate(" + num(tf.rotate).toFixed(2) + "deg) scale(" + sc.toFixed(4) + "," + (sc * sy).toFixed(4) + ")");
      }
    });
  };
  TL.prototype.targets = function () { return Array.from(this.t.keys()); };

  /* ------------------------------------------------------------------ the ink filter (filter mode only)
     "word" (the hero's lines): blur a little and re-sharpen, swell the strokes, blur and re-sharpen again, then mix
     with the text itself; "soft" (the closing band): blur and re-sharpen. As the spread (--goo) closes to 0 the mix
     goes back to the text. Read off theirs (createInk); the 33-step tables are ours (theirs have 97). */
  var uid = 0;
  function table(f) { var a = []; for (var i = 0; i <= 32; i++) a.push(clamp01(f(i / 32)).toFixed(4)); return a.join(" "); }
  function Ink(kind) {
    var svg = null, map = new Map(), dead = false;
    function node(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; }
    function make() {
      if (!svg) {
        svg = document.createElementNS(NS, "svg");
        svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
        svg.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;overflow:hidden";
        document.body.appendChild(svg);
      }
      var f = node("filter", { id: "coi" + (++uid), x: "-40%", y: "-60%", width: "180%", height: "220%", "color-interpolation-filters": "sRGB" }, svg);
      var r = { f: f, on: false, v: {} };
      r.b1 = node("feGaussianBlur", { "in": "SourceGraphic", stdDeviation: "0", result: "b" }, f);
      r.c1 = node("feFuncA", { type: "table", tableValues: "0 1" }, node("feComponentTransfer", { "in": "b", result: "c" }, f));
      if (kind === "word") {
        r.dl = node("feMorphology", { "in": "c", operator: "dilate", radius: "0", result: "d" }, f);
        r.b2 = node("feGaussianBlur", { "in": "d", stdDeviation: "0", result: "e" }, f);
        r.c2 = node("feFuncA", { type: "table", tableValues: "0 1" }, node("feComponentTransfer", { "in": "e", result: "g" }, f));
      }
      r.mix = node("feComposite", { "in": kind === "word" ? "g" : "c", in2: "SourceGraphic", operator: "arithmetic", k1: "0", k2: "1", k3: "0", k4: "0" }, f);
      return r;
    }
    function set(r, key, n, attr, val) { if (r.v[key] !== val) { r.v[key] = val; n.setAttribute(attr, val); } }
    function off(el, r) { if (r && r.on) { el.style.filter = ""; r.on = false; } }
    return {
      /** draw each line's ink as its --goo stands now; fs: its font size in px */
      frame: function (lines, dpr) {
        if (dead) return;
        var R = clamp(num(dpr, 1), 1, 2);
        for (var i = 0; i < lines.length; i++) {
          var el = lines[i].el, fs = clamp(lines[i].fs, 1, 400), r = map.get(el);
          var goo = clamp(parseFloat(el.style.getPropertyValue("--goo")) || 0, 0, 1);
          if (goo < (kind === "word" ? .001 : .004) || el.style.opacity === "0") { off(el, r); continue; }
          if (!r) map.set(el, r = make());
          var k;
          if (kind === "word") {
            var n = .1 * goo * fs, s = .16 * goo * fs * R, u = Math.floor(s), d = s - u, m = Math.max(1, .4 * s);
            var y = Math.min(.5, .5 / (1.2 * n * R + .5)), lo = Math.max(0, .4 - y), hi = .4 + y;
            var w = logistic(-(d + .6) / m), v = logistic(-(d - .6) / m);
            k = clamp01((s + n * R - .1) / .4);
            if (k <= 0) { off(el, r); continue; }
            set(r, "s1", r.b1, "stdDeviation", n.toFixed(3));
            set(r, "t1", r.c1, "tableValues", table(function (e) { return smooth(e, lo, hi); }));
            set(r, "rd", r.dl, "radius", (u / R).toFixed(3));
            set(r, "s2", r.b2, "stdDeviation", (m / R).toFixed(3));
            set(r, "t2", r.c2, "tableValues", table(function (e) { return smooth(e, w, v); }));
          } else {
            var o = goo * fs, q = .5 / (1.2 * o * R + .5), l = .5 - q;
            k = clamp01((goo - .004) / .01);
            set(r, "s1", r.b1, "stdDeviation", o.toFixed(3));
            set(r, "t1", r.c1, "tableValues", table(function (e) { return smooth(e, l, l + 2 * q); }));
          }
          set(r, "k2", r.mix, "k2", k.toFixed(4));
          set(r, "k3", r.mix, "k3", (1 - k).toFixed(4));
          if (!r.on) { el.style.filter = "url(#" + r.f.id + ")"; r.on = true; }
        }
      },
      destroy: function () { dead = true; map.forEach(function (r, el) { off(el, r); r.f.remove(); }); map.clear(); if (svg) svg.remove(); svg = null; }
    };
  }

  /* ------------------------------------------------------------------ the hero */
  var AR = { stagger: 1 / 6 / 1.4, ink: .7642857, rise: .4, stack: 1.4285714, stackStagger: .0478571, sheet: 1.4285714, sheetAt: .1, settle: 1.08 };
  var MOVE = 1.2142857, INK_START = 1 / 1.7, COOL = .25, HOLD = .4, FFWD = .4;   // a panel arrives 59% into its wipe
  var ZOOM = { from: 1.3, mid: 1.03, t1: 9 / 1.5, t2: 11 / 1.5 };    // 1.3 to 1.03 in 6s, then to 1 by 7.3s
  function zoomAt(x) {
    x = num(x, 1e9);
    if (x <= 0) return ZOOM.from;
    if (x < ZOOM.t1) return ZOOM.from + (ZOOM.mid - ZOOM.from) * (x / ZOOM.t1);
    if (x < ZOOM.t2) return ZOOM.mid + (1 - ZOOM.mid) * E.zoom((x - ZOOM.t1) / (ZOOM.t2 - ZOOM.t1));
    return 1;
  }
  var ctx2d = null;
  function textBox(el, weight, fs) {
    var cs = getComputedStyle(el), text = (el.textContent || "").trim();
    if (!ctx2d) ctx2d = document.createElement("canvas").getContext("2d");
    if (!ctx2d || !text) return { asc: .72 * fs, desc: .2 * fs };
    ctx2d.font = weight + " " + fs + "px " + cs.fontFamily;
    var m = ctx2d.measureText(text);
    return { asc: num(m.actualBoundingBoxAscent, .72 * fs), desc: Math.max(0, num(m.actualBoundingBoxDescent, .2 * fs)) };
  }

  /**
   * band: the hero (.band), holding .panel elements, each with .ph (photo), .la (the lockup on the photo), .sk (the
   * sky, its picture in .fill) and .lb (the lockup on the sky). Rows are .row (.r-lead, .r-name, .r-tail), each with
   * a .ln line holding a .bl baseline mark; a row that belongs to the other lockup is .off.
   * opt: { reduced, plain, start: panel index, settled: draw the start panel finished, onPanel(i, "start"|"end") }
   * Returns { go(i), flick(dir) -> "move" | "none" | "release", busy(), relayout(), destroy(), debug }.
   */
  function hero(band, opt) {
    opt = opt || {};
    var live = !opt.reduced, ink = live && !opt.plain ? Ink("word") : null, plain = !ink;
    var P = [].slice.call(band.querySelectorAll(".panel")).map(function (el) {
      return { el: el, A: el.querySelector(".la"), B: el.querySelector(".lb"), sk: el.querySelector(".sk"), fill: el.querySelector(".sk .fill"),
        pics: [].slice.call(el.querySelectorAll(".pic")), g: null, arr: null, clock: null, warp: null, z0: null, lift: 0, done: true };
    });
    if (!P.length) return null;
    var last = P.length - 1, H = 0, dead = false;
    var k = clamp(Math.round(num(opt.start)), 0, last), mv = null, pending = null, queued = null, cool = 0;
    var ptr = { sd: 0, mx: 0, my: 0, to: { sd: 0, mx: 0, my: 0 } };
    var wipe = document.createElement("div");
    wipe.className = "wipe"; wipe.setAttribute("aria-hidden", "true");
    band.appendChild(wipe);
    var now = function () { return performance.now() / 1000; };
    function notify(i, phase) { try { if (opt.onPanel) opt.onPanel(i, phase); } catch (e) { /* the page's own business */ } }

    /* where everything sits at rest: the name's baseline (the seam), how far above it the sky may cross, the gap
       below it the pointer may push the seam into, and how much lower the block starts */
    function measure() {
      H = band.clientHeight;
      band.setAttribute("data-measure", "");
      var top = band.getBoundingClientRect().top;
      P.forEach(function (p) {
        var rowsA = [].slice.call(p.A.children).filter(function (r) { return r.classList.contains("row"); });
        var rowsB = [].slice.call(p.B.children).filter(function (r) { return r.classList.contains("row"); });
        var ni = rowsA.findIndex(function (r) { return r.classList.contains("r-name"); });
        if (ni < 0 || rowsB.length !== rowsA.length) { p.g = null; return; }
        var fs = parseFloat(getComputedStyle(rowsA[0]).fontSize) || 40;
        var rows = rowsA.map(function (a, j) {
          var la = a.querySelector(".ln"), lb = rowsB[j].querySelector(".ln"), bl = a.querySelector(".bl"), lg = a.querySelector(".lg");
          var rr = a.getBoundingClientRect(), base = bl ? bl.getBoundingClientRect().top - top : rr.bottom - top;
          var tb = lg ? { asc: base - (lg.getBoundingClientRect().top - top), desc: 0 } : textBox(la, 500, fs);
          return { a: a, b: rowsB[j], la: la, lb: lb, base: base, asc: tb.asc, desc: tb.desc, bottom: rr.bottom - top };
        });
        var name = rows[ni], lead = rows[ni - 1], next = rows[ni + 1];
        var seam = Math.round(name.base);
        var c = name.base - name.asc, d = lead ? lead.base + lead.desc : c - .3 * fs;
        var cross = Math.max(0, seam - Math.round(Math.min((d + c) / 2, c - .1 * fs)));
        var lean = next ? Math.max(0, next.base - next.asc - seam - 2) : 0;
        var X = Math.max(0, (rows[rows.length - 1].bottom - name.bottom) / 2);
        p.g = { fs: fs, rows: rows, ni: ni, seam: seam, cross: cross, lean: lean, X: X, park: Math.max(0, H - seam) };
        p.el.style.setProperty("--seam", seam + "px");
        p.el.style.setProperty("--cross", cross + "px");
      });
      band.removeAttribute("data-measure");
    }

    /* a panel's arrival, as a timeline of its own, plus where its sky is at any time */
    function build(p) {
      var g = p.g; if (!g) return null;
      var tl = new TL(), fs = g.fs, rows = g.rows, ni = g.ni, u = ni + 1, st = AR.stagger;
      function inkIn(els, at) {
        tl.to(els, { opacity: 0 }, { opacity: 1 }, at, plain ? .35 : 0, E.fade);
        tl.to(els, { "--ls": -.02 + TRACK0, "--goo": GOO0 }, { "--ls": -.02, "--goo": 0 }, at, AR.ink, INK);
      }
      for (var i = 0; i < u; i++) {
        var els = [rows[i].la, rows[i].lb], R = riseOf(i);
        inkIn(els, i * st);
        tl.to(els, { y: R.y0 * fs }, { y: 0 }, i * st, AR.ink, riseEase(R));
      }
      var h = (u - 1) * st + AR.rise;
      rows.forEach(function (r, j) { tl.to([r.a, r.b], { y: g.X }, { y: 0 }, h + j * AR.stackStagger, AR.stack, E.stack); });
      var ts = h + AR.sheetAt, park = g.park, cross = g.cross;
      function path(t) {
        var x = t - ts;
        if (x <= 0) return park;
        if (x < AR.sheet) return (park + cross) * (1 - E.seam(x / AR.sheet)) - cross;
        if (cross <= 0 || x >= AR.sheet + AR.settle) return 0;
        return -cross * (1 - E.settle((x - AR.sheet) / AR.settle));
      }
      function disp(r, t) { return r ? num(tl.v(r.a, "y", t)) + num(tl.v(r.la, "y", t)) : 0; }
      var ref = cross > 0 && u > 1 ? rows[u - 2] : rows[u - 1];
      function lift(t) { return clamp(Math.max(path(t), Math.min(park, disp(ref, t) - cross)), -H, H); }
      function first(test, a, b) { for (var t = a; t < b; t += 1 / 120) if (test(t)) return t; return b; }
      var nm = rows[ni];
      var tName = cross > 0 ? first(function (t) { return g.seam + lift(t) <= nm.base - nm.asc + disp(nm, t) - 1; }, ts, ts + AR.sheet + AR.settle) : 0;
      tl.to(p.A, { "--nw": 0 }, { "--nw": 1 }, tName, 0);
      var prev = (u - 1) * st, endT = ts + AR.sheet + AR.settle + 1;
      for (var j = u; j < rows.length; j++) {
        var r = rows[j];
        var at = first(function (t) { return g.seam + lift(t) <= r.base - r.asc + disp(r, t) - 1; }, prev + st, endT);
        inkIn([r.lb], at);
        prev = at;
      }
      return { tl: tl, lift: lift, dur: Math.max(tl.end, ts + AR.sheet + (cross > 0 ? AR.settle : 0)) };
    }
    function inkLines(p) { return p.g ? p.g.rows.reduce(function (a, r) { a.push({ el: r.la, fs: p.g.fs }, { el: r.lb, fs: p.g.fs }); return a; }, []) : []; }
    var INKS = [];
    function rebuild() {
      measure();
      P.forEach(function (p) { p.arr = live ? build(p) : null; });
      INKS = P.reduce(function (a, p) { return a.concat(inkLines(p)); }, []);
    }

    /* the arrival clock: seconds since a panel's arrival began, sped up to finish within FFWD when warped */
    function clockOf(p, t) {
      if (p.clock === null) return Infinity;
      var w = p.warp;
      if (!w) return t - p.clock;
      var x = t - w.t0;
      if (x >= w.dur) return w.s0 + w.rest;
      var o = Math.max(0, x / w.dur), n = w.dur / w.rest;
      return w.s0 + w.rest * ((o * o * o - 2 * o * o + o) * n + 3 * o * o - 2 * o * o * o);
    }
    function arriving(p, t) { return !!(p.arr && p.clock !== null && clockOf(p, t) < p.arr.dur); }
    function finish(p) { p.clock = null; p.warp = null; if (p.arr) p.arr.tl.render(Infinity); p.lift = 0; p.z0 = null; zoomPics(p, Infinity); }
    function begin(p, at) { p.clock = at; p.warp = null; if (p.arr) { p.arr.tl.render(0); p.lift = p.arr.lift(0); } }
    function zoomPics(p, x) { var s = live ? zoomAt(x) : 1; p.pics.forEach(function (el) { put(el, "transform", s === 1 ? "none" : "scale(" + s.toFixed(4) + ")"); }); }
    function ffwd(p, t) {
      if (!arriving(p, t)) return 0;
      var s0 = clockOf(p, t), rest = p.arr.dur - s0, dur = Math.min(FFWD, rest);
      p.warp = { t0: t, s0: s0, rest: rest, dur: dur };
      return dur;
    }

    /* the stack's position: a float, panel i at i */
    function pos(t) {
      if (!mv) return k;
      var x = clamp01((t - mv.t0) / mv.dur);
      if (x >= 1) { mv = null; notify(k, "end"); return k; }
      return mv.from + (mv.to - mv.from) * mv.ease(x);
    }
    function go(i, quiet) {
      i = clamp(Math.round(num(i)), 0, last);
      var t = now(), cur = pos(t);
      if (i === k && !mv) return false;
      pending = null; queued = null;
      var p = P[i];
      if (!live) { k = i; mv = null; P.forEach(finish); place(i); notify(i, "start"); notify(i, "end"); return true; }
      var redirect = !!mv;
      mv = { from: cur, to: i, t0: t, dur: redirect ? MOVE * Math.max(.5, Math.abs(i - cur)) : MOVE * Math.max(1, Math.abs(i - cur) * .75), ease: redirect ? E.glide : E.move };
      /* a panel we go on to arrives as the wipe ends (theirs: 41% of the move before its end); one we go back to is
         shown finished */
      if (i > cur) { begin(p, t + INK_START * mv.dur); p.z0 = t; zoomPics(p, 0); }
      else finish(p);
      k = i;
      if (!quiet) notify(i, "start");
      kick();
      return true;
    }
    /** one flick of the wheel, a key or a swipe: dir 1 or -1. During a wipe, a flick the same way waits for it to end
        and for the sentence it brings (theirs too); a flick the other way turns back at once. */
    function flick(dir) {
      var t = now(), d = dir > 0 ? 1 : -1, to = k + d;
      if (!live) { if (to < 0 || to > last) return "release"; go(to); return "move"; }
      if (pending) return "move";
      if (t < cool) return "none";
      cool = t + COOL;
      if (mv) {
        if (d === Math.sign(mv.to - mv.from)) { if (to >= 0) queued = Math.min(to, last + 1); return "move"; }
        if (to < 0) return "none";
        go(to);
        return "move";
      }
      if (to < 0) return "none";
      var p = P[k];
      if (to > last) {
        if (arriving(p, t)) { ffwd(p, t); kick(); return "move"; }
        return "release";
      }
      if (arriving(p, t)) { var f = ffwd(p, t); pending = { to: to, at: t + f + HOLD }; kick(); return "move"; }
      go(to);
      return "move";
    }
    /** would a flick this way stay in the hero (true) or let the page scroll (false)? */
    function can(dir) {
      if (dir < 0) return k > 0 || !!mv;
      return k < last || !!mv || !!pending || queued !== null || (live && arriving(P[k], now()));
    }
    /** until when the wheel belongs to the hero: the wipe, or a fast-forward and its hold */
    function busy() {
      var t = now(), b = 0;
      if (mv) b = mv.t0 + mv.dur;
      if (pending) b = Math.max(b, pending.at + MOVE);
      if (queued !== null && mv) b = Math.max(b, mv.t0 + mv.dur + FFWD + HOLD + (queued <= last ? MOVE : 0));
      var p = P[k];
      if (p.warp) b = Math.max(b, p.warp.t0 + p.warp.dur);
      return Math.max(0, b - t) * 1000;
    }

    /* every frame: the panels, the skies, the clip of the words on the sky, the wipe's edge */
    function place(e) {
      P.forEach(function (p, r) {
        if (!p.g) return;
        var a = e - r;
        var y = a <= -1 ? H : a < 0 ? -.45 * a * H : 0, cut = a <= 0 ? 0 : Math.min(1, a) * H;
        var key = y.toFixed(2) + "|" + cut.toFixed(1);
        if (key !== p.pk) {
          p.pk = key;
          p.el.style.transform = "translate3d(0," + y.toFixed(2) + "px,0)";
          p.el.style.clipPath = cut > 0 ? "inset(0 0 " + cut.toFixed(1) + "px 0)" : "";
          p.el.style.zIndex = String(10 + last - r);
          p.el.style.visibility = a <= -1 || a >= 1 ? "hidden" : "";
        }
        var leave = a > 0 && a < 1 ? .5 * a * H : 0;
        if (leave !== p.lv) { p.lv = leave; var tr = leave ? "0 " + (-leave).toFixed(2) + "px" : ""; p.A.style.translate = tr; p.B.style.translate = tr; }
        var lift = num(p.lift);
        if (r > e) lift = Math.max(lift, Math.min(0, lift) + p.g.park * clamp01(r - e));
        var sd = r === k && !mv ? clamp(ptr.sd, 0, p.g.lean) : 0;
        if (lift !== p.sl || sd !== p.ss) {
          p.sl = lift; p.ss = sd;
          p.sk.style.transform = lift ? "translateY(" + lift.toFixed(2) + "px)" : "";
          if (p.fill) p.fill.style.transform = lift ? "translateY(" + (-lift).toFixed(2) + "px)" : "";
          p.sk.style.setProperty("--sd", sd.toFixed(2) + "px");
        }
        var Y = (p.g.seam + sd + lift + leave).toFixed(1);
        var clip = "polygon(0 " + Y + "px,100% " + Y + "px,100% 100%,0 100%)";
        if (clip !== p.cl) { p.cl = clip; p.B.style.clipPath = clip; }
      });
      var f = e - Math.floor(e);
      wipe.style.opacity = f > 5e-4 && f < .9995 ? "1" : "0";
      wipe.style.transform = "translateY(" + ((1 - f) * H - 1).toFixed(2) + "px)";
    }

    var raf = 0, lastT = 0;
    function kick() { if (!raf && !dead) raf = requestAnimationFrame(frame); }
    function frame(ms) {
      raf = 0;
      if (dead) return;
      var t = ms / 1000, dt = lastT ? Math.min(.25, t - lastT) : 0;
      lastT = t;
      var ease = function (tau) { return 1 - Math.exp(-dt / tau); };
      ptr.sd += (ptr.to.sd - ptr.sd) * ease(.25);
      ptr.mx += (ptr.to.mx - ptr.mx) * ease(.33);
      ptr.my += (ptr.to.my - ptr.my) * ease(.33);
      band.style.setProperty("--mx", ptr.mx.toFixed(3));
      band.style.setProperty("--my", ptr.my.toFixed(3));
      t = now();
      if (pending && t >= pending.at) { var to = pending.to; pending = null; P[k].warp = null; go(to); }
      var e = pos(t);
      if (!mv && queued !== null && !pending) {
        var q = queued; queued = null;
        var f = ffwd(P[k], t);
        if (q <= last && q !== k) pending = { to: q, at: t + f + HOLD };
      }
      var running = !!mv || !!pending || queued !== null;
      P.forEach(function (p) {
        if (p.arr && p.clock !== null) {
          var c = clockOf(p, t);
          if (c >= p.arr.dur) { p.clock = null; p.warp = null; p.arr.tl.render(Infinity); p.lift = 0; }
          else { p.arr.tl.render(Math.max(0, c)); p.lift = p.arr.lift(Math.max(0, c)); running = true; }
        }
        if (p.z0 !== null) { var z = t - p.z0; zoomPics(p, z); if (z < ZOOM.t2) running = true; else p.z0 = null; }
      });
      place(e);
      if (ink) ink.frame(INKS, window.devicePixelRatio || 1);
      if (Math.abs(ptr.sd - ptr.to.sd) > .01 || Math.abs(ptr.mx - ptr.to.mx) > .001 || Math.abs(ptr.my - ptr.to.my) > .001) running = true;
      if (running) kick(); else lastT = 0;
    }

    /* the photos lean away from the pointer, and the seam follows it down into the gap under the name */
    function onMove(ev) {
      var r = band.getBoundingClientRect();
      var ax = clamp((ev.clientX - r.left) / Math.max(1, r.width) - .5, -.5, .5), ay = clamp((ev.clientY - r.top) / Math.max(1, r.height) - .5, -.5, .5);
      ptr.to = { sd: 28 * ay, mx: -ax, my: -ay };
      kick();
    }
    function onLeave() { ptr.to = { sd: 0, mx: 0, my: 0 }; kick(); }
    var fine = live && window.matchMedia && matchMedia("(pointer: fine)").matches;
    if (fine) { band.addEventListener("pointermove", onMove); band.addEventListener("pointerleave", onLeave); }

    var ro = null, roT = 0, W0 = band.clientWidth + "x" + band.clientHeight;
    function relayout() {
      if (dead) return;
      var t = now();
      rebuild();
      P.forEach(function (p) {
        p.pk = p.lv = p.sl = p.ss = p.cl = undefined;
        if (!p.arr) return;
        if (p.clock !== null) { var c = clockOf(p, t); p.arr.tl.render(Math.max(0, c)); p.lift = p.arr.lift(Math.max(0, c)); }
        else { p.arr.tl.render(Infinity); p.lift = 0; }
      });
      place(pos(t));
      kick();
    }
    function start() {
      if (dead) return;
      rebuild();
      var t = now();
      P.forEach(function (p, i) {
        if (!live || opt.settled || i !== k) finish(p);
        else { begin(p, t); p.z0 = t; zoomPics(p, 0); }
      });
      place(k);
      band.setAttribute("data-ready", "1");
      band.setAttribute("data-mode", live ? "live" : "static");
      if (plain && live) band.setAttribute("data-ink", "plain");
      notify(k, "end");
      kick();
      if (window.ResizeObserver) {
        ro = new ResizeObserver(function () {
          var w = band.clientWidth + "x" + band.clientHeight;
          if (w === W0) return;
          W0 = w; cancelAnimationFrame(roT); roT = requestAnimationFrame(relayout);
        });
        ro.observe(band);
      }
      // a face that arrives after this moves the name's baseline and nothing changes size, so the seam stayed where
      // the stand-in had put it: 348 under a baseline at 350.2, on a phone with no Chinese font whose slices came 30
      // to 200 ms after the small sheet (Dec 11). Every face that finishes loading measures again
      if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", late);
    }
    function late() { if (dead) return; cancelAnimationFrame(roT); roT = requestAnimationFrame(relayout); }
    /* first paint waits for the serif (the baseline and the sizes depend on it) and the first photo, 4s at most */
    var ready = [];
    if (document.fonts) {
      var nm = band.querySelector(".r-name .ln");
      // the Chinese faces are in their own sheet (/fonts/fonts-zh.css, added by site/hant.js when the page turns
      // Chinese): until it has loaded, the name's face isn't declared, its load() finds nothing, and the seam was measured
      // on a stand-in 4px off the name's baseline (Dec 10). In Chinese, the sheet first, then the face, then the rest
      // and the face is asked for with the name's own characters: asked for with none, load() fetched the slice that
      // holds a space and resolved, and the slice that holds the name came after the seam was measured (Dec 11). Where
      // the device has no Chinese font, site/hant.js adds the slices' sheet after asking the device: that sheet first
      ready.push(zhSheet().then(function () {
        var text = nm ? nm.textContent || "" : "";
        var face = function () { return nm ? document.fonts.load("300 1em " + getComputedStyle(nm).fontFamily, text || " ").catch(function () { return []; }) : Promise.resolve([]); };
        return face().then(function (got) {
          if (nm && /[\u3400-\u9fff]/.test(text) && !(got && got.length)) return zhWeb().then(face);
        }).then(function () { return document.fonts.ready; });
      }));
    }
    if (live && !opt.settled) {
      P[k].pics.forEach(function (el) {
        var u = (getComputedStyle(el).backgroundImage.match(/url\(["']?([^"')]+)["']?\)/) || [])[1];
        if (u) { var im = new Image(); im.src = u; ready.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve()); }
      });
    }
    Promise.race([Promise.all(ready), new Promise(function (r) { setTimeout(r, 4000); })]).then(start);

    return {
      go: function (i) { return go(i); },
      flick: flick,
      can: can,
      busy: busy,
      relayout: relayout,
      get k() { return k; },
      destroy: function () {
        dead = true; cancelAnimationFrame(raf); cancelAnimationFrame(roT);
        if (ro) ro.disconnect();
        if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener("loadingdone", late);
        if (fine) { band.removeEventListener("pointermove", onMove); band.removeEventListener("pointerleave", onLeave); }
        if (ink) ink.destroy();
        wipe.remove();
        band.removeAttribute("data-ready"); band.removeAttribute("data-mode"); band.removeAttribute("data-ink");
      },
      /* for the tests: a panel's arrival drawn at t seconds (Infinity: finished), the loop stopped */
      debug: {
        at: function (i, t) {
          dead = true; cancelAnimationFrame(raf);
          var p = P[clamp(Math.round(num(i)), 0, last)];
          k = P.indexOf(p); mv = null; pending = null;
          if (p.arr) { p.arr.tl.render(t); p.lift = t === Infinity ? 0 : p.arr.lift(t); }
          zoomPics(p, t);
          place(k);
          if (ink) ink.frame(INKS, window.devicePixelRatio || 1);
          return p.arr ? p.arr.dur : 0;
        },
        between: function (e) { dead = true; cancelAnimationFrame(raf); P.forEach(finish); place(num(e)); },
        state: function () { var t = now(), p = P[k]; return { k: k, moving: !!mv, queued: queued, pending: pending ? pending.to : null, arriving: arriving(p, t), clock: p.clock === null ? null : +clockOf(p, t).toFixed(3), dur: p.arr ? +p.arr.dur.toFixed(3) : 0, warp: !!p.warp, cool: +(cool - t).toFixed(3) }; },
        geometry: function () { return P.map(function (p) { return p.g ? { seam: p.g.seam, cross: p.g.cross, lean: p.g.lean, X: p.g.X, fs: p.g.fs, dur: p.arr ? p.arr.dur : 0 } : null; }); }
      }
    };
  }

  /* ------------------------------------------------------------------ one flick of the wheel
     A wheel or a trackpad sends a stream of events for one push, and a trackpad keeps sending as it coasts. Theirs
     reads the stream as gestures, and so does this (read off their code): a push is a flick once it has moved 70px
     within 0.2s (a notched wheel's line counts as at least 70); a pause over 0.18s, a turn the other way, or a coast
     that speeds up again (1.6 times its slowest and 12px a frame more) starts a new push. Everything else in a push
     belongs to it and is no new flick. */
  function windowed(recent, t, l, th) {
    var r = recent.filter(function (x) { return t - x[0] <= 200; }).concat([[t, l]]);
    return { recent: r, fire: r.reduce(function (a, x) { return a + x[1]; }, 0) >= th };
  }
  /** g: the push so far (null at first), t: the event's timeStamp in ms, dy: its delta in px, lines: deltaMode not pixels */
  function gesture(g, t, dy, lines) {
    var TH = 70, l = lines ? Math.max(Math.abs(num(dy)), TH) : Math.abs(num(dy));
    t = num(t);
    if (!l) return { gesture: g, flick: 0 };
    var dir = dy > 0 ? 1 : -1;
    function fresh(peak, rise) {
      var w = windowed([], t, l, TH), fired = w.fire && !rise;
      return { gesture: { t: t, dir: dir, peak: peak, low: peak, lowA: l, last: l, falling: false, fired: fired, recent: fired ? [] : w.recent, rise: !!rise }, flick: fired ? dir : 0 };
    }
    if (!g || dir !== g.dir) return fresh(l);
    var u = t - g.t;
    if (u > 180 && (!g.fired || u > 400 || l === g.last)) return fresh(l);
    var d = 16 * l / Math.min(180, Math.max(8, u));
    var next = function (fall) { return { peak: Math.max(g.peak, d), low: fall && g.falling ? Math.min(g.low, d) : d, lowA: fall && g.falling ? Math.min(g.lowA, l) : l }; };
    var o = function (x) { var r = {}; for (var k in g) r[k] = g[k]; for (k in x) r[k] = x[k]; return r; };
    if (g.rise && d < .8 * g.peak) return { gesture: o({ t: t, low: d, lowA: l, last: l, falling: true, fired: true, recent: [], rise: false }), flick: 0 };
    if (!g.fired) {
      var w = windowed(g.recent, t, l, TH), fall = g.falling || d < .8 * g.peak, n = next(fall);
      return { gesture: o({ t: t, peak: n.peak, low: n.low, lowA: n.lowA, last: l, falling: !w.fire && fall, fired: w.fire, recent: w.fire ? [] : w.recent, rise: !w.fire && g.rise }), flick: w.fire ? dir : 0 };
    }
    var up = function (a, b) { return b >= 1.6 * a && b - a >= 12; };
    if (g.falling && up(g.low, d) && up(g.lowA, l)) return fresh(d, true);
    var h = g.falling || d < .8 * g.peak, m = next(h);
    return { gesture: o({ t: t, peak: m.peak, low: m.low, lowA: m.lowA, last: l, falling: h }), flick: 0 };
  }

  /* ------------------------------------------------------------------ the closing band */
  var HEAVY = { fontWeight: 800, "--ls": -.16, "--st": .022, "--goo": .04 };
  /**
   * sec: the band, with [data-line] words in its heading (data-still on the one that doesn't change weight), a
   * [data-mark] between them, [data-sub] and [data-cta] under them and a [data-drift] photo behind.
   * opt: { reduced, plain, weight: the words' own weight }
   */
  function closer(sec, opt) {
    opt = opt || {};
    var lines = [].slice.call(sec.querySelectorAll("[data-line]")), mark = sec.querySelector("[data-mark]");
    var after = [].slice.call(sec.querySelectorAll("[data-sub], [data-cta]")), drift = sec.querySelector("[data-drift]");
    var W = num(opt.weight, 400), dead = false;
    if (opt.reduced || !lines.length) { sec.setAttribute("data-mode", "static"); return { relayout: function () {}, destroy: function () { sec.removeAttribute("data-mode"); }, debug: null }; }
    sec.setAttribute("data-mode", "live");
    var LIGHT = { fontWeight: W, "--ls": 0, "--st": 0, "--goo": 0 };
    var ink = opt.plain ? null : Ink("soft"), tl = null, t0 = null, fs = 40;
    /* each word keeps the width it has at its own weight, so the heavy start doesn't push its neighbours */
    function placeWidths() {
      lines.forEach(function (el) {
        var w0 = el.style.fontWeight, l0 = el.style.getPropertyValue("--ls");
        el.style.width = ""; el.style.fontWeight = String(W); el.style.setProperty("--ls", "0");
        var w = el.getBoundingClientRect().width, f = parseFloat(getComputedStyle(el).fontSize) || 40;
        el.style.fontWeight = w0; if (l0) el.style.setProperty("--ls", l0); else el.style.removeProperty("--ls");
        if (w && f) el.style.width = (w / f).toFixed(4) + "em";
        fs = f;
      });
    }
    function rise(el, at, n) {
      var s = (.7 + .1 * n) / 2, c = E.own(s);
      tl.to(el, { y: (1 - c) * 1.733 * fs }, { y: 0 }, at, 2 * (1 - s) / 1.21, function (e) { return (E.own(s + clamp01(e) * (1 - s)) - c) / (1 - c); });
    }
    function build() {
      tl = new TL();
      lines.forEach(function (el, i) {
        var at = .15 * i;
        el.style.transformOrigin = "50% .3em";
        if (el.hasAttribute("data-still")) { tl.to(el, LIGHT, LIGHT, 0, 0); tl.to(el, { opacity: 0 }, { opacity: 1 }, at, .6, E.out3); }
        else {
          tl.to(el, { opacity: 0 }, { opacity: 1 }, at, 0);
          tl.to(el, { scaleY: 1.22 }, { scaleY: 1 }, at, .2, E.out1);
          tl.to(el, HEAVY, LIGHT, at + .08, .75, E.out1);
        }
        rise(el, at, i);
      });
      if (mark) { tl.to(mark, { opacity: 0, scale: .6, rotate: -30 }, { opacity: 1, scale: 1, rotate: 0 }, .15, .6, E.out3); rise(mark, .15, 1); }
      after.forEach(function (el, r) { tl.to(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0 }, .15 * lines.length + .1 + .08 * r, .6, E.out3); });
    }
    function render(t) { tl.render(t); if (ink) ink.frame(lines.map(function (el) { return { el: el, fs: fs }; }), window.devicePixelRatio || 1); }
    function driftOf(top, h, vh) { return -8 + 16 * clamp01((vh - top) / Math.max(1, vh + h)); }
    var raf = 0, seen = false, dy = "";
    function frame() {
      raf = 0;
      if (dead) return;
      var r = sec.getBoundingClientRect(), vh = window.innerHeight || 800;
      if (drift) { var y = driftOf(r.top, r.height, vh).toFixed(2) + "%"; if (y !== dy) { dy = y; drift.style.transform = "translateY(" + y + ")"; } }
      var t = performance.now() / 1000;
      if (r.top < .75 * vh) { if (t0 === null) t0 = t; render(t - t0); }
      else if (t0 !== null) { t0 = null; render(0); }
      if (seen) raf = requestAnimationFrame(frame);
    }
    var io = new IntersectionObserver(function (en) {
      var on = en[0].isIntersecting;
      if (on === seen) return;
      seen = on;
      if (on && !raf) raf = requestAnimationFrame(frame);
      else if (!on) { cancelAnimationFrame(raf); raf = 0; frame(); }
    });
    var ro = null, ready = document.fonts ? document.fonts.ready : Promise.resolve();
    ready.then(function () {
      if (dead) return;
      placeWidths(); build(); render(0);
      sec.setAttribute("data-ready", "1");
      io.observe(sec);
      if (window.ResizeObserver) {
        var w0 = sec.clientWidth;
        ro = new ResizeObserver(function () { if (sec.clientWidth === w0) return; w0 = sec.clientWidth; relayout(); });
        ro.observe(sec);
      }
    });
    function clean() {
      [].concat(lines, mark ? [mark] : [], after).forEach(function (el) {
        ["opacity", "transform", "font-weight", "width", "filter", "--ls", "--st", "--goo", "transform-origin"].forEach(function (p) { el.style.removeProperty(p); });
        forget(el);
      });
    }
    function relayout() {
      if (dead || !tl) return;
      var t = t0 === null ? 0 : performance.now() / 1000 - t0;
      clean(); placeWidths(); build(); render(t);
    }
    return {
      relayout: relayout,
      destroy: function () {
        dead = true; cancelAnimationFrame(raf); io.disconnect(); if (ro) ro.disconnect(); if (ink) ink.destroy();
        clean(); if (drift) drift.style.removeProperty("transform");
        sec.removeAttribute("data-mode"); sec.removeAttribute("data-ready");
      },
      debug: { at: function (t) { dead = true; cancelAnimationFrame(raf); if (!tl) { placeWidths(); build(); } render(t); return tl.end; } }
    };
  }

  window.CountOn = { hero: hero, closer: closer, gesture: gesture, TL: TL, bez: bez, zoomAt: zoomAt, inkAt: inkAt, riseOf: riseOf, E: E };
})();
