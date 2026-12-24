/* The front page. People write on it, or open a Word file, and either one grows into a tree they can hang up. Everything happens in the browser. It only ever talks to the till, and only about payment. */
(function () {
  const $ = id => document.getElementById(id), $$ = s => [...document.querySelectorAll(s)], Q = new URLSearchParams(location.search), CALM = matchMedia("(prefers-reduced-motion: reduce)").matches, PREVIEW = !!window.RINGS_PREVIEW, HAND = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  let L = "en", W = TREE.en, F = null, D = null, G = null, P = null, hot = -1, color = 0, order = "", item = "", open = false, guest = false, visit = null, worded = true;
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m), num = n => n.toLocaleString("en-US"), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const count = n => n === 1 ? W.r_1 : fill(W.r_n, { n: num(n) }), few = n => n === 1 ? W.l_1 : fill(W.l_n, { n: num(n) }), here = () => (window.RINGS_SITE || location.origin + "/"), host = () => here().replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  /* Counts how often each button is used. Never sends anything about the words. */
  const tick = k => { if (TILL) try { fetch(`${TILL}?n=${k}`, { mode: "no-cors", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => {}); } catch (_) {} };
  /* One count per sitting that the page was opened, and nothing about who opened it. */
  try { if (!sessionStorage.getItem("seen")) { sessionStorage.setItem("seen", 1); tick("visit"); } } catch (_) {}
  const lib = s => new Promise((ok, no) => { if (document.querySelector(`script[src="${s}"]`)) return ok(); const e = el("script"); e.src = s; e.onload = ok; e.onerror = () => { e.remove(); no(new Error("net")); }; document.head.append(e); });
  /* color sits under the words, never under the spaces around them */
  const tint = (t, c, v) => { const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t), out = []; if (m[1]) out.push(document.createTextNode(m[1])); if (m[2]) { const e = el("mark", c, m[2]); if (v) e.dataset.v = v; out.push(e); } if (m[3]) out.push(document.createTextNode(m[3])); return out; };
  const go = (e, block = "start") => e.scrollIntoView({ block, behavior: CALM ? "auto" : "smooth" }), wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- drawing ---------- */
  const DPR = () => Math.min(2.5, devicePixelRatio || 1);
  function fit(cv) { const r = cv.getBoundingClientRect(), k = DPR(), w = Math.round(r.width * k), h = Math.round(r.height * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext("2d"); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, r.width, r.height); return [c, r.width, r.height]; }
  const DEMO = Rings.plan(window.DEMO_SIZES, "3996420");
  /* One huge paste would swallow the whole tree, so ring width grows more slowly than the text. A longer batch is still always a wider ring. */
  const soft = a => { const s = a.map(v => Math.pow(v, .55)), i = s.reduce((m, v, k) => v > s[m] ? k : m, 0), rest = s.reduce((x, y) => x + y, 0) - s[i]; if (s.length > 2 && s[i] > rest * .4) s[i] = Math.max(rest * .4, ...s.filter((_, k) => k !== i)); return s; };
  /* sample prints and cards: invented files, made up from a fixed seed */
  const made = (n, seed) => { let a = seed | 0; const r = () => { a = Math.imul(a ^ a >>> 15, 2246822519) + 0x9e3779b9 | 0; return ((a ^ a >>> 13) >>> 0) / 4294967296; }; return Array.from({ length: n }, () => Math.max(3, Math.round(Math.exp(2.2 + r() * 4.6)))); };
  const SAMPLES = [[612, 5, 3, 1], [2148, 82, 4, 0], [38, 159, 5, 2]].map(([n, s, k, c]) => ({ n, c, plan: Rings.plan(made(n, s), k) })), GIFT = Rings.plan(made(74, 311), 12);
  function slab(cv, plan, o = {}) { const [c, w, h] = fit(cv); if (!w || !h) return; const s = Math.min(w, h), R = s * (o.sprig === false ? .435 : .405); Rings.draw(c, plan, { x: w / 2, y: h * (o.sprig === false ? .485 : .515), R, sprig: true, gap: 2.2 / R, ...o }); }
  const ease = t => 1 - Math.pow(1 - t, 3), mix = (a, b, k) => a + (b - a) * k;
  function run(ms, f) { if (CALM) return f(1); const t0 = performance.now(); (function step(t) { const x = Math.max(0, Math.min(1, (t - t0) / ms)); if (f(ease(x), x) !== false && x < 1) requestAnimationFrame(step); })(t0); }
  function still() { slab($("mark"), Rings.plan([5, 9, 14, 20, 30], "mark"), { crack: false }); if ($("last").offsetParent) slab($("last"), DEMO); if ($("live").offsetParent) grown(1); room(); cards(); letterbox(); offline(); if (!$("giftdesk").hidden) card($("gcard"), { to: $("g-to").value, from: $("g-from").value, url: gift() }); if (P) { if (!D.live) mine(); shown(); } }

  /* ---------- the page people write on ----------
     Each character remembers the save it arrived in, which is what Word does inside a file. A pause saves. */
  const letter = c => /[\p{L}\p{N}]/u.test(c), blank = () => ({ on: false, text: "", ids: [], cur: 1, dirty: false, seed: Math.random() * 4e9 >>> 0, R: 0, n: 0, since: 0, told: false }); let live = blank(), nap = 0, offer = 0, mode = "", demo = null, typing = false;
  const batches = v => { const m = new Map(); for (let i = 0; i < v.text.length; i++) if (letter(v.text[i])) m.set(v.ids[i], (m.get(v.ids[i]) || 0) + 1); return [...m].filter(([, n]) => n >= 2).sort((a, b) => a[0] - b[0]); };
  function splice(v, i, cut, add) { v.text = v.text.slice(0, i) + add + v.text.slice(i + cut); v.ids.splice(i, cut, ...Array(add.length).fill(v.cur)); v.dirty = true; v.since += add.length; }
  function change(next) { const a = live.text, m = Math.min(a.length, next.length); let i = 0, j = 0; while (i < m && a[i] === next[i]) i++; while (j < m - i && a[a.length - 1 - j] === next[next.length - 1 - j]) j++; if (a.length === next.length && i === a.length) return false; splice(live, i, a.length - i - j, next.slice(i, next.length - j)); return true; }
  function paint(caret = -1) {
    const b = $("back"), t = live.text, out = []; let i = 0; const tone = id => id === 1 || (id === live.cur && live.dirty) ? -1 : (id - 2) % 6;
    while (i < t.length || i === caret) { if (i === caret) { out.push(el("i")); caret = -2; if (i >= t.length) break; } let j = i + 1; const k = tone(live.ids[i]); while (j < t.length && j !== caret && tone(live.ids[j]) === k) j++; if (k < 0) out.push(document.createTextNode(t.slice(i, j))); else out.push(...tint(t.slice(i, j), "v" + k)); i = j; }
    b.replaceChildren(...out, "\u200b"); if (!live.on) { const c = b.querySelector("i"); if (c) $("ink").scrollTop = Math.max(0, c.offsetTop - b.clientHeight * .62); } b.scrollTop = $("ink").scrollTop; const w = Reader.count(t); $("d-words").textContent = !t ? "" : w === 1 ? W.w_1 : fill(W.w_n, { n: num(w) });
  }
  (() => { const css = "position:absolute;left:-999px;top:0;margin:0;padding:0;border:0;font:24px monospace;height:0;overflow:hidden;resize:none;visibility:hidden;", a = el("textarea", "probe"), b = el("span", "", "mmmm mmmm"); a.style.cssText = css; b.style.cssText = css + "white-space:pre;height:auto"; a.value = "mmmm mmmm"; a.rows = 1; document.body.append(a, b); const w = b.getBoundingClientRect().width; a.style.width = `${w + 60}px`; const one = a.scrollHeight; let s = 0; for (; s < 12; s++) { a.style.width = `${w + s + .6}px`; if (a.scrollHeight <= one + 4) break; } a.remove(); b.remove(); if (s < 12) document.documentElement.style.setProperty("--in", `${Math.round(s / 2)}px`); })();
  function status(s) { $("d-save").textContent = s; }
  function save() {
    clearTimeout(nap); if (!live.dirty) return; const now = batches(live), fresh = now.some(([id]) => id === live.cur); if (!fresh) { if (live.on) status(live.n ? fill(W.saved, { n: num(live.n) }) : W.ready); if (now.length !== live.n) { live.n = now.length; grown(); } return; }
    live.dirty = false; live.since = 0; live.cur++; live.n = now.length; paint(); status(fill(W.saved, { n: num(live.n) })); grown(); if (live.on) { if (live.n >= 3 && !live.told) { live.told = true; tick("tree-lines"); } settle(); }
  }
  function settle() { tip(); clearTimeout(offer); if ($("tip").hidden) offer = setTimeout(() => { if (live.on && live.n && !live.dirty) tip(false, true); }, 2600); keep("draft", { text: live.text, ids: live.ids, cur: live.cur, seed: live.seed, at: Date.now() }); if (D && D.live) adopt(); }
  /* Text pasted in arrives in one go, so it is one ring. One tap gives each sentence its own, and the card says so. */
  const parts = t => [...t.matchAll(/[^.!?。！？…\n]+(?:[.!?。！？…]+["'”’）)\]]*|\n|$)/gu)].filter(m => (m[0].match(/[\p{L}\p{N}]/gu) || []).length >= 2), lump = () => live.on && live.n > 0 && live.n < 3 && parts(live.text).length >= 3 && Math.max(...batches(live).map(x => x[1])) > (/[\u3400-\u9fff]{3}/.test(live.text) ? 14 : 50);
  function split() { for (const m of parts(live.text)) { live.cur++; for (let i = m.index; i < m.index + m[0].length; i++) live.ids[i] = live.cur; } live.cur++; live.n = batches(live).length; paint(); status(fill(W.saved, { n: num(live.n) })); grown(); settle(); }
  /* The tree gets one ring wider. It starts exactly as big as it was, then grows. */
  let turn = 0; function grown(k0) {
    const cv = $("live"); if (!cv.offsetParent) return; const me = ++turn;
    if (visit) { const v = visit; run(k0 ? 0 : 1700, g => { if (me !== turn) return false; slab(cv, v.plan, { pal: Poster.COLORS[v.c].pal, grow: k0 || g }); }); $("live-n").textContent = few(v.n); cv.setAttribute("aria-label", count(v.n)); return; }
    const s = batches(live).map(x => x[1]), n = s.length; $("live-n").textContent = n ? few(n) : ""; cv.setAttribute("aria-label", count(n));
    if (!n) { live.R = 0; const [c, w, h] = fit(cv), m = Math.min(w, h); c.fillStyle = "#8a5a34"; c.beginPath(); c.ellipse(w / 2, h * .66, m * .2, m * .05, 0, 0, 7); c.fill(); Rings.sprig(c, w / 2, h * .62, m * .34, .1); return; }
    const plan = Rings.plan(soft(s), live.seed), to = .44 + .56 * (1 - Math.exp(-n / 5)), was = live.R || .2, g0 = n > 1 ? Math.max(.3, plan.t[n - 2]) : .5; live.R = to;
    const at = k => { const [c, w, h] = fit(cv), m = Math.min(w, h), g = mix(g0, 1, k), R = m * .405 * mix(was / g0, to, k); Rings.draw(c, plan, { x: w / 2, y: h * .525, R, grow: g, sprig: true, crack: n > 2, gap: 2.2 / R }); }; run(k0 ? 0 : 650, k => { if (me !== turn) return false; at(k0 || k); });
  }
  const lines = v => { const out = []; let a = 0; for (let i = 0; i <= v.text.length; i++) if (i === v.text.length || v.text[i] === "\n") { const ids = new Set(); for (let j = a; j < i; j++) if (letter(v.text[j]) && !(v.dirty && v.ids[j] === v.cur)) ids.add(v.ids[j]); out.push(ids.size); a = i + 1; } return out; };
  function tip(sample, now) {
    const t = $("tip"), k = Math.max(0, ...lines(live)), love = k >= 4, all = !sample && lump(), show = sample || all || live.n >= 3 || now || (!t.hidden && live.n > 0), was = t.hidden, b2 = $("live-b"); mode = sample ? "try" : all ? "split" : "hang"; b2.hidden = !show || !!sample; t.classList.toggle("quiet", mode === "hang"); if (!show) { t.hidden = true; return; }
    $("tip-h").textContent = all ? W.t_lump : love ? W.t_love : fill(W.t_grow, { n: count(live.n) }); $("tip-p").textContent = all ? W.t_lump_p : love ? fill(W.t_love_p, { k: num(k) }) : W.t_grow_p; $("tip-b").textContent = sample ? W.t_try : all ? W.t_lump_b : W.t_btn; b2.textContent = $("tip-b").textContent; t.hidden = false; if (was && !CALM) { t.style.animation = "none"; void t.offsetWidth; t.style.animation = ""; } clear();
  }
  /* A long letter never slides under the floating card: the paper ends above it. */
  function clear() { const s = $("ink").parentNode, t = $("tip"), r = document.createRange(); s.style.marginBottom = ""; if (!live.on || t.hidden || innerWidth <= 860) return; r.selectNodeContents($("back")); const a = s.getBoundingClientRect(), over = a.bottom - t.getBoundingClientRect().top; if (over > 0 && r.getBoundingClientRect().height + 34 > a.height - over) { s.style.marginBottom = `${Math.ceil(over) + 6}px`; const i = $("ink"); if (i.selectionEnd > i.value.length - 2) { i.scrollTop = i.scrollHeight; $("back").scrollTop = i.scrollTop; } } }
  /* The page types a short letter by itself until someone touches it. */
  function insert(at, add) { const j = at === null ? live.text.length : live.text.indexOf(at) + at.length; splice(live, j, 0, add); return j + add.length; }
  async function play() {
    if (live.on || visit) return; const me = demo = {}; live = { ...blank(), seed: 20261223 }; $("tip").hidden = true; $("d-name").textContent = W.d_name; status(W.ready); $("ink").value = ""; paint(0); grown();
    const calm = CALM || PREVIEW && Q.has("still"); if (!calm) await wait(500);
    for (const [at, add] of W.script) { if (demo !== me) return; if (calm) insert(at, add); else { status(W.typing); let j = at === null ? live.text.length : live.text.indexOf(at) + at.length; for (const ch of add) { splice(live, j, 0, ch); j += ch.length; $("ink").value = live.text; paint(j); await wait(/[.,，。\n]/.test(ch) ? 120 : L === "en" ? 30 : 70); if (demo !== me) return; } await wait(420); if (demo !== me) return; } $("ink").value = live.text; save(); if (!calm) { paint(-1); await wait(760); } }
    if (demo === me) { $("ink").scrollTop = 0; $("back").scrollTop = 0; tip(true); demo = null; }
  }
  function begin(focus = true) {
    if (visit) { visit = null; history.replaceState(null, "", location.pathname + location.search); mood(); say(); } if (live.on) { if (focus) $("ink").focus({ preventScroll: true }); return; }
    demo = null; clearTimeout(nap); live = blank(); live.on = true; clearTimeout(offer); $("live-b").hidden = true; clear(); $("ink").value = ""; $("d-name").textContent = W.d_mine; status(W.ready); $("tip").hidden = true; paint(); grown(); if (focus) $("ink").focus({ preventScroll: true });
  }
  const write = () => { go($("stage"), innerWidth <= 860 ? "start" : "center"); begin(); };
  function restore(d) { demo = null; live = { ...blank(), on: true, told: true, text: d.text, ids: d.ids.slice(0, d.text.length), cur: d.cur, seed: d.seed }; while (live.ids.length < live.text.length) live.ids.push(live.cur); live.n = batches(live).length; $("ink").value = live.text; $("d-name").textContent = W.d_mine; status(live.n ? fill(W.saved, { n: num(live.n) }) : W.ready); paint(); grown(1); tip(false, live.n > 0); }

  /* ---------- words on the page ---------- */
  function say() {
    W = TREE[L]; document.documentElement.lang = { en: "en", zh: "zh-CN", hant: "zh-Hant" }[L]; document.title = W.title;
    $$("[data-t]").forEach(e => { e.textContent = W[e.dataset.t]; }); $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === L)); $("ink").placeholder = W.ink; $("ink").setAttribute("aria-label", W.ink); $("file").setAttribute("aria-label", W.open); const acc = TILL || !PREVIEW ? `accused?lang=${L}` : "accused.html"; ["n-acc", "a-go", "f-acc"].forEach(i => { $(i).href = acc; });
    const mineNow = open && !guest && order; $("h1").textContent = mineNow ? W.p_h : guest ? W.rg_h : visit ? (visit.name ? fill(W.v_h, { x: visit.name }) : W.v_h0) : W.h1; $("sub").textContent = mineNow ? (D ? W.p_edit : W.p_open) : guest ? W.rg_p : visit ? fill(W.v_p, { t: visit.title || W.v_t0, n: count(visit.n) }) : W.sub;
    $$(".three article").forEach((a, i) => { const [h, p, price, b] = W.k[i]; a.querySelector("h3").textContent = h; const ps = a.querySelectorAll("p"); ps[0].textContent = p; ps[1].textContent = price; a.querySelector(".btn").textContent = b; a.querySelector("canvas").setAttribute("aria-label", h); });
    const seen = $("show").dataset.seen; $("tale0").replaceChildren(...W.tale.flatMap(([v, t]) => v ? tint(t, "v" + (v - 1) % 6 + (seen ? "" : " wait0"), v) : [el("span", "", t)])); $("pop-n").textContent = fill(W.a_n, { n: 12 });
    $("qa").replaceChildren(...W.faq.map(([q, a]) => { const d = el("div"); d.append(el("h3", "", q), el("p", "", a)); return d; }));
    $$("#cols button").forEach((b, i) => b.setAttribute("aria-label", W.colors[i])); $("tips").replaceChildren(...tips()); const s = $("size"), was = s.selectedIndex, sizes = L === "en" ? Poster.SIZES : [...Poster.SIZES.slice(5), ...Poster.SIZES.slice(0, 5)];
    s.replaceChildren(...sizes.map(z => { const o = el("option", "", z.name); o.value = z.name; return o; }), (o => { o.value = "phone"; return o; })(el("option", "", W.phone))); s.selectedIndex = was < 0 ? (L === "en" ? 2 : 1) : was;
    $("soon").hidden = !!TILL || PREVIEW; if (PREVIEW) { $("buy").textContent = W.try; $("g-buy").textContent = W.try; } if (live.on) { $("d-name").textContent = W.d_mine; status(live.n ? fill(W.saved, { n: num(live.n) }) : W.ready); paint(); tip(); } if (D) show(false);
  }
  /* a friend's tree arrives in the friend's own color */
  function mood() { const v = visit ? Poster.COLORS[visit.c] : null, r = $("stage").style; for (const [k, x] of [["--stage", v?.bg], ["--say", v?.ink]]) x ? r.setProperty(k, x) : r.removeProperty(k); $("hero").classList.toggle("solo", !!visit); $("doc").hidden = !!visit; if (visit) $("tip").hidden = true; $("proof").hidden = !!visit || guest; }

  /* ---------- pictures on the page ---------- */
  function room() {
    const cv = $("roomc"); if (!cv.offsetParent) return; const [c, w, h] = fit(cv), small = w < 640, n = small ? 2 : 3, u = small ? w * .17 : w * .083, base = h - u * .62, gap = w * (small ? .075 : .06), pw = (w - gap * (n + 1)) / n * (small ? 1 : .94), left = (w - pw * n - gap * (n - 1)) / 2;
    for (let i = 0; i < n; i++) { const s = SAMPLES[i], [title, name, line] = W.s[i]; Poster.frame(c, left + i * (pw + gap), u * .5, pw, pw * 1.25, { title, name, line, count: count(s.n), plan: s.plan, color: Poster.COLORS[s.c] }, DPR()); } Poster.shelf(c, 0, base, w, u, 1); cv.setAttribute("aria-label", W.samples + ": " + W.s.slice(0, n).map((s, i) => `${s[0]}, ${count(SAMPLES[i].n)}`).join("; "));
  }
  const bars = (c, x, y, w, h, n) => { const T = ["#ffdf94", "#bfe6ff", "#bdeecb", "#ffcbd9", "#e0d3ff", "#ffd1b0"], seed = [.62, .3, .5, .42, .2, .74, .36, .55, .28, .48, .33, .66]; for (let r = 0, k = 0; r < n; r++) { let at = 0; const end = r === n - 1 ? .55 : 1; while (at < end - .04) { const q = Math.min(end - at, seed[k % 12] * .7); Poster.box(c, x + at * w, y + r * h * 1.75, q * w - w * .012, h, h * .28, k % 4 === 0 ? "#e8eeea" : T[k % 6]); at += q; k++; } } };
  const lift = (c, f) => { c.save(); c.shadowColor = "rgba(14,42,29,.26)"; c.shadowBlur = 34; c.shadowOffsetY = 14; f(); c.restore(); };
  function cards() {
    { const cv = $("k1"); if (!cv.offsetParent) return; const [c, w, h] = fit(cv), s = SAMPLES[2], pw = w * .46; c.fillStyle = "#0d6b45"; c.fillRect(0, 0, w, h); Poster.frame(c, w * .5 - pw / 2, h * .13, pw, pw * 1.25, { title: W.s[2][0], name: W.s[2][1], count: count(s.n), plan: s.plan, color: Poster.COLORS[3] }, DPR()); const b = w * .062, x = w * .5 - b * 4.1, y = h * .8; lift(c, () => Poster.box(c, x - b * .5, y - b * .5, b * 9.2, b * 2, b * .5, "#fff")); Poster.COLORS.forEach((q, i) => { Poster.box(c, x + i * b * 1.44, y, b, b, b * .26, q.bg === "#ffffff" ? "#141414" : q.bg); if (q.bg === "#ffffff") Poster.box(c, x + i * b * 1.44 + 1.5, y + 1.5, b - 3, b - 3, b * .2, "#fff"); }); }
    { const [c, w, h] = fit($("k2")); c.fillStyle = "#ffc9d9"; c.fillRect(0, 0, w, h); const cw = Math.round(w * .48), ch = Math.round(cw * 1.4), t = document.createElement("canvas"); card(t, { to: L === "en" ? "Mom" : L === "zh" ? "妈妈" : "媽媽", from: W.b_name.split(/[,，]/)[0] }, cw * 2, ch * 2); c.save(); c.translate(w / 2, h * .6); c.rotate(-.09); lift(c, () => Poster.box(c, -cw / 2, -ch / 2, cw, ch, 8, "#ffd84d")); c.beginPath(); c.roundRect(-cw / 2, -ch / 2, cw, ch, 8); c.clip(); c.drawImage(t, -cw / 2, -ch / 2, cw, ch); c.restore(); }
    { const [c, w, h] = fit($("k3")); c.fillStyle = "#bfe9ff"; c.fillRect(0, 0, w, h); const x = w * .17, pw = w * .66; lift(c, () => Poster.box(c, x, h * .12, pw, h, 12, "#fff")); c.fillStyle = "#0e2a1d"; Poster.box(c, x + pw * .1, h * .21, pw * .44, h * .035, 4, "#0e2a1d"); bars(c, x + pw * .1, h * .3, pw * .8, h * .042, 9); const f = Math.max(13, w * .046), g = Math.max(11, w * .035); c.font = Poster.font(800, f); const a = c.measureText(W.k_ev).width; c.font = Poster.font(500, g); const m = Math.max(a, c.measureText(W.k_ev2).width) + w * .1, X = Math.min(w * .97 - m, w * .4), Y = h * .6; lift(c, () => Poster.box(c, X, Y, m, f + g + h * .13, 12, "#fff")); c.fillStyle = "#0e2a1d"; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.font = Poster.font(800, f); c.fillText(W.k_ev, X + w * .05, Y + h * .045 + f * .85); c.fillStyle = "#3d5548"; c.font = Poster.font(500, g); c.fillText(W.k_ev2, X + w * .05, Y + h * .045 + f * 1.15 + g * 1.1); }
  }
  /* the sample letter, grown from the same script the page types */
  function sampled() { const v = { ...blank(), seed: 20261223 }, was = live; live = v; for (const [at, add] of W.script) { insert(at, add); v.cur++; } live = was; return batches(v).map(x => x[1]); }
  function letterbox() { const cv = $("lettr"); if (!cv.offsetParent) return; const [c, w, h] = fit(cv), pw = Math.min(w * .7, h * .66), s = sampled(); Poster.frame(c, (w - pw) / 2, (h - pw * 1.25) / 2, pw, pw * 1.25, { letter: W.b_text, name: W.b_name, count: count(s.length), plan: Rings.plan(soft(s), 20261223), color: Poster.COLORS[4] }, DPR()); cv.setAttribute("aria-label", W.b_text); }
  function offline() { const cv = $("offc"); if (!cv.offsetParent) return; const [c, w, h] = fit(cv), x = w * .07, pw = w * .5; lift(c, () => Poster.box(c, x, h * .13, pw, h * .74, 14, "#fff")); Poster.box(c, x + pw * .1, h * .22, pw * .46, h * .034, 4, "#0e2a1d"); bars(c, x + pw * .1, h * .31, pw * .8, h * .04, 7); const R = w * .165; Rings.draw(c, Rings.plan(made(14, 77), 5), { x: w * .79, y: h * .53, R, sprig: true, gap: 2.2 / R }); cv.setAttribute("aria-label", W.c_h); }

  /* ---------- opening a file ---------- */
  const PARTS = ["why", "wall", "letter", "quiet", "end"];
  const oops = m => { const e = $("err"); $("hero").hidden = false; ["result", "maker", "story"].forEach(i => { $(i).hidden = true; }); PARTS.forEach(i => { $(i).hidden = false; }); D = G = P = F = null; still(); e.textContent = m; e.hidden = false; go(e, "center"); };
  const NEED = /^(word\/(document|settings)\.xml|docProps\/(app|core)\.xml)$/;
  function parse(u8) {
    if (u8[0] === 0xd0 && u8[1] === 0xcf) throw new Error("doc"); if (u8[0] === 0x25 && u8[1] === 0x50 && u8[2] === 0x44) throw new Error("pdf"); if (u8[0] !== 0x50 || u8[1] !== 0x4b) throw new Error("not");
    let z; try { z = fflate.unzipSync(u8, { filter: f => NEED.test(f.name) && f.originalSize < 150e6 }); } catch (_) { throw new Error("bad"); }
    const o = {}; for (const k in z) o[k] = fflate.strFromU8(z[k]); if (!o["word/document.xml"]) throw new Error("not"); try { const d = Reader.read(o), m = /<dc:title[^>]*>([^<]*)</.exec(o["docProps/core.xml"] || ""); d.own = m ? m[1].replace(/&(amp|lt|gt|quot|apos);/g, (x, k) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[k]) : ""; return d; } catch (_) { throw new Error("bad"); }
  }
  /* What becomes a ring: each save if the file kept enough of them, otherwise each paragraph, otherwise each sentence. The page says which. */
  const pieces = (d, id) => { const t = []; let len = 0; for (const s of d.paras) { for (const x of s) if (x.id === id && x.t.trim()) { t.push(x.t.trim().replace(/\s+/g, " ")); len += x.t.length; } if (len > 420) break; } return t.join(" … "); };
  function sprout(d) {
    if (d.rings.length >= 8 || d.live) return { mode: "saves", n: d.rings.length, sizes: d.rings.map(r => r.n), words: d.rings.map(r => r.words), read: i => pieces(d, d.rings[i].id) };
    const of = (mode, a) => ({ mode, n: a.length, sizes: a.map(Reader.letters), words: a.map(Reader.count), read: i => a[i] }), paras = d.paras.map(s => s.map(x => x.t).join("").trim()).filter(t => Reader.letters(t) >= 2); if (paras.length >= 8) return of("paras", paras);
    const lines = paras.flatMap(t => t.match(/[^.!?。！？…]+(?:[.!?。！？…]+["'”’）)\]]*|$)/gu) || [t]).map(t => t.trim()).filter(t => Reader.letters(t) >= 2); return lines.length >= 3 ? of("lines", lines) : null;
  }
  /* Chinese counts characters as 字, and words in other languages as 词 */
  const unit = () => /[\u3400-\u9fff]{3}/.test(D.paras.slice(0, 40).map(s => s.map(x => x.t).join("")).join(" ")) ? "字" : L === "hant" ? "詞" : "词";
  /* hours Word counted the file as open, when that number means something */
  const hours = () => D && !D.stock && D.minutes >= 90 && D.minutes < 1.2e6 ? Math.round(D.minutes / 60) : 0;
  /* the line for this week of the year, if there is one */
  const soonest = () => { const d = new Date(), k = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); return (W.now.find(([a, b]) => k >= a && k <= b) || [])[2] || ""; };
  const tips = () => [...(hours() ? [fill(W.line_h, { h: num(hours()) })] : []), ...W.lines].map(t => { const b = el("button", "", t); b.type = "button"; b.addEventListener("click", () => { $("m-line").value = $("m-line").value === t ? "" : t; shown(); }); return b; });
  /* the paragraph written over the most saves */
  function loved(d) {
    if (d.rings.length < 8) return null; const real = new Set(d.rings.map(r => r.id)); let best = null;
    for (const s of d.paras) { const w = Reader.count(s.map(x => x.t).join("")); if (w < 12) continue; const k = new Set(s.filter(x => real.has(x.id) && Reader.letters(x.t) >= 2).map(x => x.id)).size; if (k >= 3 && (!best || k > best.k || (k === best.k && w < best.w))) best = { k, w, s }; }
    return best;
  }
  function story() {
    const b = D.live ? null : loved(D); $("story").hidden = !b || open; if (!b) return; $("st-p").textContent = fill(W.st_p, { k: num(b.k) });
    /* the stamp that left the most text stays plain, and every other visit gets a color */
    const size = new Map(); b.s.forEach(x => size.set(x.id, (size.get(x.id) || 0) + x.t.length)); const main = [...size].sort((x, y) => y[1] - x[1])[0][0], tone = new Map();
    /* a long paragraph shows its busiest stretch */
    let bits = b.s, cut = [false, false]; const max = 640; if (bits.reduce((a, x) => a + x.t.length, 0) > max) { let win = [0, 0, -1]; for (let i = 0; i < bits.length; i++) { let len = 0, j = i; const ids = new Set(); while (j < bits.length && (len < max * .6 || len + bits[j].t.length <= max)) { len += bits[j].t.length; ids.add(bits[j].id); j++; } if (ids.size > win[2]) win = [i, j, ids.size]; } cut = [win[0] > 0, win[1] < bits.length]; let left = max; bits = bits.slice(win[0], win[1]).map(x => { const t = x.t.slice(0, Math.max(0, left)); if (t.length < x.t.length) cut[1] = true; left -= x.t.length; return { id: x.id, t }; }).filter(x => x.t); }
    $("tale").replaceChildren(...(cut[0] ? ["… "] : []), ...bits.flatMap(x => { if (x.id === main || !x.id) return [el("span", "", x.t)]; if (!tone.has(x.id)) tone.set(x.id, tone.size % 6); return tint(x.t, "v" + tone.get(x.id)); }), ...(cut[1] ? [" …"] : []));
  }
  /* The title for the print: the document's own title, then a sensible file name, then a first line that reads like a title. The person can always change it. */
  const JUNK = /^(microsoft word|word document|document|untitled|title|template|doc)\b|\.docx?$|\d{4,}|^文档|^新建|^[^\p{L}\p{N}]*$/iu, PLAIN = /\b(essay|paper|assignment|homework|thesis|dissertation|draft|final|report|project|copy|version|new|manuscript|chapter)\b|\d{2,}|作业|论文|终稿|初稿|文档|报告/i, FRONT = /university|college|institute|department|faculty|school|professor|instructor|course|student|submitted|abstract|keywords|contents|running head|copyright|http|www\.|大学|学院|学校|指导|姓名|学号|专业|摘要|目录|关键词|[@©]/i;
  const calm = t => t.length > 12 && t === t.toUpperCase() && /[A-Z]{4}/.test(t) ? t.toLowerCase().replace(/(^|[\s:–—-]|\()([a-z])([a-z'’]*)/g, (m, a, b, c, i) => a + (i && /^(a|an|and|as|at|but|by|for|from|in|into|nor|of|on|or|over|the|to|with)$/.test(b + c) ? b : b.toUpperCase()) + c) : t;
  function titled(name, d, own) {
    const t = (own || "").replace(/\s+/g, " ").trim(), n = tidy(name), w = Reader.count(n); if (t.length > 3 && t.length < 130 && !JUNK.test(t)) return calm(t); if (n && !JUNK.test(n) && !PLAIN.test(n) && (w >= 2 || /[\u3400-\u9fff]{3}/.test(n))) return calm(n);
    for (const s of d.paras.slice(0, 9)) { const l = s.map(x => x.t).join("").replace(/\s+/g, " ").trim(), k = Reader.count(l), zh = /[\u3400-\u9fff]{3}/.test(l); if (l.length >= 6 && l.length <= 120 && (zh ? k >= 4 && k <= 30 : k >= 3 && k <= 18) && !FRONT.test(l) && !/[.:;,，。：；]$/.test(l) && Reader.letters(l) > l.replace(/\s/g, "").length * .8 && !/\d{3,}/.test(l)) return calm(l); }
    return n && !JUNK.test(n) ? n : W.untitled;
  }
  const tidy = n => n.replace(/\.(docx|docm)$/i, "").replace(/[_]+/g, " ").replace(/\s*\(\d+\)\s*$/, "").replace(/[\s-]+(final|draft|copy|v\d+(\.\d+)?|终稿|最终版|定稿)(?=[\s-]|$)/gi, "").replace(/\s+/g, " ").trim();
  async function take(file, was) {
    if (!file) return; $("err").hidden = true; if (file.size > 80e6) return oops(W.e_big);
    let u8, d, g; try { u8 = new Uint8Array(await file.arrayBuffer()); d = parse(u8); } catch (e) { tick("wrong"); return oops(W["e_" + e.message] || W.e_bad); }
    g = sprout(d); if (!g) { tick("wrong"); return oops(W.e_short); }
    demo = null; F = { name: file.name, size: file.size, u8 }; D = d; G = g; P = Rings.plan(soft(g.sizes), file.name + d.letters); hot = -1; tick("tree-" + g.mode); visit = null; mood();
    const by = d.author.replace(/\s*[（(\[].*?[)）\]]\s*/g, " ").trim(), who = by && !d.stock && by.length < 40 && !/admin|user|microsoft|windows|office|python|docx|dell|lenovo|acer|asus|hp\b|pc$|用户|\d|[@/\\_]/i.test(by) ? by : "", when = (d.stock ? "" : d.changed || d.created).slice(0, 4);
    worded = was?.worded ?? !!letterOf(); $("m-title").value = was?.title ?? titled(file.name, d, d.own); $("m-line").value = was?.line ?? ""; $("m-name").value = was?.name ?? [who, when].filter(Boolean).join(L === "en" ? ", " : "，"); if (was?.color >= 0) pick(was.color); show(true, !!was);
  }

  /* ---------- from the page to the wall ---------- */
  function adopt() {
    const paras = [[]]; for (let i = 0; i < live.text.length; i++) { const ch = live.text[i], p = paras[paras.length - 1], l = p[p.length - 1]; if (ch === "\n") paras.push([]); else if (l && l.id === live.ids[i]) l.t += ch; else p.push({ id: live.ids[i], t: ch }); }
    D = { live: true, paras: paras.filter(s => s.length), rings: [], words: Reader.count(live.text), letters: Reader.letters(live.text), minutes: null, stock: false, author: "", text: live.text.trim() }; D.rings = batches(live).map(([id, n], i) => ({ id, n, i, words: Reader.count(pieces(D, id)) })); G = sprout(D); P = Rings.plan(soft(G.sizes), live.seed); F = null; if (!$("maker").hidden) shown(); if (open && order && !PREVIEW) keep("tree", pack());
  }
  function hang(was) {
    save(); if (!live.n && !was) { write(); return; } $("ink").blur(); adopt(); worded = was?.worded ?? !!letterOf(); const y = String(new Date().getFullYear());
    if (was || !$("m-name").dataset.live) { $("m-title").value = was?.title ?? ""; $("m-line").value = was?.line ?? ""; $("m-name").value = was?.name ?? y; $("m-name").dataset.live = 1; } if (was?.color >= 0) pick(was.color); show(false); go($("maker"));
  }
  /* a text short enough to sit under its tree */
  const letterOf = () => { const t = D ? D.live ? D.text : D.paras.map(s => s.map(x => x.t).join("").trim()).join("\n") : ""; return t.length >= 3 && t.length <= 1100 && t.split("\n").length <= 40 ? t : ""; };
  const mine = (grow = 1) => slab($("mine"), P, { grow, hot });
  const art = () => ({ title: worded && letterOf() ? "" : $("m-title").value, name: $("m-name").value, line: $("m-line").value, letter: worded ? letterOf() : "", count: count(G.n), plan: P, color: Poster.COLORS[color] });
  /* the print on a wall, before anyone pays */
  function shown() { const [c, w, h] = fit($("print")); if (w && h) { const u = w * .15, pw = w * .8; Poster.frame(c, (w - pw) / 2, w * .05, pw, pw * 1.25, art(), DPR()); Poster.shelf(c, 0, h - u * .5, w, u); } $("print").setAttribute("aria-label", `${$("m-title").value || W.b_h}, ${count(G.n)}`); const can = !!letterOf(); $("m-wrap").hidden = !can; $("m-t").hidden = $("m-more").hidden = can && worded; $("w-with").setAttribute("aria-pressed", worded); $("w-only").setAttribute("aria-pressed", !worded); }
  function show(fresh, stay) {
    const file = !D.live; $("hero").hidden = file; $("hero").classList.toggle("paid", open && !guest); $("result").hidden = !file; $("maker").hidden = false; PARTS.forEach(i => { $(i).hidden = file || open; }); $("keep").hidden = $("wait").hidden = true; $("keep").hidden = open; story(); $("tips").replaceChildren(...tips());
    $("m-h").textContent = open ? (file ? W.p_h : W.p_m) : W.m_h; document.body.classList.toggle("open", open); $("m-pay").hidden = open; $("m-get").hidden = !open; $("send").hidden = $("send-p").hidden = file; $("buy-now").textContent = soonest(); $("m-keep").hidden = !order || guest || PREVIEW; $("r-hang").hidden = open; shown(); if (!file) { still(); return; }
    $("r-n").textContent = count(G.n); $("r-h").textContent = W.r_h; $("r-p").textContent = fill(W["r_" + G.mode], { n: num(G.n), w: num(D.words), u: unit() }) + (G.mode === "saves" && hours() ? fill(W.r_time, { h: num(hours()) }) : ""); $("mine").setAttribute("aria-label", count(G.n)); $("scrub").max = G.n;
    touch(hot < 0 ? G.sizes.reduce((a, v, i, z) => v > z[a] ? i : a, 0) : hot, true); if (fresh && !stay) { scrollTo({ top: 0, behavior: "auto" }); run(1700, g => { mine(g); $("r-n").textContent = count(Math.max(2, Math.round(G.n * g))); }); } else mine(); cards(); if (stay) go($("maker"));
  }
  function touch(i, quiet) { if (!G || i < 0 || i >= G.n) return; hot = i; $("scrub").value = i + 1; const w = Math.max(1, G.words[i]); $("read-n").textContent = fill(w === 1 ? W.ring_at1 : W.ring_at, { i: num(i + 1), n: num(G.n), w: num(w), u: unit() }); $("read-t").textContent = G.read(i).slice(0, 420); if (!quiet) mine(); }
  let due = 0; const aim = e => { if (due) return; const X = e.clientX, Y = e.clientY; due = requestAnimationFrame(() => { due = 0; const b = $("mine").getBoundingClientRect(), R = Math.min(b.width, b.height) * .405, i = Rings.hit(P, (X - b.left - b.width / 2) / R, (Y - b.top - b.height * .515) / R); if (i >= 0 && i !== hot) touch(i); }); };
  const pick = i => { color = i; $$("#cols button").forEach((x, j) => x.setAttribute("aria-pressed", j === i)); if (P) shown(); };

  /* ---------- the link that carries a tree. Ring sizes, title and name sit after the #, which browsers never send to a server ---------- */
  const A64 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_", safe = s => encodeURIComponent(s).replace(/[.!'()*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
  const send = () => `${here()}?lang=${L}#t=1.${color}.${G.n.toString(36)}.${P.seed.toString(36)}.${safe($("m-name").value.slice(0, 40).replace(/(^|[,，])\s*\d{4}$/, ""))}.${safe($("m-title").value.slice(0, 80))}.${Rings.squeeze(G.sizes, 360).map(v => A64[Math.min(63, Math.round(Math.log2(v + 1) * 4))]).join("")}`;
  function arrive(h) { const m = /^#t=1\.(\d)\.([0-9a-z]{1,6})\.([0-9a-z]{1,7})\.([^.]{0,400})\.([^.]{0,900})\.([\w-]{3,400})$/.exec(h || ""); if (!m) return null; const d = s => { try { return decodeURIComponent(s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, "").trim(); } catch (_) { return ""; } }, sizes = [...m[6]].map(c => Math.max(2, Math.round(2 ** (A64.indexOf(c) / 4) - 1))); return { c: Math.min(5, +m[1]), n: Math.max(sizes.length, parseInt(m[2], 36)), plan: Rings.plan(soft(sizes), parseInt(m[3], 36)), name: d(m[4]).slice(0, 40), title: d(m[5]).slice(0, 80) }; }
  const flash = (b, t, back) => { b.textContent = t; setTimeout(() => { b.textContent = W[back]; }, 1800); };
  const copy = async (t, b, back) => { try { await navigator.clipboard.writeText(t); } catch (_) { const i = el("textarea"); i.value = t; i.className = "sr"; document.body.append(i); i.select(); try { document.execCommand("copy"); } catch (_) {} i.remove(); } flash(b, W.linked, back); };
  async function friend() { tick("link"); const url = send(), text = fill(W.share_t, { n: count(G.n) }); if (HAND && navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === "AbortError") return; } } copy(`${text} ${url}`, $("r-friend"), "friend"); }
  function hold(blob) { const r = new FileReader(); r.onload = () => { $("hold-i").src = r.result; $("hold").hidden = false; $("hold-x").focus({ preventScroll: true }); }; r.readAsDataURL(blob); }
  async function file(blob, name) { if (HAND && /^image/.test(blob.type) && !window.claude?.use) return hold(blob); try { const d = window.claude?.use && await claude.use("downloads"); if (d) return void await d.save({ filename: name, data: blob }); } catch (_) { return; } const a = el("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
  async function picture(e) { const b0 = e?.currentTarget || $("r-pic"); tick("share"); const cv = el("canvas"); cv.width = 1080; cv.height = 1350; Poster.draw(cv.getContext("2d"), 1080, 1350, { ...art(), site: host() }); const b = await new Promise(r => cv.toBlob(r, "image/png")), f = new File([b], "my tree.png", { type: "image/png" }); if (HAND && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } } file(b, "my tree.png"); flash(b0, W.saved_pic, b0.dataset.t); }

  /* ---------- the gift card ---------- */
  const gift = () => `${here()}?${L === "en" ? "" : `lang=${L}&`}gift=${order || "sample"}`;
  function card(cv, o, W0, H0) {
    let c, w, h; if (W0) { cv.width = W0; cv.height = H0; c = cv.getContext("2d"); w = W0; h = H0; } else [c, w, h] = fit(cv); if (!w || !h) return; const ink = "#0e2a1d", m = w * .08, T = (t, x, y, s, wt) => { c.font = Poster.font(wt, s); c.fillText(t, x, y); }; c.fillStyle = "#ffd84d"; c.fillRect(0, 0, w, h);
    Rings.draw(c, GIFT, { x: w * .5, y: w * .458, R: w * .32, sprig: true, gap: 2.4 / (w * .32) }); c.fillStyle = ink; c.textBaseline = "alphabetic"; c.textAlign = "left"; const s = w * .112, y1 = w * .952; W.c_h2.forEach((t, i) => T(t, m - s * .03, y1 + i * s, s, 800));
    const q = w * .235, qy = h - w * .068 - q; c.fillStyle = "#ffffff"; c.fillRect(m, qy, q, q); if (o.url && window.qrcode) { const k = qrcode(0, "L"); k.addData(o.url); k.make(); const N = k.getModuleCount(), pad = q * .07, u = (q - 2 * pad) / N; c.fillStyle = ink; for (let r = 0; r < N; r++) for (let i = 0; i < N; i++) if (k.isDark(r, i)) c.fillRect(m + pad + i * u, qy + pad + r * u, u + .3, u + .3); } else { c.fillStyle = ink; const u = q / 9; for (const [a, b] of [[1, 1], [5, 1], [1, 5]]) { c.fillRect(m + a * u, qy + b * u, 3 * u, 3 * u); c.fillStyle = "#fff"; c.fillRect(m + (a + .6) * u, qy + (b + .6) * u, 1.8 * u, 1.8 * u); c.fillStyle = ink; c.fillRect(m + (a + 1) * u, qy + (b + 1) * u, u, u); } c.fillRect(m + 5.4 * u, qy + 5.4 * u, 1.1 * u, 1.1 * u); c.fillRect(m + 6.9 * u, qy + 6.9 * u, 1.1 * u, 1.1 * u); }
    c.fillStyle = ink; const X = m + q + w * .045, who = [["to", W.c_to], ["from", W.c_from]].filter(([k]) => (o[k] || "").trim()).map(([k, t]) => fill(t, { x: o[k].trim() })), f = w * .042, t = w * .033, tall = who.length * f * 1.28 + (who.length ? w * .014 : 0) + W.c_p2.length * t * 1.36; let y = qy + (q - tall) / 2;
    for (const l of who) { let z = f; c.font = Poster.font(600, z); while (c.measureText(l).width > w - m - X && z > f * .5) { z *= .95; c.font = Poster.font(600, z); } y += f * 1.28; T(l, X, y - f * .3, z, 600); } if (who.length) y += w * .014; W.c_p2.forEach(l => { y += t * 1.36; T(l, X, y - t * .34, t, 500); });
  }

  /* ---------- buying ---------- */
  const DB = () => new Promise((ok, no) => { const r = indexedDB.open("rings", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const keep = async (k, v) => { try { const d = await DB(); await new Promise((ok, no) => { const t = d.transaction("f", "readwrite"); v ? t.objectStore("f").put(v, k) : t.objectStore("f").delete(k); t.oncomplete = ok; t.onerror = no; }); } catch (_) {} };
  const kept = async k => { try { const d = await DB(); return await new Promise((ok, no) => { const r = d.transaction("f").objectStore("f").get(k); r.onsuccess = () => ok(r.result); r.onerror = no; }); } catch (_) { return null; } };
  const pack = () => ({ ...(D.live ? { live: { text: live.text, ids: live.ids, cur: live.cur, seed: live.seed } } : { name: F.name, u8: F.u8 }), at: Date.now(), is: { title: $("m-title").value, name: $("m-name").value, line: $("m-line").value, color, worded } });
  async function buy(e) { e.preventDefault(); if (!D) return; if (PREVIEW) { open = true; order = "preview"; show(false); go($("maker")); return; } if (!TILL) return; $("buy").disabled = true; await keep("tree", pack()); tick("buy-print"); location.href = `${TILL}?buy=${L}&item=print`; }
  async function present(e) { e.preventDefault(); if (PREVIEW) { order = "preview"; await giving(); return; } if (!TILL) return; tick("buy-gift"); location.href = `${TILL}?buy=${L}&item=gift`; }
  const hide = () => ["hero", "result", "story", "maker", "keep", "faq", ...PARTS].forEach(i => { $(i).hidden = true; });
  async function giving() { hide(); $("wait").hidden = true; $("giftdesk").hidden = false; try { await lib("lib/qr.js"); } catch (_) {} still(); scrollTo(0, 0); }
  const again = async () => { const f = await kept("tree"); if (!f || Date.now() - f.at > 366 * 864e5) return false; if (f.live) { $("wait").hidden = true; $("hero").hidden = false; restore(f.live); hang(f.is || {}); say(); } else if (f.u8) await take({ name: f.name, size: f.u8.length, arrayBuffer: async () => f.u8.buffer.slice(f.u8.byteOffset, f.u8.byteOffset + f.u8.byteLength) }, f.is || {}); return !!D; };
  const ask = async id => { try { return await (await fetch(`${TILL}?paid=${encodeURIComponent(id)}`, { credentials: "omit" })).json(); } catch (_) { return { ok: false, why: "down" }; } };
  async function paid(id) {
    demo = null; order = id; hide(); $("wait").hidden = false; $("wait-h").textContent = W.pay_wait; const r = await ask(id); if (!r.ok) { $("wait-h").textContent = r.why === "refunded" ? W.pay_gone : W.pay_no; return; }
    item = r.item; if (item === "evidence") { location.replace(`accused?lang=${L}&paid=${encodeURIComponent(id)}`); return; } $("m-back").hidden = $("g-back").hidden = !r.refundable; if (item === "gift") return giving();
    open = true; if (!(await again())) { $("wait").hidden = true; $("hero").hidden = false; $("hero").classList.add("paid"); const d = await kept("draft"); if (d && d.text) restore(d); else begin(false); say(); still(); }
  }
  async function given(id) { demo = null; hide(); $("wait").hidden = false; $("wait-h").textContent = W.pay_wait; const r = await ask(id); if (!r.ok || r.item === "evidence") { $("wait-h").textContent = W.rg_no; return; } order = id; open = guest = true; if (await again()) return; $("wait").hidden = true; $("hero").hidden = false; $("faq").hidden = false; mood(); say(); tick("gift-open"); const d = await kept("draft"); if (d && d.text) restore(d); else play(); }
  async function out(kind) {
    const b = $(kind), v = $("size").value, z = v === "phone" ? Poster.PHONE : Poster.SIZES.find(s => s.name === v), nm = `${((worded && letterOf() ? letterOf().split("\n")[0] : $("m-title").value) || W.title).replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 60)}${z.px ? " phone" : " " + z.name.replace("×", "x")}`; b.disabled = true; b.textContent = W.making; $("m-err").hidden = true; await wait(30);
    try { if (art().letter && document.fonts) await document.fonts.load(Poster.serif(40)).catch(() => {}); let f; if (kind === "pdf" && !z.px) { await lib("lib/pdf-lib.min.js"); f = await Poster.pdf(z, art(), PDFLib); } else f = await Poster.jpg(z, art()); const pdf = f.type === "application/pdf"; tick("got"); if (HAND && !pdf) { const x = new File([f], nm + ".jpg", { type: f.type }); if (navigator.canShare?.({ files: [x] })) { try { await navigator.share({ files: [x] }); return; } catch (e) { if (e.name === "AbortError") return; } } } await file(f, `${nm}.${pdf ? "pdf" : "jpg"}`); if (!PREVIEW) keep("tree", pack()); }
    catch (x) { console.error(x); $("m-err").textContent = W.e_make; $("m-err").hidden = false; } finally { b.disabled = false; b.textContent = W[kind]; }
  }
  const sure = {}; async function back(k) { const b = $(k + "-back"), t = $(k + "-back-t"); if (Date.now() - (sure[k] || 0) > 8000) { sure[k] = Date.now(); b.textContent = W.back_sure; return; } b.disabled = true; let r; try { r = await (await fetch(`${TILL}?refund`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "omit", body: JSON.stringify({ id: order }) })).json(); } catch (_) { r = { ok: false }; } t.textContent = r.ok ? W.back_ok : r.why === "late" ? W.back_late : W.back_no; b.hidden = r.ok || r.why === "late"; b.disabled = false; b.textContent = W.back; if (r.ok) keep("tree", null); }

  /* ---------- wiring ---------- */
  const lang = l => { L = TREE[l] ? l : "en"; say(); still(); if (!live.on && !D && !visit && (demo || live.text)) play(); };
  $$(".lang button").forEach(b => b.addEventListener("click", () => { lang(b.dataset.l); try { localStorage.setItem("lang", L); } catch (_) {} }));
  $("file").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; take(f); });
  const ink = $("ink"); ink.addEventListener("focus", () => { if (!live.on) begin(false); }); ink.addEventListener("pointerdown", () => { if (!live.on) begin(false); }); ink.addEventListener("scroll", () => { $("back").scrollTop = ink.scrollTop; }); ink.addEventListener("compositionstart", () => { typing = true; clearTimeout(nap); }); ink.addEventListener("compositionend", () => { typing = false; nap = setTimeout(save, 850); });
  ink.addEventListener("input", () => { if (!live.on) return; if (!change(ink.value)) return; status(W.typing); paint(); clear(); clearTimeout(nap); clearTimeout(offer); if (!ink.value) { live.cur++; live.dirty = false; live.n = 0; live.ids = []; grown(); $("tip").hidden = $("live-b").hidden = true; status(W.ready); keep("draft", null); return; } if (typing) { if (L === "en" && /Android/i.test(navigator.userAgent)) nap = setTimeout(save, 1500); return; } const at = live.text[ink.selectionEnd - 1] || ""; if (live.since > (/[\u3400-\u9fff]/.test(live.text) ? 45 : 120) && /[\s.,!?;:，。！？；：]/.test(at)) return save(); nap = setTimeout(save, 850); });
  ink.addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (!typing) save(); } }); ink.addEventListener("paste", () => { setTimeout(() => { if (!typing) save(); }, 60); });
  ["tip-b", "live-b"].forEach(i => $(i).addEventListener("click", () => mode === "split" ? split() : live.on ? hang() : write())); ["go-top", "go-write", "go-letter", "go-end"].forEach(i => $(i).addEventListener("click", write)); $("k-print").addEventListener("click", () => { if (D) go($("maker")); else if (live.on && live.n) hang(); else write(); });
  let deep = 0; const has = e => [...(e.dataTransfer?.types || [])].includes("Files");
  addEventListener("dragenter", e => { if (has(e)) { deep++; $("over").hidden = false; } }); addEventListener("dragleave", e => { if (has(e) && --deep <= 0) { deep = 0; $("over").hidden = true; } }); addEventListener("dragover", e => { if (has(e)) e.preventDefault(); });
  addEventListener("drop", e => { if (!has(e)) return; e.preventDefault(); deep = 0; $("over").hidden = true; take(e.dataTransfer.files[0]); });
  $("mine").addEventListener("pointermove", e => { if (e.pointerType === "mouse") aim(e); }); $("mine").addEventListener("pointerdown", aim); $("scrub").addEventListener("input", e => touch(+e.target.value - 1));
  $("cols").replaceChildren(...Poster.COLORS.map((c, i) => { const b = el("button"); b.type = "button"; b.style.background = c.bg; b.setAttribute("aria-pressed", i === 0); b.addEventListener("click", () => pick(i)); return b; }));
  const with_ = v => { worded = v; if (!v && !$("m-title").value && D?.live) $("m-title").value = D.text.split("\n")[0].replace(/[\s,，:：.。!！]+$/, "").slice(0, 60); shown(); }; $("w-with").addEventListener("click", () => with_(true)); $("w-only").addEventListener("click", () => with_(false));
  $("hold-x").addEventListener("click", () => { $("hold").hidden = true; $("hold-i").removeAttribute("src"); }); addEventListener("keydown", e => { if (e.key === "Escape" && !$("hold").hidden) $("hold-x").click(); });
  ["m-title", "m-name", "m-line"].forEach(i => $(i).addEventListener("input", shown)); $("m-form").addEventListener("submit", buy); $("g-buy").addEventListener("click", present); $("r-friend").addEventListener("click", friend); ["r-pic", "send"].forEach(i => $(i).addEventListener("click", picture));
  $("jpg").addEventListener("click", () => out("jpg")); $("pdf").addEventListener("click", () => out("pdf")); $("size").addEventListener("change", () => { $("pdf").hidden = $("size").value === "phone"; }); $("m-back").addEventListener("click", () => back("m")); $("g-back").addEventListener("click", () => back("g"));
  ["g-to", "g-from"].forEach(i => $(i).addEventListener("input", () => card($("gcard"), { to: $("g-to").value, from: $("g-from").value, url: gift() })));
  $("g-get").addEventListener("click", async () => { const cv = el("canvas"); card(cv, { to: $("g-to").value, from: $("g-from").value, url: gift() }, 1500, 2100); tick("got"); file(await new Promise(r => cv.toBlob(r, "image/jpeg", .94)), "a tree for you.jpg"); }); $("g-copy").addEventListener("click", () => copy(gift(), $("g-copy"), "gd_copy"));
  /* the evidence page picks up the file that is already open here */
  $("a-go").addEventListener("click", async e => { if (!F || PREVIEW) return; e.preventDefault(); await keep("file", { name: F.name, u8: F.u8, at: Date.now() }); location.href = `accused?lang=${L}&go=1`; });
  let rs, rw = innerWidth; addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => { if (innerWidth !== rw || !HAND) { rw = innerWidth; still(); paint(); } }, 120); });
  addEventListener("hashchange", () => { const v = arrive(location.hash); if (v && !D) { demo = null; visit = v; mood(); say(); grown(); scrollTo(0, 0); } });
  /* the paragraph fills with color, visit by visit, the first time it is seen */
  const eyes = new IntersectionObserver(a => a.forEach(async x => { if (!x.isIntersecting) return; eyes.unobserve(x.target); const s = x.target; s.dataset.seen = 1; for (let v = 1; v <= 12; v++) { if (!CALM) await wait(230); $$(`#tale0 mark[data-v="${v}"]`).forEach(m => m.classList.remove("wait0")); $("pop-n").textContent = fill(W.a_n, { n: v }); } }), { threshold: .45 }); eyes.observe($("show"));
  let saved; try { saved = localStorage.getItem("lang"); } catch (_) {} const nav = (navigator.languages || [navigator.language || "en"]).find(x => /^(zh|en)/i.test(x)) || "en", ID = /^cs_(live|test)_\w{10,}$/, back0 = TILL && ID.test(Q.get("paid") || "") ? "paid" : TILL && ID.test(Q.get("gift") || "") ? "gift" : ""; visit = back0 ? null : arrive(location.hash); mood();
  lang(Q.get("lang") || saved || (!/^zh/i.test(nav) ? "en" : /hant|tw|hk|mo/i.test(nav) ? "hant" : "zh")); pick(0);
  (document.fonts ? Promise.all([document.fonts.load(Poster.font(800, 20)), document.fonts.load(Poster.font(600, 20)), document.fonts.load(Poster.font(500, 20)), document.fonts.load(Poster.serif(20)), document.fonts.ready]) : Promise.resolve()).catch(() => {}).then(async () => {
    still(); if (back0 === "paid") return paid(Q.get("paid")); if (back0 === "gift") return given(Q.get("gift")); if (visit) return grown(); if (D || live.on) return; const d = await kept("draft"); if (D || live.on) return; if (d && Date.now() - d.at > 30 * 864e5) keep("draft", null); else if (d && d.text) return restore(d); if (Q.has("write")) return write(); new IntersectionObserver((a, o) => { if (a.some(x => x.isIntersecting)) { o.disconnect(); play(); } }, { threshold: .25 }).observe($("stage"));
  });
  window.RINGS = { take, get data() { return D; }, get grown() { return G; }, get live() { return live; }, send: () => send() };
})();
