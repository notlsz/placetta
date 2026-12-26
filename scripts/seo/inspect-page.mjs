/* /inspect: "You're the inspector." A restaurant kitchen a day, seven things wrong with it, one minute. Asked for on 2026-12-26: "Give
   placetta/odelia an instantly viral feature … like when instagram first came out", "native personalization", "they … can only be found
   in placetta". What makes people send it on:
   - everybody has eaten somewhere they wondered about, and nobody has been let into the kitchen;
   - it takes a minute, needs no account, and tomorrow's kitchen is another one, the same for everybody;
   - failing is the better story ("I gave it an A. There was a rat.");
   - the restaurant is named after what people where you live say when they shouldn't (scripts/seo/inspect-places.mjs), and everybody
     wants to see what the others say.
   What it is for: the sixteen things are real rules, each with the page it stands on, and some of them are paper: a permit that isn't on
   its wall closes a kitchen too, and that is the part Placetta does.
   Rules of this page: every rule names its page (RULES.src, read on 2026-12-26); the picture is a model and the restaurant isn't real, and
   the page says both; nothing anybody does here is sent anywhere but as a count.
   The kitchen: scripts/art/model/kitchen.py → site/img/inspect. The game: site/inspect.js. The look: site/inspect.css. */
import { readFileSync } from "node:fs";
import { PLACES } from "./inspect-places.mjs";

export const INSPECT_PATHS = { en: "/inspect", zh: "/zh/inspect", hant: "/zh-hant/inspect" };
export const INSPECT_META = {
  title: { en: "You're the inspector: one kitchen a day, seven things wrong", zh: "你是检查员：每天一间后厨，七处问题｜快哉" },
  said: { en: "Seven things are wrong in this kitchen. You have a minute.", zh: "这间后厨有七处问题，你有一分钟。" },
  desc: { en: "A restaurant kitchen a day with seven things wrong in it. Find them in a minute, close it or give it an A, and send it to a friend. Every one is a real rule.",
    zh: "每天一间餐馆后厨，藏着七处问题。一分钟内找出来，关掉它，或者给它打个 A，再发给朋友。每一处都是真实的规定。" },
};
const FDA = "https://www.fda.gov/food/fda-food-code/food-code-2022", EU = "https://eur-lex.europa.eu/eli/reg/2004/852", OSHA = n => `https://www.osha.gov/laws-regs/regulations/standardnumber/1910/${n}`;
const code = n => [`FDA Food Code ${n}`, FDA], eu = n => [`Regulation (EC) 852/2004, Annex II, ${n}`, EU];
/* at: what it is called when it's looked at; ok: what is said when it's looked at and nothing is wrong with it; bad, why: what is said when
   something is. rule: its page in the United States; eu: in the EU and the UK. */
