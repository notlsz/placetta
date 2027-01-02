/* placetta.com/run: running every store, for a chain (site/run.html). The founder, 2026-12-31: "Make it easy for businesses like
   portos bakery to standardize... so any dumbass can run it and not sacrifice quality... opening a new branch as easy as copy and
   paste... identify strengths of each store... rewards". Its words are here, so that a reader without scripts and a search engine
   have them; what moves is src/run/ui, put into each [data-rn] by src/site/run.tsx. Every figure about how well it works was
   measured and is in docs/RUN.md with how to measure it again; everything about a shop on the page is made up and says so. */
export const RUN_META = {
  title: "Run every store like your best one", titleZh: "让每家店都像最好的那家",
  desc: "Know tonight how many people walk into each store tomorrow, what to bake, who stands where and which store needs you. Training nobody has to read, and a new branch copied from your best one.",
};
/** How far off it was, on two real bakeries' public figures, each day guessed from the days before it only. */
export const TRIED = [["Kiel, Germany", "德国基尔", 730, 9.1, 13.6, 14.1], ["A village in France", "法国一个小镇", 365, 13.1, 18.0, 23.1]];
const PARTS = {
  en: [
    ["oven", "", "Anybody can run the oven.", "The tablet asks how many are on the shelf and says how many trays to bake. By noon it knows how the morning went, and the number moves by itself. Replayed on a real bakery's year, that lost 27% less to the bin and to empty shelves than baking what sold last week and a tenth more."],
    ["lineup", "", "Two minutes before|the doors open.", "Standing up, every day, the same few things in every store: who's coming, who stands where, what comes out first, one thing to practice, and who did something well. Nobody prepares it. Whoever runs the shift taps and reads."],
    ["school", "r-tint", "Nobody reads a binder.", "Half a minute at a time, on their own phone, in the language they think in. What they get wrong comes back tomorrow. What they know comes back in a month."],
    ["stores", "", "Six stores.|One thing each.", "Every morning you get the one thing worth doing in each store, what it comes to, and who in your own company already does it well."],
    ["paste", "r-field", "Copy your best store.|Paste it anywhere.", "What made the first one good goes along. What the new city asks for is counted, filled in, and waits for your signature."],
    ["guests", "", "Points are forgotten.|A scarf isn't.", "Every visit knits a line in the color of what they had. Your crew can give a gold one away, because they feel like it. No two are alike, and in each country it works the way people there already love."],
    ["eye", "", "The phone in your drawer can count.", "Put it over the door and it says how many walk in, hour by hour. This is the real counter, looking at this picture."],
    ["cost", "r-night", "Where a chain loses its money.", "Stores that open late, food nobody bought, people who leave. Set the numbers to yours."],
    ["yours", "", "Now yours.", "Drop a year of sales. In a few seconds you know tomorrow, and how close it would have been every day so far."],
    ["ask", "r-wall", "Start with one store.", "We set up one of yours first, on its own days. You see whether the number is right before you put it anywhere else."],
  ],
  zh: [
    ["oven", "", "谁都能管好烤炉。", "平板问一句货架上有几个，再告诉您烤几盘。到中午它已经知道上午卖得怎么样，数字自己会变。用一家真实面包店一年的小票重演，比“照上周再多一成”的做法，扔掉和卖断的损失少 27%。"],
    ["lineup", "", "开门前，|站着说两分钟。", "每天、每家店，都是同样的几件事：会来多少人、谁站哪里、先出什么、练一件事、昨天谁做得好。不用准备，当班的人点一下，念一句。"],
    ["school", "r-tint", "没人会去读手册。", "一次半分钟，用自己的手机，用自己习惯的语言。错了的明天再来，会了的一个月后再来。"],
    ["stores", "", "六家店，|每家一件事。", "每天早上，每家店只告诉您一件最值得做的事、值多少，以及公司里谁已经做得很好。"],
    ["paste", "r-field", "复制最好的店，|粘贴到下一座城市。", "让第一家店好的东西，全部跟着走。新城市要的执照，数好、填好，等您签字。"],
    ["guests", "", "积分会被忘掉，|围巾不会。", "每来一次，就按吃的东西的颜色织一行。员工想送谁金色的一行，就送谁。没有两条一样；在每个国家，用当地人本来就喜欢的方式。"],
    ["eye", "", "抽屉里的旧手机就会数人。", "放在门上方，它就能按小时告诉您进来多少人。下面这个就是真的计数器，正在看这幅画面。"],
    ["cost", "r-night", "连锁店的钱，|漏在哪里。", "晚开的店、没人买走的食物、离开的员工。把数字调成您的。"],
    ["yours", "", "换成您的。", "放进一年的销售数据。几秒钟后，您就知道明天，以及过去每一天它会猜得多准。"],
    ["ask", "r-wall", "先从一家店开始。", "先装好您的一家店，只用它自己的数据。数字准不准，您看过再决定要不要用到别的店。"],
  ],
};
export const runFaq = l => l === "zh" ? [
  ["客人的卡现在能用吗？", "能，用收银台旁的二维码。客人扫一下，点一下今天要了什么，围巾就长一行。不用装应用，也不问姓名和电话。有两样还没有做：放进 Apple 或 Google 钱包、LINE、KakaoTalk 或微信里的卡，以及由收银系统自动织上的卡。"],
  ["它会监视顾客或员工吗？", "不会。门上的手机只看到 128 × 72 个灰点，只留下进和出两个数字，没有脸、没有声音、没有名字。练习记录只留在本人的手机里，不给人排名。"],
  ["员工需要准备什么？", "口袋里的手机，加上开门前的两分钟。小游戏和开门前念的话都有英文、西班牙文和中文。玩一次不用注册。"],
  ["谁来做决定？", "您。它说会怎么做、为什么。订货、提交、付款、发送，没有您点头都不会发生。"],
  ["能接哪些收银系统？", "Square 和 Toast 可以直接连接，只读。其他系统拖入销售导出文件即可。"],
  ["明天的数字有多准？", `在两家真实面包店的公开数据上，平均每天差 ${TRIED[0][3]}% 和 ${TRIED[1][3]}%；照上周同一天猜，差 ${TRIED[0][4]}% 和 ${TRIED[1][4].toFixed(1)}%。新店的头四个月，照上周同一天猜也差不多准；如果您的店也是这样，页面会直说。`],
  ["多少钱？", "还没有正式发售。告诉我们有几家店，连接任何系统之前，会先书面给您每家店的价格。"],
  ["离开时，数据怎么办？", "都归您。每一天、每一次计数都能导出成文件带走，也可以一键删除。"],
] : [
  ["Do the guest cards work today?", "Yes, from a code by your register. A guest scans it, taps what they had, and their scarf gets a line longer. Nothing to install, and no name or number is asked. Two things aren't made yet: a card inside Apple or Google Wallet, LINE, KakaoTalk or WeChat, and a card your till fills in by itself."],
  ["Does it watch my guests or my crew?", "No. The phone over the door sees 128 by 72 gray dots and keeps two numbers, in and out. No faces, no voices, no names. Practice stays on the phone of whoever does it, and nobody is ranked."],
  ["What does my crew need?", "The phone in their pocket, and two minutes before the doors open. The games and the line-up are in English, Spanish and Chinese. Nobody signs up for anything to play one."],
  ["Who decides?", "You do. It says what it would do and why. Nothing is ordered, filed, paid or sent without your yes."],
  ["Which tills does it read?", "Square and Toast connect, read only. From any other one, drop in its sales export."],
  ["How close is tomorrow's number?", `On two real bakeries' public figures it was off by ${TRIED[0][3]}% and ${TRIED[1][3]}% a day on average. Guessing from the same day last week was off by ${TRIED[0][4]}% and ${TRIED[1][4].toFixed(1)}%. In a store's first four months, the same day last week did about as well. The page tells you when that is true of yours.`],
  ["What does it cost?", "It isn't on sale yet. Tell us how many stores you have and you get a price for each in writing before anything is connected."],
  ["What happens to our data if we leave?", "It's yours. Every day and every count comes out as a file, and one press deletes them."],
];
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function runBody(l) {
  const zh = l === "zh", id = k => (zh ? `${k}-zh` : k), pct = n => `${n.toFixed(1)}%`;
  return `<div class="rn" data-rn-page>
<section class="rn-sec0"><div data-rn="hero" class="rn-first"><div class="rn-hero"><div class="rn-scene"><div class="rn-still" aria-hidden="true"><img src="/img/run/front.webp" srcset="/img/run/front-m.webp 880w, /img/run/front.webp 1760w" sizes="(max-width:719px) 117vw, 64vw" width="1760" height="1094" alt="" fetchpriority="high"><img src="/img/run/awning.webp" srcset="/img/run/awning-m.webp 880w, /img/run/awning.webp 1760w" sizes="(max-width:719px) 117vw, 64vw" width="1760" height="1094" alt=""></div>
<div class="rn-say"><h1>${zh ? "明天，<br>有 5,933 人进店。" : "Tomorrow, 5,933 people walk in."}</h1><p class="rn-rng">${zh ? "今晚就知道，面团、人手和盒子都备得刚好。" : "You know it tonight, so the dough, the crew and the boxes are ready."}</p><div class="rn-go"><a class="rn-btn" href="#${id("yours")}">${zh ? "用您自己的销售试试" : "Try it on your own sales"}</a><a class="rn-btn r-two" href="#${id("ask")}">${zh ? "装进您的门店" : "Get it in your stores"}</a></div></div></div><div class="rn-under"><div class="rn-wait"></div></div></div></div></section>
<section class="rn-sec rn-close"><div class="rn-w"><div class="rn-proof"><h2>${zh ? "它在两家真实的面包店上试过。" : "We tried it on two real bakeries."}</h2>
<table><thead><tr><th scope="col">${zh ? "平均每天差多少" : "How far off, a day"}</th>${TRIED.map(t => `<th scope="col">${zh ? t[1] : t[0]}</th>`).join("")}</tr></thead><tbody>
<tr class="r-us"><th scope="row">${zh ? "它" : "This"}</th>${TRIED.map(t => `<td>${pct(t[3])}</td>`).join("")}</tr>
<tr><th scope="row">${zh ? "照上周同一天" : "The same day last week"}</th>${TRIED.map(t => `<td>${pct(t[4])}</td>`).join("")}</tr>
<tr><th scope="row">${zh ? "最近四个同星期几的平均" : "The average of the last four"}</th>${TRIED.map(t => `<td>${pct(t[5])}</td>`).join("")}</tr></tbody></table>
<p class="r-fine">${zh ? `每一天都只用之前的日子去猜：分别是最近 ${TRIED[0][2]} 天和 ${TRIED[1][2]} 天，数据均为公开发布。它们不是我们的客户。` : `Each day guessed from the days before it only: the last ${TRIED[0][2]} days of one and ${TRIED[1][2]} of the other, from figures anybody can download. Neither is a customer of ours.`}</p></div></div></section>
${PARTS[l].map(([k, c, h, p]) => `<section class="rn-sec${c ? " " + c : ""}" id="${id(k)}"><div class="rn-w"><div class="rn-hd"><h2>${esc(h).replace("|", "<br>")}</h2><p>${esc(p)}</p></div><div data-rn="${k}"></div></div></section>`).join("\n")}
<section class="rn-sec" id="${id("faq")}"><div class="rn-w"><div class="rn-fq">${runFaq(l).map(([q, a]) => `<div><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join("")}</div></div></section>
</div>`;
}
