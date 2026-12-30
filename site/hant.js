/* 繁體中文 (Traditional Chinese) everywhere: the site and the app write their Chinese once, in Simplified, and this turns
   what's on screen into Traditional when the reader picks 繁: the same words, character for character, in the forms
   Traditional readers use (OpenCC's cn → tw: 软件 → 軟件, 这里 → 這裡). Not Taiwan's own vocabulary (twp turned 软件 into
   軟體 and 登录 into 登入): the founder wants one wording in both scripts (2026-12-01). It works on any page with a language switch: next to every 中文 button it adds a 繁 one (and names the first
   简), and while the page is in Chinese with 繁 chosen it converts every text node and label, including whatever the page
   draws later (a MutationObserver). It never touches what people type (inputs, text areas, editable text).
   The choice is kept in localStorage "placetta-zh-script" ("hant" or "hans"); the language itself stays "zh", so every
   page's own Chinese logic is unchanged. The dictionary (vendor/opencc-cn2t.js, about 1 MB) loads only when it's needed:
   when the reader chose 繁 on a Simplified page. A page published in Traditional never converts itself (see apply()).
   The app (src/i18n/hant.ts) does the same, from the same file. */
(function () {
  "use strict";
  // the other 32 languages and the language picker (site/locale.js) come with this file, so every page that switches
  // between English and Chinese (every page of the site, the guides, the app) has all 35
  if (!window.PlacettaLocale && !document.querySelector('script[src*="/locale.js"]')) {
    var lj = document.createElement("script"); lj.src = "/locale.js"; lj.defer = true; (document.head || document.documentElement).appendChild(lj);
  }
  if (window.PlacettaHant) return;
  function after(s) {
    return s.replace(/([0-9\uFF10-\uFF19一二三四五六七八九十百千万萬两兩几幾数數半多今明昨前每那这這当當整聊些个個第期拜]\s*)天后(?![宫宮站庙廟诞誕娘古])/g, "$1天後")
      .replace(/([0-9\uFF10-\uFF19十百千万萬美港欧歐加澳日新台韩韓坡币幣]\s*)元后/g, "$1元後")
      // a visa or a signature (免簽, 落地簽, 要求簽證), never a label or a lot (標籤, 抽籤): OpenCC wrote 免籤
      .replace(/(.?)籤(?=(.?))/g, function (m, a, b) { return /[標書抽牙竹便價藥木棉搖吊浮掛中靈詩]/.test(a) || (a === "求" && b !== "證") || /[詩筒文條]/.test(b) ? m : a + "簽"; });
  }
  var KEY = "placetta-zh-script";
  var read = function () { if (PINNED) return true; try { return localStorage.getItem(KEY) === "hant"; } catch (e) { return false; } };
  var write = function (on) { try { localStorage.setItem(KEY, on ? "hant" : "hans"); } catch (e) { /* storage off */ } };
  var root = document.documentElement;
  // a page published in Traditional (/zh-hant, /guides/zh-hant/…; scripts/hant.mjs) carries data-zh-script="hant": what
  // it draws later stays Traditional, and its 简 goes back to the Simplified address in data-hans
  var PINNED = root.getAttribute("data-zh-script") === "hant", HANS = root.getAttribute("data-hans") || "";
  // somebody whose browser is in Traditional characters (Taiwan, Hong Kong, Macau) and who has picked neither is shown those: until 2026-12-29 they
  // were shown Simplified until they found the 繁
  try { var own = (navigator.languages || [navigator.language]).filter(function (l) { return /^zh/i.test(l); })[0] || ""; if (!localStorage.getItem(KEY) && /hant|-(tw|hk|mo)\b/i.test(own)) write(true); } catch (e) { /* storage off */ }
  // a link can choose it: #script=hant or #script=hans (the guides' 繁體 / 简体 links), then the address is tidied.
  // ?script= is the same, for links shared before 2026-12-23; as a query it made a second address of every Chinese page
  // for a search engine to read (docs/LESSONS.md), which a fragment never does
  var chosen = function () {
    try {
      var q = new URLSearchParams(location.search), m = /^#script=(hans|hant)$/.exec(location.hash), sc = m ? m[1] : q.get("script");
      if (sc !== "hant" && sc !== "hans") return false;
      write(sc === "hant"); q.delete("script"); history.replaceState(history.state, "", location.pathname + (q.toString() ? "?" + q : "") + (m ? "" : location.hash)); return true;
    } catch (e) { return false; /* old browser */ }
  };
  chosen();
  // the same page, the other script: nothing loads for a new fragment, so the page is drawn again
  if (window.addEventListener) window.addEventListener("hashchange", function () { if (chosen()) location.reload(); });
  var isZh = function () { return /^zh/i.test(root.lang || ""); };
  var conv = null, loading = null, observer = null, busy = false, viaHant = false;
  // what's never converted: code, and what people type. An SVG's words are read like any other (a map's country names
  // in <title>, a chart's <text>); its own <style> and <script> are named in lower case, so names are compared upper case
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1 };
  var skipped = function (n) { return SKIP[String(n.nodeName).toUpperCase()] === 1; };
  // every attribute a person sees or a screen reader says: a slider's current value (aria-valuetext), a widget's kind
  // (aria-roledescription), an option's or a group's label
  var ATTRS = ["placeholder", "title", "aria-label", "alt", "aria-description", "aria-valuetext", "aria-roledescription", "aria-placeholder", "label", "data-tip"];
  var HAN = /[一-鿿]/;

  function load() {
    if (conv) return Promise.resolve(conv);
    if (loading) return loading;
    loading = new Promise(function (ok, no) {
      // OpenCC reads 天后 (the goddess, as in Tin Hau) and 元后 (an empress) as words, so "5 天后到期" (due in 5 days),
      // "今天后", "几十天后", "１０天后" and "100 美元后" (after $100) kept their Simplified 后. After a count, a day or an
      // amount it is always "after"; 天后宫, 天后站 and 歌坛天后 stay hers (Dec 9; the same rule as src/hantText.ts
      // hantAfter and scripts/hant.mjs)
      var go = function () { try { var base = window.OpenCC.Converter({ from: "cn", to: "tw" }); conv = function (v) { return after(base(v)); }; ok(conv); } catch (e) { no(e); } };
      if (window.OpenCC) return go();
      var s = document.createElement("script");
      s.src = (window.PLACETTA_HANT_BASE || "/") + "vendor/opencc-cn2t.js";
      s.async = true; s.onload = go; s.onerror = function () { loading = null; no(new Error("the Traditional Chinese dictionary didn't load")); };
      document.head.appendChild(s);
    });
    return loading;
  }
  function skip(el) {
    for (var n = el; n && n !== document.body; n = n.parentNode) {
      if (n.nodeType !== 1) continue;
      if (skipped(n) || n.isContentEditable || (n.hasAttribute && n.hasAttribute("data-no-hant"))) return true;
    }
    return false;
  }
  function text(node) {
    var v = node.nodeValue;
    if (!v || !HAN.test(v) || skip(node.parentNode)) return;
    var t = conv(v);
    if (t !== v) node.nodeValue = t;
  }
  function attrs(el) {
    // inputs and text areas: their labels (placeholder, title) convert, never what people typed
    if (el.nodeType !== 1 || el.isContentEditable || (el.parentNode && el.parentNode.nodeType === 1 && skip(el.parentNode)) || (el.hasAttribute && el.hasAttribute("data-no-hant") && el.nodeName !== "BUTTON")) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute(ATTRS[i]);
      if (a && HAN.test(a)) { var t = conv(a); if (t !== a) el.setAttribute(ATTRS[i], t); }
    }
    if (el.nodeName === "INPUT" && /^(button|submit|reset)$/i.test(el.type) && HAN.test(el.value)) el.value = conv(el.value);
  }
  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) { text(node); return; }
    if (node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11) return;
    if (node.nodeType === 1) { attrs(node); if (skipped(node)) return; }
    var w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) text(n); else attrs(n); }
  }
  function title() { if (HAN.test(document.title)) { var t = conv(document.title); if (t !== document.title) document.title = t; } }
  function start() {
    if (!conv || observer) return;
    busy = true; walk(document.body); title(); busy = false;
    observer = new MutationObserver(function (list) {
      if (busy) return;
      busy = true;
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === "characterData") text(m.target);
        else if (m.type === "attributes") attrs(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]);
      }
      title();
      busy = false;
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(["value"]) });
    var t = document.querySelector("title");
    if (t) observer.observe(t, { childList: true, characterData: true, subtree: true });
  }
  function stop() { if (observer) { observer.disconnect(); observer = null; } }
  function langAttr() {
    // the page sets lang="zh-CN"; with 繁 on it reads zh-Hant, so screen readers, fonts and search read it right
    if (read() && isZh() && root.lang !== "zh-Hant") root.lang = "zh-Hant";
  }
  var warn = function (e) { console.warn(e && e.message); };
  /* A page published in Traditional (PINNED) converts nothing: the page, its scripts and the data it reads are
     Traditional already (scripts/hant.mjs hantPage, hantScript, hantData). Until 2026-12-10 it fetched the dictionary
     (370 KB on the wire) and converted the whole page a second time. A second pass is not harmless: the dictionary
     reads 里 as the Simplified of 裡, so 佛羅里達州 (Florida) became 佛羅裡達州 and 鄰里 became 鄰裡 on every Traditional
     guide a moment after it drew (docs/LESSONS.md, 2026-12-10). Convert once, where the text is known to be
     Simplified: here, only on a Simplified page whose reader chose 繁. A pinned page that reads typed Chinese asks
     for the dictionary itself (load(), then to(); the landing's city box). */
  function apply() {
    if (read() && isZh()) { langAttr(); if (!PINNED) load().then(start, warn); }
    else stop();
    mark();
  }

  /* the switches: a 繁 next to each 中文, and the 中文 one named 简 */
  var LONG = /^(中文|简体中文|簡體中文)$/;
  /* the 繁 the build already wrote next to a 简 (scripts/hant.mjs hantSwitches), so the header doesn't widen after it
     draws (docs/LESSONS.md, 2026-12-10): in the next list item, or the next button past a "/" */
  function partner(b) {
    var wrap = b.parentNode && b.parentNode.nodeName === "LI" ? b.parentNode : null;
    if (wrap) { var n = wrap.nextElementSibling; return n ? n.querySelector('[data-script="hant"]') : null; }
    var x = b.nextElementSibling;
    if (x && x.nodeName === "SPAN" && !x.hasAttribute("data-script")) x = x.nextElementSibling;
    return x && x.getAttribute("data-script") === "hant" ? x : null;
  }
  function mark() {
    var hant = read(), zh = isZh();
    var zhs = document.querySelectorAll('[data-lang="zh"]:not([data-script])');
    for (var i = 0; i < zhs.length; i++) {
      var b = zhs[i];
      var label = (b.textContent || "").trim();
      var long = label.length > 2 || /menuitem|option/.test(b.getAttribute("role") || "") || b.closest("[role=menu],[role=listbox],.mslang");
      if (b.__hantWired) continue;
      b.__hantWired = true;
      var t = null;
      if (b.hasAttribute("data-hant-done")) t = partner(b);
      else {
        b.setAttribute("data-hant-done", "1");
        b.setAttribute("data-no-hant", "");
        if (LONG.test(label) || label === "中文") b.textContent = long ? "简体中文" : "简";
        t = b.cloneNode(true);
        t.setAttribute("data-script", "hant");
        t.removeAttribute("id");
        t.textContent = long ? "繁體中文" : "繁";
        t.setAttribute("lang", "zh-Hant");
        b.setAttribute("lang", "zh-Hans");
        var wrap = b.parentNode && b.parentNode.nodeName === "LI" ? b.parentNode : null;
        if (wrap) { var li = wrap.cloneNode(false); li.appendChild(t); wrap.parentNode.insertBefore(li, wrap.nextSibling); }
        else {
          var sep = b.nextElementSibling && b.nextElementSibling.nodeName === "SPAN" && /\//.test(b.nextElementSibling.textContent) ? null : (b.previousElementSibling && b.previousElementSibling.nodeName === "SPAN" && /\//.test(b.previousElementSibling.textContent) ? b.previousElementSibling.cloneNode(true) : null);
          if (sep) { b.parentNode.insertBefore(sep, b.nextSibling); b.parentNode.insertBefore(t, sep.nextSibling); }
          else b.parentNode.insertBefore(t, b.nextSibling);
        }
      }
      if (t) {
        b.addEventListener("click", function (e) { if (viaHant) return; if (PINNED && HANS) { e.preventDefault(); e.stopPropagation(); write(false); location.href = HANS + location.search + location.hash; return; } if (read()) { write(false); if (isZh() || observer) location.reload(); } }, true);
        t.addEventListener("click", function (e) {
          e.preventDefault(); e.stopPropagation();
          var was = read() && isZh();
          write(true);
          if (was) return;
          var src = this.__zh;
          if (isZh()) { apply(); return; }
          if (src) { viaHant = true; try { src.click(); } finally { viaHant = false; } }
          setTimeout(apply, 0);
        });
        t.__zh = b;
      }
    }
    var all = document.querySelectorAll('[data-lang]');
    for (var k = 0; k < all.length; k++) {
      var x = all[k], on;
      if (x.getAttribute("data-script") === "hant") on = zh && hant;
      else if (x.getAttribute("data-lang") === "zh") on = zh && !hant;
      else continue;
      if (x.hasAttribute("aria-pressed")) x.setAttribute("aria-pressed", String(on));
      if (x.hasAttribute("aria-checked")) x.setAttribute("aria-checked", String(on));
      if (x.hasAttribute("aria-selected")) x.setAttribute("aria-selected", String(on));
      x.classList.toggle("on", on);
    }
  }

  /* the Chinese faces are in their own sheet (scripts/fonts.mjs, 2026-12-10): an English page doesn't block on them;
     the moment it shows Chinese, the sheet is added. Other languages have no use for it: it set Japanese in a Chinese
     typeface, and sent for 760 KB of rules on a phone reading German (docs/LESSONS.md, 2026-12-26).
     That sheet, /fonts/fonts-zh.css, is five faces that name the device's own fonts and nothing to download. The 496
     downloadable slices are /fonts/fonts-zh-web.css (760 KB of rules), fetched only when one of the five finds no font
     on this device: asked for by name, a face with nothing behind it fails, and that is the signal. It goes before
     the small sheet, so the device's faces and the headline's own font stay the family's last and are the ones drawn. */
  var ZH = '/fonts/fonts-zh.css', WEB = '/fonts/fonts-zh-web.css';
  var FACES = ['400 16px "Noto Sans SC"', '500 16px "Noto Sans SC"', '600 16px "Noto Sans SC"', '400 16px "Noto Serif SC"', '500 16px "Noto Serif SC"'];
  var sheet = function (href) { return document.querySelector('link[href^="' + href + '"]'); };
  var asked = false;
  function webFonts() {
    if (sheet(WEB)) return;
    var l = document.createElement("link"), ref = sheet(ZH); l.rel = "stylesheet"; l.href = WEB;
    if (ref && ref.parentNode) ref.parentNode.insertBefore(l, ref); else (document.head || root).appendChild(l);
  }
  function deviceFonts() {
    if (asked) return; asked = true;
    if (!document.fonts || !document.fonts.load || typeof Promise === "undefined") return webFonts();
    // 的, the commonest character: every Chinese font has it
    Promise.all(FACES.map(function (f) { return document.fonts.load(f, "\u7684"); })).then(function (got) {
      for (var i = 0; i < got.length; i++) if (!got[i] || !got[i].length) return webFonts();
    }, webFonts);
  }
  function zhFonts() {
    if (!/^zh/i.test(root.lang || "en")) return;
    var l = sheet(ZH);
    if (!l) { l = document.createElement("link"); l.rel = "stylesheet"; l.href = ZH; (document.head || root).appendChild(l); }
    if (sheet(WEB) || asked) return;
    if (l.sheet) deviceFonts(); else if (l.addEventListener) { l.addEventListener("load", deviceFonts); l.addEventListener("error", webFonts); } else webFonts();
  }
  zhFonts();
  new MutationObserver(zhFonts).observe(root, { attributes: true, attributeFilter: ["lang"] });

  // to(): a string in Traditional once the dictionary is here, unchanged before (the landing reads typed city names with it)
  window.PlacettaHant = { on: read, set: function (on) { write(on); apply(); }, apply: apply, load: load, after: after, to: function (s) { return conv ? conv(s) : s; } };
  // the page switches language by changing <html lang>; follow it (and add switches drawn later, like the app's)
  new MutationObserver(function () { apply(); }).observe(root, { attributes: true, attributeFilter: ["lang"] });
  var ready = function () {
    apply();
    new MutationObserver(function (l) { for (var i = 0; i < l.length; i++) if (l[i].addedNodes.length) { if (document.querySelector('[data-lang="zh"]:not([data-hant-done]):not([data-script])')) { mark(); } break; } })
      .observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
