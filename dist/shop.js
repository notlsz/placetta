// The window: the price this second, the name you'd give it, waiting for less, and the way to the till.
const C = window.NO, zh = C.lang === "zh", $ = (s) => document.querySelector(s), $$ = (s) => document.querySelectorAll(s), money = (c) => "$" + Math.round(c / 100), L = zh ? "zh-CN" : "en-US", T = (e, z) => (zh ? z : e);
const say = (t) => { const x = $("#toast"); x.textContent = t; x.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => (x.hidden = true), 6000); };
const clock = (t) => new Intl.DateTimeFormat(L, { hour: "numeric", minute: "2-digit" }).format(t), day = (t) => new Intl.DateTimeFormat(L, { weekday: "long" }).format(t), date = (t) => new Intl.DateTimeFormat(L, { month: "long", day: "numeric" }).format(t);
const when = (t) => { const d = new Date(t).toDateString(), n = new Date(), m = new Date(+n + 864e5); return d === n.toDateString() ? T(`today at ${clock(t)}`, `今天 ${clock(t)}`) : d === m.toDateString() ? T(`tomorrow at ${clock(t)}`, `明天 ${clock(t)}`) : T(`${day(t)} at ${clock(t)}`, `${date(t)} ${clock(t)}`); };
const span = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = (x) => String(x).padStart(2, "0"); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
const priceAt = (l, t) => (t < l.opens ? null : Math.max(l.floor, l.start - Math.floor((t - l.opens) / 60000) * 100)), dueAt = (l, c) => l.opens + Math.max(0, Math.ceil((l.start - c) / 100)) * 60000;
const put = (s, x) => { if (s.textContent !== x) s.textContent = x; };
let skew = 0, lots = C.lots.map((l) => ({ ...l, opens: Date.parse(l.opens), start: l.start * 100, floor: l.floor * 100, sold: null, waiting: null, ready: true })), cur, shown = "", mine = {};
try { mine = JSON.parse(localStorage.getItem("no:mine")) ?? {}; } catch {}
if (C.preview) { const t = Date.now(); lots.forEach((l, i) => (l.opens = i ? new Date(t).setHours(18, 0, 0, 0) + 864e5 : t - 122 * 60000 - 18000)); } // the preview is always two hours into the night
const now = () => Date.now() + skew, told = {}, ping = (n) => { if (C.preview || told[n]) return; told[n] = 1; try { navigator.sendBeacon(`${C.api}?n=${n}`); } catch {} }; // plain daily totals, nothing about who