export const RULES = {
  door: { at: ["The back door", "后门"], ok: ["The back door is shut.", "后门关好了。"], bad: ["The back door is propped open.", "后门敞着。"], why: ["Flies and rats use it too.", "苍蝇和老鼠也走这扇门。"], rule: code("6-202.15"), eu: eu("ch. IX, 4") },
  exit: { at: ["The way out", "出口"], ok: ["The way out is clear.", "出口畅通。"], bad: ["Boxes block the way out.", "纸箱堵住了出口。"], why: ["In a fire, that's the door everybody runs to.", "着火时，所有人都往这扇门跑。"], rule: ["OSHA 29 CFR 1910.37(a)(3)", OSHA("1910.37")] },
  sink: { at: ["The hand sink", "洗手池"], ok: ["The hand sink is clear, with soap and towels.", "洗手池空着，有洗手液和纸巾。"], bad: ["The hand sink is full of dishes.", "洗手池里堆满了碗碟。"], why: ["So nobody can wash their hands.", "也就是说，没人能洗手。"], rule: code("5-205.11"), eu: eu("ch. I, 4") },
  permit: { at: ["The permits on the wall", "墙上的许可证"], ok: ["Both permits are on the wall.", "两张许可证都挂着。"], bad: ["The health permit isn't on the wall.", "卫生许可证不在墙上。"], why: ["It has to hang where customers can see it.", "它必须挂在顾客看得见的地方。"], rule: code("8-304.11") },
  ext: { at: ["The fire extinguisher", "灭火器"], ok: ["The extinguisher is on its hook.", "灭火器在原位。"], bad: ["The fire extinguisher is gone.", "灭火器不见了。"], why: ["The sign is there. That won't put a fire out.", "牌子还在，可牌子灭不了火。"], rule: ["OSHA 29 CFR 1910.157(c)(1)", OSHA("1910.157")] },
  spray: { at: ["The rolls", "小面包"], ok: ["The rolls are fine.", "小面包没问题。"], bad: ["Cleaner is standing next to the bread.", "清洁剂就放在面包旁边。"], why: ["One squeeze and it's in the food.", "喷一下，就到食物里了。"], rule: code("7-201.11"), eu: eu("ch. I, 10") },
  chicken: { at: ["The cutting board", "砧板"], ok: ["Tomatoes and lettuce, and a clean knife.", "番茄和生菜，刀也干净。"], bad: ["Raw chicken is on the salad board.", "生鸡和沙拉菜放在同一块砧板上。"], why: ["Nothing on that board gets cooked afterwards.", "这块砧板上的菜，后面不会再下锅。"], rule: code("3-302.11"), eu: eu("ch. IX, 3") },
  drink: { at: ["The end of the table", "台面一角"], ok: ["Nothing wrong with the salad.", "沙拉没问题。"], bad: ["Somebody's iced coffee is on the prep table.", "备餐台上有员工的冰咖啡。"], why: ["Staff drink away from the food, or from a closed cup.", "员工喝东西要离开食物，或者用带盖的杯子。"], rule: code("2-401.11"), eu: eu("ch. IX, 3") },
  smoke: { at: ["By the forks", "叉子旁边"], ok: ["Clean forks.", "叉子很干净。"], bad: ["A cigarette is burning on the prep table.", "备餐台上有一支点着的烟。"], why: ["Ash falls where the food is.", "烟灰就落在食物边上。"], rule: code("2-401.11"), eu: eu("ch. IX, 3") },
  hat: { at: ["The cook at the table", "备餐的厨师"], ok: ["Hat, apron. Good.", "帽子、围裙都齐。"], bad: ["This cook has no hat on.", "这位厨师没戴帽子。"], why: ["Hair is held back from the food. The other cook knows.", "头发要收好，别掉进食物里。另一位厨师就做到了。"], rule: code("2-402.11"), eu: eu("ch. VIII, 1") },
  rat: { at: ["The floor", "地面"], ok: ["The floor is clean.", "地面干净。"], bad: ["That's a rat.", "那是一只老鼠。"], why: ["It isn't alone.", "它不会只有一只。"], rule: code("6-501.111"), eu: eu("ch. IX, 4") },
  cat: { at: ["On top of the refrigerator", "冰箱顶上"], ok: ["Nothing up there.", "上面什么都没有。"], bad: ["There's a cat on the refrigerator.", "冰箱上有只猫。"], why: ["She's lovely, and she can't be here.", "它很可爱，可它不能待在这儿。"], rule: code("6-501.115"), eu: eu("ch. IX, 4") },
  bin: { at: ["The bin", "垃圾桶"], ok: ["The bin has its lid on.", "垃圾桶盖着盖子。"], bad: ["The bin is overflowing, and its lid is on the floor.", "垃圾满出来了，盖子还在地上。"], why: ["This is what the rats come for.", "老鼠就是冲它来的。"], rule: code("5-501.113"), eu: eu("ch. VI, 2") },
  sack: { at: ["The dry goods", "干货架"], ok: ["Everything is off the floor.", "所有东西都离地。"], bad: ["A sack of rice is on the floor.", "一袋米放在地上。"], why: ["Food is kept six inches off it, 15 centimeters.", "食物至少要离地 15 厘米。"], rule: code("3-305.11"), eu: eu("ch. IX, 3") },
  fridge: { at: ["Inside the refrigerator", "冰箱里面"], ok: ["Raw meat at the bottom. Good.", "生肉放在最下层，对了。"], bad: ["Raw chicken is above the salads.", "生鸡放在沙拉上面。"], why: ["What drips, drips down.", "滴下来的，都往下落。"], rule: code("3-302.11"), eu: eu("ch. IX, 3") },
  temp: { at: ["The refrigerator's display", "冰箱温度"], ok: ["Cold enough.", "温度够低。"], bad: ["The refrigerator is too warm.", "冰箱温度太高。"], why: ["Cold food is kept at 41°F or below, 5°C.", "冷藏食物要保持在 5°C（41°F）或以下。"], rule: code("3-501.16"), eu: eu("ch. IX, 5") },
};
const T = {
  en: {
    h1: "You're the inspector.", lead: "This is the kitchen when they know you're coming. Walk in unannounced and seven things are wrong. You have a minute.", go: "Walk in", slow: "No clock", daily: "A new kitchen every day, the same for everybody.",
    art: "A restaurant kitchen, as an architect's model: a back door, a hand sink with two permits over it, a range under its hood, shelves, a glass refrigerator, dry goods, and a steel table where a cook is working.",
    mapH: "Every country has a word for it.", mapP: "The restaurant is named after what people say, wherever you are, when something isn't quite right and nobody will fix it. Press one to inspect it.",
    ruleH: "Sixteen things a kitchen gets wrong.", ruleP: "Seven of them are in each day's kitchen, and every one breaks a real rule. Read them after you've played.", ruleS: "Show all sixteen",
    endH: "Would yours pass?", endP: "The cat gets the laugh, but paper closes kitchens too: nobody may run one on a permit that has run out. Odelia gets each license and permit your store needs, and keeps them current.", endA: "See what yours needs, free", endB: "Make the sign for your register",
    own: "Not yours? Send it to whoever you just thought of.", say: "Would your kitchen pass? Seven things are wrong in this one, and you get a minute to find them.",
    more: "Show all 44", note: "A game by Placetta. The kitchen is a model, and neither the restaurant nor the inspection is real. The names are only sayings: a real restaurant that goes by one has nothing to do with this.", nojs: "Turn on JavaScript to play. The rules below read without it.",
  },
  zh: {
    h1: "你是检查员。", lead: "这是他们知道你要来时的样子。不打招呼直接进去，就有七处问题。你有一分钟。", go: "推门进去", slow: "不计时", daily: "每天换一间后厨，所有人看到的都一样。",
    art: "一间餐馆后厨的建筑模型：后门，洗手池和上方两张许可证，灶台与抽油烟机，层架，玻璃门冰箱，干货架，还有一张不锈钢备餐台，厨师正在干活。",
    mapH: "这句话，哪国都有。", mapP: "事情不太对、又没人想改的时候，当地人都会说一句话。餐馆就叫这个名字。点一个，去检查它。",
    ruleH: "后厨常犯的十六个错。", ruleP: "每天的后厨里藏着其中七个，每一个都违反一条真实的规定。玩过再看。", ruleS: "查看全部十六条",
    endH: "您的店能过关吗？", endP: "猫惹人笑，纸面上的问题却能关店：许可证过期，就不能营业。Odelia 为您的店办好每一张执照和许可，并让它们一直有效。", endA: "免费看看我的店需要什么", endB: "制作收银台旁的标牌",
    own: "不是您的店？发给您刚想到的那一家。", say: "你家后厨能过关吗？这一间有七处问题，给你一分钟找出来。",
    more: "查看全部 44 个", note: "快哉出品的小游戏。后厨是模型，餐馆和检查都是虚构的。店名只是一句口头禅，与任何同名的真实餐馆无关。", nojs: "请启用 JavaScript 来玩。下面的规定不需要它也能看。",
  },
};
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"), json = v => JSON.stringify(v).replace(/</g, "\\u003c");
export const KITCHEN = JSON.parse(readFileSync("scripts/seo/inspect-kitchen.json", "utf8"));
export const inspectRulesLd = l => Object.values(RULES).map(r => [r.bad[l === "zh" ? 1 : 0], `${r.why[l === "zh" ? 1 : 0]} ${r.rule[0]}.`]);

