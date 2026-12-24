import { CARDS, BANKS, card, desk } from "./cards.mjs";
import { W, fill, money, day } from "./words.mjs";
import { PAY, HOME } from "./config.mjs";
import * as wx from "./weather.mjs";
import { facts, story, span, build, clean } from "./packet.mjs";
import { SAMPLE, WEATHER } from "./sample.mjs"; import { inapp, stepOut } from "./ui.mjs"; import { F } from "./fly-words.mjs"; import { button, wire } from "./scan.mjs"; import { airline } from "./airlines.mjs";
const L = document.documentElement.lang.startsWith("zh") ? "zh" : "en", w = W[L], c = w.c, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"]/g, q => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[q]);
const mem = { get: k => { try { return JSON.parse(localStorage.getItem("wpt." + k)); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem("wpt." + k) : localStorage.setItem("wpt." + k, JSON.stringify(v)); } catch {} } };
const uid = () => Math.random().toString(36).slice(2, 10), cost = () => ({ id: uid(), what: "hotel", date: "", where: "", amount: "", files: [] });
const blank = () => ({ card: "", who: "", last4: "", others: "", airline: "", flight: "", from: "", to: "", plan: "", real: "", newf: "", how: "cancelled", why: "weather", airgave: "", costs: [cost()], proof: { ticket: [], charge: [], letter: [] }, off: {} });
let f = { ...blank(), ...(mem.get("claim") || {}) }, slow = [], ports = {}, skyNow = {}, busy = 0;

// ---- receipts and proof stay in this browser ----
const db = new Promise(ok => { try { const r = indexedDB.open("wpt", 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } }), live = new Map();
const tx = async (m, g) => { const d = await db; if (!d) return null; return new Promise(ok => { const r = g(d.transaction("files", m).objectStore("files")); r.onsuccess = () => ok(r.result ?? null); r.onerror = () => ok(null); }); };
const keep = async (id, v) => { live.set(id, v); await tx("readwrite", s => s.put(v, id)); }, take = async id => live.get(id) || await tx("readonly", s => s.get(id)), drop = async id => { live.delete(id); await tx("readwrite", s => s.delete(id)); };
const PICS = { hotel: "sample/hotel.jpg", dinner: "sample/dinner.jpg", morning: "sample/morning.jpg" };
async function file(id) { if (PICS[id]) return { type: "image/jpeg", bytes: new Uint8Array(await (await fetch(PICS[id])).arrayBuffer()), thumb: PICS[id] }; return take(id); }
async function read(F) {
  if (F.type === "application/pdf" || /\.pdf$/i.test(F.name)) { const bytes = new Uint8Array(await F.arrayBuffer()); if (bytes.length > 2e7 || String.fromCharCode(...bytes.slice(0, 4)) !== "%PDF") throw 0; return { type: "application/pdf", bytes, name: F.name }; }
  const u = URL.createObjectURL(F); try { const im = new Image(); im.src = u; await im.decode(); const s = Math.min(1, 1700 / Math.max(im.naturalWidth, im.naturalHeight)), draw = (k, q) => { const a = document.createElement("canvas"); a.width = Math.max(1, Math.round(im.naturalWidth * k)); a.height = Math.max(1, Math.round(im.naturalHeight * k)); const x = a.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, a.width, a.height); x.drawImage(im, 0, 0, a.width, a.height); return a.toDataURL("image/jpeg", q); }; const big = draw(s, .82), bin = atob(big.split(",")[1]); return { type: "image/jpeg", bytes: Uint8Array.from(bin, q => q.charCodeAt(0)), thumb: draw(Math.min(1, 120 / Math.max(im.naturalWidth, im.naturalHeight)), .7), name: F.name }; } finally { URL.revokeObjectURL(u); }
}

