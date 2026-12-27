/* Every other license (2026-12-26, the founder: "add 100,000x more licenses, permits in the current countries. Ensure she
   is capable of doing end to end all of them"). The forms library (src/forms) holds the filings most openings need, line by
   line. This holds the rest as their governments list them: each license by its name, who issues it, the agency's own page,
   and, where that page says so in one sentence, who needs it. site/data/licenses/<place>.json, one small file a state or
   country, made by scripts/licenses from the agencies' own indexes and read again on a schedule.

   Nothing here is a claim that a business needs one. Odelia looks one up by name, opens its page, and prepares it like any
   other filing: the lines its kind asks (src/forms/asks.ts), the agency's own PDF filled box by box (src/forms/newForm.ts),
   the button that types the answers on its site (src/fillPage.ts), and a specialist or the owner to send it. */
import { B, type Bi } from "../bi";
export { shardsFor } from "./where";

/** One license: name, place (index), agency (index), page, the page's sentence, its fee line, its PDF, where to apply, and
    its name in English when the page is in another language; then the law or the table that makes it, how many are filed a
    year by its government's own count, how long it takes, what goes with it, and how many are in force where that is what its
    register counts. Trailing blanks are left off. */
export type PageRow = [name: string, place: number, agency: number, url: string, says?: string, fee?: string, pdf?: string, apply?: string, en?: string, cite?: string, yearly?: number, takes?: string, attach?: string, held?: number];
/** One state's or country's. base: the addresses' common start, so a big directory's stay short. */
export type PageShard = { shard: string; read: string; source?: string; base?: string; agencies: string[]; places: string[]; rows: PageRow[] };
export type LicensePage = { id: string; name: string; en?: string; shard: string; place: string; agency: string; url: string; says?: string; fee?: string; pdf?: string; apply?: string; cite?: string; yearly?: number; takes?: string; attach?: string; held?: number; read: string };

const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/ß/g, "ss").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** Short, and the same on every build: the page's address and the license's name. */
export function pageId(shard: string, url: string, name: string): string {
  let a = 0x811c9dc5, b = 0x9e3779b1; const s = `${url}|${plain(name)}`;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ c, 0x85ebca6b) >>> 0; }
  return `p:${shard}:${a.toString(36)}${(b % 46656).toString(36).padStart(3, "0")}`;
}
const full = (s: PageShard, u: string | undefined) => (u ? (/^https?:/.test(u) ? u : (s.base ?? "") + u) : undefined);
export function pageOf(s: PageShard, r: PageRow): LicensePage {
  const url = full(s, r[3])!;
  return { id: pageId(s.shard, url, r[0]), name: r[0], ...(r[8] ? { en: r[8] } : {}), shard: s.shard, place: s.places[r[1]] ?? "", agency: s.agencies[r[2]] ?? "", url,
    ...(r[4] ? { says: r[4] } : {}), ...(r[5] ? { fee: r[5] } : {}), ...(r[6] ? { pdf: full(s, r[6]) } : {}), ...(r[7] ? { apply: full(s, r[7]) } : {}), ...(r[9] ? { cite: r[9] } : {}), ...(r[10] ? { yearly: r[10] } : {}), ...(r[11] ? { takes: r[11] } : {}), ...(r[12] ? { attach: r[12] } : {}), ...(r[13] ? { held: r[13] } : {}), read: s.read };
}
export const pageById = (s: PageShard, id: string): LicensePage | undefined => { for (const r of s.rows) { const url = full(s, r[3])!; if (pageId(s.shard, url, r[0]) === id) return pageOf(s, r); } return undefined; };
/** "p:US-CA:1x9k2ab" is on the file US-CA. */
export const shardOfId = (id: string) => /^p:([A-Z]{2}(?:-[A-Z]{2,3})?):[a-z0-9]{4,12}$/.exec(id)?.[1];

