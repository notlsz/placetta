/* The form a government has every visitor fill in online before landing, visa or none (2026-12-24, the founder: "make all
   visas work … end to end as intended"). A traveler told "you don't need a visa" still has this to do, and until that day
   nothing here said so. Singapore, Taiwan, the Philippines and New Zealand each warn of sites that charge for their free
   form, so it is said beside the answer with the government's own address, and Placetta doesn't fill it in for a fee.

   Like ETA_PAGE (src/visas/need.ts) this is a pointer to the government's own form, not a route of the library: nothing
   is sold on it and it carries no "seen at source" stamp. `read` is the government's page that states it, read in the
   search engine's copy on 2026-12-24; these pages aren't in the read log yet, so the nightly reader doesn't watch them
   (docs/VISAS.md). "Free" is said only where the government says so. */
import { B, type Bi } from "../bi.ts";

export type ArrivalCard = { say: Bi; url: string; read: string; except?: string[] };
export const ARRIVAL_CARDS: Record<string, ArrivalCard> = {
  TH: { say: B("Everyone fills in Thailand's arrival card (TDAC) online, free, within 3 days before landing.", "所有外国旅客须在抵达前 3 天内在线填写泰国数字入境卡（TDAC），免费。"),
    url: "https://tdac.immigration.go.th", read: "https://abuja.thaiembassy.org/en/content/thailand-digital-arrival-card-tdac" },
  SG: { say: B("Everyone fills in the SG Arrival Card online, free, within 3 days before landing.", "所有旅客须在抵达前 3 天内在线填写新加坡入境卡（SG Arrival Card），免费。"),
    url: "https://eservices.ica.gov.sg/sgarrivalcard/", read: "https://www.ica.gov.sg/enter-transit-depart/entering-singapore/sg-arrival-card" },
  // Singapore's citizens are the one passport Malaysia doesn't ask
  MY: { say: B("Fill in Malaysia's arrival card (MDAC) online, within 3 days before landing.", "须在抵达前 3 天内在线填写马来西亚数字入境卡（MDAC）。"),
    url: "https://imigresen-online.imi.gov.my/mdac/main", read: "https://www.kln.gov.my/web/gbr_london/post/malaysia-digital-arrival-card-mdac--8", except: ["SG"] },
  ID: { say: B("Fill in the All Indonesia arrival form online, from 3 days before landing.", "抵达前 3 天起可在线填写印度尼西亚入境申报（All Indonesia）。"),
    url: "https://allindonesia.imigrasi.go.id", read: "https://www.indonesia.travel/in-en/general-information/all-indonesia-app/" },
  PH: { say: B("Everyone registers on eTravel online, free, within 3 days before landing.", "所有旅客须在抵达前 3 天内在 eTravel 网站登记，免费。"),
    url: "https://etravel.gov.ph", read: "https://www.etravel.gov.ph/frequently-asked-questions" },
  KR: { say: B("Staying under 90 days without a K-ETA, fill in the e-Arrival card online, from 3 days before landing.", "停留不足 90 天且未持 K-ETA 的旅客，抵达前 3 天起可在线填写电子入境卡。"),
    url: "https://www.e-arrivalcard.go.kr", read: "https://www.immigration.go.kr/bbs/immigration/223/593810/artclView.do" },
  CN: { say: B("Fill in China's arrival card online before you go, or at the border when you land.", "可在出发前在线填写外国人入境卡，也可在抵达口岸时填写。"),
    url: "https://s.nia.gov.cn/ArrivalCardFillingPC/", read: "https://wb.beijing.gov.cn/home/index/wsjx/202511/t20251124_4301517.html" },
  TW: { say: B("Fill in the Taiwan Arrival Card (TWAC) online, free, within 3 days before landing.", "须在抵达前 3 天内在线填写台湾入国登记表（TWAC），免费。"),
    url: "https://twac.immigration.gov.tw", read: "https://www.immigration.gov.tw/5475/5478/141457/142068/401867/" },
  IN: { say: B("Fill in India's e-Arrival card online, within 72 hours before landing.", "须在抵达前 72 小时内在线填写印度电子入境卡（e-Arrival）。"),
    url: "https://indianvisaonline.gov.in/earrival/", read: "https://eoilima.gov.in/docs/e-Arrival%20Card.pdf" },
  KH: { say: B("Cambodia's arrival form is online: immigration, health and customs in one (e-Arrival).", "柬埔寨的入境、健康和海关申报合为一份在线表格（e-Arrival）。"),
    url: "https://arrival.gov.kh", read: "https://arrival.gov.kh/" },
  DO: { say: B("Flying in or out, everyone fills in the E-Ticket form online, free.", "搭乘商业航班出入境的所有旅客须在线填写 E-Ticket 表格，免费。"),
    url: "https://eticket.migracion.gob.do", read: "https://www.godominicanrepublic.com/travel/entry-requirements" },
  NZ: { say: B("Everyone fills in the New Zealand Traveller Declaration (NZTD), free, from 24 hours before setting out.", "所有旅客须填写新西兰旅客申报（NZTD），免费，出发前 24 小时起可提交。"),
    url: "https://travellerdeclaration.govt.nz", read: "https://customs.govt.nz/about-us/new-zealand-traveller-declaration-programme/toolkit-for-partners" },
};

const APART = ["CN", "HK", "MAC", "MO", "TW"];
/** The card a passport fills in for a place: none for its own country, nor for a passport that country leaves out, nor on
 *  a trip between the mainland, Hong Kong, Macau and Taiwan, which runs on papers of its own. The page keeps the same
 *  rule (site/visas.js CARD; scripts/visas-page-test.mjs checks the two on every pair). */
export function arrivalCard(to: string, from?: string): ArrivalCard | null {
  const c = ARRIVAL_CARDS[to];
  return !c || from === to || (from && (c.except?.includes(from) || (APART.includes(from) && APART.includes(to)))) ? null : c;
}
