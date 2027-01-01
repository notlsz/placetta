/* Two pages for people the home page isn't written for (2026-12-31), each in English and both Chinese scripts, opened from ads and links, not from the menu.

   The founder, 2026-12-30: "the next group doesnt even know a solution exists. so you stop leading with the mechanism, and start by describing their pain better than
   they can describe it themselves", and then "people who dont realize they have a problem (open with a story, secret, identity that wakes up a desire already sitting
   inside them. before cars, everyone thought they wanted faster horses.)" The four kinds of reader are Eugene Schwartz's (Breakthrough Advertising, 1966).

     stuck   /stuck       knows the pain and no way out. A waiting room: the sign calls numbers while they read their own year back, and at last it calls theirs. Only
                          then is there a way, and only after that its name.
     empty   /empty-shop  knows of nothing to want. A dark shop, and a hand on the glass that sees it open. No product until the last screen.

   No reader is told a number that isn't counted: COUNTED is held against the plans and the forms by scripts/hold-test.mjs ("count"). The script is site/readers.js, the
   styles site/readers.css; without a script both pages are read from top to bottom. */

export const COUNTED = { stuck: { filings: 13, phone: 15 }, empty: { filings: 15, agencies: 11 } };

export const READERS = {
  stuck: {
    paths: { en: "/stuck", zh: "/zh/stuck", hant: "/zh-hant/stuck" }, first: "2026-12-31",
    title: { en: "Everything's ready except the paper | Placetta", zh: "万事俱备，只欠那张纸｜快哉" }, said: { en: "Everything's ready except the paper.", zh: "万事俱备，只欠那张纸。" },
    desc: { en: "The sign is still in its box. Window 4 says that's window 9. If you're waiting on permits to open, this page is about you, and so is the way out.", zh: "招牌还在箱子里。4 号窗口说归 9 号窗口。如果您正在等许可开业，这一页写的就是您，也写了怎么走出来。" },
  },
  empty: {
    paths: { en: "/empty-shop", zh: "/zh/empty-shop", hant: "/zh-hant/empty-shop" }, first: "2026-12-31",
    title: { en: "You know the one: the empty shop you keep walking past | Placetta", zh: "您知道是哪一家：您总会路过的那间空铺子｜快哉" }, said: { en: "You know the one.", zh: "您知道是哪一家。" },
    desc: { en: "The empty shop. You've slowed down in front of it, and once you looked in. In your head the counter's already on the left. Look again.", zh: "那间空铺子。您在它门口放慢过脚步，有一次还往里看了。在您心里，柜台早就摆在左边。再看一眼。" },
  },
};

const STUCK = {
  en: {
    now: "Now serving", h: "Everything's ready except the paper.", sub: "Your number is B 087. Have a seat.", ticket: ["Please take a seat", "46 people ahead of you"],
    lines: [["041", "The sign's been paid for since August. It's in the back, still in its box. Putting it up needs a permit too."], ["046", "You know the hold music by heart. Last week you caught yourself humming it."], ["052", "Window 4 says that's window 9. Window 9 is at lunch."],
      ["057", "The health department wants the floor plan the building department has. The building department wants a letter from the health department."], ["063", "You typed for an hour. The PDF doesn't save."], ["070", "Your mother asks when you open. You say soon. You said soon in the spring."],
      ["078", "The rent went out on the first. Nobody has ever told the rent to come back tomorrow."], ["086", "And at two in the morning you wonder if everyone else knows how to do this, and it's only you who doesn't."]],
    end: "They don't.", p: ["Opening one coffee shop in Los Angeles takes thirteen filings. Its forms ask for your phone number fifteen times, because the offices that want it don't talk to each other.", "All they have in common is you, carrying the papers from one to the next."], down: "You can put them down.",
    way: "There's another way to do this. You answer each question once. Odelia fills in every form from that, and stops. You read one and say yes, and that yes sends the next one on its way, until your lights come on.", name: "It's called the Yesfall.",
    go: "See what's left on mine", see: "Watch one fall", note: "The window numbers are made up. The thirteen filings and the fifteen phone numbers aren't: we counted them on the agencies' own forms. The film is a rendering.",
  },
  zh: {
    now: "现在叫号", h: "万事俱备，只欠那张纸。", sub: "您是 B 087 号。请坐。", ticket: ["请坐", "前面还有 46 位"],
    lines: [["041", "招牌的钱八月就付清了，还在后面的箱子里躺着。挂它，也要办许可。"], ["046", "等待音乐您已经会背了。上周，您发现自己在哼它。"], ["052", "4 号窗口说，这归 9 号窗口管。9 号窗口去吃午饭了。"],
      ["057", "卫生部门要的平面图，在建筑部门手里。建筑部门要的那封信，得卫生部门来开。"], ["063", "您填了一个小时。这份 PDF 存不了。"], ["070", "妈妈问您什么时候开业。您说快了。开春的时候，您也说快了。"],
      ["078", "房租一号就扣了。从来没有人让房租明天再来。"], ["086", "凌晨两点，您会想：是不是别人都知道怎么办，只有您不知道。"]],
    end: "别人也不知道。", p: ["在洛杉矶开一家咖啡店，要办 13 项申报。同一个电话号码，表格会问您 15 遍，因为要它的那些部门，彼此不通气。", "它们唯一的共同点就是您：拿着文件，从这一家跑到下一家。"], down: "现在可以\u200b放下了。",
    way: "还有另一种办法。每个问题，您只答一次。Odelia 用它填好每一张表，然后停下来等您。您看一张，点个头，这个“同意”就把下一张送上路，直到您的灯亮起来。", name: "它叫关关过。",
    go: "看看我还差哪些", see: "看一遍怎么过", note: "窗口号码是编的。13 项申报和 15 遍电话号码不是：是我们在各机构自己的表格上一个一个数出来的。影片是效果图。",
  },
};