/* ---------------------------------------- finding one ---------------------------------------- */
/** Words that are in every license's name, so they place none. */
const COMMON = new Set("license licence licenses licences permit permits registration certificate certification application apply renewal approval authorization authorisation notification a an the of for to in on or and with by at from your my get need do i what is it new business operate open run start city county state".split(" "));
/** What people call a thing, and what agencies call it. */
const ALIKE: string[][] = [["airbnb", "vacation", "short term", "rental", "lodging", "tourist"], ["liquor", "alcohol", "alcoholic", "spirits"], ["beer", "malt beverage", "brewery", "brewer"], ["wine", "vinous", "winery"], ["daycare", "child", "childcare", "nursery", "family home", "day care"], ["hair", "cosmetology", "cosmetologist", "barber", "beauty", "salon", "hairdresser", "appearance enhancement"], ["nail", "manicurist", "nails", "cosmetology", "cosmetologist", "appearance enhancement"],
  ["truck", "mobile food", "vending", "vendor", "cart", "mobile", "peddler", "hawker"], ["grocery", "supermarket", "retail food store", "food store"], ["laundromat", "laundry"], ["restaurant", "food service", "food establishment", "retail food", "food", "eating place"], ["dba", "assumed", "fictitious", "trade name", "business name"], ["contractor", "builder", "construction"], ["smoke", "tobacco", "cigarette", "vape", "vapor", "nicotine"],
  ["gun", "firearm", "firearms"], ["taxi", "for hire", "limousine", "cab", "rideshare"], ["trash", "waste", "garbage", "refuse", "hauler"], ["gym", "health club", "fitness"], ["pawn", "pawnbroker", "secondhand", "second hand", "thrift", "used goods"], ["patio", "sidewalk", "outdoor dining", "outdoor seating", "cafe"], ["hvac", "mechanical", "heating", "refrigeration", "air conditioning", "a c contractor", "a c technician"],
  ["electrician", "electrical"], ["plumber", "plumbing"], ["lender", "lending", "loan", "finance"], ["landscaper", "landscaping", "landscape"], ["dog", "kennel", "pet", "animal", "cattery"], ["realtor", "real estate"], ["cannabis", "marijuana", "dispensary"], ["home", "cottage", "home based"], ["massage", "bodywork"], ["tattoo", "body art", "piercing", "skin penetration"], ["security", "guard"], ["pesticide", "pest", "exterminator"], ["party", "event", "special event"], ["movie", "film", "filming", "photography"], ["boat", "vessel"], ["fire", "assembly"]];
/** Two words people write for one, and words that say where and not what: "vape shop" is about vapes. */
const JOINED: [RegExp, string][] = [[/\bday ?cares?\b/gi, "daycare"], [/\bsecond ?hand\b/gi, "secondhand"], [/\bair ?condition\w*/gi, "hvac"], [/\bbeer and wine\b/gi, "beer wine"],
  [/\brestaurants?\b(?!.*\b(?:liquor|alcohol|beer|wine|bar|business)\b)/gi, "restaurant food service establishment"]];
const WEAK = new Set("shop store street service services company place number".split(" "));
/** The same things as they are called in Chinese, Simplified or Traditional, for a list whose names are in English. */
const ZH: [RegExp, string][] = [[/餐[车車]|流[动動]食品/g, "mobile food"], [/酒[牌类類]|[卖賣]酒|烈酒/g, "liquor alcohol"], [/招牌|[广廣]告牌/g, "sign"], [/按摩|推拿/g, "massage"], [/美甲/g, "nail"], [/美[发發]|理[发發]|美容/g, "cosmetology salon"], [/香[烟煙]|[烟煙]草/g, "tobacco"], [/[电電]子[烟煙]/g, "vapor"], [/托[儿兒]|幼[儿兒][园園]|日托/g, "child care"], [/短租|民宿/g, "short term rental"], [/承包商|[装裝]修|施工/g, "contractor building"], [/[电電]工/g, "electrical"], [/水管|管道/g, "plumbing"], [/拆除/g, "demolition"], [/[车車]行|二手[车車]|[汽车車]+[经經][销銷]/g, "vehicle dealer"], [/保安|安保/g, "security guard"], [/公[证證]/g, "notary"], [/房地[产產]|地[产產]/g, "real estate"], [/年[报報]/g, "annual report"], [/商[号號]|DBA/gi, "assumed fictitious trade name"], [/活[动動]/g, "event"], [/代客泊[车車]/g, "valet"], [/垃圾|[废廢]物/g, "waste"], [/[宠寵]物|犬舍/g, "kennel"], [/[护護]照/g, "passport"], [/[无無]人[机機]/g, "drone"], [/[卡货貨][车車]|[货貨][运運]/g, "USDOT operating authority"], [/[税稅][号號]/g, "ITIN taxpayer identification"], [/酒[标標]/g, "label approval"], [/[晒曬]黑|日光浴/g, "tanning"], [/[纹紋]身/g, "tattoo"], [/人行道|露天|[户戶]外座/g, "sidewalk outdoor"], [/出租[车車]/g, "taxi"], [/泳池/g, "pool"], [/[农農][药藥]/g, "pesticide"], [/煙火|烟花/g, "fireworks"], [/石棉/g, "asbestos"], [/[电電]影|拍[摄攝]/g, "film"], [/[进進]口/g, "import"], [/出口/g, "export"], [/食品/g, "food"], [/[宿旅][舍馆館]/g, "lodging hotel"], [/健身/g, "health club"], [/清[关關]|[报報][关關]/g, "customs"]];
/** Only one way round: a bar needs any of these, and none of these is a bar. */
const ALSO: Record<string, string[]> = Object.fromEntries(["bar", "pub", "tavern", "nightclub"].map(w => [w, ["tavern", "liquor", "alcohol", "alcoholic", "spirits", "beer", "wine", "public premises"]]));
const same = (() => { const m = new Map<string, Set<string>>(); for (const g of ALIKE) for (const w of g) { const s = m.get(w) ?? new Set<string>(); for (const x of g) if (x !== w) s.add(x); m.set(w, s); } for (const [w, l] of Object.entries(ALSO)) m.set(w, new Set([...(m.get(w) ?? []), ...l.filter(x => x !== w)])); return m; })();
// a stem keeps five letters, or it finds other words: "liquor" cut to "liqu" found a gas license (liquid)
const stem = (w: string) => { if (w.length < 5) return w; const y = w.replace(/ies$/, "y"), cut = y.replace(/(?:ers?|ors?|ing|es|s)$/, ""); return cut.length >= 5 || y !== w || (cut.length === 4 && w.endsWith("ing")) ? cut : w.replace(/s$/, ""); };

