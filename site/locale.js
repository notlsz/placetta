/* Placetta in 36 languages, on the website and in the app (src/locale.ts loads this file; site/hant.js is its sibling
   for 繁體中文). English and Chinese are written by hand; for the other 32, what's on screen is read against the catalog
   of the screens' English (scripts/i18n-catalog.mjs, /i18n/catalog.json) and each template's translation is put in
   its place, numbers and names kept where they were. A template not yet translated is asked of the server
   (/i18n-api, supabase/functions/i18n), which translates only catalog templates, once per language, for everyone.
   What people type (inputs, text areas, editable text) and code are never touched, nothing is replaced but text, so
   React and the page's own scripts keep working, and going back to English puts every original back.

   The choice is the same key the app's Settings > Language uses (localStorage "placetta-speak"), so picking a language
   on the website carries into the app. Chinese picks the page's own Chinese (placetta-lang "zh"; 繁 with hant.js),
   English the page's English.

   PlacettaLocale.mount(el)  draws the picker (the website's footer, bottom right)
   PlacettaLocale.set(code)  picks a language        PlacettaLocale.current()  the picked code, "en-US" by default */
(function () {
  "use strict";
  if (window.PlacettaLocale) return;

  var LANGS = [
    ["am", "አማርኛ", "Amharic"], ["ar", "العربية", "Arabic"], ["bn", "বাংলা", "Bangla"], ["bho", "भोजपुरी", "Bhojpuri"],
    ["zh-CN", "简体中文", "Chinese (Simplified)"], ["zh-TW", "繁體中文", "Chinese (Traditional)"], ["da", "Dansk", "Danish"],
    ["nl", "Nederlands", "Dutch"], ["en-US", "English (United States)", "English (United States)"], ["fil", "Filipino", "Filipino"],
    ["fi", "Suomi", "Finnish"], ["fr-FR", "Français (France)", "French (France)"], ["de-DE", "Deutsch (Deutschland)", "German (Germany)"],
    ["el", "Ελληνικά", "Greek"], ["gu", "ગુજરાતી", "Gujarati"], ["ha", "Hausa", "Hausa"], ["hi-IN", "हिन्दी (भारत)", "Hindi (India)"],
    ["id-ID", "Bahasa Indonesia (Indonesia)", "Indonesian (Indonesia)"], ["it-IT", "Italiano (Italia)", "Italian (Italy)"],
    ["ja-JP", "日本語 (日本)", "Japanese (Japan)"], ["kn", "ಕನ್ನಡ", "Kannada"], ["ko-KR", "한국어 (대한민국)", "Korean (South Korea)"],
    ["ml", "മലയാളം", "Malayalam"], ["mr", "मराठी", "Marathi"], ["nb", "Norsk bokmål", "Norwegian Bokmål"],
    ["pt-BR", "Português (Brasil)", "Portuguese (Brazil)"], ["ru", "Русский", "Russian"], ["es-419", "Español (Latinoamérica)", "Spanish (Latin America)"],
    ["es-ES", "Español (España)", "Spanish (Spain)"], ["sw", "Kiswahili", "Swahili"], ["sv", "Svenska", "Swedish"], ["ta", "தமிழ்", "Tamil"],
    ["te", "తెలుగు", "Telugu"], ["th", "ไทย", "Thai"], ["tr", "Türkçe", "Turkish"], ["vi", "Tiếng Việt", "Vietnamese"],
  ].map(function (x) { return { code: x[0], native: x[1], en: x[2] }; });
  var KEY = "placetta-speak", RTL = { ar: 1 };
  var API = window.PLACETTA_I18N_API || "/i18n-api", CATALOG = window.PLACETTA_I18N_CATALOG || "/i18n/catalog.json";
  var root = document.documentElement;

  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var put = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* storage off */ } };
  var lang = null;   // the language being shown, when it is one of the 32
  var byCode = function (c) { for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === c) return LANGS[i]; return null; };
  /** The reader's own language, when it is one of the 32: what a page made to be sent across borders (/inspect, data-speak-guest
   *  on <html>) opens in when none has been picked, and what goes on in the same tab from there. It is a guess, so it isn't
   *  kept past the tab, and a page is shown in it only when it is ready in it (ready, below): never half in English. */
  function guest() {
    var l = String((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase(), b = l.split("-")[0];
    if (!b || b === "en" || b === "zh") return null;
    if (b === "es") return l === "es" || l === "es-es" ? "es-ES" : "es-419";
    b = { no: "nb", nn: "nb", tl: "fil", in: "id" }[b] || b;
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code.toLowerCase().split("-")[0] === b) return LANGS[i].code;
    return null;
  }
  /** The picked language, else the page's: Chinese when the page is in Chinese, English otherwise. */
  function current() {
    var c = get(KEY);
    // a page published in Traditional Chinese (/zh-hant, /guides/zh-hant/…) is in 繁體中文 whatever Chinese was picked
    // before: its picker said 简体中文 until site/hant.js rewrote the label (2026-12-10)
    if (root.getAttribute("data-zh-script") === "hant" && /^zh/i.test(root.lang || "") && (!byCode(c) || /^zh/.test(c))) return "zh-TW";
    if (byCode(c)) return c;
    if (lang) return lang;   // a guess that is being shown
    return /^zh/i.test(get("placetta-lang") || root.lang || "") ? (get("placetta-zh-script") === "hant" ? "zh-TW" : "zh-CN") : "en-US";
  }
  /** Translated by this file: every language but English and Chinese. */
  var ours = function (c) { return !!c && !/^(en|zh)/.test(c); };
  var NOW = "placetta-speak-now";
  function guessed() {
    var g = null; try { g = root.hasAttribute("data-speak-guest") ? guest() : sessionStorage.getItem(NOW); } catch (e) { /* storage off */ }
    return !byCode(get(KEY)) && /^en/.test(current()) && g && byCode(g) && ours(g) ? g : null;
  }

  /* ------------------------------ the catalog ------------------------------ */
  var norm = function (s) { return String(s).replace(/\u2060/g, "").replace(/\s+/g, " ").trim(); };      // U+2060 only keeps "501(c)(3)" on one line
  var esc = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
  var exact = null, slotted = null, written = null, catalogLoading = null;
  /** The catalog as two indexes: a template with no slot by its words, and the slotted ones as patterns, each with its
   *  longest fixed piece so a text that doesn't hold it is passed over without a pattern being tried. */
  function index(c) {
    exact = new Map(); slotted = []; written = c.own || null;
    for (var i = 0; i < c.s.length; i++) {
      var k = c.s[i][0], t = c.s[i][1];
      if (!/\{\d+\}/.test(t)) { exact.set(t, k); continue; }
      var pieces = t.split(/\{\d+\}/), order = (t.match(/\{(\d+)\}/g) || []).map(function (x) { return +x.slice(1, -1); });
      var fixed = pieces.join("").replace(/[^A-Za-z]/g, "");
      if (fixed.length < 3) continue;                     // "{0} {1}": nothing to know it by
      var chunk = pieces.slice().sort(function (a, b) { return b.length - a.length; })[0];
      // the slots that stand right before another slot: the only place an article can be a slot of its own
      // ("open {0} {1} in {2}" filled "open an auto repair shop in Irvine"); "Grade {0} on {1}." holds a letter, not one
      var lead = {}; t.replace(/\{(\d+)\} \{\d+\}/g, function (_, d) { lead[d] = 1; return _; });
      // a label with a word or two of its own ("{0} for {1}") is known by little, so it is never a line of several
      // sentences, nor one whose full stop would land inside a slot: "Kitchen 2. A new one every day, the same for
      // everybody." read as "{0} for {1}" came out in Japanese as "everybody. 向け Kitchen 2. A new one every day, the same"
      slotted.push({ k: k, chunk: chunk, order: order, lead: lead, src: t, few: fixed.length < 8, open: !pieces[pieces.length - 1], re: new RegExp("^" + pieces.map(esc).join("(.+?)") + "$") });
    }
    // the most specific pattern first: longer fixed words win over a shorter one that also matches
    slotted.sort(function (a, b) { return b.chunk.length - a.chunk.length; });
  }
  function loadCatalog() {
    if (exact) return Promise.resolve();
    return catalogLoading || (catalogLoading = fetch(CATALOG, { credentials: "same-origin" }).then(function (r) { if (!r.ok) throw new Error("catalog " + r.status); return r.json(); }).then(index));
  }

  /* ---------------------------- the translations ---------------------------- */
  var dict = {}, own = {}, cache = new Map(), missing = new Set();
  // the languages with lines a person wrote (scripts/i18n-own, on the catalog as own): the game, the home page's first screen,
  // and the lines where one wrong word costs money or safety. They stand over the server's, and are there as soon as the
  // catalog is
  var OWN = "ar bn da de-DE es-419 es-ES fi fil fr-FR hi-IN id-ID it-IT ja-JP ko-KR nb nl pt-BR sv th tr vi".split(" ");
  function byHand(c) { var t = {}, w = written && written[c]; if (w) for (var i = 0; i < w.length; i++) if (w[i]) t[written.k[i]] = w[i]; return t; }
  var DKEY = function (c) { return "placetta-i18n:" + c; };
  function loadDict(c) {
    dict = {}; own = {}; cache = new Map();
    try { var saved = JSON.parse(get(DKEY(c)) || "null"); if (saved && saved.t) dict = saved.t; } catch (e) { /* none yet */ }
    own = byHand(c); merge(own, true);
    // what the server has kept for everyone, then what's still missing is asked as the screens show it
    return fetch(API + "?lang=" + encodeURIComponent(c)).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && j.t && lang === c) { merge(j.t); }
    }).catch(function () { /* offline: what's saved, and English for the rest */ });
  }
  function merge(t, mine) {
    var n = 0;
    for (var k in t) if (Object.prototype.hasOwnProperty.call(t, k) && dict[k] !== t[k] && (mine || !own[k])) { dict[k] = t[k]; missing.delete(k); n++; }
    if (!n) return;
    cache = new Map();
    // only the current language is kept, so the browser's storage holds one dictionary
    try { for (var i = localStorage.length - 1; i >= 0; i--) { var key = localStorage.key(i); if (key && key.indexOf("placetta-i18n:") === 0 && key !== DKEY(lang)) localStorage.removeItem(key); } } catch (e) { /* storage off */ }
    put(DKEY(lang), JSON.stringify({ t: dict }));
    paint(document.body);
    told();
  }
  // a page that draws words of its own from data (the Customers hero) draws them again when translations arrive or the
  // language changes: "placetta:translated", once per burst
  var toldAt = 0;
  function told() { clearTimeout(toldAt); toldAt = setTimeout(function () { document.dispatchEvent(new CustomEvent("placetta:translated", { detail: { lang: lang } })); }, 120); }
  var asking = null, waitMs = 250, failures = 0;
  function ask() {
    if (asking || !missing.size || !lang) return;
    asking = setTimeout(function () {
      var keys = Array.from(missing).slice(0, 240), c = lang;
      fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang: c, keys: keys }) })
        .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
        .then(function (j) {
          failures = 0;
          // a key the server couldn't translate this time isn't asked again until the page loads again
          keys.forEach(function (k) { missing.delete(k); asked.add(k); });
          if (lang === c && j && j.t) merge(j.t);
        })
        .catch(function () { failures++; })
        .then(function () { asking = null; if (failures < 4 && missing.size) { waitMs = failures ? 2000 * failures : 250; ask(); } });
    }, waitMs);
  }
  var asked = new Set();
  var want = function (k) { if (!asked.has(k)) { missing.add(k); ask(); } };

  /* Dates and days as the language writes them ("Dec 9, 2026" is "9 dic 2026", "9. Dez. 2026", "2026年12月9日"), by the
     browser's own Intl: the app writes them in US English, the way its catalog does */
  var MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  var DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  var mon = function (w) { w = w.toLowerCase().replace(/\.$/, ""); for (var i = 0; i < 12; i++) if (MONTHS[i] === w || (w.length >= 3 && MONTHS[i].indexOf(w) === 0 && (w.length === 3 || w === "sept"))) return i; return -1; };
  var day = function (w) { w = w.toLowerCase().replace(/\.$/, ""); for (var i = 0; i < 7; i++) if (DAYS[i] === w || (w.length === 3 && DAYS[i].indexOf(w) === 0)) return i; return -1; };
  var fmt = function (opts, d) { try { return new Intl.DateTimeFormat(lang, opts).format(d); } catch (e) { return null; } };
  function dateIn(n) {
    var m;
    // Dec 9, 2026 / December 9, 2026
    if ((m = /^([A-Z][a-z]{2,8}\.?) (\d{1,2}), (\d{4})$/.exec(n)) && mon(m[1]) >= 0) return fmt({ year: "numeric", month: m[1].length > 4 ? "long" : "short", day: "numeric" }, new Date(+m[3], mon(m[1]), +m[2], 12));
    // December 2026
    if ((m = /^([A-Z][a-z]{2,8}) (\d{4})$/.exec(n)) && mon(m[1]) >= 0) return fmt({ year: "numeric", month: m[1].length > 4 ? "long" : "short" }, new Date(+m[2], mon(m[1]), 1, 12));
    // Dec 9 / December 9
    if ((m = /^([A-Z][a-z]{2,8}\.?) (\d{1,2})$/.exec(n)) && mon(m[1]) >= 0) return fmt({ month: m[1].length > 4 ? "long" : "short", day: "numeric" }, new Date(2026, mon(m[1]), +m[2], 12));
    // Sat / Saturday (4 Jan 2026 was a Sunday)
    if ((m = /^([A-Z][a-z]{2,8})$/.exec(n)) && day(m[1]) >= 0) return fmt({ weekday: m[1].length > 3 ? "long" : "short" }, new Date(2026, 0, 4 + day(m[1]), 12));
    return null;
  }

  /** Every English date inside a text, as the language writes it ("Updated {0} {1}, {2}" filled is still one date). */
  var DATE_IN = /\b(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.? (\d{1,2})(, (\d{4}))?\b|\b(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})\b/g;
  var datesInside = function (t) { return t.replace(DATE_IN, function (m) { return dateIn(m) || m; }); };

  /* A number is the same in every language. On 2026-12-26 "Call 911 now." read "119" in Japanese, Japan's own number and no use
     in a shop in California, and "$378 an hour" 508,000 won in Korean: a machine's line that lost a number of the English is
     not shown, and the English is. Small ones and "the 15th" may be words ("five months"), a time may be told in 24 hours, a year as
     Thailand counts it, and Japanese and Korean count money in ten thousands. The server keeps to the same rule (supabase/functions/_shared/ui_i18n.ts, sameNumbers). */
  var ZEROS = [0x660, 0x6f0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xe50];
  function numbers(s) {
    return (s.replace(/\{\d+\}/g, " ").replace(/[\u0660-\u0e59]/g, function (c) { var v = c.charCodeAt(0); for (var i = 0; i < ZEROS.length; i++) if (v >= ZEROS[i] && v < ZEROS[i] + 10) return String(v - ZEROS[i]); return c; })
      // 31,000 is 31.000 in German, 31 000 in French, 1,00,000 in Hindi
      .replace(/\d{1,3}(?:[,.'’٬\u00a0\u202f ]\d{2,3})*[,.'’٬\u00a0\u202f ]\d{3}(?!\d)/g, function (m) { return m.replace(/\D/g, ""); }).match(/\d+/g) || []).map(Number);
  }
  function sameNumbers(src, t) {
    if (/[万億만억]/.test(t) && /\d,\d{3}|million|billion/i.test(src)) return true;
    var got = numbers(t), late = /\d\s?p\.?m\b/i.test(src), has = function (n) { return got.indexOf(n) >= 0; };
    return numbers(src.replace(/\d+(st|nd|rd|th)\b/g, " ")).every(function (n) { return n <= 12 && !(late && !has(n) && !has(n + 12)) || has(n) || n > 1900 && n < 2100 && has(n + 543); });
  }
  /* Another line's words. On 2026-12-27 one line in a hundred of the first fill came back with the words of the line beside it: "Ready before the
     first sale." in French was the sentence under it. Of the names in a line one at least is in its translation, and a translation is about
     as long as its English: where it isn't, the English is shown (the server's sameNames and sameSize, the same rules). */
  var LETTERS = /^(da|nl|fil|fi|fr-FR|de-DE|ha|id-ID|it-IT|nb|pt-BR|es-419|es-ES|sw|sv|tr|vi|ja-JP|ko-KR)$/;
  function sameNames(src, t) {
    if (src.length < 20) return true;
    var list = new RegExp("(^|[^A-Za-z0-9])(EIN|OSHA|USPTO|CDTFA|TTB|W-9|I-9|SS-4|SAML|SCIM|CARB|CFIUS" + (LETTERS.test(lang) ? "|FDA|Placett?a|Odelia|TikTok|QuickBooks|Stripe|Google|Microsoft|WhatsApp|WeChat|Slack|Shopify|NVIDIA|Intuit" : "") + ")", "g");
    var names = function (x) { var out = [], m; list.lastIndex = 0; while ((m = list.exec(x))) out.push(m[2].replace("Placetta", "Placeta")); return out; }, of = names(src.replace(/Intuit([a-z])/g, "$1")), has = names(t);
    return !of.length || of.some(function (n) { return has.indexOf(n) >= 0; });
  }
  function sameSize(src, t) {
    var n = function (x) { return Array.from(norm(x.replace(/\{\d+\}/g, ""))).length; }, a = n(src), b = n(t), fit = /^(ja|ko)/.test(lang) ? [.12, .95, 24] : lang === "am" ? [.25, 1.4, 36] : [.38, 1.9, 45];
    return b <= a * fit[1] + fit[2] && (a < 30 || b >= a * fit[0]);
  }
  /** A template's translation, if it may be shown. */
  var checked = {};
  function kept(k, src) {
    var t = dict[k]; if (!t || own[k]) return t;
    var c = checked[k]; if (!c || c[0] !== t) c = checked[k] = [t, sameNumbers(src, t) && sameNames(src, t) && sameSize(src, t)];
    return c[1] ? t : null;
  }

  /** A text in the picked language, or null: its words found in the catalog and translated. A slot's value (a number, a
   *  date, a name) stays as it is, unless it's itself a catalog phrase ("Approved"), which is translated too. */
  // the catalog keys this page has shown (scripts/i18n-warm.mjs reads them, to translate a page before anyone asks)
  var used = new Set();
  function byParts(n) {
    // sentences first (a paragraph whose second sentence is "Name: detail"), then "Name: detail", then every period
    // that a capital follows (a sentence that ends "Schedule A."): the first way whose every part is in the catalog.
    // A period after "U.S.", "e.g." or "St." ends no sentence, so "Agency: U.S. Food and Drug Administration" is read
    // as a name and its detail, and a way that fails gives way to the next instead of leaving the line in English.
    var c = n.indexOf(": "), ways = [[sentences(n, true), " "], [c > 2 && c < n.length - 3 ? [n.slice(0, c), n.slice(c + 2)] : [n], ": "], [sentences(n, false), " "]];
    for (var w = 0; w < ways.length; w++) {
      var parts = ways[w][0], glue = ways[w][1];
      if (parts.length < 2 || parts.length > 16) continue;
      // every part is looked up, not only those before the first missing one: each missing part is asked for now, so
      // the line is whole after one answer instead of one part per answer (docs/LESSONS.md, 2026-12-11)
      var outs = [], all = true;
      for (var i = 0; i < parts.length; i++) {
        // two or more sentences the catalog holds as one line ("Ask us. It's a separate yearly service, …") are that line,
        // after a name too ("Malta: No franchisee has shared stores with you yet. Ask each franchisee's owner …");
        // never the whole text, which was looked up before it was cut (one not translated yet would ask for itself forever)
        var run = parts[i];
        if (glue === " ") for (var j = parts.length - 1; j > i; j--) { var several = parts.slice(i, j + 1).join(" "), at = several.indexOf(": "); if (several !== n && (exact.has(several) || at > 2 && exact.has(several.slice(at + 2)))) { run = several; i = j; break; } }
        var o = /[A-Za-z]{2}/.test(run) ? translate(run) : run; if (o == null) all = false; outs.push(o);
      }
      if (!all) continue;
      // Japanese, Thai and the like put no space between sentences
      if (glue === " " && /^(ja|th)/.test(lang || "")) glue = "";
      return outs.join(glue);
    }
    return null;
  }
  // a text cut at each sentence's end: a ".", "!" or "?" with a space and a capital or an opening quote after it. No
  // lookbehind (Safari before 16.4 can't read one, and the whole file would fail there); with smart, a period that ends
  // an abbreviation ("U.S.", "e.g.", "St.", "Inc.") is passed over.
  var ABBR = /(^|[\s(“"])((?:[A-Za-z]\.){1,3}|e\.g\.|i\.e\.|etc\.|vs\.|approx\.|Nos?\.|St\.|Ste\.|Mt\.|Ft\.|Dr\.|Mr\.|Mrs\.|Ms\.|Jr\.|Sr\.|Inc\.|Co\.|Corp\.|Ltd\.|Dept\.|Ave\.|Blvd\.|Rd\.|Gov\.|Sec\.|Art\.|Ch\.)$/;
  function sentences(n, smart) {
    var out = [], from = 0, re = /[.!?]\s+(?=[A-Z“"])/g, m;
    while ((m = re.exec(n))) {
      if (smart && n.charAt(m.index) === "." && ABBR.test(n.slice(from, m.index + 1))) continue;
      out.push(n.slice(from, m.index + 1)); from = re.lastIndex;
    }
    out.push(n.slice(from));
    return out;
  }
  function translate(s) {
    var n = norm(s);
    if (!n || !exact || !/[A-Za-z]{2}/.test(n)) return null;
    if (n.length > 2000) return null;
    if (cache.has(n)) return cache.get(n);
    var out = dateIn(n), k = out ? null : exact.get(n);
    if (out) { /* a date: written as the language writes it */ }
    else if (k) { used.add(k); if (dict[k]) out = kept(k, n); else want(k); }
    else for (var i = 0; i < slotted.length; i++) {
      var t = slotted[i];
      if (n.indexOf(t.chunk) < 0) continue;
      var m = t.re.exec(n);
      if (!m || t.few && (sentences(n, true).length > 1 || t.open && /[.!?]$/.test(n) && !ABBR.test(n))) continue;
      used.add(t.k);
      if (!dict[t.k]) { want(t.k); break; }
      if (!kept(t.k, t.src)) break;
      var vals = {};
      t.order.forEach(function (slot, j) { vals[slot] = m[j + 1]; });
      // a slot's value is translated as any text is ("10 agencies", "auto repair shop"); an English article on its own
      // ("an" before "auto repair shop") is left out, as most languages have none
      out = datesInside(dict[t.k].replace(/\{(\d+)\}/g, function (_, d) { var v = vals[+d]; if (v == null) return ""; var nv = norm(v); if (t.lead[d] && /^(a|an|the)$/i.test(nv)) return ""; var tv = nv.length < n.length && /[A-Za-z]{2}/.test(nv) ? translate(nv) : null; return tv != null ? tv : (dateIn(nv) || v); })).replace(/ {2,}/g, " ").replace(/^ | $/g, "");
      break;
    }
    // a quotation as the page sets it (a customer's words in “ ”): the words inside, in the page's own marks
    if (out == null) { var q = /^([“"«「‘])([\s\S]+?)([”"»」’])$/.exec(n); if (q) { var inner = translate(q[2]); if (inner != null) out = q[1] + inner + q[3]; } }
    // a line the page puts together from two of the catalog's own ("Statement of Information (Form LLC-12): Within 90
    // days of registering, then every two years"), or a paragraph of its sentences: each part, only if every part is
    if (out == null) out = byParts(n);
    cache.set(n, out);
    return out;
  }

  /* ------------------------------ right to left ------------------------------ */
  /* Arabic mirrors the whole page, the way it reads: every stylesheet on it (linked or inline, and any added later, as
     the app's are) is mirrored by RTLCSS (vendor/rtlcss.js, loaded only then): left and right, margins, padding,
     corners, shadows and transforms. The page stays hidden for that moment so it never shows half mirrored, and
     English left on screen (a name, a file) keeps its own direction, so its punctuation stays where it was written. */
  var mirrored = [], rtlOn = false, rtlLib = null, headWatch = null, ltrMarked = [];
  var MIRROR_LIB = window.PLACETTA_RTLCSS || "/vendor/rtlcss.js";
  function loadRtlLib() {
    if (window.PlacettaRtlcss) return Promise.resolve();
    return rtlLib || (rtlLib = new Promise(function (ok, no) { var sc = document.createElement("script"); sc.src = MIRROR_LIB; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); }));
  }
  /** A stylesheet's addresses made absolute, so the mirrored copy (inline, on the page) still finds its fonts and images. */
  function absolute(css, base) {
    return css.replace(/url\(\s*(['"]?)(?!data:|https?:|blob:|#|\/\/)([^'")]+)\1\s*\)/g, function (all, q, u) { try { return "url(" + q + new URL(u, base).href + q + ")"; } catch (e) { return all; } })
      .replace(/@import\s+(['"])(?!https?:|\/\/)([^'"]+)\1/g, function (all, q, u) { try { return "@import " + q + new URL(u, base).href + q; } catch (e) { return all; } });
  }
  var sheetCache = {};
  function mirrorSheet(node) {
    if (!rtlOn || node.__plRtl || node.hasAttribute("data-pl-rtl") || node.hasAttribute("data-no-rtl")) return Promise.resolve();
    var isLink = node.tagName === "LINK";
    if (isLink && (!/stylesheet/i.test(node.rel || "") || !node.href)) return Promise.resolve();
    if (isLink && new URL(node.href, location.href).origin !== location.origin) return Promise.resolve();
    node.__plRtl = true;
    var text = isLink
      ? (sheetCache[node.href] ? Promise.resolve(sheetCache[node.href]) : fetch(node.href, { credentials: "same-origin" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { return (sheetCache[node.href] = t); }))
      : Promise.resolve(node.textContent || "");
    return text.then(function (css) {
      if (!rtlOn || !css || !node.isConnected) { node.__plRtl = false; return; }
      var out;
      try { out = window.PlacettaRtlcss(isLink ? absolute(css, node.href) : css); } catch (e) { node.__plRtl = false; return; }
      var st = document.createElement("style");
      st.setAttribute("data-pl-rtl", "");
      if (node.media && node.media !== "not all") st.media = node.media;
      st.textContent = out;
      node.parentNode.insertBefore(st, node.nextSibling);
      var had = node.getAttribute("media");
      node.setAttribute("media", "not all");      // the original stays in its place, switched off
      mirrored.push([node, st, had]);
    }).catch(function () { node.__plRtl = false; });
  }
  function mirrorAll() {
    var all = document.querySelectorAll('link[rel~="stylesheet"], style');
    var jobs = [];
    for (var i = 0; i < all.length; i++) jobs.push(mirrorSheet(all[i]));
    return Promise.all(jobs);
  }
  function rtlStart() {
    if (rtlOn) return;
    rtlOn = true;
    root.classList.add("pl-rtl-wait");
    var shown = function () { root.classList.remove("pl-rtl-wait"); };
    setTimeout(shown, 2500);                       // never left hidden
    loadRtlLib().then(mirrorAll).then(shown, shown);
    headWatch = new MutationObserver(function (list) {
      if (!window.PlacettaRtlcss) return;
      list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && (n.tagName === "STYLE" || n.tagName === "LINK")) mirrorSheet(n); }); });
    });
    headWatch.observe(document.documentElement, { childList: true, subtree: true });
  }
  function rtlStop() {
    if (!rtlOn) return;
    rtlOn = false;
    if (headWatch) { headWatch.disconnect(); headWatch = null; }
    mirrored.forEach(function (x) { x[1].remove(); if (x[2] == null) x[0].removeAttribute("media"); else x[0].setAttribute("media", x[2]); x[0].__plRtl = false; });
    mirrored = [];
    ltrMarked.forEach(function (el) { if (el.getAttribute("dir") === "auto") el.removeAttribute("dir"); });
    ltrMarked = [];
    root.classList.remove("pl-rtl-wait");
  }
  /* English left on a right-to-left page: its element reads in its own direction (a name, "Good afternoon, Mei."). Only
     an element whose words are all Latin and whose children are words, so no layout is turned around. */
  var INLINE = { B: 1, I: 1, EM: 1, STRONG: 1, SPAN: 1, A: 1, SMALL: 1, CODE: 1, BR: 1, SUP: 1, SUB: 1, MARK: 1, U: 1, ABBR: 1, TIME: 1 };
  var RTL_CHARS = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
  function keepLtr(node) {
    var el = node.parentElement;
    if (!el || el.hasAttribute("dir") || el === document.body) return;
    for (var i = 0; i < el.children.length; i++) if (!INLINE[el.children[i].tagName]) return;
    var t = el.textContent || "";
    if (!/[A-Za-z]{2}/.test(t) || RTL_CHARS.test(t)) return;
    el.setAttribute("dir", "auto"); ltrMarked.push(el);
  }

  /* the picker's look, here so it's the same on every page that shows it (the landing's footer, every other page's) */
  /* Arrows point the way a line is read: in Arabic, Hebrew, Persian and Urdu "back" points right and "next" left. The
     text arrows in translated words turn here; the icons by their drawing, in BASE_CSS below (RTLCSS mirrors a
     stylesheet, not an SVG). */
  function turnArrows(t) { return /[←→]/.test(t) ? t.replace(/[←→]/g, function (a) { return a === "→" ? "←" : "→"; }) : t; }
  var ARROWS = ["M15 18l-6-6 6-6", "M9 18l6-6-6-6", "M9 5l7 7-7 7", "M15 5l-7 7 7 7", "M4 10h11m-4-4 4 4-4 4", "M5 12h14M13 6l6 6-6 6",
    "M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3", "M4 9h10.5a5.5 5.5 0 0 1 0 11H11"];
  var BASE_CSS = [
    "html[dir=rtl] svg:has(" + ARROWS.map(function (d) { return 'path[d="' + d + '"]'; }).join(",") + "){scale:-1 1}",
    "html.pl-rtl-wait body{opacity:0!important}",
    // a script with no italics of its own is never slanted by the browser
    "html:is(:lang(ja),:lang(ko),:lang(ar),:lang(th),:lang(hi),:lang(bn),:lang(mr),:lang(bho),:lang(gu),:lang(ta),:lang(te),:lang(kn),:lang(ml),:lang(am)) body :is(em,i,cite){font-style:normal!important}",
    // where a line may break: Korean between words, Japanese between phrases (as anywhere in Japanese, in a browser that can't tell them:
    // held to its marks, Safari began a line with 、), and room over a letter that carries its vowels and marks above it and below it
    "html:lang(ko) body{word-break:keep-all}",
    "html:lang(ja) :is(h1,h2,h3,button,label){line-break:strict}",
    "html.pl-ph:lang(ja) :is(h1,h2,h3){word-break:keep-all;overflow-wrap:anywhere}",      // the places are in the words (phrases)
    "@supports (word-break:auto-phrase){html:lang(ja) :is(h1,h2,h3,button,label){word-break:auto-phrase}}",
    "html:is(:lang(th),:lang(hi),:lang(bn),:lang(mr),:lang(bho),:lang(gu),:lang(ta),:lang(te),:lang(kn),:lang(ml),:lang(am)) body :is(h1,h2,h3){line-height:1.34!important}",
    "html.pl-said body{overflow-wrap:break-word}",               // a word too long for its place, as German and Finnish make them, turns the line instead of leaving its button
    ".pl-locale{position:relative;font-family:inherit}",
    ".pl-locale-btn{display:inline-flex;align-items:center;gap:10px;height:44px;padding:0 18px 0 16px;border:0;border-radius:999px;background:var(--card,#EDEFF3);color:var(--ink,#0F1B33);font:inherit;font-size:15px;line-height:1;cursor:pointer;transition:background .15s}",
    ".pl-locale-btn:hover{filter:brightness(.97)}",
    ".pl-locale-btn:focus-visible{outline:2px solid var(--ink,#0F1B33);outline-offset:2px}",
    ".pl-locale-btn svg{flex:none;color:var(--ink2,#5B6378)}",
    ".pl-locale-n{font-weight:500}.pl-locale-r{color:var(--muted,#656D7C)}.pl-locale-r:empty{display:none}",
    ".pl-locale-pop{position:fixed;z-index:1000;width:320px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:8px;border-radius:18px;background:#fff;color:#0F1B33;box-shadow:0 1px 2px rgba(15,27,51,.06),0 16px 48px rgba(15,27,51,.16);text-align:start}",
    ".pl-locale-q{display:block;box-sizing:border-box;width:100%;height:40px;margin:0 0 6px;padding:0 14px;border:0;border-radius:12px;background:#F4F5F7;color:#0F1B33;font:inherit;font-size:14.5px;outline:none}",
    ".pl-locale-q:focus{box-shadow:0 0 0 2px rgba(15,27,51,.2)}",
    ".pl-locale-list{position:relative;list-style:none;margin:0;padding:0;max-height:min(340px,52vh);max-height:min(340px,52svh);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}",
    ".pl-locale-list li{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;padding:6px 12px;border-radius:10px;cursor:pointer}",
    ".pl-locale-list li.hi,.pl-locale-list li:hover{background:#F4F5F7}",
    ".pl-locale-list li[aria-selected=true]{font-weight:500}.pl-locale-list li svg{flex:none}",
    ".pl-locale-ln{display:flex;align-items:baseline;flex-wrap:wrap;gap:0 8px;min-width:0;font-size:14.5px;line-height:1.35}",
    ".pl-locale-ln b{font-weight:inherit}.pl-locale-ln span{color:#5B6378}.pl-locale-ln small{flex-basis:100%;font-size:12.5px;color:#9AA1AE}",
    ".pl-locale-none{padding:12px;color:#5B6378;font-size:14px}",
    /* a page without its own place for it: the foot of its footer, on the right, at the footer's own width */
    ".pl-locale-foot{display:flex;flex:0 0 100%;grid-column:1/-1;justify-content:flex-end;box-sizing:border-box;width:100%;margin:0 auto;padding:20px 24px 28px}",
    "@media (max-width:720px){.pl-locale-foot{justify-content:flex-start;padding:16px 20px 24px}}",
    ".pl-locale-in{padding:12px 0 0}",
  ].join("\n");
  (function () { var st = document.createElement("style"); st.setAttribute("data-pl-rtl", ""); st.setAttribute("data-pl-locale", ""); st.textContent = BASE_CSS; (document.head || root).appendChild(st); })();

  // Japanese in Japanese letters. The pages' typefaces name Chinese ones for what Latin ones can't write, and those draw 直, 骨 and 海 the
  // Chinese way: a reader in Tokyo sees at once that nobody there made the page. While it is in Japanese those names stand for the
  // device's own Japanese typefaces, on the page and in what it draws; where it has none of them, they are passed over. The weights
  // are the ones site/fonts/fonts-zh.css has, so on a page that was in Chinese before, the last ones named here are the ones used
  function lettersFor(c) {
    var old = document.querySelector("style[data-pl-letters]"); if (old) old.remove(); if (!/^ja/.test(c || "")) return;
    var LIGHT = ["HiraMinProN-W3", "Hiragino Mincho ProN W3", "YuMincho-Regular", "Yu Mincho", "YuMin-Medium", "NotoSerifJP-Regular", "Noto Serif JP", "NotoSerifCJKjp-Regular", "Noto Serif CJK JP"], BOLD = ["HiraMinProN-W6", "Hiragino Mincho ProN W6", "YuMincho-Demibold", "Yu Mincho Demibold", "YuMin-Demibold", "NotoSerifJP-Bold", "Noto Serif JP Bold", "NotoSerifCJKjp-Bold", "Noto Serif CJK JP Bold"];
    var PLAIN = ["HiraginoSans-W3", "Hiragino Sans W3", "HiraKakuProN-W3", "Hiragino Kaku Gothic ProN W3", "YuGothicUI-Regular", "Yu Gothic UI", "Meiryo", "NotoSansJP-Regular", "Noto Sans JP", "NotoSansCJKjp-Regular", "Noto Sans CJK JP"], STRONG = ["HiraginoSans-W6", "Hiragino Sans W6", "HiraKakuProN-W6", "Hiragino Kaku Gothic ProN W6", "YuGothicUI-Semibold", "Yu Gothic UI Semibold", "Meiryo-Bold", "Meiryo Bold", "NotoSansJP-Bold", "Noto Sans JP Bold", "NotoSansCJKjp-Bold", "Noto Sans CJK JP Bold"];
    var face = function (names, by) { return names.map(function (n) { return [400, 500, 600].map(function (w) { return "@font-face{font-family:'" + n + "';font-style:normal;font-weight:" + w + ";src:" + (w < 600 ? by[0] : by[1]).map(function (f) { return "local('" + f + "')"; }).join(",") + "}"; }).join(""); }).join(""); };
    var st = document.createElement("style"); st.setAttribute("data-pl-letters", ""); st.textContent = face(["Noto Serif SC", "Noto Serif SC Songti", "Songti SC", "STSong"], [LIGHT, BOLD]) + face(["PingFang SC", "Noto Sans SC"], [PLAIN, STRONG]); (document.head || root).appendChild(st);
  }

  /* ---------------------------- the screen ---------------------------- */
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, INPUT: 1, CODE: 1, PRE: 1, KBD: 1, SAMP: 1, SELECT: 0 };
  var ATTRS = ["placeholder", "title", "aria-label", "alt", "aria-description", "aria-roledescription", "aria-placeholder", "data-tip"];
  var texts = [], attrs = [];        // what was translated, so English can be put back: [node, english, translation]
  var tongues = [];                  // elements that say which language they are in now, and what they said before: [element, lang or null]
  var mine = new WeakMap();          // node: its translation, so a change of ours isn't read as the page's
  function skipped(el) {
    for (var e = el; e && e !== document.body; e = e.parentElement) {
      if (SKIP[String(e.nodeName).toUpperCase()] === 1 || e.isContentEditable || e.getAttribute("translate") === "no" || (e.classList && (e.classList.contains("notranslate") || e.classList.contains("pl-locale"))) || e.hasAttribute("data-no-i18n")) return true;
    }
    return false;
  }
  // Japanese breaks a line between phrases, as a person setting type does. Chrome finds them by itself (word-break: auto-phrase); for Safari and
  // Firefox a heading is given the places: after a mark, and before a word that begins in kanji, katakana or a figure when what stands
  // before it ends in kana; and at any word of a name too long for a line. Words are the browser's own (Intl.Segmenter); one without
  // them breaks as it always did
  var PHRASED = !(window.CSS && CSS.supports && CSS.supports("word-break", "auto-phrase")) && !!(window.Intl && Intl.Segmenter), SEG = null;
  function phrases(t) {
    var out = "", last = "", run = 0, HEAD = /^[おご]?[\u30a1-\u30fa\u3400-\u9fff]|^[A-Za-z0-9０-９$＄]/; SEG = SEG || new Intl.Segmenter("ja", { granularity: "word" });
    Array.from(SEG.segment(t)).forEach(function (x) {
      var w = x.segment, mark = /[、。，．！？]$/.test(last) && !/^[、。，．！？」』）\s]/.test(w), word = HEAD.test(w) && !/[おご]$/.test(last) && (/[\u3041-\u3096]$/.test(last) || run + w.length > 9);
      if (out && (mark || word)) { out += "\u200b"; run = 0; }
      out += w; run += w.length; last = w;
    });
    return out;
  }
  function paintText(node) {
    var now = node.data, was = mine.get(node);
    if (was !== undefined && was === now) return;                     // ours, still on screen
    if (!/[A-Za-z]{2}/.test(now)) return;
    var out = translate(now);
    if (out == null) { if (rtlOn) keepLtr(node); return; }
    if (rtlOn) out = turnArrows(out);
    var lead = now.match(/^\s*/)[0], trail = now.match(/\s*$/)[0], text = lead + out + trail;
    if (text === now) return;
    var el = node.parentElement;
    if (PHRASED && /^ja/.test(lang) && el && el.closest("h1,h2,h3") && !el.closest(".sg-n")) { text = phrases(text); root.classList.add("pl-ph"); }
    if (!texts.length) root.classList.add("pl-said");                 // its words are on the page: a picture of English ones gives way (site/landing.css, the sign)
    texts.push([node, now, text]); mine.set(node, text); node.data = text;
    // most pages hold their English in <article lang="en">: words that aren't English any more say so themselves, or a screen reader
    // reads Japanese in an English voice, and the browser breaks its lines anywhere. The article keeps its own: scripts read it
    var says = el && el.closest("[lang]");
    if (says && says !== root && /^en/i.test(says.lang)) { tongues.push([el, el.getAttribute("lang")]); el.lang = lang; }
  }
  function paintAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a);
      if (!v || !/[A-Za-z]{2}/.test(v)) continue;
      var had = mine.get(el) || {};
      if (had[a] === v) continue;
      var out = translate(v);
      if (out == null || out === v) continue;
      attrs.push([el, a, v, out]); had[a] = out; mine.set(el, had); el.setAttribute(a, out);
    }
  }
  // a box people type in: its placeholder, title and label are Placetta's words; what's typed in it never is
  var FIELD = { INPUT: 1, TEXTAREA: 1, SELECT: 1 };
  var fieldOk = function (el) { return FIELD[el.tagName] && !(el.parentElement && skipped(el.parentElement)) && el.getAttribute("translate") !== "no"; };
  // a list's choices are its words too, when each has a value of its own (without one, its words are what it sends). The travel page's pickers
  // draw their own from the list and find a country by its English name, so theirs stay (site/visas-pick.js)
  function field(el) {
    if (!fieldOk(el)) return; paintAttrs(el);
    if (el.tagName === "SELECT" && !el.closest("[data-visa]")) for (var i = 0; i < el.options.length; i++) { var o = el.options[i], t = o.firstChild; if (t && t.nodeType === 3 && o.hasAttribute("value")) paintText(t); }
  }
  function paint(scope) {
    if (!lang || !exact || !scope) return;
    if (scope.nodeType === 3) { if (!skipped(scope.parentElement)) paintText(scope); return; }
    if (scope.nodeType !== 1) return;
    if (FIELD[scope.tagName]) { field(scope); return; }
    if (skipped(scope)) return;
    if (scope.hasAttribute) paintAttrs(scope);
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (n.nodeType === 1 && FIELD[n.tagName]) { field(n); return NodeFilter.FILTER_REJECT; }
        if (n.nodeType === 1 && skipped(n)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    for (var n = w.nextNode(); n; n = w.nextNode()) { if (n.nodeType === 3) paintText(n); else paintAttrs(n); }
  }
  function restore() {
    for (var i = texts.length - 1; i >= 0; i--) { var t = texts[i]; if (t[0].data === t[2]) t[0].data = t[1]; mine.delete(t[0]); }
    for (var j = attrs.length - 1; j >= 0; j--) { var a = attrs[j]; if (a[0].getAttribute(a[1]) === a[3]) a[0].setAttribute(a[1], a[2]); mine.delete(a[0]); }
    for (var k = tongues.length - 1; k >= 0; k--) { var g = tongues[k]; if (g[1] == null) g[0].removeAttribute("lang"); else g[0].setAttribute("lang", g[1]); }
    texts = []; attrs = []; tongues = [];
  }
  // the page draws again (React, the landing's own scripts): what's new is translated before the next frame
  var queue = [], frame = 0, observer = null;
  function watch() {
    if (observer) return;
    observer = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === "childList") for (var j = 0; j < m.addedNodes.length; j++) queue.push(m.addedNodes[j]);
        else if (m.type === "characterData") queue.push(m.target);
        else if (m.type === "attributes") queue.push(m.target);
      }
      if (!frame) frame = requestAnimationFrame(function () { frame = 0; var q = queue; queue = []; for (var k = 0; k < q.length; k++) if (q[k].isConnected) paint(q[k]); });
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function unwatch() { if (observer) { observer.disconnect(); observer = null; } queue = []; }

  // <html lang> and its direction say the picked language, even when the page sets its own (the app writes "en")
  var htmlWatch = new MutationObserver(function () { if (lang && root.lang !== lang) root.lang = lang; var d = RTL[lang] ? "rtl" : "ltr"; if (lang && root.dir !== d) root.dir = d; });

  function start(c) {
    lang = c; missing = new Set(); asked = new Set();
    root.lang = c; root.dir = RTL[c] ? "rtl" : "ltr"; lettersFor(c);
    if (RTL[c]) rtlStart(); else rtlStop();
    htmlWatch.observe(root, { attributes: true, attributeFilter: ["lang", "dir"] });
    root.classList.add("pl-translated");
    return loadCatalog().then(function () { return loadDict(c); }).then(function () { if (lang === c) { paint(document.body); watch(); told(); } }).catch(function (e) { console.warn("Placetta: translations unavailable", e); });
  }
  function stop() {
    lang = null; unwatch(); htmlWatch.disconnect(); restore(); rtlStop();
    root.dir = "ltr"; root.lang = "en"; root.classList.remove("pl-translated", "pl-said", "pl-ph"); lettersFor("");      // the page's own words are English while another language stands over them; Chinese says so itself, next
    told();
  }

  /** Whether this page is ready in a language: of the lines on it, nine in ten have a translation. */
  function ready(c) {
    var json = function (u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
    return Promise.all([loadCatalog(), json(API + "?lang=" + encodeURIComponent(c))]).then(function (r) {
      var made = (r[1] && r[1].t) || {}, hand = byHand(c), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), all = 0, have = 0;
      for (var n = w.nextNode(); n; n = w.nextNode()) { var t = norm(n.data), k = /[A-Za-z]{2}/.test(t) && exact.get(t); if (k && n.parentElement && !n.parentElement.closest("script,style,[translate=no]")) { all++; if (made[k] || hand[k]) have++; } }
      return all > 20 && have / all >= .9;
    }).catch(function () { return false; });
  }
  /** Opens the page in the language guessed for it, unless one is picked meanwhile. */
  function begin(c) {
    if (lang || byCode(get(KEY))) return;
    try { sessionStorage.setItem(NOW, c); } catch (e) { /* storage off: this page alone */ }
    start(c); pickers.forEach(function (p) { p.update(); });
  }

  /** Picks a language: the page's own English or Chinese, or one of the 32 translated here. Says so to the page
   *  ("placetta:lang", with the screens' language, en or zh), which switches its words (the landing's setLang, the app's). */
  function set(code) {
    if (!byCode(code)) return;
    put(KEY, code);
    var ui = /^zh/.test(code) ? "zh" : "en";
    put("placetta-lang", ui);
    if (ui === "zh") put("placetta-zh-script", code === "zh-TW" ? "hant" : "hans");
    if (ours(code)) { if (lang !== code) { if (lang) stop(); start(code); } }
    else if (lang) stop();
    document.dispatchEvent(new CustomEvent("placetta:lang", { detail: { code: code, ui: ui } }));
    if (ui === "zh") { var H = window.PlacettaHant; if (code === "zh-TW" && H && H.apply) H.apply(); }
    pickers.forEach(function (p) { p.update(); });
  }
  /** The page's own English, 中文, 简 or 繁 button was pressed: that wins over a translated language. */
  function fromPage(ui, script) {
    if (lang) stop();
    put(KEY, ui === "zh" ? ((script || get("placetta-zh-script")) === "hant" ? "zh-TW" : "zh-CN") : "en-US");
    pickers.forEach(function (p) { p.update(); });
  }
  // every page's EN / 中文 / 简 / 繁 buttons carry data-lang (the website's header, the app's sign-in, Partner, Trust):
  // heard before the page's own handler, so the page switches with nothing translated over it
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("[data-lang]");
    if (!b || b.closest(".pl-locale")) return;
    var ui = b.getAttribute("data-lang");
    if (ui === "en" || ui === "zh") fromPage(ui, b.getAttribute("data-script") || (ui === "zh" ? "hans" : ""));
  }, true);

  /* ------------------------------ the picker ------------------------------ */
  var pickers = [];
  var GLOBE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.7 3.9 5.7 3.9 9s-1.3 6.3-3.9 9c-2.6-2.7-3.9-5.7-3.9-9S9.4 5.7 12 3z"/></svg>';
  var CHECK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  /** "English (United States)" as its name and its region, the way the button shows them. */
  var parts = function (l) { var m = /^(.*?)\s*[(（](.*)[)）]$/.exec(l.native); return m ? [m[1], m[2]] : [l.native, ""]; };
  var h = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  function mount(el) {
    if (!el || el.__plLocale) return;
    el.__plLocale = true;
    el.classList.add("pl-locale");
    el.setAttribute("translate", "no");
    el.innerHTML = '<button type="button" class="pl-locale-btn" aria-haspopup="listbox" aria-expanded="false">' + GLOBE + '<span class="pl-locale-n"></span> <span class="pl-locale-r"></span></button>' +
      '<div class="pl-locale-pop" hidden><input type="search" class="pl-locale-q" autocomplete="off" spellcheck="false"><ul role="listbox" class="pl-locale-list"></ul></div>';
    var btn = el.querySelector(".pl-locale-btn"), pop = el.querySelector(".pl-locale-pop"), q = el.querySelector(".pl-locale-q"), list = el.querySelector(".pl-locale-list");
    var hi = 0, shown = LANGS;
    var zhUi = function () { return /^zh/.test(current()); };
    // its own Chinese in the page's script: a page published in Traditional (data-zh-script="hant") converts nothing
    // while it loads (site/hant.js), so these three labels are written in Traditional there
    var tw = function () { return current() === "zh-TW" || root.getAttribute("data-zh-script") === "hant"; };
    function update() {
      var l = byCode(current()) || byCode("en-US"), p = parts(l);
      el.querySelector(".pl-locale-n").textContent = p[0];
      el.querySelector(".pl-locale-r").textContent = p[1];
      // the name starts with what the button shows ("English United States"), so someone who says what they see
      // to voice control names it (WCAG 2.5.3; Lighthouse flagged "Language: English (United States)" on every page)
      btn.setAttribute("aria-label", (zhUi() ? (tw() ? "語言：" : "语言：") : "Language: ") + p[0] + (p[1] ? " " + p[1] : ""));
      q.placeholder = zhUi() ? (tw() ? "搜索語言" : "搜索语言") : "Search languages";
      q.setAttribute("aria-label", q.placeholder);
      list.setAttribute("aria-label", zhUi() ? (tw() ? "語言" : "语言") : "Languages");
    }
    function draw() {
      var term = q.value.trim().toLowerCase(), cur = current();
      shown = LANGS.filter(function (l) { return !term || (l.native + " " + l.en + " " + l.code).toLowerCase().indexOf(term) >= 0; });
      if (hi >= shown.length) hi = Math.max(0, shown.length - 1);
      list.innerHTML = shown.map(function (l, i) {
        var p = parts(l);
        return '<li role="option" id="pl-l-' + h(l.code) + '" data-code="' + h(l.code) + '" aria-selected="' + (l.code === cur) + '"' + (i === hi ? ' class="hi"' : "") + ' lang="' + h(l.code) + '" dir="auto">' +
          '<span class="pl-locale-ln"><b>' + h(p[0]) + "</b>" + (p[1] ? "<span>" + h(p[1]) + "</span>" : "") + (l.native !== l.en ? '<small lang="en">' + h(l.en) + "</small>" : "") + "</span>" + (l.code === cur ? CHECK : "") + "</li>";
      }).join("") || '<li class="pl-locale-none" role="presentation">' + (zhUi() ? (tw() ? "沒有匹配的語言" : "没有匹配的语言") : "No language matches") + "</li>";
      var on = list.querySelector(".hi");
      if (!on) return;
      q.setAttribute("aria-activedescendant", on.id);
      // the list scrolls to the highlighted language, never the page (scrollIntoView would move the window too)
      if (on.offsetTop < list.scrollTop) list.scrollTop = on.offsetTop;
      else if (on.offsetTop + on.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = on.offsetTop + on.offsetHeight - list.clientHeight;
    }
    function open() {
      pop.hidden = false; btn.setAttribute("aria-expanded", "true"); q.value = "";
      hi = Math.max(0, LANGS.findIndex(function (l) { return l.code === current(); }));
      draw(); q.focus({ preventScroll: true });
      var keep = scrollY; hand = 0;
      place();
      draw();
      if (scrollY !== keep) scrollTo(scrollX, keep);
      setTimeout(function () { document.addEventListener("pointerdown", outside, true); }, 0);
      from = at;
    }
    /** The list floats over the page (position: fixed), so a footer that clips what overflows it can't cut it: under
     *  the button, or above it when there's more room there, its right edge on the button's, and as tall as that room
     *  allows (a phone). */
    function place() {
      list.style.maxHeight = "";
      var r = btn.getBoundingClientRect(), gap = 8, edge = 12;
      var below = innerHeight - r.bottom - gap - edge, above = r.top - gap - edge, need = pop.offsetHeight;
      var up = below < need && above > below, room = up ? above : below;
      if (room < need) list.style.maxHeight = Math.max(140, room - (pop.offsetHeight - list.offsetHeight)) + "px";
      var w = pop.offsetWidth, rtl = document.documentElement.dir === "rtl";
      var left = rtl ? r.left : r.right - w;
      left = Math.max(edge, Math.min(left, innerWidth - w - edge));
      pop.style.left = left + "px";
      pop.style.top = up ? "" : (r.bottom + gap) + "px";
      pop.style.bottom = up ? (innerHeight - r.top + gap) + "px" : "";
      el.classList.toggle("up", up);
      at = r.top;
    }
    var at = 0, from = 0, hand = 0;   // where the button was on the screen when the list was last placed, and opened; when a person last moved the page
    function close(back) { pop.hidden = true; btn.setAttribute("aria-expanded", "false"); document.removeEventListener("pointerdown", outside, true); if (back) btn.focus(); }
    function outside(e) { if (!el.contains(e.target)) close(false); }
    // the page is moved under a floating list by a person: it closes, as a menu does. When the page moves by itself (a part
    // above gets its real height, and scrollY changes with it) nobody closed anything: the button is held where it was and
    // the list stays by it (2026-12-31: on a slow machine the list opened and shut by itself)
    "wheel touchmove keydown".split(" ").forEach(function (t) { addEventListener(t, function (e) { if (t !== "keydown" || /^Page/.test(e.key)) hand = Date.now(); }, { passive: true, capture: true }); });
    addEventListener("scroll", function () {
      if (pop.hidden) return;
      var top = btn.getBoundingClientRect().top;
      if (Date.now() - hand < 1500 ? Math.abs(top - from) > 40 : top > innerHeight || top < -40) close(false); else place();
    }, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(function () {
      if (pop.hidden) return;
      var d = btn.getBoundingClientRect().top - at;
      if (Math.abs(d) > 1 && Date.now() - hand > 1500) scrollBy({ top: d, behavior: "instant" });
      place();
    }).observe(document.body);
    addEventListener("resize", function () { if (!pop.hidden) place(); });
    function choose(code) { close(true); if (code !== current()) set(code); }
    btn.addEventListener("click", function () { if (pop.hidden) open(); else close(true); });
    q.addEventListener("input", function () { hi = 0; draw(); });
    q.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); hi = Math.min(shown.length - 1, hi + 1); draw(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); hi = Math.max(0, hi - 1); draw(); }
      else if (e.key === "Home") { e.preventDefault(); hi = 0; draw(); }
      else if (e.key === "End") { e.preventDefault(); hi = shown.length - 1; draw(); }
      else if (e.key === "Enter") { e.preventDefault(); if (shown[hi]) choose(shown[hi].code); }
      else if (e.key === "Escape") { e.preventDefault(); close(true); }
    });
    list.addEventListener("click", function (e) { var li = e.target.closest && e.target.closest("li[data-code]"); if (li) choose(li.getAttribute("data-code")); });
    var p = { update: update };
    pickers.push(p);
    update();
    return p;
  }

  window.PlacettaLocale = { LANGS: LANGS, current: current, set: set, fromPage: fromPage, mount: mount, translate: function (s) { return translate(s); }, ready: function () { return loadCatalog(); }, active: function () { return lang; }, phrases: function (s) { return phrases(s); }, used: function () { return Array.from(used); } };

  // the picked language, from the first paint
  function boot() {
    var c = current(), g = guessed();
    if (ours(c)) start(c);
    // the game's own lines are written for these languages, so it opens in them at once
    else if (g && root.hasAttribute("data-speak-guest") && OWN.indexOf(g) >= 0) begin(g);
    else if (g) ready(g).then(function (yes) { if (yes) begin(g); });
    var els = document.querySelectorAll("[data-locale-picker]");
    // a page with no place of its own for the picker (About, Help, the guides, the legal pages): the foot of its footer
    if (!els.length && !document.querySelector("[data-no-locale-picker]")) {
      var foot = document.querySelector("body > footer, footer.site, footer");
      // in the footer's own column where it has one, so the page's last line ends on the edge its first line does: it hung at the
      // window's edge, 336px outside the page on a wide screen
      if (foot && !foot.closest("#root")) {
        var col = foot.querySelector(":scope > .lw, :scope > .wrap, :scope > .ctr"), d = document.createElement("div"); d.className = col ? "pl-locale-foot pl-locale-in" : "pl-locale-foot"; var m = document.createElement("div"); m.setAttribute("data-locale-picker", ""); d.appendChild(m); (col || foot).appendChild(d); els = [m];
      }
    }
    for (var i = 0; i < els.length; i++) mount(els[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
