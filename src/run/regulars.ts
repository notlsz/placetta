/* A chain's regulars, and the card they have (docs/CARDS.md; the guest's page is src/site/card.ts). Nobody collects points here. A guest has a small animal and a scarf, and every time they come the scarf
   gets a line longer, in the color of what they had: after a winter it is the only one of its kind, because nobody else ate
   exactly that. It is their card, their picture to show people, and what the shop knows them by. Two kinds of line can't be
   bought: a gold one, when somebody behind the counter gave them something because they felt like it (everybody on a crew has one
   thing a shift to give away, and no reason is asked), and a white one for somebody they brought.

   What a scarf is worth, and how it is given, is different in every country, because what brings people back is: each country
   here starts from what already works there, with who it was and how many people it was, read on the day written beside it. The
   arithmetic (`cost`) says what all of it gives away, as a share of what comes in, before anybody switches it on.
   Pure (scripts/run-test.ts). */
import { B, type Bi } from "../bi";
import { dice, GOLD, seedOf, WHITE } from "./look";
import type { Plan as CardPlan } from "../../supabase/functions/_shared/cards.ts";

/** One line of a scarf: what they had, in its color, or a gift. */
export type Line = { c: string; /** what it was */ id?: string; on: string; kind: "had" | "gold" | "white" };
export { GOLD, WHITE };
/** The scarf as it hangs: lines as they came, each as thick as the thing was big. Two visits in one day are one line of two colors. */
export const knit = (l: Line[]) => l.map(x => ({ c: x.kind === "gold" ? GOLD : x.kind === "white" ? WHITE : x.c, w: x.kind === "had" ? 1 : .6 }));
/** Which of the ten animals somebody is: by their card, so it never changes. */
export const animalOf = (card: string) => seedOf(card) % 10;

