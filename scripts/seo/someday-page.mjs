/* "Someday": the stage on the home page, and the page of its own at /someday (docs/growth/SHARING.md, "The shop everybody says they'll
   open"). The founder, 2026-12-27: "Give odelia an instantly viral feature … like when openai first launched chatgpt", "Create a exceptional
   demo video of odelia performing difficult filings, licenses, visas super well", "add the best 100,000x demo to landing page too",
   "automatically tailors itself based on the region/demographic … build each as if you were a local resident".
   What makes people pass it on: everybody has a friend who says it; the sentence is their country's own; the shop is the one that friend
   means, with their name on it, lit; and the message is about the person who gets it, not about whoever sends it.
   The words and the papers: scripts/seo/someday-places.mjs. The stage: site/someday.js, .css. The shops: scripts/art/shops → site/img/shops. */
import { readFileSync } from "node:fs";
import { cutDecl } from "./extract.mjs";
import { SOMEDAY, SAYS } from "./someday-places.mjs";
import { fillSeconds } from "./fill.mjs";

export const SOMEDAY_PATHS = { en: "/someday", zh: "/zh/someday", hant: "/zh-hant/someday" };
/** The places whose gift has an address of its own, /someday/jp#けん: a link in LINE, KakaoTalk or WhatsApp shows its page's picture and
 *  words before anybody opens it, and those are only somebody's own if the page is. (The name stays after the #, which no server is sent.)
 *  Twenty of the forty-four, for the languages most of the rest read: the host takes 20,000 files, and each of these is two.
 *  sign: what the picture's board says, since it can't know whose shop it is. */
export const SOMEDAY_GIFTS = { jp: "麺屋", hk: "Café", tw: "雞排", kr: "카페", fr: "Chez toi", de: "Café", it: "Da te", es: "Chiringuito", mx: "Tacos", br: "Barraca", nl: "B&B", pl: "Bieszczady", tr: "Kafe", id: "Warung", vn: "Cà phê", th: "ร้านกาแฟ", in: "Café", sa: "كوفي", se: "Bageri", ph: "Kape" };
export const SOMEDAY_META = {
  title: { en: "Somebody opened your shop. You know, the one you keep talking about", zh: "有人替你把店开好了，就是你老挂在嘴边的那一家｜快哉" },
  said: { en: "Somebody opened your shop.", zh: "有人替你把店开好了。" },
  desc: { en: "Everybody knows somebody who says they'll quit and open a little shop. Type their name, hold your breath, and it's open: the papers done, the lights on, their name on the sign.", zh: "谁身边都有一个总说要辞职开店的人。写上 TA 的名字，屏住呼吸，店就开了：手续办完，灯亮起来，招牌上是 TA 的名字。" },
};
const T = {
  en: {
    sub: "Everybody knows somebody who says it. Type their name, and hold your breath.", where: "Country", sound: "Sound", skip: "Skip",
    see: "Watch the film", close: "Close", note: "The papers are samples, under their real names. Which ones a shop needs depends on its address, and each agency takes its own time. The name stays on your screen.",
    w: { copied: "Copied. Paste it to them.", making: "Making it…", pic: "Save the picture", film: "Save the film" },
    wallH: "Every country says it.", wallP: "It's never the same shop. Press one to open it.",
    realH: "And if they mean it?", real: [["The papers are real", () => `In Los Angeles these are the agencies' own eight forms, filled in by the program that fills a customer's. It took under two seconds. We slowed it down so you could hold your breath.`], ["The weeks are real too", () => "Agencies take their own time. Odelia files, answers what they ask, and tells you the day each one is approved."], ["Nothing goes without a yes", () => "She prepares every paper and stops. You read it, you say yes, and only then is it sent."]],
    go: "See what a real one needs, free",
  },
  zh: {
    sub: "谁身边都有一个总这么说的人。写上 TA 的名字，屏住呼吸。", where: "国家和地区", sound: "声音", skip: "跳过",
    see: "看影片", close: "关闭", note: "表格是示例，名称是真的。一家店具体要办哪些，要看它的地址；各机构的审批时间也各不相同。名字只留在您的屏幕上。",
    w: { copied: "已复制，去粘贴给 TA。", making: "正在生成…", pic: "保存图片", film: "保存影片" },
    wallH: "这句话，哪国都有人说。", wallP: "想开的店，却没有两家一样。点一个，替他开了。",
    realH: "要是 TA 当真呢？", real: [["材料是真的", () => `洛杉矶那一家，用的是各机构自己的八份表格，由给客户填表的同一套程序填写，不到两秒就填完了。我们放慢了，好让您憋得住气。`], ["等的那几周也是真的", () => "各机构有自己的节奏。Odelia 负责提交、回复他们的问题，哪天批下来就告诉您。"], ["您不点头，什么都不会交", () => "她把每份材料准备好就停下。您看过、点了头，才会提交。"]],
    go: "看看真开一家要办什么，免费",
  },
};
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/><g class="wave"><path d="M15.500 9.200a4 4 0 0 1 0 5.600"/><path d="M18 6.700a7.500 7.500 0 0 1 0 10.600"/></g><path class="off" d="m16 9.500 5 5m0-5-5 5"/></svg>'.replace(/(\d)\.(\d)00/g, "$1.$2");