/** Chinese, Japanese and Korean are written without spaces, and one character has two or three forms (類 类, 薬 药 藥): a name is
    looked for by pairs of characters, in one form. */
const WIDE = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/, FORMS = "类類 证證証 经經経 营營営 业業 许許 执執 药藥薬 医醫 疗療 车車 运運 输輸 进進 饮飲 馆館 烟煙 电電 讯訊 网網 络絡 饭飯 银銀 险險険 贷貸 当當 铺鋪舗 农農 鱼魚 渔漁 饲飼 种種 兽獸獣 废廢廃 弃棄 环環 测測 检檢検 验驗験 卖賣売 场場 乐樂楽 戏戲 艺藝芸 术術 剧劇 团團団 摄攝撮 广廣広 书書 报報 华華 国國 际際 关關関 仓倉 储儲 货貨 贸貿 录錄録 册冊 记記 备備 师師 护護 会會 计計 务務 户戶戸 员員 级級 质質 标標 设設 装裝 饰飾 宠寵 发發発 妆妝 劳勞労 动動働 传傳伝 统統 产產産 权權権 观觀観 点點 汤湯 气氣気 渔漁 织織 纺紡 纸紙 铁鐵鉄 钢鋼 矿礦鉱 盐鹽塩 盗盜 权權 单單 专專専 门門 开開 办辦弁 审審 批批 处處処 实實実 验驗 预預 约約 购購 贩販 赁賃 订訂 训訓 练練 听聽聴 视視 频頻 码碼 软軟 机機 船舶 飞飛 台臺 湾灣".split(" ");
const ONE = (() => { const m = new Map<string, string>(); for (const g of FORMS) { const [a, ...more] = [...g]; if (/^[船台]/.test(g)) continue; for (const c of more) m.set(c, a); } return m; })();
const one = (t: string) => [...t.normalize("NFKC")].map(c => ONE.get(c) ?? c).join("");
/** What every such name says, so it places none. */
const SAID = /(?:许可|执照|牌照|证照|经营|营业|办理|申请|申請|登记|注册|備案|备案|需要|怎么|如何|免許|届出|登録|の|を|に|は|する|したい|허가|신고|등록|하려면|필요한)/g;
const pairs = (x: string) => (x.length < 3 ? [x] : [...x].slice(0, -1).map((c, i) => c + x[i + 1]));
const grams = (w: string) => { const t = one(w), k = t.replace(SAID, ""); return pairs(k.length ? k : t); };
/** What people say, and what the list calls it. */
const CALLED: [RegExp, string][] = [[/民泊/g, "住宅宿泊事業"], [/美容院|美容室/g, "美容所"], [/[网網]店|[电電]商/g, "企业登记"], [/[开開]公司|公司[注註][册冊]/g, "企业登记注册"], [/奶茶店|餐[厅廳]|咖啡店|外[卖賣]/g, "食品经营许可"], [/카페|커피숍|식당/g, "일반음식점·휴게음식점"], [/쇼핑몰|온라인/g, "통신판매업"], [/미용실|네일/g, "공중위생영업 미용"], [/편의점/g, "담배소매인"]];

