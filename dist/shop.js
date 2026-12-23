// The window: the price this second, who's taken what, and the way to the till.
const C = window.NO, zh = C.lang === "zh", $ = (s) => document.querySelector(s), money = (c) => "$" + Math.round(c / 100), L = zh ? "zh-CN" : "en-US", T = (e, z) => (zh ? z : e);
const say = (t) => { const x = $("#toast"); x.textContent = t; x.hidden = false; clearTimeout(say.t); say.t = setTimeout(() => (x.hidden = true), 6000); };
const clock = (t) => new Intl.DateTimeFormat(L, { hour: "numeric", minute: "2-digit" }).format(t), day = (t) => new Intl.DateTimeFormat(L, { weekday: "long" }).format(t), date = (t) => new Intl.DateTimeFormat(L, { month: "long", day: "numeric" }).format(t);
const when = (t) => { const d = new Date(t).toDateString(), n = new Date(), m = new Date(+n + 864e5); return d === n.toDateString() ? T(`today at ${clock(t)}`, `今天 ${clock(t)}`) : d === m.toDateString() ? T(`tomorrow at ${clock(t)}`, `明天 ${clock(t)}`) : T(`${day(t)} at ${clock(t)}`, `${date(t)} ${clock(t)}`); };
const span = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = (x) => String(x).padStart(2, "0"); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
const priceAt = (l, t) => (t < l.opens ? null : Math.max(l.floor, l.start - Math.floor((t - l.opens) / 60000) * 100));
let skew = 0, lots = C.lots.map((l) => ({ ...l, opens: Date.parse(l.opens), start: l.start * 100, floor: l.floor * 100, sold: null, ready: true })), cur, shown = "";
if (C.preview) { const t = Date.now(); lots.forEach((l, i) => (l.opens = i ? new Date(t).setHours(18, 0, 0, 0) + 864e5 : t - 122 * 60000 - 18000)); } // the preview is always two hours into the night
const now = () => Date.now() + skew;

