/* Placetta Visas (site/visas.html): the two fields of the search, Passport and Going to, as Anthropic's and Airbnb's
   dropdowns are: a panel that opens under the field, a search at its top, the likely answers first with a 3D icon, then
   every country, typed or arrowed through. The native <select>s stay in the page as the source of truth (site/visas.js
   reads them and the build writes them); this only draws over them and sets them, so the page works without it.

   Going to opens on the places travelers holding your passport go most this season. The founder's research (Dec 20,
   2026): outbound tables by market (UK ONS, Statistics Canada, JNTO, India's Ministry of Tourism, Statista and others)
   and seasonal lists for the world, the United States and China. Only the order is used; no number is shown.
   Icons: Microsoft's Fluent Emoji 3D (MIT, site/img/visas/LICENSE), one per country, chosen for the place. */
(() => {
  const cards = [...document.querySelectorAll("[data-visa]")];
  if (!cards.length) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // the countries with an icon of their own (site/img/visas/i-xx.webp); the rest show their flag
  const ICON = new Set("ae al ar at au aw be bg br bs bz ca ch cl cn co cr cu cw cy cz de dk do eg es fi fr gb gr gt hk hr hu id ie in is it jm jo jp ke kh kr ky la lk lu ma md mn mu mv mx my nl no np nz pe ph pl pt qa ro ru sa se sg th tn tr tw tz ua us vn za".split(" "));
  const NO_FLAG = { TW: 1 };   // as site/visas.js: no flag for Taiwan, so the page reads the same in mainland China
  const pic = code => {
    const c = code === "MAC" ? "mo" : code.toLowerCase();
    if (ICON.has(c)) return `<img class="vp-i" src="/img/visas/i-${c}.webp" alt="" width="32" height="32" loading="lazy" decoding="async">`;
    if (NO_FLAG[code]) return `<span class="vp-i vp-none" aria-hidden="true"></span>`;
    return `<span class="vp-i vp-fl"><img src="/img/flags/s/${c}.webp" alt="" width="24" height="18" loading="lazy" decoding="async"></span>`;
  };

  const L = s => s.split(" ");
  const WORLD = {
    spring: L("JP FR ES IT US GB NL TR KR GR PT MA EG MX CN DE TH TW JO PE"),
    summer: L("FR ES IT US TR GR GB DE HR PT CA MX NL AT CH PL SE NO IS ID"),
    fall: L("FR ES IT US JP DE GB TR KR CN PT GR CZ AT HU VN MA IN CA AR"),
    winter: L("TH MX AE ES FR CH AT JP US DO VN SG MY MV AU BR EG SA CR IS"),
  };
  const BY_SEASON = {
    US: { spring: L("MX CA GB IT FR DO JP ES BS CR JM AW TC IE NL DE GR CO PE PT"), summer: L("MX CA GB IT FR ES DE GR IE JP DO NL CH PT HR IS NO KR CR"),
      fall: L("MX CA GB IT FR ES DE JP GR PT IE IN CO DO CH AT CZ AR CL KR"), winter: L("MX CA DO JM BS CR GB AW TC CO IN JP FR IT DE CH KY BZ LC BR") },
    CN: { spring: L("JP KR TH VN SG MY ID US IT FR GB AU AE KH LA ES DE NL MV EG"), summer: L("JP KR TH VN MY SG US GB IT FR ID AU DE CH RU ES NO MV AE CA"),
      fall: L("JP KR TH VN SG MY AU US ID IT FR GB RU AE ES DE EG KH LA NZ"), winter: L("TH JP KR VN SG MY ID AU NZ MV AE US RU CH IS FI PH KH EG GB") },
  };
  const ALL_YEAR = {
    DE: "IT ES AT NL FR GR TR PL CH DK HR GB PT CZ US EG SE BE HU NO", GB: "ES FR IT TR US GR PT IE NL DE PL AE CH CY HR AT IN TH CA MA",
    FR: "ES IT BE GB PT DE MA TN GR CH US NL EG CA HR TR IE MU DO TH", IT: "ES FR DE GB GR AT CH HR US PT NL EG TR SI AL BE PL CZ MA RO",
    NL: "DE FR ES BE IT AT GB GR PT TR CH US HR DK SE CZ PL EG CW NO", ES: "FR PT IT GB DE MA AD NL US GR CH BE IE TR MX CO AR AT PL JP",
    SE: "ES DK NO FI DE GR IT GB FR TR PL PT US HR TH AT NL CH CY EE", BE: "FR ES NL IT DE GB PT AT GR CH LU TR US MA HR EG PL TN IE SE",
    AT: "IT DE HR ES GR HU SI CZ CH FR TR GB NL SK PT US EG PL BE BA", UA: "PL RO HU MD SK DE TR CZ BG IT ES AT EG GR GB FR NL LT US HR",
    PL: "DE IT HR GR ES GB CZ TR EG FR AT SK NL BG NO PT HU SE US AL", IN: "AE SA US TH SG GB QA CA KW OM MY AU VN ID LK BH DE FR NP JP",
    KR: "JP VN CN TH US PH TW SG ID MY AU ES IT FR DE GB CA CH AT MN", TW: "JP CN KR VN TH US SG MY ID PH AU IT FR DE GB CA KH NZ AT CH",
    JP: "KR US TW CN TH VN SG PH AU ID MY FR IT GB DE CA ES IN CH AE", CA: "US MX GB FR DO CU IT ES DE CR PT JP JM IN NL GR IE AU CH KR",
    SA: "BH AE KW QA EG JO TR OM GB ID IN MY TH FR US ES IT MA DE CH", MX: "US CA ES CO FR IT GB GT DE CR AR BR PE JP CL NL CU DO CH BZ",
  };
  const PASSPORTS = L("US CN IN GB CA AU DE FR KR JP MX PH BR");
  const SHOW = 8;
  const season = (m => m < 2 || m === 11 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "fall")(new Date().getMonth());

  const W = {
    en: { search: "Search countries", searchTo: "Search destinations", searchFrom: "Search passports", pass: "Common passports", all: "All countries and territories", none: "No country matches “{q}”",
      pop: "Popular this {s}", popFrom: "Popular from {c} this {s}", popYear: "Popular with travelers from {c}", close: "Close",
      s: { spring: "spring", summer: "summer", fall: "fall", winter: "winter" }, choose: "Choose" },
    zh: { search: "搜索国家或地区", searchTo: "搜索目的地", searchFrom: "搜索护照所属国家或地区", pass: "常见护照", all: "所有国家和地区", none: "没有找到“{q}”",
      pop: "{s}热门目的地", popFrom: "{c}旅客{s}热门", popYear: "{c}旅客热门目的地", close: "关闭",
      s: { spring: "春季", summer: "夏季", fall: "秋季", winter: "冬季" }, choose: "选择" },
  };
  // English names, so a search typed in English finds a country on the Chinese page too
  const EN = {};
  for (const o of cards[0].querySelector("[data-to]").options) if (o.value) EN[o.value] = o.textContent;

  let open = null;   // { seg, sel, btn, pop, input, list, items, at }
  let uid = 0;

  function fields(card) { return [card.querySelector("[data-from]"), card.querySelector("[data-to]")]; }
  function langOf(card) { return +card.dataset.l ? "zh" : "en"; }

  function label(sel) {
    const btn = sel._vpBtn, o = sel.selectedOptions[0], has = !!(o && o.value);
    btn.querySelector(".vp-v").innerHTML = has ? `${pic(o.value)}<span class="vp-t">${esc(o.textContent)}</span>` : `<span class="vp-t vp-ph">${esc(sel.options[0].textContent)}</span>`;
    btn.classList.toggle("vp-set", has);
    btn.setAttribute("aria-label", btn.dataset.name + ": " + (has ? o.textContent : sel.options[0].textContent));
  }
  function sync(card) { for (const s of fields(card)) if (s && s._vpBtn) label(s); }
  window.vzPickSync = c => (c ? sync(c) : cards.forEach(sync));

  function suggest(sel, lang) {
    const card = sel.closest("[data-visa]"), w = W[lang];
    if (sel.matches("[data-from]")) {
      const guess = String((navigator.language || "").split("-")[1] || "").toUpperCase();
      const codes = [...new Set([guess, ...PASSPORTS])].filter(c => c && has(sel, c));
      return { head: w.pass, codes };
    }
    const from = card.querySelector("[data-from]").value, name = from && card.querySelector(`[data-from] option[value="${from}"]`)?.textContent;
    let codes, head;
    if (BY_SEASON[from]) { codes = BY_SEASON[from][season]; head = w.popFrom.replace("{c}", name).replace("{s}", w.s[season]); }
    else if (ALL_YEAR[from]) { codes = L(ALL_YEAR[from]); head = w.popYear.replace("{c}", name); }
    else { codes = WORLD[season]; head = w.pop.replace("{s}", w.s[season]); }
    return { head, codes: codes.filter(c => c !== from && has(sel, c)).slice(0, SHOW) };
  }
  const has = (sel, c) => !!sel.querySelector(`option[value="${c}"]`);

  function rows(sel, q, lang) {
    const w = W[lang], opts = [...sel.options].filter(o => o.value), cur = sel.value;
    const row = (o, i) => `<li role="option" id="vp${uid}-${i}" data-v="${o.value}" aria-selected="${o.value === cur}">${pic(o.value)}<span class="vp-n">${esc(o.textContent)}</span>${o.value === cur ? '<svg class="vp-ok" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ""}</li>`;
    const head = t => `<li class="vp-h" role="presentation">${esc(t)}</li>`;
    let i = 0, html = "";
    const term = fold(q.trim());
    if (!term) {
      const s = suggest(sel, lang), byCode = Object.fromEntries(opts.map(o => [o.value, o]));
      if (s.codes.length) html += head(s.head) + s.codes.map(c => row(byCode[c], i++)).join("");
      html += head(w.all) + opts.map(o => row(o, i++)).join("");
      return html;
    }
    const score = o => {
      const names = [o.textContent, EN[o.value] || ""].map(fold);
      if (fold(o.value) === term) return 0;
      if (names.some(n => n.startsWith(term))) return 1;
      if (names.some(n => n.split(/[\s,()-]+/).some(p => p.startsWith(term)))) return 2;
      if (names.some(n => n.includes(term))) return 3;
      return 9;
    };
    const hits = opts.map(o => [score(o), o]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]);
    if (!hits.length) return `<li class="vp-empty" role="presentation">${esc(w.none.replace("{q}", q.trim()))}</li>`;
    return hits.map(([, o]) => row(o, i++)).join("");
  }

  function paint() {
    const o = open, lang = langOf(o.sel.closest("[data-visa]"));
    o.list.innerHTML = rows(o.sel, o.input.value, lang);
    o.items = [...o.list.querySelectorAll("[role=option]")];
    const first = o.input.value.trim() ? 0 : -1;
    move(first, true);
  }
  function move(i, quiet) {
    const o = open;
    for (const x of o.items) x.classList.remove("vp-at");
    o.at = Math.max(-1, Math.min(i, o.items.length - 1));
    const x = o.items[o.at];
    if (x) { x.classList.add("vp-at"); o.input.setAttribute("aria-activedescendant", x.id); if (!quiet) x.scrollIntoView({ block: "nearest" }); }
    else { o.input.removeAttribute("aria-activedescendant"); if (!quiet) o.list.scrollTop = 0; }
  }
  function close(back) {
    if (!open) return;
    const o = open; open = null;
    o.pop.hidden = true; o.btn.setAttribute("aria-expanded", "false"); o.seg.classList.remove("vp-on");
    document.documentElement.classList.remove("vp-lock");
    if (back) o.btn.focus({ preventScroll: true });
  }
  function pick(v) {
    const o = open, sel = o.sel, card = sel.closest("[data-visa]");
    close(true);
    if (sel.value !== v) { sel.value = v; sel.dispatchEvent(new Event("change", { bubbles: true })); }
    label(sel);
    // Airbnb's order: a passport chosen with nowhere to go yet opens Going to
    const to = card.querySelector("[data-to]");
    if (sel !== to && !to.value) setTimeout(() => show(to), 0);
  }
  function show(sel, typed) {
    if (open && open.sel === sel) return;
    close();
    const seg = sel.closest(".vz-seg"), btn = sel._vpBtn, pop = sel._vpPop;
    const input = pop.querySelector("input"), list = pop.querySelector("[role=listbox]");
    open = { seg, sel, btn, pop, input, list, items: [], at: -1 };
    uid++;
    input.value = typed || "";
    pop.hidden = false; place(); btn.setAttribute("aria-expanded", "true"); seg.classList.add("vp-on");
    if (matchMedia("(max-width:699px)").matches) document.documentElement.classList.add("vp-lock");
    paint();
    const cur = open.items.find(x => x.getAttribute("aria-selected") === "true");
    if (!typed && cur) { list.scrollTop = Math.max(0, cur.offsetTop - list.clientHeight / 2); }
    else list.scrollTop = 0;
    input.focus({ preventScroll: true });
  }
  // the panel lives in <body>, so the sky's rounded frame doesn't clip it; it sits under its field, inside the page
  function place() {
    if (!open || matchMedia("(max-width:699px)").matches) return;
    const r = open.seg.getBoundingClientRect(), wd = open.pop.offsetWidth, vw = document.documentElement.clientWidth;
    const base = open.pop.offsetParent ? open.pop.offsetParent.getBoundingClientRect() : { left: -scrollX, top: -scrollY };
    open.pop.style.left = Math.max(16, Math.min(r.left, vw - wd - 16)) - base.left + "px";
    open.pop.style.top = r.bottom + 12 - base.top + "px";
  }
  addEventListener("resize", place);
  window.vzPickOpen = sel => { if (sel && sel._vpBtn) { show(sel); return true; } return false; };

  for (const card of cards) {
    const lang = langOf(card), w = W[lang];
    for (const sel of fields(card)) {
      if (!sel) continue;
      const seg = sel.closest(".vz-seg"), name = seg.querySelector(":scope>span").textContent;
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "vp-b";
      btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false");
      btn.innerHTML = `<span class="vp-v"></span><svg class="vp-c" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      btn.dataset.name = name; btn.dataset.for = sel.name;   // "from" or "to", as the select it stands for
      sel.before(btn);
      sel.classList.add("vp-sr"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
      sel.addEventListener("focus", () => btn.focus({ preventScroll: true }));
      sel.addEventListener("change", () => label(sel));
      const lid = `vpl-${lang}-${sel.name}`, ph = sel.matches("[data-to]") ? w.searchTo : w.searchFrom;
      const pop = document.createElement("div");
      pop.className = "vp-pop"; pop.hidden = true; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", name);
      pop.innerHTML = `<div class="vp-top"><label class="vp-s"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="5.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13.2 13.2L17 17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><input type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${lid}" aria-label="${esc(ph)}" placeholder="${esc(ph)}" autocomplete="off" spellcheck="false" enterkeyhint="go"></label><button type="button" class="vp-x" aria-label="${esc(w.close)}"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button></div><ul class="vp-l" role="listbox" id="${lid}" aria-label="${esc(name)}"></ul>`;
      pop.lang = lang === "zh" ? "zh-CN" : "en";
      card.closest(".gv").append(pop);
      sel._vpBtn = btn; sel._vpPop = pop;
      label(sel);

      btn.addEventListener("click", e => { e.preventDefault(); open && open.sel === sel ? close(true) : show(sel); });
      btn.addEventListener("keydown", e => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(sel); }
        else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && e.key !== " ") { e.preventDefault(); show(sel, e.key); }
      });
      const input = pop.querySelector("input");
      input.addEventListener("input", paint);
      input.addEventListener("keydown", e => {
        const o = open; if (!o) return;
        if (e.key === "ArrowDown") { e.preventDefault(); move(o.at + 1); }
        else if (e.key === "ArrowUp") { e.preventDefault(); move(o.at - 1); }
        else if (e.key === "Home" && e.ctrlKey) { e.preventDefault(); move(0); }
        else if (e.key === "End" && e.ctrlKey) { e.preventDefault(); move(o.items.length - 1); }
        else if (e.key === "Enter") { e.preventDefault(); const x = o.items[o.at < 0 ? 0 : o.at]; if (x) pick(x.dataset.v); }
        else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
        else if (e.key === "Tab") close();
      });
      pop.querySelector(".vp-x").addEventListener("click", () => close(true));
      pop.addEventListener("mousedown", e => { if (!e.target.closest("input")) e.preventDefault(); });   // keep the search focused
      pop.addEventListener("click", e => { const x = e.target.closest("[role=option]"); if (x) pick(x.dataset.v); });
      pop.addEventListener("mousemove", e => { const x = e.target.closest("[role=option]"); if (x && open) { const i = open.items.indexOf(x); if (i !== open.at) move(i, true); } });
    }
  }
  document.addEventListener("pointerdown", e => { if (open && !open.pop.contains(e.target) && !open.btn.contains(e.target)) close(); });
  addEventListener("resize", () => { if (open && !matchMedia("(max-width:699px)").matches) document.documentElement.classList.remove("vp-lock"); });
  // the page's language switch hides one card and shows the other
  new MutationObserver(() => { if (open && !open.btn.offsetParent) close(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