async function look() {
  if (C.preview) return;
  try {
    const t0 = Date.now(), r = await fetch(C.api + "?now", { cache: "no-store" }); if (!r.ok) return; const j = await r.json(), t1 = Date.now(); skew = j.now + (t1 - t0) / 2 - t1;
    for (const s of j.lots) { const l = lots.find((x) => x.id === s.id); if (l) Object.assign(l, { opens: s.opens, start: s.start, floor: s.floor, sold: s.sold, ready: s.ready, waiting: s.waiting }); }
    lots.forEach((l) => { if (!j.lots.some((s) => s.id === l.id)) l.ready = false; }); draw(true);
  } catch {} // the clock keeps running; the till has the last word on price
}
function draw(force) {
  const t = now(), ok = lots.filter((l) => l.ready).sort((a, b) => a.opens - b.opens), past = ok.filter((l) => l.opens <= t), l = past.at(-1) ?? ok[0], next = ok.find((x) => x.opens > t && x !== l); if (!l) return; const fresh = cur?.id !== l.id; cur = l; if (fresh) dress();
  const p = l.sold ? null : priceAt(l, t), state = l.sold ? "sold" : p === null ? "soon" : "open", key = [state, l.id, p, l.waiting, next?.id].join();
  if (key !== shown || force) {
    const first = !shown; document.body.dataset.state = state; const b = $("#letters"); b.className = "letters" + (state === "sold" ? " one" : ""); b.innerHTML = (state === "sold" ? [C.t.sold] : C.t.sign).map((x) => `<span>${x}</span>`).join("");
    $("#price").innerHTML = state === "sold" ? `<b>${money(l.sold.cents)}</b><span class="at hand">${T("Taken", "成交")}<br>${when(l.sold.at)}</span>` : state === "soon" ? `<b>${money(l.start)}</b><span class="at hand">${T("opens in", "离开卖")}<br><span id="cd"></span></span>` : (p < l.start ? `<s>${money(l.start)}</s>` : "") + `<b class="${first ? "" : "flip"}">${money(p)}</b>`;
    const go = T(`Take it for ${money(p ?? 0)}`, `${money(p ?? 0)} 拿下`); $("#take").hidden = state !== "open"; $("#peek").hidden = state === "open"; $("#less").hidden = state === "sold" || (p !== null && p <= l.floor); $$("#take,[data-now]").forEach((x) => x.disabled || (x.textContent = go)); $("#last").hidden = state !== "open";
    const w = state === "open" && l.waiting, o = $("#once"); o.hidden = state === "sold"; o.classList.toggle("hot", !!w && !bidding.on); o.textContent = bidding.on ? C.t.hold : w ? T(`Someone’s card is waiting at ${money(w)}. If nobody’s quicker, it goes to them ${when(dueAt(l, w))}.`, `已经有人在 ${money(w)} 等着了。没人抢先的话，${when(dueAt(l, w))} 就归他。`) : C.t.once;
    if (bidding.on && (l.sold || (p !== null && p <= l.floor))) bidding(false);
    $$("[data-lot]").forEach((x) => (x.hidden = x.dataset.lot !== l.id)); $("#frame").dataset.demo = C.root + "demo/" + l.id + "/" + (l.demo?.[C.lang] ?? "index.html");
    $("#next").hidden = !next; if (next) { $("#hint").textContent = next[C.lang].hint; $("#nextwhen").textContent = T(`Opens ${when(next.opens)}`, `${when(next.opens)} 开卖`); }
    const gone = ok.filter((x) => x.sold && x !== l), back = past.filter((x) => !x.sold && x !== l);
    $("#none").hidden = ok.some((x) => x.sold); $("#gone").hidden = !gone.length; $("#gonecards").innerHTML = gone.reverse().map((x) => `<article class="lot"><img src="${C.root}lots/${x.id}.webp" alt=""><div><strong>${x.name}</strong><span>${T("Taken for", "成交价")} ${money(x.sold.cents)}</span></div></article>`).join("");
    $("#back").hidden = !back.length; $("#backcards").innerHTML = back.reverse().map((x) => `<article class="lot"><img src="${C.root}lots/${x.id}.webp" alt=""><div><strong>${x.name}</strong><button class="btn" data-take="${x.id}">${T(`Take it for ${money(priceAt(x, t))}`, `${money(priceAt(x, t))} 拿下`)}</button></div></article>`).join("");
    document.title = state === "open" ? `${money(p)} ${T("and falling: ", "还在降：")}${l.name}` : C.t.title; shown = key; if (bidding.on) price(); if (!first) stick();
  }
  const left = span(60000 - ((t - l.opens) % 60000)), low = p !== null && p <= l.floor;
  if (state === "soon") put($("#cd"), span(l.opens - t));
  put($("#tick"), state === "soon" ? T(when(l.opens).replace(/^./, (x) => x.toUpperCase()), when(l.opens)) : state === "sold" ? (next ? T(`The next one opens ${when(next.opens)}.`, `下一家 ${when(next.opens)} 开卖。`) : "") : low ? T("It won’t go any lower.", "不会再低了。") : T(`${money(p - 100)} in ${left}`, `再过 ${left} 降到 ${money(p - 100)}`));
  $$("[data-tick]").forEach((x) => put(x, state !== "open" ? "" : low ? T("It won’t go any lower.", "不会再低了。") : T(`${money(p - 100)} in ${left}`, `再过 ${left} 降到 ${money(p - 100)}`)));
}

/* the sign you can write on */
function dress() { const c = cur.colors ?? []; $("#sw").innerHTML = c.map((x) => `<button type="button" role="radio" data-c="${x}" style="background:${x}" aria-label="${cur[C.lang].paints?.[c.indexOf(x)] ?? x}"></button>`).join(""); $("#sw").hidden = !c.length; $("#call").placeholder = cur.name; $("#call").value = mine.name ?? ""; $("#call").readOnly = !!cur.sold; name(); $("#glass iframe")?.remove(); $$("#glass img").forEach((x) => (x.style.visibility = "")); glass(); }
function name(save) {
  const n = (mine.name || cur.name).trim(), c = cur.colors?.includes(mine.color) ? mine.color : cur.colors?.[0]; $$("[data-name]").forEach((x) => put(x, n)); if (c) $("#store").style.setProperty("--c", c); $$("#sw button").forEach((b) => b.setAttribute("aria-checked", b.dataset.c === c));
  if (save) { try { localStorage.setItem("no:mine", JSON.stringify(mine)); } catch {} ping("name"); } // the shop in the window hears about it and repaints itself
}
$("#call").oninput = (e) => { mine.name = e.target.value.replace(/\s+/g, " ").trimStart().slice(0, 24); name(true); }; $("#call").onkeydown = (e) => { if (e.key === "Enter") e.target.blur(); }; $("#sw").onclick = (e) => { const c = e.target.dataset.c; if (c) { mine.color = c; name(true); } };
function glass() { // the real shop, small, behind the glass
  if (!cur.live || navigator.connection?.saveData || $("#glass iframe")) return; const f = document.createElement("iframe"), w = innerWidth < 821 ? 1000 : 1280, box = $("#glass"); f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); f.title = cur.name;
  const fit = () => { const k = box.clientWidth / w, up = cur.crop ?? 0; f.style.width = w + "px"; f.style.height = Math.ceil(box.clientHeight / k) + up + "px"; f.style.transform = `translateY(${-up * k}px) scale(${k})`; }; new ResizeObserver(fit).observe(box); f.onload = () => { try { f.contentDocument.documentElement.style.overflow = "hidden"; } catch {} requestAnimationFrame(() => { f.classList.add("on"); box.querySelectorAll("img").forEach((x) => (x.style.visibility = "hidden")); }); }; f.src = $("#frame").dataset.demo || C.root + "demo/" + cur.id + "/" + (cur.demo?.[C.lang] ?? "index.html"); fit(); box.append(f);
}

