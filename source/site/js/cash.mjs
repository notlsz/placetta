// The cash claim: a short form, the letter writing itself beside it, and three PDFs.
import { F, cash, land } from "./fly-words.mjs"; import { fill, money, day } from "./words.mjs"; import { lates, WHATS, NOTICE, WHY } from "./owed.mjs"; import { airline, find } from "./airlines.mjs"; import { PAY } from "./config.mjs"; import { W } from "./words.mjs";
import { esc, mem, toast, copy, today, addDays, ports, port, place, findPort, combo, files, readFile, save } from "./ui.mjs"; import { facts, claim, build, KIND } from "./letters.mjs"; import { clean } from "./packet.mjs"; import { sky, verdict } from "./sky.mjs";
const L = document.documentElement.lang.startsWith("zh") ? "zh" : "en", w = F[L], c = w.c, k = W[L].c, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], Q = new URLSearchParams(location.search);
const uid = () => Math.random().toString(36).slice(2, 10), blank = () => ({ air: "", airname: "", flight: "", from: "", to: "", date: "", what: "", notice: "", late: "", exact: "", why: "", who: "", others: "", ref: "", email: "", ccy: "", costs: [], docs: { pass: [], told: [] }, off: {} });
const SAMPLE = { airname: "Blauwing Air", flight: "BW 641", from: "AMS", to: "JFK", date: "2026-11-20T13:15", what: "late", late: "h4", exact: "4:35", why: "broken", who: "Sam Rivera", others: "Alex Rivera", ref: "SAMPLE", email: "sam@example.com", ccy: "EUR", costs: [{ what: "food", date: "2026-11-20", where: "Dinner at Schiphol", amount: "46.80", files: ["meal"] }] };
const PICS = { meal: "sample/meal.jpg" }, file = async id => PICS[id] ? { type: "image/jpeg", bytes: new Uint8Array(await (await fetch(PICS[id])).arrayBuffer()), thumb: PICS[id] } : files.take(id);
let f = { ...blank(), ...(mem.get("cash") || {}) }, P = {}, air = [], key = "", timer, busy = "";
const isSample = () => f.who === SAMPLE.who && f.ref === SAMPLE.ref, paid = () => !!mem.get("paidcash"), X = () => facts(f, P);