const EMPTY = {
  en: {
    h: "You know the one.", look: "Look in", sign: "For lease", pic: "An empty shop at dusk, its lights off and a sign in the window. Rendering.",
    lines: [["dark", "The empty shop. You've walked past it a hundred times, and you slowed down for about sixty of them."], ["dark", "Once you looked in. Hands up, forehead on the glass."], ["some", "An old counter, a dead plant, somebody else's calendar. In your head you'd cleared it all out in four seconds."],
      ["most", "Counter on the left. The lamp from your aunt's. You'd picked the song before you picked the cups."], ["dark", "Then the light changed, and you walked on. You've never told anyone."], ["dark", "Other people look at an empty shop and see an empty shop. It's never been empty to you."],
      ["dark", "Before there were cars, people asked for a faster horse. You've been asking for a better job."], ["open", "It was never about the job. You want to turn a key at seven in the morning, and have it be your door."],
      ["shut", "You've done the money in your head. You've done it more than once. What nobody ever told you is how many papers there are. For a coffee shop in San Francisco it's fifteen, from eleven agencies."], ["open", "That's all it is. A number. And numbers run out."]],
    endH: "You don't have to quit anything today.", end: "Just find out what yours would take. It's free, there's no card, and nobody will know you looked.", go: "Show me my number", see: "See how fifteen become one yes",
    note: "The shop is a rendering. The fifteen filings are a San Francisco coffee shop's, from each agency's own page; yours depend on its address.",
  },
  zh: {
    h: "您知道是哪一家。", look: "看一眼", sign: "旺铺招租", pic: "黄昏里一间关着灯的空铺子，窗上贴着招租。效果图。",
    lines: [["dark", "那间空铺子。您从它门口走过上百次，有六十来次放慢了脚步。"], ["dark", "有一次您往里看了。两手挡着光，额头贴在玻璃上。"], ["some", "一张旧柜台，一盆枯了的花，别人留下的日历。在您脑子里，四秒钟就清空了。"],
      ["most", "柜台放左边。灯用姑姑家那一盏。杯子还没挑，歌已经选好了。"], ["dark", "然后绿灯亮了，您接着往前走。这件事，您没跟任何人说过。"], ["dark", "别人看见一间空铺子，就是一间空铺子。在您眼里，它从来不空。"],
      ["dark", "没有汽车的时候，人们想要的是一匹更快的马。您一直想要的，是一份更好的工作。"], ["open", "其实从来不是工作的事。您想在早上七点转动一把钥匙，而那扇门是您自己的。"],
      ["shut", "账您心里算过，还不止一次。可从来没有人告诉您，要办多少手续。在旧金山开一家咖啡店，是 15 项，找 11 个部门。"], ["open", "就这么回事：一个数字。而数字，是数得完的。"]],
    endH: "今天不用辞职。", end: "先看看您那家要办几项。免费，不用绑卡，也没人会知道您来看过。", go: "看看我的数字", see: "看十五项怎么变成点一次头",
    note: "铺子是效果图。这 15 项是旧金山一家咖啡店要办的，出自各机构自己的网页；您要办哪些，取决于您的地址。",
  },
};

