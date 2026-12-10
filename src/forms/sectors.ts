// What the words of a business say about the sector filings (a salon, an auto repair shop, a medical device importer, a
// factory, an office, money services, tobacco and vapes). The filings themselves are data in sectorForms.ts, kept apart
// so Odelia's server copy carries them packed (LESSONS 2026-12-09 "the seven bug-hunt fixes put Odelia's server function
// over its size line").
import type { Needs } from "./registry";
import { FURNITURE } from "./furniture";
import { simp } from "../zhFold";
import { tradeNeeds, type TradeKey } from "./trades";
import { servedOut } from "./served";
export { SECTOR_FORMS, NY_AEB_APPLY, WA_FEES, FDA_DEVICE, FDA_DEVICE_WHO } from "./sectorForms";

// What the words of a business say about the sector filings (the intake and the agent's tool can say it outright too).
const SALON = /\bnail (salon|spa|bar|studio)s?\b|\bhair ?(salon|studio)s?\b|\bbeauty (salon|parlou?r)s?\b|\b(barber ?shop|barbershop|salon)s?\b|美甲|美发|理发|发廊|美容院/i;
const AUTO = /\bauto(motive)? (repair|service|body)\b|\bcar repair\b|\bbody shop\b|\bmechanic\b|\bcollision\b|汽修|修车|汽车维修/i;
const DEVICES = /\bmedical (device|equipment|supplies)\b|\bdevices? (importer|distributor)\b|医疗器械|医疗设备/i;
const MANUFACTURES = /\bmanufactur(er|ers|ing)\b|\bfactory\b|\bproduction facility\b|工厂|制造|生产基地/i;
/** A plant, not a brand: "furniture manufacturer" is often a brand that contracts its production, a "furniture factory"
    has spray booths and a finishing line (until Dec 8 it got none of a factory's air or stormwater filings). */
export const PLANT = /\bfactory\b|\bfactories\b|\bproduction facility\b|\bmanufacturing (plant|facility|site)\b|\bplant\b|\bmill\b|工厂|生产基地|生产工厂/i;
const OFFICE = /\b(office|startup|software|saas|tech(nology)? (company|office|startup)|game studio|gaming studio|video games?|r ?& ?d center|ai (company|lab))\b|科技公司|初创公司|初创企业|人工智能|软件|游戏工作室|办公室|研发中心/i;
/** Sends money, changes currency or cashes cheques: a remittance shop, a money transfer service, a currency exchange. */
export const MONEY = /\bmoney (transfer|transmi(t|tt?er|ssion)|services?|exchange|changer|remittance)s?\b|\bremittance\b|\bcurrency exchange\b|\bforeign exchange (bureau|office|shop)\b|\bbureau de change\b|\bche(ck|que) cashing\b|汇款|匯款|货币兑换|貨幣兌換|找换|找換|兑换店|兌換店|金钱服务|金錢服務/i;

/** Sells e-cigarettes, vapes or e-liquid: a vape shop, a vapor lounge, an e-cigarette store, a smoke shop (which sells both).
 *  Not a vapor barrier, vapor blasting or a vapor recovery system. */
