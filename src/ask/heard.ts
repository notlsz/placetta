/* What a place sounds like, and which permission goes with each sound: a dog and its license, a crowd and the permit for where
   people gather, frying and the health permit. For /ask when somebody lets it listen (src/site/askEar.ts). The numbers are the
   sounds a small open model knows (CED-tiny, Xiaomi's, Apache 2.0: the 527 of AudioSet); which of the library's rows a sound means
   is found by asking the same engine the line asks, for the place they're in, so the answer is that city's own.
   A sound that needs nothing says so. */
import { B, type Bi } from "../bi";
import type { AskRow } from "./rows";

const to = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
export type Noise = {
  id: string; /** Over in a moment: heard once is enough. The rest have to go on a little. */ quick?: true; /** What it was, as somebody would say it. */ of: Bi; /** Which of the 527 it is, and how sure the model has to be of the likeliest. */ is: number[]; sure?: number;
  /** The line to ask about the place, and which of its answers this sound means, the first that is there. */
  ask?: string; pick?: RegExp[]; /** When that city's list has none: a row to confirm. */ or?: Omit<AskRow, "id" | "sure">; /** Nothing is needed. */ free?: Bi; /** What the drones draw. */ picture?: string;
};
const CITY = B("The city", "市政府"), HEALTH = B("The local health department", "当地卫生部门");
export const NOISES: Noise[] = [
  { id: "crowd", quick: true, of: B("A crowd", "一群人"), is: [63, 66, 67, 68, 69], sure: .34, ask: "Open a nightclub in {p}", pick: [/gather|assembly/i, /open to the public|Premises licence/i, /fire (?:safety|services|risk)/i, /Certificate of Occupancy/i], or: { name: B("Permit for a place where people gather", "公众聚集场所许可"), by: B("The fire department", "消防部门") }, picture: "stores" },
  { id: "music", of: B("Music", "音乐"), is: [...to(27, 37), ...to(137, 199), ...to(208, 282)], sure: .5, picture: "@note" },
  { id: "dog", quick: true, of: B("A dog", "一只狗"), is: [74, 75, 76, 77, 78, 122], sure: .42, ask: "Own a dog in {p}", pick: [/dog licen/i], or: { name: B("Registration for the dog, where the city asks for one", "犬只登记（当地要求时）"), by: CITY }, picture: "dog" },
  { id: "child", of: B("Children", "孩子"), is: [3, 13, 17, 23, 34, 71], sure: .40, ask: "Open a daycare in {p}", pick: [/child ?care (?!services music)|nursery|kindergarten/i], or: { name: B("Child care license, to look after other people's", "托儿许可（照看他人子女时）"), by: B("The child care licensing office", "托育主管部门") }, picture: "backpack" },
  { id: "kitchen", quick: true, of: B("A kitchen", "厨房"), is: [364, 365, 366, 367, 368, 369, 456, 490], sure: .26, ask: "Open a restaurant in {p}", pick: [/public health permit|food service establishment|food facility health/i, /restaurant licence|food (?:shop|business) (?:licen|permit|registration)|food business|food establishment|eating or drinking/i, /health/i], or: { name: B("Food business permit", "食品经营许可"), by: HEALTH }, picture: "kitchen" },
  { id: "drink", quick: true, of: B("A drink being poured", "倒酒的声音"), is: [441, 442, 449], sure: .30, ask: "Open a bar in {p}", pick: [/alcoholic beverage license|liquor (?:licen|sales)|wine license|alcohol licen|serving alcohol|Premises licence/i], or: { name: B("Alcohol license", "酒类许可"), by: B("The alcohol licensing office", "酒类主管部门") }, picture: "wine" },
  { id: "sale", quick: true, of: B("A sale", "一笔生意"), is: [380, 414], sure: .34, ask: "Open a restaurant in {p}", pick: [/seller'?s permit|sales tax/i, /VAT|GST|tax/i], or: { name: B("Sales tax registration", "销售税登记"), by: B("The tax office", "税务部门") }, picture: "tag" },
  { id: "building", quick: true, of: B("Building work", "施工"), is: [319, 345, 347, 418, 419, 420, 421, 423, 424, 425], sure: .30, ask: "Remodel my kitchen in {p}", pick: [/building permit/i], or: { name: B("Building permit", "建筑许可"), by: B("The building department", "建筑部门") }, picture: "hardhat" },
  { id: "salon", of: B("A hair salon", "理发"), is: [373, 381, 382], sure: .34, ask: "Open a hair salon in {p}", pick: [/barber|cosmetolog|salon|hairdress/i, /business (?:tax|licen|regist)|company regist|trade/i], or: { name: B("Salon license", "美发店许可"), by: CITY }, picture: "palette" },
  { id: "office", of: B("An office", "办公室"), is: [384, 385, 386, 415, 389, 390], sure: .42, ask: "Open an office in {p}", pick: [/business (?:tax|licen|regist)|trade (?:licen|regist)/i, /Companies House|company regist|incorporat|commercial register|Articles/i], or: { name: B("Business registration", "商业登记"), by: CITY }, picture: "tower" },
  { id: "alarm", of: B("An alarm", "警报"), is: [399, 400, 322, 323, 324, 325, 396], sure: .42, ask: "Open a nightclub in {p}", pick: [/fire/i], or: { name: B("Fire inspection", "消防检查"), by: B("The fire department", "消防部门") }, picture: "siren" },
  { id: "flying", of: B("Something flying", "有东西在飞"), is: [335, 336, 338, 339, 340], sure: .44, ask: "Fly a drone in {p}", pick: [/drone regist/i, /airspace/i], picture: "@drone" },
  { id: "boat", of: B("A boat", "一条船"), is: [301, 302, 303, 304, 305], sure: .72, ask: "Sail a boat in {p}", pick: [/boat|vessel/i], picture: "boat" },
  { id: "hens", of: B("Chickens", "鸡"), is: [98, 99, 100, 101], sure: .34, ask: "Keep chickens in {p}", pick: [/chicken/i], picture: "sprout" },
  { id: "bees", of: B("Bees", "蜜蜂"), is: [131], sure: .42, ask: "Keep bees in {p}", pick: [/bees|hive/i], picture: "sprout" },
  { id: "farm", of: B("A farm animal", "家畜"), is: [86, 89, 90, 91, 93, 94, 95, 96, 97, 102, 104, 105, 106], sure: .42, ask: "Keep goats in {p}", pick: [/keep animals/i], picture: "sprout" },
  { id: "fireworks", of: B("Fireworks", "烟花"), is: [432, 433], sure: .42, ask: "Set off fireworks in {p}", pick: [/firework/i], picture: "@boom" },
  { id: "film", quick: true, of: B("A camera", "相机"), is: [416, 417], sure: .40, ask: "Film a movie in {p}", pick: [/film permit/i], picture: "@film" },
  { id: "icecream", of: B("An ice cream truck", "冰淇淋车"), is: [320], sure: .34, ask: "Open a food truck in {p}", pick: [/mobile food|food truck|street vending/i], picture: "foodtruck" },
  { id: "door", quick: true, of: B("Somebody at the door", "有人敲门"), is: [355, 356, 359], sure: .36, ask: "Open a restaurant in {p}", pick: [/Certificate of Occupancy/i, /planning permission|change of use|land use|zoning|open to the public|occupancy/i, /licen|permit|regist/i], or: { name: B("Permission to open the door to the public", "对公众开放的场所许可"), by: CITY }, picture: "door" },
  { id: "water", of: B("Plumbing", "水管"), is: [370, 371, 372, 374], sure: .40, ask: "Add a bathroom in {p}", pick: [/bathroom|plumbing/i], picture: "house" },
  { id: "cat", of: B("A cat", "一只猫"), is: [81, 82, 83, 85], sure: .42, free: B("Most cities ask for nothing.", "多数城市无需办理。") },
  { id: "bird", of: B("Birds", "鸟"), is: [111, 112, 113, 115, 116, 117, 118, 119, 120], sure: .55, free: B("Theirs is the sky already.", "天空本来就是它们的。") },
  { id: "laugh", quick: true, of: B("Laughing", "笑声"), is: [16, 17, 18, 19, 20, 21], sure: .40, free: B("You don't need one.", "无需办理。") },
  { id: "sneeze", quick: true, of: B("A sneeze", "喷嚏"), is: [49], sure: .40, free: B("Bless you.", "保重。") },
  { id: "talk", of: B("Talking", "说话"), is: [0, 1, 2, 4, 5], sure: .60, free: B("You don't need one.", "无需办理。") },
];
/** Who licenses music played for customers, where that is known: each country has its own society for it. */
const SOCIETY: Record<string, string> = { US: "ASCAP, BMI, SESAC and GMR", GB: "PPL PRS", IE: "IMRO", FR: "Sacem", DE: "GEMA", IT: "SIAE", ES: "SGAE", PT: "SPA", NL: "Buma/Stemra", BE: "Sabam", AT: "AKM", CH: "SUISA", SE: "Stim", NO: "TONO", DK: "Koda", FI: "Teosto", PL: "ZAiKS", CA: "SOCAN and Re:Sound", AU: "OneMusic Australia", NZ: "OneMusic New Zealand", JP: "JASRAC", KR: "KOMCA", HK: "CASH", TW: "MÜST", SG: "COMPASS", MY: "MACP", IN: "IPRS", CN: "MCSC", BR: "Ecad", MX: "SACM", AR: "SADAIC", ZA: "SAMRO", IL: "ACUM" };
const american = (cc: string) => cc === "US";
export type Heard = { id: string; of: Bi; row: AskRow | null; free?: Bi; picture?: string };
/** The row a sound means in a place, from what the engine said about it there. */
export function rowFor(x: Noise, rows: AskRow[], cc: string): Heard {
  const base = { id: x.id, of: x.of, ...(x.picture ? { picture: x.picture } : {}) }; if (x.free) return { ...base, row: null, free: x.free };
  if (x.id === "music") { const by = SOCIETY[cc] ?? "", l = american(cc) ? "license" : "licence"; return { ...base, row: { id: "music", sure: false, name: B(`Music ${l}, to play it for customers`, "公开播放音乐的授权"), by: by ? B(by, by) : B("The country's music society", "当地音乐著作权协会") } }; }
  for (const re of x.pick ?? []) { const r = rows.find((q) => re.test(q.name.en)); if (r) return { ...base, row: r }; } return { ...base, row: x.or ? { id: x.id, sure: false, ...x.or } : null };
}
/** Which of them a moment of sound holds, likeliest first. p: how sure the model is of each of its 527. */
export function noisesIn(p: ArrayLike<number>): { id: string; p: number }[] { return NOISES.map((x) => { let m = 0; for (const i of x.is) if (p[i] > m) m = p[i]; return { id: x.id, p: m, ok: m >= (x.sure ?? .4) }; }).filter((x) => x.ok).sort((a, b) => b.p - a.p).map(({ id, p: q }) => ({ id, p: q })); }
