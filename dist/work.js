// One day's finished work, in a frame that can't reach this site, its storage or anyone's payment.
{
const { $, t, md, start, ask } = KIT; const [key, s] = (location.hash.slice(1) || document.documentElement.dataset.key || "").split("/"); let w = null; const p = (self.PRACTICE || []).find(x => x.id === key);
const draw = () => { const e = $("#cap"); e.textContent = p ? p.cap?.[KIT.L] ?? `${t("practice")}: ${p[KIT.L]?.[0] ?? p.en[0]}` : !w ? "" : w.html ? t(w.n && s ? "w_gift" : w.n ? "w_for" : "w_alone", { n: w.n, d: md(w.day) }) : t("w_none"); if (w?.u && /^https?:/.test(w.u)) { const a = document.createElement("a"); a.href = w.u; a.rel = "nofollow ugc noopener"; a.target = "_blank"; a.textContent = new URL(w.u).hostname.replace(/^www\./, ""); e.append(" ", a); } };
start(draw);
if (p) $("#frame").src = p.src[KIT.L] || p.src; else if (/^\d{4}-\d\d-\d\d$/.test(key)) ask(s ? "" : "?work=" + key, s ? { work: key, s } : undefined).catch(() => ({})).then(r => { w = r; if (r.html) $("#frame").srcdoc = r.html; draw(); }); else { w = {}; draw(); }
// after a round of the game, the one moment somebody wants one of their own
const f = $("#frame"), offer = $("#offer"); let box = null, wait = 0; const say = m => f.contentWindow?.postMessage({ hotpot: m }, "*");
addEventListener("message", e => { const m = e.source === f.contentWindow && e.data?.hotpot; if (!m) return;
  if (m.started) { clearTimeout(wait); offer.hidden = true; }
  if (m.score !== undefined) { clearTimeout(wait); wait = setTimeout(() => { if (!box) { box = OFFER.mount(offer, {}); const row = document.createElement("div"); row.className = "links"; for (const [k, go] of [["o_again", 1], ["o_close", 0]]) { const b = document.createElement("button"); b.type = "button"; b.className = "link"; b.textContent = t(k); b.onclick = () => { offer.hidden = true; if (go) say({ go: true }); f.focus(); }; row.append(b); } const a = document.createElement("a"); a.className = "link"; a.href = KIT.L === "en" ? "dishes" : "xiwan"; a.textContent = t("o_dish"); row.append(a); $("form", offer).after(row); } box.say(); offer.hidden = false; }, 2800); } });
if (p?.id === "hotpot") OFFER.load();
}
