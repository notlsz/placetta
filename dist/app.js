// The front page: the order is the box itself.
{
const { $, $$, t, start, ask, get, put, S, load, price, when, W } = KIT, f = $("#f"), pay = $("#pay"), err = m => { const e = $("#err"); e.hidden = !m; e.textContent = m || ""; }; let busy = false, k = 0;
// a draft that went to the checkout and came back, or a name somebody put in one of the free games
let was = {}; try { was = JSON.parse(get("draft", "sessionStorage") || "{}"); } catch (_) {} try { const [n, c] = location.hash.slice(1).split("/").map(decodeURIComponent); if (n || c) was = { name: n || "", face: /^[pdc](-\d{1,2}){9}$/.test(c || "") ? c : "", job: "" }; } catch (_) {}
const m = MAKER.make(f, { demo: true, name: was.name, code: was.face, job: was.job, page: document.body, tag: () => S.cents ? "$" + price() : "" }), eg = () => { const l = $("#l"), x = t("eg_" + m.kind); l.placeholder = x[k % x.length]; };
const draw = () => { m.draw(); $("#sub").textContent = S.by ? t("sub", { w: when(S.by) }) : t("sub0"); if (!busy) pay.textContent = t("btn", { p: price() }); $("#fine").textContent = t(S.cents === 1900 ? "fine" : "fine1"); eg();
  $("#shelf").innerHTML = [["dad", "baba"], ["grandma", "nainai"], ["biscuit", "doudou"]].map(([a, b], i) => `<a class="case" href="${KIT.L === "en" ? a : b}"><span class="lid"><img src="practice/${a}${KIT.L === "en" ? "" : "-zh"}.jpg" alt="" width="800" height="600" loading="lazy"></span><b>${KIT.esc(t("s_names")[i])}</b></a>`).join("");
  $("#good").innerHTML = t("g").map(([a, b]) => `<div><h3>${KIT.esc(a)}</h3><p>${KIT.esc(b)}</p></div>`).join(""); };
setInterval(() => { if (document.hidden || $("#l").value || document.activeElement === $("#l")) return; k++; eg(); }, 5200);
f.addEventListener("click", e => { if (e.target.closest(".kinds")) setTimeout(eg); });
f.addEventListener("submit", async e => { e.preventDefault(); if (busy) return; err(); m.stop(); const d = m.get(); if (!d.name) { err(t("need_n")); return $("#n").focus(); } if (d.job.length < 3) { err(t("need_l")); return $("#l").focus(); }
  busy = pay.disabled = true; pay.textContent = t("opening"); put("draft", JSON.stringify(d), "sessionStorage"); const r = await ask("", { make: true, ...d, lang: KIT.L, ...(S.cents ? { cents: S.cents } : {}) }).catch(() => ({})); if (r.url) return location.assign(r.url);
  busy = pay.disabled = false; if (r.why === "price") { await load(); draw(); return err(t("e_price", { p: price() })); } draw(); err(t(r.why === "closed" ? "e_closed" : r.why === "slow_down" ? "slow" : "err")); });
$("#n").addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); $("#n").blur(); if (innerWidth > 860) $("#l").focus(); } });
addEventListener("pageshow", e => { if (e.persisted) location.reload(); });   // back from Stripe: a live button again
start(draw); load().then(draw);
}
