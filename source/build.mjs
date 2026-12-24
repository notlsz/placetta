// node build.mjs [public address] -> dist/. Plain files, no server.
import { mkdirSync, writeFileSync, cpSync, rmSync, existsSync } from "node:fs";
import { W, fill, money, day } from "./site/js/words.mjs"; import { CARDS, SRC, DESK, card, desk, most } from "./site/js/cards.mjs"; import { PAY, HELP } from "./site/js/config.mjs"; import { F } from "./site/js/fly-words.mjs"; import { AIRLINES } from "./site/js/airlines.mjs";
const SITE = (process.argv[2] || "https://whopaystonight.com").replace(/\/$/, ""), OUT = new URL("./dist/", import.meta.url), put = (p, s) => { const u = new URL(p, OUT); mkdirSync(new URL("./", u), { recursive: true }); writeFileSync(u, s); };
rmSync(OUT, { recursive: true, force: true }); cpSync(new URL("./site/", import.meta.url), OUT, { recursive: true });
const e = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const ARROW = `<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="currentColor" d="M4 26h32L23 13l8-9 29 28-29 28-8-9 13-13H4z"/></svg>`, PLUS = `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" d="M11 2v18M2 11h18"/></svg>`, MINUS = `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" d="M2 11h18"/></svg>`;
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const head = ({ L, title, desc, path, r = "", alt, extra = "", search = "", card = "share" }) => `<!DOCTYPE html>
<html lang="${L === "zh" ? "zh-CN" : "en"}"><head><meta charset="utf-8"><title>${e(title)}</title>${search ? `\n<meta name="claude:search" content="${e(search)}">` : ""}
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${e(desc)}"><meta name="theme-color" content="#ffc709">
<link rel="canonical" href="${SITE}/${path}">${alt ? `<link rel="alternate" hreflang="en" href="${SITE}/${alt[0]}"><link rel="alternate" hreflang="zh" href="${SITE}/${alt[1]}"><link rel="alternate" hreflang="x-default" href="${SITE}/${alt[0]}">` : ""}
<meta property="og:type" content="website"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${SITE}/${path}"><meta property="og:image" content="${SITE}/img/${card}-${L}.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="${r}img/icon.svg"><link rel="apple-touch-icon" href="${r}img/icon.png"><link rel="preload" href="${r}fonts/overpass.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${r}style.css">${extra}</head>`;
const zhp = (L, p) => L === "zh" ? p.replace(/^(index)?(\.html)?$/, "zh.html").replace("claim.html", "claim-zh.html").replace("cash.html", "cash-zh.html").replace("flighty.html", "flighty-zh.html") : p || "index.html";
const foot = (L, r = "") => { const w = W[L]; return `<footer><div class="wrap"><div class="row"><a class="name" href="${r}${zhp(L, "")}">${w.name}</a><nav><a href="mailto:${HELP}">${w.help}</a><a href="${r}privacy.html">${w.priv}</a></nav></div><p>${F[L].foot}</p><p>${F[L].upd}</p></div></footer>`; };
const top = (L, r, other) => `<div class="wrap top"><a class="name" href="${r}${zhp(L, "")}">${W[L].name}</a><a class="link" href="${other}" lang="${L === "zh" ? "en" : "zh-CN"}">${W[L].other}</a></div>`;
const price = money(PAY.price);

