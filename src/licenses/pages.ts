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
const COMMON = new Set("license licence licenses licences permit permits registration certificate certification application apply register renewal approval authorization authorisation notification a an the of for to in on or and with by at from your my get need do i what is it new business operate open run start city county state".split(" "));
/** What people call a thing, and what agencies call it. */
const ALIKE: string[][] = [["airbnb", "vacation", "short term", "rental", "lodging", "tourist"], ["liquor", "alcohol", "alcoholic", "spirits"], ["beer", "malt beverage", "brewery", "brewer"], ["wine", "vinous", "winery"], ["daycare", "child", "childcare", "nursery", "family home", "day care"], ["hair", "cosmetology", "cosmetologist", "barber", "beauty", "salon", "hairdresser", "appearance enhancement"], ["nail", "manicurist", "nails", "cosmetology", "cosmetologist", "appearance enhancement"],
  ["truck", "mobile food", "vending", "vendor", "cart", "mobile", "peddler", "hawker"], ["grocery", "supermarket", "retail food store", "food store"], ["laundromat", "laundry"], ["restaurant", "food service", "food establishment", "retail food", "food preparation", "food", "eating place"], ["dba", "assumed", "fictitious", "trade name", "business name"], ["contractor", "builder", "construction"], ["smoke", "tobacco", "cigarette", "vape", "vapor", "nicotine"],
  ["gun", "firearm", "firearms"], ["taxi", "for hire", "limousine", "cab", "rideshare"], ["trash", "waste", "garbage", "refuse", "hauler"], ["gym", "health club", "fitness"], ["pawn", "pawnbroker", "secondhand", "second hand", "thrift", "used goods"], ["patio", "sidewalk", "outdoor dining", "outdoor seating", "cafe"], ["hvac", "mechanical", "heating", "refrigeration", "air conditioning", "a c contractor", "a c technician"],
  ["electrician", "electrical"], ["plumber", "plumbing"], ["lender", "lending", "loan", "finance"], ["landscaper", "landscaping", "landscape"], ["dog", "kennel", "pet", "animal", "cattery"], ["realtor", "real estate"], ["cannabis", "marijuana", "dispensary"], ["massage", "bodywork"], ["tattoo", "body art", "piercing", "skin penetration"], ["security", "guard"], ["pesticide", "pest", "exterminator"], ["party", "event", "special event"], ["movie", "film", "filming", "photography"], ["boat", "vessel"], ["fire", "assembly"],
  ["salestax", "sales tax", "sales and use tax", "sales use tax", "seller", "retail license", "retail merchant", "vendor s license", "transaction privilege"], ["homehealth", "home health", "home care", "in home care", "home nursing", "home services", "home and community support"], ["foodtruck", "food truck", "mobile food", "mobile retail food", "mobile vendor", "mobile unit", "pushcart", "food cart", "itinerant food", "street trading", "street vend", "hawker"], ["pestcontrol", "pest control", "pesticide", "structural pest", "exterminator"], ["insuranceagent", "insurance producer", "insurance agent", "insurance agency", "insurance broker", "resident producer", "individual producer", "life agent", "lines agent"], ["businesslicense", "business license", "business licence", "business tax", "business registration", "business certificate", "business operations", "business privilege", "basic business", "commercial activity", "occupation tax", "occupational tax", "occupational license tax", "doing business"], ["trucking", "motor carrier", "usdot", "mc number", "freight"], ["formation", "articles of organization", "certificate of organization", "incorporation", "company registration", "commercial registration", "registration of a company"], ["llc", "limited liability company", "business formation", "company", "federal incorporation", "commercial registration"], ["foreign", "out of state"], ["cpa", "accountant", "accountancy", "accounting"], ["cna", "nurse aide", "nursing assistant", "nurse assistant"], ["emt", "emergency medical"], ["cdl", "commercial driver"], ["lpn", "practical nurse"], ["esthetician", "aesthetician", "esthetics", "skin care"], ["cottage", "home based", "domestic kitchen", "residential kitchen", "homestead", "limited food establishment", "home food", "home processor", "home kitchen", "homemade"]];
/** What a person writes, and what it is on the lists. No lookbehind: this is read in the page, and an iPhone before iOS 16.4
    can't read a script that holds one ("mental health license" is told from "health permit" by the word it takes in). */