/* wait for less */
function bidding(on) { bidding.on = on; $("#bid").hidden = !on; $("#go").hidden = $("#pricebox").hidden = on; $("#say").classList.toggle("bidding", on); if (on) { const r = $("#bidr"), p = priceAt(cur, now()) ?? cur.start; r.min = cur.floor / 100; r.max = p / 100 - 1; r.value = Math.max(+r.min, Math.min(+r.max, Math.round((p * 0.6) / 1000) * 10)); price(); } shown = ""; draw(); }
function price() {
  const r = $("#bidr"), p = priceAt(cur, now()), top = (p ?? cur.start + 100) / 100 - 1; if (+r.max !== top) { const v = Math.min(+r.value, top); r.max = top; r.value = v; } const c = +r.value * 100, w = when(dueAt(cur, c));
  $("#bido").textContent = money(c); r.setAttribute("aria-valuetext", money(c)); $("#hold").disabled || put($("#hold"), T(`Wait for ${money(c)}`, `等 ${money(c)}`)); $("#bidw").textContent = T(`That’s ${w}, if nobody takes it first.`, `${w} 会降到这个价，前提是没人先买走。`) + (cur.waiting && c <= cur.waiting ? T(` Someone’s already waiting at ${money(cur.waiting)}, so it gets to them first.`, `已经有人在 ${money(cur.waiting)} 等着，会先轮到他。`) : "");
}
$("#less").onclick = () => bidding(true); $("#unbid").onclick = () => bidding(false); $("#bidr").oninput = price; $("#bid").onsubmit = (e) => { e.preventDefault(); till("wait", cur.id, $("#hold"), +$("#bidr").value * 100); };

/* the till */
async function till(how, id, b, cents) {
  ping(how === "take" ? "press" : "wait"); if (C.preview) { try { sessionStorage.setItem("no:c", how === "take" ? priceAt(cur, now()) : cents); sessionStorage.setItem("no:how", how); } catch {} return void (location.href = `${C.home}keys/index.html`); }
  const was = b.textContent; b.disabled = true; b.textContent = T("Opening the till", "正在打开收银台");
  try {
    const r = await fetch(`${C.api}?${how}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lot: id, lang: C.lang, cents }) }), j = await r.json(); if (r.ok) return void (location.href = j.url);
    if (j.error === "gone") say(T("Someone just took it.", "刚刚被别人拿走了。")); else if (j.error === "not-yet") say(T("It isn’t open yet.", "还没开卖。")); else if (j.error === "take-it") { say(T("It’s already that cheap. Take it.", "现在已经是这个价了，直接拿下吧。")); bidding(false); } else throw 0; await look();
  } catch { say(T("The till didn’t answer. Try once more.", "收银台没有回应，请再试一次。")); }
  b.disabled = false; b.textContent = was; shown = ""; draw();
}
function enter(scroll) { ping("demo"); const f = $("#frame"); if (getComputedStyle(f).display === "none") return void (C.preview ? (location.href = f.dataset.demo) : open(f.dataset.demo, "_blank")); // a phone gives it the whole screen
  if (scroll) f.scrollIntoView({ behavior: "smooth", block: "center" }); if (f.querySelector("iframe")?.dataset.for === cur.id) return; const i = document.createElement("iframe"); i.title = cur.name; i.dataset.for = cur.id; i.allow = "accelerometer; gyroscope; magnetometer; fullscreen; clipboard-write"; i.src = f.dataset.demo; f.querySelector(".in").replaceChildren(i); }
addEventListener("click", (e) => { const t = e.target.closest("[data-take],[data-now],#take"); if (t && cur) till("take", t.dataset.take ?? cur.id, t); });
$("#pic").onclick = $("#peek").onclick = () => enter(true); $("#walk").onclick = () => enter(false);
if (Date.now() > Date.parse(C.tree)) $("#gift").hidden = true;
addEventListener("pageshow", (e) => { if (e.persisted) { shown = ""; $$("#take,#hold,[data-now]").forEach((b) => (b.disabled = false)); look(); } }); // back from Stripe
draw(); look(); setInterval(draw, 1000); setInterval(look, 20000); document.addEventListener("visibilitychange", () => document.hidden || look());
// whenever no buying button is on the screen, a slim bar carries the price and one
const seen = new Set(), stick = () => ($("#stick").hidden = document.body.dataset.state !== "open" || seen.size > 0 || bidding.on), eye = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))); stick(); }, { threshold: 0.5 }); [$("#take"), $("#last .btn")].forEach((x) => eye.observe(x));
if (matchMedia("(min-width:821px) and (prefers-reduced-motion:no-preference)").matches && !navigator.connection?.saveData) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); enter(false); } }, { threshold: 0.45 }).observe($("#frame")); // on a laptop the door is open when you get there
try { if (!sessionStorage.getItem("no:v")) { sessionStorage.setItem("no:v", "1"); ping("visit"); } } catch {}
