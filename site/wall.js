/* The wall of forms (Dec 24): every government form in Placetta's library whose own sentence on the agency's page is
   current today, one small sheet each, and one sheet beside it at reading size. What a visitor can do: sweep across the
   wall, search it, or press Next; whatever is under the finger is what the sheet shows, with the page to check it on.

   The counts, the words and the first sheet are in the page's own markup (scripts/seo/wall.mjs, from the guides'
   plan/wall.json), so the section says everything without this script. The rows come from /guides/plan/wall-<lang>.json,
   115 KB, asked for only when the wall is about to come on screen. Used by the landing page and /why.

   Drawing: the wall is one canvas. Sheets near the focus are spread apart and enlarged (a fisheye), the rest are drawn
   from one small picture a color, and nothing is drawn while the wall is off screen, the tab is hidden or nothing moves.
   Every size and position is clamped where it's computed (docs/LESSONS.md, 2026-11: canvas math). */
(() => {
  const root = document.querySelector("[data-wall]"); if (!root) return;
  // Keys are quoted so the catalog of the site's English (scripts/i18n-catalog.mjs) reads them for the other languages.
  const WORDS = {
    en: {
      "h": "{n} government forms.<br><em>Check any one.</em>",
      "sub": "Odelia doesn't guess a rule. Every form here carries the agency's own sentence, read again on {d}.",
      "bands": ["Federal", "States", "Local", "Hong Kong, Macau, China", "World"],
      "find": "A store and city, or any license", "findl": "Find a form",
      "read": "Read it on {h}", "seen": "Read {d}", "fee": "Fee", "next": "Next form", "how": "How to file it",
      "found": "{n} forms", "found1": "1 form", "none": "No form by that name yet. Try a place, or one word.",
      "aria": "A wall of {n} small sheets, one for each government form", "src": "{a} agencies, {s} official websites.", "onto": "Inside the Permission Ontology",
      "store": "<b>{n} of {t}</b> for a {k} in {c}.", "some": "<b>{n} forms</b> for a {k} in {c}.", "go": "Have Odelia file them", "try": "{k} in {c}",
    },
    zh: {
      "h": "{n} 张官方表格，<br><em>张张都能核对。</em>",
      "sub": "Odelia 从不猜规定。这里的每张表格，都附有机构官网的原文，{d}刚刚重读。",
      "bands": ["联邦", "各州", "县市", "香港、澳门、内地", "其他国家"],
      "find": "您的店和城市，或任何执照", "findl": "查一张表格",
      "read": "到 {h} 核对原文", "seen": "{d}已读", "fee": "规费", "next": "下一张", "how": "怎么办理",
      "found": "{n} 张", "found1": "1 张", "none": "暂时没有这个名称的表格。试试地名，或只输入一个词。",
      "aria": "一面由 {n} 张小表格组成的墙，每张对应一份官方表格", "src": "{a} 个机构，{s} 个官方网站。", "onto": "走进准入本体",
      "store": "在{c}开{k}，<b>{t} 张里只需这 {n} 张</b>。", "some": "在{c}开{k}，需要 <b>{n} 张</b>。", "go": "交给 Odelia 办理", "try": "在{c}开{k}",
    },
  };
  // the forms the sheet opens on by itself, one after another: ordinary shops, and a few nobody expects to exist
  const FIRST = ["sf-sign", "hk-fehd-siu-mei-lo-mei-shop", "ttb-brewer", "dk-cph-udeservering", "chi-sidewalk-cafe", "hk-fehd-rfp-raw-oysters-meat", "ca-abc", "nl-terras", "mac-iam-public-area", "fda-5066", "ch-be-gastro", "hk-fehd-marine-restaurant", "wa-lcb", "visa-eg-evisa", "dal-sign", "fr-licence"];
  // a sheet's color, its folded corner, its lines: federal, states, counties and cities, greater China, the world
  const INK = [["#F6E09A", "#E2C35A", "#CDAA3A"], ["#BFDDF0", "#8FC0DF", "#6FA8CC"], ["#C4DCD0", "#93BDA9", "#74A58D"], ["#F6CDB8", "#E8A688", "#D88C6A"], ["#D6CEEE", "#B2A4DC", "#9685CA"]];
  const $ = s => root.querySelector(s), box = $("[data-wall-box]"), cv = box && box.querySelector("canvas"), od = $("[data-wall-od]"), sheet = $("[data-sheet]"), find = $("[data-find]"), said = $("[data-found]");
  if (!cv || !cv.getContext || !sheet) return;
  const g = cv.getContext("2d"), RM = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a, b) => (v > a ? (v < b ? v : b) : a), ease = p => 1 - Math.pow(1 - clamp(p, 0, 1), 3);
  const zh = () => /^zh/i.test(document.documentElement.lang), hant = () => /hant/i.test(document.documentElement.lang) || /^\/zh-hant(\/|$)/.test(location.pathname), W = () => WORDS[zh() ? "zh" : "en"];
  const put = (s, o) => Object.keys(o).reduce((x, k) => x.split("{" + k + "}").join(o[k]), s), num = n => n.toLocaleString("en-US");
  const day = d => { const x = new Date(d + "T12:00:00Z"); return zh() ? `${x.getUTCMonth() + 1} 月 ${x.getUTCDate()} 日` : x.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" }); };
  const track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event, ts: Date.now() }, more)); } catch { /* counting never stops the page */ } };
  const bands = root.dataset.bands.split(",").map(Number), N = bands.reduce((a, b) => a + b, 0), bandOf = i => { let b = 0; for (let n = bands[0]; i >= n && b < 4; n += bands[++b]); return b; };

  /* ---- the wall's own measures */
  let cw = 0, ch = 0, dpr = 1, cols = 1, rows = 1, tw = 10, th = 13, gap = 3, pics = [];
  const at = i => [(Math.floor(i / rows) + .5) * (tw + gap) - gap / 2, (i % rows + .5) * (th + gap) - gap / 2];
  function pic(b) {   // one sheet, drawn once at the size it's magnified to
    const s = dpr * 3.2, c = document.createElement("canvas"); c.width = Math.ceil(tw * s); c.height = Math.ceil(th * s);
    const x = c.getContext("2d"), w = c.width, h = c.height, r = w * .1, f = w * .3, [bg, fold, line] = INK[b];
    x.fillStyle = bg; x.beginPath(); x.moveTo(r, 0); x.lineTo(w - f, 0); x.lineTo(w, f); x.lineTo(w, h - r); x.quadraticCurveTo(w, h, w - r, h); x.lineTo(r, h); x.quadraticCurveTo(0, h, 0, h - r); x.lineTo(0, r); x.quadraticCurveTo(0, 0, r, 0); x.fill();
    x.fillStyle = fold; x.beginPath(); x.moveTo(w - f, 0); x.lineTo(w, f); x.lineTo(w - f + r * .6, f); x.quadraticCurveTo(w - f, f, w - f, f - r * .6); x.fill();
    x.fillStyle = line; for (const [k, l] of [[.44, .62], [.6, .62], [.76, .38]]) x.fillRect(w * .19, h * k, w * l, Math.max(1, h * .045));
    return c;
  }
  function measure() {
    const w = box.clientWidth; if (!w) return false;
    const tall = w >= 640 ? 452 : 316; dpr = clamp(window.devicePixelRatio || 1, 1, 2.5); cw = w; gap = w >= 640 ? 4 : 2.5;
    cols = clamp(Math.round(Math.sqrt(N * 1.27 * w / tall)), 12, 160); rows = Math.ceil(N / cols); cols = Math.ceil(N / rows);
    tw = (w + gap) / cols - gap; th = clamp((tall + gap) / rows - gap, tw * 1.1, tw * 1.5); ch = Math.ceil(rows * (th + gap) - gap);
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.height = ch + "px"; pics = INK.map((_, b) => pic(b));
    if (cur >= 0 && !touching) { [fx, fy] = at(cur); }
    return true;
  }

  /* ---- what's looked at: the focus glides to it, Odelia rides on it */
  let data = null, asked = "", keep = null, cur = -1, fx = 0, fy = 0, from = null, hopAt = 0, pull = 0, born = 0, touching = false, near = false, seen = false, raf = 0, timer = 0, order = [], step = 0;
  const HOP = 780, WAVE = 900;
  function frame(now) {
    raf = 0; if (!seen || !cw) return;
    const wave = RM.matches ? 1 : clamp((now - born) / WAVE, 0, 1), hop = from ? clamp((now - hopAt) / HOP, 0, 1) : 1; let busy = wave < 1;
    if (cur >= 0) {
      const [x, y] = touching || !from ? [goal[0], goal[1]] : at(cur);
      if (from) { const e = hop < .5 ? 2 * hop * hop : 1 - Math.pow(-2 * hop + 2, 2) / 2; fx = from[0] + (x - from[0]) * e; fy = from[1] + (y - from[1]) * e; if (hop >= 1) from = null; else busy = true; }
      else { const k = RM.matches ? 1 : .32; fx += (x - fx) * k; fy += (y - fy) * k; if (Math.abs(x - fx) + Math.abs(y - fy) > .4) busy = true; else { fx = x; fy = y; } }
      const want = 1; pull += (want - pull) * (RM.matches ? 1 : .16); if (want - pull > .01) busy = true; else pull = want;
    }
    const cell = tw + gap, R = cell * 8, D = .62 * pull, near1 = cell * 3.1, BIG = 2.5 * pull, late = [];
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, cw, ch);
    for (let i = 0; i < N; i++) {
      let [x, y] = at(i), s = keep && keep.size < 80 && keep.has(i) ? 1.28 : 1, a = keep && !keep.has(i) ? .16 : 1;
      if (wave < 1) { const p = ease((now - born - (x / cw) * 480 - (y / ch) * 120) / 360); if (p <= 0) continue; a *= p; y += (1 - p) * 14; }
      if (cur >= 0 && D > .01) { const dx = x - fx, dy = y - fy, d = Math.sqrt(dx * dx + dy * dy); if (d < R) { const q = d / R, m = d ? (D + 1) / (D * q + 1) : 1; x = fx + dx * m; y = fy + dy * m; if (d < near1) s = Math.max(s, 1 + BIG * Math.pow(1 - d / near1, 1.55)); if (i === cur) s = Math.max(s, 1 + BIG * .92); } }
      if (s > 1.02) late.push([s, x, y, i, a]); else { g.globalAlpha = a; g.drawImage(pics[bandOf(i)], x - tw / 2, y - th / 2, tw, th); }
    }
    late.sort((a, b) => a[0] - b[0]);
    for (const [s, x, y, i, a] of late) { const w = tw * s, h = th * s, X = clamp(x - w / 2, 0, cw - w), Y = clamp(y - h / 2, 0, ch - h); g.globalAlpha = a; if (i === cur) { g.shadowColor = "rgba(15,14,13,.28)"; g.shadowBlur = 14 * dpr; g.shadowOffsetY = 5 * dpr; } g.drawImage(pics[bandOf(i)], X, Y, w, h); g.shadowColor = "transparent"; g.shadowBlur = g.shadowOffsetY = 0; }
    g.globalAlpha = 1;
    if (od && cur >= 0) { const up = th * (1 + BIG) / 2, arc = from ? Math.sin(hop * Math.PI) * 26 : 0; od.style.transform = `translate(${clamp(fx - 22, -8, cw - 36).toFixed(1)}px,${clamp(fy - up - 33 - arc, -34, ch).toFixed(1)}px)`; od.style.opacity = wave < 1 ? "0" : "1"; }
    if (busy) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };

  /* ---- the sheet at reading size */
  const text = (s, t) => { const e = sheet.querySelector(s); if (e && e.textContent !== t) e.textContent = t; };
  function show(i, how) {
    if (i === cur && how !== "words") return; const r = data && data.rows[i]; if (!r) return;
    const w = W(), host = (() => { try { return new URL(r[7]).host.replace(/^www\./, ""); } catch { return ""; } })();
    cur = i; sheet.dataset.band = r[4];
    text("[data-f=place]", r[3]); text("[data-f=title]", r[1]); text("[data-f=agency]", r[2]); text("[data-f=quote]", (zh() ? "「" : "“") + r[6].replace(/^["“”「」]+|["“”「」]+$/g, "") + (zh() ? "」" : "”")); text("[data-f=fee]", r[5]); text("[data-f=day]", put(w.seen, { d: day(r[8]) }));
    const a = sheet.querySelector("[data-f=read]"), h = sheet.querySelector("[data-f=how]"); a.href = r[7]; a.textContent = put(w.read, { h: host.length > 34 ? host.slice(0, 33) + "…" : host }); h.href = (zh() ? (hant() ? "/guides/zh-hant/forms/" : "/guides/zh/forms/") : "/guides/forms/") + r[0] + ".html"; h.textContent = w.how;
    if (how === "hop" && !RM.matches) { sheet.classList.remove("turn"); void sheet.offsetWidth; sheet.classList.add("turn"); }
  }
  let goal = [0, 0];
  function go(i, how) { if (!(i >= 0 && i < N)) return; const was = cur; if (was >= 0 && !touching && !RM.matches) { from = [fx, fy]; hopAt = performance.now(); } else if (was < 0) { [fx, fy] = at(i); } show(i, how); goal = at(i); wake(); }
  function next(how) { if (!data) return; const from_ = pool || (keep ? [...keep] : order); if (!from_.length) return; step = (step + 1) % from_.length; go(from_[step], how); }
  /* by itself only until a person takes over: their own look stays where they left it, and a store they typed is walked
     through once. A pointer over the sheet, or the keyboard in it, holds the page still */
  function rest(ms, every) {
    clearTimeout(timer); if (RM.matches) return;
    timer = setTimeout(function tick() {
      if (own && (!pool || step >= pool.length - 1)) return;
      const at = document.activeElement, busy = touching || document.hidden || sheet.matches(":hover") || (root.contains(at) && !(pool && at === find));
      if (seen && !busy && !demo()) next("hop");
      timer = setTimeout(tick, pool ? 2400 : every || 4600);
    }, ms);
  }
  /* nobody has touched it yet: after two forms the box types a store by itself, the rest of the wall fades, and Odelia
     walks that store's forms in order; then the whole wall again, and the next store */
  const SHOPS = [["milk-tea-shop", "los-angeles"], ["restaurant", "new-york-city"], ["hot-pot-restaurant", "houston"]];
  let own = false, hops = 0, shop = -1, shown = 0, showing = false, typing = 0;
  function demo() {
    if (own || !data) return false; hops++;
    if (showing) { if (step < pool.length - 1) return false; showing = false; hops = 0; plan = null; pool = null; keep = null; turn++; counter(); find.placeholder = W().find; said.textContent = ""; step = order.length ? (shop * 5 + 3) % order.length : 0; go(order[step], "hop"); return true; }
    if (hops < 3) return false;
    if (++shown > SHOPS.length * 2) { own = true; return true; }   // it has said its piece
    shop = (shop + 1) % SHOPS.length; const [kind, city] = SHOPS[shop]; hops = -9;
    storeOf({ kind, city }).then(st => { if (own || !st) { hops = 0; return; } const line = put(W().try, { k: zh() ? st.k : st.k.charAt(0).toUpperCase() + st.k.slice(1), c: st.c }); let n = 0; clearInterval(typing);
      typing = setInterval(() => { if (own) { clearInterval(typing); return; } find.placeholder = line.slice(0, ++n); if (n < line.length) return; clearInterval(typing);
        plan = st; pool = st.list; keep = new Set(pool); showing = true; step = 0; said.textContent = put(W().found, { n: num(st.n) }); counter(); go(pool[0], "hop"); }, 46); });
    return true;
  }
  /** The first touch of a person ends the demonstration for good. */
  function mineNow() { if (own) return; own = true; clearInterval(typing); find.placeholder = W().find; if (showing) { showing = false; } }

  /* ---- a hand on the wall */
  const under = e => { const b = cv.getBoundingClientRect(), x = clamp(e.clientX - b.left, 1, cw - 1), y = clamp(e.clientY - b.top, 1, ch - 1); return [x, y, clamp(Math.floor(x / (tw + gap)), 0, cols - 1) * rows + clamp(Math.floor(y / (th + gap)), 0, rows - 1)]; };
  let swept = false;
  function sweep(e) {
    if (!data || (e.pointerType !== "mouse" && !e.buttons && e.type === "pointermove")) return; let [x, y, i] = under(e); i = Math.min(i, N - 1);
    if (keep && !keep.has(i)) { let best = -1, n = 1e9; for (const k of keep) { const [a, b] = at(k), d = (a - x) * (a - x) + (b - y) * (b - y); if (d < n) { n = d; best = k; } } if (best < 0) return; i = best; [x, y] = at(i); }
    mineNow(); touching = true; from = null; goal = [x, y]; if (i !== cur) show(i, "sweep"); clearTimeout(timer); wake(); if (!swept) { swept = true; track("wall_sweep", {}); }
  }
  cv.addEventListener("pointermove", sweep); cv.addEventListener("pointerdown", sweep);
  const off = () => { if (!touching) return; touching = false; if (cur >= 0) goal = at(cur); wake(); rest(5200); };
  cv.addEventListener("pointerleave", off); cv.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") off(); }); cv.addEventListener("pointercancel", off);

  /* ---- a store: "milk tea shop in Los Angeles" keeps only the forms that store files, in the order it files them. The
     businesses, the cities and each city's list are the guides' own (/guides/plan/), read as the pay page reads them; the
     index has a Traditional twin, and a city's file is one for every language: a form is found by its id, never its words
     (by its words, Los Angeles was shown Orange County's air permit, which has the same title and the same agency).
     Outside the United States a country's cities share a file, named last on the city's row: r is its rows, and a city's f
     says which are its own */
  let idx = null, idxAt = "", plan = null, pool = null; const plans = {}, file = n => "/guides/plan/" + n + (n === "index" && hant() ? ".hant" : "") + ".json";
  const fold = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[.,，。、]/g, " ").replace(/\s+/g, " ").trim();
  const get = u => plans[u] || (plans[u] = fetch(u).then(r => (r.ok ? r.json() : null)).catch(() => { delete plans[u]; return null; }));
  function named(t) {
    const f = " " + fold(t) + " ", best = list => { let b = "", n = 0; for (const [id, ws] of list) for (const w of ws) { const x = fold(w); if (x.length > n && (/[^\x00-\x7f]/.test(x) ? f.includes(x) : f.includes(" " + x + " "))) { b = id; n = x.length; } } return b; };
    return { city: best(idx.cities.map(c => [c[0], [c[1], c[2], ...c[3]]])), kind: best(idx.kinds.map(k => [k[0], [k[1], k[2], k[6], k[7]]])) };
  }
  async function storeOf(t) {
    if (!t) return null; if (idxAt !== file("index")) { idx = await get(file("index")); idxAt = idx ? file("index") : ""; } if (!idx) return null;
    const a = typeof t === "string" ? named(t) : t; if (!a.city || !a.kind) return null;
    const c = idx.cities.find(x => x[0] === a.city), j = await get(file(c[9] || a.city)), p = j && c[9] ? j.c[a.city] && { ...j.c[a.city], f: j.c[a.city].f.map(i => j.r[i]) } : j, kd = p && p.g[a.kind], k = idx.kinds.find(x => x[0] === a.kind), l = zh() ? 1 : 0; if (!kd || !data) return null;
    const by = new Map(data.rows.map((r, i) => [r[0], i])), list = kd.f.map(i => by.get((p.f[i][6] || {}).i)).filter(i => i !== undefined);
    return list.length > 2 ? { list, n: kd.f.length, k: k[1 + l], c: c[1 + l], href: "/start?for=" + encodeURIComponent(k[1] + " in " + c[1]) } : null;
  }
  const till = $("[data-store]"), legend = $("[data-legend]");
  function counter() {
    if (!till) return; till.hidden = !plan; legend.classList.toggle("away", !!plan); if (!plan) return; const w = W();
    till.querySelector("p").innerHTML = put(plan.list.length === plan.n ? w.store : w.some, { n: num(plan.n), t: num(N), k: plan.k, c: plan.c }); const a = till.querySelector("a"); a.href = plan.href; a.textContent = w.go;
  }

  /* ---- search, and the colors as filters: one set of sheets stays, the rest fade */
  let only = -1, turn = 0;
  async function filter() {
    const mine = ++turn, st = asked ? await storeOf(asked) : null; if (mine !== turn) return;
    plan = st; pool = null; counter(); if (st) { keep = new Set(st.list); pool = st.list; said.textContent = put(W().found, { n: num(st.n) }); root.querySelectorAll("[data-band-b]").forEach(b => b.setAttribute("aria-pressed", "false")); only = -1; step = 0; go(pool[0], "hop"); rest(3200, 2400); return; }
    const q = asked.toLowerCase().split(/[\s,，、]+/).filter(Boolean), was = keep; keep = null;
    if (data && (q.length || only >= 0)) { keep = new Set(); data.rows.forEach((r, i) => { if (only >= 0 && r[4] !== only) return; if (q.length) { r.s ||= (r[1] + " " + r[2] + " " + r[3] + " " + r[0] + " " + (r[4] === 0 ? "federal 联邦" : "")).toLowerCase(); if (!q.every(w => r.s.includes(w))) return; } keep.add(i); }); }
    const w = W(); said.textContent = !q.length ? "" : !keep.size ? w.none : keep.size === 1 ? w.found1 : put(w.found, { n: num(keep.size) });
    root.querySelectorAll("[data-band-b]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.bandB === only)));
    if (keep && !keep.size) keep = null; else if (keep) { step = 0; const f = order.find(i => keep.has(i)); go(f ?? [...keep][0], "hop"); } else if (was) go(order[step % order.length], "hop"); wake(); rest(6500);
  }
  let typed = 0; find.addEventListener("focus", () => { const was = showing; mineNow(); load(); if (was) filter(); }, { once: true });
  find.addEventListener("input", () => { mineNow(); asked = find.value.trim(); clearTimeout(typed); typed = setTimeout(() => { load().then(filter); if (asked.length > 2) track("wall_find", { q: asked.slice(0, 40) }); }, 160); });
  find.form && find.form.addEventListener("submit", e => { e.preventDefault(); next("hop"); });
  root.addEventListener("click", e => { const b = e.target.closest("[data-band-b]"), n = e.target.closest("[data-next]"); if (n || b) mineNow(); if (e.target.closest("[data-store] a")) track("wall_store_go", { store: plan ? plan.href.slice(11) : "" }); if (n) { load().then(() => next("hop")); rest(9000); track("wall_next", {}); } if (b) { asked = ""; find.value = ""; only = only === +b.dataset.bandB ? -1 : +b.dataset.bandB; load().then(filter); track("wall_band", { band: +b.dataset.bandB }); } if (e.target.closest("[data-f=read]")) track("wall_source", { id: data && cur >= 0 ? data.rows[cur][0] : "" }); });

  /* ---- the rows, and the words when the page changes language */
  let got = null, lang = "";
  function load() {
    const l = zh() ? (hant() ? "zh.hant" : "zh") : "en"; if (got && lang === l) return got; lang = l;
    return got = fetch(`/guides/plan/wall-${l}.json`).then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(j => {
      if (l !== lang) return got; const id = data && cur >= 0 ? data.rows[cur][0] : sheet.dataset.id; if (j.rows.length !== N) { j.rows.length = Math.min(j.rows.length, N); }
      data = j; const by = new Map(j.rows.map((r, i) => [r[0], i])); order = FIRST.map(x => by.get(x)).filter(i => i !== undefined); for (let i = 37; i < j.rows.length && order.length < 60; i += 97) order.push(i);
      const i = by.get(id) ?? order[0]; if (cur < 0) { [fx, fy] = at(i); goal = [fx, fy]; } show(i, "words"); step = Math.max(0, order.indexOf(i)); wake(); rest(3600); return j;
    }).catch(() => { got = null; return null; });
  }
  function words() {
    const w = W(), o = { n: num(N), d: day(root.dataset.read), a: num(+root.dataset.agencies), s: num(+root.dataset.sites) }, set = (s, t, html) => { const e = $(s); if (!e) return; if (html) e.innerHTML = t; else e.textContent = t; };
    set("[data-w=h]", put(w.h, o), true); set("[data-w=sub]", put(w.sub, o)); set("[data-w=src]", put(w.src, o)); set("[data-w=onto]", w.onto); set("[data-w=fee]", w.fee); set("[data-w=next]", w.next); find.placeholder = w.find; find.setAttribute("aria-label", w.findl); cv.setAttribute("aria-label", put(w.aria, o));
    root.querySelectorAll("[data-band-b] span").forEach((e, i) => { e.textContent = w.bands[i]; });
    if (showing) { showing = false; hops = 0; plan = null; pool = null; keep = null; said.textContent = ""; } counter();
    if (got) { load().then(() => { if (asked || only >= 0) filter(); }); }
  }
  new MutationObserver(words).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  if (zh() !== (root.dataset.l === "1")) words();
  addEventListener("resize", () => { if (near && box.clientWidth !== cw && measure()) wake(); }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
  const start = () => { near = true; load(); if (measure()) wake(); };
  if (!("IntersectionObserver" in window)) { seen = true; born = performance.now(); start(); return; }
  new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: "700px 0px" }).observe(root);
  new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) { if (!born) born = performance.now(); wake(); } }, { threshold: .12 }).observe(box);
})();