// ---- the form ----
const inp = (k, label, o = {}) => `<label class="fd${o.cls ? " " + o.cls : ""}"><span>${label}</span><input id="${k}" name="${k}" autocomplete="off" ${o.a || ""}>${o.h ? `<small>${o.h}</small>` : ""}</label>`;
const sel = (k, label, opts) => `<label class="fd"><span>${label}</span><select id="${k}" name="${k}">${opts}</select></label>`;
const opt = (o, v) => Object.entries(o).map(([a, t]) => `<option value="${a}"${a === v ? " selected" : ""}>${esc(t)}</option>`).join("");
const AIR = ["Alaska Airlines", "Allegiant Air", "American Airlines", "Avelo Airlines", "Breeze Airways", "Delta Air Lines", "Frontier Airlines", "Hawaiian Airlines", "JetBlue", "Southwest Airlines", "Spirit Airlines", "Sun Country Airlines", "United Airlines", "Air Canada", "Air China", "ANA", "British Airways", "Cathay Pacific", "China Eastern", "China Southern", "EVA Air", "Hainan Airlines", "Japan Airlines", "Korean Air", "Lufthansa"];
function form() {
  $("#f").innerHTML = `<div class="tools">${button(F[L], "small")}<button type="button" class="link" data-do="demo">${c.demo}</button><button type="button" class="link" data-do="clear">${c.clear}</button></div>
<section><h2>${c.s1}</h2><div class="fs">
<label class="fd wide"><span>${c.card}</span><select id="card" name="card"><option value=""></option>${BANKS.map(b => `<optgroup label="${b}">${CARDS.filter(k => k.bank === b && k.h).map(k => `<option value="${k.id}">${esc(k.name)}${L === "zh" && k.nick ? ` (${k.nick})` : ""}</option>`).join("")}</optgroup>`).join("")}</select></label>
${inp("who", c.who, { a: 'autocomplete="name"' })}${inp("last4", c.last4, { a: 'inputmode="numeric" pattern="[0-9]*"' })}${inp("others", c.others, { h: c.othersH, cls: "wide" })}</div></section>
<section><h2>${c.s2}</h2><div class="fs">
${inp("airline", c.airline, { a: 'list="airs"', cls: "half" })}<datalist id="airs">${AIR.map(a => `<option>${a}</option>`).join("")}</datalist>${inp("flight", c.flight, { a: 'autocapitalize="characters" placeholder="AS 1234"', cls: "half" })}
${["from", "to"].map(k => `<div class="fd port"><label for="${k}"><span>${c[k]}</span></label><input id="${k}" name="${k}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="${k}L" placeholder="${c.portH}"><ul id="${k}L" role="listbox" hidden></ul></div>`).join("")}
${sel("how", c.how, opt(c.hows))}${sel("why", c.blame, opt(w.why))}
${inp("plan", c.plan, { a: 'type="datetime-local"' })}${inp("real", c.real, { a: 'type="datetime-local"', h: c.realH })}${inp("newf", c.newf, {})}</div></section>
<section><h2>${c.s3}</h2><div id="costs"></div><button type="button" class="btn alt add" data-do="add">${c.add}</button><div class="fs" style="margin-top:22px">${inp("airgave", c.airgave, { a: 'inputmode="decimal" placeholder="0"', h: c.airgaveH })}</div></section>
<section><h2>${c.s4}</h2><p class="soft lead">${c.s4s}</p><div class="proof">${Object.entries(c.proof).map(([k, [a, b]]) => `<div class="pf"><div><h3>${a}</h3><p class="soft">${b}</p></div><div class="fl" data-files="proof.${k}"></div></div>`).join("")}</div><details class="askair"><summary>${c.ask}<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" d="M11 2v18M2 11h18"/></svg></summary><div id="askair"></div></details></section>
<section><h2>${c.s5}</h2><p class="soft lead">${c.s5s}</p><div id="sky"></div></section>`;
  for (const k of ["card", "who", "last4", "others", "airline", "flight", "how", "why", "plan", "real", "newf", "airgave"]) $("#" + k).value = f[k] ?? "";
  for (const k of ["from", "to"]) $("#" + k).value = f[k] && ports[f[k]] ? name(f[k]) : "";
  costs(); files(); askair();
}
const name = k => `${ports[k].city} (${k})`;
function costs() {
  $("#costs").innerHTML = f.costs.map((x, i) => `<div class="cost" data-i="${i}"><label class="fd"><span>${c.what}</span><select data-c="what">${opt(c.kinds, x.what)}</select></label><label class="fd"><span>${c.when}</span><input type="date" data-c="date" value="${esc(x.date)}"></label><label class="fd"><span>${c.where}</span><input data-c="where" value="${esc(x.where)}" autocomplete="off"></label><label class="fd"><span>${c.amount}</span><input data-c="amount" inputmode="decimal" value="${esc(x.amount)}" placeholder="0.00" autocomplete="off"></label><div class="fl" data-files="costs.${i}"></div>${f.costs.length > 1 ? `<button type="button" class="rm" data-do="rm" aria-label="${c.clear}"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.5" d="M3 3l12 12M15 3L3 15"/></svg></button>` : ""}</div>`).join("");
}
const list = p => { const [a, b] = p.split("."); return a === "proof" ? f.proof[b] : f.costs[b].files; };
async function files() { for (const e of $$("[data-files]")) { const ids = list(e.dataset.files) || [], th = await Promise.all(ids.map(file)); e.innerHTML = ids.map((id, n) => `<span class="th">${th[n]?.thumb ? `<img src="${esc(th[n].thumb)}" alt="">` : "<b>PDF</b>"}<button type="button" data-do="unfile" data-id="${esc(id)}" aria-label="${c.clear}"><svg width="12" height="12" viewBox="0 0 18 18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.5" d="M3 3l12 12M15 3L3 15"/></svg></button></span>`).join("") + `<label class="up"><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple><span>${c.photo}</span></label>`; } }
function askair() {
  const aa = /american/i.test(f.airline), f9 = /frontier/i.test(f.airline), t = message();
  $("#askair").innerHTML = `<p>${aa ? c.askAA : f9 ? c.askF9 : c.askX}</p><blockquote lang="en">${esc(t)}</blockquote><div class="tools"><button type="button" class="link" data-do="copyask">${c.askB}</button>${aa || f9 ? `<a class="link" target="_blank" rel="noopener" href="${aa ? "https://www.aa.com/contact/forms?topic=CR" : "https://frontiercswprod.powerappsportals.com/contact-us/document-submission-form/"}">${c.open}</a>` : ""}</div>`;
}
const message = () => `Hello, please confirm in writing why flight ${f.flight || "____"} on ${f.plan ? day(f.plan.slice(0, 10), "en") : "____"} from ${f.from || "____"} to ${f.to || "____"} was ${f.how === "cancelled" ? "cancelled" : "delayed"}, and when I actually left. The booking is under ${clean(f.who) || "____"}. My credit card's travel insurance needs it.${f.why === "tower" ? " If air traffic control was involved, please say what caused it, such as weather." : ""} Thank you.`;

// ---- weather ----
let skyKey = "", timer;
async function weather() {
  const x = facts(f, ports), box = $("#sky"); if (!x.plan || !x.a || !x.b) { skyNow = {}; skyKey = ""; box.innerHTML = `<p class="soft">${c.wxWait}</p>`; return; }
  const [a, b] = wx.span(x.plan, x.real), key = [f.from, f.to, +a, x.real ? +b : "open"].join(); if (key === skyKey) return; skyKey = key; box.innerHTML = `<p class="soft">${c.wxGet}</p>`;
  const got = []; for (const k of new Set([f.from, f.to])) { if (got.length) await new Promise(r => setTimeout(r, 1200)); got.push(await (async () => { const p = ports[k], o = { code: k, city: p.city, tz: p.tz, station: p.station, from: a, to: b, rows: null, s: null }; try { o.rows = await wx.record(p.station, a, b); } catch { if (WEATHER[k]) try { o.rows = wx.parse(await (await fetch(WEATHER[k])).text()); } catch {} } if (o.rows) { o.rows = o.rows.filter(r => r.at >= a && r.at <= b); o.s = wx.sum(o.rows); if (!o.s) o.rows = null; } return o; })()); }
  if (key !== skyKey) return; skyNow = Object.fromEntries(got.map(o => [o.code, o])); drawsky(); sum();
}
const on = o => !!o.s && (f.off[o.code] === undefined ? o.s.helps : !f.off[o.code]);
function drawsky() { $("#sky").innerHTML = Object.values(skyNow).map(o => `<div class="wx"><div><h3>${esc(name(o.code))}</h3>${o.s ? `<p lang="en">${esc(o.s.text)}</p>` : `<p class="soft">${c.wxFail}</p>`}</div>${o.s ? `<label class="tg"><input type="checkbox" data-sky="${o.code}"${on(o) ? " checked" : ""}><span>${c.keep}</span></label>` : `<button type="button" class="link" data-do="retry">${c.retry}</button>`}</div>`).join(""); }
const skies = () => Object.values(skyNow).filter(o => o.s).map(o => ({ ...o, on: on(o), faa: slow.filter(q => q.a === o.code && Date.parse(q.to) >= +o.from && Date.parse(q.from) <= +o.to).map(q => `The FAA's airport status page showed a ${q.k} at ${o.code} for ${q.why}${q.avg ? `, averaging ${q.avg}` : ""}, when read on ${wx.clock(new Date(q.from), o.tz)}${q.to !== q.from ? ` and until ${wx.clock(new Date(q.to), o.tz)}` : ""}.`) }));

// ---- what they'll ask for, and the letter as it writes itself ----
const isSample = () => f.who === SAMPLE.who && f.last4 === SAMPLE.last4, paid = () => !!mem.get("paid"), price = () => money(PAY.price);
const missing = x => [["who", clean(f.who)], ["last4", /^\d{4}$/.test(f.last4)], ["airline", clean(f.airline)], ["flight", clean(f.flight)], ["from", x.a], ["to", x.b], ["plan", x.plan], ["costs", x.costs.length]].filter(m => !m[1]).map(m => m[0]);
function sum() {
  mem.set("claim", f); const x = facts(f, ports), k = x.k, m = missing(x), s = x.sum, free = isSample() || paid();
  $("#sum").innerHTML = `<div class="due"><p>${c.sum}</p><p class="amt">${money(s?.ask || 0)}</p>${s && s.spent ? `<dl><dt>${c.spent}</dt><dd>${money(s.spent)}</dd>${+f.airgave > 0 ? `<dt>${c.less}</dt><dd>${money(+f.airgave)}</dd>` : ""}<dt>${c.cap}</dt><dd>${money(s.cap)}</dd>${x.late !== null ? `<dt>${c.late}</dt><dd>${L === "zh" ? zhspan(x.late) : span(x.late)}</dd>` : ""}</dl>` : ""}${s?.over > 0 ? `<p class="warn">${fill(c.over, { x: money(s.over) })}</p>` : ""}${x.ok === false ? `<p class="warn">${fill(c.need, { h: k.h, night: k.night ? w.say.soonNight : "" })}</p>` : ""}
${k?.h && desk(k).known && f.why === "weather" ? `<p class="warn">${c.known}</p>` : ""}
<button type="button" class="btn" data-do="get">${busy ? c.making : free ? c.getpaid : fill(c.get, { price: price() })}</button>${m.length ? `<p class="miss"><b>${c.missing}</b> ${m.map(q => c.fields[q]).join(L === "zh" ? "、" : ", ")}</p>` : !free ? `<p class="miss">${PAY.link ? fill(PAY.old ? c.showsOld : c.shows, { name: PAY.shows, st: PAY.statement, old: PAY.old }) : c.locked}</p>` : paid() ? `<p class="miss">${c.paid}</p>` : ""}</div>${free && !m.length ? next(x) : ""}
<div class="paper" lang="en"><h3>Trip delay claim</h3>${m.length > 5 ? `<i></i><i></i><i style="width:64%"></i><i></i><i style="width:82%"></i>` : story(x, skies()).map(p => `<p>${esc(p)}</p>`).join("")}</div>`;
}
const zhspan = ms => { const m = Math.round(ms / 6e4); return `${Math.floor(m / 60)} 小时${m % 60 ? ` ${m % 60} 分钟` : ""}`; };
function next(x) { const d = x.desk; return `<div class="next"><h3>${c.next}</h3><ol><li><p>${d.url ? fill(c.n1, { desk: `<a href="${d.url}" target="_blank" rel="noopener">${d.url.replace(/https:\/\/(www\.)?/, "")}</a>` }) : fill(c.n1, { desk: esc(d.name) })} ${x.k.tel ? fill(c.n1t, { tel: `<a href="tel:${x.k.tel}">${x.k.tel}</a>` }) : ""}</p></li><li><p>${c.n2}</p><button type="button" class="link" data-do="copy">${c.n2b}</button></li><li><p>${fill(c.n3, { date: day(x.d.send, L) })}</p><button type="button" class="link" data-do="cal">${c.cal}</button></li></ol></div>`; }
const toast = t => { const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2800); };
const copy = async t => { try { await navigator.clipboard.writeText(t); toast(w.copied.split(/[.，]/)[0]); } catch { prompt("", t); } };
export async function save(bytes, n) {
  const b = new Blob([bytes], { type: "application/pdf" }); if (self.claude?.use) { const d = await Promise.race([self.claude.use("downloads"), new Promise(r => setTimeout(r, 4000, null))]); if (d) return void await d.save({ filename: n, data: b }); }
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = n; document.body.append(a); a.click(); a.remove();
}
async function get() {
  const x = facts(f, ports), m = missing(x); if (busy) return;
  if (m.length) { const e = m[0] === "costs" ? $("[data-c=amount]") : $("#" + m[0]); e.scrollIntoView({ block: "center" }); e.focus({ preventScroll: true }); return; }
  if (!paid() && !isSample()) { if (!PAY.link) return toast(c.locked); mem.set("claim", f); mem.set("lang", L); mem.set("going", "card"); location.href = PAY.link + "?client_reference_id=" + [mem.get("from") || "direct", f.card, L].join("_").replace(/[^\w-]/g, ""); return; }
  busy = 1; sum(); try { const ft = async n => new Uint8Array(await (await fetch(`fonts/overpass-${n}.ttf`)).arrayBuffer()), d = new Date(), t = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(q => String(q).padStart(2, "0")).join("-"); const r = await build(f, ports, skies(), file, { pdf: self.PDFLib, fontkit: self.fontkit }, { r: await ft(400), b: await ft(700) }, t); await save(r.bytes, `Trip delay claim ${clean(f.who)} ${f.plan.slice(0, 10)}.pdf`.normalize("NFD").replace(/[^\w .-]/g, "")); } catch (e) { console.error(e); toast(c.bad); } busy = 0; sum();
}