const doList = (w, L, r = "") => `<div class="do" id="do" hidden><h2>${w.do}</h2><ol>
<li><img src="${r}img/note.webp" alt="" width="44" height="44"><div><h3>${w.d1[0]}</h3><p>${w.d1[1]}</p><button class="link" data-open="agent">${w.d1b}</button></div></li>
<li><img src="${r}img/receipt.webp" alt="" width="44" height="44"><div><h3>${w.d2[0]}</h3><p>${w.d2[1]}</p></div></li>
<li><img src="${r}img/calendar.webp" alt="" width="44" height="44"><div><h3 id="d3">${w.d3g[0]}</h3><p id="d3p">${w.d3g[1]}</p><button class="link" id="cal">${w.d3b}</button></div></li></ol><div class="later"><h2>${F[L].later[0]}</h2><p>${F[L].later[1]}</p><a class="btn go" data-href="${r}${zhp(L, "claim.html")}" href="${r}${zhp(L, "claim.html")}">${F[L].later[2]}</a><p class="note">${fill(F[L].later[3], { price })}</p></div></div>`;
const cardList = (L, r) => { const w = W[L], zh = L === "zh"; return `<nav class="cards" aria-label="${w.cardsT}">${CARDS.map(c => `<a href="${r}cards/${c.id}.html"><span>${e(c.name)}${zh && c.nick ? ` (${c.nick})` : ""}</span><span>${c.h ? "$" + c.cap : w.nocover}</span></a>`).join("")}</nav>`; };
const dialogs = (w, zh) => `<dialog id="agent" lang="en"><div class="in"><p class="big">${w.agent}</p><p class="soft" lang="${zh ? "zh-CN" : "en"}">${w.agentTip}</p></div><button class="btn" data-close>${w.close}</button></dialog>
<dialog id="line"><div class="in"><p class="big">${w.line}</p><div class="qr" id="qr"></div><p>${w.lineScan}</p></div><button class="btn" data-close>${w.close}</button></dialog>`;