/** The page's own eight lines on the stage, in the languages a person wrote them in (scripts/i18n-own). Somebody in Berlin opens the English page and
 *  finds their own country's shop on it, with its sentence, its question and its button in German: the lines between those are German too, or the stage
 *  stands half in one language and half in another, and is nobody's (2026-12-29). Four languages have a shop and no file of their own there. */
const LINES = [T.en.sub, T.en.see, T.en.note, T.en.skip, T.en.w.copied, T.en.w.making, T.en.w.pic, T.en.w.film], FILE_OF = { ar: "ar", bn: "bn", da: "da", de: "de-DE", es: "es-419", "es-ES": "es-ES", fi: "fi", fil: "fil", fr: "fr-FR", hi: "hi-IN", id: "id-ID", it: "it-IT", ja: "ja-JP", ko: "ko-KR", nb: "nb", nl: "nl", pt: "pt-BR", sv: "sv", th: "th", tr: "tr", vi: "vi" };
const ZH8 = [T.zh.sub, T.zh.see, T.zh.note, T.zh.skip, T.zh.w.copied, T.zh.w.making, T.zh.w.pic, T.zh.w.film], FOUR = {
  pl: ["Każdy zna kogoś, kto tak mówi. Wpisz imię i wstrzymaj oddech.", "Obejrzyj film", "Dokumenty są przykładowe, ale mają prawdziwe nazwy. To, których potrzebuje lokal, zależy od adresu, a każdy urząd ma własne tempo. Imię zostaje na twoim ekranie.", "Pomiń", "Skopiowane. Teraz tylko wklej i wyślij.", "Chwileczkę…", "Zapisz obrazek", "Zapisz film"],
  ro: ["Toți știm pe cineva care tot zice asta. Scrie-i numele și ține-ți respirația.", "Vezi filmul", "Actele sunt modele, cu denumirile lor reale. De care are nevoie un local depinde de adresă, iar fiecare instituție are ritmul ei. Numele rămâne pe ecranul tău.", "Sari peste", "Copiat. Acum lipește și trimite.", "O clipă…", "Salvează imaginea", "Salvează filmul"],
  he: ["כולנו מכירים מישהו שתמיד אומר את זה. כתבו את השם ועצרו את הנשימה.", "לצפייה בסרטון", "המסמכים הם דוגמאות, בשמותיהם האמיתיים. אילו מהם עסק צריך תלוי בכתובת, ולכל רשות יש קצב משלה. השם נשאר על המסך שלכם.", "דילוג", "הועתק. נשאר רק להדביק ולשלוח.", "רק רגע…", "שמירת התמונה", "שמירת הסרטון"],
  ms: ["Semua orang kenal seseorang yang selalu cakap macam ni. Taip nama dia dan tahan nafas.", "Tonton filem", "Borang ini contoh, dengan nama sebenarnya. Borang yang diperlukan bergantung pada alamat kedai, dan setiap pejabat ada tempohnya sendiri. Nama itu kekal di skrin awak.", "Langkau", "Dah disalin. Tampal dan hantar kepada dia.", "Sekejap…", "Simpan gambar", "Simpan filem"],
};
export const somedayLines = (hant = x => x) => ({ zh: ZH8, "zh-TW": ZH8.map(hant), "zh-HK": ZH8.map(hant), ...Object.fromEntries(Object.entries(FILE_OF).map(([l, f]) => { const j = JSON.parse(readFileSync(`scripts/i18n-own/${f}.json`, "utf8")); return [l, LINES.map(s => { if (!j[s]) throw new Error(`scripts/i18n-own/${f}.json has no "${s}"`); return j[s]; })]; })), ...FOUR });
/** What the stage fetches when it's near the screen: the places, the words, and which clock belongs to which place (the inspector's own list). */
export const somedayGift = id => { const p = SOMEDAY.find(x => x.id === id), w = SAYS[p.l] || SAYS[p.l.split("-")[0]]; return { l: p.l, said: w.u, x: p.x, title: w.u.replace(/[.。।]$/, "") }; };
/** What the stage reads. The Traditional page is published in Traditional and turns nothing over itself (site/hant.js), so what it says there of a place, and the
 *  message sent to somebody who doesn't read the place's language, come both ways. */
