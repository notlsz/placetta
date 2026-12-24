// The finished company in the window: its price this second, waiting for less, the way to the till, and the shop itself to walk around in.
import { C, T, $, $$, say, money, ping, at } from "./sign.js";
const day = (t) => at(t, now()), span = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, p = (x) => String(x).padStart(2, "0"); return h ? `${h}:${p(m)}:${p(s % 60)}` : `${m}:${p(s % 60)}`; };
const clock = (t) => new Intl.DateTimeFormat(C.lang === "zh" ? "zh-CN" : "en-US", { hour: "numeric", minute: "2-digit" }).format(t), when = (t) => (new Date(t).toDateString() === new Date(now()).toDateString() ? T(`today at ${clock(t)}`, `今天 ${clock(t)}`) : new Date(t).toDateString() === new Date(now() + 864e5).toDateString() ? T(`tomorrow at ${clock(t)}`, `明天 ${clock(t)}`) : day(t));
const priceAt = (l, t) => (t < l.opens ? null : Math.max(l.floor, l.start - Math.floor((t - l.opens) / 60000) * 100)), dueAt = (l, c) => l.opens + Math.max(0, Math.ceil((l.start - c) / 100)) * 60000, put = (s, x) => { if (s.textContent !== x) s.textContent = x; };
let skew = 0, lots = C.lots.map((l) => ({ ...l, opens: Date.parse(l.opens), start: l.start * 100, floor: l.floor * 100, sold: null, waiting: null, ready: true })), cur, shown = "";
if (C.preview) { const t = Date.now(); lots.forEach((l, i) => (l.opens = i ? t + 864e5 : t - 122 * 60000 - 18000)); } // the preview is always two hours into the night
function now() { return Date.now() + skew; }

async function look() {
  if (C.preview) return;
  try {
    const t0 = Date.now(), r = await fetch(C.api + "?now", { cache: "no-store" }); if (!r.ok) return; const j = await r.json(), t1 = Date.now(); skew = j.now + (t1 - t0) / 2 - t1; dispatchEvent(new CustomEvent("no:now", { detail: j.ask }));
    for (const s of j.lots) { const l = lots.find((x) => x.id === s.id); if (l) Object.assign(l, { opens: s.opens, start: s.start, floor: s.floor, sold: s.sold, ready: s.ready, waiting: s.waiting }); }
    lots.forEach((l) => { if (!j.lots.some((s) => s.id === l.id)) l.ready = false; }); draw(true);
  } catch {} // the clock keeps running; the till has the last word on price
}
function draw(force) {
  const t = now(), ok = lots.filter((l) => l.ready && l.opens <= t).sort((a, b) => a.opens - b.opens), l = ok.filter((x) => !x.sold).at(-1) ?? ok.at(-1); if (!l) return; cur = l;
  const p = l.sold ? null : priceAt(l, t), key = [l.id, p, l.waiting, !!l.sold].join(), low = p !== null && p <= l.floor;
  if (key !== shown || force) {
    const first = !shown; $("#own").dataset.state = l.sold ? "sold" : "open"; $("#price").innerHTML = l.sold ? `<b>${money(l.sold.cents)}</b>` : (p < l.start ? `<s>${money(l.start)}</s>` : "") + `<b class="${first ? "" : "flip"}">${money(p)}</b>`;
    const take = $("#take"); take.hidden = !!l.sold; if (!take.disabled) take.textContent = T(`Take it for ${money(p ?? 0)}`, `${money(p ?? 0)} 拿下`); $("#less").hidden = !!l.sold || low;
    const w = !l.sold && l.waiting, o = $("#once"); o.classList.toggle("hot", !!w && !bidding.on); o.textContent = l.sold ? T(`Somebody took it ${when(l.sold.at)}. Yours is next.`, `${when(l.sold.at)}被人买走了。下一家，做你的。`) : bidding.on ? C.t.hold : w ? T(`Someone’s card is waiting at ${money(w)}. If nobody’s quicker, it goes to them ${when(dueAt(l, w))}.`, `已经有人在 ${money(w)} 等着了。没人抢先的话，${when(dueAt(l, w))} 就归他。`) : C.t.once;
    if (bidding.on && (l.sold || low)) bidding(false); $$("[data-lot]").forEach((x) => (x.hidden = x.dataset.lot !== l.id)); $("#frame").dataset.demo = C.root + "demo/" + l.id + "/" + (l.demo?.[C.lang] ?? "index.html");
    const card = (x, more) => `<article class="lot"><img src="${C.root}lots/${x.id}.webp" alt=""><div><strong>${x.name}</strong>${more}</div></article>`, gone = ok.filter((x) => x.sold && x !== l), back = ok.filter((x) => !x.sold && x !== l);
    $("#gone").hidden = !gone.length; $("#gonecards").innerHTML = gone.reverse().map((x) => card(x, `<span>${T("Taken for", "成交价")} ${money(x.sold.cents)}</span>`)).join(""); $("#back").hidden = !back.length; $("#backcards").innerHTML = back.reverse().map((x) => card(x, `<button class="btn" data-take="${x.id}">${T(`Take it for ${money(priceAt(x, t))}`, `${money(priceAt(x, t))} 拿下`)}</button>`)).join("");
    shown = key; if (bidding.on) price();
  }
  put($("#tick"), l.sold ? "" : low ? T("It won’t go any lower.", "不会再低了。") : T(`${money(p - 100)} in ${span(60000 - ((t - l.opens) % 60000))}`, `再过 ${span(60000 - ((t - l.opens) % 60000))} 降到 ${money(p - 100)}`));
}