async function look() {
  if (C.preview) return;
  try {
    const t0 = Date.now(), r = await fetch(C.api + "?now", { cache: "no-store" }); if (!r.ok) return; const j = await r.json(), t1 = Date.now(); skew = j.now + (t1 - t0) / 2 - t1;
    for (const s of j.lots) { const l = lots.find((x) => x.id === s.id); if (l) Object.assign(l, { opens: s.opens, start: s.start, floor: s.floor, sold: s.sold, ready: s.ready }); }
    lots.forEach((l) => { if (!j.lots.some((s) => s.id === l.id)) l.ready = false; }); draw(true);
  } catch {} // the clock keeps running; the till has the last word on price
}
function draw(force) {
  const t = now(), ok = lots.filter((l) => l.ready).sort((a, b) => a.opens - b.opens), past = ok.filter((l) => l.opens <= t), l = past.at(-1) ?? ok[0], next = ok.find((x) => x.opens > t && x !== l); if (!l) return; cur = l;
  const p = l.sold ? null : priceAt(l, t), state = l.sold ? "sold" : p === null ? "soon" : "open", key = [state, l.id, p, next?.id].join();
  if (key !== shown || force) {
    const first = !shown; document.body.dataset.state = state; const b = $("#letters"); b.className = "letters" + (state === "sold" ? " one" : ""); b.innerHTML = (state === "sold" ? [C.t.sold] : C.t.sign).map((x) => `<span>${x}</span>`).join("");
    const cross = []; if (state === "open" && p < l.start) { cross.push(l.start); const q = priceAt(l, l.opens + Math.floor((t - l.opens - 6e4) / 36e5) * 36e5); if (q - p >= 1000 && q < l.start) cross.push(q); } // where it started, and where the last hour left it
    $("#price").innerHTML = state === "sold" ? `<b>${money(l.sold.cents)}</b><span class="at hand">${T("Taken", "成交")}<br>${when(l.sold.at)}</span>` : state === "soon" ? `<b>${money(l.start)}</b><span class="at hand">${T("opens", "开卖")}<br>${when(l.opens)}</span>` : cross.map((c) => `<s>${money(c)}</s>`).join("") + `<b class="${first ? "" : "flip"}">${money(p)}</b>`;
    const go = $("#take"); go.hidden = state !== "open"; go.textContent = T(`Take it for ${money(p ?? 0)}`, `${money(p ?? 0)} 拿下`); $("#once").hidden = state === "sold"; $("#peek").hidden = state === "open";
    document.querySelectorAll("[data-lot]").forEach((x) => (x.hidden = x.dataset.lot !== l.id)); $("#frame").dataset.demo = C.root + "demo/" + l.id + "/" + (l.demo?.[C.lang] ?? "index.html");
    $("#next").hidden = !next; if (next) { $("#hint").textContent = next[C.lang].hint; $("#nextwhen").textContent = T(`Opens ${when(next.opens)}`, `${when(next.opens)} 开卖`); }
    const gone = ok.filter((x) => x.sold && x !== l), back = past.filter((x) => !x.sold && x !== l);
    $("#none").hidden = ok.some((x) => x.sold); $("#gone").hidden = !gone.length; $("#gonecards").innerHTML = gone.reverse().map((x) => `<article class="lot"><img src="${C.root}lots/${x.id}.webp" alt=""><div><strong>${x.name}</strong><span>${T("Taken for", "成交价")} ${money(x.sold.cents)}</span></div></article>`).join("");
    $("#back").hidden = !back.length; $("#backcards").innerHTML = back.reverse().map((x) => `<article class="lot"><img src="${C.root}lots/${x.id}.webp" alt=""><div><strong>${x.name}</strong><button class="btn" data-take="${x.id}">${T(`Take it for ${money(priceAt(x, t))}`, `${money(priceAt(x, t))} 拿下`)}</button></div></article>`).join("");
    document.title = state === "open" ? `${money(p)} ${T("and falling: ", "还在降：")}${l.name}` : C.t.title; shown = key;
  }
  $("#tick").textContent = state === "soon" ? T(`Opens in ${span(l.opens - t)}`, `${span(l.opens - t)} 后开卖`) : state === "sold" ? (next ? T(`The next one opens ${when(next.opens)}.`, `下一家 ${when(next.opens)} 开卖。`) : "") : p <= l.floor ? T("It won’t go any lower.", "不会再低了。") : T(`${money(p - 100)} in ${span(60000 - ((t - l.opens) % 60000))}`, `${span(60000 - ((t - l.opens) % 60000))} 后降到 ${money(p - 100)}`);
}
async function take(id, b) {
  if (C.preview) { try { sessionStorage.setItem("no:c", priceAt(cur, now())); } catch {} return void (location.href = `${C.home}keys/index.html`); }
  const was = b.textContent; b.disabled = true; b.textContent = T("Opening the till", "正在打开收银台");
  try {
    const r = await fetch(C.api + "?take", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lot: id, lang: C.lang }) }), j = await r.json();
    if (r.ok) return void (location.href = j.url); if (j.error === "gone") say(T("Someone just took it.", "刚刚被别人拿走了。")); else if (j.error === "not-yet") say(T("It isn’t open yet.", "还没开卖。")); else throw 0; await look();
  } catch { say(T("The till didn’t answer. Try once more.", "收银台没有回应，请再试一次。")); }
  b.disabled = false; b.textContent = was; shown = ""; draw();
}
function enter(scroll) { const f = $("#frame"); if (getComputedStyle(f).display === "none") return void (C.preview ? (location.href = f.dataset.demo) : open(f.dataset.demo, "_blank")); // a phone gives it the whole screen
  if (scroll) f.scrollIntoView({ behavior: "smooth", block: "center" }); if (f.querySelector("iframe")?.dataset.for === cur.id) return; const i = document.createElement("iframe"); i.title = cur.name; i.dataset.for = cur.id; i.allow = "accelerometer; gyroscope; magnetometer; fullscreen; clipboard-write"; i.src = f.dataset.demo; f.querySelector(".in").replaceChildren(i); }
addEventListener("click", (e) => { const t = e.target.closest("[data-take]"); if (t) take(t.dataset.take, t); });
$("#take").onclick = (e) => take(cur.id, e.currentTarget); $("#pic").onclick = () => enter(true); $("#peek").onclick = () => enter(true); $("#walk").onclick = () => enter(false);
if (Date.now() > Date.parse(C.tree)) $("#gift").hidden = true;
addEventListener("pageshow", (e) => { if (e.persisted) { shown = ""; $("#take").disabled = false; look(); } }); // back from Stripe
draw(); look(); setInterval(draw, 1000);
if (matchMedia("(min-width:821px) and (prefers-reduced-motion:no-preference)").matches && !navigator.connection?.saveData) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); enter(false); } }, { threshold: 0.45 }).observe($("#frame")); // on a laptop the door is open when you get there
 setInterval(look, 20000); document.addEventListener("visibilitychange", () => document.hidden || look());
