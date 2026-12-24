// The front page: a flight number and a date, and what the airline told the government about it.
import { T } from "./truth-words.mjs"; import { F } from "./fly-words.mjs"; import { fill, money, day } from "./words.mjs"; import { flightNo, open, owes, legs, root, due, load, usual, FIRST, LAST, FILERS, VOWS } from "./record.mjs"; import { airline } from "./airlines.mjs"; import { pack, km } from "./owed.mjs"; import { flip } from "./board.mjs"; import { button, wire } from "./scan.mjs"; import { sky, grade } from "./sky.mjs"; import { PAY, HOME } from "./config.mjs"; import { esc, mem, toast, copy, today, ports, town, port, place, findPort, combo, inapp, hold } from "./ui.mjs";
const L = document.documentElement.lang.startsWith("zh") ? "zh" : "en", t = T[L], $ = s => document.querySelector(s), body = document.body, Q = new URLSearchParams(location.search), price = money(PAY.price), sp = L === "zh" ? "" : " ", com = L === "zh" ? "，" : ", ";
const SHORT = { AA: "American", DL: "Delta", UA: "United", WN: "Southwest", AS: "Alaska", B6: "JetBlue", F9: "Frontier", G4: "Allegiant", HA: "Hawaiian", NK: "Spirit" }, ZH = { F9: "边疆航空", G4: "忠实航空", NK: "精神航空" };
export const short = c => L === "zh" ? airline(c)?.zh || ZH[c] || airline(c)?.name || c : SHORT[c] || airline(c)?.name || c;
let P = {}, S = {}, turn = 0, give = null, brag = null;
const ABROAD = L === "zh" ? "abroad-zh.html" : "abroad.html", told = $("[data-r=told]"), filed = $("[data-r=filed]"), city = c => P[c] ? town(P[c], L) : c, all = o => o.gone ? "" : t.dur(o.late), name = () => `${S.al} ${S.no}`;
const say = (a, b) => { $("#board").setAttribute("aria-label", `${t.told}: ${a || "…"}. ${$("#bfiled").textContent}: ${b || "…"}.`); }, fresh = (al, no, date) => ({ al, no, date, legs: [], o: null, raw: null, told: "", kind: "", sky: "", early: false, g: null, late: "", what: "late", read: [] });
const show = k => { for (const e of ["tform", "tpick", "ttold", "tlate", "tdo"]) $("#" + e).hidden = e !== k; $("#task").hidden = k === "tdo"; $("#tans").hidden = k !== "tdo"; const m = $("#tmates"); k === "tdo" ? $("main").prepend(m) : $("main").insertBefore(m, $("#same")); };
const err = (e, m) => { $("#terr").textContent = m; $("#terr").hidden = !m; if (m) $(e)?.focus(); };
const top = () => $("#sign").scrollIntoView({ block: "start" });
// ---- 1. the flight ----
async function look(f, date, leg) {
  const me = ++turn; err("", ""); delete body.dataset.v; S = fresh(f.al, f.no, date); $("#bfiled").textContent = t.filed; $("#tdo").dataset.for = "";
  if (!FILERS.includes(S.al)) return answer("foreign"); if (date > LAST) return early(me, leg); if (date < FIRST) return err("#ton", fill(t.bad.old, { first: day(FIRST, L) }));
  $("#tgo").textContent = t.busy; let file; try { [file] = await Promise.all([load(S.al, date), ready]); } catch { $("#tgo").textContent = t.go; return err("#tno", t.bad.net); } $("#tgo").textContent = t.go; if (me !== turn) return;
  S.raw = Object.hasOwn(file, S.no) ? file[S.no] : []; S.legs = legs(file, S.no); if (!S.legs.length) return answer("none"); if (S.legs.length === 1) return pick(0); which();
}
// This month's flights aren't filed yet. The number's usual route comes from the last month on file, so the airports can be asked at once.
async function early(me, leg) {
  $("#tgo").textContent = t.busy; const [l] = await Promise.all([usual(S.al, S.no), ready]); $("#tgo").textContent = t.go; if (me !== turn) return; S.early = true; const ok = l.filter(u => P[u.from] && P[u.to]);
  S.legs = leg && P[leg.from] && P[leg.to] ? [{ from: leg.from, to: leg.to, time: ok.find(u => u.from === leg.from && u.to === leg.to)?.time || "", sure: true }] : ok; if (S.legs.length < 2) return pick(0); which();
}
function which() {
  $("#tpick").innerHTML = `<p class="q">${t.which}</p><div class="opts">${S.legs.map((o, i) => `<button type="button" data-leg="${i}"><img src="img/plane.webp" alt="" width="30" height="30"><span>${esc(city(o.from))} ${L === "zh" ? "到" : "to"} ${esc(city(o.to))}</span></button>`).join("")}${S.early ? `<button type="button" data-leg="-1"><img src="img/ask.webp" alt="" width="30" height="30"><span>${t.other}</span></button>` : ""}</div>`; show("tpick"); $("#tpick button").focus({ preventScroll: true });
}
const head = () => { const r = S.o || S.g; $("#bhead").textContent = `${name()}${r?.from && r.to ? `${com}${city(r.from)} ${L === "zh" ? "到" : "to"} ${city(r.to)}` : ""}${com}${day(S.date, L)}`; };
function pick(i) { if (S.early) S.g = { from: "", to: "", time: "", ...(S.legs[i] || {}) }; else { S.o = S.legs[i]; S.raw = S.raw[i]; } head(); flip(told, "", t.abc); flip(filed, "", t.abc); say("", ""); show("ttold"); if (innerWidth < 880) $("#board").scrollIntoView({ block: "start", behavior: "smooth" }); $("#ttold button").focus({ preventScroll: true }); }
$("#tform").addEventListener("submit", e => { e.preventDefault(); const f = flightNo($("#tno").value), d = $("#ton").value; if (!f) return err("#tno", t.bad.no); if (!f.al) return err("#tno", fill(t.bad.al, { no: f.no })); if (!d) return err("#ton", t.bad.on); look(f, d); });
$("#tpick").addEventListener("click", e => { const b = e.target.closest("[data-leg]"); if (b) pick(+b.dataset.leg); });
async function tell(k, late) { const me = turn; S.told = k; await flip(told, t.say1[k], t.abc); if (me !== turn) return; if (!S.early) return answer(S.o.kind); if (t.lates[late] && late !== "now") return howLate(late); show("tlate"); $("#tlate button").focus({ preventScroll: true }); }
const howLate = v => { S.what = v === "gone" ? "cancelled" : "late"; S.late = v === "gone" ? "" : v; soon(); };
$("#ttold").addEventListener("click", e => { const b = e.target.closest("[data-told]"); if (b) tell(b.dataset.told); });
$("#tlate").addEventListener("click", e => { const b = e.target.closest("[data-late]"); if (!b) return; if (b.dataset.late === "now") location.href = ABROAD + "#stuck"; else howLate(b.dataset.late); });
// ---- 2. the answer ----
const cause = q => { const m = Object.entries({ own: q.filed.own, weather: q.filed.weather, system: q.filed.system, plane: q.filed.plane }).sort((a, b) => b[1] - a[1])[0]; return m[1] ? m[0] : "blank"; }, who = q => short(q.flight.split(" ")[0]);
const row = (i, [h, p], x = "") => `<li><img src="img/${i}.webp" alt="" width="44" height="44"><div><h3>${h}</h3><p>${p}</p>${x}</div></li>`;
function words(k) {
  const o = S.o, air = short(S.al), v = { air }; if (!o) return v;
  const q = o.traced || {}, r = o.kind === "own" && !o.gone && o.filed.plane >= o.late / 2 ? root(o) : null; Object.assign(v, { late: all(o), own: t.dur(q.own || 0), wx: t.dur(q.weather || 0), sys: t.dur(q.system || 0) }); if (r) Object.assign(v, { flight: r.flight, from: city(r.from), to: city(r.to), root: r, air2: who(r) }); return v;
}
// What this airline promised in writing for trouble of its own making.
const promises = (rows, air, more) => rows.length ? `<h2>${fill(t.owes, { air })}</h2><p>${t.owesS}</p><ol>${rows.join("")}</ol>${more ? `<h2>${t.worth}</h2><ol>${row("ticket", t.gift)}</ol>` : ""}` : "";
function vowed(meals) { const V = [], v = VOWS[S.al] || ""; if (S.al === "WN") V.push(row("ticket", t.vow.wn)); if (v.includes("m") && meals) V.push(row("burger", t.vow.m)); if (v.includes("h")) V.push(row("bed", t.vow.h)); if (v.includes("r")) V.push(row("taxi", t.vow.r)); if (S.al === "B6") V.push(row("ticket", t.vow.b6)); if (v.includes("c") && !["WN", "B6"].includes(S.al)) V.push(row("ticket", t.vow.c)); return V; }
const extra = () => !(VOWS[S.al] || "").includes("c") && S.al !== "WN";
// Other planes that made the same trip around the same time, when the airline filed anything but its own doing.
const passed = o => o?.also && o.kind !== "own" && (o.gone || o.late >= 180) ? o.also : null;
const clock = h => L === "zh" ? h : new Date(`2026-01-01T${h}Z`).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
function answer(k) {
  S.kind = k; const o = S.o, v = words(k), own = k === "own", key = own && !o.gone && o.filed.plane >= o.late / 2 ? v.root ? "ownPlane" : "ownPlane2" : own && !o.gone && o.traced.own >= o.late * .97 ? "ownAll" : o?.gone && t.h[k + "Gone"] ? k + "Gone" : k, fair = o && (own ? owes(o) : k === "plane" || k === "blank" || k === "mixed" ? o.late >= 180 : false), air = v.air; let [h, p] = t.h[key];
  const al = passed(o); if (al) { const mine = al.flight.split(" ")[0] === S.al, x = { air, flight: al.flight, time: clock(al.time) }; Object.assign(v, { what: t.h.what[k], n: t.h.alsoN(al.n), one: fill(al.n === 1 ? t.h.alsoOnly[mine ? "own" : "other"] : mine ? t.h.alsoOwn : t.h.alsoOther, x) }); [h, p] = t.h.also; }
  const lead = !o || al ? "" : own && t.not[S.told] && S.told !== "broken" ? t.not[S.told] : k === "weather" && S.told === "weather" || k === "system" && S.told === "tower" ? t.not.same : "";
  if (!o || k === "foreign") { head(); flip(told, "", t.abc, { fast: true }); } flip(filed, t.say2[k] || t.say2.none, t.abc); say(S.told ? t.say1[S.told] : "", t.say2[k] || t.say2.none);
  body.dataset.v = own ? "pays" : al || k === "plane" || k === "blank" || k === "mixed" ? "ask" : "none"; if (body.dataset.v === "ask") delete body.dataset.v;
  $("#tsay").textContent = fill(h, v); $("#twhy").textContent = lead + fill(p, v); const vows = VOWS[S.al] || "", wn = S.al === "WN" && own && fair;
  const B = $("#tgoB"), A = $("#tgoS"); B.hidden = A.hidden = false; B.className = "btn"; B.dataset.go = "";
  if (fair && own) { B.textContent = fill(t.get, { price }); A.textContent = fill(wn ? t.getWN : t.getS, { air, price }); B.dataset.go = "claim"; } else if (al) { B.textContent = fill(t.ask, { price }); A.textContent = fill(t.askAlso, { air, price, them: t.them[+(al.n > 1)] }); B.dataset.go = "claim"; } else if (fair) { B.textContent = fill(t.ask, { price }); A.textContent = fill(t.askS, { air }); B.dataset.go = "claim"; }
  else if (k === "foreign") { B.textContent = t.cash; A.hidden = true; B.dataset.go = "abroad"; } else if (["weather", "system", "security", "diverted"].includes(k)) { B.textContent = t.card; A.textContent = t.cardS; B.dataset.go = "card"; } else B.hidden = A.hidden = true;
  const C = $("#tcard"); C.hidden = !al || k === "plane" || k === "mixed"; C.textContent = t.orCard;
  const V = own && fair ? vowed(o.gone || o.late >= 180) : [];
  const line = q => `<li><img src="img/plane.webp" alt="" width="44" height="44"><div><h3>${esc(q.flight)}${com}${esc(city(q.from))} ${L === "zh" ? "到" : "to"} ${esc(city(q.to))}</h3><p>${fill(t.legLate, { late: t.dur(q.late), cause: fill(t.cause[cause(q)], { air: who(q) }) })}${L === "zh" ? "。" : "."}${q.first ? ` <b>${t.here}</b>` : ""}</p></div></li>`, R = o ? root(o) : null;
  const trail = o && o.trail.length && o.filed.plane >= o.late / 4 ? `<h2>${t.trail}</h2><ol class="trail">${[...o.trail].reverse().map((q, i) => line({ ...q, first: !i && !!R })).join("")}${line({ flight: name(), from: o.from, to: o.to, late: o.late, filed: o.filed })}</ol>` : "";
  $("#tdo").innerHTML = `${V.length ? promises(V, air, extra()) : own && !fair ? `<p class="under">${fill(t.under, { air })}</p>` : ""}${trail}${o && !o.diverted ? `<ol id="tsky"></ol>` : ""}`;
  $("#tdo").classList.toggle("bare", !$("#tdo").innerHTML.trim()); show("tdo"); share(own, v); if (o && !o.diverted) skies(); $("#tsay").focus({ preventScroll: true }); if (innerWidth < 880) top();
}
// ---- the sky that day, from the airports' own records ----
const paint = (s, x = {}) => { const e = $("#tsky"); if (e) e.innerHTML = row(s === "bad" ? "storm" : "sky", [t.sky[0], fill(t.sky[1][s], x)]); };
async function skies() { const me = turn, o = S.o; if (!P[o.from] || !P[o.to]) { $("#tsky")?.remove(); return; } paint("wait"); let r = []; try { r = await sky(P[o.from], P[o.to], S.date + "T" + o.time, o.late || 240, km(P[o.from], P[o.to])); } catch {} if (me !== turn || S.o !== o) return; S.sky = r.length ? grade(r) : "fail"; const w = r.find(q => q.s?.helps); paint(S.sky, { a: city(o.from), b: city(o.to), city: w ? city(w.code) : "" }); }
// ---- not filed yet: their own words, or the airports' records, and a date to come back ----
function soon() {
  $("#tcard").hidden = true;
  S.kind = "soon"; const G = S.g, air = short(S.al), wx = S.told === "weather", own = S.told === "broken" || S.told === "crew", tiny = S.late === "u3", have = G.from && G.to && G.time, good = S.read.filter(o => o.s && !o.s.helps), w = S.read.find(o => o.s?.helps);
  const k = tiny ? "soonShort" : own ? "soonOwn" : !wx ? "soon" : !have ? "soonWhere" : !S.sky ? "soonRead" : { fine: "soonFine", mild: "soonMild", half: "soonHalf", bad: "soonBad", held: "soonHeld", fail: "soonFail" }[S.sky], v = { air, due: day(due(S.date), L), a: city(G.from), b: city(G.to), ok: good.map(o => city(o.code)).join(""), city: S.held ? city(S.held.a) : w ? city(w.code) : "", slow: S.held ? t.slow[/snow|ice/.test(S.held.why) ? "snow" : /ceil|vis|fog/.test(S.held.why) ? "ceil" : /thunder/.test(S.held.why) ? "thunder" : /^wind/.test(S.held.why) ? "wind" : "other"] : "" }, sees = wx && !tiny, word = sees ? S.sky ? t.say2[S.sky] : "" : t.say2.soon;
  head(); $("#bfiled").textContent = k === "soonHeld" ? t.wroteF : sees ? t.wrote : t.filed; flip(filed, word, t.abc); say(t.say1[S.told], word); $("#tsay").textContent = fill(t.h[k][0], v); $("#twhy").textContent = fill(t.h[k][1], v);
  if (k === "soonOwn") body.dataset.v = "pays"; else if (k === "soonBad" || k === "soonHeld") body.dataset.v = "none"; else delete body.dataset.v;
  const B = $("#tgoB"), A = $("#tgoS"), sell = ["soonOwn", "soonFine", "soonMild", "soonHalf", "soon"].includes(k); const card = k === "soonBad" || k === "soonHeld"; B.hidden = A.hidden = !sell && !card; B.dataset.go = sell ? "claim" : card ? "card" : ""; if (sell) { B.textContent = fill(own ? t.get : k === "soonFine" ? t.bluff : t.ask, { price }); A.textContent = fill(own ? t.getOwn : wx ? t.askSky : t.askS, { air, price }); } else if (card) { B.textContent = t.card; A.textContent = t.cardS; }
  const lines = S.read.filter(o => o.s).map(o => row(o.s.helps ? "storm" : "sky", [esc(city(o.code)), `<span lang="en">${esc(o.s.text)}</span>`])).join("");
  if ($("#tdo").dataset.for !== `${name()}${S.date}${S.told}${S.late}`) { $("#tdo").dataset.for = `${name()}${S.date}${S.told}${S.late}`; $("#tdo").innerHTML = `${own && !tiny ? promises(vowed(true), air, extra()) : ""}${wx && !tiny ? `<div id="tsees"></div>` : ""}<div${tiny ? " hidden" : ""}><h2>${t.routeQ}</h2><p>${G.sure ? "" : G.from ? t.routeS : t.routeN}</p><div class="route">${["from", "to"].map(d => `<div class="fd port"><label for="s${d}"><span>${F[L][d]}</span></label><input id="s${d}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="s${d}L" placeholder="${F[L].portH}"><ul id="s${d}L" role="listbox" hidden></ul></div>`).join("")}</div><div class="fs"><label class="fd"><span>${F[L].c.time}</span><input type="time" id="stime"></label></div>${wx ? `<button type="button" class="btn" id="skyB">${t.skyB}</button>` : ""}</div><button type="button" class="link" id="remB">${t.remind}</button>`; route(); }
  if ($("#tsees")) $("#tsees").innerHTML = lines ? `<h2>${t.sees}</h2><ol>${lines}</ol>` : ""; $("#tdo").classList.remove("bare"); show("tdo"); share(false, { air, sky: k === "soonFine" || k === "soonMild" }); if (k === "soonRead") read();
  if (k !== "soonRead" || S.seen !== turn) { S.seen = turn; $("#tsay").focus({ preventScroll: true }); if (innerWidth < 880) top(); }
}
async function read() { const me = turn, G = S.g, id = [G.from, G.to, G.time].join(); S.asked = id; let r = []; try { r = await sky(P[G.from], P[G.to], S.date + "T" + G.time, S.late || "h4", km(P[G.from], P[G.to])); } catch {} if (me !== turn || S.asked !== id) return; S.read = r; S.sky = r.length ? grade(r) : "fail";
  // The FAA's own list, for the days we kept it: an airport it was slowing for weather settles the question.
  const slow = await faa(); if (me !== turn || S.asked !== id) return; S.held = slow.find(q => r.some(o => o.code === q.a && Date.parse(q.to) >= +o.from && Date.parse(q.from) <= +o.to)) || null; if (S.held && S.sky !== "bad") S.sky = "held"; soon(); }
let faaL = null; const faa = () => faaL ??= fetch("js/faa.json").then(r => r.ok ? r.json() : []).catch(() => []);
function route() {
  const G = S.g, moved = () => { S.sky = ""; S.held = null; S.read = []; S.asked = ""; head(); };
  for (const d of ["from", "to"]) { if (P[G[d]]) $("#s" + d).value = port(P[G[d]], L); combo($("#s" + d), q => findPort(P, q).map(p => ({ v: p.code, t: place(p, L), b: p.code, label: port(p, L) })), x => { G[d] = x; moved(); }); }
  $("#stime").value = G.time; $("#stime").addEventListener("change", () => { G.time = $("#stime").value; moved(); });
  $("#skyB")?.addEventListener("click", () => { G.time = $("#stime").value; for (const d of ["from", "to"]) if (!G[d]) return $("#s" + d).focus(); if (!G.time) return $("#stime").focus(); S.sky = ""; S.held = null; S.read = []; soon(); });
  $("#remB").addEventListener("click", async () => { const { ics } = await import("./ics.mjs"); ics([{ date: due(S.date), title: fill(t.remindT, { air: short(S.al), flight: name() }), note: here("cal", 1), same: true }], "filed"); });
}
// ---- 3. the claim, the card, the check for flights abroad ----
$("#tgoB").addEventListener("click", () => {
  const go = $("#tgoB").dataset.go, o = S.o, g = S.g; if (go === "card") { location.href = ABROAD + "#stuck"; return; } if (go === "abroad") { mem.set("air", S.al); location.href = ABROAD; return; } if (go !== "claim") return; if (!o) for (const d of ["from", "to"]) if (!g[d]) return $("#s" + d).focus();
  const { from, to } = o || g, gone = o ? !!o.gone : S.what === "cancelled", late = o ? gone ? "" : o.late >= 540 ? "h9" : o.late >= 360 ? "h6" : o.late >= 240 ? "h4" : "h3" : S.late, why = S.told || "unsaid", what = gone ? "cancelled" : "late", time = o ? o.time : g.time;
  mem.set("flight", { from, to, air: S.al, what, notice: gone ? "d0" : "", late, why, n: 1, date: S.date + (time ? "T" + time : ""), exact: o && !gone ? `${Math.floor(o.late / 60)}:${String(o.late % 60).padStart(2, "0")}` : "", scanned: true, rec: o ? { al: S.al, no: S.no, date: S.date, r: S.raw } : null }); mem.set("pass", { ...(S.pass || { names: [], ref: "" }), from, to, air: S.al, flight: name(), date: S.date });
  // The flight rides along in the link too: an app's own browser can't hand its storage to Safari.
  location.href = $("#tgoB").dataset.href + `?x=${S.al}${S.no}.${S.date}.${why}${o ? "" : "." + (gone ? "gone" : late)}`;
});
$("#tcard").addEventListener("click", () => { location.href = ABROAD + "#stuck"; });
$("#tagain").addEventListener("click", () => { turn++; delete body.dataset.v; $("#bfiled").textContent = t.filed; $("#tdo").dataset.for = ""; $("#bhead").textContent = t.example || ""; show("tform"); share(false); demo(); top(); $("#tno").select(); });
// ---- passing it on ----
const here = (f, x) => (HOME || location.href.split(/[?#]/)[0].replace(/[^/]*$/, "")) + (L === "zh" ? "zh.html" : "") + "?f=" + f + (x && S.al ? `&x=${S.al}${S.no}.${S.date}` : "");
function share(own, v = {}) { const on = (!!S.o || S.early) && !$("#tans").hidden, lied = own && t.toldIn[S.told] && !["unsaid", "broken", "crew"].includes(S.told); const [h, p] = on ? t.mates : t.mates0; $("#tmates h2").textContent = h; $("#tmates p").textContent = p; $("#tmatesB").textContent = on ? t.matesB : t.mates0B; $("#tpostB").hidden = !on || !S.told || S.early && !v.sky; give = on ? { text: fill(v.sky ? t.text.sky : on && passed(S.o) && t.toldIn[S.told] && S.told !== "unsaid" ? t.text.also : lied ? t.text.own : t.text.other, { air: v.air, told: t.toldIn[S.told], n: L === "zh" ? v.n : v.n?.replace(/^./, q => q.toUpperCase()) }), url: here("mates", 1) } : { text: t.text.none, url: here("share") }; brag = on && S.told && (!S.early || v.sky) ? { head: `${name()}${com}${day(S.date, L)}`, told: t.say1[S.told], filed: v.sky ? t.say2.fine : t.say2[S.kind], w: v.sky ? { ...t.board, filed: t.board.wrote } : t.board, n: t.cells, name: $(".top .name").textContent, url: here("post", 1), zh: L === "zh" } : null; }
$("#tmatesB").addEventListener("click", async () => { if (navigator.share) { try { await navigator.share(give); return; } catch (e) { if (e.name === "AbortError") return; } } copy(give.text + " " + give.url, F[L].copied); });
$("#tpostB").addEventListener("click", async () => { if (!brag) return; const { board } = await import("./post.mjs"), b = await board(brag), q = new File([b], t.file + ".png", { type: "image/png" }); if (navigator.canShare?.({ files: [q] })) { try { await navigator.share({ files: [q] }); return; } catch (e) { if (e.name === "AbortError") return; } } if (inapp || matchMedia("(pointer:coarse)").matches) return hold(b, F[L]); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = q.name; document.body.append(a); a.click(); a.remove(); });
// ---- start ----
// Real filings to try: the airline's own doing, real weather and air traffic, in turn.
const TRY = ["AS 979.2026-08-19", "AA 2840.2026-08-05", "DL 2226.2026-06-14", "UA 1991.2026-09-07", "B6 1719.2026-10-29", "AA 1177.2026-06-12", "F9 1068.2026-08-21", "DL 1749.2026-10-10"]; let at = Math.floor(Math.random() * TRY.length);
$("#ttry").addEventListener("click", () => { const [a, b] = TRY[at++ % TRY.length].split("."); $("#tno").value = a; $("#ton").value = b; look(flightNo(a), b); });
let shown = 0; function demo() { const me = ++shown; flip(told, t.demo[0], t.abc, { fast: true }); flip(filed, "", t.abc, { fast: true }); say(t.demo[0], t.demo[1]); setTimeout(() => { if (me === shown && !$("#tform").hidden) flip(filed, t.demo[1], t.abc); }, 900); }
const ready = ports().then(p => { P = p; }); $("#ton").max = today(); $("#ton").min = FIRST; if (Q.get("f")) mem.set("from", Q.get("f").replace(/\W/g, "").slice(0, 20));
wire($("#tform"), F[L], r => { const f = flightNo(r.flight); if (!f?.al) return toast(F[L].scanNo.failed); $("#tno").value = r.flight; $("#ton").value = r.date; look(f, r.date, { from: r.from, to: r.to }).then(() => { S.pass = { names: r.names, ref: r.ref }; }); });
{ const [a, b, c, d] = (Q.get("x") || "").split("."), f = flightNo(a); share(false); demo(); if (f?.al && /^\d{4}-\d\d-\d\d$/.test(b || "")) { $("#tno").value = `${f.al} ${f.no}`; $("#ton").value = b; look(f, b).then(() => { if (Object.hasOwn(t.why, c) && !$("#ttold").hidden) tell(c, d); }); } }