export const VAPES = /\bvap(?:e|es|ing|or|our)\b(?! (?:barriers?|blast\w*|deposition|recovery|retarders?|degreas\w*|honing|lock|intrusion|mitigation))|\be-?cig(?:arette)?s?\b|\belectronic cigarettes?\b|\be-?liquids?\b|\be-?juices?\b|\bsmoke(?: (?:and|&|n'?) vape)? ?shops?\b|电子烟|雾化烟/i;
/** Sells cigarettes, cigars, pipe or hookah tobacco: a tobacconist, a cigar shop or lounge, a hookah lounge, a smoke shop,
 *  a 烟酒店. An e-cigarette is a vape, not a cigarette (VAPES). */
export const TOBACCO = /\btobacco(?:nists?)?\b|\bcigars?\b|\bcigarettes?\b|\bsmoke(?: (?:and|&|n'?) vape)? ?shops?\b|\bhookahs?\b|\bshisha\b|\bnarghil(?:e|eh)s?\b|\bsnuff\b|烟草|香烟|卷烟|雪茄|水烟|烟酒|烟店|烟行|烟具/i;
/** Names a smoking word without selling it: a smoke-free bar, a quit-smoking clinic, a cigar box guitar maker. */
const NOT_SMOKES = /\b(?:tobacco|smoke|smoking|vape|vaping|nicotine|cigarette)[- ]free\b|\bno[- ](?:smoking|vaping|tobacco)\b|\banti[- ](?:smoking|vaping|tobacco)\b|\b(?:quit[- ](?:smoking|vaping)|(?:smoking|tobacco|vaping) cessation)\b|\bcigar[- ]box\b|\bcigar city\b|\btobacco road\b|\bcandy cigarettes?\b|\bcigarette (?:pants|jeans|trousers|skirts?|boats?|racing|racers?)\b|\bvapou?r (?:saunas?|steam|baths?|rooms?|spas?|wake)\b/gi;
const E_CIG = /\be-?cig(?:arette)?s?\b|\belectronic cigarettes?\b|电子烟|雾化烟/gi;
/** Makes, wholesales or works on them rather than selling to smokers: a cigar factory, a vape distributor, a hookah
 *  repair shop, a cigar school or tour, a vape app. Its licences are another kind (TTB's manufacturer permit, a state's
 *  distributor or wholesaler licence), not the store's. */
const NOT_RETAIL = /\b(?:makers?|manufactur\w*|factor(?:y|ies)|plants?|farms?|growers?|distribut\w*|wholesal\w*|importers?|exporters?|brands?|repairs?|schools?|class(?:es)?|lessons|academ(?:y|ies)|tours?|apps?|software|consult\w*|marketing|agenc(?:y|ies)|photograph\w*|packaging|labels?|testing|labs?|laborator(?:y|ies)|law|lawyers?|attorneys?)\b|工厂|厂|批发|经销|分销|进口|出口|品牌|维修|培训|学校/i;
/** E-cigarettes in Spanish, Portuguese, French, Italian, German, Japanese and Korean: a vape, never a cigarette. */
const E_CIG_ABROAD = /\bcigarr(?:illo|o)s? electronicos?\b|\bcigarettes? electroniques?\b|\bsigarett[ae] elettronic[ah]e\b|\bcigarros? eletronicos?\b|\be-?zigarette?n?\b|\be-?zigis?\b|電子タバコ|电子タバコ|전자 ?담배|(?<![а-яёіє])электронн\S* сигарет\S*|\belektronik sigara\w*|(?:سجائر|سيجار[ةه]?|سيجارات) (?:ال)?[إا]لكتروني[ةه]?|\bthuoc la (?:đ|d)ien tu\b|บุหรี่ไฟฟ้า|\brokok elektrik\b|\be-?papieros\w*|\be-?sigaret\w*|\be-?cigarett?\w*|\be-?sigarett\w*|\bsahkotupak\w*|ηλεκτρονικ\S* τσιγαρ\S*|ई-? ?सिगरेट|इलेक्ट्रॉनिक सिगरेट/g;
const VAPES_ABROAD = new RegExp(E_CIG_ABROAD.source + String.raw`|\bvapeo\b|\bvapers?\b|\bvapot\w*|\bdampfer ?(?:shops?|laden)\b|ベイプ|베이프|(?<![а-яёіє])в[еэ][йи]п`);
/** Tobacco in the same languages: a tabaquería or estanco, a bureau de tabac, a Tabakladen, a tabaccheria, a tabacaria,
 *  a タバコ屋, a 담배 가게. Folded first, so 煙草 reads as 烟草 (TOBACCO), and a й is an и (табачныи). And in the other
 *  languages Placetta speaks, with a hookah by its names there (until 2026-12-10 a Табачный магазин, a Tütün dükkanı, an
 *  محل تبغ, a तंबाकू की दुकान, a Tiệm thuốc lá, a Toko rokok, a Sklep tytoniowy, a Sigarenwinkel, a Tobaksaffär, a
 *  Καπνοπωλείο, a Кальянная, a Nargile salonu, a Narguilería, a シーシャバー or a tekel bayi got no retailer licence): not a sigara
 *  böreği (a pastry), a La Cigarra (a cicada), a τσιγαριστό (a sauté), a Peruvian chicha or chichería (a corn drink) or a thuốc bắc (herbs). */
const TOBACCO_ABROAD = new RegExp([
  String.raw`\btabaquerias?\b|\bestancos?\b|\btabacos?\b|\bcigarr(?:os|erias?)\b|\bbureaux? de tabac\b|\btabacs?\b|\btabak\w*|\bzigarr\w*|\bzigarette?n?\b|\btabacch\w*|\btabaccai\b|\btabacarias?\b|\bcharutarias?\b|たばこ|タバコ|葉巻|담배`,
  // a hookah: nargile, narguilé, narguilería, cachimba, a French bar à chicha, a Wasserpfeife, a waterpijp, a シーシャ
  String.raw`\bnarg(?:h|u)?il\w*|\bcachimb\w*|\b(?:bars?|salons?) a chicha\b|\bchicha lounges?\b|\blounge chicha\b|\bshisha(?!mo)\w*|\bhukkah?\b|\barg(?:h|u)ileh\b|\bwasserpfeif\w*|\bwaterpijp\w*|\bvesipiip\w*|シーシャ|시샤`,
  // Russian and Ukrainian, Turkish and Swahili, Polish, Dutch, the Nordic languages, Finnish, Greek
  String.raw`(?<![а-яёіє])(?:табак|табачн|тютюн|сигар|папирос|кальян|махорк)|\btutun\w*|\btumbaku\b|\btyton\w*|\bpapieros\w*|\bcygar\w*|\bfajk[ai] wodn\w*|\bsigar(?!a bor)\w*|\btobak\w*|\bcigarr(?!as?\b)\w*|\bcigaret\w*|\bsnus\w*|\btupak\w*|\bsikari\w*|καπνοπωλ|τσιγαρ(?!ιστ|ιζ|ισμ)|ναργιλ`,
  // Arabic and Persian, the languages of India, Vietnamese, Thai, Indonesian and Malay, Amharic
  String.raw`تبغ|سجائر|سيجار|شيش[ةه]|[أاإ]رجيل[ةه]|نرجيل[ةه]|[أا]ركيل[ةه]|محل(?:ات)? (?:ال)?دخان|قلیان|قليان|تنباکو|تنباكو|سیگار|तंबाकू|तम्बाकू|तंबाखू|तम्बाखू|सिगरेट|सिगार|हुक्का|তামাক|সিগারেট|হুক্কা|તમાકુ|સિગારેટ|હુક્કા|புகையிலை|சிகரெட்|ஹுக்கா|పొగాకు|సిగరెట్|హుక్కా|ತಂಬಾಕು|ಸಿಗರೇಟ್|ಹುಕ್ಕಾ|പുകയില|സിഗരറ്റ്|ഹുക്ക|\bthuoc lao?\b|\bxi ga\b|บุหรี่|ยาสูบ|บารากู่|ชิชา|ซิการ์|\btembakau\b|\brokok\b|\bcerutu\b|\bsyisya\b|ሲጋራ|ትምባሆ|\btekel\b`,
].join("|"));
/** All of them, for the first line's chips (src/plan/line.ts): a tobacco or vape shop named in any language. */
export const SMOKE_WORDS = (): RegExp => new RegExp(`${TOBACCO.source}|${VAPES.source}|${TOBACCO_ABROAD.source}|${VAPES_ABROAD.source}`, "i");
/** NOT_RETAIL in the same languages: a fábrica, a Großhandel, a 工場, a 도매. */
const NOT_RETAIL_ABROAD = /\b(?:fabric(?:a|as|ante|antes)|fabrique|usines?|fabrik\w*|hersteller\w*|gro(?:ss|ß)handel\w*|mayoristas?|grossistes?|ingrosso|atacad\w*|distribuidor\w*|distributeurs?|escuelas?|ecoles?|schulen?|fabrika\w*|toptan\w*|fabryk\w*|hurtowni\w*|fabriek\w*|groothandel\w*|grossist\w*|engros\w*|tehdas\w*|pabrik\w*|grosir\w*|nha may|ban buon|ban si)\b|\Bfabri(?:k|ek)\w*|工場|工场|卸売|卸卖|공장|도매|(?<![а-яёіє])(?:фабрик|завод|оптов|дистриб|производ)|مصنع|مصانع|بالجملة|कारखाना|फैक्ट्री|थोक|โรงงาน|ขายส่ง|εργοστασ|χονδρ/;
/** What a business says it sells to smokers of tobacco and vapes: a smoke shop both, a vape shop vapes, a cigar lounge
 *  tobacco; a maker, a wholesaler or a service neither (NOT_RETAIL). */
export function smokes(what: string): { tobacco: boolean; vapes: boolean } {
  // read with accents off and Traditional Chinese folded to Simplified (煙草 is 烟草, 電子煙 电子烟): until 2026-12-09
  // a 煙草店 or 電子煙店 in Hong Kong, a tabaquería, a bureau de tabac, a Tabakladen, a タバコ屋 and a 전자담배 매장 got no
  // retailer licence, and a "boutique de cigarette électronique" was read as a cigarette shop; and a firm that serves a
  // smoke shop sells nothing to smokers itself (servedOut); a Cyrillic letter keeps its mark, as in foldMarks
  // (src/forms/registry.ts), so the й of "табачный" and "вейп" stays a й
  const t = simp(servedOut(what || "").toLowerCase()).normalize("NFD").replace(/(?<![\u0400-\u04ff])[\u0300-\u036f]+/g, "").normalize("NFC").replace(/ё/g, "е").replace(/ї/g, "і").replace(NOT_SMOKES, " ");
  if (NOT_RETAIL.test(t) || NOT_RETAIL_ABROAD.test(t)) return { tobacco: false, vapes: false };
  const noVapes = t.replace(E_CIG, " ").replace(E_CIG_ABROAD, " ");
  return { tobacco: TOBACCO.test(noVapes) || TOBACCO_ABROAD.test(noVapes), vapes: VAPES.test(t) || VAPES_ABROAD.test(t) };
}

/** The sector needs the words of a business name: a nail salon is `salon`, an auto body shop `autoRepair`, a medical
    device importer `devices`, a factory `manufactures`, a tech office or game studio `office`. */
export function sectorNeeds(what: string): Pick<Needs, "salon" | "autoRepair" | "devices" | "manufactures" | "office" | "moneyServices" | "tobacco" | "vapes" | TradeKey> {
  // the sector a firm serves isn't its own: "Nail salon consulting", "Auto repair shop accounting" (servedOut)
  const w = servedOut(what || ""), sm = smokes(w);
  return { ...tradeNeeds(w), ...(sm.tobacco ? { tobacco: true } : {}), ...(sm.vapes ? { vapes: true } : {}), ...(SALON.test(w) ? { salon: true } : {}), ...(AUTO.test(w) ? { autoRepair: true } : {}), ...(DEVICES.test(w) ? { devices: true } : {}), ...(MONEY.test(w) ? { moneyServices: true } : {}),
    ...(MANUFACTURES.test(w) && (!FURNITURE.test(w) || PLANT.test(w)) ? { manufactures: true } : {}), ...(OFFICE.test(w) && !SALON.test(w) && !FURNITURE.test(w) ? { office: true } : {}) };
}