export type Way = "tenth" | "set" | "cash" | "ahead" | "bring" | "levels" | "coupon";
/** How a country's card works. `at`: the lines at which something happens. */
export type Plan = { way: Way; at: number[]; /** what is given, in the country's own habit */ gives: Bi; how: Bi; /** where it would live: what people there already have open. Today it is a page behind the code by the register */ lives: Bi };
export type Land = { iso: string; name: Bi; plan: Plan; /** the card as it is handed out there, in the country's own language, for its owner to change (_shared/cards.ts) */ card: CardPlan; /** who does this best there, and the number that says so */ proof: { who: Bi; number: string; what: Bi; url: string; read: string } | null };
const r = "2026-12-31";
export const LANDS: Land[] = [
  { iso: "us", name: B("United States", "美国"), plan: { way: "levels", at: [5, 12, 30], gives: B("Something small at 5 lines, anything on the shelf at 12, one for the whole table at 30", "5 行送小食，12 行任选一件，30 行请全桌"), how: B("Three lengths, so the next one is never far off. And when its first line is a year old, the scarf has a birthday.", "三个长度，下一份总是不远。第一行满一年那天，围巾也过生日。"), lives: B("Apple or Google Wallet", "Apple 或 Google 钱包") }, card: { way: "count", at: [5, 12, 30], gives: ["a small treat", "anything on the shelf", "one for the whole table"], bring: "one for each of you", year: "something for its birthday" },
    proof: { who: B("Starbucks Rewards", "星巴克星享"), number: "35.5M", what: B("active members in the US, rebuilt into three levels in March 2026", "美国活跃会员，2026 年 3 月改为三个等级"), url: "https://joy.so/blog/starbucks-loyalty-program/", read: r } },
  { iso: "gb", name: B("United Kingdom", "英国"), plan: { way: "tenth", at: [9], gives: B("The tenth is free", "第十份免费"), how: B("Nine lines, then one on the house. Nothing to work out, which is why it works.", "九行之后送一份。不用算，所以好用。"), lives: B("Apple or Google Wallet", "Apple 或 Google 钱包") }, card: { way: "count", at: [9], gives: ["the tenth on us"], year: "something for its birthday" },
    proof: { who: B("Greggs", "Greggs 面包店"), number: "31%", what: B("of everything it rang up in early 2026 had the app scanned: nine stamps, then one free", "2026 年上半年的交易扫了会员码：九个印章换一份"), url: "https://bakeryinfo.co.uk/finance/greggs-remains-go-to-destination-for-food-to-go-as-profits-soar-in-h1-2026/721838.article", read: r } },
  { iso: "kr", name: B("South Korea", "韩国"), plan: { way: "set", at: [17], gives: B("This season's own object, made once", "本季限定的一件东西，只做一次"), how: B("Seventeen lines in a season, some of them in the season's own colors, for a thing nobody can buy. You make the thing; the card counts.", "一季十七行，其中几行要用当季的颜色，换一件买不到的东西。东西您来做，卡来数。"), lives: B("KakaoTalk", "KakaoTalk") }, card: { way: "season", at: [17], gives: ["이번 시즌에만 있는 선물"], bring: "두 분께 하나씩" },
    proof: { who: B("Starbucks Korea's e-Frequency", "韩国星巴克 e-Frequency"), number: "17", what: B("drinks, three of them special, for a gift of the season: twice a year, and people queue online for it", "杯饮品，其中三杯为指定款，换当季礼品：一年两次，线上都要排队"), url: "https://mbiz.heraldcorp.com/article/10917108", read: r } },
  { iso: "jp", name: B("Japan", "日本"), plan: { way: "levels", at: [5, 10, 20], gives: B("Something at 5, 10 and 20 lines, and no points", "5、10、20 行各有一份，不给积分"), how: B("Everyone there has five kinds of points already, so this gives none. Every line says which of your stores it was knitted in, like a stamp from each.", "那里人人已有五种积分，所以这里不给。每一行都写着是在您哪家店织的，像在每家店盖了个章。"), lives: B("LINE", "LINE") }, card: { way: "count", at: [5, 10, 20], gives: ["小さなお菓子をひとつ", "お好きなものをひとつ", "季節の詰め合わせ"], bring: "おふたりにひとつずつ" },
    proof: { who: B("Rakuten Points", "乐天积分"), number: "58.8%", what: B("of people asked in July 2026 use it; five programs are in everybody's pocket, so nobody wants a sixth", "2026 年 7 月受访者在用；人人口袋里已有五种积分，没人想要第六种"), url: "https://netshop.impress.co.jp/n/2026/10/02/16731", read: r } },
  { iso: "tw", name: B("Taiwan", "台湾"), plan: { way: "ahead", at: [10], gives: B("One at 10 lines, kept for them until they want it", "满 10 行送一份，替他们留着，想拿再拿"), how: B("It hangs on the scarf and never runs out, and they pick it up in any of your stores. Paying ahead for ten, as they do there, isn't in it yet.", "它挂在围巾上，不会过期，任何一家分店都能拿。像当地那样先付十份再慢慢取，目前还没有做。"), lives: B("LINE", "LINE") }, card: { way: "count", at: [10], gives: ["寄在這裡的一份，隨時來拿"], bring: "兩個人各一份" },
    proof: { who: B("7-ELEVEN's buy-ahead", "7-ELEVEN 行動隨時取"), number: "2x", what: B("as many visits from members who buy ahead and pick up later; more than 8 million pickups so far", "提前购买、到店领取的会员，到店次数多出一倍以上；至今超过 800 万人次"), url: "https://udn.com/news/story/7241/9659894", read: r } },
  { iso: "cn", name: B("China", "中国大陆"), plan: { way: "bring", at: [3, 8, 20], gives: B("Bring somebody and you both get one", "带朋友来，两个人都有一份"), how: B("A white line for whoever they bring, and one on the house for both of them. And something at 3, 8 and 20 lines.", "带来一位，长一行白线，两个人各送一份。满 3、8、20 行也各有一份。"), lives: B("a WeChat mini program", "微信小程序") }, card: { way: "count", at: [3, 8, 20], gives: ["一份小点心", "任选一件", "请全桌的人"], bring: "两个人各一份" },
    proof: { who: B("Mixue", "蜜雪冰城"), number: "500M", what: B("members by August 2026", "会员，2026 年 8 月"), url: "https://www.itiger.com/news/1138334197", read: r } },
  { iso: "mx", name: B("Mexico", "墨西哥"), plan: { way: "cash", at: [1, 5, 12], gives: B("Something on the very first visit, then at 5 and 12 lines", "第一次来就有，满 5、12 行再有"), how: B("It has to pay the same day, so the first line already does. No app, and no number to read out at the till.", "要当天就见效，所以第一行就有。不用装应用，也不用在收银台报手机号。"), lives: B("WhatsApp", "WhatsApp") }, card: { way: "count", at: [1, 5, 12], gives: ["un detalle dulce, hoy mismo", "lo que quieras del mostrador", "uno para ti y otro para llevar"], bring: "uno para cada quien" },
    proof: { who: B("Spin Premia, at OXXO", "OXXO 的 Spin Premia"), number: "52.1%", what: B("of everything OXXO sells in Mexico goes with points: 30 million active people", "OXXO 墨西哥销售额与积分有关：3000 万活跃用户"), url: "https://www.merca20.com/femsa-transforma-la-estrategia-de-oxxo-tras-llegar-a-25-mil-tiendas-en-mexico-comida-preparada-precios-accesibles-y-spin-son-parte-de-sus-4-pilares/", read: r } },
  { iso: "de", name: B("Germany", "德国"), plan: { way: "coupon", at: [1], gives: B("Once a week, their usual for less", "每周一次，常点的那样有优惠"), how: B("One a week, for what their own scarf says they have most. What is kept about them is on the page, and so is the button that deletes it.", "每周一张，给的就是围巾上最多的那一样。存了什么，页面上写着；删除的按钮也在那里。"), lives: B("the phone's wallet", "手机钱包") }, card: { way: "week", at: [], gives: ["Ihr Übliches zum halben Preis"] },
    proof: { who: B("PAYBACK", "PAYBACK 积分"), number: "35M", what: B("active people in Germany, with one card or app at more than 700 partners", "德国活跃用户，一张卡或一个应用通用 700 多家商户"), url: "https://www.payback.group/en/press/press-releases/detail/balance-sheet-payback-achieves-new-user-and-collection-record", read: r } },
  { iso: "ca", name: B("Canada", "加拿大"), plan: { way: "levels", at: [4, 8, 16], gives: B("Something small after 4 lines, then at 8 and 16", "4 行就有一份小的，8 行、16 行再有"), how: B("Small and soon beats large and someday. Nothing is drawn by lot: a prize by chance for buying something is a lottery.", "小而快，胜过大而远。不抽奖：买了东西才能抽的奖，就是彩票。"), lives: B("Apple or Google Wallet, in English and French", "Apple 或 Google 钱包，英文和法文") }, card: { way: "count", at: [4, 8, 16], gives: ["a small treat", "anything on the shelf", "one for the whole table"], bring: "one for each of you" },
    proof: { who: B("Food and coffee programs", "餐饮与咖啡会员"), number: "8 of 10", what: B("of the programs Canadians like best in 2026 are fast food or coffee, up from one in 2024", "2026 年加拿大人最喜欢的会员计划来自快餐或咖啡，2024 年只有一个"), url: "https://www.newswire.ca/news-releases/loyaut-2026-the-restaurant-industry-tops-canada-s-loyalty-programs-885610809.html", read: r } },
];
/** Everywhere else starts with the plain one, and says that nobody has looked yet. */
export const PLAIN: Plan = { way: "tenth", at: [9], gives: B("The tenth is free", "第十份免费"), how: B("Nine lines, then one on the house, until we have looked at what works there.", "九行之后送一份，等我们弄清当地什么最管用。"), lives: B("the phone's wallet", "手机钱包") };
export const PLAIN_CARD: CardPlan = { way: "count", at: [9], gives: ["the tenth on us"], bring: "one for each of you" };
/** What a store there starts with. A season's own card runs from today to the end of the season it is in. */
export function cardFor(iso: string | undefined, today: string): CardPlan { const p = landOf(iso ?? "")?.card ?? PLAIN_CARD; if (p.way !== "season") return { ...p }; const y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7)), end = [2, 5, 8, 11].find(x => x >= m), to = end ? new Date(Date.UTC(y, end, 0)).toISOString().slice(0, 10) : new Date(Date.UTC(y + 1, 2, 0)).toISOString().slice(0, 10); return { ...p, from: today, to: to > today ? to : new Date(Date.parse(today) + 90 * 864e5).toISOString().slice(0, 10) }; }
export const landOf = (iso: string): Land | null => LANDS.find(l => l.iso === iso) ?? null;