function home(L, { k = null, r = "", h1, sub, extra = "", more = "", path, title, desc }) {
  const w = W[L], claim = r + zhp(L, "claim.html"), zh = L === "zh";
  return `${head({ L, title: title || w.title, desc: desc || w.desc, path, r, alt: k ? null : ["", "zh.html"], extra, search: k ? "" : (zh ? "查信用卡航班延误险的网页工具：选卡、被困多久、延误原因，马上知道今晚酒店能不能报销，并生成理赔申请。黄色机场指示牌风格，赔得了时整屏变绿。" : "A free checker for credit card flight delay cover. Pick the card that bought the flight, how long you're stuck and the airline's reason, and the whole screen turns green if the hotel is covered. It also builds the insurance claim. Looks like a yellow airport sign.") })}
<body data-root="${r}"${k ? ` data-card="${k.id}"` : ""}>
<header id="sign">${top(L, r, k ? r + "zh.html" : zh ? "index.html" : "zh.html")}
<div class="wrap grid">
<div id="ask"><h1${k ? ' class="small"' : ""}>${h1 || w.h1}</h1><p class="sub">${sub || w.sub}</p>
<ul class="covers"><li aria-hidden="true">${ARROW}</li>${["bed", "burger", "brush", "pill"].map((i, n) => `<li><img src="${r}img/${i}.webp" alt="" width="72" height="72">${w.covers[n]}</li>`).join("")}</ul></div>
<div id="answer" aria-live="polite" hidden><h2 class="big" id="say" tabindex="-1" style="font-size:clamp(46px,7vw,88px);outline:0"></h2><p class="sub" id="why"></p>
<div id="money"><p class="amt" id="amt"></p><div class="count"><span>${w.how}</span><button id="less" aria-label="-1">${MINUS}</button><output id="n">1</output><button id="more" aria-label="+1">${PLUS}</button></div></div>
<p class="fine"><span id="fine"></span> <a id="src" target="_blank" rel="noopener"></a></p><button class="link" id="again">${w.again}</button></div>
<div><div id="tool"><noscript>${w.q1}</noscript></div>
${doList(w, L, r)}</div>
</div></header>
<main>${more}
<section class="share"><div class="wrap"><div><h2>${w.share}</h2><p>${w.shareSub}</p></div><div class="acts"><button class="btn" data-open="line">${w.showline}</button><button class="btn alt" id="send">${w.send}</button></div></div></section>
<section id="sell"><div class="wrap"><div><h2>${w.sell}</h2><p class="lead">${fill(w.sellSub, { price })}</p>
<ul class="gets">${w.gets.map(g => `<li><h3>${g[0]}</h3><p>${g[1]}</p></li>`).join("")}</ul>
<div class="start"><a class="btn go" data-href="${claim}" href="${claim}">${w.start}</a><p>${fill(w.startSub, { price })}</p></div></div>
<figure class="pages"><div class="two"><img src="${r}img/page1.webp" alt="" width="612" height="792" loading="lazy"><img src="${r}img/page3.webp" alt="" width="612" height="792" loading="lazy"></div><figcaption>${w.sample}</figcaption></figure></div></section>
<section id="faq"><div class="wrap"><h2>${w.faqT}</h2><div>${w.faq.map(q => `<details><summary>${q[0]}${PLUS}</summary><p>${q[1]}</p></details>`).join("")}</div></div></section>
<section id="cards"><div class="wrap"><h2>${w.cardsT}</h2><p class="lead soft" style="margin-top:12px">${w.cardsSub}</p>${cardList(L, r)}</div></section></main>
${foot(L, r)}
${dialogs(w, zh)}
<script type="module" src="${r}js/home.mjs"></script></body></html>`;
}
// the first page: the flight check, with the card check behind one button
function front(L) {
  const w = W[L], v = F[L], zh = L === "zh", im = (n, z = 72) => `<img src="img/${n}.webp" alt="" width="${z}" height="${z}">`, o = { price };
  const schema = ld({ "@context": "https://schema.org", "@graph": [{ "@type": "WebApplication", name: w.name, url: SITE + "/" + (zh ? "zh.html" : ""), applicationCategory: "TravelApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: PAY.price, priceCurrency: "USD" } }, { "@type": "FAQPage", mainEntity: v.faq.map(q => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) }] });
  return `${head({ L, title: `${v.title} | ${w.name}`, desc: v.desc, path: zh ? "zh.html" : "", alt: ["", "zh.html"], extra: schema, search: zh ? "查航班延误、取消、超售该由谁赔的网页工具：填出发和到达、晚了多久、原因，马上看到航空公司该赔多少现金，以及信用卡能不能报销酒店，并生成索赔信。黄色机场指示牌风格，能赔时整屏变绿。" : "A free checker for late, cancelled and overbooked flights. Say where you flew, how late you were and what the airline blamed, and the whole screen turns green with what it owes you in cash. Also checks credit card trip delay cover, and writes the claim letters. Looks like a yellow airport sign." })}
<body data-root="">
<header id="sign">${top(L, "", zh ? "index.html" : "zh.html")}
<div class="wrap grid" id="fly"><div>
<div id="fask"><h1>${v.h1.map(t => `<span>${t}</span>`).join(" ")}</h1><p class="sub">${v.sub}</p><ul class="covers"><li aria-hidden="true">${ARROW}</li>${["cash", "bed", "burger", "ticket"].map((i, n) => `<li>${im(i)}${v.covers[n]}</li>`).join("")}</ul></div>
<div id="fans" aria-live="polite" hidden><p class="mate" id="fmate" hidden>${v.mate}</p><h2 class="big" id="fsay" tabindex="-1"></h2><p class="sub" id="fwhy"></p>
<div class="skyq" id="fsky" hidden><label for="fwhenD">${v.skyT}</label><div><input type="date" id="fwhenD" aria-label="${v.dateL}"><input type="time" id="fwhenT" aria-label="${v.timeL}"><button type="button" class="btn" id="fskyB">${v.skyB}</button></div><p id="fskyN"></p></div>
<div class="count" id="fcount"><span>${v.how}</span><button type="button" id="fless" aria-label="-1">${MINUS}</button><output id="fn">1</output><button type="button" id="fmore" aria-label="+1">${PLUS}</button></div>
<div class="start" id="fgo"><a class="btn" id="fgoB" href="${zhp(L, "cash.html")}">${fill(v.go, o)}</a><p id="fgoS"></p></div>
<p class="fine" id="ffine"></p><button type="button" class="link" id="fagain">${v.again}</button></div></div>
<div><div id="ftool"><noscript>${v.q.route}</noscript></div><div class="do" id="fdo" hidden></div></div></div>
<div class="wrap grid" id="cardflow" hidden><div>
<div id="ask"><h2 class="big h1">${w.h1}</h2><p class="sub">${w.sub}</p><ul class="covers"><li aria-hidden="true">${ARROW}</li>${["bed", "burger", "brush", "pill"].map((i, n) => `<li>${im(i)}${w.covers[n]}</li>`).join("")}</ul></div>
<div id="answer" aria-live="polite" hidden><h2 class="big" id="say" tabindex="-1"></h2><p class="sub" id="why"></p>
<div id="money"><p class="amt" id="amt"></p><div class="count"><span>${w.how}</span><button type="button" id="less" aria-label="-1">${MINUS}</button><output id="n">1</output><button type="button" id="more" aria-label="+1">${PLUS}</button></div></div>
<p class="fine"><span id="fine"></span> <a id="src" target="_blank" rel="noopener"></a></p><p class="fine cross">${v.cross} <button type="button" class="link" data-fly>${v.start}</button></p><button type="button" class="link" id="again">${w.again}</button></div></div>
<div><div id="tool"></div><button type="button" class="link" id="over">${v.over}</button>${doList(w, L)}</div></div></header>
<main><section class="share" id="mates"><div class="wrap"><div><h2></h2><p></p></div><div class="acts"><button type="button" class="btn" id="matesB"></button><button type="button" class="btn alt" id="postB" hidden>${v.postB}</button></div></div></section>
<section class="share" id="lines" hidden><div class="wrap"><div><h2>${w.share}</h2><p>${w.shareSub}</p></div><div class="acts"><button type="button" class="btn" data-open="line">${w.showline}</button><button type="button" class="btn alt" id="send">${w.send}</button></div></div></section>
<section id="sell"><div class="wrap"><div><h2>${v.sell}</h2><p class="lead">${fill(v.sellSub, o)}</p><ul class="gets">${v.gets.map(g => `<li><h3>${g[0]}</h3><p>${g[1]}</p></li>`).join("")}</ul>
<div class="start"><a class="btn" href="#sign">${v.start}</a><p>${fill(v.startSub, o)}</p></div><p class="also"><a class="link go" data-href="${zhp(L, "claim.html")}" href="${zhp(L, "claim.html")}">${v.cardclaim}</a></p></div>
<figure class="pages"><div class="two"><img src="img/cash1.webp" alt="" width="612" height="792" loading="lazy"><img src="img/cash2.webp" alt="" width="612" height="792" loading="lazy"></div><figcaption>${v.sample}</figcaption></figure></div></section>
<section id="laws"><div class="wrap"><h2>${v.lawsT}</h2><dl class="rules">${v.laws.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl><p class="soft">${v.lawsN}</p></div></section>
<section id="faq"><div class="wrap"><h2>${w.faqT}</h2><div>${v.faq.map(q => `<details><summary>${q[0]}${PLUS}</summary><p>${q[1]}</p></details>`).join("")}</div></div></section>
<section id="cards"><div class="wrap"><h2>${w.cardsT}</h2><p class="lead soft" style="margin-top:12px">${w.cardsSub}</p>${cardList(L, "")}</div></section></main>
${foot(L, "")}${dialogs(w, zh)}
<script type="module" src="js/home.mjs"></script><script type="module" src="js/flight.mjs"></script></body></html>`;
}
for (const L of ["en", "zh"]) put(zhp(L, ""), front(L));
// every flight in one file
for (const L of ["en", "zh"]) { const w = W[L], v = F[L], a = v.all, zh = L === "zh", o = { price }, f = zhp(L, "flighty.html"), im = n => `<img src="img/${n}.webp" alt="" width="72" height="72">`; put(f, `${head({ L, title: `${a.title} | ${w.name}`, desc: a.desc, path: f, alt: ["flighty.html", "flighty-zh.html"], card: "share-flighty", search: zh ? "读取 Flighty 导出的航班记录，一次查完所有延误航班该赔多少现金的网页工具。" : "Reads a Flighty export and lists every late flight an airline still owes cash for, with the total, the weather that day and a claim letter for each. Looks like a yellow airport sign." })}
<body data-root=""><header id="sign">${top(L, "", zh ? "flighty.html" : "flighty-zh.html")}
<div class="wrap grid" id="every"><div>
<div id="aask"><h1>${a.h1.map(t => `<span>${t}</span>`).join(" ")}</h1><p class="sub">${a.sub}</p><ul class="covers"><li aria-hidden="true">${ARROW}</li>${["cash", "bed", "burger", "ticket"].map((i, n) => `<li>${im(i)}${v.covers[n]}</li>`).join("")}</ul></div>
<div id="aans" aria-live="polite" hidden><p class="mate" id="amade" hidden>${a.sample}</p><h2 class="big" id="asay" tabindex="-1"></h2><p class="sub" id="awhy"></p><div class="start"><button type="button" class="btn" id="agoB" data-href="${zhp(L, "cash.html")}"></button><p id="agoS"></p></div><p class="fine" id="afine"></p><button type="button" class="link" data-do="again">${a.again}</button></div></div>
<div><div id="atool"><label class="scan"><input type="file" accept=".csv,text/csv,text/comma-separated-values"><img src="img/plane.webp" alt="" width="40" height="40"><span>${a.open}</span></label><p class="scanmsg" id="amsg" role="alert" hidden></p><p class="note">${a.how}</p><div class="tools"><button type="button" class="link" data-do="demo">${a.demo}</button><a class="link" href="${zhp(L, "")}">${a.one}</a></div></div><div class="do" id="ado" hidden></div></div></div></header>
<main><section class="share"><div class="wrap"><div><h2>${a.share[0]}</h2><p>${a.share[1]}</p></div><div class="acts"><button type="button" class="btn" data-do="send">${a.send}</button><button type="button" class="btn alt" id="apost" data-do="post" hidden>${a.post}</button></div></div></section>
<section id="sell"><div class="wrap"><div><h2>${v.sell}</h2><p class="lead">${fill(v.sellSub, o)}</p><ul class="gets">${v.gets.map(g => `<li><h3>${g[0]}</h3><p>${g[1]}</p></li>`).join("")}</ul></div>
<figure class="pages"><div class="two"><img src="img/cash1.webp" alt="" width="612" height="792" loading="lazy"><img src="img/cash2.webp" alt="" width="612" height="792" loading="lazy"></div><figcaption>${v.sample}</figcaption></figure></div></section>
<section id="laws"><div class="wrap"><h2>${v.lawsT}</h2><dl class="rules">${v.laws.map(([x, y]) => `<dt>${x}</dt><dd>${y}</dd>`).join("")}</dl><p class="soft">${v.lawsN} ${a.not}</p></div></section></main>
${foot(L)}<script type="module" src="js/flighty.mjs"></script></body></html>`); }
// the cash claim
for (const L of ["en", "zh"]) { const v = F[L], c = v.c, f = zhp(L, "cash.html"); put(f, `${head({ L, title: `${c.title}, ${W[L].name}`, desc: c.sub, path: f, alt: ["cash.html", "cash-zh.html"] })}
<body class="claim" data-root=""><header id="sign">${top(L, "", L === "zh" ? "cash.html" : "cash-zh.html")}<div class="wrap intro"><h1>${c.h1}</h1><p class="sub">${c.sub}</p></div></header>
<main class="wrap build"><form id="f" novalidate></form><aside><div id="sum"></div></aside></main>${foot(L)}
<script src="vendor/pdf-lib.min.js" defer></script><script src="vendor/fontkit.min.js" defer></script><script type="module" src="js/cash.mjs"></script></body></html>`); }

// one page per card: the exact question people type, answered in the first line
for (const k of CARDS) {
  const d = desk(k), w = W.en, unit = { person: "a person", ticket: "a ticket", trip: "a trip" }[k.per], when = k.h ? `more than ${k.h} hours${k.night ? " or overnight" : ""}` : "", q = `Does the ${k.name} pay for a hotel when your flight is cancelled?`, plural = / cards$/.test(k.name);
  const a = k.h ? `Yes. If you're delayed ${when}, it covers up to $${k.cap} ${unit} for the hotel, meals, toiletries and medicine. ${d.known ? "Broken planes count. So does weather, unless the storm was already public before you left." : "Weather and broken planes both count."}` : `No. ${plural ? "These cards have" : "This card has"} no flight delay cover. If another card paid for any part of the ticket, check that one.`;
  const rows = k.h ? [["Starts after", k.h + " hours" + (k.night ? ", or an overnight stay" : "")], ["Pays up to", `$${k.cap} ${unit}`], ["Covers", "Bad weather and mechanical trouble" + (d.strike === 1 ? ", and strikes" : "")], ...(d.known ? [["Not covered", "A storm that was already public before your trip began"]] : []), ["Often refused", "Air traffic control alone, crew shortages, computer failures"], ["The fare", k.fare === "part" ? "Counts if the card or its points paid any part" : k.fare === "round" ? "The whole round trip has to be on the card" : "Check your guide"], ["Tell the bank", d.guess ? "As soon as you can, ideally within 30 days. Call the number on the back of the card" : `Within ${d.tell} days${k.tel ? `, at <span class="nb">${k.tel}</span>` : ""}${d.url ? (k.tel ? " or " : ", at ") + d.url.replace(/https:\/\/(www\.)?/, "") : ""}`], ["Send papers", d.guess ? "Ask when you call" : `Within ${d.send} days`]] : [];
  const more = rows.length ? `<section style="padding-bottom:40px"><div class="wrap"><h2>The rules, in short</h2><dl class="rules">${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl><p class="soft" style="margin-top:24px;max-width:44em">${k.seen === "guide" ? w.srcGuide : w.srcReport} <a href="${SRC[k.src].u}">${SRC[k.src].t}</a>. ${w.final}</p></div></section>` : "";
  put(`cards/${k.id}.html`, home("en", { k, r: "../", path: `cards/${k.id}.html`, title: `${k.name}: does it pay for a hotel when your flight is cancelled?`, desc: a, h1: q, sub: a, more, extra: ld({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }] }) }));
}
// the claim builder
for (const L of ["en", "zh"]) { const w = W[L], c = w.c, f = zhp(L, "claim.html"); put(f, `${head({ L, title: `${c.title}, ${w.name}`, desc: c.sub, path: f, alt: ["claim.html", "claim-zh.html"] })}
<body class="claim" data-root=""><header id="sign">${top(L, "", L === "zh" ? "claim.html" : "claim-zh.html")}<div class="wrap intro"><h1>${c.h1}</h1><p class="sub">${c.sub}</p></div></header>
<main class="wrap build"><form id="f" novalidate></form><aside><div id="sum"></div></aside></main>${foot(L)}
<script src="vendor/pdf-lib.min.js" defer></script><script src="vendor/fontkit.min.js" defer></script><script type="module" src="js/claim.mjs"></script></body></html>`); }

put("privacy.html", `${head({ L: "en", title: "Privacy and terms, Who Pays Tonight", desc: "What we keep (nothing about your claim), what you pay for, refunds, and what we don't promise.", path: "privacy.html" })}
<body data-root=""><header id="sign">${top("en", "", "zh.html")}<div class="wrap intro"><h1>Privacy and terms</h1></div></header><main class="wrap plain">
<h2>Your information</h2><p>Your claim is made on your own device. Your name, card digits, flight, costs and receipts are saved only in your browser and are never sent to us. "Start over" on the claim page erases them.</p><p>When you scan a boarding pass, your browser reads the code in the picture itself. The picture is not saved and not sent. The name, booking code and flight on it go into your claim form, in your browser.</p><p>To get the weather record, your browser asks Iowa State University's public archive for an airport and a time. Nothing about you is in that request.</p><p>If you buy a claim, Stripe takes the payment and shows us your email address, your country and the amount. Its page shows the name ${PAY.shows} and your card statement shows ${PAY.statement}: that is the account this site is paid through. We don't see your card number. We use no ads and no tracking.</p>
<h2>What you're buying</h2><p>${price} makes the claim files for one trip, for everyone on the booking: the letters to your airline, or the claim to your credit card's insurer. You can change them and download them again on the same device. You send them yourself. We don't file claims, speak to the airline or the bank for you, or act as your lawyer, adjuster or insurer.</p>
<h2>Refunds</h2><p>If the airline or the bank turns the claim down, email its letter to <a href="mailto:${HELP}">${HELP}</a> and we refund what you paid us. If the files don't work for you, write within 30 days and we refund it too.</p>
<h2>What we don't promise</h2><p>An airline can have a fair reason not to pay, and a court decides when you disagree. We read the rules on the pages we link to on December 23, 2026. Time limits differ by country and published lists don't always agree, so we show the shortest we found. This is information, not legal advice.</p><p>Card benefits change, and the bank decides every claim. We read the guides we name on each card's page, on the dates shown there. Your own guide to benefits is the one that counts, so check it before you spend.</p><p>Only claim what really happened and what you really spent. A false claim is fraud.</p><p>Card and airline names belong to their owners. None of them sponsors or endorses this site.</p></main>${foot("en")}</body></html>`);
const pages = ["", "zh.html", "flighty.html", "flighty-zh.html", "cash.html", "cash-zh.html", "claim.html", "claim-zh.html", "privacy.html", ...CARDS.map(k => `cards/${k.id}.html`)];
put("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p => `<url><loc>${SITE}/${p}</loc></url>`).join("")}</urlset>\n`);
put("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
put("llms.txt", `# Who Pays Tonight\n\nFree check of who owes a passenger for a late, cancelled or overbooked flight. Airlines: €250 to €600 under Regulation (EC) 261/2004, £220 to £520 under UK261, CA$400 to CA$1,000 under Canada's Air Passenger Protection Regulations, and bumping compensation in the US and Canada. It also writes the claim, the answer to a refusal and the complaint as PDFs for ${price}, for the whole booking. Start at ${SITE}/.\n\nFree checker for credit card trip delay cover in the United States: which cards pay for a hotel, meals, toiletries and medicine when a flight is delayed or cancelled, after how many hours, up to how much, and by when to tell the bank. It also builds the claim as one PDF for ${price}.\n\n${CARDS.map(k => k.h ? `- [${k.name}](${SITE}/cards/${k.id}.html): over ${k.h} hours${k.night ? " or overnight" : ""}, up to $${k.cap} per ${k.per === "person" ? "covered traveler" : k.per}${desk(k).guess ? "" : `, tell the bank within ${desk(k).tell} days`}. Source: ${SRC[k.src].t}.` : `- [${k.name}](${SITE}/cards/${k.id}.html): no trip delay cover.`).join("\n")}\n`);
put("_headers", "/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n/vendor/*\n  Cache-Control: public, max-age=604800\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n");
console.log("built", pages.length, "pages for", SITE);
