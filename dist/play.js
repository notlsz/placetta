// A game in a frame that can't reach this site, its storage or anyone's payment: one somebody was sent, or one of the three free ones.
{
const { $, t, start, ask, S, load, price, when } = KIT, lock = document.documentElement.dataset.key, p = (self.PRACTICE || []).find(x => x.id === lock), key = p ? "" : location.hash.slice(1), f = $("#frame"), sheet = $("#sheet"), enc = encodeURIComponent; let w = null;
const read = x => { try { return decodeURIComponent(x || ""); } catch (_) { return ""; } }, who = { n: "", c: "" }, coat = c => /^(brown|black|white|grey)$/.test(c) ? c : ""; if (p) { const [n, c] = location.hash.slice(1).split("/").map(read); who.n = [...n].slice(0, 18).join(""); who.c = coat(c); }
/** Back to the shop, with the name and the face already there. */
const home = () => KIT.L === "en" ? "./" : "zh", shop = () => home() + (p && who.n ? `#${enc(who.n)}/${p.id === "dad" ? "p-1-12-2-0-1-1-3-0-0" : p.id === "grandma" ? "p-0-7-6-5-0-0-3-2-1" : `d-${["", "brown", "black", "white", "grey"].indexOf(who.c)}-0-0-0-1-0-0-0-2`}` : "");
const draw = () => { $("#go").textContent = t("go"); $("#go").href = shop(); $("#cap").textContent = p ? p.cap[KIT.L] : !w ? "" : w.html ? t("c_for", { n: w.name }) : t("c_none"); if (p) document.body.style.setProperty("--page", "#7cc8ff"); if (w?.face) document.body.style.setProperty("--page", BOX.page(w.face)); };
start(draw);
if (p) f.src = `${p.src}#${[KIT.L === "en" ? "en" : "zh", enc(who.n), enc(who.c)].join("/")}`;
else if (/^\d{1,4}-[0-9a-f]{20}$/.test(key)) ask("", { play: key }).catch(() => ({})).then(r => { w = r; if (r.html) { KIT.use(r.lang); document.title = r.title; f.srcdoc = r.html; } draw(); }); else { w = {}; draw(); }
const say = m => f.contentWindow?.postMessage({ game: m }, "*"), link = (k, go) => { const b = document.createElement("button"); b.type = "button"; b.className = "link"; b.textContent = k; b.onclick = go; return b; }, close = go => () => { sheet.hidden = true; if (go) say(go); f.focus(); }, soon = () => S.by ? when(S.by) : t("soon"), own = `<form><button class="btn own-one"></button></form>`;
/* ---- a free one: send it on with a name in it, or get a whole one made ---- */
let pic = null, asked = 0, later = 0, wait = 0, box = null; const inside = /MicroMessenger/i.test(navigator.userAgent);   // WeChat has no share sheet, but a picture there can be pressed and held
const picture = async () => { const me = ++asked, r = await PASS.make(p, { ...who }).catch(() => null); if (me !== asked || !r) return; if (pic) URL.revokeObjectURL(pic.src); pic = r; const i = $("#pass-pic"); if (i) { i.src = r.src; i.alt = r.alt; } };
const pass = () => { const d = PASS.words(p); sheet.innerHTML = `<div class="send"><img id="pass-pic" alt="" width="1080" height="1440"><div><h2></h2><button type="button" class="btn" id="pass-go"></button><p class="hold"></p></div></div><p class="why"></p>${own}<div class="links"></div>`; const go = $("#pass-go"), name = () => t(navigator.share ? "v_send" : "copy"); sheet.classList.toggle("inside", inside); $(".hold", sheet).textContent = t("v_hold"); if (pic) { $("#pass-pic").src = pic.src; $("#pass-pic").alt = pic.alt; }
  go.addEventListener("click", async () => { const url = PASS.link(p, who), text = PASS.title(p, who); let files = pic ? [pic.file] : null; try { if (files && !navigator.canShare?.({ files })) files = null; } catch (_) { files = null; } if (navigator.share) return navigator.share(files ? { files, text: `${text} ${url}` } : { title: text, text, url }).catch(() => {}); try { await navigator.clipboard.writeText(`${text} ${url}`); } catch (_) { return void prompt(t("copy"), url); } go.textContent = t("copied"); setTimeout(() => { go.textContent = name(); }, 1800); });
  const named = link(d.put, close({ naming: true })), no = link(t("close"), close()); $(".links", sheet).append(named, link(t("again"), close({ go: true })), no);
  return () => { $("h2", sheet).textContent = who.n ? d.hn.replace("{n}", () => who.n) : d.h; go.textContent = name(); $(".why", sheet).textContent = t("v_or", { w: soon() }); $(".own-one", sheet).textContent = t("one_b", { p: price() }); named.hidden = !!who.n; no.hidden = !who.n; }; };
/* ---- one somebody was sent: they know what it feels like now ---- */
const back = () => { sheet.innerHTML = `<h2></h2><p class="why"></p>${own}<div class="links"></div>`; $(".links", sheet).append(link(t("again"), close({ go: true })), link(t("close"), close())); return () => { $("h2", sheet).textContent = t("r_h"); $(".why", sheet).textContent = t("r_p", { w: soon() }); $(".own-one", sheet).textContent = t("one_b", { p: price() }); }; };
sheet.addEventListener("submit", e => { e.preventDefault(); location.assign(shop()); });
let seen = false; addEventListener("message", e => { const m = e.source === f.contentWindow && e.data?.game; if (!m) return;
  if (m.who !== undefined && p) { who.n = String(m.who).slice(0, 40); who.c = coat(m.coat); history.replaceState(null, "", location.pathname + location.search + PASS.tail(p, who)); $("#go").href = shop(); clearTimeout(later); later = setTimeout(picture, 500); }
  if (m.started) { clearTimeout(wait); sheet.hidden = true; if (p && !pic) picture(); }
  // the games end on a joke, so the box waits until it can be read; on somebody's own game it comes up once
  if (m.score !== undefined && (p || !seen)) { seen = true; clearTimeout(wait); wait = setTimeout(() => { box ||= p ? pass() : back(); box(); sheet.hidden = false; }, p ? 4600 : 6500); } });
load();
}