/** How long until something happens, and what it was last. */
export function next(p: Plan, lines: number): { at: number; left: number } { const top = p.at[p.at.length - 1], k = p.at.find(a => a > lines % top || a === top)!, round = Math.floor(lines / top) * top, at = round + (k > lines % top ? k : top); return { at, left: at - lines }; }
export const happensAt = (p: Plan, lines: number) => { const top = p.at[p.at.length - 1]; return lines > 0 && p.at.some(a => lines % top === a % top); };

/** What it gives away, as a share of what the regulars bring in: what is given costs what it costs to make, not its price.
 *  `gifts`: what each of `at` costs to make. `crew`: things the crew gives away in a week, for the whole shop. */
export function cost(p: Plan, o: { ticket: number; gifts: number[]; crew?: { week: number; each: number; sales: number } }): number { const top = p.at[p.at.length - 1], given = p.at.reduce((s, _, i) => s + (o.gifts[i] ?? o.gifts[o.gifts.length - 1] ?? 0), 0); return given / (top * o.ticket) + (o.crew ? o.crew.week * o.crew.each / Math.max(1, o.crew.sales) : 0); }

/** Somebody's winter, made up, to show what one looks like. */
export function sampleScarf(mix: { id: string; c: string; share: number }[], who: string, lines: number, from = "2026-09-01"): Line[] {
  const d = dice(seedOf(who)), likes = mix.map(m => ({ ...m, share: m.share * (.2 + d() ** 2 * 3) })), all = likes.reduce((s, m) => s + m.share, 0), out: Line[] = []; let t = Date.parse(from + "T00:00:00Z");
  for (let i = 0; i < lines; i++) { let v = d() * all; const m = likes.find(x => (v -= x.share) <= 0) ?? likes[0]; t += (1 + Math.floor(d() * 5)) * 864e5; const on = new Date(t).toISOString().slice(0, 10), q = d(); out.push(q < .07 && i > 2 ? { c: GOLD, on, kind: "gold" } : q < .12 && i > 4 ? { c: WHITE, on, kind: "white" } : { c: m.c, id: m.id, on, kind: "had" }); } return out;
}
