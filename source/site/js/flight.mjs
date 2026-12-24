// The flight check on the first page: six short questions, one answer.
import { F, cash, land } from "./fly-words.mjs"; import { fill, money, day } from "./words.mjs"; import { owed, lates, needsAirline, law, limit, LAW, FEE, pack, unpack, WHATS, NOTICE, WHY } from "./owed.mjs"; import { airline, find } from "./airlines.mjs"; import { PAY, HOME } from "./config.mjs"; import { esc, mem, toast, copy, today, ports, town, port, place, findPort, combo } from "./ui.mjs"; import { sky, verdict } from "./sky.mjs";
const L = document.documentElement.lang.startsWith("zh") ? "zh" : "en", w = F[L], $ = s => document.querySelector(s), body = document.body, Q = new URLSearchParams(location.search);
const ICON = { late: "clock", missed: "run", cancelled: "ban", bumped: "seat", broken: "wrench", crew: "laptop", own: "sign", weather: "snow", tower: "tower", unsaid: "ask" }, ORDER = ["route", "air", "what", "notice", "late", "why"];
const S = { from: "", to: "", air: null, what: "", notice: "", late: "", why: "", n: 1 }; let P = {}, look = null, when = "", busy = false, mate = false;
const A = () => airline(S.air), who = () => { const a = A(); return a ? L === "zh" && a.zh ? a.zh : a.name : ""; };
// Puts the airline's name in, or "the airline" with the right capital.
const say = (t, o = {}) => { const a = who(), s = fill(t, { air: a || w.theair, theair: a || w.theair, ...o }); return a || L === "zh" ? s : s.replace(/(^|[.?!] )the airline/g, "$1The airline"); };
const ends = r => r.state === "no" && !["cano", "caown"].includes(r.note);
const calc = why => owed({ from: P[S.from], to: P[S.to], air: A(), what: S.what || "late", notice: S.notice, late: S.late || "h9", why: why || S.why || "unsaid" });
function step() {
  if (!S.from || !S.to) return "route"; if (S.air === null) return "air"; const R = law(P[S.from], P[S.to], A()); if (!R) return "";
  if (!S.what) return "what"; if (R === "US" && /late|missed/.test(S.what)) return ""; if (S.what === "cancelled" && R !== "US" && !S.notice) return "notice"; if (S.notice === "d14") return "";
  if (!S.late) return "late"; if (S.what === "bumped" || R === "US" || ends(calc("unsaid"))) return ""; return S.why ? "" : "why";
}
const PICK = { route: () => `${port(P[S.from], L)} ${L === "zh" ? "到" : "to"} ${port(P[S.to], L)}`, air: () => who() || w.airline, what: () => w.what[S.what], notice: () => w.notice[S.notice], late: () => w.late[S.late], why: () => w.why[S.why] };
const done = k => ({ route: S.from && S.to, air: S.air !== null })[k] ?? S[k];
function tool() {
  const at = step(); if (!at) return answer(); const got = ORDER.slice(0, ORDER.indexOf(at)).filter(done), btn = (k, v, t) => `<button type="button" data-k="${k}" data-v="${v}">${ICON[v] ? `<img src="img/${ICON[v]}.webp" alt="" width="30" height="30">` : ""}<span>${esc(t)}</span></button>`;
  const field = (id, t, h, v, sm = "") => `<div class="fd port"><label for="${id}"><span>${t}</span></label><input id="${id}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="${id}L" placeholder="${h}" value="${esc(v)}"><ul id="${id}L" role="listbox" hidden></ul>${sm ? `<small>${sm}</small>` : ""}</div>`;
  $("#ftool").innerHTML = (got.length ? `<div class="picked">${got.map(k => `<button type="button" data-back="${k}"><span>${esc(PICK[k]())}</span><span>${w.back}</span></button>`).join("")}</div>` : "") + `<p class="q" id="fq">${w.q[at]}</p>` + (at === "route" ? `<div class="route">${field("ffrom", w.from, w.portH, S.from ? port(P[S.from], L) : "")}${field("fto", w.to, w.portH, S.to ? port(P[S.to], L) : "", w.toH)}</div><button type="button" class="stuck" data-stuck><img src="img/bed.webp" alt="" width="34" height="34"><span>${w.stuck}</span></button>`
    : at === "air" ? `<div class="route one">${field("fair", "", w.airH, "", w.airS)}</div><button type="button" class="link" data-skip>${w.skip}</button>`
    : `<div class="opts" role="group" aria-labelledby="fq">${(at === "what" ? WHATS : at === "notice" ? NOTICE : at === "late" ? lates(S.what) : WHY).map(v => btn(at, v, w[at][v])).join("")}</div>`);
  if (at === "route") for (const k of ["from", "to"]) combo($("#f" + k), q => findPort(P, q).map(p => ({ v: p.code, t: place(p, L), b: p.code, label: port(p, L) })), v => { S[k] = v; if (!v) return; const o = k === "from" ? "to" : "from"; if (S[o]) { S.air = null; next(); } else $("#f" + o).focus(); });
  if (at === "air") { combo($("#fair"), q => find(q).map(a => ({ v: a.code, t: L === "zh" && a.zh ? `${a.zh} ${a.name}` : a.name, b: a.code })), v => { if (v) { S.air = v; next(); } }); }
}
const next = () => { tool(); const e = $("#ftool input, #ftool .opts button"); if (e && !$("#ftool").hidden) { e.focus({ preventScroll: true }); if (innerWidth < 880) $("#ftool").scrollIntoView({ block: "nearest" }); } };
const row = (i, [h, p], x = "") => `<li><img src="img/${i}.webp" alt="" width="44" height="44"><div><h3>${h}</h3><p>${p}</p>${x}</div></li>`;
function answer() {
  const r = calc(), v = r.note === "weather" && look ? verdict(look) : "", n = S.n, yes = r.state === "yes" || v === "fine" || v === "half", maybe = r.state === "maybe" && !yes && v !== "bad", price = money(PAY.price), eu = r.law === "EU" || r.law === "UK";
  const o = { total: cash(r.amt * n, r.cur, L), amt: cash(r.amt, r.cur, L), km: Math.round(r.dist).toLocaleString("en-US"), pct: r.amt === 2150 ? 400 : 200, half: r.half ? w.half[/late|missed/.test(S.what) ? "late" : "new"] : "", price }, seen = (look || []).filter(q => q.s).map(q => `${port({ ...P[q.code] }, L)}${L === "zh" ? "：" : ": "}${q.s.text}`).join(" ") + (L === "zh" ? "" : "");
  const note = r.note === "nolaw" && needsAirline(P[S.from], P[S.to]) ? "inbound" : r.note, can = (yes || maybe) && r.law !== "US";
  body.dataset.v = yes ? "pays" : maybe ? "ask" : "none"; if (!yes && maybe) delete body.dataset.v;
  const T = r.state === "yes" ? w.say.yes : v === "fine" || v === "half" ? w.say.fine : v === "bad" ? w.say.bad : r.note === "weather" ? w.say.sky : maybe ? w.say.prove : w.say[note];
  const M = r.state === "yes" ? `${w.law[r.law]}${L === "zh" ? "" : " "}${w.because[S.what === "bumped" ? "bumped" : S.why] || ""}` : v === "fine" || v === "half" ? w.msg.fine : v === "bad" ? w.msg.bad : r.note === "weather" ? w.msg.sky : maybe ? w.msg[r.note] : w.msg[note];
  $("#fsay").textContent = say(T, o); $("#fwhy").innerHTML = esc(say(M, { ...o, sky: "\u0001" })).replace("\u0001", `<span lang="en">${esc(seen)}</span>${L === "zh" ? "" : ""} `); $("#fmate").hidden = !mate;
  $("#fsky").hidden = !(r.note === "weather" && (!look || v === "fail")); $("#fskyN").textContent = fill(w.skyNote, { city: town(P[S.from], L) }); if (v === "fail") $("#fskyN").textContent = w.msg.fail; $("#fwhen").value = when; $("#fwhen").max = today() + "T23:59"; $("#fskyB").textContent = busy ? w.skyW : w.skyB;
  $("#fcount").hidden = !r.amt || v === "bad"; $("#fn").textContent = n; $("#fgo").hidden = !can; $("#fgoB").textContent = fill(w.go, o); $("#fgoS").textContent = say(w.goSub, o); $("#fgoB").className = r.note === "weather" && !look ? "btn quiet" : "btn";
  const lim = r.amt && r.law !== "US" ? limit(P[S.from], P[S.to], r.law, today()) : null, src = LAW[r.law];
  $("#ffine").innerHTML = [lim ? esc(fill(lim.years === 1 ? w.limit1 : w.limit, { country: land(lim.country, L), n: lim.years, date: day(lim.since, L) })) : "", src && r.note !== "us" ? `${w.src}${L === "zh" ? "" : " "}<a href="${src.u}" target="_blank" rel="noopener">${esc(L === "zh" ? src.z : src.t)}</a>` : ""].filter(Boolean).join(L === "zh" ? "" : " ");
  const R = []; if (r.amt && v !== "bad") R.push(row("cash", (yes ? w.list.cash : w.list.cashmaybe).map(t => fill(t, o)))); if (r.refund && (S.what === "cancelled" || S.what === "bumped" || note === "gaveup")) R.push(row("ticket", w.list.refund)); if (r.care && !["early", "short"].includes(note)) R.push(row("bed", (eu ? w.list.care : w.list.careca).map(t => say(t))));
  R.push(row("card", w.list.card, `<button type="button" class="link" data-stuck>${w.cardB}</button>`));
  const t = r.amt * n, keep = eu && yes ? `<div class="keep"><h2>${w.keep}</h2><div class="bar us"><b>${w.keepUs}</b><i style="width:100%"></i><span>${fill(w.keepUsS, o)}</span></div><div class="bar"><b>${w.keepThem}</b><i style="width:${(1 - FEE.cut) * 100}%"></i><span>${fill(w.keepThemS, { keep: cash(t * (1 - FEE.cut), r.cur, L) })}</span></div><p>${fill(w.keepNote, { u: FEE.u })}</p></div>` : "";
  $("#fdo").innerHTML = `<h2>${R.length > 1 ? w.owe : w.askWho}</h2><ol>${R.join("")}</ol>${keep}`;
  $("#fask").hidden = true; $("#fans").hidden = false; $("#ftool").hidden = true; $("#fdo").hidden = false; mem.set("flight", { ...S, date: when }); share(r, o, can || r.state === "yes");
}
let shot = false; const show = () => { shot = true; $("#fsay").focus({ preventScroll: true }); $("#sign").scrollIntoView({ block: "start" }); };
const wide = tool; function go() { const was = $("#fans").hidden; next(); if (was && !$("#fans").hidden) show(); }
function back(k) { const i = ORDER.indexOf(k); if (i <= 0) { S.from = S.to = ""; S.air = null; } if (i <= 1) S.air = null; for (const q of ["what", "notice", "late", "why"]) if (ORDER.indexOf(q) >= i) S[q] = ""; look = null; when = ""; mate = false; delete body.dataset.v; $("#fask").hidden = false; $("#fans").hidden = true; $("#ftool").hidden = false; $("#fdo").hidden = true; share(); next(); }
$("#ftool").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; if ("stuck" in b.dataset) return mode("card"); if ("skip" in b.dataset) { S.air = ""; return go(); } if (b.dataset.back) return back(b.dataset.back); if (b.dataset.k) { S[b.dataset.k] = b.dataset.v; go(); } });
$("#ftool").addEventListener("focusin", () => { if (!Object.keys(P).length) load(); });
$("#fly").addEventListener("click", async e => { const b = e.target.closest("button"); if (!b || b.closest("#ftool")) return; if ("stuck" in b.dataset) return mode("card");
  if (b.id === "fless" || b.id === "fmore") { S.n = Math.min(9, Math.max(1, S.n + (b.id === "fmore" ? 1 : -1))); return answer(); } if (b.id === "fagain") { back("route"); $("#sign").scrollIntoView({ block: "start" }); return; }
  if (b.id === "fskyB") { when = $("#fwhen").value; if (!/T\d\d:\d\d/.test(when) || busy) { $("#fwhen").focus(); return; } busy = true; answer(); const r = calc(); try { look = await sky(P[S.from], P[S.to], when, S.late, r.dist); } catch { look = []; } busy = false; answer(); show(); } });