/** lang: the page's (en, zh, hant); conv: Traditional characters for /zh-hant. The places' own words are never converted: a mainland sign stays in the mainland's. */
export function inspectBody(l, lang = l, conv = x => x) {
  const k = l === "zh" ? 1 : 0, t = Object.fromEntries(Object.entries(T[l]).map(([w, v]) => [w, conv(v)])), K = KITCHEN, us = PLACES[k];
  const said = r => Object.fromEntries(["at", "ok", "bad", "why"].map(w => [w, conv(r[w][k])])), rules = Object.fromEntries(Object.entries(RULES).map(([id, r]) => [id, { ...said(r), rule: r.rule, eu: r.eu }]));
  return `<section class="ix" data-inspect data-l="${k}" data-page="${lang}" style="--r:${(K.w / K.h).toFixed(4)}"><div class="ix-in">
<div class="ix-tx"><p class="ix-friend" data-ix-friend hidden></p><h1>${t.h1}</h1><p class="gv-lead">${t.lead}</p>
<div class="ix-go" data-ix-go><button type="button" class="gv-btn" data-ix-start>${t.go}</button><button type="button" class="gv-btn gv-ghost" data-ix-slow>${t.slow}</button></div>
<p class="ix-day" data-ix-day>${t.daily}</p></div>
<div class="ix-run" data-ix-run hidden><p class="ix-clock"><b data-ix-clock role="timer">1:00</b><span data-ix-count aria-live="polite"></span></p><button type="button" class="ix-stop" data-ix-stop></button><p class="ix-said" data-ix-said role="status" aria-live="polite"></p></div>
<ol class="ix-found" data-ix-found></ol>
<div class="ix-end" data-ix-end tabindex="-1" hidden></div>
<div class="ix-stage" data-ix-stage dir="ltr"><div class="ix-room" data-ix-room style="aspect-ratio:${K.w}/${K.h}"><img class="ix-clean" src="/img/inspect/clean-1200.webp" srcset="/img/inspect/clean-1200.webp 1200w, /img/inspect/clean.webp ${K.w}w" sizes="(min-width:1024px) 66vw, 100vw" width="${K.w}" height="${K.h}" alt="${t.art}" fetchpriority="high" decoding="async" draggable="false"><div class="ix-wrong" data-ix-wrong aria-hidden="true"></div>${["sign", "exit", "temp"].map(w => `<b class="ix-w ix-w-${w}" data-w-at="${w}" aria-hidden="true" translate="no" data-no-hant>${w === "sign" ? esc(us.n) : w === "exit" ? esc(us.x) : k ? "3°C" : "38°F"}</b>`).join("")}<svg class="ix-ink" viewBox="0 0 ${K.w} ${K.h}" aria-hidden="true" data-ix-ink></svg></div></div>
</div><noscript><p class="gv-w">${t.nojs}</p></noscript>
<script type="application/json" data-ix-data>${json({ w: K.w, h: K.h, sheet: K.sheet, write: K.write, at: K.at, rules, places: PLACES.map(({ id, l, n, x, c, g, s, f }) => ({ id, l, n, x, c, g, s, f })) })}</script></section>
<section class="gv-sec ix-rep" data-ix-rep hidden><div class="gv-w"><h2></h2><ul></ul></div></section>
<section class="gv-sec pl ix-map" id="countries"><div class="gv-w"><div class="ix-head"><h2>${t.mapH}</h2><p>${t.mapP}</p></div>
<ul class="ix-signs" data-ix-signs>${PLACES.map(p => `<li><button type="button" data-ix-at="${p.id}"><b translate="no" data-no-hant lang="${p.l}"${/^(ar|he)$/.test(p.l) ? ' dir="rtl"' : ""}>${esc(p.n)}</b><span><i data-ix-cc="${p.id}"></i><em>${esc(conv(p.m[k]))}</em></span></button></li>`).join("")}</ul><p class="ix-more"><button type="button" class="gv-btn gv-ghost" data-ix-all>${t.more}</button></p></div></section>
<section class="gv-sec pl ix-last"><div class="gv-w"><div class="ix-card"><div><h2>${t.endH}</h2><p>${t.endP}</p></div><p class="ix-btns"><a class="gv-btn" href="${{ en: "", zh: "/zh", hant: "/zh-hant" }[lang]}/plan?kind=restaurant&amp;from=inspect" data-track="inspect_plan">${t.endA}</a><a class="gv-btn gv-ghost" href="${{ en: "/door", zh: "/zh/door", hant: "/zh-hant/door" }[lang]}" data-track="inspect_door">${t.endB}</a><button type="button" class="ix-own" data-ix-own data-say="${esc(t.say)}" hidden>${t.own}</button></p></div></div></section>
<section class="gv-sec pl ix-rules" id="rules"><div class="gv-w"><div class="ix-head"><h2>${t.ruleH}</h2><p>${t.ruleP}</p></div>
<details><summary class="gv-btn gv-ghost">${t.ruleS}</summary><ol>${Object.values(RULES).map(r => `<li><b>${conv(r.bad[k])}</b><span>${conv(r.why[k])}</span><a href="${r.rule[1]}" target="_blank" rel="noopener" lang="en">${r.rule[0]}</a></li>`).join("")}</ol></details><p class="ix-note">${t.note}</p></div></section>`;
}