type Swap = [RegExp, string | ((all: string, before?: string) => string)];
/** Two words people write for one, and words that say where and not what: "vape shop" is about vapes. */
const JOINED: Swap[] = [[/\b((?:home|mental|behavioral|animal|allied|occupational|environmental) )?health (?:department |dept\.? |inspection )?(?:permits?|licen[cs]es?|certificates?|approvals?|grade)\b/gi, (all, other) => (other ? all : " restaurant health permit ")], [/\bhome[- ]?(?:based )?(?:bakery|bakeries|bakers?|baking|baked goods|kitchens?|cook(?:ing|ed)?)\b/gi, "cottage food"], [/\b(?:bubble|boba|milk) ?teas?\b|\bboba\b/gi, "tea"], [/\bice[- ]creams?\b|\bgelato\b/gi, "icecream"], [/\b(?:form|start|open|create|set ?up|register|incorporate|make|get)(?: an?| my| the| a new| new)? (?:LLC|limited liability company|company|business entity)\b|^\s*(?:LLC|limited liability company)\s*$/gi, "LLC formation"], [/\b(?:form|start|open|create|set ?up|register)(?: an?| my| the| a new| new)? (?:corporation|corp|[sc][ -]corp|inc)\b|\bincorporat(?:e|ion|ing)\b/gi, "corporation formation"], [/\bout[- ]of[- ]state\b/gi, "foreign"], [/\b(?:general |city |local )?business (?:licen[cs]es?|permits?|registration|tax(?: (?:certificate|receipt))?)\b|营业执照|商业执照|營業執照|商業執照|开业许可|開業許可/gi, "businesslicense"], [/\bfood (?:trucks?|carts?|trailers?)\b/gi, "foodtruck"], [/\bpest control\b/gi, "pestcontrol"], [/\binsurance (?:agents?|agency|agencies|brokers?|producers?)\b/gi, "insuranceagent"], [/\b(?:sales tax|seller'?s|resale|sales and use tax)(?: (?:permit|licen[cs]e|certificate|number|id))?\b/gi, "salestax"], [/\bhome (?:health|care)(?: (?:agency|agencies|aide|provider|business))?\b/gi, "homehealth"], [/\btrucking (?:authority|company|business)\b/gi, "trucking"], [/\bday ?cares?\b/gi, "daycare"], [/\bsecond ?hand\b/gi, "secondhand"], [/\bair ?condition\w*/gi, "hvac"], [/\bbeer and wine\b/gi, "beer wine"],
  [/\brestaurants?\b(?!.*\b(?:liquor|alcohol|beer|wine|bar|business)\b)/gi, "restaurant food service establishment"]];
const WEAK = new Set("shop store street service services company place number general professional authority establishment".split(" "));
/** Beside "liquor" or "tobacco" these say whose license it is, and the license is the liquor one. */
const WHOSE = new Set("restaurant restaurants bar cafe hotel grocery convenience supermarket food retail".split(" "));
/** The same things as people call them in Chinese, Simplified or Traditional, for a list whose names are in English: said the way
    an English reader would ask, the longer names first, and read by the same words from there. */
const ZH: Swap[] = [
  // food and drink
  [/餐[车車]|[流移][动動](?:食品|餐[饮飲车車]?)/g, "food truck"], [/家庭(?:[厨廚]房|烘焙)|私房(?:菜|烘焙)|在家(?:做|[卖賣]|烘焙)|自[制製]食品/g, "cottage food"], [/食品安全[经經]理|食品[经經]理|食品[保防][护護]/g, "food protection manager"], [/健康[证證]|食品操作|食品[处處]理/g, "food handler"], [/啤酒/g, "beer"], [/葡萄酒|[红紅]酒/g, "wine"], [/酒[标標]/g, "label approval"], [/酒吧/g, "bar"], [/酒[牌类類水精]|[卖賣售]酒|烈酒|白酒|洋酒/g, "liquor alcohol"], [/[卫衛]生(?:[许許]可|局|牌照)[证證]?/g, "restaurant health"],
  [/茶?餐[馆館厅廳饮飲]|[饭飯][店馆館]|食肆|酒[楼樓]|小吃店?|快餐店?|(?:奶|手[摇搖])?茶[饮飲店]|咖啡[店厅廳馆館]|火[锅鍋]店?|[面麵][馆館]|甜品店?|冰淇淋|雪糕|果汁|[烧燒烤][烤肉]|麻辣[烫燙]|[寿壽]司|自助餐|早餐店?|包子[铺鋪]|[卤滷]味|炸[鸡雞]|[汉漢]堡|披[萨薩]|拉[面麵]/g, "restaurant"], [/[面麵]包店?|烘焙|蛋糕店?/g, "bakery"], [/超市|[杂雜][货貨]店?|便利店/g, "grocery"], [/食品|食物/g, "food"],
  // starting the company, and its taxes
  [/(?:[注註][册冊]|成立|[创創][办辦]|[开開][设設办辦]?)(?:一?[家个個間间])?(?:LLC|(?:有限[责責]任)?公司)|(?:LLC|公司)(?:[注註][册冊]|成立)/gi, "form an LLC"], [/有限[责責]任公司/g, "LLC"], [/清[洁潔]|保[洁潔]/g, "janitorial cleaning"], [/商[号號]|DBA/gi, "assumed fictitious trade name"], [/[销銷]售[税稅](?:[号號]|[许許]可)?|消[费費][税稅]|[卖賣]家[许許]可|[转轉]售[证證]/g, "sales tax"], [/(?:雇主|公司|[联聯]邦|企[业業])[税稅][号號]|EIN/g, "employer identification number EIN"], [/[税稅][号號]/g, "ITIN taxpayer identification"], [/年[报報审審]/g, "annual report"], [/商[标標]/g, "trademark"],
  // trades and shops
  [/[装裝]修[许許]可|建[筑築造][许許]可/g, "building permit"], [/承包商|[装裝]修|施工|建[筑築]商|工程公司/g, "contractor"], [/[电電]工/g, "electrician"], [/水管|水[电電]工|管道/g, "plumber"], [/空[调調]|冷[气氣]|暖[气氣通]/g, "hvac"], [/拆除/g, "demolition"], [/屋[顶頂]/g, "roofing"], [/美甲|指甲/g, "nail salon"], [/[纹紋][身绣繡眉]|刺青/g, "tattoo"], [/[晒曬]黑|日光浴/g, "tanning"], [/美[发髮發]|理[发髮發]|[发髮發]廊|美容|[发髮發]型/g, "cosmetology salon"], [/按摩|推拿|足[疗療浴]|[脚腳]底|[沐洗]足|[养養]生[馆館]/g, "massage"],
  [/托[儿兒幼]|幼[儿兒][园園]|日托|早教/g, "daycare"], [/[电電]子[烟煙]/g, "vapor"], [/香[烟煙]|[烟煙](?:草|牌|酒|店)|[卖賣售][烟煙]|雪茄/g, "tobacco"], [/大麻/g, "cannabis dispensary"], [/短租|民宿|度假屋/g, "airbnb"], [/[宿旅][舍馆館]|酒店|旅店/g, "lodging hotel"], [/房地[产產]|地[产產]|房[产產]/g, "real estate"], [/保安|安保/g, "security guard"], [/中[药藥]|[针針]灸|中[医醫]/g, "acupuncture"], [/[药藥][房店局妆妝]/g, "pharmacy"], [/保[险險]/g, "insurance agent"], [/[居在]?家(?:庭)?[护護]理|家[护護]/g, "home health agency"], [/[养養]老院|[护護]理院|老人院/g, "nursing home"], [/[诊診]所/g, "clinic"], [/牙[医醫]/g, "dentist"], [/[兽獸][医醫]|[宠寵]物[医醫]院/g, "veterinary"], [/[护護]士/g, "nurse"],
  [/[车車]行|二手[车車]|汽?[车車](?:[经經][销銷]|商)|[卖賣][车車]/g, "car dealer"], [/汽[车車][维維]修|修[车車]/g, "motor vehicle repair"], [/洗[车車]/g, "car wash"], [/代客泊[车車]/g, "valet"], [/停[车車][场場]/g, "parking"], [/出租[车車]|[网網][约約][车車]/g, "taxi"], [/[卡货貨][车車]|[货貨][运運]|[运運][输輸]/g, "USDOT operating authority"], [/[灭滅][虫蟲鼠]|[杀殺除][虫蟲]|白[蚁蟻]/g, "pest control"], [/[农農][药藥]/g, "pesticide"], [/洗衣|干洗|乾洗/g, "laundry"], [/健身|瑜伽/g, "health club"], [/典[当當]/g, "pawnbroker"], [/旅行社/g, "travel agency"], [/[会會][计計]/g, "accountant"], [/公[证證]/g, "notary"], [/[枪槍]/g, "firearms"], [/[宠寵]物|犬舍/g, "kennel"],
  // the premises, and what goes on there
  [/占用[许許证證]|入伙[纸紙]|使用[许許]可[证證]?/g, "certificate of occupancy"], [/消防/g, "fire"], [/招牌|[广廣]告牌|店招/g, "sign"], [/人行道|露天|[户戶]外座/g, "sidewalk outdoor"], [/活[动動]/g, "event"], [/垃圾|[废廢]物/g, "waste"], [/泳池/g, "pool"], [/煙火|烟花/g, "fireworks"], [/石棉/g, "asbestos"], [/[电電]影|拍[摄攝]/g, "film"], [/[护護]照/g, "passport"], [/[无無]人[机機]/g, "drone"], [/[进進]口/g, "import"], [/出口/g, "export"], [/清[关關]|[报報][关關]/g, "customs"]];
/** Only one way round: a bar needs any of these, and none of these is a bar; a bakery at home is cottage food, and cottage food
    is no home improvement contractor. */
const ALSO: Record<string, string[]> = Object.assign({ home: ["cottage", "home based", "residential kitchen"] },
  // a bakery's or a coffee shop's license is a restaurant's, under whatever name the health department gives it
  Object.fromEntries(["bakery", "cafe", "coffee", "tea", "juice", "deli", "pizza", "pizzeria", "diner", "noodle", "dessert", "icecream"].map(w => [w, ["food service", "food establishment", "retail food", "food preparation", "food facility", "food premises", "food shop", "food business", "food permit", "food license", "food licence", "food dealer", "eating place", "restaurant"]])), Object.fromEntries(["bar", "pub", "tavern", "nightclub"].map(w => [w, ["tavern", "liquor", "alcohol", "alcoholic", "spirits", "beer", "wine", "public premises"]])));
const same = (() => { const m = new Map<string, Set<string>>(); for (const g of ALIKE) for (const w of g) { const s = m.get(w) ?? new Set<string>(); for (const x of g) if (x !== w) s.add(x); m.set(w, s); } for (const [w, l] of Object.entries(ALSO)) m.set(w, new Set([...(m.get(w) ?? []), ...l.filter(x => x !== w)])); return m; })();
// a stem keeps five letters, or it finds other words: "liquor" cut to "liqu" found a gas license (liquid)
const stem = (w: string) => { if (w.length < 5) return w; const y = w.replace(/ies$/, "y"), cut = y.replace(/(?:ers?|ors?|ing|es|s)$/, ""); return cut.length >= 5 || y !== w || (cut.length === 4 && w.endsWith("ing")) ? cut : w.replace(/s$/, ""); };

/** A word begins with it; a short one is that word and its own endings: "fire" is not "firearms", and "car" not "care". */
const starts = (s: string) => new RegExp(` ${s.replace(/[^\p{L}\p{N}]/gu, "")}${s.length < 5 ? "(?:e?s|e?rs?|ors?|ings?|ed|y|ery|brokers?)? " : ""}`, "u");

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

/** A plain "business license" is the one every business there needs: a name that says which trade (a pedicab's, a money
    changer's) is that trade's, unless it is this business's own. */
const ANYONES = new Set("tax certificate receipt general sole proprietorship proprietorships partnership partnerships local commercial basic limited operations operation home occupation occupational privilege income gross receipts llc formation wa ca".split(" "));
/** Said by nobody who asked, these are another license: "restaurant permit" is the food one before the wine one. */
const VICE = /\b(?:liquor|alcohol\w*|wine|beer|brew\w*|malt beverages?|spirits|tobacco|cigarettes?|vap(?:e|or|ing)|cannabis|marijuana|hemp|gun|firearms?)\b/;
/** What goes with a license and is not the license: the drawings before it, the staff's cards, what is filed when something
    changes, and the trainee's or the visitor's own. Asked for a restaurant's permit, 46 of the 55 cities with a free plan showed one of these first (2026-12-26). */
const BESIDE = /\b(?:plan (?:reviews?|checks?)|handlers?|managers?|cards?|certified food|food protection|training|inspections?|renewals?|change|amend\w*|duplicate|transfer|staff|questionnaires?|signature sheet|safety certificat\w*|foreign|non ?resident|reciproc\w*|provisional|apprentices?|trainees?|inactive|retired|students?)\b/g;
/** A factory's, a warehouse's, an importer's or a vet's: none of a restaurant's or a shop's. */
const PLANTS = /\b(?:export\w*|veterinary|animals?|feed|process(?:ors?|ing)|manufactur\w*|warehous\w*|wholesal\w*|cann(?:ing|ed)|acidified|import\w*|prior notice|food facility registration)\b/, PLANT = /factory|\bplant\b|manufactur|processor|co-?pack|warehouse|wholesale|import|distribut|工[厂廠]|加工|[进進]口|批[发發]|[仓倉]/i;
/** On wheels, at home or for a few days: said when that is what is meant, and then a restaurant's own isn't it. */
const ELSEWHERE = /\b(?:mobile|trucks?|carts?|pushcarts?|trailers?|peddlers?|itinerant|cottage|home|temporary|seasonal|vending)\b/;
/** Nobody who says "form an LLC" means these unless they say so. */
const KINDS = /\b(?:professional|nonprofit|non profit|benefit|foreign|out of state|series|partnership)\b/g;
/** Who a license is for, as its name says it: a restaurant's beer and wine license is the on-sale one and a grocery's the
    off-sale one (California's Types 41 and 20), and a boat's, a train's or a wholesaler's is neither's. It only orders what
    was found, and only when the business is known. */
const SERVES = /restaurant|\bcafe|caf[eé]|coffee|\btea\b|\bbar\b|\bpub\b|tavern|bistro|diner|eatery|hot ?pot|noodle|sushi|pizz|dessert|bakery|karaoke|\bktv\b|hotel|kitchen|餐|茶|咖啡|火锅|火鍋|酒吧|面馆|麵館/i, SELLS = /grocer|supermarket|convenience|market|retail|store|shop|超市|便利|商店/i;
const HERE = /\b(?:on (?:sale|premises?)|eating (?:place|establishment)|restaurants?|dining)\b/, AWAY = /\b(?:off (?:sale|premises?)|package (?:store|goods)|grocery|drug ?store|convenience)\b/, APART = /\b(?:wholesal\w*|importer\w*|distribut\w*|manufactur\w*|broker\w*|shipper\w*|boat|vessel|train|railroad|airplane|airline|aircraft|theat(?:er|re)|hospital|seasonal|special event|temporary|caterer\w*|catering|out of state)\b/;
/** A bar's, and a restaurant's: California's "public premises" are the first and its "eating place" the second. */
const POURS = /\b(?:bar|pub|tavern|nightclub|karaoke|ktv)\b|酒吧/i, BARS = /\b(?:public premises|taverns?|night ?clubs?|cabaret|bars?)\b/, TABLES = /\b(?:eating (?:place|establishment)|restaurants?|dining)\b/;
const fits = (name: string, asked: string, doing: string) => {
  const what = plain(doing), plant = PLANT.test(doing), eats = !plant && SERVES.test(doing), sells = !plant && !eats && SELLS.test(doing), pours = POURS.test(doing), own = APART.exec(name)?.[0];
  const away = ELSEWHERE.test(name), meant = ELSEWHERE.test(asked);   // on wheels or at home: what it is, and what was asked
  let k = own && !`${asked} ${what}`.includes(own.slice(0, 5)) ? -.35 : 0;
  if ((eats || sells) && !away && PLANTS.test(name) && !PLANT.test(asked)) k -= .9;
  if (meant) return away ? k : k - .5;
  if (away && !ELSEWHERE.test(what)) k -= .5;
  if (HERE.test(name)) k += eats ? .45 : sells ? -.3 : 0; else if (AWAY.test(name)) k += sells ? .45 : eats ? -.6 : 0;
  if (eats) k += (BARS.test(name) ? (pours ? .25 : -.25) : 0) + (TABLES.test(name) ? (pours ? -.1 : .2) : 0);
  return k;
};
/** The United Kingdom's lists are one file for four nations, and a license says in brackets whose it is. */
const NATIONS = ["england", "wales", "scotland", "northern ireland"], NATION = (at: string) => (/\b(?:edinburgh|glasgow|aberdeen|dundee|inverness|stirling|perth|scotland)\b/.test(at) ? "scotland" : /\b(?:cardiff|swansea|newport|wrexham|wales)\b/.test(at) ? "wales" : /\b(?:belfast|derry|londonderry|lisburn|northern ireland)\b/.test(at) ? "northern ireland" : "england");

/** The licenses whose names say what was asked, the nearest first. A city's own come before its state's, and another city's
    never come at all. doing: what the business is, when that is known ("restaurant", "a grocery store"). */
export const findPages = (shards: PageShard[], text: string, place = "", n = 8, doing = ""): LicensePage[] => scorePages(shards, text, place, n, doing).map(x => x.x);
/** With how well each fits, so two lists can be read as one (src/site/any.ts). */
export const scorePages = (shards: PageShard[], text: string, place = "", n = 8, doing = ""): { x: LicensePage; k: number }[] => ranked(shards, text, place, doing).slice(0, n).map(f => ({ x: pageOf(f.s, f.r), k: f.k }));
type Found = { s: PageShard; r: PageRow; k: number };
const want0 = (l: { w: string }[]) => l.length === 1 && l[0].w === "businesslicense";
function ranked(shards: PageShard[], text: string, place: string, doing: string, known = place): Found[] {
  // asked in Chinese, it is the same question in English; what is left of it ("执照") says only that it is a license
  const swap = (l: Swap[], from: string) => l.reduce((t, [re, en]) => (typeof en === "string" ? t.replace(re, ` ${en} `) : t.replace(re, en)), from), inEnglish = swap(ZH, text), into = swap(JOINED, inEnglish), said = /[a-z]{2}/i.test(into) ? into.replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/g, " ") : into, pours = VICE.test(plain(said)), split = (t: string) => [...new Set(plain(t).split(" ").filter(w => (w.length > 1 || WIDE.test(w)) && !COMMON.has(w)))].map(w => ({ w, s: stem(w), near: starts(stem(w)), like: [...(same.get(w) ?? [])], weigh: WEAK.has(w) || (pours && WHOSE.has(w)) ? .3 : 1, c: WIDE.test(w) ? grams(w) : [], whole: WIDE.test(w) ? pairs(one(w)) : [] }));
  const own = split(CALLED.reduce((t, [re, is]) => t.replace(re, is), text)), english = split(said), at = plain(place), asked = plain(inEnglish.replace(/\bout[- ]of[- ]state\b/gi, "$& foreign")), out: Found[] = [];
  const count = (name: string) => name.split(" ").filter(w => w && !COMMON.has(w)).length;
  for (const s of shards) {
    const here = placed(s, at), nation = s.shard === "GB" && at ? NATION(at) : "", named = s.places.map(p => !!p), local = /^(?:CN|TW|JP|KR|HK|MO)/.test(s.shard), want = !local ? english : s.shard === "CN-LIB" ? split(text) : own; if (!want.length) continue;
    // an English word is looked for in the English name; where the list gives none, in what the name is about, for less
    const more = local && want.some(x => !x.c.length) ? gloss(s) : null;
    // how rare a word is in this file is how much it says: "truck" places a license, "food" narrows it
    const rare = want.map(x => (local || x.c.length || want.length < 2 || s.rows.length < 40 ? 1 : s.rows.reduce((c, r) => c + (` ${plain(r[0])}`.includes(` ${x.s}`) ? 1 : 0), 0) > s.rows.length * .03 ? .6 : 1)), sum = want.reduce((t, x, i) => t + x.weigh * rare[i], 0);
    for (const [i, r] of s.rows.entries()) {
      if (!here[r[1]] && at && named[r[1]]) continue;
      const name = ` ${plain(r[0])} ${r[8] ? plain(r[8]) + " " : ""}`, wide = local ? one(r[0]) : "", bare = local || !r[0].includes("(") ? name : ` ${plain(r[0].replace(/\((.*?)\)/g, (_, x: string) => (x.match(/\b[A-Z]{2,6}\b/g) ?? []).join(" ")))} ${r[8] ? plain(r[8]) + " " : ""}`; let k = 0, hit = 0;
      for (const [j, x] of want.entries()) {
        const w = x.weigh * rare[j];
        if (x.c.length) { const has = (l: string[]) => l.filter(g => (wide || name).includes(g)).length / l.length, share = has(x.c); if (share >= .5) { k += 2.6 * share + .8 * has(x.whole); hit++; } continue; }
        if (bare.includes(` ${x.w} `)) { k += 3 * w; hit += w; } else if (x.near.test(bare)) { k += 2.4 * w; hit += w; } else if (x.near.test(name) || x.like.some(l => (l.length < 5 ? name.includes(` ${l} `) || name.includes(` ${l}s `) : name.includes(` ${l}`)))) { k += 1.6 * w; hit += w; } else if (more && ` ${more[i]}`.includes(` ${x.s}`)) { k += 1.3; hit++; } else if (r[4] && plain(r[4]).includes(x.s)) { k += .7; hit += .5; } else if (!local && ` ${plain(s.agencies[r[2]] ?? "")}`.includes(` ${x.s}`)) { k += .5; hit += .4; }
      }
      if (hit < Math.max(want.every(x => x.weigh < 1) ? .3 : Math.min(1, sum), sum * .5)) continue;
      const inEn = !local ? name : r[8] ? ` ${plain(r[8])} ` : "";
      // what the name says beyond what was asked, the note in brackets aside; what is most asked for, and the place's own before Washington's
      const extra = !local ? count(bare) - want.length : want.some(x => x.c.length) || !r[8] ? r[0].length / 8 : count(plain(r[8].replace(/\(.*?\)/g, ""))) - want.length;
      out.push({ s, r, k: k / sum - Math.max(0, extra) * .08 + (named[r[1]] && here[r[1]] && at ? .7 : 0) + (r[4] ? .15 : 0) + (r[10] || r[13] ? Math.min(.7, Math.log10(r[10] || r[13]! / 2 + 1) * .12) : 0) - (s.shard === "US" && at ? .7 : 0) + (local && ITSELF.test(r[0]) ? .2 : 0) + (!inEn ? 0 : fits(inEn, asked, doing || inEnglish) - .6 * Math.min(2, new Set((inEn.match(BESIDE) ?? []).filter(w => !asked.includes(w.slice(0, 5))).flatMap(w => (w.startsWith("plan") ? [w, "plan"] : [w]))).size)) - (nation && !name.includes(nation) && NATIONS.some(x => name.includes(x)) ? 1.5 : 0) });
    }
  }
  if (want0(english)) { const mine = ` ${plain(known)} city activity ${plain(doing)} `; for (const f of out) f.k -= Math.min(1, .5 * plain(f.r[0].replace(/\(.*?\)/g, " ")).split(" ").filter(w => w.length > 2 && !COMMON.has(w) && !ANYONES.has(w) && !mine.includes(` ${w}`)).length); }
  if (english.some(x => x.w === "formation")) for (const f of out) if ((plain(`${f.r[0]} ${f.r[8] ?? ""}`).match(KINDS) ?? []).some(w => !asked.includes(w))) f.k -= 1;
  if (!pours) for (const f of out) if (VICE.test(plain(f.r[0]) + " " + plain(f.r[8] ?? ""))) f.k -= 1.4;
  return out.sort((a, b) => b.k - a.k || a.r[0].length - b.r[0].length);
}
/** Any other list by the same everyday words (src/forms/registry.ts searchForms): "liquor license" is the Texas commission's
    application for a mixed beverage permit there, whatever its title says. */
export type Said = { en: string; zh: string; also: string; own?: boolean };
export const findAmong = <T>(list: readonly T[], said: (x: T) => Said, text: string, n = 8, doing = "", place = ""): T[] => scoreAmong(list, said, text, n, doing, place).map(x => x.x);
export function scoreAmong<T>(list: readonly T[], said: (x: T) => Said, text: string, n = 8, doing = "", place = ""): { x: T; k: number }[] {
  const say = list.map(said), row = (name: string, x: Said, i: number, en?: string): PageRow => [name, x.own ? 1 : 0, 0, String(i), x.also, "", "", "", en];
  const one1 = (shard: string, rows: PageRow[]): PageShard => ({ shard, read: "", agencies: [""], places: ["", "here"], rows });
  const lists = [one1("LIB", say.map((x, i) => row(x.en, x, i))), ...(WIDE.test(text) ? [one1("CN-LIB", say.map((x, i) => row(x.zh, x, i, x.en)))] : [])], best = new Map<number, number>();
  for (const f of ranked(lists, text, "here", doing, place)) best.set(+f.r[3], Math.max(best.get(+f.r[3]) ?? -9, f.k));
  return [...best].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, n).map(([i, k]) => ({ x: list[i], k }));
}

/** The license as a form the library doesn't hold line by line: what its kind asks (src/forms/asks.ts) is asked by its name. */
export const pageForm = (p: LicensePage) => ({ id: p.id, form: [p.en ?? p.name, about(p.name)].filter(Boolean).join(" "), title: B(p.en ?? p.name, p.name) as Bi, fields: [] as never[], method: "online" as const, where: p.shard.replace(/^US-/, "") });
