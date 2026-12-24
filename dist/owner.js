// Once something is yours: the box, the page that opens it, a note for your AI, and the bill of sale.
import { C, zh, T, L, $, copy, money } from "./sign.js"; import { pull } from "./zip.js";
const day = (t) => new Intl.DateTimeFormat(L, { dateStyle: "long" }).format(t);
const NOTE = T("I now own this small web shop. The files are attached. Read HAND THIS TO YOUR AI.md first, then help me open it: put it online, connect my own Stripe account, and check that a customer can really buy. Ask me one thing at a time, and never ask me to paste a password or a secret key into this chat.", "这家小网店现在归我了，文件在附件里。请先读 HAND THIS TO YOUR AI.md，再一步步帮我开张：放到网上，接上我自己的 Stripe 账号，确认客人真的能付款。一次只问我一件事，也不要让我把密码或密钥贴到聊天里。");
/** mine: { name, cents, at, box }, own: it was made for them, not taken from the window */
export function owner(mine, own) {
  $("#ownp").textContent = own ? T(`${mine.name} belongs to you, every bit of it. You kept it for ${money(mine.cents)} on ${day(mine.at)}.`, `${mine.name} 整家店都归你了。${day(mine.at)}，${money(mine.cents)} 留下。`) : T(`${mine.name} belongs to you. You took it for ${money(mine.cents)} on ${day(mine.at)}, and nobody else can ever buy it.`, `${mine.name} 归你了。${day(mine.at)}，${money(mine.cents)} 成交，以后谁也买不到。`);
  if (mine.box) $("#box").href = `${mine.box}&download=${encodeURIComponent(mine.name.replace(/[^\p{L}\p{N} ]+/gu, "").trim() + ".zip")}`; else $("#box").onclick = (e) => { e.preventDefault(); $("#box").textContent = T("The real one downloads here", "正式的在这里下载"); };
  $("#note").textContent = NOTE; if (mine.box) helper(mine.box); else $("#open").hidden = true;
  const bill = () => { const it = mine.name, d = day(mine.at), m = money(mine.cents), hide = $("#hide").checked; $("#who").textContent = $("#name").value.trim();
    $("#deedp").textContent = own ? T(`${it}, a shop that was only ever talked about, was built in one night and kept on ${d}${hide ? "" : ` for ${m}`}. From today it belongs to`, `${it}，从前只停在嘴上的一家店，一夜做成，${d}${hide ? "" : ` 以 ${m}`} 留下。从今天起，它归`) : T(`${it}, a company that has never been opened, was sold once and for all on ${d}${hide ? "" : ` for ${m}`}. From today it belongs to`, `${it}，全新，从未开张，于 ${d}${hide ? "" : ` 以 ${m}`} 一次性转让。从今天起，它归`); };
  $("#name").oninput = $("#hide").onchange = bill; bill(); $("#print").onclick = (e) => { if (C.preview) e.currentTarget.textContent = T("The real page prints it", "正式页面可以打印"); else print(); }; $("#copy").onclick = (e) => copy(e.currentTarget, NOTE); $("#link").onclick = (e) => copy(e.currentTarget, location.href);
}
async function helper(box) { // START HERE.html, straight out of the box
  const o = $("#open"); if (o.childElementCount) return; const f = document.createElement("iframe"); f.title = T("Open your shop", "开张");
  try { const html = await pull(await (await fetch(box)).arrayBuffer(), zh ? "从这里开始.html" : "START HERE.html"); f.onload = () => { const w = f.contentWindow, d = f.contentDocument, fit = () => (f.style.height = d.body.scrollHeight + "px"); new w.ResizeObserver(fit).observe(d.body); fit(); }; f.src = URL.createObjectURL(new Blob([html], { type: "text/html" })); o.replaceChildren(f); }
  catch { const p = document.createElement("p"); p.textContent = T("Download the box, unzip it and open START HERE.html. It builds your shop.", "下载箱子，解压后打开“从这里开始.html”，它会帮你把店做好。"); o.replaceChildren(p); }
}