const x = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const at = lang => (lang === "en" ? "" : lang === "zh" ? "/zh" : "/zh-hant");
const plan = (lang, from) => `/plan?from=${from}${lang === "en" ? "" : "&amp;lang=zh"}`;
const two = (a, b) => `<div class="rd-go"><a class="rd-b" href="${a[0]}" data-track="${a[1]}">${x(a[2])}</a><a class="rd-b2" href="${b[0]}" data-track="${b[1]}">${x(b[2])}</a></div>`;
const said = (t, conv) => JSON.parse(conv(JSON.stringify(t)));
const pic = (name, alt, more = "") => `<source srcset="/media/plan/${name}.avif" type="image/avif"><img src="/media/plan/${name}.jpg" width="1200" height="1600" alt="${x(alt)}"${more} draggable="false">`;

function stuck(lang, conv) {
  const t = said(STUCK[lang === "en" ? "en" : "zh"], conv), ticket = more => `<div class="sk-tk"${more} aria-hidden="true"><b>B 087</b><i>${x(t.ticket[0])}</i><i>${x(t.ticket[1])}</i></div>`;
  return `<section class="sk" data-sk aria-labelledby="skH">
<div class="sk-led" data-sk-led data-w="${x(t.now)}" role="img" aria-label="${x(t.now)} B 041"><span aria-hidden="true">${x(t.now)}</span><canvas aria-hidden="true"></canvas></div>
<div class="sk-in"><div class="sk-hd"><div><h1 id="skH">${x(t.h)}</h1><p class="sk-sub">${x(t.sub)}</p></div>${ticket("")}</div>
<ol>${t.lines.map(([n, s]) => `<li data-n="${n}"><p>${x(s)}</p></li>`).join("")}</ol>
<div class="sk-end" data-n="087"><h2>${x(t.end)}</h2>${t.p.map(s => `<p>${x(s)}</p>`).join("")}<div class="sk-dw"><p class="sk-dn" data-sk-down>${x(t.down)}</p>${ticket(" data-sk-ticket")}</div></div></div>
</section>
<section class="sk-way" aria-labelledby="skN"><div class="sk-f"><video muted playsinline loop preload="none" poster="/img/fall/line.avif" width="1280" height="720" data-sk-film><source src="/media/yesfall.webm" type='video/webm; codecs="av01.0.05M.08"'><source src="/media/yesfall.mp4" type="video/mp4"></video></div>
<div class="sk-wy"><p>${x(t.way)}</p><h2 id="skN">${x(t.name)}</h2>${two([plan(lang, "stuck"), "stuck_plan", t.go], [`${at(lang) || "/"}#yesfall`, "stuck_yesfall", t.see])}<p class="rd-n">${x(t.note)}</p></div></section>`;
}

function empty(lang, conv) {
  const t = said(EMPTY[lang === "en" ? "en" : "zh"], conv);
  return `<section class="es" data-es aria-labelledby="esH">
<div class="es-p" data-es-stage><picture>${pic("shop-cafe", "")}</picture><div class="es-d" data-es-dark><picture>${pic("shop-dark", t.pic, ' fetchpriority="high"')}</picture><b class="es-s" aria-hidden="true">${x(t.sign)}</b></div><picture class="es-w" data-es-paper>${pic("shop-shut", "", ' loading="lazy"')}</picture><button type="button" class="es-l" data-es-look>${x(t.look)}</button></div>
<div class="es-t"><h1 id="esH">${x(t.h)}</h1>${t.lines.map(([s, p]) => `<div class="es-q" data-s="${s}"><p>${x(p)}</p></div>`).join("")}
<div class="es-e" data-s="open"><h2>${x(t.endH)}</h2><p>${x(t.end)}</p>${two([plan(lang, "empty-shop"), "empty_plan", t.go], [`${at(lang) || "/"}#yesfall`, "empty_yesfall", t.see])}<p class="rd-n">${x(t.note)}</p></div></div>
</section>`;
}

// a number, or a word in Latin letters, stays with what it belongs to ("9 号窗口", "这份 PDF"), wherever a Chinese line ends
export const readerBody = (id, lang, conv) => { const h = (id === "stuck" ? stuck : empty)(lang, conv); return lang === "zh" ? h.replace(/([A-Za-z0-9]) (?=[\u4e00-\u9fff])|([\u4e00-\u9fff]) (?=[A-Za-z0-9])/g, "$1$2\u00a0") : h; };
