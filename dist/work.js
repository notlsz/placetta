// One day's finished work, in a frame that can't reach this site, its storage or anyone's payment.
{
const { $, t, md, start, ask } = KIT; const [key, s] = (location.hash.slice(1) || document.documentElement.dataset.key || "").split("/"); let w = null; const p = (self.PRACTICE || []).find(x => x.id === key);
const draw = () => { const e = $("#cap"); e.textContent = p ? p.cap?.[KIT.L] ?? `${t("practice")}: ${p[KIT.L]?.[0] ?? p.en[0]}` : !w ? "" : w.html ? t(w.n && s ? "w_gift" : w.n ? "w_for" : "w_alone", { n: w.n, d: md(w.day) }) : t("w_none"); if (w?.u && /^https?:/.test(w.u)) { const a = document.createElement("a"); a.href = w.u; a.rel = "nofollow ugc noopener"; a.target = "_blank"; a.textContent = new URL(w.u).hostname.replace(/^www\./, ""); e.append(" ", a); } };
if (p?.go) for (const e of KIT.$$(".cap .btn span")) e.dataset.t = "s_go";
start(draw); if (p?.go) $(".cap .btn").href = KIT.L === "en" ? p.go : "liwu";
if (p) $("#frame").src = p.src[KIT.L] || p.src; else if (/^\d{4}-\d\d-\d\d$/.test(key)) ask(s ? "" : "?work=" + key, s ? { work: key, s } : undefined).catch(() => ({})).then(r => { w = r; if (r.html) { $("#frame").srcdoc = r.html; if (s) { for (const e of KIT.$$(".cap .btn span")) e.dataset.t = "s_go"; for (const e of KIT.$$(".cap .btn span")) e.textContent = t("s_go"); $(".cap .btn").href = KIT.L === "en" ? "gift" : "liwu"; } } draw(); }); else { w = {}; draw(); }
// after a round of the game, the one moment somebody wants one of their own
const f = $("#frame"), offer = $("#offer"); let box = null, wait = 0; const say = m => f.contentWindow?.postMessage({ hotpot: m }, "*");
/** After the sample about a dad: straight to the page where you say who yours is about. */
const invite = () => { offer.innerHTML = `<h2></h2><p class="why"></p><form><button class="btn"></button></form><p class="fine"></p>`; $("form", offer).addEventListener("submit", e => { e.preventDefault(); location.assign(KIT.L === "en" ? "gift" : "liwu"); }); const say = () => { const S = OFFER.S, d = S.day; $("h2", offer).textContent = t("s_h"); $(".why", offer).textContent = t("s_p", { w: S.by ? OFFER.when(S.by) : t("o_soon") }); $(".btn", offer).textContent = t("s_b", { p: d ? KIT.num(d) : 1 }); }; return { say }; };
// the sample ends on his excuses, so there the box waits until they can be read
addEventListener("message", e => { const m = e.source === f.contentWindow && e.data?.hotpot; if (!m) return;
  if (m.started) { clearTimeout(wait); offer.hidden = true; }
  if (m.score !== undefined) { clearTimeout(wait); wait = setTimeout(() => { if (!box) { box = p?.go ? invite() : OFFER.mount(offer, {}); const row = document.createElement("div"); row.className = "links"; for (const [k, go] of [["o_again", 1], ["o_close", 0]]) { const b = document.createElement("button"); b.type = "button"; b.className = "link"; b.textContent = t(k); b.onclick = () => { offer.hidden = true; if (go) say({ go: true }); f.focus(); }; row.append(b); } if (!p?.go) { const a = document.createElement("a"); a.className = "link"; a.href = KIT.L === "en" ? "dishes" : "xiwan"; a.textContent = t("o_dish"); row.append(a); } $("form", offer).after(row); } box.say(); offer.hidden = false; }, p?.go ? 5200 : 2800); } });
if (p?.id === "hotpot" || p?.go) OFFER.load();
}
