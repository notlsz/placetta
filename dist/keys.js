// The new owner's page: the box, what to do with it, and the bill of sale.
const C = window.NO, zh = C.lang === "zh", $ = (s) => document.querySelector(s), T = (e, z) => (zh ? z : e), money = (c) => "$" + Math.round(c / 100), L = zh ? "zh-CN" : "en-US", p = new URLSearchParams(location.search), id = p.get("s");
const day = (t) => new Intl.DateTimeFormat(L, { dateStyle: "long" }).format(t), show = (k) => document.querySelectorAll("[data-is]").forEach((x) => (x.hidden = !x.dataset.is.split(" ").includes(k)));
const copy = async (b, t) => { const was = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = T("Copied", "已复制"); } catch { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); b.textContent = T("Copied", "已复制"); } setTimeout(() => (b.textContent = was), 1800); };
const NOTE = T("I just bought this small company. The files are attached. Read HAND THIS TO YOUR AI.md first, then help me open it: put it online, connect my own Stripe account, and check that a customer can really buy. Ask me one thing at a time, and never ask me to paste a password or a secret key into this chat.", "我刚买下这家小公司，文件在附件里。请先读 HAND THIS TO YOUR AI.md，再一步步帮我开张：放到网上，接上我自己的 Stripe 账号，确认客人真的能付款。一次只问我一件事，也不要让我把密码或密钥贴到聊天里。");
let mine, tries = 0;
async function open() {
  if (C.preview) { let c = 37700; try { c = +sessionStorage.getItem("no:c") || c; } catch {} const l = C.lots[0]; mine = { state: "owner", lot: l.id, name: l.name, cents: c, at: Date.now(), box: null }; return draw(); }
  if (!id) return show("none");
  try { const r = await fetch(`${C.api}?keys=${encodeURIComponent(id)}`, { cache: "no-store" }); if (r.status === 404) return show("none"); if (!r.ok) throw 0; mine = await r.json(); draw(); }
  catch { if (++tries < 6) setTimeout(open, 1500 * tries); else show("wait"); }
}
function draw() {
  if (mine.state === "unpaid") { if (++tries < 5) return void setTimeout(open, 2500); return show("unpaid"); }
  if (mine.state === "late") { $("#latep").textContent = T(`They paid a moment before you, so all ${money(mine.cents)} is on its way back to you. Most banks show it within 5 to 10 days. Another one goes in the window tomorrow.`, `对方的付款比你早了一步，你付的 ${money(mine.cents)} 已经全额原路退回，银行一般 5 到 10 天到账。明天橱窗里还有新的一家。`); return show("late"); }
  $("#ownp").textContent = T(`${mine.name} belongs to you. You took it for ${money(mine.cents)} on ${day(mine.at)}, and nobody else can ever buy it.`, `${mine.name} 归你了。${day(mine.at)}，${money(mine.cents)} 成交，以后谁也买不到。`);
  if (mine.box) $("#box").href = mine.box; else $("#box").onclick = (e) => { e.preventDefault(); $("#box").textContent = T("The real one downloads here", "正式开卖后，这里就能下载"); };
  $("#note").textContent = NOTE; show("owner"); bill();
  setTimeout(open, 50 * 60000); // the download link lasts an hour; keep it fresh while the page is open
}
function bill() { const n = $("#name").value.trim(), hide = $("#hide").checked; $("#who").textContent = n; $("#deedp").textContent = hide ? T(`${mine.name}, a company that has never been opened, was sold once and for all on ${day(mine.at)}. From today it belongs to`, `${mine.name}，全新，从未开张，于 ${day(mine.at)} 一次性转让。从今天起，它归`) : T(`${mine.name}, a company that has never been opened, was sold once and for all on ${day(mine.at)} for ${money(mine.cents)}. From today it belongs to`, `${mine.name}，全新，从未开张，于 ${day(mine.at)} 以 ${money(mine.cents)} 一次性转让。从今天起，它归`); }
$("#name").oninput = bill; $("#hide").onchange = bill; $("#print").onclick = (e) => { if (C.preview) e.currentTarget.textContent = T("The real page prints it", "正式页面可以打印"); else print(); }; $("#link").onclick = (e) => copy(e.currentTarget, location.href); $("#copy").onclick = (e) => copy(e.currentTarget, NOTE); $("#again").onclick = () => { tries = 0; show("load"); open(); };
show("load"); open();
