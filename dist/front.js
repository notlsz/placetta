// The front page: write what you never opened on the paper in the window, and it goes in line to be built tonight.
import { C, T, $, $$, say, ping, store, opens, xmas, signFor, morning, board } from "./sign.js";
const nm = $("#call"), idea = $("#idea"), ghost = $("#ghost"), letters = $("#letters"), calm = matchMedia("(prefers-reduced-motion:reduce)").matches, tidy = (s, n) => s.replace(/\s+/g, " ").trim().slice(0, n);
let d = { name: "", idea: "", color: C.colors[0], ...store.get("no:draft") }, due = morning(), waiting = 0, full = false, was = ""; if (!C.colors.includes(d.color)) d.color = C.colors[0];

function sign() { const n = tidy(d.name, 24); signFor(letters, n, due); }
function words() {
  $$("[data-opens]").forEach((x) => (x.textContent = opens(due))); $("#build").disabled = full;
  $("#spot").textContent = full ? T("We’re booked three weeks out. Come back in a few days.", "已经排到三周以后了，过几天再来吧。") : (xmas(due) ? T("That’s Christmas morning. ", "正好是圣诞节早上。") : "") + (waiting ? T(`${waiting === 1 ? "One idea is" : waiting + " ideas are"} ahead of yours, and we build one a night. `, `前面还有 ${waiting} 个点子，一夜做一家。`) : T("Tonight’s spot is still free. ", "今晚的名额还空着。")) + C.t.free;
}
function paint(c) { $("#store").style.setProperty("--c", c); $$("#sw button").forEach((b) => b.setAttribute("aria-checked", b.dataset.c === c)); }
function fit() { let s = innerWidth < 821 ? 27 : 33; do idea.style.fontSize = `${s--}px`; while (s > 17 && idea.scrollHeight > idea.clientHeight + 2); }
function keep() { store.set("no:draft", d.name || d.idea ? d : null); }

/* until you write something, the paper writes itself */
let dream = 0, timer; const stop = () => { clearTimeout(timer); ghost.textContent = ""; nm.placeholder = C.t.yourshop; paint(d.color); };
function play() {
  clearTimeout(timer); if (d.idea || d.name || document.activeElement === idea || document.activeElement === nm) return stop();
  const [n, t] = C.t.dreams[dream % C.t.dreams.length]; paint(C.colors[dream % C.colors.length]); nm.placeholder = n; let i = calm ? t.length : 0; const step = () => { ghost.textContent = t.slice(0, i); if (i++ < t.length) timer = setTimeout(step, /[，。,.]/.test(t[i - 2] ?? "") ? 260 : T(34, 90)); else if (!calm) timer = setTimeout(() => { dream++; play(); }, 3400); }; step();
}
idea.onfocus = nm.onfocus = () => { stop(); if (!d.idea) ghost.textContent = $("#hint").textContent; }; idea.onblur = nm.onblur = () => setTimeout(() => { if (!d.idea) { ghost.textContent = ""; play(); } }, 120);
idea.oninput = () => { if (/\n/.test(idea.value)) idea.value = idea.value.replace(/\n+/g, " "); d.idea = idea.value; ghost.hidden = !!d.idea; if (!d.idea) ghost.textContent = $("#hint").textContent; fit(); keep(); ping("type"); };
nm.oninput = () => { d.name = nm.value; sign(); keep(); ping("type"); }; nm.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); d.idea ? nm.blur() : idea.focus(); } }; idea.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); idea.blur(); } };
$("#sw").onclick = (e) => { const c = e.target.dataset.c; if (c) { d.color = c; paint(c); keep(); } };

$("#ask").onsubmit = async (e) => {
  e.preventDefault(); const b = $("#build"), o = { name: tidy(d.name, 24), idea: tidy(d.idea, 400), color: d.color, lang: C.lang, site: e.target.site.value };
  const more = () => { say(o.idea ? T("Say a little more, so we build the right thing.", "再多写几个字，免得我们做错了。") : T("Write what it is on the paper first.", "先在纸上写下你想开什么店。")); $("#sheet").classList.remove("nudge"); void $("#sheet").offsetWidth; $("#sheet").classList.add("nudge"); idea.focus({ preventScroll: innerWidth > 820 }); };
  if ([...o.idea].length < (/[\u3400-\u9fff]/.test(o.idea) ? 5 : 12)) return more();
  if (C.preview) { store.set("no:pretend", { ...o, due }); return void (location.href = "yours/index.html"); }
  was = b.textContent; b.disabled = true; b.textContent = T("Putting the paper up", "正在贴上去");
  try {
    const r = await fetch(`${C.api}?ask`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(o) }), j = await r.json();
    if (r.ok) { store.set("no:shops", [{ k: j.k, name: o.name }, ...(store.get("no:shops") ?? [])].slice(0, 5)); store.set("no:draft", null); return void (location.href = `${C.home}yours/#${j.k}`); }
    if (j.error === "more") more(); else if (j.error === "plain") say(T("Just words, please. No links or code.", "只写文字就好，不要放链接或代码。")); else if (j.error === "twice") say(T("That’s your second idea today. Come back tomorrow with the next one.", "你今天已经写了两个点子，明天再来写下一个吧。")); else if (j.error === "full") { full = true; words(); } else throw 0;
  } catch { say(T("That didn’t go through. Your words are still here, so try once more.", "没有提交成功。你写的都还在，请再试一次。")); }
  b.disabled = full; b.textContent = was;
};
addEventListener("no:now", (e) => { const a = e.detail; if (!a) return; const m = a.due !== due; due = a.due; waiting = a.waiting; full = a.full; if (m && !d.name) sign(); words(); });
addEventListener("click", (e) => { if (!e.target.closest("[data-start]")) return; scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); setTimeout(() => idea.focus({ preventScroll: true }), calm ? 0 : 650); });
let w = innerWidth; addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; sign(); fit(); } }); document.fonts.ready.then(() => { sign(); fit(); }); document.fonts.addEventListener("loadingdone", () => sign()); addEventListener("pageshow", (e) => { if (e.persisted) { $("#build").disabled = full; if (was) $("#build").textContent = was; } });
nm.value = d.name; idea.value = d.idea; ghost.hidden = !!d.idea; paint(d.color); sign(); words(); fit(); play();
const my = store.get("no:shops")?.[0]; if (my) { $("#my").hidden = false; $("#my").href = `${C.home}yours/#${my.k}`; }
// a slim bar carries the button whenever neither of the page's own is on the screen
const seen = new Set(), eye = new IntersectionObserver((es) => { es.forEach((x) => (x.isIntersecting ? seen.add(x.target) : seen.delete(x.target))); $("#stick").hidden = seen.size > 0; }, { threshold: 0.1 }); [$("#ask"), $("#own"), $("#last"), $("#dinner")].forEach((x) => x && eye.observe(x));
