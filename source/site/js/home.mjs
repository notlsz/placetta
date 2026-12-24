import { CARDS, BANKS, SRC, WAITS, WHYS, card, desk, verdict, most, deadlines } from "./cards.mjs";
import { W, fill, money, day } from "./words.mjs";
import { PAY, HOME } from "./config.mjs";
const L = document.documentElement.lang.startsWith("zh") ? "zh" : "en", w = W[L], $ = s => document.querySelector(s), body = document.body;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const ICON = { weather: "snow", broken: "wrench", strike: "sign", tower: "tower", crew: "laptop", unsaid: "ask" };
const Q = new URLSearchParams(location.search), root = body.dataset.root || "";
const store = { get: k => { try { return JSON.parse(localStorage.getItem("wpt." + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem("wpt." + k, JSON.stringify(v)); } catch {} } };
if (Q.get("f")) store.set("from", Q.get("f").replace(/\W/g, "").slice(0, 20));
const S = { bank: "", card: "", wait: "", why: "", n: 1 };
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, "0")).join("-"); };
const label = k => k.name + (L === "zh" && k.nick ? ` (${k.nick})` : "");

function tool() {
  const pick = [S.card && ["card", label(card(S.card))], S.wait && ["wait", w.wait[S.wait]]].filter(Boolean);
  let q, o;
  if (!S.bank) { q = w.q1; o = BANKS.map(b => ["bank", b, w.banks?.[b] || b]); }
  else if (!S.card) { q = w.q1b; o = CARDS.filter(k => k.bank === S.bank).map(k => ["card", k.id, label(k).replace(/^(Chase|Amex|Citi|BofA|Capital One) (?=\S)/, (m, a) => a === "Capital One" || L === "zh" ? m : "")]); }
  else if (!S.wait) { q = w.q2; o = WAITS.map(x => ["wait", x, w.wait[x]]); }
  else { q = w.q3; o = WHYS.map(x => ["why", x, w.why[x], ICON[x]]); }
  $("#tool").innerHTML = (S.bank && !S.card ? `<div class="picked"><button data-k="bank"><span>${esc(w.banks?.[S.bank] || S.bank)}</span><span>${w.back}</span></button></div>` : "") + (pick.length ? `<div class="picked">${pick.map(([k, t]) => `<button data-k="${k}"><span>${esc(t)}</span><span>${w.back}</span></button>`).join("")}</div>` : "") +
    `<p class="q" id="q">${q}</p><div class="opts" role="group" aria-labelledby="q">${o.map(([k, v, t, i]) => `<button data-k="${k}" data-v="${esc(v)}">${i ? `<img src="${root}img/${i}.webp" alt="" width="30" height="30">` : ""}<span>${esc(t)}</span></button>`).join("")}${S.bank && !S.card ? `<button class="wide" data-k="none">${w.notlisted}</button>` : ""}</div><p class="note" id="nl" hidden>${w.notlistedMsg}</p>`;
}
function answer() {
  const k = card(S.card), v = verdict(S), d = desk(k), t = v === "word" && S.why === "strike" ? w.say.wordStrike : w.say[v];
  body.dataset.v = v;
  const o = { card: label(k), h: k.h, night: k.night ? w.say.soonNight : "", why: w.whyIn[S.why] || "" }, can = ["pays", "known", "word", "soon"].includes(v), due = d && deadlines(k, today());
  $("#say").textContent = t[0]; $("#why").textContent = fill(t[1], o) + (S.why === "broken" && v === "pays" ? " " + w.broken : "");
  $("#money").hidden = !can;
  if (can) { $("#amt").textContent = fill(w.upto[k.per], { amt: money(most(k, S.n)), n: w.people(S.n) }); $("#n").textContent = S.n; }
  $("#fine").textContent = [can && w.who[d.who] || "", can && k.fare === "round" ? w.roundtrip : can && k.fare === "part" ? w.part : "", k.h ? (k.seen === "guide" ? w.srcGuide : w.srcReport) : "", can ? w.final : ""].filter(Boolean).join(L === "zh" ? "" : " ");
  $("#src").href = SRC[k.src].u; $("#src").textContent = SRC[k.src].t;
  $("#d3").textContent = d ? fill(w.d3[0], { date: day(due.tell, L) }) : w.d3g[0]; $("#d3p").textContent = d ? fill(w.d3[1], { n: d.tell }) : w.d3g[1];
  $("#ask").hidden = true; $("#answer").hidden = false; $("#tool").hidden = true; $("#do").hidden = false;
  for (const a of document.querySelectorAll("a.go")) a.href = a.dataset.href + "#" + S.card;
  for (const x of document.querySelectorAll(".later")) x.hidden = !can; store.set("stuck", can ? { card: S.card, why: S.why, on: today() } : null);
  $("#say").focus({ preventScroll: true }); $("#sign").scrollIntoView({ block: "start" });
}
const reset = k => { const o = ["bank", "card", "wait", "why"]; for (const x of o.slice(o.indexOf(k))) S[x] = ""; delete body.dataset.v; $("#ask").hidden = false; $("#answer").hidden = true; $("#tool").hidden = false; $("#do").hidden = !$("#do").dataset.keep; tool(); };
$("#tool").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const { k, v } = b.dataset;
  if (k === "none") { $("#nl").hidden = false; return; }
  if (v === undefined) { reset(k === "card" ? "bank" : k); return; }
  S[k] = v; if (k === "card") S.bank = card(v).bank;
  if (k === "card" && !card(v).h) { S.wait = "night"; S.why = "weather"; }
  if (S.why) answer(); else { tool(); $("#tool .opts button").focus({ preventScroll: true }); if (innerWidth < 880) $("#tool").scrollIntoView({ block: "nearest" }); }
});
$("#again").addEventListener("click", () => { reset("bank"); $("#sign").scrollIntoView({ block: "start" }); });
$("#less").addEventListener("click", () => { S.n = Math.max(1, S.n - 1); answer(); }); $("#more").addEventListener("click", () => { S.n = Math.min(9, S.n + 1); answer(); });