const opt = (o, l) => `<option value=""></option>` + l.map(v => `<option value="${v}">${esc(o[v])}</option>`).join("");
const inp = (id, t, o = {}) => `<label class="fd${o.cls ? " " + o.cls : ""}"><span>${t}</span><input id="${id}" name="${id}" autocomplete="off" ${o.a || ""}>${o.h ? `<small>${o.h}</small>` : ""}</label>`;
const pick = (id, t, l, cls = "") => `<label class="fd ${cls}" id="${id}F"><span>${t}</span><select id="${id}" name="${id}">${l}</select></label>`;
const box = (id, t, h, sm = "") => `<div class="fd port"><label for="${id}"><span>${t}</span></label><input id="${id}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="${id}L" placeholder="${h}"><ul id="${id}L" role="listbox" hidden></ul>${sm ? `<small>${sm}</small>` : ""}</div>`;
function form() {
  $("#f").innerHTML = `<div class="tools"><button type="button" class="link" data-do="demo">${c.demo}</button><button type="button" class="link" data-do="clear">${c.clear}</button></div>
<section><h2>${c.s1}</h2><div class="fs">${box("air", c.airline, w.airH, w.airS)}${inp("flight", c.flight, { a: 'autocapitalize="characters" placeholder="KL 641"' })}${box("from", w.from, w.portH)}${box("to", w.to, w.portH)}${inp("date", c.date, { a: `type="datetime-local" max="${today()}T23:59"`, h: c.dateH })}${pick("what", c.what, opt(w.what, WHATS))}${pick("notice", c.notice, opt(w.notice, NOTICE))}${pick("late", c.late, "")}${inp("exact", c.exact, { a: 'inputmode="text" placeholder="4:35"', h: c.exactH })}${pick("why", c.why, opt(w.why, WHY))}</div></section>
<section id="skyS" hidden><h2>${c.s5}</h2><p class="soft lead">${c.s5s}</p><div id="sky"></div></section>
<section><h2>${c.s2}</h2><div class="fs">${inp("who", c.who, { a: 'autocomplete="name"' })}${inp("others", c.others, { h: c.othersH })}${inp("ref", c.ref, { a: 'autocapitalize="characters"' })}${inp("email", c.email, { a: 'type="email" inputmode="email" autocomplete="email"', h: c.emailH })}</div></section>
<section><h2>${c.s3}</h2><p class="soft lead">${c.s3s}</p><div id="costs"></div><button type="button" class="btn alt add" data-do="add">${c.add}</button></section>
<section><h2>${c.s4}</h2><p class="soft lead">${c.s4s}</p><div class="proof">${Object.entries(c.docs).map(([q, [a, b]]) => `<div class="pf"><div><h3>${a}</h3><p class="soft">${b}</p></div><div class="fl" data-files="docs.${q}"></div></div>`).join("")}</div></section>`;
  for (const q of ["flight", "date", "what", "notice", "exact", "why", "who", "others", "ref", "email"]) $("#" + q).value = f[q] ?? "";
  $("#air").value = f.air ? airline(f.air)?.name || "" : f.airname; for (const q of ["from", "to"]) $("#" + q).value = P[f[q]] ? port(P[f[q]], L) : "";
  combo($("#air"), q => find(q).map(a => ({ v: a.code, t: L === "zh" && a.zh ? `${a.zh} ${a.name}` : a.name, b: a.code, label: a.name })), (v, h) => { f.air = v; f.airname = h ? "" : $("#air").value; sum(); });
  for (const q of ["from", "to"]) combo($("#" + q), t => findPort(P, t).map(p => ({ v: p.code, t: place(p, L), b: p.code, label: port(p, L) })), v => { f[q] = v; sum(); later(); });
  shape(); costs(); thumbs();
}
// Only the questions that matter for this kind of trouble.
function shape() { const l = lates(f.what || "late"); if (f.late && !l.includes(f.late)) f.late = f.late === "u3" ? "h0" : /^h[02]$/.test(f.late) ? "u3" : f.late; $("#late").innerHTML = opt(w.late, l); $("#late").value = f.late; $("#noticeF").hidden = f.what !== "cancelled"; $("#whyF").hidden = f.what === "bumped"; $("#exact").closest("label").hidden = f.late === "none"; $("#skyS").hidden = !/weather|tower/.test(f.why) || f.what === "bumped"; }
function costs() { $("#costs").innerHTML = f.costs.length ? `<label class="fd ccy"><span>${c.ccy}</span><select id="ccy">${["EUR", "GBP", "USD", "CAD"].map(q => `<option${q === f.ccy ? " selected" : ""}>${q}</option>`).join("")}</select></label>` + f.costs.map((x, i) => `<div class="cost" data-i="${i}"><label class="fd"><span>${c.what1}</span><select data-c="what">${Object.entries(c.kinds).map(([a, t]) => `<option value="${a}"${a === x.what ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label><label class="fd"><span>${c.when}</span><input type="date" data-c="date" value="${esc(x.date)}"></label><label class="fd"><span>${c.where}</span><input data-c="where" value="${esc(x.where)}" autocomplete="off"></label><label class="fd"><span>${c.amount}</span><input data-c="amount" inputmode="decimal" value="${esc(x.amount)}" placeholder="0.00" autocomplete="off"></label><div class="fl" data-files="costs.${i}"></div><button type="button" class="rm" data-do="rm" aria-label="${c.clear}"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.5" d="M3 3l12 12M15 3L3 15"/></svg></button></div>`).join("") : ""; }
const list = p => { const [a, b] = p.split("."); return a === "docs" ? f.docs[b] : f.costs[b].files; };
async function thumbs() { for (const e of $$("[data-files]")) { const ids = list(e.dataset.files) || [], th = await Promise.all(ids.map(file)); e.innerHTML = ids.map((id, n) => `<span class="th">${th[n]?.thumb ? `<img src="${esc(th[n].thumb)}" alt="">` : "<b>PDF</b>"}<button type="button" data-do="unfile" data-id="${esc(id)}" aria-label="${c.clear}"><svg width="12" height="12" viewBox="0 0 18 18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3.5" d="M3 3l12 12M15 3L3 15"/></svg></button></span>`).join("") + `<label class="up"><input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" multiple><span>${c.photo}</span></label>`; } }

// ---- the weather, only when it was blamed ----
const later = () => { clearTimeout(timer); timer = setTimeout(weather, 600); };
async function weather() {
  const x = X(), on = !$("#skyS").hidden && x.a && x.b && /T\d\d:\d\d/.test(f.date) && x.late, id = on ? [f.from, f.to, f.date, x.late, x.ex].join() : ""; if (id === key) return; key = id; air = []; if (!on) { $("#sky").innerHTML = ""; return sum(); }
  $("#sky").innerHTML = `<p class="soft">${c.wxGet}</p>`; let r = []; try { r = await sky(x.a, x.b, f.date, x.ex ?? x.late, x.r?.dist || 1000); } catch {} if (id !== key) return; air = r; const v = verdict(r);
  $("#sky").innerHTML = r.map(o => `<div class="wx"><div><h3>${esc(port(P[o.code], L))}</h3>${o.s ? `<p lang="en">${esc(o.s.text)}</p><p class="soft">${o.s.helps ? c.wxBad : c.wxFine}</p>` : `<p class="soft">${c.wxFail}</p>`}</div></div>`).join("") + (v === "fail" || v === "half" ? `<button type="button" class="link" data-do="retry">${c.retry}</button>` : ""); sum();
}
const missing = x => [["airline", f.air || clean(f.airname)], ["flight", clean(f.flight)], ["from", x.a], ["to", x.b], ["date", f.date], ["what", f.what], ["late", f.late || x.ex !== null], ["why", f.why || f.what === "bumped"], ["who", clean(f.who)], ["email", /^\S+@\S+\.\S+$/.test(f.email.trim())]].filter(m => !m[1]).map(m => m[0]);
const AT = { airline: "air" };
function sum() {
  if (f.what === "bumped" && !f.why) f.why = "unsaid"; mem.set("cash", f); const x = X(), m = missing(x), free = isSample() || paid(), ok = x.r?.amt && x.r.law !== "US", core = m.filter(q => !["airline", "flight", "date", "who", "email"].includes(q)).length === 0, nm = L === "zh" ? airline(f.air)?.zh || x.name : x.name;
  if (!f.ccy && x.r?.cur) f.ccy = x.r.cur;
  $("#sum").innerHTML = `<div class="due"><p>${c.sum}</p><p class="amt">${ok ? cash(x.r.amt * x.n, x.r.cur, L) : cash(0, x.r?.cur || "EUR", L)}</p>${ok ? `<p class="soft">${fill(c.each, { amt: cash(x.r.amt, x.r.cur, L), n: w.people(x.n) })}${x.spent ? `${L === "zh" ? "，" : ", "}${fill(c.costs, { x: x.cost })}` : ""}</p>` : ""}${core && !ok ? `<p class="warn">${c.no}</p>` : ""}
<button type="button" class="btn" data-do="get"${core && !ok ? " disabled" : ""}>${busy ? k.making : free ? c.getpaid : fill(c.get, { price: money(PAY.price) })}</button>${m.length ? `<p class="miss"><b>${c.missing}</b> ${m.map(q => c.fields[q]).join(L === "zh" ? "、" : ", ")}</p>` : !free ? `<p class="miss">${PAY.link ? fill(k.shows, { name: PAY.shows, st: PAY.statement }) : k.locked}</p>` : paid() && !isSample() ? `<p class="miss">${c.paid}</p>` : ""}</div>${free && !m.length && ok ? next(x, nm) : ""}
<div class="paper" lang="en"><h3>Compensation claim</h3>${ok ? claim(x, air).map(p => `<p>${esc(p)}</p>`).join("") : `<i></i><i></i><i style="width:64%"></i><i></i><i style="width:82%"></i>`}</div>`;
}
const days = x => [addDays(today(), x.L.wait), addDays(today(), x.L.wait + x.L.up)];
function next(x, nm) { const [a, b] = days(x), q = encodeURIComponent(`${x.name} ${x.law === "CA" ? "APPR" : "flight delay"} compensation claim form`), li = ([h, p], o, more) => `<li><h4>${fill(h, o)}</h4><p>${fill(p, o)}</p>${more}</li>`;
  return `<div class="next"><h3>${c.next}</h3><ol>${li(c.n1, { air: esc(nm) }, `<a class="link" target="_blank" rel="noopener" href="${L === "zh" ? "https://www.bing.com/search?q=" : "https://www.google.com/search?q="}${q}">${c.n1a}</a> <button type="button" class="link" data-do="copy">${c.n1b}</button>`)}${li(c.n2, { date: day(a, L) }, `<button type="button" class="link" data-do="reply">${c.n2a}</button>`)}${li(c.n3, { date: day(b, L), body: `<span lang="en">${esc(x.body)}</span>` }, `<button type="button" class="link" data-do="complaint">${c.n3a}</button>`)}</ol><button type="button" class="link" data-do="cal">${c.cal}</button></div>`; }
async function make(kind) {
  if (busy) return; const x = X(), m = missing(x);
  if (m.length) { const e = $("#" + (AT[m[0]] || m[0])); e.scrollIntoView({ block: "center" }); e.focus({ preventScroll: true }); return; } if (!x.r?.amt) return;
  if (!paid() && !isSample()) { if (!PAY.link) return toast(k.locked); mem.set("cash", f); mem.set("lang", L); mem.set("going", "cash"); location.href = PAY.link + "?client_reference_id=" + [mem.get("from") || "direct", "cash" + x.law, L].join("_").replace(/[^\w-]/g, ""); return; }
  busy = kind; sum(); try { const ft = async n => new Uint8Array(await (await fetch(`fonts/overpass-${n}.ttf`)).arrayBuffer()), r = await build(kind, f, P, air, file, { pdf: self.PDFLib, fontkit: self.fontkit }, { r: await ft(400), b: await ft(700) }, today()); await save(r.bytes, `${{ claim: "1 Claim to", reply: "2 Reply to", complaint: "3 Complaint about" }[kind]} ${x.name} ${x.flight} ${f.date.slice(0, 10)}.pdf`.normalize("NFD").replace(/[^\w .-]/g, "").replace(/ +/g, " ")); } catch (e) { console.error(e); toast(k.bad); } busy = ""; sum();
}
$("#f").addEventListener("input", e => {
  const t = e.target; if (t.dataset.c) { f.costs[t.closest(".cost").dataset.i][t.dataset.c] = t.dataset.c === "amount" ? t.value.replace(/[^\d.]/g, "") : t.value; return sum(); }
  if (t.id === "ccy") { f.ccy = t.value; return sum(); } if (!t.name || !(t.name in f)) return; f[t.name] = t.value;
  if (["what", "late", "why"].includes(t.name)) shape(); if (t.name === "what" && t.value !== "cancelled") f.notice = ""; sum(); if (["date", "what", "late", "why", "exact"].includes(t.name)) later();
});
$("#f").addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName === "INPUT") e.preventDefault(); });
$("#f").addEventListener("change", async e => { const t = e.target; if (t.type !== "file") return; const p = t.closest("[data-files]").dataset.files; for (const q of t.files) { try { const v = await readFile(q), id = uid(); await files.keep(id, v); list(p).push(id); } catch { toast(k.bad); } } sum(); thumbs(); });
document.addEventListener("click", async e => {
  const b = e.target.closest("[data-do]"); if (!b) return; const a = b.dataset.do;
  if (a === "get") make("claim"); if (a === "reply" || a === "complaint") make(a); if (a === "retry") { key = ""; weather(); } if (a === "copy") copy(claim(X(), air).join("\n\n"), w.copied.split(/[.，]/)[0]);
  if (a === "add") { f.costs.push({ what: f.costs.length ? "food" : "hotel", date: f.date.slice(0, 10), where: "", amount: "", files: [] }); costs(); thumbs(); sum(); $$("[data-c=where]").at(-1).focus(); }
  if (a === "rm") { const [r] = f.costs.splice(b.closest(".cost").dataset.i, 1); r.files.forEach(files.drop); costs(); thumbs(); sum(); }
  if (a === "unfile") { const l = list(b.closest("[data-files]").dataset.files); l.splice(l.indexOf(b.dataset.id), 1); files.drop(b.dataset.id); thumbs(); sum(); }
  if (a === "demo") { f = { ...blank(), ...structuredClone(SAMPLE) }; key = ""; form(); sum(); weather(); }
  if (a === "clear") { for (const l of [...f.costs.map(q => q.files), ...Object.values(f.docs)]) l.forEach(files.drop); f = blank(); mem.set("paidcash", null); mem.set("flight", null); key = ""; form(); sum(); weather(); scrollTo(0, 0); }
  if (a === "cal") { const { ics } = await import("./ics.mjs"), x = X(), [p, q] = days(x); ics([{ date: p, title: `Second letter to ${x.name}, flight ${x.flight}` }, { date: q, title: `Complain to the ${x.body} about flight ${x.flight}` }], "claim-dates"); }
});
if (Q.get("f")) mem.set("from", Q.get("f").replace(/\W/g, "").slice(0, 20));
if (/^cs_(live|test)_\w{10,}$/.test(Q.get("paid") || "")) { mem.set("paidcash", Q.get("paid")); mem.set("going", null); history.replaceState(null, "", location.pathname); }
P = await ports(); const from = mem.get("flight");
// Arriving from the check: bring its answers, keep the names already typed.
if (from?.from && !Q.has("paid") && !paid()) { const same = f.from === from.from && f.to === from.to; for (const q of ["from", "to", "air", "what", "notice", "late", "why"]) f[q] = from[q] || ""; if (from.date) f.date = from.date; if (!same) { f.exact = ""; f.flight = ""; if (!from.date) f.date = ""; if (isSample()) f = { ...f, who: "", others: "", ref: "", email: "", costs: [], airname: "" }; } mem.set("flight", null); }
form(); sum(); weather();