/** What a name in Chinese, Japanese or Korean is about, in English: so an English word finds it, and its kind is known. */
const ABOUT: [RegExp, string][] = [[/飲食|饮食|음식점|餐[饮飲厅廳館馆]/, "restaurant food service"], [/食品|식품/, "food"], [/酒[类類]|酒精|주류|酒的/, "liquor alcohol"], [/たばこ|담배|[烟煙]草/, "tobacco"], [/美容|미용|理容|이용|美[发髮]/, "beauty salon barber cosmetology"], [/建設|건설|건축|建[筑築]|施工|工事|공사/, "construction building contractor"], [/旅館|旅馆|숙박|宿泊|民泊|민박/, "hotel lodging short term rental"], [/旅行|여행/, "travel agency"], [/廃棄物|폐기물|[废廢][物弃棄]|垃圾/, "waste"], [/化[粧妝妆]品|화장품/, "cosmetics"], [/医薬品|의약품|[药藥]品|西[药藥]|中[药藥]|薬局|약국/, "pharmacy medicine drug"], [/医療機器|의료기기|[医醫][疗療]器/, "medical device"], [/商[標标]|상표/, "trademark"], [/[輸输进進][入口]|수입/, "import"], [/輸出|수출|出口/, "export"], [/派遣|파견|직업소개|職業紹介|人力[资資]源/, "employment staffing agency"], [/雇用|고용|雇[员員]/, "employer employees"], [/自[动動][车車]|자동차|[机機][动動][车車]/, "vehicle car"], [/運送|운송|[运運][输輸]|物流|[货貨][运運]/, "transport freight trucking"], [/[仓倉][库庫儲储]|창고/, "warehouse storage"], [/警[备備]|경비|保安/, "security guard"], [/[电電]気|전기|[电電][气氣工]/, "electrical"], [/通信|통신|[电電]信/, "telecom"], [/消防|소방/, "fire"], [/保育|어린이집|幼[儿兒]/, "child care nursery"], [/介[护護]|장기요양|[养養]老/, "elder care home"], [/[动動]物|동물|[兽獸獣]|[宠寵]物/, "animal pet veterinary"], [/肥料|비료|농약|[农農][药藥薬]/, "fertilizer pesticide"], [/[广広廣]告|광고|看板|招牌/, "sign advertising"], [/会社|사업자등록|企[业業]登[记記]|商[号號]|開業|开[业業]/, "business registration company"], [/無線|전파|[无無][线線][电電]/, "radio"], [/無人航空機|드론|초경량|[无無]人[机機]/, "drone aircraft"], [/不[动動][产產産]|부동산|宅地|중개사/, "real estate broker"], [/古物|旧[货貨]|舊貨/, "secondhand dealer"], [/金融|貸金|대부|銀行|银行|保[险險険]|보험/, "money lending finance insurance"], [/[学學]校|학원|培[训訓]/, "school training"], [/演出|[电電]影|映画|영화|공연|[娱娛][乐樂]|노래연습장|게임/, "entertainment film game karaoke"], [/危[险險険]|[爆火][药藥薬炸]|위험물|유해화학/, "hazardous chemicals explosives"], [/漁|渔|어업|水[产產産]/, "fishing"], [/[环環]境|환경|公害|排[污水]/, "environment pollution"], [/[税稅]|국세|消費税/, "tax"], [/在留|外国人|外[国國]人|외국인/, "foreign worker residence visa"], [/ドローン/, "drone"], [/[质質]屋|典[当當]|전당/, "pawnshop"], [/清[关關]|通[关關]|税[关関]|保税|관세/, "customs bonded"], [/浴場|목욕/, "bathhouse"], [/クリーニング|세탁|洗[衣濯]/, "laundry"], [/[检検檢]疫|검역/, "quarantine"], [/通信販売|통신판매|[网網][络絡]/, "online internet"]];
export const about = (name: string) => (WIDE.test(name) ? ABOUT.filter(([re]) => re.test(name)).map(([, en]) => en).join(" ") : "");
const glossed = new WeakMap<PageShard, string[]>();
const gloss = (s: PageShard) => { let g = glossed.get(s); if (!g) { g = s.rows.map(r => about(r[0])); glossed.set(s, g); } return g; };