const home = () => (HOME || location.href.split(/[?#]/)[0].replace(/[^/]*$/, "").replace(/cards\/$/, "")) + (L === "zh" ? "abroad-zh.html" : "abroad.html");
const link = f => home() + "?f=" + f + "#stuck";
const toast = t => { const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.textContent = t; body.append(e); setTimeout(() => e.remove(), 2600); };
for (const b of document.querySelectorAll("[data-open]")) b.addEventListener("click", async () => {
  $("#" + b.dataset.open).showModal(); if (b.dataset.open === "line") await code();
});
const code = async () => { if (!$("#qr").firstChild) { const { default: qr } = await import("./qr.mjs"); $("#qr").innerHTML = qr(link("line")); } };
setTimeout(code, 1500);  // ready before anyone holds the phone up, even on airport wifi
for (const d of document.querySelectorAll("dialog")) d.addEventListener("click", e => { if (e.target.closest("[data-close]")) d.close(); });
$("#send").addEventListener("click", async () => {
  const text = w.shareText, url = link("group");
  if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(text + " " + url); toast(w.copied); } catch { prompt("", text + " " + url); }
});
$("#cal").addEventListener("click", async () => { const { ics } = await import("./ics.mjs"); const k = card(S.card) || card("chase-sapphire-preferred"), d = deadlines(k, today()); const link = document.querySelector("a.go").href, soon = new Date(Date.parse(today()) + 3 * 864e5).toISOString().slice(0, 10); ics([{ date: soon, title: L === "zh" ? "把航班理赔申请写完" : "Finish your flight claim", note: (L === "zh" ? "用开始申请时的那部手机打开：" : "Open it on the phone you started on: ") + link, same: true }, { date: d.tell, title: L === "zh" ? "最后一天：通知银行航班延误" : "Last day to tell the bank about your flight delay", note: link }], "claim-dates"); });
document.addEventListener("cards", () => { if (S.why) answer(); });
const pre = card(body.dataset.card || location.hash.slice(1)); if (pre && $("#tool")) { S.bank = pre.bank; S.card = pre.id; if (!pre.h) { S.wait = "night"; S.why = "weather"; answer(); } }
if (!S.why) tool();
