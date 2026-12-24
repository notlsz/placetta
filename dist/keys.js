// The page a buyer from the window lands on: the box, the helper that opens it, and the bill of sale. Or, for someone waiting, where they stand.
import { C, T, L, $, $$, money } from "./sign.js"; import { owner } from "./owner.js";
const id = new URLSearchParams(location.search).get("s"), day = (t) => new Intl.DateTimeFormat(L, { dateStyle: "long" }).format(t), clock = (t) => new Intl.DateTimeFormat(L, { hour: "numeric", minute: "2-digit" }).format(t), when = (t) => (new Date(t).toDateString() === new Date().toDateString() ? T(`today at ${clock(t)}`, `今天 ${clock(t)}`) : new Date(t).toDateString() === new Date(Date.now() + 864e5).toDateString() ? T(`tomorrow at ${clock(t)}`, `明天 ${clock(t)}`) : T(`${day(t)} at ${clock(t)}`, `${day(t)} ${clock(t)}`));
const show = (k) => $$("[data-is]").forEach((x) => (x.hidden = !x.dataset.is.split(" ").includes(k)));
let mine, tries = 0, again; const later = (ms) => { clearTimeout(again); again = setTimeout(open, ms); };
async function open() {
  if (C.preview) { let c = 37700, how = "take"; try { c = +sessionStorage.getItem("no:c") || c; how = sessionStorage.getItem("no:how") || how; } catch {} const l = C.lots[0], t = Date.now(); mine = how === "wait" ? { state: "held", name: l.name, cents: c, now: t, due: t + (37700 - c) * 600, first: true } : { state: "owner", lot: l.id, name: l.name, cents: c, at: t, box: null }; return draw(); }
  if (!id) return show("none");
  try { const r = await fetch(`${C.api}?keys=${encodeURIComponent(id)}`, { cache: "no-store" }); if (r.status === 404) return show("none"); if (!r.ok) throw 0; mine = await r.json(); draw(); }
  catch { if (mine) later(20000); else if (++tries < 6) later(1500 * tries); else show("wait"); }
}
function draw() {
  if (mine.state === "unpaid") { if (++tries < 5) return later(2500); return show("unpaid"); }
  if (mine.state === "late") { $("#latep").textContent = T(`They paid a moment before you, so all ${money(mine.cents)} is on its way back to you. Most banks show it within 5 to 10 days.`, `对方的付款比你早了一步，你付的 ${money(mine.cents)} 已经全额原路退回，银行一般 5 到 10 天到账。`); return show("late"); }
  if (mine.state === "held") {
    $("#heldh").textContent = T(`You’re waiting at ${money(mine.cents)}`, `你在 ${money(mine.cents)} 等着`); $("#heldp").textContent = T(`The price gets there ${when(mine.due)}. If ${mine.name} is still in the window then, it’s yours. Nothing has been charged.`, `${when(mine.due)} 会降到这个价。到时候 ${mine.name} 还在橱窗里，就归你。现在还没有扣款。`) + (mine.first ? "" : T(` Someone else is waiting at ${money(mine.ahead)}, so the price gets to them first.`, `另外有人在 ${money(mine.ahead)} 等着，会先轮到他。`));
    $("#heldnow").textContent = T("Take it now instead", "不等了，现在就买"); show("held"); return later(Math.max(4000, Math.min(20000, mine.due - mine.now + 1500))); // this page turns into the keys by itself
  }
  if (mine.state === "released") { $("#gonep").textContent = (mine.sold ? T(`Someone took ${mine.name} for ${money(mine.sold)}. `, `${mine.name} 被人以 ${money(mine.sold)} 买走了。`) : "") + T("Nothing was charged. The hold comes off your card, though some banks take a few days to show it.", "没有扣款。卡上的预留会取消，有些银行要过几天才显示。"); return show("released"); }
  show("owner"); owner(mine); later(50 * 60000); // the download link lasts an hour; keep it fresh while the page is open
}
$("#again").onclick = () => { tries = 0; show("load"); open(); };
$("#letgo").onclick = async (e) => { const b = e.currentTarget; b.disabled = true; if (C.preview) mine = { ...mine, state: "released" }; else try { const r = await fetch(`${C.api}?letgo=${encodeURIComponent(id)}`, { method: "POST" }); if (!r.ok && r.status !== 409) throw 0; clearTimeout(again); b.disabled = false; return open(); } catch { b.textContent = T("Try once more", "请再试一次"); b.disabled = false; return; } b.disabled = false; draw(); };
show("load"); open();
