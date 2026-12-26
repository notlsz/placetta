/* The health permit of a food truck or cart, in the places Placetta files for an owner itself (no licensed filer or
   partner needed: the owner signs, Odelia prepares and files). The founder, 2026-12-18: food trucks, "if we can do them
   ourselves without partners". A truck is permitted as a vehicle, not a building, so these replace the fixed food
   place's health permit and plan review in a truck's plan (src/plan/preview.ts keeps them, the guides' food-truck pages
   list them: scripts/build-guides.mts). Each is read on the agency's own page, quoted, on the day given; a place without
   one here keeps the plan's "Odelia confirms the office" row and gets no food-truck guide. */
import { B } from "../bi";
import type { OfficialForm } from "./registry";

const R = "restaurant" as const;
const MOBILE = { food: true, truck: true } as const;   // a truck or cart, never a booth at an event (which takes the event's temporary permit)

export const MOBILE_FOOD_FORMS: OfficialForm[] = [
  {
    // dshs.texas.gov, mobile food vendors (read 2026-12-08, src/plan/preview.ts SRC_TX_MFV): "Beginning July 1, 2026,
    // all MFVs must be licensed with the Texas Department of State Health Services", in place of each city's or county's
    id: "tx-dshs-mfv", form: "Mobile Food Vendor license (Texas DSHS, Online Licensing Services)", title: B("Mobile food vendor license (Texas)", "流动食品摊贩执照（德州）"),
    agency: B("Texas Department of State Health Services", "德州州卫生服务部"), level: "state", where: "TX", segments: [R], needs: { ...MOBILE }, method: "online", order: 76,
    how: B("Apply once with the state on DSHS's Online Licensing Services, then pass the pre-licensing inspection. Since July 1, 2026 this replaces every city's and county's truck permit in Texas; the city's fire, location and zoning rules still apply.",
      "在德州州卫生服务部在线执照系统申请一次，通过发证前检查。自 2026 年 7 月 1 日起取代德州各市县的餐车许可；所在城市的消防、停放地点和分区规定仍然适用。"),
    url: "https://www.dshs.texas.gov/retail-food-establishments/permits-retail-food-establishments/mobile-food-vendors", info: "https://www.dshs.texas.gov/retail-food-establishments/permits-retail-food-establishments/mobile-food-vendors",
    fee: null, feeNote: B("By what the truck does with food: $309 (Type I, no time/temperature-controlled food); $618 plus a $400 pre-licensing inspection (Type II); $876 plus a $500 pre-licensing inspection (Type III, cooks to order).",
      "按经营类型：309 美元（I 类，无需控温食品）；618 美元另加 400 美元发证前检查（II 类）；876 美元另加 500 美元发证前检查（III 类，现做现卖）。"),
    renews: B("Every year.", "每年续期。"), checked: "page", fields: [],
    plain: B("The state license every food truck and cart in Texas needs, issued once instead of city by city.", "德州所有餐车和食品推车都需要的州级执照，一次办理，不再逐市申请。"),
  },
  {
    // myfloridalicense.com, mobile food guide (read 2026-12-08): "There are three categories of mobile food vehicles
    // licensed by the division"; section 509.102, Florida Statutes, bars a city or county from requiring its own
    id: "fl-dbpr-mfdv", form: "Mobile Food Dispensing Vehicle license (Florida DBPR, Division of Hotels and Restaurants)", title: B("Mobile food vehicle license (Florida)", "流动食品车辆执照（佛罗里达州）"),
    agency: B("Florida DBPR, Division of Hotels and Restaurants", "佛罗里达州商业与职业管理部酒店餐饮处"), level: "state", where: "FL", segments: [R], needs: { ...MOBILE }, method: "online", order: 76,
    how: B("Apply to the state's Division of Hotels and Restaurants; a vehicle it hasn't licensed before has its plans reviewed and is inspected first. State law bars a city or county from requiring its own license or permit for the truck (section 509.102).",
      "向州酒店餐饮处申请；首次领照的车辆须先审图并接受检查。州法禁止市县另行要求餐车执照或许可（第 509.102 条）。"),
    url: "https://www2.myfloridalicense.com/hotels-restaurants/licensing/mobilefood-guide/", info: "https://www2.myfloridalicense.com/hotels-restaurants/licensing/mobilefood-guide/",
    fee: null, feeNote: B("Set by the county and the date of application; paid when applying.", "按所在县和申请日期计算；申请时缴纳。"),
    renews: B("Every year.", "每年续期。"), checked: "page", fields: [],
    plain: B("The state license for a food truck or cart in Florida; no city or county may add its own.", "佛罗里达州餐车或食品推车的州级执照；市县不得另设。"),
  },
  {
    // publichealth.lacounty.gov/eh/business/food-trucks-carts.htm (read 2026-12-18): "Public Health permits and
    // inspects all mobile food facilities in Los Angeles County", except Long Beach, Pasadena and Vernon
    id: "lac-mff-permit", form: "Public Health Permit (mobile food facility), with plan check", title: B("Mobile food facility health permit (Los Angeles County)", "流动食品设施卫生许可证（洛杉矶县）"),
    agency: B("Los Angeles County Department of Public Health, Environmental Health", "洛杉矶县公共卫生局环境卫生处"), level: "county", where: "LAC", segments: [R], needs: { ...MOBILE }, method: "pdf_mail", order: 76,
    how: B("The truck's plans go through the county's mobile food facility plan check, then the truck passes inspection and gets its permit and certification decal. It works from an approved commissary and reports its route to Public Health. Not for Long Beach, Pasadena or Vernon, which permit their own.",
      "餐车图纸先经县流动食品设施审图，再通过检查，领取许可证和认证贴纸。须依托经批准的后勤厨房运营，并向公共卫生局报备路线。长滩、帕萨迪纳和弗农自行发证，不适用。"),
    url: "https://publichealth.lacounty.gov/eh/docs/permit/Public-Health-Permit-License-Application.pdf", info: "https://admin.publichealth.lacounty.gov/eh/business/food-trucks-carts.htm",
    fee: null, feeNote: B("By the truck's risk type, on the county's fee schedule; the county invoices it, so pay nothing before the invoice comes.", "按餐车风险类别，依县收费表；县里会开具账单，收到账单前请勿付款。"),
    renews: B("Every year.", "每年续期。"), checked: "page", fields: [],
    plain: B("The permit that lets a food truck or cart sell in Los Angeles County, after its plan check and inspection.", "餐车或食品推车在洛杉矶县经营的许可证，审图和检查通过后发放。"),
  },
  {
    // nyc-business.nyc.gov, Mobile Food Vending License (read 2026-12-18): new application $50, renewal every 2 years;
    // "There are no waiting lists to apply for the Mobile Food Vending License"; the course is taken with it
    id: "nyc-mfv-license", form: "Mobile Food Vending License (NYC Health Department)", title: B("Mobile food vending license (New York City)", "流动食品摊贩执照（纽约市）"),
    agency: B("NYC Department of Health and Mental Hygiene", "纽约市卫生与心理卫生局"), level: "city", where: "NYC", segments: [R], needs: { ...MOBILE }, method: "in_person", order: 74,
    how: B("Each person who will sell from the truck or cart holds one. Apply in person and register for the mobile food vending food protection course at the same time; the license is issued as a photo ID badge once the course is passed.",
      "每位在餐车或推车上售卖的人都须持有。须亲自申请，并同时报名流动食品摊贩食品保护课程；课程通过后发放带照片的执照卡。"),
    url: "https://nyc-business.nyc.gov/nycbusiness/description/mobile-food-vending-license", info: "https://www.nyc.gov/site/doh/business/food-operators/mobile-and-temporary-food-vendors.page",
    fee: 50, feeNote: B("$50, and the course's own fee.", "50 美元，另付课程费用。"), renews: B("Every 2 years.", "每 2 年。"), checked: "page", fields: [],
    plain: B("The license each person selling from a food truck or cart in New York City holds.", "在纽约市餐车或推车上售卖的每个人都须持有的执照。"),
  },
  {
    // nyc-business.nyc.gov, Restricted Area Mobile Food Vending Permit (read 2026-12-18): sells on private property in
    // a commercially zoned area or on Parks property, "exempt from the statutory limits which apply to public street
    // vending"; a full-term street permit is applied for only when the Health Department calls the applicant from a waitlist
    id: "nyc-mfv-permit", form: "Mobile Food Vending Unit Permit (Restricted Area, or full-term when called from the waitlist)", title: B("Mobile food vending unit permit (New York City)", "流动食品摊贩车辆许可（纽约市）"),
    agency: B("NYC Department of Health and Mental Hygiene", "纽约市卫生与心理卫生局"), level: "city", where: "NYC", segments: [R], needs: { ...MOBILE }, method: "in_person", order: 76,
    after: [{ form: "nyc-mfv-license", label: B("Mobile food vending license", "流动食品摊贩执照") }],
    how: B("The truck or cart itself needs this permit (its inspection decal), and must be inspected within six months of applying and kept at an approved commissary. Street permits are capped and given from a waitlist; a Restricted Area permit, to sell on private property in a commercially zoned area or on Parks property with a contract or lease, has no waitlist.",
      "餐车或推车本身须持此许可（检查贴纸），须在申请后六个月内通过检查，并停放在经批准的后勤厨房。街头许可有名额限制，按候补名单发放；限定区域许可（凭合同或租约在商业区私人物业或公园物业经营）无需候补。"),
    url: "https://nyc-business.nyc.gov/nycbusiness/description/restricted-area-permit/apply", info: "https://nyc-business.nyc.gov/nycbusiness/description/restricted-area-permit",
    fee: null, feeNote: B("A Restricted Area permit is $200 for a unit that processes food and $75 for one that doesn't ($200 and $50 to renew), paid after the application is accepted.", "限定区域许可：加工食品的车辆 200 美元，不加工的 75 美元（续期 200 美元和 50 美元），申请受理后缴纳。"),
    renews: B("Every 2 years.", "每 2 年。"), checked: "page", fields: [],
    plain: B("The permit for the truck or cart itself in New York City; street permits come from a waitlist, private-property ones don't.", "纽约市餐车或推车本身的许可；街头许可需候补，私人物业许可不需要。"),
  },
  {
    // chicago.gov, BACP's Mobile Food Truck Licenses and the business licensing table (read 2026-12-18): Mobile Food
    // Dispenser $700 and Mobile Food Preparer $1,000, each for 2 years; the Health Department inspects the vehicle
    id: "chi-mobile-food", form: "Mobile Food License: Mobile Food Dispenser or Mobile Food Preparer (BACP)", title: B("Mobile food license (Chicago)", "流动食品执照（芝加哥）"),
    agency: B("City of Chicago, Business Affairs and Consumer Protection", "芝加哥市商业事务与消费者保护局"), level: "city", where: "CHI", segments: [R], needs: { ...MOBILE }, method: "in_person", order: 76,
    how: B("Meet a BACP business consultant to settle which license fits (a Dispenser serves food made elsewhere; a Preparer cooks on board), apply with the vehicle's plans, a commissary letter of intent and, for a Preparer, a City of Chicago Food Service Manager Certificate. The Health Department inspects the vehicle; the Fire Department issues its fire safety permit where needed.",
      "先与商业事务局顾问确定执照类型（Dispenser 售卖外部制作的食品；Preparer 车上烹制），提交车辆图纸、后勤厨房意向书，Preparer 还需芝加哥市食品服务经理证书。卫生局检查车辆；如需要，消防局签发消防安全许可。"),
    url: "https://www.chicago.gov/city/en/sites/chicago-business-licensing/home/mobilelicenses.html", info: "https://www.chicago.gov/city/en/sites/chicago-business-licensing/home/foodtrucks.html",
    fee: null, feeNote: B("$700 for a Mobile Food Dispenser, $1,000 for a Mobile Food Preparer; each for 2 years.", "Mobile Food Dispenser 700 美元，Mobile Food Preparer 1,000 美元；各有效 2 年。"),
    renews: B("Every 2 years.", "每 2 年。"), checked: "page", fields: [],
    plain: B("The city license a food truck needs in Chicago: a Dispenser's to serve food made elsewhere, a Preparer's to cook on board.", "芝加哥餐车所需的市级执照：售卖外部食品用 Dispenser，车上烹制用 Preparer。"),
  },
  {
    // kingcounty.gov, mobile food business permit (read 2026-12-18): "Mobile food businesses include food carts, trailers,
    // and trucks as well as food kiosks"; plans are reviewed before construction; seattle.gov: L&I approves a truck first
    id: "kc-mobile-food", form: "Mobile food service business permit (Public Health Permit Center)", title: B("Mobile food business permit (King County)", "流动食品经营许可（金县）"),
    agency: B("Public Health, Seattle and King County", "西雅图与金县公共卫生局"), level: "county", where: "KC", segments: [R], needs: { ...MOBILE }, method: "online", order: 76,
    how: B("Submit the mobile plan review in the Public Health Permit Center, then the application to operate and the pre-operational inspection. A truck or trailer needs Washington L&I's approval first; every unit works from an approved commissary in King County or applies for an exemption.",
      "在公共卫生许可中心提交流动餐饮审图，再提交经营申请并通过开业前检查。餐车或拖车须先取得华盛顿州劳工与工业部批准；每辆车须依托金县经批准的后勤厨房，或申请豁免。"),
    url: "https://kingcounty.gov/en/dept/dph/certificates-permits-licenses/food-business-permits/mobile-food-business-permit", info: "https://kingcounty.gov/en/dept/dph/certificates-permits-licenses/food-business-permits/mobile-food-business-permit",
    fee: null, feeNote: B("Plan review and the yearly permit, on the county's food permit fee schedule.", "审图费和年度许可费，按县食品许可收费表。"),
    renews: B("Every year.", "每年续期。"), checked: "page", fields: [],
    plain: B("The health permit for a food truck, trailer or cart in Seattle and King County, after plan review and inspection.", "西雅图及金县餐车、拖车或推车的卫生许可，审图和检查后发放。"),
  },
  {
    // southernnevadahealthdistrict.org (read 2026-12-18): "Mobile vendors that travel from place to place selling food
    // must apply for a Mobile Vendor health permit"; lasvegasnevada.gov: the city requires the Health District's permit
    id: "snhd-mobile-vendor", form: "Mobile Vendor health permit (Southern Nevada Health District)", title: B("Mobile vendor health permit (Southern Nevada)", "流动摊贩卫生许可（南内华达）"),
    agency: B("Southern Nevada Health District", "南内华达卫生区"), level: "county", where: "SNHD", segments: [R], needs: { ...MOBILE }, method: "online", order: 76,
    how: B("Start the Health District's mobile vendor application online; the truck's plans are reviewed and it is inspected before the permit is issued. The city's business license and fire inspection come on top (Las Vegas, Henderson).",
      "在卫生区网上发起流动摊贩申请；发证前审查车辆图纸并检查。另需所在城市的营业执照和消防检查（拉斯维加斯、亨德森）。"),
    url: "https://www.southernnevadahealthdistrict.org/permits-and-regulations/mobile-vendor-application-process/", info: "https://www.southernnevadahealthdistrict.org/permits-and-regulations/mobile-vendor-application-process/",
    fee: null, feeNote: B("A plan review fee and a yearly permit fee, on the Health District's fee schedule.", "审图费和年度许可费，按卫生区收费表。"),
    renews: B("Every year.", "每年续期。"), checked: "page", fields: [],
    plain: B("The health permit for a food truck that moves from place to place in Las Vegas and the rest of Southern Nevada.", "在拉斯维加斯及南内华达各地流动经营的餐车所需的卫生许可。"),
  },
  {
    // maricopa.gov/3977 (read 2026-12-18): Mobile Food Type I, II and III permits from the Environmental Services
    // Department, applied for in the Permit Center with the menu, commissary and toilet use agreements, photos of the
    // unit and its route sheet
    id: "mc-mobile-food", form: "Mobile Food Establishment permit (Type I, II or III)", title: B("Mobile food establishment permit (Maricopa County)", "流动食品经营许可（马里科帕县）"),
    agency: B("Maricopa County Environmental Services", "马里科帕县环境服务局"), level: "county", where: "MARI", segments: [R], needs: { ...MOBILE }, method: "online", order: 76,
    how: B("Apply in the county Permit Center with the unit's photos, its commissary and toilet use agreements and its route sheet; the permit type (Type I, II or III) follows the unit and what it serves. Phoenix and the other cities add their own vendor license.",
      "在县许可中心申请，提交车辆照片、后勤厨房和卫生间使用协议及路线表；许可类型（I、II 或 III 类）按车辆及经营内容而定。凤凰城等城市另需本市摊贩执照。"),
    url: "https://maricopacountyaz-energovweb.tylerhost.net/apps/selfservice#/home", info: "https://www.maricopa.gov/3977/Mobile-Food-Establishments",
    fee: null, feeNote: B("By type, on the county's fee schedule.", "按类型，依县收费表。"), renews: B("Every year.", "每年续期。"), checked: "page", fields: [],
    plain: B("The county's permit for a food truck or cart in Phoenix and the rest of Maricopa County.", "凤凰城及马里科帕县各地餐车或推车的县级许可。"),
  },
];