// ---- events ----
const later = () => { clearTimeout(timer); timer = setTimeout(weather, 500); };
$("#f").addEventListener("input", e => {
  const t = e.target; if (t.dataset.c) { const r = f.costs[t.closest(".cost").dataset.i]; r[t.dataset.c] = t.dataset.c === "amount" ? t.value.replace(/[^\d.]/g, "") : t.value; return sum(); }
  if (t.dataset.sky) { f.off[t.dataset.sky] = !t.checked; return sum(); }
  if (t.name === "from" || t.name === "to") return suggest(t);
  if (t.name in f) { f[t.name] = t.name === "last4" ? t.value.replace(/\D/g, "").slice(0, 4) : t.name === "airgave" ? t.value.replace(/[^\d.]/g, "") : t.value; if (t.name === "last4") t.value = f.last4; if (["airline", "flight", "plan", "who", "how", "why"].includes(t.name)) askair(); sum(); if (["plan", "real"].includes(t.name)) later(); }
});
$("#f").addEventListener("change", async e => { const t = e.target; if (t.type !== "file" || t.closest(".scan")) return; const p = t.closest("[data-files]").dataset.files; for (const F of t.files) { try { const v = await read(F), id = uid(); await keep(id, v); list(p).push(id); } catch { toast(c.bad); } } sum(); files(); });
function suggest(t) {
  const q = t.value.trim().toLowerCase(), box = $("#" + t.name + "L"); f[t.name] = ""; const all = Object.values(ports), up = q.toUpperCase();
  const hit = q.length < 2 ? [] : [...all.filter(p => p.code === up), ...all.filter(p => p.code !== up && (p.city.toLowerCase().startsWith(q) || p.name.toLowerCase().includes(q) || p.code.startsWith(up)))].slice(0, 6);
  box.innerHTML = hit.map(p => `<li role="option" data-code="${p.code}"><span>${esc(p.city)}${p.name && p.name !== p.city ? `, ${esc(p.name)}` : ""}</span><b>${p.code}</b></li>`).join(""); box.hidden = !hit.length; t.setAttribute("aria-expanded", String(!!hit.length)); if (q.length === 3 && ports[up]) f[t.name] = up; askair(); sum(); later();
}
const choose = (k, code) => { f[k] = code; $("#" + k).value = name(code); $("#" + k + "L").hidden = true; $("#" + k).setAttribute("aria-expanded", "false"); askair(); sum(); later(); };
$("#f").addEventListener("pointerdown", e => { const li = e.target.closest("[data-code]"); if (li) { e.preventDefault(); choose(li.closest("ul").id.slice(0, -1), li.dataset.code); } });
$("#f").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); const u = $("#" + e.target.name + "L")?.firstChild; if (u) choose(e.target.name, u.dataset.code); } });
$("#f").addEventListener("focusout", e => { const n = e.target.name; if (n === "from" || n === "to") { if (f[n]) choose(n, f[n]); else { const u = $("#" + n + "L").firstChild; if (u && e.target.value.length > 2) choose(n, u.dataset.code); else $("#" + n + "L").hidden = true; } } });
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-do]"); if (!b) return; const a = b.dataset.do;
  if (a === "get") get(); if (a === "add") { f.costs.push({ ...cost(), what: "food" }); costs(); files(); sum(); $$("[data-c=what]").at(-1).focus(); }
  if (a === "rm") { const [r] = f.costs.splice(b.closest(".cost").dataset.i, 1); r.files.forEach(drop); costs(); files(); sum(); }
  if (a === "unfile") { const l = list(b.closest("[data-files]").dataset.files); l.splice(l.indexOf(b.dataset.id), 1); drop(b.dataset.id); files(); sum(); }
  if (a === "demo") { f = { ...blank(), ...structuredClone(SAMPLE), costs: SAMPLE.costs.map(q => ({ id: uid(), ...structuredClone(q) })), off: {} }; skyKey = ""; form(); sum(); weather(); }
  if (a === "clear") { for (const l of [...f.costs.map(q => q.files), ...Object.values(f.proof)]) l.forEach(drop); f = blank(); mem.set("paid", null); skyKey = ""; form(); sum(); weather(); scrollTo(0, 0); }
  if (a === "retry") { skyKey = ""; weather(); } if (a === "copyask") copy(message()); if (a === "copy") copy(story(facts(f, ports), skies()).slice(0, -1).join("\n\n"));
  if (a === "cal") { const { ics } = await import("./ics.mjs"), x = facts(f, ports); ics([{ date: x.d.tell, title: `Last day to tell ${x.desk.name} about the delay` }, { date: x.d.send, title: "Last day to send the claim papers" }], "claim-dates"); }
});
const Q = new URLSearchParams(location.search); if (Q.get("f")) mem.set("from", Q.get("f").replace(/\W/g, "").slice(0, 20));
if (Q.has("paid") && mem.get("going") === "cash") { mem.set("going", null); location.replace((mem.get("lang") === "zh" ? "cash-zh.html" : "cash.html") + location.search); }
else if (Q.has("paid") && L === "en" && mem.get("lang") === "zh") { mem.set("lang", null); location.replace("claim-zh.html" + location.search); }
else if (/^cs_(live|test)_\w{10,}$/.test(Q.get("paid") || "")) { mem.set("paid", Q.get("paid")); history.replaceState(null, "", location.pathname); }
ports = Object.fromEntries((await (await fetch("js/airports.json")).json()).map(a => [a[0], { code: a[0], city: a[1].split(/[,(\/]/)[0].trim(), name: a[2], country: a[3], tz: a[4], station: a[5] }]));
try { slow = await (await fetch("js/faa.json")).json(); } catch {}
if (card(location.hash.slice(1))?.h) f.card = location.hash.slice(1); if (!f.card) f.card = "chase-sapphire-preferred"; { const t = mem.get("stuck"); if (t && w.why[t.why]) { if (!f.who && !f.flight) f.why = t.why; mem.set("stuck", null); } }
// What the boarding pass says goes in where nothing is typed yet; a fresh scan replaces it.
const fromPass = (t, over) => { const [a, ...o] = t.names, set = (k, v) => { if (v && (over || !f[k])) f[k] = v; }; set("who", a); set("others", o.join(", ")); set("airline", airline(t.air)?.name || t.air); set("flight", t.flight); if (ports[t.from] && ports[t.to] && (over || !f.from && !f.to)) { f.from = t.from; f.to = t.to; } };
{ const t = mem.get("pass"); if (t && !paid()) fromPass(t); }
wire($("#f"), F[L], t => { fromPass(t, true); skyKey = ""; form(); sum(); weather(); });
const go = () => { form(); sum(); weather(); }; inapp && !mem.get("here") && !paid() ? stepOut(F[L], go) : go();
