// The one line a new business starts with: "Milk tea shop in Flushing, NY" or "奶茶店，纽约法拉盛". What it sells, the
// city and state, and whether it's already open are read from the words alone, with no model, the same way in both
// places a business can start: the app's first screen (src/cloud/Root.tsx) and a first text to Odelia by SMS,
// iMessage, WhatsApp or WeChat (supabase/functions/_shared/start.js, bundled from src/server/start-entry.ts).
// Pure functions and lists; the tests call them directly. A place abroad is read with the plan engine's own reader of
// places (src/forms/world.ts) and the list of every country (src/geo/allCountries.ts), so the two can never disagree.
import { eitherScript, simp, simpPlace } from "../zhFold";
import { seatsSaid } from "./seats";
import { businessNamesOut, placeTypos, territoryIn, worldPlaces, unaccent } from "../forms/world";
import { BAR_NOT_PLACE, BAR_NO_DRINK, BURGER_WORDS, CANDY_STORES, SANDWICH, CONVENIENCE_STORES, DISH_BAR, EATS, FISH_STORES, GROCERY_STORES, LIQUOR_STORES, MARKET_WORDS, MEAT_STORES, POURS, PRODUCE_STORES, SERVICE_BAR, SOFT_BAR, SPECIALTY_STORES, SWEETS, TORTILLA_STORES, WORLD_CAFES, WORLD_TEAS, segmentOf } from "../forms/registry";
import { KNOWN_TOWNS, losAngelesSaid, ZH_CITY, ZH_STATE } from "../forms/usplace";
import { SMOKE_WORDS, alcoholMaker, autoShop, careSalon, deviceTrade, factorySite, moneyShop, sectorNeeds } from "../forms/sectors";
import { tradesOf } from "../forms/trades";
import { SERVES, servedOut, tradeFirst } from "../forms/served";
import { firmTwin } from "../forms/twins";
import { animalBusiness } from "../forms/animals";
import { ZH_CITIES } from "../geo/zhCities";
import { anyCountry, cityAlias, cityAliasAt, cityAliasIn, cityWhole, cityZh, countryInOtherWords, countryNamed, countryZhNames, isCountryName, provinceOf, regionOf, regionWritten, regionZh } from "../geo/allCountries";

/** Every US state (and DC) by its two letters and its name. */
export const STATES: [string, string][] = [["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"], ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"], ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"]];
/** New York City's boroughs and neighborhoods, whose stores get the city's letter grades and food waste rules. */
export const NYC = /^(new york|nyc|manhattan|brooklyn|queens|bronx|the bronx|staten island|flushing|astoria|long island city)$/i;

/** What a business sells, as the first screen's chips show it. */
export const SELLS: { en: string; zh: string }[] = [
  { en: "Milk tea", zh: "奶茶" }, { en: "Coffee", zh: "咖啡" }, { en: "Bakery and desserts", zh: "烘焙甜品" },
  { en: "Restaurant", zh: "餐厅" }, { en: "Grocery", zh: "超市" }, { en: "Retail", zh: "零售" },
  { en: "Importer or online seller", zh: "进口商或电商卖家" }, { en: "Warehouse or 3PL", zh: "仓库或第三方物流" },
  // the product brands whose filings Placetta covers state by state (src/forms/furniture.ts, src/forms/states/products.ts)
  { en: "Furniture", zh: "家具" }, { en: "Mattresses and bedding", zh: "床垫和床上用品" },
  { en: "Laundry detergent and cleaning products", zh: "洗衣液和清洁用品" }, { en: "Packaged food importer", zh: "预包装食品进口商" },
];

/** The cities the city box suggests, and the ones a line names without its state. */
export const CITIES = ["San Antonio, TX", "Fort Worth, TX", "New York, NY", "Flushing, NY", "Brooklyn, NY", "Manhattan, NY", "Queens, NY", "Jersey City, NJ", "Edison, NJ", "Boston, MA", "Philadelphia, PA",
  "Washington, DC", "Chicago, IL", "Houston, TX", "Dallas, TX", "Austin, TX", "Atlanta, GA", "Miami, FL", "Orlando, FL", "Seattle, WA", "Bellevue, WA", "Portland, OR",
  "San Francisco, CA", "San Jose, CA", "Oakland, CA", "Cupertino, CA", "Fremont, CA", "Los Angeles, CA", "Arcadia, CA", "Irvine, CA", "San Gabriel, CA", "San Diego, CA",
  "Las Vegas, NV", "Phoenix, AZ", "Denver, CO", "Minneapolis, MN", "Detroit, MI", "Columbus, OH", "Honolulu, HI"];

export { ZH_CITIES } from "../geo/zhCities";

/** Places outside the United States that sign-up reads on their own, with no state: the four the nightly walk holds
 *  an account in (docs/FLOW-RUNS.md). Until 2026-12-03 a place had to end in a US state, so "Hong Kong" and "上海" were
 *  asked for a state, and "Macau, MO" was planned as a town in Missouri. `state` is what stands where a US state
 *  would: it is never a US state's name or code. */
export const ABROAD: { en: string; zh: string; city: string; state: string; name: string }[] = [
  { en: "hong kong|kowloon", zh: "香港|九龙|九龍", city: "Hong Kong", state: "Hong Kong SAR", name: "香港" },
  { en: "maca[uo]", zh: "澳门|澳門", city: "Macau", state: "Macau SAR", name: "澳门" },
  { en: "shenzhen", zh: "深圳", city: "Shenzhen", state: "China", name: "深圳" },
  { en: "shanghai", zh: "上海", city: "Shanghai", state: "China", name: "上海" },
];
const ABROAD_PLACES = new Set(ABROAD.map(a => `${a.city}, ${a.state}`));
/** The words for opening or running a business that stand between the place and the business in Chinese: 开, 開, 新开,
 *  开设, 开办, 创办, 创立, 经营, 运营 (and their traditional forms). Until 2026-12-10 only 开 and 開 were read, so a line
 *  with 新开, 开设 or 创办 read no place abroad and started no account (在杭州新开了一家奶茶店), and one with 经营 kept it
 *  in the business's name (纽约经营奶茶店). */
// (开设 and 开办 only where 设 and 办 don't begin the business's own word: 开设计工作室 opens a 设计工作室, a design studio,
// and 开办公用品店 a 办公用品店, an office supply store)
// And the words for setting up or registering a company: 成立, 注册, 设立, 创建. Until 2026-12-10 none was read, so
// 在纽约注册公司 started an account named 注册公司, 我想在纽约成立一家奶茶店 one named 成立一家奶茶店, and with a place abroad
// (在多伦多设立贸易公司) none. 注册 stays with a registered profession or right: 注册会计师事务所 is a CPA firm, 注册商标 a
// trademark.
const ZH_VERB = "新开|新開|开设(?![计計备備施])|開設(?![计計备備施])|开办(?!公)|開辦(?!公)|创办|創辦|创立|創立|经营|經營|运营|營運|成立|设立|設立|创建|創建|"
  + "[注註][册冊](?![会會][计計]|[护護]士|[营營][养養]|建[筑築]|商[标標]|地|[资資]本)|开|開";
/** That word with what may follow it before the business: 了, 咗 or 着, then a measure word with or without 一 (开了一家,
 *  開咗間, 开个, 经营一家). A 家 that starts the business's own name stays with it: 家具店, 家居店, 家电行, 家政公司,
 *  家常菜馆, a 家私 (furniture) shop (until 2026-12-10 开家具店 named the business 具店), but not before 私房菜: until
 *  2026-12-10 开一家私房菜店 named it 一家私房菜店. */
const ZH_OPEN = `(?:${ZH_VERB})(?:了|咗|着|著)?(?:一?(?:家(?!具|居|电|電|政|纺|紡|私(?!房)|俬|常)|间|間|个|個))?`;
/** Words that begin with 开 or 開 and aren't the word for opening, kept in the business's name: a place (开罗, 开普敦, 开封,
 *  开曼群岛), a pistachio (开心果), a development zone (开发区), open-plan (开放式), a locksmith (开锁). Until 2026-12-10
 *  the name lost each 开: 在纽约开开心果专卖店 was named 心果专卖店, and 在开封开奶茶店 封奶茶店. 开罗马 is still opening a
 *  Roman one. */
const ZH_OPEN_WORD = "[开開](?:罗(?!马)|羅(?!馬)|普敦|封|曼群岛|曼群島|心果|发区|發區|放式|锁|鎖)";
/** Ends in a US state ("Shanghai, WV" is a town in West Virginia). Macau's own code is MO and no town in Missouri carries
 *  its name, so "Macau, MO" is Macau. */
const usTail = (v: string, a: (typeof ABROAD)[number]) => {
  const tail = /,\s*([A-Za-z .]+?)\.?(?:\s+\d{5}(?:-\d{4})?)?\s*$/.exec(v)?.[1]?.trim().toLowerCase().replace(/\./g, "");
  const us = tail ? STATES.find(([c, n]) => c.toLowerCase() === tail || n.toLowerCase() === tail) : undefined;
  return !!us && !(a.city === "Macau" && us[0] === "MO");
};
// what may stand beside the name in a place: a district before it, its region after it, never a sentence
const ZH_BESIDE = /^(?:中国|中國|广东省?|廣東省?|特别行政区|特別行政區|市|在|[\s,，.·]|香港|九龙|九龍|澳门|澳門|氹仔|路环|路環|南山区?|福田区?|罗湖区?|宝安区?|龙岗区?|前海|浦东(?:新区)?|静安区?|黄浦区?|徐汇区?|闵行区?|长宁区?)*$/;
/** A place in Chinese, as the plan names it: 纽约法拉盛, 香港, 武汉, 冰岛. undefined when it has no Chinese name here. */
export const zhPlace = (place: string): string | undefined => ZH_CITIES.find(([, en]) => en === place)?.[2]
  ?? (/,\s*[A-Z]{2}$/.test(place) ? Object.entries(ZH_CITY).find(([, en]) => en === place)?.[0] : farPlace(place)?.name);
/** What may follow a city's name in Chinese and still be the city: 纽约州, 纽约市, 费尔法克斯县, 洛杉矶市中心. Not the 市 that starts
 *  a word of its own (纽约市场推广公司 is a marketing firm). Until 2026-12-24 在纽约市开奶茶店 named the account 市奶茶店. */
const ZH_TAIL = "(?:州|市中心|市区|市區|市(?![场場集政民值内內容])|郡|县|縣)?";
const ZH_TOWNS = Object.entries(ZH_CITY).sort((a, b) => b[0].length - a[0].length);
/** A US town named in Chinese that ZH_CITIES doesn't list (泽西市, 爱迪生, 李堡, 坦帕), read by the plan's own names for its
 *  towns, the longest first. Not where the line puts it in another state (德州阿灵顿 is in Texas, the list's Arlington in
 *  Virginia), and 新泽西市场 holds no 泽西市. Until 2026-12-24 a line naming 30 of the 55 US cities the website offers read
 *  no place in Chinese: 在泽西市开奶茶店 started no account. */
function zhTown(t: string): { place: string; said: string; name: string } | null {
  const s = simp(t);   // simp keeps each character's place, so what it read is cut from the line as typed
  for (const [zh, en] of ZH_TOWNS) {
    const at = s.indexOf(zh);
    if (at < 0 || (zh === "泽西市" && (s[at - 1] === "新" || s[at + 3] === "场"))) continue;
    const before = s.slice(0, at).replace(/州$/, ""), named = Object.keys(ZH_STATE).filter(n => before.endsWith(n.replace(/州$/, ""))).sort((a, b) => b.length - a.length)[0];
    if (named && ZH_STATE[named] !== en.slice(-2)) continue;
    const tail = new RegExp(`^${ZH_TAIL}`).exec(s.slice(at + zh.length))?.[0] ?? "";
    return { place: en, said: t.slice(at, at + zh.length + tail.length), name: zh };
  }
  return null;
}
/** A place as it is shown: "Hong Kong SAR", not "Hong Kong, Hong Kong SAR" (a city that is its own region is said once). */
export const placeLabel = (place: string) => { const m = /^(.+?),\s*(.+)$/.exec(place); return m && m[2].startsWith(m[1]) ? m[2] : place; };
/** A place, as typed in the place box or named after "in": "Hong Kong", "Kowloon, Hong Kong", "Shenzhen, Guangdong",
 *  "Macau SAR", "上海市", "澳門". Not a sentence that happens to hold the name ("a Shanghai dumpling shop"). */