/** The license itself, before the notices that go with one. */
const ITSELF = /免許|許可申請|の許可|営業許可|经营许可|生产许可|허가|면허/;
/** The places on a file this place is: its own city's licenses, and everybody's in the state or the country. A council is its
    city: "Council of the City of Sydney", "Albury City Council", "Los Angeles County". */
const OFFICE = /\b(?:the|council|of|city|shire|town|borough|regional|rural|municipality|municipal|district|aboriginal|county)\b/g;
const placed = (s: PageShard, at: string) => s.places.map(p => { if (!p) return true; const name = plain(p), own = name.replace(OFFICE, " ").replace(/ +/g, " ").trim(); return ` ${at} `.includes(` ${name} `) || (own.length > 2 && (at === own || at.startsWith(`${own} `) || at.startsWith(`city of ${own} `))); });
/** How many licenses can be looked up for a place. */
export const countFor = (shards: PageShard[], place: string) => shards.reduce((n, s) => { const here = placed(s, plain(place)); return n + s.rows.filter(r => here[r[1]]).length; }, 0);

/** Who a license is for, as its name says it: a restaurant's beer and wine license is the on-sale one and a grocery's the
    off-sale one (California's Types 41 and 20), and a boat's, a train's or a wholesaler's is neither's. It only orders what
    was found, and only when the business is known. */
const SERVES = /restaurant|\bcafe|caf[eé]|coffee|\btea\b|\bbar\b|\bpub\b|tavern|bistro|diner|eatery|hot ?pot|noodle|sushi|pizz|dessert|bakery|karaoke|\bktv\b|hotel|kitchen|餐|茶|咖啡|火锅|火鍋|酒吧|面馆|麵館/i, SELLS = /grocer|supermarket|convenience|market|retail|store|shop|超市|便利|商店/i;
const HERE = /\b(?:on (?:sale|premises?)|eating (?:place|establishment)|restaurants?|dining)\b/, AWAY = /\b(?:off (?:sale|premises?)|package (?:store|goods)|grocery|drug ?store|convenience)\b/, APART = /\b(?:wholesal\w*|importer\w*|distribut\w*|manufactur\w*|broker\w*|shipper\w*|boat|vessel|train|railroad|airplane|airline|aircraft|theat(?:er|re)|hospital|seasonal|special event|temporary|caterer\w*|catering|out of state)\b/;
/** A bar's, and a restaurant's: California's "public premises" are the first and its "eating place" the second. */
const POURS = /\b(?:bar|pub|tavern|nightclub|karaoke|ktv)\b|酒吧/i, BARS = /\b(?:public premises|taverns?|night ?clubs?|cabaret|bars?)\b/, TABLES = /\b(?:eating (?:place|establishment)|restaurants?|dining)\b/;
const fits = (name: string, asked: string, doing: string) => { const own = APART.exec(name)?.[0], eats = SERVES.test(doing), sells = !eats && SELLS.test(doing), pours = POURS.test(doing);
  return (own && !`${asked} ${plain(doing)}`.includes(own.slice(0, 5)) ? -.35 : 0) + (HERE.test(name) ? (eats ? .45 : sells ? -.3 : 0) : AWAY.test(name) ? (sells ? .45 : eats ? -.3 : 0) : 0) + (eats ? (BARS.test(name) ? (pours ? .25 : -.25) : 0) + (TABLES.test(name) ? (pours ? -.1 : .2) : 0) : 0); };
/** The United Kingdom's lists are one file for four nations, and a license says in brackets whose it is. */
const NATIONS = ["england", "wales", "scotland", "northern ireland"], NATION = (at: string) => (/\b(?:edinburgh|glasgow|aberdeen|dundee|inverness|stirling|perth|scotland)\b/.test(at) ? "scotland" : /\b(?:cardiff|swansea|newport|wrexham|wales)\b/.test(at) ? "wales" : /\b(?:belfast|derry|londonderry|lisburn|northern ireland)\b/.test(at) ? "northern ireland" : "england");

/** The licenses whose names say what was asked, the nearest first. A city's own come before its state's, and another city's
    never come at all. doing: what the business is, when that is known ("restaurant", "a grocery store"). */
