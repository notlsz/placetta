// What the words of a business say about the sector filings (a salon, an auto repair shop, a medical device importer, a
// factory, an office, money services, tobacco and vapes). The filings themselves are data in sectorForms.ts, kept apart
// so Odelia's server copy carries them packed (LESSONS 2026-12-09 "the seven bug-hunt fixes put Odelia's server function
// over its size line").
import type { Needs } from "./registry";
import { FURNITURE } from "./furniture";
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
const NOT_SMOKES = /\b(?:tobacco|smoke|smoking|vape|vaping|nicotine|cigarette)[- ]free\b|\bno[- ](?:smoking|vaping|tobacco)\b|\banti[- ](?:smoking|vaping|tobacco)\b|\b(?:quit[- ](?:smoking|vaping)|(?:smoking|tobacco|vaping) cessation)\b|\bcigar[- ]box\b|\bcigar city\b|\btobacco road\b|\bcandy cigarettes?\b|\bcigarette (?:pants|jeans|trousers|skirts?)\b/gi;
const E_CIG = /\be-?cig(?:arette)?s?\b|\belectronic cigarettes?\b|电子烟|雾化烟/gi;
/** Makes, wholesales or works on them rather than selling to smokers: a cigar factory, a vape distributor, a hookah
 *  repair shop, a cigar school or tour, a vape app. Its licences are another kind (TTB's manufacturer permit, a state's
 *  distributor or wholesaler licence), not the store's. */
const NOT_RETAIL = /\b(?:makers?|manufactur\w*|factor(?:y|ies)|plants?|farms?|growers?|distribut\w*|wholesal\w*|importers?|exporters?|brands?|repairs?|schools?|class(?:es)?|lessons|academ(?:y|ies)|tours?|apps?|software|consult\w*|marketing|agenc(?:y|ies)|photograph\w*|packaging|labels?|testing|labs?|laborator(?:y|ies)|law|lawyers?|attorneys?)\b|工厂|厂|批发|经销|分销|进口|出口|品牌|维修|培训|学校/i;
/** What a business says it sells to smokers of tobacco and vapes: a smoke shop both, a vape shop vapes, a cigar lounge
 *  tobacco; a maker, a wholesaler or a service neither (NOT_RETAIL). */
export function smokes(what: string): { tobacco: boolean; vapes: boolean } {
  const t = servedOut(what || "").replace(NOT_SMOKES, " ");
  if (NOT_RETAIL.test(t)) return { tobacco: false, vapes: false };
  return { tobacco: TOBACCO.test(t.replace(E_CIG, " ")), vapes: VAPES.test(t) };
}

/** The sector needs the words of a business name: a nail salon is `salon`, an auto body shop `autoRepair`, a medical
    device importer `devices`, a factory `manufactures`, a tech office or game studio `office`. */
export function sectorNeeds(what: string): Pick<Needs, "salon" | "autoRepair" | "devices" | "manufactures" | "office" | "moneyServices" | "tobacco" | "vapes" | TradeKey> {
  // the sector a firm serves isn't its own: "Nail salon consulting", "Auto repair shop accounting" (servedOut)
  const w = servedOut(what || ""), sm = smokes(w);
  return { ...tradeNeeds(w), ...(sm.tobacco ? { tobacco: true } : {}), ...(sm.vapes ? { vapes: true } : {}), ...(SALON.test(w) ? { salon: true } : {}), ...(AUTO.test(w) ? { autoRepair: true } : {}), ...(DEVICES.test(w) ? { devices: true } : {}), ...(MONEY.test(w) ? { moneyServices: true } : {}),
    ...(MANUFACTURES.test(w) && (!FURNITURE.test(w) || PLANT.test(w)) ? { manufactures: true } : {}), ...(OFFICE.test(w) && !SALON.test(w) && !FURNITURE.test(w) ? { office: true } : {}) };
}
