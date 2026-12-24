// The page a buyer lands on: the box, the helper that opens it, and the bill of sale. Or, for someone waiting, where they stand.
import { pull } from "./zip.js";
const C = window.NO, zh = C.lang === "zh", $ = (s) => document.querySelector(s), T = (e, z) => (zh ? z : e), money = (c) => "$" + Math.round(c / 100), L = zh ? "zh-CN" : "en-US", id = new URLSearchParams(location.search).get("s");
const day = (t) => new Intl.DateTimeFormat(L, { dateStyle: "long" }).format(t), clock = (t) => new Intl.DateTimeFormat(L, { hour: "numeric", minute: "2-digit" }).format(t), when = (t) => (new Date(t).toDateString() === new Date().toDateString() ? T(`today at ${clock(t)}`, `今天 ${clock(t)}`) : new Date(t).toDateString() === new Date(Date.now() + 864e5).toDateString() ? T(`tomorrow at ${clock(t)}`, `明天 ${clock(t)}`) : T(`${day(t)} at ${clock(t)}`, `${day(t)} ${clock(t)}`));
const show = (k) => document.querySelectorAll("[data-is]").forEach((x) => (x.hidden = !x.dataset.is.split(" ").includes(k)));
const copy = async (b, t) => { const was = b.textContent; try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); } b.textContent = T("Copied", "已复制"); setTimeout(() => (b.textContent = was), 1800); };
const NOTE = T("I just bought this small company. The files are attached. Read HAND THIS TO YOUR AI.md first, then help me open it: put it online, connect my own Stripe account, and check that a customer can really buy. Ask me one thing at a time, and never ask me to paste a password or a secret key into this chat.", "我刚买下这家小公司，文件在附件里。请先读 HAND THIS TO YOUR AI.md，再一步步帮我开张：放到网上，接上我自己的 Stripe 账号，确认客人真的能付款。一次只问我一件事，也不要让我把密码或密钥贴到聊天里。");
let mine, tries = 0, again, as = ""; try { as = (JSON.parse(localStorage.getItem("no:mine"))?.name ?? "").trim(); } catch {}
const later = (ms) => { clearTimeout(again); again = setTimeout(open, ms); };
async function open() {
  if (C.preview) { let c = 37700, how = "take"; try { c = +sessionStorage.getItem("no:c") || c; how = sessionStorage.getItem("no:how") || how; } catch {} const l = C.lots[0], t = Date.now(); mine = how === "wait" ? { state: "held", name: l.name, cents: c, now: t, due: t + (37700 - c) * 600, first: true } : { state: "owner", lot: l.id, name: l.name, cents: c, at: t, box: null }; return draw(); }
  if (!id) return show("none");
  try { const r = await fetch(`${C.api}?keys=${encodeURIComponent(id)}`, { cache: "no-store" }); if (r.status === 404) return show("none"); if (!r.ok) throw 0; mine = await r.json(); draw(); }
  catch { if (mine) later(20000); else if (++tries < 6) later(1500 * tries); else show("wait"); }
}
function draw() {
  if (mine.state === "unpaid") { if (++tries < 5) return later(2500); return show("unpaid"); }
  if (mine.state === "late") { $("#latep").textContent = T(`They paid a moment before you, so all ${money(mine.cents)} is on its way back to you. Most banks show it within 5 to 10 days. Another one goes in the window tomorrow.`, `对方的付款比你早了一步，你付的 ${money(mine.cents)} 已经全额原路退回，银行一般 5 到 10 天到账。明天橱窗里还有新的一家。`); return show("late"); }
  if (mine.state === "held") {
    $("#heldh").textContent = T(`You’re waiting at ${money(mine.cents)}`, `你在 ${money(mine.cents)} 等着`); $("#heldp").textContent = T(`The price gets there ${when(mine.due)}. If ${mine.name} is still in the window then, it’s yours. Nothing has been charged.`, `${when(mine.due)} 会降到这个价。到时候 ${mine.name} 还在橱窗里，就归你。现在还没有扣款。`) + (mine.first ? "" : T(` Someone else is waiting at ${money(mine.ahead)}, so the price gets to them first.`, `另外有人在 ${money(mine.ahead)} 等着，会先轮到他。`));
    $("#heldnow").textContent = T("Take it now instead", "不等了，现在就买"); show("held"); return later(Math.max(4000, Math.min(20000, mine.due - mine.now + 1500))); // this page turns into the keys by itself
  }
  if (mine.state === "released") { $("#gonep").textContent = (mine.sold ? T(`Someone took ${mine.name} for ${money(mine.sold)}. `, `${mine.name} 被人以 ${money(mine.sold)} 买走了。`) : "") + T("Nothing was charged. The hold comes off your card, though some banks take a few days to show it.", "没有扣款。卡上的预留会取消，有些银行要过几天才显示。"); return show("released"); }
  $("#ownp").textContent = T(`${mine.name} belongs to you. You took it for ${money(mine.cents)} on ${day(mine.at)}, and nobody else can ever buy it.`, `${mine.name} 归你了。${day(mine.at)}，${money(mine.cents)} 成交，以后谁也买不到。`);
  if (mine.box) $("#box").href = `${mine.box}&download=${encodeURIComponent(mine.name + ".zip")}`; else $("#box").onclick = (e) => { e.preventDefault(); $("#box").textContent = T("The real one downloads here", "正式开卖后，这里就能下载"); };
  $("#note").textContent = NOTE; show("owner"); bill(); if (mine.box) helper(); else $("#open").hidden = true;
  later(50 * 60000); // the download link lasts an hour; keep it fresh while the page is open
}
async function helper() { // START HERE.html, straight out of the box
  const o = $("#open"); if (o.childElementCount) return; const f = document.createElement("iframe"); f.title = T("Open your shop", "开张");
  try { const html = await pull(await (await fetch(mine.box)).arrayBuffer(), zh ? "从这里开始.html" : "START HERE.html"); f.onload = () => { const w = f.contentWindow, d = f.contentDocument, fit = () => (f.style.height = d.body.scrollHeight + "px"); new w.ResizeObserver(fit).observe(d.body); fit(); }; f.src = URL.createObjectURL(new Blob([html], { type: "text/html" })); o.replaceChildren(f); }
  catch { const p = document.createElement("p"); p.textContent = T("Download the box, unzip it and open START HERE.html. It builds your shop.", "下载箱子，解压后打开“从这里开始.html”，它会帮你把店做好。"); o.replaceChildren(p); }
}
function bill() { const n = $("#name").value.trim(), hide = $("#hide").checked, it = as && as !== mine.name ? T(`${mine.name}, soon to open as ${as}`, `${mine.name}（开张后叫 ${as}）`) : mine.name; $("#who").textContent = n; $("#deedp").textContent = hide ? T(`${it}, a company that has never been opened, was sold once and for all on ${day(mine.at)}. From today it belongs to`, `${it}，全新，从未开张，于 ${day(mine.at)} 一次性转让。从今天起，它归`) : T(`${it}, a company that has never been opened, was sold once and for all on ${day(mine.at)} for ${money(mine.cents)}. From today it belongs to`, `${it}，全新，从未开张，于 ${day(mine.at)} 以 ${money(mine.cents)} 一次性转让。从今天起，它归`); }
$("#name").oninput = bill; $("#hide").onchange = bill; $("#print").onclick = (e) => { if (C.preview) e.currentTarget.textContent = T("The real page prints it", "正式页面可以打印"); else print(); }; $("#link").onclick = (e) => copy(e.currentTarget, location.href); $("#copy").onclick = (e) => copy(e.currentTarget, NOTE); $("#again").onclick = () => { tries = 0; show("load"); open(); };
$("#letgo").onclick = async (e) => { const b = e.currentTarget; b.disabled = true; if (C.preview) mine = { ...mine, state: "released" }; else try { const r = await fetch(`${C.api}?letgo=${encodeURIComponent(id)}`, { method: "POST" }); if (!r.ok && r.status !== 409) throw 0; clearTimeout(again); b.disabled = false; return open(); } catch { b.textContent = T("Try once more", "请再试一次"); b.disabled = false; return; } b.disabled = false; draw(); };
show("load"); open();