export function findPages(shards: PageShard[], text: string, place = "", n = 8, doing = ""): LicensePage[] {
  const split = (t: string) => [...new Set(plain(t).split(" ").filter(w => (w.length > 1 || WIDE.test(w)) && !COMMON.has(w)))].map(w => ({ w, s: stem(w), like: [...(same.get(w) ?? [])], weigh: WEAK.has(w) ? .3 : 1, c: WIDE.test(w) ? grams(w) : [], whole: WIDE.test(w) ? pairs(one(w)) : [] }));
  const own = split(CALLED.reduce((t, [re, is]) => t.replace(re, is), text)), english = split([...JOINED, ...ZH].reduce((t, [re, en]) => t.replace(re, ` ${en} `), text)), at = plain(place), asked = plain(text), out: { p: LicensePage; k: number }[] = [];
  const count = (name: string) => name.split(" ").filter(w => w && !COMMON.has(w)).length;
  for (const s of shards) {
    const here = placed(s, at), nation = s.shard === "GB" && at ? NATION(at) : "", named = s.places.map(p => !!p), local = /^(?:CN|TW|JP|KR|HK|MO)/.test(s.shard), want = local ? own : english; if (!want.length) continue; const all = want.reduce((t, x) => t + x.weigh, 0);
    // an English word is looked for in the English name; where the list gives none, in what the name is about, for less
    const more = local && want.some(x => !x.c.length) ? gloss(s) : null;
    // how rare a word is in this file is how much it says: "vineyard" places a license, "food" narrows it
    for (const [i, r] of s.rows.entries()) {
      if (!here[r[1]] && at && named[r[1]]) continue;
      const name = ` ${plain(r[0])} ${r[8] ? plain(r[8]) + " " : ""}`, wide = local ? one(r[0]) : "", bare = local || !r[0].includes("(") ? name : ` ${plain(r[0].replace(/\((.*?)\)/g, (_, x: string) => (x.match(/\b[A-Z]{2,6}\b/g) ?? []).join(" ")))} ${r[8] ? plain(r[8]) + " " : ""}`; let k = 0, hit = 0;
      for (const x of want) {
        if (x.c.length) { const has = (l: string[]) => l.filter(g => (wide || name).includes(g)).length / l.length, share = has(x.c); if (share >= .5) { k += 2.6 * share + .8 * has(x.whole); hit++; } continue; }
        if (bare.includes(` ${x.w} `)) { k += 3 * x.weigh; hit += x.weigh; } else if (bare.includes(` ${x.s}`)) { k += 2.4 * x.weigh; hit += x.weigh; } else if (name.includes(` ${x.s}`) || x.like.some(l => (l.length < 5 ? name.includes(` ${l} `) || name.includes(` ${l}s `) : name.includes(` ${l}`)))) { k += 1.6; hit++; } else if (more && ` ${more[i]}`.includes(` ${x.s}`)) { k += 1.3; hit++; } else if (r[4] && plain(r[4]).includes(x.s)) { k += .7; hit += .5; }
      }
      if (hit < Math.max(want.every(x => x.weigh < 1) ? .3 : 1, all * .5)) continue;
      // what the name says beyond what was asked, the note in brackets aside; what is most asked for, and the place's own before Washington's
      const extra = !local ? count(bare) - want.length : want.some(x => x.c.length) || !r[8] ? r[0].length / 8 : count(plain(r[8].replace(/\(.*?\)/g, ""))) - want.length;
      out.push({ p: pageOf(s, r), k: k / all - Math.max(0, extra) * .08 + (named[r[1]] && here[r[1]] && at ? .7 : 0) + (r[4] ? .15 : 0) + (r[10] || r[13] ? Math.min(.7, Math.log10(r[10] || r[13]! / 2 + 1) * .12) : 0) - (s.shard === "US" && at ? .7 : 0) + (local && ITSELF.test(r[0]) ? .2 : 0) + (doing && !local ? fits(name, asked, doing) : 0) - (nation && !name.includes(nation) && NATIONS.some(x => name.includes(x)) ? 1.5 : 0) });
    }
  }
  return out.sort((a, b) => b.k - a.k || a.p.name.length - b.p.name.length).slice(0, n).map(x => x.p);
}

/** The license as a form the library doesn't hold line by line: what its kind asks (src/forms/asks.ts) is asked by its name. */
export const pageForm = (p: LicensePage) => ({ id: p.id, form: [p.en ?? p.name, about(p.name)].filter(Boolean).join(" "), title: B(p.en ?? p.name, p.name) as Bi, fields: [] as never[], method: "online" as const, where: p.shard.replace(/^US-/, "") });