export function abroadPlace(v: string): (typeof ABROAD)[number] | null {
  for (const a of ABROAD) {
    const zh = new RegExp(a.zh).exec(v);
    if (zh) { if (ZH_BESIDE.test(v.replace(new RegExp(a.zh, "g"), ""))) return a; continue; }
    // between commas: one part is the name itself ("Hong Kong", "Macau SAR"), the others a district or a region of up
    // to three words ("Nanshan", "Guangdong", "China"). "a Shanghai dumpling shop" has no part that is the name.
    const parts = v.split(/[,，]/).map(x => x.trim()).filter(Boolean);
    const named = parts.some(x => new RegExp(`^(?:${a.en})(?:\\s+SAR)?$`, "i").test(x));
    if (named && parts.length <= 3 && parts.every(x => /^[A-Za-z .'-]+$/.test(x) && x.split(/\s+/).length <= 3) && !usTail(v, a)) return a;
  }
  return null;
}
/** The place abroad a whole line says the business is in: after "in", "at" or a comma, or at its start before a comma;
 *  in Chinese after 在, or first and followed by 开 or a comma. "Hong Kong style cafe" and "上海菜馆" name a cuisine. */
export function abroadIn(t: string): (typeof ABROAD)[number] | null {
  for (const a of ABROAD) {
    if (new RegExp(`(?:在|位于|位於)\\s*(?:中国|中國)?(?:${a.zh})|^(?:中国|中國)?(?:${a.zh})(?:市)?\\s*(?=${ZH_VERB}|[,，]|$)|[,，]\\s*(?:中国|中國)?(?:${a.zh})(?:市)?\\s*$`).test(t)) return a;
    if (new RegExp(`(?:\\b(?:in|at|near)\\s+(?:[A-Za-z'-]+,\\s*)?|,\\s*|^)(?:${a.en})\\b(?!\\s*[- ]?style)(?=\\s*(?:SAR\\b)?\\s*(?:,|$|\\.|\\s+(?:china|sar)\\b))`, "i").test(t) && !usTail(t, a)) return a;
  }
  return null;
}

/** A place that pours drinks: a bar, a pub, a tavern (not a "candy bar", a "bar stool" or the "bar exam"). */
// a counter called a bar for what it serves or does (a juice, taco or blowout bar) is no drinking place on a form, nor a
// bar exam or a bar stool (src/forms/registry.ts). A plural "bars" is read with POURS, which leaves out gold, pull-up and
// granola bars (GOODS_BAR): until 2026-12-10 "Gold bars" and "Lemon bars" were a drinking place on the forms
const BAR_WORDS = new RegExp(String.raw`(?<!\b(?:${SOFT_BAR}|${DISH_BAR}|${SERVICE_BAR})\s)\bbar\b(?!\s+(?:${BAR_NOT_PLACE}|${BAR_NO_DRINK}))|\bpubs?\b|\btaverns?\b|酒吧`, "i");
/** And the drinking places the plan's own food test reads (POURS, src/forms/registry.ts): a saloon, a taproom, a biergarten. */
export const DRINKS = new RegExp(`${BAR_WORDS.source}|${POURS.source}`, "i");
/** What a place that serves meals says it serves (the form prefill's restaurant reads it too, src/plan/prefill.ts): until
 *  Dec 9 a pizza, taco, ramen or sandwich "shop" was a retail store here, and a pizzeria, taqueria, steakhouse or grill
 *  named no kind at all. */
const MEAL_WORDS = new RegExp(String.raw`restaurant|hot ?pot|noodle|dumpling|bbq|barbecue|kitchen(?!er|ware)|pizza(?!zz)|pizzeria|\btacos?\b|taqueria|\bsushi(?!l)|\bramen|\bpho\b|banh mi|${SANDWICH}|\bdeli\b|${BURGER_WORDS}|\bgrill\b|\bbar (?:and|&) grille\b|steakhouse|gastropub|\bdiner\b|bistro|trattoria|osteria|izakaya|eatery|cafeteria|canteen|catering|\bpoke\b|\bacai\b|kebab|shawarma|falafel|\bgyros?\b|\b(?:chicken|buffalo|hot|bbq|boneless|fried) wings\b|\bwings (?:and|&) (?:fries|beer|rings)\b|\bwing (shop|joint|spot|stop|bar|place|house)\b|(fried|hot|rotisserie) chicken|chicken (wings?|shop|joint|spot|place|restaurant|house)|hot ?dog (?:stands?|carts?|shops?|joints?|places?|spots?|trucks?|restaurants?|stops?|houses?|kiosks?|vendors?)\b|hot ?dogs\b|\bsalads?\b(?!\s+(?:spinners?|tongs))|empanadas?|tamales?|\barepas?\b|\boysters?\b|dim sum|\bcurry (?:house|shop|restaurant|place|kitchen|spot|joint|bar|stand|truck|cafe|hut)s?\b|biryani|tandoori|\bsoups?\b|(?:juice|smoothie)s? (?:bars?|shops?|stands?|places?|spots?|cafes?|kiosks?|trucks?|carts?)\b|food hall|餐厅|火锅|面馆|饭店|饺子|烧烤|餐馆|披萨|比萨(?:店|饼|餐|馆|铺)|炸鸡|汉堡(?:店|包|餐|馆|铺|王)|鸡翅|热狗|沙拉(?:店|馆|吧|铺|餐)|河粉|越南粉|肠粉|粉店|寿司|拉面|烤鸭|烧腊|料理|小吃|菜馆|饭馆|酒楼|快餐|食堂|串串|麻辣烫|卤味|粥|酒家|茶楼|排档|[云雲]吞|馄饨|车仔面|盐酥鸡|饭堂|烧味|便当|[凉涼]皮|煎饼|牛杂|鸡排|烤肉|点心|包子|面店|面铺|面档`, "i");
/** And the meals and eating places the plan's own food test reads (EATS, src/forms/registry.ts): a burrito shop, a crab shack, a taproom. */
export const MEALS = new RegExp(`${MEAL_WORDS.source}|${EATS.source}`, "i");
/** The kinds of business the chips stand for, from the words people use for them. */
export const KINDS: [RegExp, string][] = [
  // products first: a "coffee table" is furniture, and a food importer isn't a restaurant
  [/mattress|bedding|\bpillows?\b|\bcomforters?\b|床垫|床上用品|枕头|被子/i, "Mattresses and bedding"], [/furniture|\bsofas?\b|\bcouch|upholster|\bdressers?\b|家具|沙发|衣柜/i, "Furniture"],
  [/detergent|laundry (liquid|pods?|powder|products?)|cleaning (products?|supplies)|household cleaners?|disinfectant|dish ?soap|洗衣液|洗衣粉|洗涤|清洁用品|清洁剂|消毒液|日化/i, "Laundry detergent and cleaning products"],
  [/packaged food|food (import|brand|distribut)|snack (import|brand)|import(s|ing|er|ers)? (food|snacks)|预包装|食品进口|进口食品|零食进口/i, "Packaged food importer"],
  // a store for a cook's or a bartender's tools sells them: "BBQ grill shop", "pizza oven store", "bar supply store" (until Dec 9 a restaurant)
  [/kitchen ?wares?|cookware|\b(kitchen|restaurant) (supply|supplies|equipment)\b|\b(grills?|smokers?|ovens?|kettles?|griddles?) (stores?|shops?|supply|supplies|dealers?|showrooms?|retailers?|outlets?)\b|pizza ovens?|tea ?kettles?|\bbar ?(supply|supplies|equipment|tools|ware)\b|厨具|厨房用品/i, "Retail"],
  // and the tea houses and cafés named in the other languages Placetta speaks (WORLD_TEAS, WORLD_CAFES, src/forms/registry.ts)
  [new RegExp(`milk ?tea|bubble tea|boba|tea ?(shop|store|house|room|garden|parlou?r|salon)|teahouse|tearoom|奶茶|茶饮|果茶|珍珠|茶馆|茶室|${WORLD_TEAS}`, "i"), "Milk tea"], [new RegExp(`coffee|caf[eé]|咖啡|${WORLD_CAFES}`, "i"), "Coffee"],
  // and the sweets a frozen yogurt shop, a paletería, a pie shop or a creamery is named for (SWEETS, src/forms/registry.ts)
  [new RegExp(`bakery|bake|dessert|dairy bars?|(?<!pan)cake|pastr(y|ies)|patisserie|donut|doughnut|bagel|cookie|crepe|creperie|ice cream|gelato|churro|烘焙|甜品|面包|蛋糕|甜甜圈|冰淇淋|${SWEETS.source}`, "i"), "Bakery and desserts"],
  [new RegExp(`${MEALS.source}|${DRINKS.source}|brewery|breweries`, "i"), "Restaurant"], [new RegExp(`grocery|groceries|supermarket|超市|生鲜|${GROCERY_STORES}|${MEAT_STORES}|${FISH_STORES}|${PRODUCE_STORES}|${CANDY_STORES}|${SPECIALTY_STORES}|${CONVENIENCE_STORES}|${TORTILLA_STORES}|${MARKET_WORDS}`, "i"), "Grocery"], [/import|e-?commerce|online|amazon|进口|电商|跨境/i, "Importer or online seller"],
  // and a liquor store named in another language (LIQUOR_STORES, src/forms/registry.ts): until 2026-12-10 "Licorería en
  // Houston, TX", "Slijterij in Houston, TX" or "주류 판매점 in Houston, TX" started no account
  // and a tobacco or vape shop or a hookah lounge named in any language (SMOKE_WORDS, src/forms/sectors.ts): until
  // 2026-12-10 "Tabaquería in Houston, TX", "Табачный магазин in Houston, TX" or "Кальянная in Houston, TX" started none
  [/warehouse|3pl|fulfil|仓库|物流/i, "Warehouse or 3PL"], [new RegExp(`retail|boutique|store|shop|零售|门店|商店|${LIQUOR_STORES}`, "i"), "Retail"], [SMOKE_WORDS(), "Retail"]];

/** The chips for a place that serves food: given only where the plan reads the line as one (readLine). */
const FOOD_CHIPS = new Set(["Restaurant", "Coffee", "Milk tea", "Bakery and desserts"]);

/* ------------------------------------------------------------------ any place abroad */

/** A place abroad as sign-up keeps it: the city, what stands where a US state would (the country's name; never a US
 *  state's), the place in Chinese, and the words of the line that named it. */
export type Far = { city: string; state: string; name: string; said?: string };
/** Latin-written cities read without their country: only where the name can't be a town in the United States (the
 *  mainland's, Hong Kong's, Macau's and Taiwan's, in pinyin). "Paris" alone may be Texas; "Paris, France" is not. */
const BARE_CITY_OK = new Set(["CN", "HK", "MAC", "TW"]);
/** More of the registry's cities (src/forms/world.ts) read without their country, by these names: no town in the United
 *  States goes by them, so "Ramen shop in Tokyo" starts in Japan as "Ramen shop in Osaka" does (ABROAD_CITIES in
 *  src/geo/allCountries.ts), and as the plan's own reading already had it. Until 2026-12-09 the biggest cities the
 *  registry holds (Tokyo, Mexico City, São Paulo, Nairobi, Istanbul) asked for their country again on the first screen
 *  and in a first text, though "Osaka", "Busan" and "Accra" didn't. A name a US town also goes by still waits for its
 *  country: "London" (Kentucky), "Toronto" (Ohio), "Manila" (Arkansas), "Toluca" (Illinois), "Medina" (Ohio), "Mecca"
 *  (California), "Johannesburg" (California), "Bogota" (New Jersey), "Turin" (Georgia), "Gothenburg" (Nebraska); so do
 *  "Monterrey" and "Puebla", a letter from Monterey and Pueblo, and "Casablanca", Casa Blanca in New Mexico. */
export const BARE_NAMES: Record<string, string> = {
  tokyo: "Tokyo", shibuya: "Tokyo", shinjuku: "Tokyo", ginza: "Tokyo",
  "mexico city": "Mexico City", "ciudad de mexico": "Mexico City", cdmx: "Mexico City", polanco: "Mexico City", condesa: "Mexico City", "roma norte": "Mexico City", coyoacan: "Mexico City",
  guadalajara: "Guadalajara", cancun: "Cancún", zapopan: "Zapopan", tijuana: "Tijuana", queretaro: "Querétaro", "san pedro garza garcia": "San Pedro Garza García",
  "sao paulo": "São Paulo", "buenos aires": "Buenos Aires", "kuala lumpur": "Kuala Lumpur", "bukit bintang": "Kuala Lumpur", bangkok: "Bangkok",
  "ho chi minh city": "Ho Chi Minh City", "ho chi minh": "Ho Chi Minh City", saigon: "Ho Chi Minh City", jakarta: "Jakarta", nairobi: "Nairobi", auckland: "Auckland",
  helsinki: "Helsinki", graz: "Graz", aarhus: "Aarhus", dusseldorf: "Düsseldorf", "the hague": "The Hague", utrecht: "Utrecht",
  riyadh: "Riyadh", jeddah: "Jeddah", jidda: "Jeddah", dammam: "Dammam", doha: "Doha", "kuwait city": "Kuwait City", manama: "Manama", muscat: "Muscat",
  sharjah: "Sharjah", ajman: "Ajman", "ras al khaimah": "Ras Al Khaimah", "al ain": "Al Ain", istanbul: "Istanbul", ankara: "Ankara", izmir: "Izmir", antalya: "Antalya",
  "tel aviv": "Tel Aviv", haifa: "Haifa",
};
/** A city the registry knows, said by one of BARE_NAMES ("Tokyo", "Saigon", "CDMX"); undefined for any other name. */
export const bareCity = (name: string): string | undefined => BARE_NAMES[unaccent(name ?? "").toLowerCase().replace(/\s+/g, " ").trim()];
/** China's provinces and autonomous regions, as an address there names one before the city (浙江省杭州, 广西南宁): with
 *  the city read, the province is part of the address, not of the business. Until 2026-12-10 only 广东 was read. */
const CN_PROVINCE = /^(?:河北|山西|辽宁|吉林|黑龙江|江苏|浙江|安徽|福建|江西|山东|河南|湖北|湖南|广东|海南|四川|贵州|云南|陕西|甘肃|青海|内蒙古|广西|西藏|宁夏|新疆)(?:省|(?:壮族|回族|维吾尔)?自治区)?$/;
/** A province's Chinese name that a US city's is too: 安大略 is Ontario, California, as well. */
const SHARED_ZH = new Set(["安大略"]);
const ZH_ADMIN = /^(?:[省市区區县縣州郡都府道]|特别行政区|特別行政區|共和国|共和國|王国|王國|中国|中國|[\s,，.·])*$/;
const titled = (x: string) => x.replace(/(^|[\s-])(\p{L})/gu, (_m, a: string, b: string) => a + b.toUpperCase());
/** The names Taiwan and Hong Kong give places that the mainland names otherwise (雪梨 is 悉尼, Sydney; 杜拜 is 迪拜,
 *  Dubai; 蒙特婁 is 蒙特利尔, Montréal), as the place fold writes them. Read only where a place is read (farPlace), never
 *  in what finds a place in a whole line (countryNamed, worldPlaces): some are everyday words too (雪梨 is a pear, 杜林
 *  a name). Until 2026-12-10 a place written with one started no account. */
const TW_NAMES: [RegExp, string][] = ([["雪梨", "悉尼"], ["布里斯本", "布里斯班"], ["阿得雷德", "阿德莱德"], ["坎培拉", "堪培拉"],
  ["杜拜", "迪拜"], ["阿布达比", "阿布扎比"], ["利雅德", "利雅得"], ["巴塞隆纳", "巴塞罗那"], ["伊斯坦堡", "伊斯坦布尔"], ["约翰尼斯堡", "约翰内斯堡"],
  ["奈洛比", "内罗毕"], ["拉哥斯", "拉各斯"], ["墨西哥市", "墨西哥城"], ["蒙特娄", "蒙特利尔"], ["卡加利", "卡尔加里"], ["爱德蒙顿", "埃德蒙顿"], ["宿雾", "宿务"],
  ["清奈", "金奈"], ["喀拉蚩", "卡拉奇"], ["可伦坡", "科伦坡"], ["伯明罕", "伯明翰"], ["杜林", "都灵"], ["星加坡", "新加坡"],
  ["沙乌地(?!阿拉伯)", "沙特阿拉伯"], ["多明尼加(?!共和)", "多米尼加"], ["寮国", "老挝"], ["圣文森(?!特)", "圣文森特和格林纳丁斯"], ["史瓦济兰", "斯威士兰"]] as [string, string][]).map(([t, c]) => [new RegExp(t, "g"), c]);
/** A place anywhere outside the United States, as typed in the place box or named after "in": "Reykjavik, Iceland",
 *  "Seoul, South Korea", "Japan", "Wuhan", "武汉", "韩国首尔", "法国巴黎". Read by the plan engine's own reader, so what
 *  starts an account here is what the plan is made for. Not a sentence, and never a place that ends in a US state. */
export function farPlace(v: string): Far | null {
  const r = farPlaceAs(v);
  // a place written in Traditional is read in Simplified too (simpPlace): 多倫多 is Toronto and 臺北 Taipei. Until
  // 2026-12-10 one was read only where the line's fold held its characters, and 299 of 625 places abroad written in
  // Traditional started no account. What reads as typed stays: only a place the fold makes a known city takes over.
  if (!CJK.test(v ?? "")) return r;
  const f = TW_NAMES.reduce((x, [re, cn]) => x.replace(re, cn), simpPlace(v)), g = f === v ? null : farPlaceAs(f);
  if (!g || CJK.test(g.city)) return r;
  // a city the typed name read only as its country is the city (墨西哥市 is Mexico City, not Mexico)
  return !r || CJK.test(r.city) || (r.city === r.state && g.state === r.state && g.city !== g.state) ? g : r;
}
function farPlaceAs(v: string): Far | null {
  const four = abroadPlace(v);
  if (four) return { city: four.city, state: four.state, name: four.name };
  // a province's postal code after it is the address's, not a name: "Ottawa, ON K1P 1J1", "Geelong, VIC 3220"
  const s = (v ?? "").trim().replace(/[.。]+$/, "").replace(/(,\s*)([A-Za-z]{2,3})\.?\s+(?:[A-Za-z]\d[A-Za-z]\s?\d[A-Za-z]\d|\d{4})$/, (m, c: string, r: string) => regionOf(r) ? c + r : m);
  if (!s || s.length > 90) return null;
  const parts = s.split(/[,，]/).map(x => x.trim()).filter(Boolean);
  if (!parts.length || parts.length > 3) return null;
  // an American territory is in no state and is no country: a place of its own, whose plan is the federal steps and what is still to be read there
  const ours = territoryIn(s); if (ours) return BUSINESS.test(simp(ours.town).toLowerCase()) ? null : { city: ours.town, state: ours.en, name: ours.zh };
  const cjk = CJK.test(s);
  if (!cjk && !parts.every(x => /^[\p{L} .'’&()-]+$/u.test(x) && x.split(/\s+/).length <= 5)) return null;
  // the country written in another language Placetta speaks, after its city: "Madrid, España", "Roma, Italia", "Wien,
  // Österreich", "Manila, Pilipinas" read as "Madrid, Spain" (until 2026-12-10, as no place); never beside a US state
  const own = !cjk && parts.length > 1 && !isCountryName(parts[parts.length - 1]) ? countryInOtherWords(parts[parts.length - 1]) : undefined;
  if (own && !parts.some(x => STATES.some(([c, n]) => c === x.toUpperCase() || n.toLowerCase() === x.toLowerCase()))) return farPlace([...parts.slice(0, -1), own.en].join(", "));
  // (a country's or a province's name in Latin letters as a part of its own isn't counted: "北温哥华, British Columbia, Canada")
  if (cjk && parts.filter(x => !isCountryName(x) && !provinceOf(x)).join("").replace(/\s/g, "").length > 14) return null;
  // a city abroad whose Chinese name is read only as the whole place: 札幌, 汉堡市, 日本京都 (cityWhole)
  const whole = cjk && parts.length === 1 ? cityWhole(s) : undefined, wk = whole ? anyCountry(whole.code) : undefined;
  if (whole && wk) return { city: whole.en, state: wk.en, name: `${wk.zh}${whole.said}` };
  const p = worldPlaces(s), k = p.country;
  if (!k || k.code === "US") return null;
  const state = k.code === "CN" ? "China" : k.code === "HK" ? "Hong Kong SAR" : k.code === "MAC" ? "Macau SAR" : k.en;
  const named = !!countryNamed(s) || k.names.test(unaccent(s));
  if (cjk) {
    // a province or state named before the city, as an address there runs ("安大略省多伦多", "卑诗省温哥华", "昆士兰州布里斯班"),
    // names the country and stays in the place, so the plan holds its steps. Until 2026-12-10 none of these started an
    // account, while the city alone did (多伦多).
    // (or in Latin letters as a part of its own, once read: "渥太华, Ontario, Canada")
    const latin = parts.length > 1 ? parts.find(x => !CJK.test(x) && provinceOf(x, k.code)?.startsWith(`${k.code}-`)) : undefined;
    const zr = regionWritten(s) ?? (latin ? { code: provinceOf(latin, k.code)!, said: latin, en: /^[a-z]{2,3}\.?$/i.test(latin) ? latin.replace(/\.$/, "").toUpperCase() : titled(latin) } : undefined);
    const region = zr?.code.startsWith(`${k.code}-`) && (!p.city?.state || p.city.state === zr.code) ? zr : undefined, at = region ? `${region.en}, ${state}` : state;
    // what is left once the country's and the city's own names are out: nothing, an administrative word (市, 省), or,
    // with the country named, a short city name the registry doesn't know (首尔 in 韩国首尔). A business word is neither.
    // a city's Chinese name the registry's list doesn't hold (大阪, 釜山) is read out first, so 日本大阪 is Osaka, and 巴西利亚
    // (Brasília) doesn't lose 巴西 (Brazil) and leave 利亚
    // (what is left beside such a name is then a business word, not another city: 日本大阪烧 is a dish)
    const alias = p.city ? undefined : cityAliasAt(s), own = !!alias && !/[a-z]/.test(alias[0]) && !new RegExp(`^(?:${k.names.source})$`, "i").test(alias[0]);
    // (the city's own names first: 墨西哥城 holds 墨西哥, and until 2026-12-10 was read as Mexico and a city named 城, so
    // 在墨西哥城开餐厅 started no account)
    let rest = own ? s.split(alias![0]).join("") : s;
    for (const a of [...(p.city?.aliases ?? [])].sort((x, y) => y.length - x.length)) if (/[^\x00-\x7f]/.test(a)) rest = rest.split(a).join("");
    // the country's own Chinese names first, the longest first, as Taiwan and Hong Kong write them too (肯亞, 奈及利亞,
    // 卡達, 義大利; the registry's row may hold fewer): until 2026-12-10 在肯亞開設奶茶店 was in a city named 肯亞, and
    // 沙特阿拉伯 lost 沙特 and left 阿拉伯, no place (no account)
    for (const n of countryZhNames(k.code)) rest = rest.split(n).join("");
    rest = rest.replace(new RegExp(k.names.source, "gi"), "");
    if (region) rest = rest.split(region.said).join("");
    rest = rest.replace(/[\s,，]/g, "");
    // the province alone is where it is, as "Ontario, Canada" is (until 2026-12-10, a city named 安大略省); but 安大略 alone,
    // without 省, is also Ontario, California's name, so it is asked about, as "Bakery in Ontario" is
    if (region && !p.city && !own && ZH_ADMIN.test(rest)) return /[省州]$/.test(region.said) || !SHARED_ZH.has(region.said) ? { city: region.en, state, name: `${k.zh}${region.said}` } : null;
    if (ZH_ADMIN.test(rest) || (k.code === "CN" && !!p.city && CN_PROVINCE.test(rest))) return p.city || named ? { city: p.city?.en ?? cityAliasIn(s) ?? k.en, state: at, name: p.city?.zh ?? (own ? `${k.zh}${alias![0]}` : k.zh) } : null;
    if (!(named || region) || p.city || own || rest.length > 5 || KINDS.some(([re]) => re.test(simp(rest))) || BUSINESS.test(simp(rest)) || /[开開店铺舖馆館厅廳]/.test(rest)) return null;
    return { city: rest.replace(/[市]$/, ""), state: at, name: `${k.zh}${rest}` };
  }
  // in Latin letters, between commas: one part is the country itself ("Iceland"), or one of its city names here
  // ("Tbilisi", "Dubai"), or a city the registry knows written without its country where that can't be a US town
  const same = (a: string, b: string) => unaccent(a).toLowerCase() === unaccent(b).toLowerCase();
  const countryPart = parts.find(isCountryName), aliasPart = parts.find(x => !!cityAlias(x));
  const knownPart = p.city ? parts.find(x => same(x, p.city!.en) || p.city!.aliases.some(a => same(a, x))) : undefined;
  // or a province or state of that country, as a part of its own beside the city ("Toronto, ON", "Ottawa, Ontario",
  // "Laval, QC, Canada", "Newcastle, NSW"), which no US address ends in. It stays in the place, so the plan holds the
  // province's steps. Until 2026-12-10 none of these started an account but a city the reader knew alone (Calgary,
  // Mississauga), and "Toronto, ON, Canada" read as a city named "ON".
  const regionPart = parts.length > 1 ? parts.find(x => regionOf(x)?.code === k.code || (!!countryPart && !!provinceOf(x, k.code)?.startsWith(`${k.code}-`))) : undefined;
  if (countryPart || aliasPart || regionPart) {
    // the city is the last part before them: "Westboro, Ottawa, ON" is in Ottawa
    const other = [...parts].reverse().find(x => x !== countryPart && x !== regionPart && !isCountryName(x));
    if (regionPart && !other && !p.city && !aliasPart) return /^[a-z]{2,3}\.?$/i.test(regionPart) ? null : { city: titled(regionPart), state, name: `${k.zh}${regionZh(regionPart) ?? ""}` };
    const region = regionPart ? (/^[a-z]{2,3}\.?$/i.test(regionPart) ? regionPart.replace(/\.$/, "").toUpperCase() : titled(regionPart)) + ", " : "";
    // its Chinese name where the city has one here ("Ottawa, Canada" is 加拿大渥太华, as 渥太华 is), not the country's alone
    const city = p.city?.en ?? (aliasPart ? cityAlias(aliasPart)! : other ? titled(other) : k.en), zh = cityZh(k.code, city) ?? (regionOf(city)?.code === k.code ? regionZh(city) : undefined);
    return { city, state: region + state, name: p.city?.zh ?? (zh ? `${k.zh}${zh}` : k.zh) };
  }
  if (p.city && knownPart && (BARE_CITY_OK.has(k.code) || bareCity(knownPart) === p.city.en)) return { city: p.city.en, state, name: p.city.zh };
  // a neighbourhood and its city, each a name the registry gives that city ("Kreuzberg, Berlin", "Soho, London", "Ikeja,
  // Lagos"): a US address ends in its state, never in a city abroad. Until 2026-12-09 these asked for the country too.
  const names = (x: string) => !!p.city && (same(x, p.city.en) || p.city.aliases.some(a => same(a, x)));
  if (p.city && parts.length > 1 && parts.every(names)) return { city: p.city.en, state, name: p.city.zh };
  return null;
}
/** The places to try in a Chinese line that holds 开 or 開 inside its place: what follows 在 (or the line's start, when it
 *  starts with 开) up to each later 开, longest first, where it holds a 开 of its own ("开罗" in 在开罗开奶茶店, "南非开普敦"). */
function openSpans(t: string): string[] {
  const starts = [...t.matchAll(/(?:在|位于|位於)\s*/g)].map(m => m.index! + m[0].length);
  if (/^[开開]/.test(t)) starts.unshift(0);
  const out: string[] = [];
  for (const from of starts) {
    const span = t.slice(from).split(/[，,。]/)[0];
    const ends = [...span.matchAll(/[开開]/g)].map(m => m.index!).filter(i => i > 0 && i <= 14).reverse();
    for (const i of ends) { const x = span.slice(0, i).trim(); if (/[开開]/.test(x) && CJK.test(x) && !out.includes(x)) out.push(x); }
  }
  return out;
}
/** The place abroad a whole line says the business is in: what follows "in", "at" or "near", or the last parts of an
 *  address; in Chinese, what stands between 在 and 开, before 开 at the start, or after the last comma. A name that is
 *  only part of what the business is ("Thai restaurant", "Japan-style curry", 韩国料理) is not where it is. */
export function farIn(t: string): Far | null {
  const four = abroadIn(t);
  if (four) return { city: four.city, state: four.state, name: four.name };
  const tries: string[] = [];
  // a place whose name holds 开 or 開 (开罗, 开普敦, 开曼群岛, 南非开普敦) is read through it, the longest that reads first:
  // that 开 is the name's, not the word for opening. Until 2026-12-10 在开罗开奶茶店 read no place, and 在南非开普敦开奶茶店 was
  // in South Africa with a business named 普敦奶茶店
  tries.push(...openSpans(t));
  const zh = new RegExp(`(?:在|位于|位於)\\s*([^开開，,。]{1,14}?)\\s*(?:${ZH_VERB}|[，,]|$)`).exec(t) ?? new RegExp(`^([^开開，,。在]{1,14}?)(?:${ZH_VERB})`).exec(t) ?? /[，,]\s*([^，,。]{1,14})$/.exec(t);
  if (zh && CJK.test(zh[1])) tries.push(zh[1]);
  const en = /\b(?:in|at|near)\s+([^?!]+?)\s*$/i.exec(t);
  if (en) {
    tries.push(en[1]); const ps = en[1].split(",");
    // a street before the city, its province and the country ("at 12 Main St, Ottawa, ON, Canada"): the last three
    if (ps.length > 3 && provinceBefore(ps[ps.length - 2], ps[ps.length - 1])) tries.push(ps.slice(-3).join(","));
    if (ps.length > 2) tries.push(ps.slice(-2).join(","), ps.slice(-1)[0]);
  }
  // in another language, with no "in" before the place: a city the country knows before the country the line ends in
  // ("Mgahawa Nairobi, Kenya"), or a city it knows after the last comma ("Coffee shop, Jaipur"); until 2026-12-10 neither
  // read. A country alone after a comma isn't read as where the business is ("Pet grooming, Jersey", "Deli, Jordan").
  if (!en && !CJK.test(t)) {
    const ps = t.split(",").map(x => x.trim()).filter(Boolean), last = ps[ps.length - 1] ?? "";
    // with its province between ("Coffee shop, Toronto, ON, Canada"), the city, the province and the country
    if (ps.length > 2 && (isCountryName(last) || countryInOtherWords(last)) && provinceBefore(ps[ps.length - 2], last)) tries.push(ps.slice(-3).join(", "));
    if (ps.length > 1 && (isCountryName(last) || countryInOtherWords(last))) {
      const ws = ps[ps.length - 2].split(/\s+/);
      for (let n = 1; n < Math.min(4, ws.length); n++) { const w = ws.slice(-n).join(" "), x = `${w}, ${last}`; if (farPlace(x) && (worldPlaces(x).city || cityAlias(w))) { tries.push(x); break; } }
    }
    if (ps.length > 2 && territoryIn(ps.slice(-2).join(", "))) tries.push(ps.slice(-2).join(", "));      // "Coffee shop, San Juan, PR 00901"
    if (ps.length > 1 && (worldPlaces(last).city || cityAlias(last) || territoryIn(last))) tries.push(last);
  }
  for (const x of tries) { const far = farPlace(x.trim()); if (far) return { ...far, said: x.trim() }; }
  return null;
}

/** "Flushing, NY" or "Flushing, New York": the city and its two-letter state. One of the places abroad (ABROAD) reads on
 *  its own: "Hong Kong", "澳門", "Shenzhen, Guangdong". */
export function parsePlace(v: string): { city: string; state: string } | null {
  // "Hollywood, LA" is "Hollywood, Los Angeles, CA", read as its last two parts (src/forms/usplace.ts, losAngelesSaid)
  const la = losAngelesSaid(v);
  if (la !== v) v = la.split(",").slice(-2).join(",");
  const far = farPlace(v);
  if (far) return { city: far.city, state: far.state };
  // with its ZIP or without ("Alhambra, CA 91801"), and Hawaii as the state writes it ("Kona, Hawaiʻi", "Hawai'i")
  const m = /^\s*([^,]+?)\s*,\s*([A-Za-z .'ʻ‘’]+?)(?:\s+\d{5}(?:-\d{4})?)?\s*$/.exec(v);
  if (!m) return null;
  const st = m[2].trim().toLowerCase().replace(/[.'ʻ‘’]/g, "");
  const hit = STATES.find(([c, n]) => c.toLowerCase() === st || n.toLowerCase() === st);
  return hit ? { city: m[1].trim(), state: hit[0] } : null;
}

/** The street a line names, if it names one ("150 N First St" from "Milk tea shop at 150 N First St, San Jose, CA"),
 *  with its ZIP code when the line has one, so the address is never typed twice. "" when there is none. */
export function streetIn(t: string): string {
  const m = /\b(\d{1,6}[A-Za-z]?(?:\s+[A-Za-z0-9.'-]+){1,5}?\s+(?:St|Street|Ave|Avenue|Blvd|Boulevard|Rd|Road|Dr|Drive|Way|Ln|Lane|Pl|Place|Ct|Court|Pkwy|Parkway|Hwy|Highway|Ter|Terrace|Sq|Square|Cir|Circle|Broadway)\.?)(?=[\s,]|$)/i.exec(t);
  return m ? m[1].replace(/\s+/g, " ").trim() : "";
}
export const zipIn = (t: string) => /\b(\d{5})(?:-\d{4})?\s*$/.exec(t.trim())?.[1] ?? "";

// a question to Odelia keeps its question mark ("...a bakery in Portland, ME?")
const ZIP_AT_END = String.raw`(?:\s+\d{5}(?:-\d{4})?)?[\s?!.]*$`;
const STATE_WORD = String.raw`[A-Za-z .'\u02bb\u2018\u2019]+?`;
/** The place a line names itself, as typed: after "in" or "at" ("in Alhambra, CA", "in Kreuzberg, Berlin"), or in an
 *  address's last two parts ("at 12 Elm St, Dayton, OH 45402"), with its ZIP or without; or, with a ZIP to show it is an
 *  address, a town and its state's two capitals with no comma ("in Alhambra CA 91801"). Until 2026-12-09 a ZIP after
 *  the state ("Bakery in Alhambra, CA 91801") left the line with no place, unless the city was one the box suggests. */
export function statedPlace(t: string): string { return stated(t)?.said ?? ""; }
/** A part of an address is a province or state of the country the address ends in: "ON", "Ontario", and beside
 *  "Australia" "WA" too. */
const provinceBefore = (part: string, country: string) => !!regionOf(part) || !!provinceOf(part, (countryNamed(country) ?? countryInOtherWords(country))?.code);
const STATED = [new RegExp(String.raw`\b(?:in|at)\s+([A-Za-z .'-]+,\s*${STATE_WORD})${ZIP_AT_END}`, "i"), new RegExp(String.raw`,\s*([A-Za-z .'-]+,\s*${STATE_WORD})${ZIP_AT_END}`)];
function stated(t: string): { said: string; city: string; state: string } | null {
  // an address's last two parts aren't its place when the first of them is a province abroad: "Ottawa, Ontario, Canada"
  // is in Ottawa (until 2026-12-10 it read as a city named Ontario), and is read whole below
  for (const re of STATED) { const m = re.exec(t), p = m && parsePlace(m[1]); if (p && !(re === STATED[1] && !/^[A-Z]{2}$/.test(p.state) && provinceBefore(m![1].split(",")[0], m![1].split(",").slice(1).join(",")))) return { said: m![1].trim(), ...p }; }
  const bare = /\b(?:in|at)\s+([A-Za-z .'-]+?),?\s+([A-Z]{2})\s+\d{5}(?:-\d{4})?[\s?!.]*$/.exec(t);
  if (bare && STATES.some(([c]) => c === bare[2])) return { said: `${bare[1].trim()}, ${bare[2]}`, city: bare[1].trim(), state: bare[2] };
  // after the word for "in" or "at" in another language Placetta speaks: "Panadería en Pasadena, TX", "Taquería en Santa
  // Ana, CA", "Salón de belleza en El Paso, TX", "Restaurante en Madrid, España" (until 2026-12-10 only a city the box
  // suggests read, so "Panadería en Houston, TX" started and "Panadería en Pasadena, TX" didn't)
  const o = otherAt(t, rest => !!placeAfter(rest));
  return o ? { said: o.rest, ...placeAfter(o.rest)! } : null;
}
/** What follows such a word, when it is a place: a city and its US state, or a place abroad written as names
 *  ("Kafe di Jakarta, Indonesia", "Boulangerie à Dakar, Sénégal"). Not words that only end in one: "a full kitchen,
 *  Paris, France" and "a filing change, Lima, Peru" aren't places. */
function placeAfter(rest: string): { city: string; state: string } | null {
  const p = parsePlace(rest);
  if (!p) return null;
  if (/^[A-Z]{2}$/.test(p.state)) return p;
  // each part a name, its words capitalized but for the small ones inside a name ("Rio de Janeiro", "Dar es Salaam")
  const parts = rest.split(/[,，]/).map(x => x.trim()), named = (x: string) => x.split(/\s+/).length <= 4 &&
    x.split(/\s+/).every((w, i) => /^\p{Lu}[\p{L}\p{M}'’.-]*$/u.test(w) || (i > 0 && /^(?:de|del|da|do|dos|das|di|du|des|la|le|el|es|al|of|am|an|der|sur)$/.test(w)));
  return parts.length <= 3 && parts.every(named) ? p : null;
}
/** "In" or "at" in the other languages Placetta speaks, before a place: Spanish "en", Portuguese "em", "no", "na",
 *  French "à", "au", "aux", "dans", Italian "a", "nel", "nella", Dutch "te", Nordic "i", Vietnamese "ở", "tại",
 *  Indonesian and Malay "di", Filipino "sa", Swahili "katika". In lower case only: "Studio A" keeps its "A". */
const OTHER_AT = /(?<=\s)(?:en|em|no|na|à|a|au|aux|dans|nel|nella|te|i|ở|tại|di|sa|katika)\s+/gu;
/** The place after the last such word that reads as one, and where the word starts; the last first, so a word inside
 *  the business ("Voy a abrir una panadería en Pasadena, TX") is not where it is. */
function otherAt(t: string, reads: (rest: string) => boolean): { at: number; rest: string } | null {
  const ms = [...t.matchAll(OTHER_AT)];
  for (let i = ms.length - 1; i >= 0; i--) {
    // with its article, in lower case, before the name: "en el Bronx" is the Bronx; "en El Paso" stays El Paso
    const rest = t.slice(ms[i].index! + ms[i][0].length).replace(/[\s?!.]+$/u, "").replace(/^(?:el|la|los|las|le|les|il|lo|os|as|o)\s+(?=\p{Lu})/u, "").trim();
    if (rest && reads(rest)) return { at: ms[i].index!, rest };
  }
  return null;
}
/** Whether a place as typed only wraps a listed city's name ("Austin, TX") in that city's own state: "the heart of
 *  Austin, TX" and "Brooklyn Heights, NY" do; "Portland, ME" doesn't (another state), and nor does a town of its own the
 *  town list knows ("Miami Beach, FL", src/forms/usplace.ts). */
function wraps(a: { city: string; state: string }, listed: string): boolean {
  // the state is all after the city's part: "Ottawa, ON, Canada" is in "ON, Canada"
  const [its, ...rest] = listed.toLowerCase().split(/,\s*/), st = rest.join(", ");
  if (a.state.toLowerCase() !== st) return false;
  const city = a.city.toLowerCase().replace(/\s+/g, " ");
  if (city === its) return true;
  return new RegExp(`\\b${its}\\b`).test(city) && !KNOWN_TOWNS.some(k => k.state === a.state && k.names.includes(city));
}

/** What a line says: the city and state ("Flushing, NY", or the words as typed after "in"), what it sells (one of the
 *  chips' English names, or "" when it names none) and whether it's already open. */
export function readLine(line: string): { place: string; sell: string; open: boolean; said?: string; placeZh?: string } {
  // the place is read with a place's name inside the business's name read out: "Chicago pizza shop in Houston" is in
  // Houston (until 2026-12-09 it started an account in Chicago), and what it sells from the whole line
  // and "Hollywood, LA" is in Los Angeles, not Louisiana (src/forms/usplace.ts, losAngelesSaid)
  const t = businessNamesOut(losAngelesSaid(line)), low = t.toLowerCase();
  // a place abroad is read last and only where the line says the business is there (abroadIn): 上海菜馆 is a cuisine
  const zhCity = ZH_CITIES.find(([re, en]) => !ABROAD_PLACES.has(en) && re.test(t));
  let place = zhCity?.[1] ?? "";
  // a city's name two countries share, with the other country before it, is that country's city: 新西兰奥克兰 is Auckland
  // and 智利圣地亚哥 Santiago (until 2026-12-10 Oakland and San Diego); 奥克兰 alone stays Oakland
  let far0: Far | null = null;
  if (zhCity) {
    // read in Simplified too, with what it read taken back to the line as typed (simp keeps each character's place)
    const st = simp(t), far = farIn(t) ?? farIn(st), m = zhCity[0].exec(t)?.[0];
    const at = far?.said ? st.indexOf(simp(far.said)) : -1, said = far?.said && at >= 0 ? t.slice(at, at + far.said.length) : far?.said;
    if (far && said && m && simp(said).endsWith(simp(m)) && simp(said) !== simp(m)) { place = ""; far0 = { ...far, said }; }
    // with no 在 or verb to read the place by (新西兰奥克兰奶茶店, 智利圣地亚哥餐厅): a country written right before the
    // city's name, and that country's own city of that name (日本洛杉矶 is no city, so 日本洛杉矶拉面店 stays in Los Angeles)
    const mi = m ? t.indexOf(m) : -1;
    for (let k = 2; !far0 && m && mi >= k && k <= 8; k++) {
      const before = t.slice(mi - k, mi), c = countryNamed(simp(before)), f = c ? farPlace(simp(before + m)) : null;
      if (c && f && f.state === c.en && !CJK.test(f.city) && simp(before) === simp(before).match(c.names)?.[0]) { place = ""; far0 = { ...f, said: before + m }; }
    }
  }
  // the place the line names itself, with its state or country, wins over a listed city whose name only appears in it:
  // "Portland, ME" is in Maine and "Columbus, GA" in Georgia (until 2026-12-09 they started in Oregon and Ohio), and a
  // town of its own whose name holds a listed city's is that town ("Manhattan Beach, CA", "Miami Beach, FL", "North
  // Las Vegas, NV"; they started in Manhattan, NY, Miami and Las Vegas). What only wraps a listed city's name in the
  // same state ("the heart of Austin, TX", "Brooklyn Heights, NY") is still that city.
  if (!place) {
    const said = stated(t), listed = CITIES.find(c => low.includes(c.toLowerCase())) ?? CITIES.find(c => new RegExp(`\\b${c.split(",")[0].toLowerCase()}\\b`).test(low));
    place = (said && (!listed || !wraps(said, listed)) ? said.said : listed) ?? "";
  }
  // a place abroad, last: "Shanghai noodle shop in Dayton, OH" and "港式茶餐厅，纽约法拉盛" are in the United States
  let said: string | undefined, placeZh: string | undefined;
  if (!place && !far0) { const town = zhTown(t); if (town) { place = town.place; said = town.said; placeZh = town.name; } }
  if (!place) { const far = far0 ?? farIn(t); if (far) { place = `${far.city}, ${far.state}`; said = far.said; placeZh = far.name; } }
  // a food chip only for a place the plan reads as food (segmentOf): "restaurant consulting", "nail bar", "coffee table
  // store" and "pizza delivery app developer" name a food word in another trade (until Dec 9 some got the Restaurant chip)
  const food = segmentOf(line) === "restaurant";
  // read with accents off too, as the plan reads it (segmentOf): until 2026-12-10 a "Taquería" or a "Pizzería" got no chip
  const words = simp(line), flat = unaccent(words);
  const sell = KINDS.find(([re, k]) => (re.test(words) || re.test(flat)) && (food || !FOOD_CHIPS.has(k)))?.[1] ?? "";
  return { place, sell, open: /already open|we'?re open|已开业|已经开业|已营业/i.test(line), ...(said ? { said } : {}), ...(placeZh ? { placeZh } : {}) };
}

/** The first screen's reading of what the business is, in the person's own words: the line up to "in" or the first
 *  comma, without "a", "an", "my" or "our" ("Hot pot restaurant", "奶茶店"). */
export const ownWords = (line: string): string =>
  // read the way a first text is, when the line says both what and where: "在澳門開奶茶店" is 奶茶店 and "Opening a
  // restaurant in Hong Kong" is Restaurant. (Seen 2026-12-03 in a real browser: the workspace was named
  // "澳门在澳門開奶茶店", the whole line after the city.)
  readStart(line)?.what ?? line.replace(/\s+(in|at)\s+.*$/i, "").replace(/[，,].*$/, "").replace(/^(a|an|my|our)\s+/i, "").trim();

/* ------------------------------------------------------------------ a first text from someone new */

export type StartLine = {
  what: string;        // what it is, in their words when those read as a business ("Milk tea shop", "奶茶店")
  where: string;       // "Flushing, NY"
  city: string;        // "Flushing"
  state: string;       // "NY"
  whereZh?: string;    // "纽约法拉盛", when the city has a Chinese name here
  sell: string;        // the chip it matches ("Milk tea"), or "" for another kind of business
  open: boolean;       // they said it's already open
  lang: "en" | "zh";   // the language they wrote in
};

const CJK = /[㐀-鿿]/;
/** Words that name a place of business, for kinds the chips don't cover ("nail salon", "pet grooming", "药店"). */
const BUSINESS = /\b(shop|store|salon|spa|studio|restaurant|bar|pub|lounge|cafe|bistro|diner|deli|eatery|kitchen|bakery|market|mart|grocery|pharmacy|clinic|gym|fitness|daycare|laundromat|laundry|car ?wash|barber(shop)?|grooming|boutique|outlet|truck|stand|kiosk|cart|warehouse|franchise|tea house|teahouse|massage|nails?|beauty|tattoo|hotel|motel|dispensary|liquor|winery|brewery|distillery|factory|showroom|gallery|school|academy|tutoring|office|agency|business|company|brand|location|branch)s?\b|\bcafés?(?![a-z0-9_])|[店馆铺厅坊院所室吧摊行厂园屋]$/i;
/** The same in the other languages Placetta speaks, read with accents off: a tienda, a loja, a magasin, a negozio, a
 *  Laden, a winkel, a toko, a tiệm, a kedai, a duka ("Tienda de ropa en Buenos Aires", "Salón de belleza en El Paso"),
 *  and a Spanish shop named for its goods (a ferretería, joyería, zapatería, florería, papelería, mueblería, llantera:
 *  until 2026-12-10 "Ferretería García" started no account). */
const OTHER_BUSINESS = /\b(tienda|loja|magasin|negozio|laden|geschaft|winkel|butik|kauppa|liike|toko|tiem|cua hang|kedai|warung|tindahan|dukkan|magaza|duka|salon|salao|peluqueria|barberia|cabeleireir[oa]|coiffeur|coiffure|parrucchier[ea]|friseur|kapsalon|taller|oficina|atelier|clinica|clinique|farmacia|pharmacie|apotheke|escuela|escola|ecole|scuola|academia|academie|estudio|agencia|agence|empresa|entreprise|negocio|mercado|marche|supermercado|lavanderia|gimnasio|ginasio|palestra|hotel|pousada|hostal|pension|bodega|joyeria|ferreteria|zapateria|floreria|floristeria|papeleria|muebleria|tintoreria|llantera|refaccionaria|vidrieria|tapiceria)s?\b/i;
/** A Spanish firm named for its service before a name of its own, read with accents off at the start of the line:
 *  "Abogados García", "Contadores López", "Limpieza Hernández", "Transportes Ruiz". Until 2026-12-10 none started an
 *  account, where "Law firm", "Accounting firm", "Cleaning company" and "Trucking company" each start one. A word that
 *  is first an activity needs a name after it, as "Cleaning" alone starts nothing; public transport and water meters
 *  (contadores de agua) are none. */
const FIRST_ES = /^(?:bufetes?|despachos? (?:de abogados|juridicos?|contables?)|servicios? de (?:limpieza|contabilidad|jardineria))\b|^(?:abogad[oa]s?|contador(?:es|as)(?! de (?:agua|luz|gas|electricidad))|contabilidad|limpieza(?! (?:dental|facial|de cutis|de dientes))|jardineria|transportes(?! publicos)|fletes)\s+\S/i;
/** And one named for its licensed trade first ("Seguros García", "Calefacción y Aire López Hermanos", "Servicios de
 *  Impuestos López Hermanos"), which the trade's own words read at the start of the line (src/forms/trades.ts, ABROAD),
 *  where the trades of a longer line are read on its last words only. */
const TRADE_FIRST_ES = /^(?:electricidad|construcciones|remodelaciones|pintores|techos|techados|cercas|concretos?|soldaduras?|carpinteria|aire acondicionado|calefaccion y aire|aire y calefaccion|servicios? de|agencias? de seguros|seguros|viajes|prestamos|hipotecas|gruas|opticas?|impuestos)\b/i;
/** More words for a business, read at the end of what a first line names (bug hunt 2026-12-10: until then 630 of 1,212
 *  English first lines for 202 kinds of business started no account, "Law firm in Houston, TX", "Gas station in
 *  Brooklyn, NY", "Florist in Los Angeles, CA", "General contractor", "Funeral home", "Bed and breakfast"; and in Chinese
 *  家政公司, 旅行社, 健身房, 驾校, 补习班, 培训机构, 加油站 and 22 more kinds of 120). A word in MORE_HEAD names a business only
 *  after the word that says what it does ("Law firm", "Dental practice", "Cleaning service", "Learning center", "Used
 *  car dealer"), so "Service in Houston, TX", "Lot in Houston, TX" or "Room in Brooklyn, NY" still start nothing; a word
 *  in MORE_ONE is a business alone too ("Florist", "Inn", "Farm"). In Chinese, the word that ends the business's name. */
const MORE_HEAD = "firms?|golf|stables?|practices?|services?|cent(?:er|re)s?|contractors?|contracting|brokers?|lenders?|lending|dealers?|stations?|lots?|garages?|parks?|courses?|ranges?|arenas?|alleys?|clubs?|camps?|rentals?|startups?|repairs?|cleaning|cleaners?|detailing|printing|storage|facilit(?:y|ies)|vendors?|planners?|trainers?|coach(?:es|ing)?|labs?|laborator(?:y|ies)|lodges?|extensions|designers?|photograph(?:ers?|y)|videograph(?:ers?|y)|consultants?|therapists?|technicians?|distributors?|wholesalers?|suppliers?|importers?|exporters?|providers?|co-?ops?|cooperatives?|operators?|caterers?|catering|movers?|haulers?|hauling|towing|plumbers?|plumbing|electricians?|roofers?|roofing|landscap(?:ers?|ing)|painters?|builders?|remodel(?:ers?|ing)|install(?:ers?|ation)"
  // a service named by what it does (bug hunt 2026-12-10, after the legal forms): "Mobile bartending", "Event
  // planning", "Pressure washing", "Graphic design", "Software development", "Candle making", "Property management",
  // "Dog training"
  + "|bartending|planning|washing|mowing|plowing|trimming|pruning|removal|staging|painting|training|instruction|lessons?|prep|prepping|chefs?|writing|design"
  + "|development|making|building|remediation|restoration|abatement|mitigation|preparation|management|marketing|consulting|boarding|reselling"
  // and a profession whose practice is a firm of one, named with the word that says which, as a photographer or a
  // therapist is: "Math tutor", "Spanish translator", "Medical interpreter", "Dog groomer", "Tax accountant",
  // "Immigration lawyer" (until 2026-12-10 each started none, though "Tutoring", "Translation services" and "Law firm"
  // did). Alone ("Lawyer", "Tutor") each is a job, as "Photographer" is
  + "|tutors?|translators?|interpreters?|groomers?|accountants?|lawyers?|attorneys?"
  // and a firm named for what it does after a name of its own: "Smith Hardware", "Bay Area Events", "Lone Star
  // Trucking", "Garcia Law Group" (until 2026-12-10 each started none; a firm named for a licensed trade, "Smith
  // Electric" or "Lone Star Dental", is read by its trade: src/forms/tradeData.ts named)
  + "|hardware|events|jewel(?:l)?ers|trucking|logistics|freight|tires|yoga|dance|martial arts|karate|taekwondo|law group|law offices?"
  + "|accounting|signs|glass|cabinets|garage doors"
  // (and "Smith Law", "Smith CPA", "Smith Pilates", "Smith Courier", "Smith Limo", "Smith Tours", "Smith Apparel",
  // "Smith Lumber", "Smith Feed & Supply": until 2026-12-10 each started none, though "Law firm", "CPA firm", "Pilates
  // studio", "Courier service" and "Lumber yard" did)
  + "|law|cpas?|crossfit|pilates|barre|couriers?|limos?|limousines?|taxis?|cabs|transport(?:ation)?|tours|apparel"
  + "|appliances?|lumber|feed (?:&|and) (?:supply|seed|tack)";
const MORE_ONE = "florists?|tailors?|seamstress(?:es)?|locksmiths?|handym[ae]n|inns?|hostels?|guest ?houses?|bed and breakfasts?|b ?& ?b|airbnbs?|kennels?|catter(?:y|ies)|nurser(?:y|ies)|farms?|ranch(?:es)?|vineyards?|orchards?|arcades?|cemeter(?:y|ies)|cremator(?:y|ies|iums?)|nonprofits?|non-profits?|alterations|notar(?:y|ies)|dealerships?|brokerages?|bootcamps?|dojos?|taprooms?|brewpubs?|cider(?:y|ies)|mead(?:ery|eries)|(?:escape|rage|tasting|karaoke|party|banquet) rooms?|(?:funeral|nursing|group|care|retirement|boarding|rest) homes?|(?:food|blood|milk|diaper|clothing|seed) banks?"
  // and alone, or with the one word that says which: "Dog walking", "Pet sitting", "Bookkeeping", "Tailoring", "IT
  // support", "Pest control", "Electrical work", "Makeup artist", "Vending machines", "Airbnb hosting" (until
  // 2026-12-10 each started none)
  + "|(?:dog|pet) walk(?:ing|ers?)|(?:pet|house|cat|dog|baby|plant) ?sitt(?:ing|ers?)|babysitt(?:ing|ers?)|nann(?:ying|ies)|bookkeep(?:ing|ers?)|copywrit(?:ing|ers?)"
  + "|ghostwrit(?:ing|ers?)|videography|photography|tailoring|embroidery|upholstery|woodworking|metalworking|locksmithing|beekeeping|farming|drop ?shipping"
  + "|drywall|fencing|landscaping|lawn care|lawn (?:&|and) landscap(?:e|ing)|tree care|janitorial|catering|(?:it|i\\.t\\.|tech|computer|network) support|virtual assistants?|(?:pest|termite|mosquito|rodent|weed|wildlife|erosion"
  + "|odor|bed ?bug|insect) control|(?:electrical|concrete|masonry|tile|stone|metal|iron|sheet metal|body|plaster|stucco|foundation|demolition|excavation"
  + "|carpentry|framing|trim|duct|welding) work|(?:makeup|make-up|nail|hair|lash|brow|henna|balloon) artist(?:s|ry)?|vending (?:machines?|routes?)|cottage foods?"
  + "|(?:airbnb|vrbo|short[- ]term rental) host(?:s|ing)?|djs?";
// (the word before it says what the business does, never "a", "my" or "bought": "I bought a lot in Houston, TX" is no
// parking lot)
const MORE_BUSINESS = new RegExp(`(?:^|\\s)(?:${MORE_ONE})$|(?:^|\\s)(?!(?:a|an|the|my|our|your|his|her|their|this|that|some|any|one|bought|got|have|has|own|need|want|rent|sold)\\s)\\S+\\s+(?:${MORE_HEAD})$|^freelanc\\w*\\s+\\S`, "i");
/** A company's legal name: what it does, or its own name, then the form it is registered as ("Acme Consulting LLC",
 *  "Smith Law PLLC", "Blue Sky Trading Corp", "Bright Dental P.C."). Until 2026-12-10 such a line started an account only
 *  where the words before the form were a business already ("Sunrise Bakery LLC"), so "Consulting LLC in Austin, TX"
 *  and "Trucking LLC in Houston, TX" started none. The form alone ("LLC in New York, NY", "I own an LLC") is no
 *  business, and a professional corporation's "PC" counts only after a profession (LEGAL_PC), so a "Gaming PC" is none. */
const LEGAL_FORM = /(?:^|\s)(?!(?:a|an|the|my|our|your|his|her|their|this|that|some|any|one|bought|got|have|has|own|need|want|rent|sold|form|forming|register|registering|start|starting|open|opening|set up|setting up)\s)\S+\s+(?:[Ll][Ll][Cc]|L\.L\.C\.?|[Pp][Ll][Ll][Cc]|P\.L\.L\.C\.?|[Ii][Nn][Cc]\.?|Incorporated|[Cc][Oo][Rr][Pp]\.?|Corporation|[Ll][Tt][Dd]\.?|Limited|[Ll][Ll][Pp]|L\.L\.P\.?|PLC|GmbH|Co\.?|& Co\.?)$/;
const LEGAL_PC = /(?:^|\s)(?:law|legal|dental|dentistry|medical|medicine|accounting|cpas?|engineering|architects?|architecture|psychology|counseling|therapy|chiropractic|orthodontics|pediatrics|dermatology|surgery|podiatry|optometry|veterinary|associates|partners|group|offices?)\s+p\.?c\.?$/i;
/** What those words name that is no business of one's own: "Customer service in Houston, TX", "Church service", "City
 *  center", "Police station", "State park", "Vacant lot", "Book club", "Choir practice", "Vacuum cleaner". */
const NOT_A_BUSINESS = /\b(?:(?:upcoming|local|free|fun|weekend|current|future|past|recent|nearby) events|(?:warning|street|road|stop|exit|zodiac|vital) signs|(?:broken|wine|drinking|magnifying|looking|sea|beach) glass|(?:flat|spare|bald) tires|(?:school|prom|first|slow|wedding) dance|(?:free|chair) yoga|(?:customer|church|room|public|military|civil|secret|memorial|worship|religious|national|jury|community) service|(?:city|town|downtown|civic|visitor) cent(?:er|re)|(?:police|fire|train|bus|subway|metro|polling|ranger|space) station|(?:national|state|city|county|public) park|(?:vacant|empty) lot|(?:book|fan) club|(?:price|mountain|age) range|(?:back|dark) alley|(?:choir|band|team|soccer|football|basketball|baseball|hockey|tennis) practice|(?:vacuum|glass|oven|toilet|all[- ]purpose) cleaners?|family planning|(?:hand|brain|money|white|green) ?washing|(?:weight|strength|potty|toilet|sleep|crate|leash|military|basic|job|cross|interval|circuit|brain|memory|endurance|sensitivity|diversity) training|(?:life|history|valuable|hard|important) lessons?|(?:executive|head|sous|line|celebrity|master) chefs?|(?:staff|senior|junior|chief|associate|assistant|district|city|county|state|general|managing|in-house|corporate|government|court-appointed|head|lead|peer) (?:accountants?|cpas?|lawyers?|attorneys?|tutors?|interpreters?|translators?|groomers?)|(?:martial|case|common|natural|murphy'?s|moore'?s|newton'?s|sod'?s|parkinson'?s|sharia|canon|in|by) law|(?:public|mass) transport(?:ation)?|(?:factory|campus|college|world|concert|band|virtual|open house) tours|(?:creative|hand|cursive|letter) writing|(?:business|child|personal|professional|economic|community|workforce|leadership|career|self) development|(?:decision|money|merry|love|policy|rule|law|peace|trouble|noise) making|(?:team|muscle|body|community|nation|world|relationship|brand|character|confidence|skill|bridge|consensus|coalition|capacity) building|(?:time|anger|stress|weight|self|pain|classroom|change) management|(?:snow|skate|body) ?boarding|(?:disaster|emergency|hurricane) preparation)$/i;
/** The same in Chinese, after the name in simplified characters (with the traditional ones the fold leaves): a 公司, a
 *  集团, a 中心 (with what it is before it, and not 市中心), a 机构, a 旅行社, a 健身房, a 画廊, a 驾校, a 补习班, a 餐车,
 *  a 酒庄, a 农场, a 停车场, a 加油站, a 中介, a 代理 (with what it sells before it), a 民宿. */
const ZH_MORE_BUSINESS = /(?:公司|集[团團]|[^市城镇\s]中心|机[构構]|旅行社|旅社|合作社|(?:健身|药|琴|舞蹈|茶)房|(?:中央|共享|商业|商業)厨房|[画发]廊|(?:[驾駕]|学|技|网)校|(?:补习|培[训訓]|[辅輔]导|[兴興]趣|托管|课后)班|快?餐车|(?:咖啡|冰淇淋|小吃|美食)车|(?:酒|[农農]|山|饭)[庄莊]|(?:停车|[农農]|牧|球|游乐|射击|养殖|屠宰|菜市|农贸市|鱼市)场|(?:加油|充电|洗车|维修|服务)站|卡拉ok|ktv|中介|\S代理商?|民宿|客[栈棧]|[^\s的册冊]品牌)$/i;
/** Someone looking for a business, not opening one: "Looking for a coffee shop in Houston, TX", "Find me a plumber in
 *  Houston, TX", "Car repair near me", "I work at a law firm in Houston, TX" (until 2026-12-10 the first started an
 *  account named "Looking for a coffee shop"). */
const SEEKING = /^(?:(?:i'?m|i am|we'?re|we are)\s+)?(?:looking for|searching for|search for|find(?:ing)? me|where (?:is|are|can i find))\b|\bnear me\b|^(?:i|we)\s+(?:work|worked|am working)\s+(?:at|for)\b|^我?(?:在找|找一?[家个間间]|想找)|附近(?:的|有)/i;
/** And one asking for one, with "a" in lower case: "Find an immigration lawyer", "Hire a plumber" (until 2026-12-10 the
 *  second started a contractor's account). A name that starts so writes its "A" as a name does ("Hire A Pro"). */
const ASKING_FOR = /^(?:[Ff]ind|[Hh]ire|[Rr]ecommend)(?: me)? (?:a|an|the|some|good)\s/;
/** The words that end what a line names, where the word for a business stands: the last four, or the last run of
 *  Chinese. A trade named before an address or a place no list holds names no business ("Chiropractor at 12 Elm St
 *  Jaipur", 药店 安大略): read whole, each would be named for the address. */
function lastWords(what: string): string {
  const w = what.trim().split(/\s+/);
  return (CJK.test(w[w.length - 1]) ? w.slice(-1) : w.slice(-4)).join(" ");
}
/** Words that start a question or a request rather than name a business. */
const ASKING = /^(can|could|would|will|how|what|when|where|why|who|is|are|do|does|did|should|please|help|need|tell|i need|we need)\b|^(帮|请|能(?!量|源|力)|可以|怎么|如何|什么|需要)/i;
/** Greetings and lead-ins before the business: "Hi! We're opening a …", "我想在…开…". */
// a greeting is a whole word ("Hey Odelia," with whom it greets), set off by its comma or followed by who's speaking:
// "Hiking gear store", "Yogurt shop", "Hilo, HI", "Hi-Fi audio store" and "Hello Kitty cafe" keep their first word
// (until 2026-12-09 the first three read as "King gear store", "Gurt shop" and "lo, HI")
// and so is a word that only starts the sentence ("So we're opening…", "Ok so I'm starting…", "Well, …", "Um, …"),
// read out the same way, as often as it comes: "So Good Bakery", "Okay Kitchen" and "Well Being spa" keep theirs (until
// 2026-12-09 "So we're opening a bakery in Austin, TX" named the business "So we're opening a bakery")
const LEAD = /^(?:(?:(?:hi|hello|hey|yo|good (?:morning|afternoon|evening))(?:\s+(?:odelia|there|team|everyone|all))?|so|ok(?:ay)?|well|um+|uh+|alright|all right|yeah|basically|actually|anyway)(?:\s*[,!.~，！。]+|\s+(?=(?:i|i'm|im|i've|we|we're|we've|my|our|so|opening|starting|launching)\b)|\s*$)[\s,!.，！。~]*|(?:你好|您好|嗨|哈喽)[\s,!.，！。~]*)+/i;
const OPENING = /^((i'?m|i am|we'?re|we are|i'?ll be|we'?ll be|i want to|we want to|i'?d like to|we'?d like to|planning to|going to|about to|looking to|trying to)\s+)*(open(ing)?|start(ing)?|launch(ing)?|run(ning)?|own(ing)?|have|got)\s+(up\s+)?/i;
/** The same lead-in in the other languages Placetta speaks: "Quiero abrir una", "Abrir un", "Je veux ouvrir une", "Quero
 *  abrir uma", "Voglio aprire un", "Tôi muốn mở một", "Saya ingin membuka". Only with the verb, so "Una Pizza" keeps its
 *  name. */
const OTHER_OPENING = /^(?:(?:quiero|queremos|voy a|vamos a|planeo|planeamos|je veux|nous voulons|je vais|nous allons|quero|vou|vamos|voglio|vogliamo|tôi muốn|chúng tôi muốn|saya ingin|saya mau|kami ingin|kami mau)\s+)?(?:abrir|abriendo|ouvrir|aprire|mở|membuka|buka)\s+(?:(?:un|una|uno|um|uma|une|mi|mon|ma|minha|meu|il|la|el|lo|một|sebuah)\s+)?/i;
// and in traditional characters (我們在台北, until 2026-12-10 the business was named 們在 經營一家咖啡店)
const ZH_LEAD = /^(我[们們]?|本人)?(想要?|要|准备|準備|打算|计划|計劃|正在|将要?|將要?|会|會)?(在)?/;
/** Chinese region words that sit next to a city: 纽约, 加州, 德州, 美国, in either script (美國, 紐約州) and with Taiwan's
 *  names for the states that differ (紐澤西州, 密西根州, 奧勒岡州, 伊利諾州, 喬治亞州), and 麻州 beside 麻省. */
const ZH_REGION = eitherScript(/美国|纽约州?|加利福尼亚州?|加州|得克萨斯州?|德州|华盛顿州|伊利诺伊州|马萨诸塞州|麻省|宾夕法尼亚州|宾州|佐治亚州|佛罗里达州|佛州|内华达州|亚利桑那州|科罗拉多州|俄勒冈州|新泽西州?|明尼苏达州|密歇根州|俄亥俄州|夏威夷州?|纽泽西州?|密西根州|奥勒冈州|伊利诺州|乔治亚州|麻州/g);

/** "New" before the business is the adjective ("a new bakery" is a Bakery), but not where it starts a place or a name:
 *  "New York style deli", "New Orleans po'boy shop", "New Mexican restaurant", "New Age bookstore" (until 2026-12-09 each
 *  lost its "New": "York style deli"). */
const NEW = /^(?:brand[- ])?new\s+(?!(?:york|orleans|haven|jersey|mexic\w*|england|hampshire|zealand\w*|delhi|taipei|brunswick|bedford|britain|rochelle|braunfels|paltz|london|bern|castle|albany|caledonia\w*|guinea|south wales|westminster|territories|hope|smyrna|age|wave|world|american|nordic|balance|leaf|life)\b)/i;
/** "New" starts a name when it and the next word are capitalized and that word isn't a kind of business: "New China
 *  restaurant", "New Star nail salon" keep it; "New bakery", "New Bakery" and "our new nail salon" don't. */
const keepsNew = (lead: string, rest: string): boolean => {
  const next = rest.split(/\s+/)[0] ?? "";
  return /^(?:Brand[- ])?New\s/.test(lead) && /^[A-Z]/.test(next) && !BUSINESS.test(simp(next)) && !KINDS.some(([re]) => re.test(simp(next)));
};
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** A text's words, tidied: no greeting, no closing punctuation; null when empty or too long to be one line. */
function tidy(text: string): string | null {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (!t || t.length > 160) return null;
  return t.replace(/[\s?!.。！？~]+$/u, "").replace(LEAD, "").trim() || null;
}

/** Whether words name a business: a word for a place of business, a trade, a kind of firm, a legal form ("Florist",
 *  "Law firm", "Acme LLC", "Autowerkstatt", 加油站). */
// (and a liquor store named for what it sells after a name of its own, which the chips read only on the line without
// its place: until 2026-12-10 "Smith Wine & Spirits in Houston, TX" and "Smith Beer & Wine" started none)
const LIQUOR_STORE = new RegExp(LIQUOR_STORES, "i");
// (and a firm named for its trade before a name of its own, in French or Portuguese: "Électricité Dupont", firmTwin)
const namesBusiness = (what: string): boolean => !!what && (!!firmTwin(what) || !(!BUSINESS.test(simp(what)) && !LIQUOR_STORE.test(what) && !OTHER_BUSINESS.test(unaccent(what)) && !FIRST_ES.test(unaccent(what).trim()) && !((MORE_BUSINESS.test(what) && !NOT_A_BUSINESS.test(what)) || ((LEGAL_FORM.test(what) || LEGAL_PC.test(what)) && !NOT_A_BUSINESS.test(what)) || ZH_MORE_BUSINESS.test(simp(what))) && tradesOf(lastWords(what)).length === 0 && !(TRADE_FIRST_ES.test(unaccent(what).trim()) && tradesOf(what).length > 0) && !careSalon(what) && !autoShop(what) && !moneyShop(what) && !deviceTrade(what) && !factorySite(what) && !sectorNeeds(what).manufactures && !alcoholMaker(what).makesAlcohol && !tradesOf(what).some(k => k === "massage" || k === "tattoo")));
/** The clients a service firm's line names beside its service: before it ("Funeral home" in "Funeral home podcast") or
 *  after "for" ("breweries" in "Trade association for breweries"); none when it names none. A firm that serves a
 *  business is a business too: until 2026-12-10, once the trades read past the clients (servedOut), "Funeral home
 *  podcast", "Nursing home newsletter" and "Auto repair software" in Chicago started none, while "Restaurant podcast"
 *  started an account. */
const clientsNamed = (what: string): string[] => {
  const service = servedOut(what).trim();
  if (service === what.trim()) return [];
  const at = what.toLowerCase().indexOf(service.toLowerCase());
  if (at < 0) return [];
  // after the service, they come after "for" and in the plural ("Podcast for cannabis dispensaries")
  const after = what.slice(at + service.length).replace(new RegExp(String.raw`^\s*${SERVES}\s+`, "i"), "")
    .replace(/ies\b/gi, "y").replace(/(?<=[a-z]{3}[^s])s\b/gi, "");
  return [what.slice(0, at), after].map(x => x.trim()).filter(Boolean);
};

/** The business in a line, in their words when those read as one: everything but the place, the lead-in ("I'm
 *  opening a") and the article. null when what's left doesn't name a business. */
function businessOf(t: string, lang: "en" | "zh", place: { city: string; state: string } | null, sell: string, said?: string): string | null {
  if (SEEKING.test(t.trim()) || ASKING_FOR.test(t.trim())) return null;
  let what = lang === "en" && place ? t.replace(/\s+(in|at|near|around)\s+.*$/i, "") : t;
  // the word for "in" in another language goes with the place: "Panadería en Pasadena, TX" is a "Panadería", not a
  // "Panadería en Pasadena" (until 2026-12-10 the line read no place) or a "Panadería en" (with a city the box suggests)
  const same = (a: string, b: string) => unaccent(a).toLowerCase() === unaccent(b).toLowerCase();
  const isPlace = (rest: string) => { const p = placeAfter(rest); return rest === said || same(rest, place!.city) || (!!p && same(p.city, place!.city) && p.state === place!.state); };
  if (lang === "en" && place && what === t) { const o = otherAt(t, isPlace); if (o) what = t.slice(0, o.at); }
  // and a place abroad after the business's own words, with no word for "in": "Mgahawa Nairobi, Kenya", "Coffee shop,
  // Jaipur" (until 2026-12-10, "Restoran Istanbul, Turkey" would have kept "Turkey")
  if (lang === "en" && said && what === t && t.endsWith(said)) what = t.slice(0, -said.length);
  // where the line put its place after "in", a place's name left in the business is the business's own: "New York
  // style deli in New York, NY", "New York pizza in Brooklyn, NY" (until 2026-12-09 "Style deli" and "Pizza")
  const named = what !== t;
  // the words that named a place abroad (韩国首尔 in 在韩国首尔开奶茶店) are the place, not the business
  if (said && lang === "zh") what = what.split(said).join(" ");
  if (place && !named) {
    // the city and state wherever they are ("Flushing NY milk tea shop"); a state's two letters only in capitals, so
    // "in", "or" and "me" stay words
    const st = STATES.find(([c]) => c === place.state);
    // (and a province abroad as the line wrote it: "Coffee shop, Toronto, ON" is a "Coffee shop", in "ON, Canada")
    const region = /,/.test(place.state) ? place.state.split(/,\s*/)[0] : "";
    what = what.replace(new RegExp(`\\b${esc(place.city)}\\b`, "ig"), " ").replace(new RegExp(`\\b${esc(place.state)}\\b`, "g"), " ");
    if (region) what = what.replace(new RegExp(`\\b${esc(region)}\\b`, "g"), " ");
    if (st) what = what.replace(new RegExp(`\\b${esc(st[1])}\\b`, "ig"), " ");
    // the ZIP that ends the address, and a territory's two letters: until 2026-12-26 "Coffee shop, Austin, TX 78701" was a business
    // called "Coffee shop 78701"
    if (/\b[A-Za-z]{2,}\.?\s+\d{5}(?:-\d{4})?\s*$/.test(t)) what = what.replace(/\s*\d{5}(?:-\d{4})?\s*$/, " ");
    if (!st && !region) what = what.replace(/[,\s]+(?:PR|VI|GU|MP|AS)\s*$/, " ");
  }
  if (lang === "zh") {
    // the city the line is in, not one a cuisine is named for: 上海 leaves "上海菜馆，纽约法拉盛" only when the shop is in Shanghai
    const zh = ZH_CITIES.find(([re, en]) => re.test(what) && (!ABROAD_PLACES.has(en) || (!!place && en === `${place.city}, ${place.state}`)));
    // with 州 after it where the city's name is its state's too: 纽约州纽约 (until 2026-12-10 the business was named 州 奶茶店)
    if (zh) what = what.replace(new RegExp(`(?:${zh[0].source})${ZH_TAIL}`, "g"), " ");
    // without the word for opening it, as the line said it: 开了一家, 開咗間, 经营, 新开, 开设 (until 2026-12-10 the account
    // was named 杭州了一家奶茶店, 纽约经营酒吧 or 台北設一間奶茶店)
    what = what.replace(ZH_REGION, " ").replace(/^[\s,，、]+/, "").replace(ZH_LEAD, "").replace(/^\s+/, "").replace(new RegExp(`^(?!${ZH_OPEN_WORD})${ZH_OPEN}`), "").replace(/^的/, "")
      .replace(new RegExp(`(?!${ZH_OPEN_WORD})${ZH_OPEN}(?=\\S)`, "g"), "").replace(/的(?=\S)/, "");
  }
  what = what.replace(/[,，、:：;；()（）]+/g, " ").replace(/\s+/g, " ").trim();
  // and the English words around a name in Chinese or Japanese, the place after "in" or "at" and "Opening a" before the
  // name: until 2026-12-10 "奶茶店 in Houston, TX" started an account named "奶茶店 in", "Opening a 面包店 in Houston, TX"
  // one named "Opening a 面包店", and "Hi! We're starting a 串串店 at 12 Elm St, Jaipur" one named "串串店 at 12 Elm St"
  if (lang === "zh") what = what.replace(/\s+(?:in|at|near|around)(?:\s+[A-Za-z0-9][^\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]*)?$/iu, "").replace(OPENING, "").replace(OTHER_OPENING, "").replace(/^(a|an|my|our|the)\s+/i, "").trim();
  if (lang === "en") {
    what = what.replace(OPENING, "").replace(OTHER_OPENING, "").replace(/^(a|an|my|our|the)\s+/i, "");
    const lead = NEW.exec(what)?.[0];
    if (lead && !keepsNew(lead, what.slice(lead.length))) what = what.slice(lead.length);
    what = what.replace(/^(a|an)\s+/i, "").trim();
  }
  if (!what) return null;
  // it must read as a business: a kind the chips know, or a word for a place of business, and not a question
  // (or a barber shop, a hair, nail or beauty salon, a massage or tattoo parlour named in any language Placetta speaks:
  // until 2026-12-10 "Nagelstudio in Houston, TX", "Парикмахерская in Houston, TX" or "타투샵 in Houston, TX" started none;
  // nor did an auto repair shop: "Autowerkstatt in Los Angeles, CA", "Автосервис in Brooklyn, NY", "카센터 in Miami, FL";
  // nor a business that sends money or changes it, in English too: "Money transfer service in Los Angeles, CA", "Casa de
  // cambio in Houston, TX", "Денежные переводы in Brooklyn, NY"; nor a factory: "Fábrica de muebles", "Möbelfabrik", "공장",
  // "Plastics manufacturer", "Sawmill"; nor a maker of alcohol: "Craft spirits producer", "Microcervecería", "Brauerei";
  // nor a medical device trade: "Medizinprodukte Großhandel", "의료기기 수입", "Nhập khẩu thiết bị y tế")
  // (or a business that cares for animals, named as one that cares for people is: until 2026-12-10 "Pet hospital",
  // "Animal shelter", "Kennel for dogs" and "Taxi for pets" started none, src/forms/animals.ts)
  // (or a firm whose own words name one before whom it serves: until 2026-12-10 "Tax preparer for small businesses" and
  // "Electrical contractor that serves homeowners" started none, though "Tax preparer" and "Electrical contractor" did)
  // (or a trade or a supplier named before its clients in another language: "Proveedor para restaurantes" started an
  // account while its clients read as its kind, and must still once they don't)
  const own = servedOut(what).trim();
  if (!sell && !namesBusiness(what) && !(own !== what && namesBusiness(own)) && !clientsNamed(what).some(namesBusiness) && !animalBusiness(what)
    && !tradeFirst(what)) return null;
  // (a firm that says whom it serves takes more words to say it: until 2026-12-10 "Real estate broker that serves
  // liquor stores" read as a sentence, so as its clients' kind, and took a liquor licence; "... serves food trucks"
  // started none)
  const words = what.split(" ").length;
  if (ASKING.test(what) || words > (words > 6 && clientsNamed(what).length ? 8 : 6) || what.length > 60) {
    // "Can you help with my restaurant in Houston": the kind, in the chips' words, keeping what the long line said that
    // changes the plan (Dec 6: "Restaurant with a bar serving beer, wine and cocktails in Los Angeles" was read as a
    // plain restaurant and lost its liquor licence): a franchise, alcohol, seats outside
    if (!sell) return null;
    const kind = SELLS.find(x => x.en === sell)?.[lang] ?? sell;
    const franchise = /\bfranchis(e|ed|ee|or|ing)\b|加盟/i.test(what);
    const alcohol = /\b(beer|wine|liquor|alcohol|spirits|cocktails?|sake|soju|bar)\b|啤酒|葡萄酒|酒吧|酒水|卖酒/i.test(what) && !/\b(no|without|non-?)\s*(alcohol|beer|wine|liquor)|alcohol-free|不(卖|售)酒|无酒精/i.test(what);
    const outside = /\bterrace\b|outdoor (seating|tables)|sidewalk (cafe|café|seating|tables)|patio|露台|外摆/i.test(what);
    // and how many it seats, which decides a place of assembly permit (src/plan/seats.ts): "120-seat restaurant"
    const seats = seatsSaid(what), low = `${kind.charAt(0).toLowerCase()}${kind.slice(1)}`, sized = seats ? `${seats}-seat ${low}` : kind;
    what = lang === "en"
      ? `${franchise && !/franchis/i.test(kind) ? `Franchise ${seats ? sized : low}` : sized}${alcohol ? " serving alcohol" : ""}${outside ? " with outdoor seating" : ""}`
      : `${franchise && !kind.includes("加盟") ? "加盟" : ""}${kind}${alcohol ? "（供应酒水）" : ""}${outside ? "（设外摆）" : ""}${seats ? `（${seats}座）` : ""}`;
  }
  // a name that begins in lower case with a capital inside keeps it: "eBay reselling", "iPhone repair" (until
  // 2026-12-10 "EBay reselling" and "IPhone repair")
  return lang === "en" && !/^[a-z]+[A-Z]/.test(what) ? what.charAt(0).toUpperCase() + what.slice(1) : what;
}

/**
 * A first text from someone new, read strictly: what they're opening and where, or null when the line doesn't say
 * both. "Milk tea shop in Flushing, NY", "Hi, opening a bakery in Houston TX", "奶茶店，纽约法拉盛" and "我想在加州尔湾开
 * 火锅店" all read; "hello", "is this the permit place" and "What's the weather in Flushing, NY?" don't. Deterministic.
 */
export function readStart(text: string): StartLine | null {
  return readStartAs(text) ?? (fixed(text) ? readStartAs(fixed(text)!) : null);
}
/** A line read again with a slip of the finger in its place read as the name meant (placeTypos, src/forms/world.ts):
 *  "Bakery in Brookyln" is in Brooklyn and "Tea shop in Kowlon" in Hong Kong. Until 2026-12-14 the line was read only
 *  as typed and the first screen asked "Which city?". Only when the line as typed names no place. */
const fixed = (text: string): string | undefined => { const t = tidy(text) ?? "", f = t ? placeTypos(t).text : t; return f !== t ? f : undefined; };
function readStartAs(text: string): StartLine | null {
  const t = losAngelesSaid(tidy(text) ?? "");
  if (!t) return null;
  const lang: "en" | "zh" = CJK.test(t) ? "zh" : "en";
  const r = readLine(t);
  const place = parsePlace(r.place);
  if (!place) return null;
  const what = businessOf(t, lang, place, r.sell, r.said);
  if (!what) return null;
  return { what, where: `${place.city}, ${place.state}`, city: place.city, state: place.state, whereZh: zhPlace(`${place.city}, ${place.state}`) ?? ZH_CITIES.find(([, en]) => en === r.place)?.[2] ?? r.placeZh,
    sell: r.sell, open: r.open, lang };
}

/** Half a line: the business ("I want to open a milk tea shop") or the place ("Flushing", "Springfield, IL"), for an
 *  answer to Odelia's one question that names only what was missing. Empty when it names neither. */
export function readPart(text: string): { what?: string; where?: string } {
  const r = readPartAs(text), f = r.where ? undefined : fixed(text);
  return f ? { ...readPartAs(f), ...(r.what ? { what: r.what } : {}) } : r;
}
function readPartAs(text: string): { what?: string; where?: string } {
  const t = losAngelesSaid(tidy(text) ?? "");
  if (!t) return {};
  const lang: "en" | "zh" = CJK.test(t) ? "zh" : "en";
  const r = readLine(t);
  // an answer that is a place in full is that place ("Manhattan Beach, CA", "Alhambra, CA 91801"), not a listed city
  // whose name it holds (Manhattan, NY)
  const whole = parsePlace(t);
  const read = parsePlace(r.place);
  const place = whole && (!read || !wraps(whole, `${read.city}, ${read.state}`)) ? whole : read ?? whole;
  const what = businessOf(t, lang, place, r.sell, r.said);
  return { ...(what ? { what } : {}), ...(place ? { where: `${place.city}, ${place.state}` } : {}) };
}

/** What it is, in their own words, or "" when the line only says where: "Los Angeles, CA" and "洛杉矶" name a city and no
 *  business. (Until 2026-12-24 a city alone was given a plan of eight licenses, for a business called Los Angeles.) */
export function whatSaid(line: string): string {
  const own = ownWords(line), plain = simp(own).toLowerCase();
  if (!own || readLine(line).sell || BUSINESS.test(plain) || OTHER_BUSINESS.test(unaccent(plain))) return own;
  if (cityWhole(own)) return "";
  let left = plain;
  for (const x of [line, own]) {
    const far = farPlace(x), read = placeRead(x), p = far ?? (read ? parsePlace(read) : null);
    if (!p) continue;
    const place = `${p.city}, ${p.state}`;
    for (const w of [place, p.city, STATES.find(([c]) => c === p.state)?.[1] ?? p.state, p.state, zhPlace(place), far?.name, far?.said]) if (w) left = left.split(simp(w).toLowerCase()).join(" ");
    for (const [re, en] of ZH_CITIES) if (en === place) left = left.replace(new RegExp(re.source, "gi"), " ");
  }
  if (left === plain) return own;
  left = left.replace(/united states|\busa?\b|美国|\b(city|state|the|in|at|of)\b|[在州市省,.，。]/g, " ").trim();
  return /[a-z0-9㐀-鿿]{2}/.test(left) && !isCountryName(left) ? own : "";
}

/** Where the website says it is, as the plan reads a place. An address ("150 N First St, San Jose, CA") and a city named
 *  alone ("San Jose") are read the way the one line reads them, and a neighborhood ("Midtown") falls back to the city
 *  the page was about. Until 2026-12-24 only "San Jose, CA" was read, the website handed over "San Jose", and everyone who
 *  asked for a plan in 53 US cities met a password form where the plan should have been. */
export function placeRead(place: string, near = ""): string {
  // "Midtown, New York" on New York City's page is in the city, not a town called Midtown in the state of the same name
  const by = parsePlace(near), last = place.split(",").pop()!.trim().toLowerCase();
  if (by && last && last === by.city.toLowerCase()) return near;
  return [place, place && readLine(`shop at ${place}`).place, near].find(x => !!x && !!parsePlace(x)) ?? "";
}
