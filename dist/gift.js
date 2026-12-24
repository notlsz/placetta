// A present: a small game about one person, made by the AI on its next free day.
{
const { $, num, t, ask, start, add, md, W } = KIT; const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, who = $("#g-who"), what = $("#g-what"), pay = $("#g-pay"), err = m => { const e = $("#g-err"); e.hidden = !m; e.textContent = m || ""; }; let k = 0, busy = false;
const eg = () => W[KIT.L].p_eg[k % W[KIT.L].p_eg.length], name = () => who.value.replace(/\s+/g, " ").trim();
/** The name on the tag, as big as it fits. */
const tag = () => { const n = name() || eg()[0], e = $("#tag-name"); let z = 46; e.textContent = n; do e.setAttribute("font-size", z); while (e.getComputedTextLength() > 196 && (z -= 2) > 13); e.setAttribute("y", 268 + z * .36); };
const draw = () => { const S = OFFER.S, p = S.day ? num(S.day) : 1, day = S.from && new Date().toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" }); $("#g-h").textContent = t(day > "2026-12-25" ? "p_h2" : "p_h"); $("#g-sub").textContent = t("p_sub", { w: S.by ? OFFER.when(S.by) : t("o_soon") }); $("#tag-for").textContent = t("g_for"); if (!busy) pay.textContent = t("o_b", { p }); const q = S.day ? OFFER.free(add(S.day, 1)) : null; $("#g-fine").textContent = t(q ? "o_fine" : "o_fine1", { p, q: q ? num(q) : "", d: S.day ? md(S.day) : "" }); who.placeholder = eg()[0]; what.placeholder = eg()[1]; $("#g-proof").href = KIT.L === "en" ? "hotpot" : "hotpot-zh"; $("#g-proof img").src = `practice/hotpot${KIT.L === "en" ? "" : "-zh"}.jpg`; tag(); };
const swing = () => { if (calm) return; const g = $("#tag"); g.classList.remove("sway"); void g.getBoundingClientRect(); g.classList.add("sway"); };
who.addEventListener("input", () => { tag(); swing(); }); who.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); what.focus(); } });
setInterval(() => { if (document.hidden || name() || what.value || document.activeElement === who) return; k++; draw(); swing(); }, 3400);
$("#g-form").addEventListener("submit", async e => { e.preventDefault(); err(); const n = name(), about = what.value.trim(), S = OFFER.S; if (!n) { err(t("p_need")); return who.focus(); } if (!about) { err(t("p_need2")); return what.focus(); } if (!self.TILL || !S.day) return err(t("f_err"));
  busy = pay.disabled = true; pay.textContent = t("f_wait"); const day = S.day, r = await ask("", { hire: day, name: n, job: t("p_job", { n, a: about }), private: true, lang: KIT.L, from: KIT.L === "en" ? "gift" : "liwu" }).catch(() => ({})); if (r.url) { try { sessionStorage.setItem("gift", day); localStorage.setItem("gift", day); } catch (_) {} return location.assign(r.url); }
  busy = pay.disabled = false; if (r.why === "taken" || r.why === "not_open") { await OFFER.load(); draw(); err(OFFER.S.day ? t("o_gone", { p: num(OFFER.S.day) }) : t("f_err")); } else { draw(); err(t("f_err")); } });
start(draw); document.fonts?.ready.then(tag); OFFER.load().then(draw);
}