export const somedayData = hant => { const zs = SOMEDAY.find(x => x.id === "cn").s.replace("去大理开客栈", "辞职开店"), zones = new Function("return (" + cutDecl(readFileSync("site/inspect.js", "utf8"), "ZONE").code + ")")(); return JSON.stringify({ places: SOMEDAY.map(p => ({ ...p, m: p.m[1] && hant(p.m[1]) !== p.m[1] ? [...p.m, hant(p.m[1])] : p.m, ...(SOMEDAY_GIFTS[p.id] ? { g: 1 } : {}) })), says: SAYS, lines: somedayLines(hant), z: [zs, hant(zs)], zones }) + "\n"; };
export const somedayAttrs = (lang, conv = x => x) => { const t = T[lang === "en" ? "en" : "zh"]; return `data-someday data-page="${lang}" data-l="${lang === "en" ? 0 : 1}" data-w='${JSON.stringify(Object.fromEntries(Object.entries(t.w).map(([k, v]) => [k, conv(v)]))).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "&#39;")}'`; };
/** The stage. tag: h1 on its own page, h2 on the home page. The sentence is the page's own until the visitor's country is known. */
export function somedayStage(lang, conv = x => x, tag = "h2") {
  const either = (s, k) => (lang === "en" ? `<span>${s}</span><span data-sd-k="${k}" translate="no" data-no-hant hidden></span>` : conv(s)), t = T[lang === "en" ? "en" : "zh"], p = SOMEDAY[lang === "en" ? 0 : 1], w = SAYS[lang === "en" ? "en" : lang === "zh" ? "zh" : "zh-TW"], own = 'translate="no" data-no-hant', broken = s => (s ? s.split("|").join("<wbr>") : "");
  return `<div class="smd-stage" data-sd-stage dir="ltr">
<canvas data-sd-3d aria-hidden="true"></canvas><canvas data-sd-2d role="img" tabindex="0" aria-label="${esc(conv(p.x))}"></canvas>
<div class="smd-say" data-sd-say><div class="smd-top"><p class="smd-from" data-sd-from ${own}>${w.u}</p><${tag} class="smd-line" id="sdH"><q data-sd-line lang="${p.l}" ${own}>${conv(p.k2 ? broken(p.k2) : p.x)}</q></${tag}><p class="smd-mean" data-sd-mean hidden></p><p class="smd-sub">${either(t.sub, 0)}</p></div>
<form class="smd-f" action="${lang === "en" ? "" : lang === "zh" ? "/zh" : "/zh-hant"}/start"><label for="sdN" data-sd-who ${own}>${w.w}</label><div class="smd-row"><input id="sdN" data-sd-name maxlength="24" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="${p.n}" ${own}><button class="smd-go" data-sd-go ${own}>${w.g}</button></div><div class="smd-where"><select id="sdP" data-sd-place aria-label="${conv(t.where)}" ${own}></select><button type="button" class="smd-see" data-sd-film data-close="${conv(t.close)}"><svg width="11" height="12" viewBox="0 0 22 24" aria-hidden="true"><path d="M3 2.6v18.8a1.4 1.4 0 0 0 2.1 1.2l15.6-9.4a1.4 1.4 0 0 0 0-2.4L5.1 1.4A1.4 1.4 0 0 0 3 2.6Z" fill="currentColor"/></svg>${either(t.see, 1)}</button></div></form></div>
<button type="button" class="smd-yes" data-sd-yes ${own} hidden></button><p class="smd-q" data-sd-q ${own} hidden></p>
<div class="smd-end" data-sd-end tabindex="-1" hidden></div>
<div class="smd-ctl"><button type="button" data-sd-skip>${either(t.skip, 3)}</button><button type="button" data-sd-sound aria-pressed="true" aria-label="${conv(t.sound)}">${ICON}</button></div>
<p class="smd-sr" role="status" aria-live="polite" data-sd-live></p>
</div>
<p class="smd-note">${either(t.note, 2)}</p>`;
}
/** The shops at night, twelve to a sheet, four across, in the order of the list (scripts/art/shops/pictures.cjs). A sheet is fetched when one of its shops is near the screen. */
const cell = i => `background-position:${(i % 4) / 3 * 100}% ${Math.floor(i % 12 / 4) / 2 * 100}%`.replace(/(\d+\.\d{3})\d+/g, "$1"), sheetOf = i => `--u:url(/img/shops/wall-${Math.floor(i / 12) + 1}.webp)`;
export function somedayBody(lang, conv = x => x, country = id => id, at = "") {
  const L = lang === "en" ? "en" : "zh", t = T[L], k = L === "zh" ? 1 : 0; if (!(fillSeconds() < 2)) throw new Error("/someday says the eight forms took under two seconds (site/img/fill/forms.json, ms)");
  return `<section class="smd" id="someday" data-sd-page${at ? ` data-at="${at}"` : ""} ${somedayAttrs(lang, conv)} aria-labelledby="sdH">
${somedayStage(lang, conv, "h1")}
</section>
<section class="gv-sec smdw" id="everybody" data-sd-wall><div class="gv-w"><h2>${conv(t.wallH)}</h2><p class="gv-lead smdw-p">${conv(t.wallP)}</p>
<ul>${SOMEDAY.map((p, i) => `<li style="${sheetOf(i)}"><button type="button" data-sd-at="${p.id}"><i style="${cell(i)}" aria-hidden="true"></i><span><b lang="${p.l}" dir="auto" translate="no" data-no-hant>${esc(p.x)}</b>${p.m[k] ? `<small>${esc(conv(p.m[k]))}</small>` : ""}<em>${esc(conv(country(p.id)))}</em></span></button></li>`).join("")}</ul></div></section>
<section class="gv-sec smdt" id="real"><div class="gv-w"><h2>${conv(t.realH)}</h2><ul>${t.real.map(([h, x]) => `<li><b>${conv(h)}</b>${conv(x())}</li>`).join("")}</ul><a class="gv-btn" href="${lang === "en" ? "" : lang === "zh" ? "/zh" : "/zh-hant"}/plan?from=someday" data-track="someday_real">${conv(t.go)}</a></div></section>`;
}
export { SOMEDAY, SAYS };