// ---- passing it on ----
const url = (f, m) => (HOME || location.href.split(/[?#]/)[0].replace(/[^/]*$/, "")) + (L === "zh" ? "zh.html" : "") + "?f=" + f + (m ? "&m=" + pack({ ...S, air: S.air || "" }) : "");
let give = { text: w.shareT, url: "" };
function share(r, o, on) { $("#mates h2").textContent = on ? w.mates[0] : w.mates0[0]; $("#mates p").textContent = on ? w.mates[1] : w.mates0[1]; $("#matesB").textContent = on ? w.matesB : w.mates0[2]; give = on ? { text: say(w.matesT, { amt: o.amt, from: town(P[S.from], L), to: town(P[S.to], L) }), url: url("mates", 1) } : { text: w.shareT, url: url("share") }; }
$("#matesB").addEventListener("click", async () => { if (navigator.share) { try { await navigator.share(give); return; } catch (e) { if (e.name === "AbortError") return; } } copy(give.text + " " + give.url, w.copied); });
// ---- the two checks share one sign ----
export function mode(m) { const c = m === "card"; $("#fly").hidden = c; $("#cardflow").hidden = !c; $("#mates").hidden = c; $("#lines").hidden = !c; delete body.dataset.v; if (!c && !$("#fans").hidden) answer(); if (c && !$("#answer").hidden) document.dispatchEvent(new Event("cards")); $("#sign").scrollIntoView({ block: "start" }); if (c) $("#tool button, #say")?.focus({ preventScroll: true }); }
$("#over").addEventListener("click", () => mode("fly")); for (const b of document.querySelectorAll("[data-fly]")) b.addEventListener("click", () => mode("fly"));
let loading; const load = () => loading ||= ports().then(p => { P = p; });
if (Q.get("f")) mem.set("from", Q.get("f").replace(/\W/g, "").slice(0, 20));
share(); tool(); load().then(() => { const m = unpack(Q.get("m")); if (m && P[m.from] && P[m.to]) { Object.assign(S, m); mate = true; tool(); } }).catch(() => {});
if (location.hash === "#stuck") mode("card");
