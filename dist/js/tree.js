/* The front page. Reads a Word file here in the browser, grows it into a tree, and makes a print of it. It only ever talks to the till, and only about payment. */
(function () {
  const $ = id => document.getElementById(id), $$ = s => [...document.querySelectorAll(s)], Q = new URLSearchParams(location.search), CALM = matchMedia("(prefers-reduced-motion: reduce)").matches, PREVIEW = !!window.RINGS_PREVIEW, HAND = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
  let L = "en", W = TREE.en, F = null, D = null, G = null, P = null, hot = -1, color = 0, order = "", item = "", open = false, guest = false, visit = null;
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m), num = n => n.toLocaleString("en-US"), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const count = n => n === 1 ? W.r_1 : fill(W.r_n, { n: num(n) }), here = () => (window.RINGS_SITE || location.origin + "/"), host = () => here().replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  /* Counts how often each button is used. Never sends anything about the file. */
  const tick = k => { if (TILL) try { fetch(`${TILL}?n=${k}`, { mode: "no-cors", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => {}); } catch (_) {} };
  const lib = s => new Promise((ok, no) => { if (document.querySelector(`script[src="${s}"]`)) return ok(); const e = el("script"); e.src = s; e.onload = ok; e.onerror = () => { e.remove(); no(new Error("net")); }; document.head.append(e); });
  const go = e => e.scrollIntoView({ block: "start", behavior: CALM ? "auto" : "smooth" });

  /* ---------- drawing ---------- */
  function fit(cv) { const r = cv.getBoundingClientRect(), k = Math.min(2.5, devicePixelRatio || 1), w = Math.round(r.width * k), h = Math.round(r.height * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext("2d"); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, r.width, r.height); return [c, r.width, r.height]; }
  const DEMO = Rings.plan(window.DEMO_SIZES, "3996420");
  /* sample prints and cards: invented files, made up from a fixed seed */
  const made = (n, seed) => { let a = seed | 0; const r = () => { a = Math.imul(a ^ a >>> 15, 2246822519) + 0x9e3779b9 | 0; return ((a ^ a >>> 13) >>> 0) / 4294967296; }; return Array.from({ length: n }, () => Math.max(3, Math.round(Math.exp(2.2 + r() * 4.6)))); };
  const SAMPLES = [[612, 5, 3, 1], [2148, 82, 4, 0], [38, 159, 5, 2]].map(([n, s, k, c]) => ({ n, c, plan: Rings.plan(made(n, s), k) })), GIFT = Rings.plan(made(74, 311), 12);
  function slab(cv, plan, o = {}) { const [c, w, h] = fit(cv); if (!w || !h) return; const s = Math.min(w, h), R = s * (o.sprig === false ? .435 : .405); Rings.draw(c, plan, { x: w / 2, y: h * (o.sprig === false ? .485 : .515), R, sprig: true, gap: 2.2 / R, ...o }); }
  function hero(grow = 1) { const cv = $("demo"); if (!cv.offsetParent) return; const [c, w, h] = fit(cv), small = innerWidth <= 860, R = small ? w * .402 : Math.min(h * .565, w * .37), v = visit; Rings.draw(c, v ? v.plan : DEMO, { x: small ? w * .5 : w - R * .44, y: small ? h * .525 : Math.max(h * .66, R * 1.32), R, grow, sprig: true, sprigAt: small ? -.86 : -2.2, gap: 2.2 / R, pal: v ? Poster.COLORS[v.c].pal : undefined }); }
  const ease = t => 1 - Math.pow(1 - t, 3);
  function run(ms, f) { if (CALM) return f(1); const t0 = performance.now(); (function step(t) { const x = Math.min(1, (t - t0) / ms); f(ease(x)); if (x < 1) requestAnimationFrame(step); })(t0); }
  function poster(cv, o) { const [c, w, h] = fit(cv); if (w && h) Poster.draw(c, w, h, o); }
  function still() {
    hero(); slab($("mark"), Rings.plan([5, 9, 14, 20, 30], "mark"), { crack: false }); slab($("last"), DEMO);
    room();
    card($("gsample"), {}); if (!$("giftdesk").hidden) card($("gcard"), { to: $("g-to").value, from: $("g-from").value, url: gift() }); if (P) { mine(); shown(); }
  }
  const mine = (grow = 1) => slab($("mine"), P, { grow, hot });
  /* the three sample prints, on a wall over a shelf. A phone sees the first two. */
  function room() {
    const cv = $("roomc"); if (!cv.offsetParent) return; const [c, w, h] = fit(cv), small = w < 640, n = small ? 2 : 3, k = Math.min(2.5, devicePixelRatio || 1), u = small ? w * .17 : w * .083, base = h - u * .62, gap = w * (small ? .075 : .06), pw = (w - gap * (n + 1)) / n * (small ? 1 : .94), left = (w - pw * n - gap * (n - 1)) / 2;
    for (let i = 0; i < n; i++) { const s = SAMPLES[i], [title, name, line] = W.s[i]; Poster.frame(c, left + i * (pw + gap), u * .5, pw, pw * 1.25, { title, name, line, count: count(s.n), plan: s.plan, color: Poster.COLORS[s.c] }, k); } Poster.shelf(c, 0, base, w, u, 1); cv.setAttribute("aria-label", W.samples + ": " + W.s.slice(0, n).map((s, i) => `${s[0]}, ${count(SAMPLES[i].n)}`).join("; "));
  }
  const art = () => ({ title: $("m-title").value, name: $("m-name").value, line: $("m-line").value, count: count(G.n), plan: P, color: Poster.COLORS[color] });
  /* the print on a wall, before anyone pays */
  function shown() { const [c, w, h] = fit($("print")); if (w && h) { const u = w * .15, pw = w * .8; Poster.frame(c, (w - pw) / 2, w * .05, pw, pw * 1.25, art(), Math.min(2.5, devicePixelRatio || 1)); Poster.shelf(c, 0, h - u * .5, w, u); } $("print").setAttribute("aria-label", `${$("m-title").value}, ${count(G.n)}`); }

  /* ---------- words ---------- */
  function say() {
    W = TREE[L]; document.documentElement.lang = { en: "en", zh: "zh-CN", hant: "zh-Hant" }[L]; document.title = W.title;
    $$("[data-t]").forEach(e => { e.textContent = W[e.dataset.t]; }); $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === L)); $("tips").replaceChildren(...tips()); $("acc").querySelector("a").href = TILL || !PREVIEW ? `accused?lang=${L}` : "accused.html";
    $("h1").textContent = guest ? W.rg_h : visit ? (visit.name ? fill(W.v_h, { x: visit.name }) : W.v_h0) : W.h1; $("sub").textContent = guest ? W.rg_p : visit ? fill(W.v_p, { t: visit.title || W.v_t0, n: count(visit.n) }) : W.sub; $("hero").classList.toggle("named", !!visit && !guest); $("cap").textContent = visit || guest ? "" : W.cap; $("demo").setAttribute("aria-label", visit ? count(visit.n) : W.cap);
    $("tale0").replaceChildren(...W.tale.map(([v, t]) => v ? el("mark", "v" + (v - 1), t) : el("span", "", t)));
    $("qa").replaceChildren(...W.faq.map(([q, a]) => { const d = el("div"); d.append(el("h3", "", q), el("p", "", a)); return d; }));
    $$("#cols button").forEach((b, i) => b.setAttribute("aria-label", W.colors[i])); const s = $("size"), was = s.selectedIndex, order = L === "en" ? Poster.SIZES : [...Poster.SIZES.slice(5), ...Poster.SIZES.slice(0, 5)];
    s.replaceChildren(...order.map(z => { const o = el("option", "", z.name); o.value = z.name; return o; }), (o => { o.value = "phone"; return o; })(el("option", "", W.phone))); s.selectedIndex = was < 0 ? (L === "en" ? 2 : 1) : was;
    $("soon").hidden = !!TILL || PREVIEW; if (PREVIEW) { $("buy").textContent = W.try; $("g-buy").textContent = W.try; } if (D) show(false); mood();
  }
  /* a friend's tree arrives in the friend's own color */
  function mood() { const v = visit && !$("hero").hidden ? Poster.COLORS[visit.c] : null, r = document.body.style; for (const [k, x] of [["--sky", v?.bg], ["--top", v?.ink], ["--say", v?.ink], ["--btn", v?.ink], ["--btnt", v?.bg]]) x ? r.setProperty(k, x) : r.removeProperty(k); }

  /* ---------- opening a file ---------- */
  const oops = m => { const e = $("err"); $("hero").hidden = false; $("result").hidden = $("maker").hidden = $("story").hidden = true; mood(); hero(); e.textContent = m; e.hidden = false; e.scrollIntoView({ block: "center", behavior: CALM ? "auto" : "smooth" }); };
  const NEED = /^(word\/(document|settings)\.xml|docProps\/(app|core)\.xml)$/;
  function parse(u8) {
    if (u8[0] === 0xd0 && u8[1] === 0xcf) throw new Error("doc"); if (u8[0] === 0x25 && u8[1] === 0x50 && u8[2] === 0x44) throw new Error("pdf"); if (u8[0] !== 0x50 || u8[1] !== 0x4b) throw new Error("not");
    let z; try { z = fflate.unzipSync(u8, { filter: f => NEED.test(f.name) && f.originalSize < 150e6 }); } catch (_) { throw new Error("bad"); }
    const o = {}; for (const k in z) o[k] = fflate.strFromU8(z[k]); if (!o["word/document.xml"]) throw new Error("not"); try { const d = Reader.read(o), m = /<dc:title[^>]*>([^<]*)</.exec(o["docProps/core.xml"] || ""); d.own = m ? m[1].replace(/&(amp|lt|gt|quot|apos);/g, (x, k) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[k]) : ""; return d; } catch (_) { throw new Error("bad"); }
  }
  /* One huge paste would swallow the whole tree, so ring width grows more slowly than the text. A longer batch is still always a wider ring. */
  const soft = a => { const s = a.map(v => Math.pow(v, .55)), i = s.reduce((m, v, k) => v > s[m] ? k : m, 0), rest = s.reduce((x, y) => x + y, 0) - s[i]; if (s.length > 2 && s[i] > rest * .4) s[i] = Math.max(rest * .4, ...s.filter((_, k) => k !== i)); return s; };
  /* What becomes a ring: each save if the file kept enough of them, otherwise each paragraph, otherwise each sentence. The page says which. */
  function sprout(d) {
    if (d.rings.length >= 8) return { mode: "saves", n: d.rings.length, sizes: d.rings.map(r => r.n), words: d.rings.map(r => r.words), read(i) { const r = d.rings[i], t = []; let len = 0; for (const s of d.paras) { for (const x of s) if (x.id === r.id && x.t.trim()) { t.push(x.t.trim().replace(/\s+/g, " ")); len += x.t.length; } if (len > 420) break; } return t.join(" … "); } };
    const of = (mode, a) => ({ mode, n: a.length, sizes: a.map(Reader.letters), words: a.map(Reader.count), read: i => a[i] }), paras = d.paras.map(s => s.map(x => x.t).join("").trim()).filter(t => Reader.letters(t) >= 2); if (paras.length >= 8) return of("paras", paras);
    const lines = paras.flatMap(t => t.match(/[^.!?。！？…]+(?:[.!?。！？…]+["'”’）)\]]*|$)/gu) || [t]).map(t => t.trim()).filter(t => Reader.letters(t) >= 2); return lines.length >= 3 ? of("lines", lines) : null;
  }
  /* Chinese counts characters as 字, and words in other languages as 词 */
  const unit = () => /[\u3400-\u9fff]{3}/.test(D.paras.slice(0, 40).map(s => s.map(x => x.t).join("")).join(" ")) ? "字" : L === "hant" ? "詞" : "词";
  /* hours Word counted the file as open, when that number means something */
  const hours = () => D && !D.stock && D.minutes >= 90 && D.minutes < 1.2e6 ? Math.round(D.minutes / 60) : 0;
  const tips = () => [...(hours() ? [fill(W.line_h, { h: num(hours()) })] : []), ...W.lines].map(t => { const b = el("button", "tip", t); b.type = "button"; b.addEventListener("click", () => { $("m-line").value = $("m-line").value === t ? "" : t; shown(); }); return b; });
  /* the paragraph written over the most saves */
  function loved(d) {
    if (d.rings.length < 8) return null; const real = new Set(d.rings.map(r => r.id)); let best = null;
    for (const s of d.paras) { const w = Reader.count(s.map(x => x.t).join("")); if (w < 12) continue; const k = new Set(s.filter(x => real.has(x.id) && Reader.letters(x.t) >= 2).map(x => x.id)).size; if (k >= 3 && (!best || k > best.k || (k === best.k && w < best.w))) best = { k, w, s }; }
    return best;
  }
  function story() {
    const b = loved(D); $("story").hidden = !b || open; if (!b) return; $("st-p").textContent = fill(W.st_p, { k: num(b.k) });
    /* the stamp that left the most text stays plain, and every other visit gets a color */
    const size = new Map(); b.s.forEach(x => size.set(x.id, (size.get(x.id) || 0) + x.t.length)); const main = [...size].sort((x, y) => y[1] - x[1])[0][0], tone = new Map();
    /* a long paragraph shows its busiest stretch */
    let bits = b.s, cut = [false, false]; const max = 640; if (bits.reduce((a, x) => a + x.t.length, 0) > max) { let win = [0, 0, -1]; for (let i = 0; i < bits.length; i++) { let len = 0, j = i; const ids = new Set(); while (j < bits.length && (len < max * .6 || len + bits[j].t.length <= max)) { len += bits[j].t.length; ids.add(bits[j].id); j++; } if (ids.size > win[2]) win = [i, j, ids.size]; } cut = [win[0] > 0, win[1] < bits.length]; let left = max; bits = bits.slice(win[0], win[1]).map(x => { const t = x.t.slice(0, Math.max(0, left)); if (t.length < x.t.length) cut[1] = true; left -= x.t.length; return { id: x.id, t }; }).filter(x => x.t); }
    $("tale").replaceChildren(...(cut[0] ? ["… "] : []), ...bits.map(x => { if (x.id === main || !x.id) return el("span", "", x.t); if (!tone.has(x.id)) tone.set(x.id, tone.size % 6); return el("mark", "v" + tone.get(x.id), x.t); }), ...(cut[1] ? [" …"] : []));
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
    F = { name: file.name, size: file.size, u8 }; D = d; G = g; P = Rings.plan(soft(g.sizes), file.name + d.letters); hot = -1; tick("tree-" + g.mode);
    const by = d.author.replace(/\s*[（(\[].*?[)）\]]\s*/g, " ").trim(), who = by && !d.stock && by.length < 40 && !/admin|user|microsoft|windows|office|python|docx|dell|lenovo|acer|asus|hp\b|pc$|用户|\d|[@/\\_]/i.test(by) ? by : "", when = (d.stock ? "" : d.changed || d.created).slice(0, 4);
    $("m-title").value = was?.title ?? titled(file.name, d, d.own); $("m-line").value = was?.line ?? ""; $("m-name").value = was?.name ?? [who, when].filter(Boolean).join(L === "en" ? ", " : "，"); if (was?.color >= 0) pick(was.color); show(true, !!was);
  }

  /* ---------- your tree ---------- */
  function show(fresh, stay) {
    $("hero").hidden = true; ["result", "maker"].forEach(i => { $(i).hidden = false; }); ["wall", "end"].forEach(i => { $(i).hidden = true; }); story(); $("tips").replaceChildren(...tips()); $("why").hidden = $("gift").hidden = open; mood(); $("wait").hidden = true;
    $("r-n").textContent = count(G.n); $("r-h").textContent = W.r_h; $("r-p").textContent = fill(W["r_" + G.mode], { n: num(G.n), w: num(D.words), u: unit() }) + (G.mode === "saves" && hours() ? fill(W.r_time, { h: num(hours()) }) : ""); $("mine").setAttribute("aria-label", count(G.n)); $("scrub").max = G.n;
    touch(hot < 0 ? G.sizes.reduce((a, v, i, z) => v > z[a] ? i : a, 0) : hot, true); $("m-h").textContent = open ? (guest ? W.rg_h : W.p_h) : W.m_h; $("m-pay").hidden = open; $("m-get").hidden = !open; $("m-keep").hidden = !order || guest || PREVIEW; $("r-hang").hidden = open; $("acc").hidden = open;
    $("a-go").textContent = W.a_btn; if (fresh && !stay) { scrollTo({ top: 0, behavior: "auto" }); run(1700, g => { mine(g); $("r-n").textContent = count(Math.max(2, Math.round(G.n * g))); }); } else mine(); shown(); if (stay) go($("maker"));
  }
  function touch(i, quiet) { if (!G || i < 0 || i >= G.n) return; hot = i; $("scrub").value = i + 1; const w = Math.max(1, G.words[i]); $("read-n").textContent = fill(w === 1 ? W.ring_at1 : W.ring_at, { i: num(i + 1), n: num(G.n), w: num(w), u: unit() }); $("read-t").textContent = G.read(i).slice(0, 420); if (!quiet) mine(); }
  let due = 0; const aim = e => { if (due) return; const X = e.clientX, Y = e.clientY; due = requestAnimationFrame(() => { due = 0; const b = $("mine").getBoundingClientRect(), R = Math.min(b.width, b.height) * .405, i = Rings.hit(P, (X - b.left - b.width / 2) / R, (Y - b.top - b.height * .515) / R); if (i >= 0 && i !== hot) touch(i); }); };
  const pick = i => { color = i; $$("#cols button").forEach((x, j) => x.setAttribute("aria-pressed", j === i)); if (P) shown(); };

  /* ---------- the link that carries a tree. Ring sizes, title and name sit after the #, which browsers never send to a server ---------- */
  const A64 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_", safe = s => encodeURIComponent(s).replace(/[.!'()*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
  const send = () => `${here()}?lang=${L}#t=1.${color}.${G.n.toString(36)}.${P.seed.toString(36)}.${safe($("m-name").value.slice(0, 40).replace(/[,，]\s*\d{4}$/, ""))}.${safe($("m-title").value.slice(0, 80))}.${Rings.squeeze(G.sizes, 360).map(v => A64[Math.min(63, Math.round(Math.log2(v + 1) * 4))]).join("")}`;
  function arrive(h) { const m = /^#t=1\.(\d)\.([0-9a-z]{1,6})\.([0-9a-z]{1,7})\.([^.]{0,400})\.([^.]{0,900})\.([\w-]{3,400})$/.exec(h || ""); if (!m) return null; const d = s => { try { return decodeURIComponent(s).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, "").trim(); } catch (_) { return ""; } }, sizes = [...m[6]].map(c => Math.max(2, Math.round(2 ** (A64.indexOf(c) / 4) - 1))); return { c: Math.min(5, +m[1]), n: Math.max(sizes.length, parseInt(m[2], 36)), plan: Rings.plan(soft(sizes), parseInt(m[3], 36)), name: d(m[4]).slice(0, 40), title: d(m[5]).slice(0, 80) }; }
  const flash = (b, t, back) => { b.textContent = t; setTimeout(() => { b.textContent = W[back]; }, 1800); };
  const copy = async (t, b, back) => { try { await navigator.clipboard.writeText(t); } catch (_) { const i = el("textarea"); i.value = t; i.className = "sr"; document.body.append(i); i.select(); try { document.execCommand("copy"); } catch (_) {} i.remove(); } flash(b, W.linked, back); };
  async function friend() { tick("link"); const url = send(), text = fill(W.share_t, { n: count(G.n) }); if (HAND && navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === "AbortError") return; } } copy(`${text} ${url}`, $("r-friend"), "friend"); }
  async function save(blob, name) { try { const d = window.claude?.use && await claude.use("downloads"); if (d) return void await d.save({ filename: name, data: blob }); } catch (_) { return; } const a = el("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
  async function picture() { tick("share"); const cv = el("canvas"); cv.width = 1080; cv.height = 1350; Poster.draw(cv.getContext("2d"), 1080, 1350, { ...art(), site: host() }); const b = await new Promise(r => cv.toBlob(r, "image/png")), f = new File([b], "my tree.png", { type: "image/png" }); if (HAND && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } } save(b, "my tree.png"); flash($("r-pic"), W.saved, "pic"); }

  /* ---------- the gift card ---------- */
  const gift = () => `${here()}?${L === "en" ? "" : `lang=${L}&`}gift=${order || "sample"}`;
  function card(cv, o, W0, H0) {
    let c, w, h; if (W0) { cv.width = W0; cv.height = H0; c = cv.getContext("2d"); w = W0; h = H0; } else [c, w, h] = fit(cv); if (!w || !h) return; const ink = "#0e2a1d", m = w * .08, T = (t, x, y, s, wt) => { c.font = Poster.font(wt, s); c.fillText(t, x, y); }; c.fillStyle = "#ffd84d"; c.fillRect(0, 0, w, h);
    Rings.draw(c, GIFT, { x: w * .5, y: w * .458, R: w * .32, sprig: true, gap: 2.4 / (w * .32) }); c.fillStyle = ink; c.textBaseline = "alphabetic"; c.textAlign = "left"; const s = w * .112, y1 = w * .952; W.c_h.forEach((t, i) => T(t, m - s * .03, y1 + i * s, s, 800));
    const q = w * .235, qy = h - w * .068 - q; c.fillStyle = "#ffffff"; c.fillRect(m, qy, q, q); if (o.url && window.qrcode) { const k = qrcode(0, "L"); k.addData(o.url); k.make(); const N = k.getModuleCount(), pad = q * .07, u = (q - 2 * pad) / N; c.fillStyle = ink; for (let r = 0; r < N; r++) for (let i = 0; i < N; i++) if (k.isDark(r, i)) c.fillRect(m + pad + i * u, qy + pad + r * u, u + .3, u + .3); } else { c.fillStyle = ink; const u = q / 9; for (const [a, b] of [[1, 1], [5, 1], [1, 5]]) { c.fillRect(m + a * u, qy + b * u, 3 * u, 3 * u); c.fillStyle = "#fff"; c.fillRect(m + (a + .6) * u, qy + (b + .6) * u, 1.8 * u, 1.8 * u); c.fillStyle = ink; c.fillRect(m + (a + 1) * u, qy + (b + 1) * u, u, u); } c.fillRect(m + 5.4 * u, qy + 5.4 * u, 1.1 * u, 1.1 * u); c.fillRect(m + 6.9 * u, qy + 6.9 * u, 1.1 * u, 1.1 * u); }
    c.fillStyle = ink; const X = m + q + w * .045, who = [["to", W.c_to], ["from", W.c_from]].filter(([k]) => (o[k] || "").trim()).map(([k, t]) => fill(t, { x: o[k].trim() })), f = w * .042, t = w * .033, tall = who.length * f * 1.28 + (who.length ? w * .014 : 0) + W.c_p.length * t * 1.36; let y = qy + (q - tall) / 2;
    for (const l of who) { let z = f; c.font = Poster.font(600, z); while (c.measureText(l).width > w - m - X && z > f * .5) { z *= .95; c.font = Poster.font(600, z); } y += f * 1.28; T(l, X, y - f * .3, z, 600); } if (who.length) y += w * .014; W.c_p.forEach(l => { y += t * 1.36; T(l, X, y - t * .34, t, 500); });
  }

  /* ---------- buying ---------- */
  const DB = () => new Promise((ok, no) => { const r = indexedDB.open("rings", 1); r.onupgradeneeded = () => r.result.createObjectStore("f"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const keep = async (k, v) => { try { const d = await DB(); await new Promise((ok, no) => { const t = d.transaction("f", "readwrite"); v ? t.objectStore("f").put(v, k) : t.objectStore("f").delete(k); t.oncomplete = ok; t.onerror = no; }); } catch (_) {} };
  const kept = async k => { try { const d = await DB(); return await new Promise((ok, no) => { const r = d.transaction("f").objectStore("f").get(k); r.onsuccess = () => ok(r.result); r.onerror = no; }); } catch (_) { return null; } };
  const pack = () => ({ name: F.name, u8: F.u8, at: Date.now(), is: { title: $("m-title").value, name: $("m-name").value, line: $("m-line").value, color } });
  async function buy(e) { e.preventDefault(); if (!F) return; if (PREVIEW) { open = true; order = "preview"; show(false); go($("maker")); return; } if (!TILL) return; $("buy").disabled = true; await keep("tree", pack()); tick("buy-print"); location.href = `${TILL}?buy=${L}&item=print`; }
  async function present(e) { e.preventDefault(); if (PREVIEW) { order = "preview"; await giving(); return; } if (!TILL) return; tick("buy-gift"); location.href = `${TILL}?buy=${L}&item=gift`; }
  const hide = () => ["hero", "result", "story", "maker", "wall", "why", "gift", "acc", "faq", "end"].forEach(i => { $(i).hidden = true; });
  async function giving() { hide(); $("wait").hidden = true; $("giftdesk").hidden = false; try { await lib("lib/qr.js"); } catch (_) {} still(); scrollTo(0, 0); }
  const again = async () => { const f = await kept("tree"); if (f && f.u8 && Date.now() - f.at < 366 * 864e5) await take({ name: f.name, size: f.u8.length, arrayBuffer: async () => f.u8.buffer.slice(f.u8.byteOffset, f.u8.byteOffset + f.u8.byteLength) }, f.is || {}); return !!D; };
  const ask = async id => { try { return await (await fetch(`${TILL}?paid=${encodeURIComponent(id)}`, { credentials: "omit" })).json(); } catch (_) { return { ok: false, why: "down" }; } };
  async function paid(id) {
    order = id; hide(); $("wait").hidden = false; $("wait-h").textContent = W.pay_wait; const r = await ask(id); if (!r.ok) { $("wait-h").textContent = r.why === "refunded" ? W.pay_gone : W.pay_no; return; }
    item = r.item; if (item === "evidence") { location.replace(`accused?lang=${L}&paid=${encodeURIComponent(id)}`); return; } $("m-back").hidden = $("g-back").hidden = !r.refundable; if (item === "gift") return giving();
    open = true; if (!(await again())) { $("wait").hidden = true; $("hero").hidden = false; $("h1").textContent = W.p_h; $("sub").textContent = W.p_open; hero(); }
  }
  async function given(id) { hide(); $("wait").hidden = false; $("wait-h").textContent = W.pay_wait; const r = await ask(id); if (!r.ok || r.item === "evidence") { $("wait-h").textContent = W.rg_no; return; } order = id; open = guest = true; if (await again()) return; $("wait").hidden = true; $("hero").hidden = false; say(); hero(); tick("gift-open"); }
  async function out(kind) {
    const b = $(kind), v = $("size").value, z = v === "phone" ? Poster.PHONE : Poster.SIZES.find(s => s.name === v), nm = `${($("m-title").value || W.title).replace(/[^\p{L}\p{N} _-]/gu, "").trim().slice(0, 60)}${z.px ? " phone" : " " + z.name.replace("×", "x")}`; b.disabled = true; b.textContent = W.making; $("m-err").hidden = true; await new Promise(r => setTimeout(r, 30));
    try { let f; if (kind === "pdf" && !z.px) { await lib("lib/pdf-lib.min.js"); f = await Poster.pdf(z, art(), PDFLib); } else f = await Poster.jpg(z, art()); const pdf = f.type === "application/pdf"; tick("got"); if (HAND && !pdf) { const x = new File([f], nm + ".jpg", { type: f.type }); if (navigator.canShare?.({ files: [x] })) { try { await navigator.share({ files: [x] }); return; } catch (e) { if (e.name === "AbortError") return; } } } await save(f, `${nm}.${pdf ? "pdf" : "jpg"}`); if (!PREVIEW) keep("tree", pack()); }
    catch (x) { console.error(x); $("m-err").textContent = W.e_make; $("m-err").hidden = false; } finally { b.disabled = false; b.textContent = W[kind]; }
  }
  const sure = {}; async function back(k) { const b = $(k + "-back"), t = $(k + "-back-t"); if (Date.now() - (sure[k] || 0) > 8000) { sure[k] = Date.now(); b.textContent = W.back_sure; return; } b.disabled = true; let r; try { r = await (await fetch(`${TILL}?refund`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "omit", body: JSON.stringify({ id: order }) })).json(); } catch (_) { r = { ok: false }; } t.textContent = r.ok ? W.back_ok : r.why === "late" ? W.back_late : W.back_no; b.hidden = r.ok || r.why === "late"; b.disabled = false; b.textContent = W.back; if (r.ok) keep("tree", null); }

  /* ---------- wiring ---------- */
  const lang = l => { L = TREE[l] ? l : "en"; say(); still(); };
  $$(".lang button").forEach(b => b.addEventListener("click", () => { lang(b.dataset.l); try { localStorage.setItem("lang", L); } catch (_) {} }));
  $("file").addEventListener("change", e => { const f = e.target.files[0]; e.target.value = ""; take(f); });
  let deep = 0; const has = e => [...(e.dataTransfer?.types || [])].includes("Files");
  addEventListener("dragenter", e => { if (has(e)) { deep++; $("over").hidden = false; } }); addEventListener("dragleave", e => { if (has(e) && --deep <= 0) { deep = 0; $("over").hidden = true; } }); addEventListener("dragover", e => { if (has(e)) e.preventDefault(); });
  addEventListener("drop", e => { if (!has(e)) return; e.preventDefault(); deep = 0; $("over").hidden = true; take(e.dataTransfer.files[0]); });
  $("mine").addEventListener("pointermove", e => { if (e.pointerType === "mouse") aim(e); }); $("mine").addEventListener("pointerdown", aim); $("scrub").addEventListener("input", e => touch(+e.target.value - 1));
  $("cols").replaceChildren(...Poster.COLORS.map((c, i) => { const b = el("button"); b.type = "button"; b.style.background = c.bg; if (c.bg === "#ffffff") b.dataset.w = 1; b.setAttribute("aria-pressed", i === 0); b.addEventListener("click", () => pick(i)); return b; }));
  $("m-title").addEventListener("input", shown); $("m-name").addEventListener("input", shown); $("m-line").addEventListener("input", shown); $("m-form").addEventListener("submit", buy); $("g-buy").addEventListener("click", present); $("r-friend").addEventListener("click", friend); $("r-pic").addEventListener("click", picture);
  $("jpg").addEventListener("click", () => out("jpg")); $("pdf").addEventListener("click", () => out("pdf")); $("size").addEventListener("change", () => { $("pdf").hidden = $("size").value === "phone"; }); $("m-back").addEventListener("click", () => back("m")); $("g-back").addEventListener("click", () => back("g"));
  ["g-to", "g-from"].forEach(i => $(i).addEventListener("input", () => card($("gcard"), { to: $("g-to").value, from: $("g-from").value, url: gift() })));
  $("g-get").addEventListener("click", async () => { const cv = el("canvas"); card(cv, { to: $("g-to").value, from: $("g-from").value, url: gift() }, 1500, 2100); tick("got"); save(await new Promise(r => cv.toBlob(r, "image/jpeg", .94)), "a tree for you.jpg"); }); $("g-copy").addEventListener("click", () => copy(gift(), $("g-copy"), "gd_copy"));
  /* the accused page picks up the file that is already open here */
  $("a-go").addEventListener("click", async e => { if (!F || PREVIEW) return; e.preventDefault(); await keep("file", { name: F.name, u8: F.u8, at: Date.now() }); location.href = `accused?lang=${L}&go=1`; });
  let rs, rw = innerWidth; addEventListener("resize", () => { clearTimeout(rs); rs = setTimeout(() => { if (innerWidth !== rw || !HAND) { rw = innerWidth; still(); } }, 120); });
  addEventListener("hashchange", () => { const v = arrive(location.hash); if (v && !D) { visit = v; say(); run(1700, hero); scrollTo(0, 0); } });
  let saved; try { saved = localStorage.getItem("lang"); } catch (_) {} const nav = (navigator.languages || [navigator.language || "en"]).find(x => /^(zh|en)/i.test(x)) || "en"; visit = arrive(location.hash); if (visit) tick("visit");
  lang(Q.get("lang") || saved || (!/^zh/i.test(nav) ? "en" : /hant|tw|hk|mo/i.test(nav) ? "hant" : "zh")); pick(0);
  (document.fonts ? Promise.all([document.fonts.load(Poster.font(800, 20)), document.fonts.load(Poster.font(600, 20)), document.fonts.ready]) : Promise.resolve()).catch(() => {}).then(() => { still(); if (!$("hero").hidden) run(1700, hero); });
  const ID = /^cs_(live|test)_\w{10,}$/; if (TILL && ID.test(Q.get("paid") || "")) paid(Q.get("paid")); else if (TILL && ID.test(Q.get("gift") || "")) given(Q.get("gift"));
  window.RINGS = { take, get data() { return D; }, get grown() { return G; }, send: () => send() };
})();
