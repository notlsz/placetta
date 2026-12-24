// The front page: a puzzle that fills itself in, and the maker.
import { puzzle, clean, pack } from "./weave.js"; import { board } from "./draw.js"; import { PAY_LINK, PRICE } from "./config.js"; import { KINDS } from "./kinds.js";
const $ = (s) => document.querySelector(s), DEMO = !!window.DEMO, paid = new URLSearchParams(location.search).get("paid"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const START = document.body.dataset.kind ?? "one", SAMPLE = KINDS[START].sample ?? KINDS.one.sample;
const s = puzzle(SAMPLE, { ms: 120, seed: 7 }), hb = $("#sample"); board(hb, s); pack(s).then((d) => ($("#try").href = "play.html#d=" + d));
if (!calm) { const L = [...hb.querySelectorAll("b")]; L.forEach((b) => b.classList.add("off")); const by = new Map([...hb.children].map((c) => [c.dataset.k, c.querySelector("b")])); let t = 500; for (const w of s.words) { for (let k = 0; k < w.a.length; k++) { const b = by.get(`${w.x + (w.down ? 0 : k)},${w.y + (w.down ? k : 0)}`); setTimeout(() => b.classList.remove("off"), (t += 55)); } t += 170; } }

const KEY = "across:draft"; let kind = START, p = null, timer;
const rows = $("#rows"), row = (c = "", a = "", own = false) => { const d = document.createElement("div"); d.className = "r"; d.innerHTML = `<input type="text" maxlength="90" aria-label="Clue"><input type="text" maxlength="24" placeholder="Answer" aria-label="Answer" autocapitalize="characters" autocomplete="off" spellcheck="false">`; const [i, j] = d.children; i.value = c; j.value = a; if (own) i.placeholder = "Your own clue"; rows.append(d); return d; };
const read = () => ({ title: $("#title").value, from: $("#from").value, note: $("#msg").value, rows: [...rows.children].map((d) => ({ c: d.children[0].value, a: d.children[1].value })) });
function save() { try { localStorage.setItem(KEY, JSON.stringify({ kind, ...read() })); } catch {} }
function go() {
  const f = read(), n = f.rows.filter((r) => clean(r.a).length > 1).length; [...rows.children].forEach((d) => d.classList.remove("no")); save();
  if (n < 2) { p = null; $("#see").innerHTML = ""; $("#see").hidden = true; $("#empty").hidden = false; $("#count").textContent = "Five answers make a puzzle. Ten make a great one."; $("#buy").disabled = true; return; }
  p = puzzle(f, { ms: 220, seed: 11 }); $("#empty").hidden = true; $("#see").hidden = false; board($("#see"), p); p.left.forEach((i) => rows.children[i].classList.add("no")); const m = p.words.length;
  $("#count").textContent = p.left.length ? `${m} of ${n} fit. Change a marked answer, or add one more to help it cross.` : m < 5 ? `${m} answers in. ${5 - m} more to go.` : `${m} answers, all crossing. Prints, answers and a link to solve it on a phone.`; $("#buy").disabled = m < 5;
}
const soon = () => { clearTimeout(timer); timer = setTimeout(go, 260); };
function fill(k, keep) { kind = k; document.querySelectorAll("[data-k2]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k2 === k)); const old = keep ?? read().rows; rows.innerHTML = ""; KINDS[k].ask.slice(0, 10).forEach((c, i) => row(keep ? old[i]?.c ?? c : c, old[i]?.a ?? "")); if (keep) old.slice(10).forEach((r) => row(r.c, r.a, true)); $("#title").placeholder = KINDS[k].title; go(); }
document.querySelectorAll("[data-k2]").forEach((b) => (b.onclick = () => fill(b.dataset.k2))); $("#form").addEventListener("input", soon); $("#add").onclick = () => { if (rows.children.length < 24) row("", "", true).children[0].focus(); if (rows.children.length >= 24) $("#add").hidden = true; };
rows.addEventListener("keydown", (e) => { if (e.key !== "Enter") return; const all = [...rows.querySelectorAll("input:last-child")], i = all.indexOf(e.target); (all[i + 1] ?? $("#title")).focus(); });
$("#buy").textContent = paid ? "Finish my puzzle" : `Get it for ${PRICE}`; if (paid) $("#paid").hidden = false;
$("#buy").onclick = () => { if (!p) return; try { localStorage.setItem("across:mine", JSON.stringify(p)); } catch {} if (paid) return void (location.href = "yours.html?s=" + encodeURIComponent(paid)); if (DEMO) return void (location.href = "yours.html?s=demo"); if (!PAY_LINK) { $("#count").textContent = "This shop isn’t taking orders yet."; return; } location.href = PAY_LINK; };
let old; try { old = JSON.parse(localStorage.getItem(KEY)); } catch {} if (START !== "one" && old && old.kind !== START) old = null; /* a page for one occasion starts with its own questions */ if (old?.rows?.some((r) => r.a)) { $("#title").value = old.title ?? ""; $("#from").value = old.from ?? ""; $("#msg").value = old.note ?? ""; fill(KINDS[old.kind] ? old.kind : START, old.rows); } else fill(START);
if (DEMO && !old?.rows?.some((r) => r.a)) { fill(START, SAMPLE.rows.slice(0, 7)); $("#title").value = SAMPLE.title; $("#from").value = SAMPLE.from; go(); }
