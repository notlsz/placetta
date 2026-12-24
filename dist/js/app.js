/* The page. Reads the file here in the browser, draws it, and only ever talks to the till about payment. */
(function () {
  const $ = id => document.getElementById(id), $$ = s => [...document.querySelectorAll(s)], Q = new URLSearchParams(location.search), CALM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DEMO = { key: "3996420", sizes: window.DEMO_SIZES || [] };
  const PREVIEW = !!window.RINGS_PREVIEW; let L = "en", W = WORDS.en, F = null, D = null, P = null, hot = -1, order = "", olds = [], swatch = 0, pdf = null;
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m), num = n => n.toLocaleString("en-US"), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const count = n => n === 0 ? W.r_0 : n === 1 ? W.r_1 : fill(W.r_n, { n: num(n) });
  /* Counts how often each button is used. Never sends anything about the file. */
  const tick = k => { if (TILL) try { fetch(`${TILL}?n=${k}`, { mode: "no-cors", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => {}); } catch (_) {} };

  try { if (!sessionStorage.getItem("seen")) { sessionStorage.setItem("seen", 1); tick("visit"); } } catch (_) {}

  /* ---------- drawing ---------- */
  function fit(cv) { const r = cv.getBoundingClientRect(), k = Math.min(2.5, devicePixelRatio || 1), w = Math.round(r.width * k), h = Math.round(r.height * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext("2d"); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, r.width, r.height); return [c, r.width, r.height]; }
  const demoPlan = () => Rings.plan(DEMO.sizes.length ? DEMO.sizes : [900, 300, 700, 120, 400, 900, 200, 600, 350, 800], DEMO.key);
  function slab(cv, plan, o = {}) { const [c, w, h] = fit(cv); if (!w || !h) return; const s = Math.min(w, h); Rings.draw(c, plan, { x: w / 2, y: h * (o.sprig === false ? .485 : .515), R: s * (o.sprig === false ? .435 : .405), sprig: true, ...o }); }
/* Which words went in when is made up for the drawing. The 59 rings beside it are a real paper's. */
  const SHEET = (() => { let a = 7; const r = () => { a = Math.imul(a ^ a >>> 15, 2246822519) + 0x9e3779b9 | 0; return ((a ^ a >>> 13) >>> 0) / 4294967296; }, T = ["#ffdf94", "#bfe6ff", "#bdeecb", "#ffcbd9", "#e0d3ff", "#ffd1b0", "#e6ece8"], out = []; let last = -1; for (let row = 0; row < 11; row++) { const end = row % 5 === 4 ? .46 + r() * .2 : 1; let x = 0; while (x < end - .02) { let w = .1 + r() * .24; if (end - x - w < .09) w = end - x; w = Math.min(w, end - x); let k = Math.floor(r() * T.length); if (k === last) k = (k + 1) % T.length; last = k; out.push({ row, x, w, k: T[k], at: r() * .92 }); x += w; } } return out; })();
  function hero(grow = 1) {
    const cv = $("demo"); if (!cv.offsetParent) return; const [c, w, h] = fit(cv), small = innerWidth <= 860, x = w * (small ? .05 : .057), pw = w * (small ? .5 : .46), y = h * (small ? .1 : .115), box = (X, Y, W1, H1, r) => { c.beginPath(); c.roundRect(X, Y, W1, H1, r); c.fill(); };
    c.save(); c.shadowColor = "rgba(14,42,29,.26)"; c.shadowBlur = 34; c.shadowOffsetY = 14; c.fillStyle = "#fff"; box(x, y, pw, h * 1.1, 14); c.restore(); const m = pw * .09, lh = (h - y) / 12.4, bh = lh * .56; c.fillStyle = "#0e2a1d"; box(x + m, y + m * .95, pw * .42, bh * .92, 4);
    for (const q of SHEET) { const g = Math.max(0, Math.min(1, (grow - q.at) / .08)); if (g <= 0) continue; c.fillStyle = q.k; const X = x + m + q.x * (pw - 2 * m), W1 = q.w * (pw - 2 * m) - pw * .008; box(X, y + m * .95 + lh * (q.row + 1.45), Math.max(2, W1 * g), bh, bh * .28); }
    Rings.draw(c, demoPlan(), { x: w * (small ? .775 : .765), y: h * (small ? .5 : .53), R: small ? w * .172 : Math.min(h * .385, w * .19), grow, sprig: true, gap: small ? .03 : undefined });
  }
  const ease = t => 1 - Math.pow(1 - t, 3);
  function run(ms, f) { if (CALM) return f(1); const t0 = performance.now(); (function go(t) { const x = Math.min(1, (t - t0) / ms); f(ease(x)); if (x < 1) requestAnimationFrame(go); })(t0); }
  function still() { hero(); slab($("mark"), Rings.plan([5, 9, 14, 20, 30], "mark"), { sprig: true, crack: false }); slab($("one"), Rings.plan([100], "one"), { crack: false, sprig: false }); slab($("many"), demoPlan(), { sprig: false }); slab($("last"), demoPlan()); if (P) mine(); if (D) card(); }
  const mine = (grow = 1) => slab($("mine"), P, { grow, hot });

  /* ---------- words ---------- */
  function say() {
    W = WORDS[L]; document.documentElement.lang = { en: "en", zh: "zh-CN", hant: "zh-Hant" }[L]; document.title = W.name;
    $$("[data-t]").forEach(e => { e.textContent = W[e.dataset.t]; }); $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === L)); $("file").setAttribute("aria-label", W.open);
    $("st-p").textContent = fill(W.st_p, { n: num(STUDY.n), b: STUDY.code }); $("study").hidden = !STUDY.n; bars();
    $("qa").replaceChildren(...W.faq.map(([q, a, to, name]) => { const d = el("div"), p = el("p", "", a); if (to) { const l = el("a", "", name); l.href = to; p.append(" ", l); } d.append(el("h3", "", q), p); return d; }));
    $("plan-list").replaceChildren(...W.plan.map(([q, a]) => { const d = el("div"); d.append(el("h3", "", q), el("p", "", a)); return d; }));
    $("b-who").replaceChildren(...W.b_who_o.map((t, i) => { const o = el("option", "", t); o.value = i; return o; }));
    if (!$("s-name").value || Object.values(WORDS).some(w => w.save_name === $("s-name").value)) $("s-name").value = W.save_name;
    if (navigator.canShare && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) $("s-go").textContent = W.share;
    $("r-save").textContent = W.save; $("soon").hidden = !!TILL || PREVIEW; page(); if (D) { show(false); }
  }
  function bars() {
    const y = STUDY.years, top = Math.max(1, ...y.map(v => v.p)), b = $("bars"); b.setAttribute("aria-label", `${W.st_axis}: ${y.map(v => `${v.y} ${v.p}`).join(", ")}`);
    b.replaceChildren(...y.map(v => { const d = el("div", v.y >= 2025 ? "after" : ""), i = el("i"), n = el("b", "", String(v.p)); i.style.height = `${Math.max(1.5, v.p / top * 88)}%`; i.append(n); d.append(i, el("span", "", innerWidth < 620 ? `’${String(v.y).slice(2)}` : String(v.y))); return d; }));
  }
  const time = m => m < 1 ? W.less : m < 60 ? (m === 1 ? W.min1 : fill(W.min, { x: m })) : (Math.round(m / 60) === 1 ? W.hr1 : fill(W.hr, { h: num(Math.round(m / 60)) }));
  const day = s => { const d = new Date(s); return isNaN(d) ? "" : d.toLocaleDateString({ en: "en-US", zh: "zh-CN", hant: "zh-TW" }[L], { year: "numeric", month: "short", day: "numeric" }); };

  /* ---------- opening a file ---------- */
  const oops = m => { const e = order ? $("d-err") : D ? $("err") : $("err"); if (D && !order) { $("hero").hidden = false; $("result").hidden = true; hero(); } e.textContent = m; e.hidden = false; e.scrollIntoView({ block: "center", behavior: CALM ? "auto" : "smooth" }); };
  const NEED = /^(word\/(document|settings)\.xml|docProps\/(app|core)\.xml)$/;
  function parse(u8) {
    if (u8[0] === 0xd0 && u8[1] === 0xcf) throw new Error("doc"); if (u8[0] === 0x25 && u8[1] === 0x50 && u8[2] === 0x44) throw new Error("pdf"); if (u8[0] !== 0x50 || u8[1] !== 0x4b) throw new Error("not");
    let z; try { z = fflate.unzipSync(u8, { filter: f => NEED.test(f.name) && f.originalSize < 150e6 }); } catch (_) { throw new Error("bad"); }
    const o = {}; for (const k in z) o[k] = fflate.strFromU8(z[k]); if (!o["word/document.xml"]) throw new Error("not"); try { return Reader.read(o); } catch (_) { throw new Error("bad"); }
  }
  async function take(file) {
    if (!file) return; $("err").hidden = true; if (file.size > 80e6) return oops(W.e_big);
    let u8, d; try { u8 = new Uint8Array(await file.arrayBuffer()); d = parse(u8); } catch (e) { tick("wrong"); return oops(W["e_" + e.message] || W.e_bad); }
    F = { name: file.name, size: file.size, u8 }; D = d; P = Rings.plan(d.rings.length ? d.rings.map(r => r.n) : [1], file.name + d.letters); hot = -1; olds = []; pdf = null;
    tick("scan-" + Reader.verdict(d)); show(true);
  }

  /* ---------- the result ---------- */
  const likely = d => { const g = STUDY.lengths.find(g => d.words < g.to); if (!g || !g.q) return null; let n = 0; for (const v of g.q) if (v < d.rings.length) n++; return Math.min(99, Math.round(n / g.q.length * 100)); };
  function show(fresh) {
    const v = Reader.verdict(D), n = D.rings.length, sell = v === "strong" || v === "some", o = { n: num(n), m: num(D.mixedN), k: num(D.paras.length), p: Math.max(1, Math.round(D.top * 100)), w: num(D.words) };
    const k = v !== "none" || n ? v : D.google ? "google" : D.libre ? "libre" : /^(Microsoft Office Word|WPS)/i.test(D.made) && !D.stock ? "clean" : "made";
    $("hero").hidden = true; $("result").hidden = false; $("r-n").textContent = count(n); $("r-h").textContent = W[k + "_h"]; $("r-p").textContent = fill(W[k + "_p"], o);
    const x = likely(D); $("r-rank").hidden = !(sell && x >= 20); $("r-rank").textContent = fill(W.rank, { x }); $("r-buy").hidden = !sell || !!order; $("r-buy").textContent = W.buy_h; $("r-save").hidden = n < 2 || v === "short";
    $("r-buy").className = "btn"; $("mine").setAttribute("aria-label", count(n));
    $("read").hidden = n < 2; $("scrub").max = Math.max(1, n); if (n > 1) touch(hot < 0 ? D.rings.map(r => r.n).reduce((a, v, i, z) => v > z[a] ? i : a, 0) : hot);
    facts(); $("plan").hidden = !(v === "thin" || v === "none") || !!order; $("free-letter").textContent = Letters.free({ who: 0 });
    $("share").hidden = n < 2 || v === "short"; $("why").hidden = !!order; $("study").hidden = !!order || !STUDY.n; $("faq").hidden = !!order; $("end").hidden = true; $("get").hidden = !!order || !sell;
    $("buy").hidden = !(TILL || PREVIEW) || !sell; if (PREVIEW) $("buy").textContent = W.try; $("start").hidden = true; $("soon").hidden = !!TILL || PREVIEW; page(); { const m = document.querySelector("main"); m.insertBefore($("get"), $("share")); } if (order) desk();
    if (fresh) { scrollTo({ top: 0, behavior: "auto" }); run(1500, g => { mine(g); if (n > 1) $("r-n").textContent = count(Math.max(2, Math.round(n * g))); }); } else mine();
    card();
  }
  function facts() {
    const list = [], add = (b, s) => { const d = el("div"); d.append(el("b", "", b)); if (s) d.append(el("span", "", s)); list.push(d); };
    if (!D.stock) {
      if (D.minutes !== null) add(fill(W.f_min, { x: time(D.minutes) }), D.words / Math.max(1, D.minutes) > 25 ? W.f_low : "");
      if (D.saves) add(fill(W.f_saves, { x: num(D.saves) }));
      if (D.created && D.changed) add(fill(W.f_dates, { a: day(D.created), b: day(D.changed) }));
      if (D.author) add(fill(W.f_author, { x: D.author }), D.last && D.last !== D.author ? "" : W.f_who); if (D.last && D.last !== D.author) add(fill(W.f_last, { x: D.last }), W.f_who);
    }
    if (!list.length) add(W.f_none); $("fact-list").replaceChildren(...list); $("facts").hidden = Reader.verdict(D) === "short" || !D.rings.length;
  }
  function touch(i) {
    const r = D && D.rings[i]; if (!r) return; hot = i; $("scrub").value = i + 1; const w = Math.max(1, r.words); $("read-n").textContent = fill(w === 1 ? W.ring_at1 : W.ring_at, { i: num(i + 1), n: num(D.rings.length), w: num(w) });
    const t = []; let len = 0; for (const s of D.paras) { for (const x of s) if (x.id === r.id && x.t.trim()) { t.push(x.t.trim().replace(/\s+/g, " ")); len += x.t.length; } if (len > 420) break; }
    $("read-t").textContent = t.join(" … ").slice(0, 420); mine();
  }
  const aim = e => { const b = $("mine").getBoundingClientRect(), R = Math.min(b.width, b.height) * .405, i = Rings.hit(P, (e.clientX - b.left - b.width / 2) / R, (e.clientY - b.top - b.height * .515) / R); if (i >= 0 && i !== hot && D.rings.length > 1) touch(i); };

  /* ---------- the picture to share ---------- */
  const COLS = ["#bfe9ff", "#ffd84d", "#0d6b45", "#ff9a6b", "#ffffff"];
  function card(cv = $("card")) {
    if (!D || !P) return; const c = cv.getContext("2d"), w = 1080, h = 1350, bg = COLS[swatch], ink = bg === "#0d6b45" ? "#ffffff" : "#0e2a1d"; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = ink; c.textAlign = "center"; c.textBaseline = "alphabetic";
    const fam = `"National Park","PingFang SC","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",sans-serif`, line = (t, y, s, wt) => { c.font = `${wt} ${s}px ${fam}`; const m = c.measureText(t).width; if (m > 940) c.font = `${wt} ${Math.floor(s * 940 / m)}px ${fam}`; c.fillText(t, w / 2, y); };
    line($("s-name").value || W.save_name, 138, 62, 700); line(count(D.rings.length), 282, 142, 800); Rings.draw(c, P, { x: w / 2, y: 762, R: 372, sprig: true, leaf: bg === "#0d6b45" ? ["#5fdd92", "#37c871"] : undefined }); line(W.name, 1256, 50, 800); line((window.RINGS_SITE || location.origin).replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""), 1302, 28, 500); cv.setAttribute("aria-label", `${$("s-name").value}: ${count(D.rings.length)}`);
  }
  async function shareIt() {
    card(); const b = await new Promise(r => $("card").toBlob(r, "image/png")), f = new File([b], "my rings.png", { type: "image/png" }), url = location.origin + "/", text = `${fill(W.share_t, { t: $("s-name").value || W.save_name, n: num(D.rings.length) })} ${url}`; tick("share");
    if (navigator.canShare?.({ files: [f] }) && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) { try { await navigator.share({ files: [f], text }); return; } catch (e) { if (e.name === "AbortError") return; } }
    save(b, "my rings.png"); $("s-go").textContent = W.saved; setTimeout(() => { $("s-go").textContent = W.save; }, 1600);
  }
  async function save(blob, name) { try { const d = window.claude?.use && await claude.use("downloads"); if (d) return void await d.save({ filename: name, data: blob }); } catch (_) { return; } const a = el("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }

  /* ---------- a look at the evidence file ---------- */
  const SAMPLE = [[[1, "Every spring my grandmother "], [2, "refused to throw away "], [1, "the seed envelopes from the year before. "], [4, "I thought she was being stubborn. "], [3, "She was running an experiment that had lasted, by my count, thirty-one years, and "], [5, "the drawer was her laboratory."]], [[3, "Seed saving is usually described as thrift. "], [6, "This paper argues that it is closer to record keeping: "], [3, "each envelope holds a decision about which plant did best, "], [7, "and the handwriting on it says why."]], [[2, "Historians of science have been slow to count this as research, "], [8, "partly because it happened in kitchens. "], [2, "The notebooks that survive "], [6, "suggest they should have."]]];
  function page() {
    const box = $("page-in"), real = D && ["strong", "some"].includes(Reader.verdict(D)); let paras;
    if (real) { const n = new Map(D.rings.map(r => [r.id, r.i])); paras = []; let len = 0; for (const s of D.paras) { if (s.map(x => x.t).join("").trim().length < 60 && len) continue; paras.push(s.map(x => [n.get(x.id) ?? 0, x.t])); len += s.reduce((a, x) => a + x.t.length, 0); if (len > 760) break; } let left = 860; paras = paras.map(s => s.map(([i, t]) => { const u = t.slice(0, Math.max(0, left)); left -= t.length; return [i, u]; }).filter(x => x[1])).filter(s => s.length); } else paras = SAMPLE;
    box.replaceChildren(el("h4", "", "The paper, batch by batch")); let last = -1, tone = 0;
    for (const s of paras) { const p = el("p"); for (const [i, t] of s) { if (i !== last) { tone = i % 3 === tone && last !== -1 ? (tone + 1) % 3 : i % 3; last = i; } p.append(el("span", "t" + tone, t)); } box.append(p); }
    $("page").querySelector(".tag").hidden = !!real;
  }

  /* ---------- buying ---------- */
  const DB = () => new Promise((ok, no) => { const r = indexedDB.open("rings", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const keep = async v => { try { const d = await DB(); await new Promise((ok, no) => { const t = d.transaction("f", "readwrite"); v ? t.objectStore("f").put(v, "file") : t.objectStore("f").delete("file"); t.oncomplete = ok; t.onerror = no; }); } catch (_) {} };
  const kept = async () => { try { const d = await DB(); return await new Promise((ok, no) => { const r = d.transaction("f").objectStore("f").get("file"); r.onsuccess = () => ok(r.result); r.onerror = no; }); } catch (_) { return null; } };
  async function buy(e) { e.preventDefault(); if (PREVIEW && F) { order = "preview"; $("d-h").textContent = W.paid_h; show(false); $("desk").scrollIntoView(); return; } if (!TILL || !F) return; await keep({ name: F.name, u8: F.u8, at: Date.now() }); tick("buy-evidence"); location.href = `${TILL}?buy=${L}&item=evidence`; }
  async function paid(id) {
    const d = $("desk"); order = id; $("hero").hidden = true; ["why", "study", "get", "faq", "end"].forEach(i => { $(i).hidden = true; }); d.hidden = false; $("d-h").textContent = W.pay_wait;
    let r; try { r = await (await fetch(`${TILL}?paid=${encodeURIComponent(id)}`, { credentials: "omit" })).json(); } catch (_) { r = { ok: false }; }
    if (!r.ok) { $("d-h").textContent = r.why === "refunded" ? W.pay_gone : W.pay_no; return; }
    $("d-h").textContent = W.paid_h; $("d-keep").hidden = false; $("d-back").hidden = !r.refundable; const f = await kept();
    if (f && f.u8 && Date.now() - f.at < 90 * 864e5) await take({ name: f.name, size: f.u8.length, arrayBuffer: async () => f.u8.buffer.slice(f.u8.byteOffset, f.u8.byteOffset + f.u8.byteLength) }); if (!D) $("d-open").hidden = false;
  }
  function desk() { const v = Reader.verdict(D); $("desk").hidden = false; $("d-open").hidden = true; $("d-form").hidden = !D.rings.length || v === "short"; const main = document.querySelector("main"); main.insertBefore($("desk"), $("result")); $("result").style.minHeight = "auto"; }
  const lib = s => new Promise((ok, no) => { if (document.querySelector(`script[src="${s}"]`)) return ok(); const e = el("script"); e.src = s; e.onload = ok; e.onerror = () => { e.remove(); no(new Error("net")); }; document.head.append(e); });
  async function make(e) {
    e.preventDefault(); const b = $("b-make"); b.disabled = true; b.textContent = W.b_making; $("d-err").hidden = true;
    try {
      await lib("lib/pdf-lib.min.js"); await lib("lib/fontkit.umd.min.js"); await lib("js/evidence.js");
      const o = { name: $("b-name").value.trim(), who: +$("b-who").value, to: $("b-to").value.trim(), course: $("b-course").value.trim(), esl: L !== "en", sample: !!window.RINGS_SAMPLE, n: num(D.rings.length), m: num(D.mixedN), k: num(D.paras.length) };
      const art = document.createElement("canvas"); art.width = art.height = 1100; Rings.draw(art.getContext("2d"), P, { x: 550, y: 566, R: 446, sprig: true });
      const flat = document.createElement("canvas"); flat.width = flat.height = 500; Rings.draw(flat.getContext("2d"), Rings.plan([100], "one"), { x: 250, y: 243, R: 212, crack: false });
      pdf = await Evidence.make({ d: D, file: F, o, olds, study: STUDY, rank: likely(D), art: art.toDataURL("image/png"), plain: flat.toDataURL("image/png"), site: window.RINGS_SITE || location.origin + "/", font: async p => new Uint8Array(await (await fetch("fonts/" + p)).arrayBuffer()) });
      $("t-reply").textContent = Letters.reply(o); $("t-appeal").textContent = Letters.appeal(o); $("t-ask").replaceChildren(...Letters.asks(D, o.name).map(a => { const d = el("div"); const q = el("h3", "", a.q); q.lang = "en"; d.append(q, el("p", "", fill(W[a.k], a.o))); return d; }));
      $("d-h").textContent = W.b_ready; $("d-done").hidden = false; tick("made"); $("d-h").scrollIntoView({ behavior: CALM ? "auto" : "smooth" });
    } catch (x) { console.error(x); $("d-err").textContent = W.e_bad; $("d-err").hidden = false; } b.disabled = false; b.textContent = W.b_make;
  }
  async function old(file) { if (!file || !D) return; let line; try { const d = parse(new Uint8Array(await file.arrayBuffer())), mine = new Set(D.rings.map(r => r.id)), a = d.rings.filter(r => mine.has(r.id)).length; if (a > 0) { olds = olds.filter(x => x.name !== file.name).concat({ name: file.name, shared: a, rings: d.rings.length, words: d.words, changed: d.changed }); line = fill(W.b_old_ok, { f: file.name, a: num(a), b: num(d.rings.length) }); } else line = fill(W.b_old_no, { f: file.name }); } catch (e) { line = W["e_" + e.message] || W.e_bad; } $("old-list").textContent = line; }
  let sure = 0; async function back() { const b = $("d-back"), t = $("d-back-t"); if (Date.now() - sure > 8000) { sure = Date.now(); b.textContent = W.back_sure; return; } b.disabled = true; let r; try { r = await (await fetch(`${TILL}?refund`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "omit", body: JSON.stringify({ id: order }) })).json(); } catch (_) { r = { ok: false }; } t.textContent = r.ok ? W.back_ok : r.why === "late" ? W.back_late : W.back_no; b.hidden = r.ok || r.why === "late"; b.disabled = false; b.textContent = W.back; if (r.ok) keep(null); }

  /* ---------- wiring ---------- */
  const lang = l => { L = WORDS[l] ? l : "en"; say(); still(); };
  $$(".lang button").forEach(b => b.addEventListener("click", () => { lang(b.dataset.l); try { localStorage.setItem("lang", L); } catch (_) {} }));
  $("file").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; take(f); }); $("b-old").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; old(f); });
  let deep = 0; const has = e => [...(e.dataTransfer?.types || [])].includes("Files");
  addEventListener("dragenter", e => { if (has(e)) { deep++; $("over").hidden = false; } }); addEventListener("dragleave", e => { if (has(e) && --deep <= 0) { deep = 0; $("over").hidden = true; } }); addEventListener("dragover", e => { if (has(e)) e.preventDefault(); });
  addEventListener("drop", e => { if (!has(e)) return; e.preventDefault(); deep = 0; $("over").hidden = true; take(e.dataTransfer.files[0]); });
  $("mine").addEventListener("pointermove", e => { if (e.pointerType === "mouse") aim(e); }); $("mine").addEventListener("pointerdown", aim); $("scrub").addEventListener("input", e => touch(+e.target.value - 1));
  $("cols").replaceChildren(...COLS.map((c, i) => { const b = el("button"); b.type = "button"; b.style.background = c; if (c === "#ffffff") b.dataset.w = 1; b.setAttribute("aria-label", `Color ${i + 1}`); b.setAttribute("aria-pressed", i === 0); b.addEventListener("click", () => { swatch = i; $$("#cols button").forEach((x, j) => x.setAttribute("aria-pressed", j === i)); card(); }); return b; }));
  $("s-name").addEventListener("input", () => card()); $("s-go").addEventListener("click", shareIt); $("r-save").addEventListener("click", () => $("share").scrollIntoView({ block: "center", behavior: CALM ? "auto" : "smooth" }));
  $("buy").addEventListener("click", buy); $("buy").href = "#get"; $("d-form").addEventListener("submit", make); $("d-back").addEventListener("click", back);
  $("d-get").addEventListener("click", () => pdf && save(new Blob([pdf], { type: "application/pdf" }), `How ${($("b-course").value.trim() || "this paper").replace(/[^\p{L}\p{N} _-]/gu, "")} was written.pdf`));
  document.addEventListener("click", async e => { const b = e.target.closest(".copy"); if (!b) return; try { await navigator.clipboard.writeText($(b.dataset.copy).textContent); b.textContent = W.copied; } catch (_) { getSelection().selectAllChildren($(b.dataset.copy)); } setTimeout(() => { b.textContent = W.copy; }, 1600); });
  let rs; addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => { still(); bars(); }, 120); });
  let saved; try { saved = localStorage.getItem("lang"); } catch (_) {} const nav = (navigator.languages || [navigator.language || "en"]).find(x => /^(zh|en)/i.test(x)) || "en";
  lang(Q.get("lang") || saved || (!/^zh/i.test(nav) ? "en" : /hant|tw|hk|mo/i.test(nav) ? "hant" : "zh"));
  (document.fonts?.ready || Promise.resolve()).then(() => { still(); if (!$("hero").hidden) run(3200, hero); });
  if (/^cs_(live|test)_\w{10,}$/.test(Q.get("paid") || "") && TILL) paid(Q.get("paid"));
  else if (Q.has("go")) kept().then(f => { if (f && f.u8) take({ name: f.name, size: f.u8.length, arrayBuffer: async () => f.u8.buffer.slice(f.u8.byteOffset, f.u8.byteOffset + f.u8.byteLength) }); });
  window.RINGS = { take, get data() { return D; } };
})();