/* wait for less */
function bidding(on) { bidding.on = on; $("#bid").hidden = !on; $("#go").hidden = $("#pricebox").hidden = on; if (on) { const r = $("#bidr"), p = priceAt(cur, now()); r.min = cur.floor / 100; r.max = p / 100 - 1; r.value = Math.max(+r.min, Math.min(+r.max, Math.round((p * 0.6) / 1000) * 10)); price(); } shown = ""; draw(); }
function price() {
  const r = $("#bidr"), p = priceAt(cur, now()), top = p / 100 - 1; if (+r.max !== top) { const v = Math.min(+r.value, top); r.max = top; r.value = v; } const c = +r.value * 100, w = when(dueAt(cur, c));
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
function enter() { ping("demo"); const f = $("#frame"); if (getComputedStyle(f.querySelector(".in")).display === "none") return void (C.preview ? (location.href = f.dataset.demo) : open(f.dataset.demo, "_blank")); // a phone gives it the whole screen
  if (f.querySelector("iframe")?.dataset.for === cur.id) return; const i = document.createElement("iframe"); i.title = cur.name; i.dataset.for = cur.id; i.allow = "accelerometer; gyroscope; magnetometer; fullscreen; clipboard-write"; i.src = f.dataset.demo; f.querySelector(".in").replaceChildren(i); }
addEventListener("click", (e) => { const t = e.target.closest("[data-take],#take"); if (t && cur) till("take", t.dataset.take ?? cur.id, t); }); $("#pic").onclick = $("#walk").onclick = enter;
addEventListener("pageshow", (e) => { if (e.persisted) { shown = ""; $$("#take,#hold").forEach((b) => (b.disabled = false)); look(); } }); // back from Stripe
draw(); look(); setInterval(draw, 1000); setInterval(look, 30000); document.addEventListener("visibilitychange", () => document.hidden || look());
if (matchMedia("(min-width:821px) and (prefers-reduced-motion:no-preference)").matches && !navigator.connection?.saveData) new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); enter(); } }, { threshold: 0.3 }).observe($("#frame")); // on a laptop the door is open when you get there
try { if (!sessionStorage.getItem("no:v")) { sessionStorage.setItem("no:v", "1"); ping("visit"); } } catch {}
