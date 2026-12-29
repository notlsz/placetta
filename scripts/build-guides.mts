/* Builds site/guides/ and the files search and AI engines read (sitemap.xml, robots.txt, llms.txt, llms-full.txt,
   guides/data.json). Every fact comes from the official forms library (src/forms/registry.ts and world.ts) or the
   answers in guides-answers.mts, and links the agency's own page. English and Chinese.
   Per city: a city page, a guide per kind of business (one or more for each sector on the landing page) and a page per
   topic (8). Plus a page per official form,
   a page per question and the hub. Each page ends in the same conversion: the plan for your exact address.
   Run: npm run guides (output is committed; Vite copies site/ into dist/). */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { datedPage, fmtDay, fmtWorld, seenDay } from "./guides-day.mts";
import { execFileSync } from "node:child_process";
import { CITIES, COUNTRIES } from "../src/forms/world.ts";
import { COUNTIES } from "../src/forms/usplace.ts";
import { anyCountry } from "../src/geo/allCountries.ts";
import { WORLD_READS } from "../src/forms/worldReads.ts";
import { FORMS, METHOD, appliesAt, formById, formsFor, placesOf, type Needs, type OfficialForm, type Segment } from "../src/forms/registry.ts";
import { kindFactsAt, type KindFact, type StoreKind } from "../src/forms/kinds.ts";
import { proofCurrent } from "../src/plan/ask.ts";
import { AFTER_OPENING, fixedFoodStep } from "../src/plan/preview.ts";
import { parsePlace, SELLS } from "../src/plan/line.ts";
import { ASSEMBLY_AT } from "../src/plan/seats.ts";
import { feeSays, ITS_PAGE, NO_FILING, NONE_LISTED, VARIES } from "../src/forms/fees.ts";
import { B } from "../src/bi.ts";
import { ANSWERS } from "./guides-answers.mts";
import { WORLD_AGENCY, WORLD_FORMS, WORLD_LANGS, WORLD_TOPICS, worldHub, worldOf, worldPath, type WL, type WorldOffer } from "./guides-world.mts";
// the site's address and the company entity: one place for every canonical, sitemap and JSON-LD (scripts/seo/config.mjs)
import { BAIDU_META, ORG_ID, ORIGIN, SEARCH_PATH, SITE_ID, ldTag, orgLd, prettyUrls, websiteLd } from "./seo/config.mjs";
import { hantAlternates, hantData, hantPath, toHant } from "./hant.mjs";
import { buildOnce } from "./once/build.ts";
import { onPage, onSheet, twinOf } from "./once/plan-forms.ts";
// what a page may offer its reader (one filing at its published price, a visa, or nothing) and when a licence falls due
import { DUE, RENEWAL_USD, daysTo, dueOf, offerOf, type Offer } from "./guides-offer.mts";

// The day the pages are written for. `npm run guides` uses today, and that is the run to commit (it re-dates the pages
// that changed in scripts/guides-dates.json). The deploy and CI build the pages too (site/guides isn't committed), and
// they pin the day to the newest one in that file (GUIDES_PIN=1, `npm run guides:build`): the same bytes on every
// build until someone runs `npm run guides` again, so a deploy never re-dates a page or drops a fact by the calendar.
const pinned = () => { try { return Object.values(JSON.parse(readFileSync("scripts/guides-dates.json", "utf8")) as Record<string, { d: string }>).map(x => x.d).sort().pop(); } catch { return undefined; } };
const TODAY = process.env.GUIDES_TODAY ?? (process.env.GUIDES_PIN ? pinned() : undefined) ?? new Date().toISOString().slice(0, 10);
type L = "en" | "zh";
type Bi = { en: string; zh: string };
const B = (en: string, zh: string): Bi => ({ en, zh });

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// house style: no em dashes and no middle-dot separators in copy
const clean = (s: string) => s.replace(/\s*\u2014\s*/g, ", ").replace(/ \u00b7 /g, ", ");
const t = (b: Bi, l: L) => clean(b[l]);
const day = (l: L) => (l === "zh" ? TODAY.replace(/^(\d+)-0?(\d+)-0?(\d+)$/, "$1 年 $2 月 $3 日") : new Date(TODAY + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }));
// "Seller's permit" reads "the seller's permit" mid-sentence; titles with other capitalized words keep their case
/* A filing's name inside a sentence. Until 2026-12-23 a name that began with its place lost its capital: "the atlanta
   business license", "seattle business license tax certificate $65". A place's first word stays as it is written. */
let placeWords: Set<string> | null = null;
const lower1 = (s: string) => {
  placeWords ??= new Set([...PLACES.map(p => p.name.en), ...Object.values(US_STATES).map(x => x.en), ...Object.values(COUNTIES).map(x => x.en), ...COUNTRIES.map(x => x.en)].map(x => x.split(/[\s,-]/)[0]).filter(x => x.length > 2 && !/^(New|The)$/.test(x)));
  return /^[A-Z][a-z]/.test(s) && !placeWords.has(s.split(/[\s,'’-]/)[0]) && !s.split(/\s+/).slice(1).some(w => /^[A-Z][a-z]/.test(w)) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
};
const an = (s: string) => (/^[aeiou]/i.test(s) ? "an" : "a");

/* ------------------------------------------------------------ businesses, topics and places */

// kinds: what src/forms/kinds.ts calls this business, for the facts an official page states differ for it
// sector: the landing page's sector it belongs to (the hub groups its links by them)
// only: built in a place only when its filings or facts there include what makes it this kind of business (a salon's own
// license, a factory's stormwater permit); where the library has none, no guide is built rather than a page that leaves
// out the filing that defines it
type SectorId = "food" | "retail" | "tech" | "game" | "consumer" | "manufacturing" | "beauty" | "health" | "auto" | "logistics" | "home";
type Biz = { slug: string; seg: Segment; name: Bi; plural: Bi; chip: string; needs: Needs; note: Bi; kinds?: StoreKind[]; sector: SectorId;
  only?: (forms: OfficialForm[], facts: KindFact[], place: Place) => boolean };
/** The sectors on the landing page (site/index.html, "in.*"), in its order, with its names. */
const SECTORS: { id: SectorId; name: Bi }[] = [
  { id: "food", name: B("Food and beverage", "餐饮") }, { id: "retail", name: B("Retail", "零售") }, { id: "tech", name: B("Technology", "科技") },
  { id: "game", name: B("Game studios", "游戏") }, { id: "consumer", name: B("Consumer goods", "消费品") }, { id: "manufacturing", name: B("Manufacturing", "制造业") },
  { id: "beauty", name: B("Beauty and personal care", "美妆个护") }, { id: "health", name: B("Healthcare and life sciences", "医疗与生命科学") },
  { id: "auto", name: B("Automotive and EV", "汽车与新能源") }, { id: "logistics", name: B("Logistics and warehousing", "物流仓储") }, { id: "home", name: B("Home and furniture", "家居家具") },
];
const US_ONLY = (_f: OfficialForm[], _k: KindFact[], p: Place) => p.country === "US";
/** In the US, and with at least one filing that needs this (a salon license, an auto repair registration). */
const withForm = (need: keyof Needs) => (f: OfficialForm[], _k: KindFact[], p: Place) => p.country === "US" && f.some(x => !!x.needs?.[need]);
const OFFICE: Needs = { employees: true, newEntity: true, buildout: true, office: true };
const SALON: Needs = { employees: true, newEntity: true, signage: true, buildout: true, salon: true };
const FOOD: Needs = { food: true, employees: true, newEntity: true, buildout: true, signage: true };
const BUSINESSES: Biz[] = [
  { slug: "milk-tea-shop", sector: "food", seg: "restaurant", name: B("milk tea shop", "奶茶店"), plural: B("Milk tea and bubble tea shops", "奶茶店"), chip: "Milk tea", needs: FOOD, kinds: ["tea"],
    note: B("A tea shop that makes drinks to order is a food service business, so the health permit and food safety training apply even with no kitchen.", "现制饮品的奶茶店属于餐饮服务，即使没有厨房，也需要卫生许可和食品安全培训。") },
  { slug: "coffee-shop", sector: "food", seg: "restaurant", name: B("coffee shop", "咖啡店"), plural: B("Coffee shops", "咖啡店"), chip: "Coffee", needs: FOOD, kinds: ["coffee"],
    note: B("A coffee shop that prepares drinks or food on site is a food service business, licensed and inspected like a restaurant.", "现场制作饮品或食品的咖啡店属于餐饮服务，与餐厅一样需要许可和检查。") },
  { slug: "restaurant", sector: "food", seg: "restaurant", name: B("restaurant", "餐厅"), plural: B("Restaurants", "餐厅"), chip: "Restaurant", needs: FOOD, kinds: ["restaurant"],
    note: B("A restaurant files the most: company and tax registration, then the build-out, the health permit and the inspections that come with it.", "餐厅需要办理的最多：先是公司和税务登记，然后是装修、卫生许可以及随之而来的检查。") },
  { slug: "hot-pot-restaurant", sector: "food", seg: "restaurant", name: B("hot pot restaurant", "火锅店"), plural: B("Hot pot restaurants", "火锅店"), chip: "Restaurant", needs: FOOD, kinds: ["restaurant"],
    note: B("Tabletop cooking adds questions for the build-out and fire review, so the plan for the space matters more than usual.", "桌边加热会给装修和消防审查带来更多问题，因此场地方案比一般餐厅更关键。") },
  // the founder, 2026-12-18: food trucks, "if we can do them ourselves without partners". Only where the library holds
  // the vehicle's own health permit (src/forms/mobileFood.ts): a US place, filed by the owner with Odelia, no partner.
  // The fixed food place's permit and plan review leave its page (fixedFoodStep), as they leave Odelia's plan.
  { slug: "food-truck", sector: "food", seg: "restaurant", name: B("food truck", "餐车"), plural: B("Food trucks and carts", "餐车与流动餐饮"), chip: "Food truck", needs: { food: true, employees: true, newEntity: true, mobile: true, truck: true },
    note: B("A food truck is permitted as a vehicle, not a building: no certificate of occupancy or restaurant health permit, but its own health permit, a commissary it works from, and the city's rules on where it may park and sell.", "餐车按车辆而非建筑发证：不需要占用证或餐厅卫生许可，但需要车辆自身的卫生许可、依托的后勤厨房，并遵守城市关于停放和售卖地点的规定。"),
    only: (f, _k, p) => p.country === "US" && f.some(x => !!x.needs?.truck) },
  { slug: "bakery", sector: "food", seg: "restaurant", name: B("bakery", "烘焙店"), plural: B("Bakeries", "烘焙店"), chip: "Bakery and desserts", needs: FOOD, kinds: ["bakery"],
    note: B("A bakery that bakes on site needs the kitchen approved before opening, the same as a restaurant.", "现场烘焙的店铺需要在开业前通过厨房审批，与餐厅相同。") },
  { slug: "dessert-shop", sector: "food", seg: "restaurant", name: B("dessert shop", "甜品店"), plural: B("Dessert shops", "甜品店"), chip: "Bakery and desserts", needs: FOOD,
    note: B("Desserts served on site make it a food service business, with the health permit and inspection that go with it.", "现场供应甜品即属于餐饮服务，需要相应的卫生许可和检查。") },
  { slug: "grocery-store", sector: "food", seg: "retail", name: B("grocery store", "超市"), plural: B("Grocery stores", "超市"), chip: "Grocery", needs: { food: true, employees: true, newEntity: true, signage: true },
    note: B("Selling packaged food adds food rules on top of a store's usual registrations.", "销售包装食品会在门店常规登记之外增加食品方面的要求。") },
  { slug: "retail-store", sector: "retail", seg: "retail", name: B("retail store", "零售门店"), plural: B("Retail stores", "零售门店"), chip: "Retail", needs: { employees: true, newEntity: true, signage: true },
    note: B("A store's filings are mostly registration and tax, plus the sign and occupancy for the space.", "零售门店的申请主要是登记和税务，再加上招牌和场所使用许可。") },
  { slug: "cosmetics-store", sector: "beauty", seg: "retail", name: B("cosmetics store", "美妆店"), plural: B("Cosmetics stores", "美妆店"), chip: "Retail", needs: { employees: true, newEntity: true, signage: true, cosmetics: true, imports: true },
    note: B("Importing cosmetics brings product registration and import filings on top of the store's own.", "进口化妆品需要在门店本身的申请之外，办理产品注册和进口手续。") },
  { slug: "toy-store", sector: "retail", seg: "retail", name: B("toy store", "玩具店"), plural: B("Toy stores", "玩具店"), chip: "Retail", needs: { employees: true, newEntity: true, signage: true, children: true, imports: true },
    note: B("Imported children's products need product safety certificates at entry, in addition to the store's registrations.", "进口儿童产品在入境时需要产品安全证书，此外还有门店本身的登记。") },
  { slug: "importer-ecommerce", sector: "consumer", seg: "seller", name: B("importer or e-commerce seller", "进口商或跨境电商卖家"), plural: B("Importers and online sellers", "进口与电商"), chip: "Importer or online seller", needs: { imports: true, newEntity: true },
    note: B("Selling imported goods online means customs registration and import paperwork before the first shipment lands.", "在线销售进口商品，需要在首批货物到港前完成海关登记和进口手续。") },
  { slug: "warehouse-3pl", sector: "logistics", seg: "warehouse", name: B("warehouse or 3PL", "仓库或第三方物流"), plural: B("Warehouses and 3PLs", "仓储物流"), chip: "Warehouse or 3PL", needs: { imports: true, employees: true, newEntity: true, hazmat: true },
    note: B("A warehouse adds occupancy and fire rules for storage, and customs filings when it handles imports.", "仓库需要满足仓储方面的场所使用和消防要求，处理进口货物时还要办理海关手续。") },
  /* the landing page's other sectors (src/forms/sectors.ts): US cities, where the library holds what defines them */
  { slug: "tech-office", sector: "tech", seg: "retail", name: B("tech office", "科技公司办公室"), plural: B("Tech offices and startups", "科技公司办公室"), chip: "Technology company", needs: OFFICE, only: US_ONLY,
    note: B("No license is specific to software: a tech office files the company, tax and employer registrations and the permits for its space. The sales tax registration applies if it sells taxable goods or services in the state.", "软件行业没有专门的执照：科技公司办公室需要办理公司、税务和雇主登记，以及办公场所的许可。如在该州销售应税商品或服务，还需办理销售税登记。") },
  { slug: "game-studio", sector: "game", seg: "retail", name: B("game studio", "游戏工作室"), plural: B("Game studios", "游戏工作室"), chip: "Game studio", needs: OFFICE, kinds: ["game"], only: US_ONLY,
    note: B("A game studio files what any office does. No government license rates or approves a game: age ratings are voluntary.", "游戏工作室的申请与一般办公室相同。没有政府执照为游戏评级或审批：年龄分级是自愿的。") },
  { slug: "consumer-products-brand", sector: "consumer", seg: "seller", name: B("consumer products brand", "消费品品牌"), plural: B("Consumer products brands", "消费品品牌"), chip: "Consumer goods", needs: { imports: true, newEntity: true, employees: true }, kinds: ["consumer"],
    only: (_f, k, p) => p.country === "US" && k.length > 0,
    note: B("A brand that imports and sells consumer products adds customs filings and a product safety certificate for each product a CPSC rule covers.", "进口并销售消费品的品牌，需要办理海关手续，并为受 CPSC 规定管辖的每种产品出具产品安全证书。") },
  { slug: "cosmetics-brand", sector: "beauty", seg: "seller", name: B("cosmetics brand", "化妆品品牌"), plural: B("Cosmetics and skincare brands", "化妆品与护肤品牌"), chip: "Cosmetics brand", needs: { imports: true, newEntity: true, employees: true, cosmetics: true }, only: withForm("cosmetics"),
    note: B("Under MoCRA a cosmetics brand lists each product with FDA, and the facility that makes or processes it registers, on top of the import filings.", "根据 MoCRA，化妆品品牌须向 FDA 列名每个产品，生产或加工设施须注册，此外还有进口手续。") },
  { slug: "nail-salon", sector: "beauty", seg: "retail", name: B("nail salon", "美甲店"), plural: B("Nail salons", "美甲店"), chip: "Nail salon", needs: SALON, kinds: ["nail"], only: withForm("salon"),
    note: B("The state board licenses the salon itself, besides each technician's own license, and may inspect it before it opens.", "州委员会为沙龙本身发证，另有每位技师的个人执照，并可能在开业前检查。") },
  { slug: "hair-salon", sector: "beauty", seg: "retail", name: B("hair salon", "美发店"), plural: B("Hair salons and barbershops", "美发店与理发店"), chip: "Hair salon", needs: SALON, only: withForm("salon"),
    note: B("The state board licenses the salon or shop itself, besides each stylist's or barber's own license, and may inspect it before it opens.", "州委员会为美发店或理发店本身发证，另有每位发型师或理发师的个人执照，并可能在开业前检查。") },
  { slug: "medical-device-importer", sector: "health", seg: "seller", name: B("medical device importer", "医疗器械进口商"), plural: B("Medical device importers and distributors", "医疗器械进口与分销"), chip: "Medical devices", needs: { imports: true, newEntity: true, employees: true, devices: true }, kinds: ["device"], only: withForm("devices"),
    note: B("An importer of medical devices registers its establishment with FDA every year and pays FDA's registration fee, on top of the customs filings.", "医疗器械进口商须每年向 FDA 注册其企业并缴纳注册费，此外还有海关手续。") },
  { slug: "auto-repair-shop", sector: "auto", seg: "retail", name: B("auto repair shop", "汽车维修店"), plural: B("Auto repair shops", "汽车维修店"), chip: "Auto repair", needs: { employees: true, newEntity: true, signage: true, buildout: true, autoRepair: true }, only: withForm("autoRepair"),
    note: B("A shop paid to repair other people's vehicles registers with the state before it takes work, besides the usual business, tax and building filings.", "有偿维修他人车辆的店铺须在接单前向州政府登记，此外还有常规的营业、税务和建筑申请。") },
  { slug: "light-manufacturing", sector: "manufacturing", seg: "warehouse", name: B("light manufacturing facility", "轻工制造工厂"), plural: B("Light manufacturing facilities", "轻工制造工厂"), chip: "Manufacturing", needs: { employees: true, newEntity: true, buildout: true, hazmat: true, manufactures: true }, only: withForm("manufactures"),
    note: B("A factory adds environmental filings where its activity is covered: the industrial stormwater permit, air permits for equipment that emits, and a plan for hazardous materials kept on site.", "工厂在其活动属适用范围时需增加环保申请：工业雨水排放许可、排放设备的空气许可，以及场内危险品的业务计划。") },
  { slug: "furniture-showroom", sector: "home", seg: "retail", name: B("furniture showroom", "家具展厅"), plural: B("Furniture showrooms and stores", "家具展厅与门店"), chip: "Furniture showroom", needs: { employees: true, newEntity: true, signage: true, wood: true, upholstered: true }, kinds: ["furniture", "upholstered"],
    only: (_f, k, p) => p.country === "US" && k.length > 0,
    note: B("A furniture store sells under the labeling rules for composite wood and, in some states, upholstered furniture licensing.", "家具门店须遵守复合木材标签规定，部分州还要求软体家具执照。") },
  { slug: "furniture-importer", sector: "home", seg: "seller", name: B("furniture importer", "家具进口商"), plural: B("Furniture importers and brands", "家具进口商与品牌"), chip: "Furniture importer", needs: { imports: true, newEntity: true, employees: true, wood: true, upholstered: true }, kinds: ["furniture", "upholstered"],
    only: (_f, k, p) => p.country === "US" && k.length > 0,
    note: B("Importing furniture adds the wood declaration, the composite wood certification and the security filing for each ocean shipment to the customs registrations.", "进口家具除海关登记外，还需办理木材申报、复合木材认证以及每批海运货物的安全申报。") },
  { slug: "furniture-maker", sector: "home", seg: "warehouse", name: B("furniture maker", "家具制造商"), plural: B("Furniture makers", "家具制造商"), chip: "Furniture maker", needs: { employees: true, newEntity: true, buildout: true, hazmat: true, manufactures: true, wood: true, upholstered: true }, kinds: ["furniture", "upholstered"],
    only: withForm("manufactures"),
    note: B("A furniture factory files what any factory does where it applies, and makes upholstered pieces under the state's furniture rules.", "家具工厂在适用时须办理与一般工厂相同的申请，并按州家具规定生产软体家具。") },
];

type Topic = { slug: string; title: (c: string, l: L) => string; dek: Bi; pick: (f: OfficialForm) => boolean };
const TOPICS: Topic[] = [
  { slug: "permit-costs", title: (c, l) => (l === "zh" ? `在${c}开店，许可要花多少钱` : `How much permits cost to open in ${c}`), dek: B("The government fees for each filing, what's free and what depends on your business.", "每项申请的政府规费：哪些免费，哪些视业务而定。"), pick: () => true },
  { slug: "how-long-permits-take", title: (c, l) => (l === "zh" ? `在${c}办许可需要多长时间` : `How long permits take in ${c}`), dek: B("How long each agency takes, so you can plan the opening date.", "各机构办理所需的时间，便于规划开业日期。"), pick: f => !!f.takes },
  { slug: "foreign-company", title: (c, l) => (l === "zh" ? `外国公司在${c}开店` : `Opening in ${c} as a foreign company`), dek: B("What changes when the owner or parent company is based abroad.", "股东或母公司在境外时，需要注意的不同之处。"), pick: f => !!f.foreign || !!f.needs?.foreignEntity },
  { slug: "hiring-employees", title: (c, l) => (l === "zh" ? `在${c}雇佣第一批员工` : `Hiring your first employees in ${c}`), dek: B("The employer registrations to make before the first payday.", "首次发薪前需要完成的雇主登记。"), pick: f => !!f.needs?.employees },
  { slug: "build-out-and-occupancy", title: (c, l) => (l === "zh" ? `在${c}装修与场所使用许可` : `Build-out and occupancy permits in ${c}`), dek: B("Plan review, building and occupancy approvals for the space.", "场所的图纸审查、施工和使用审批。"), pick: f => !!f.needs?.buildout || /occupancy|plan review|plan check|building|fire|消防|占用|图纸|装修/i.test(f.title.en + f.title.zh) },
  { slug: "sign-permits", title: (c, l) => (l === "zh" ? `在${c}办理招牌许可` : `Sign permits in ${c}`), dek: B("What it takes to put up a storefront sign.", "安装门店招牌需要办理的手续。"), pick: f => !!f.needs?.signage || /sign|招牌/i.test(f.title.en + f.title.zh) },
  { slug: "importing-goods", title: (c, l) => (l === "zh" ? `从${c}进口商品需要办什么` : `Importing goods into ${c}`), dek: B("Customs registration, bonds and product filings for imports.", "进口所需的海关登记、保证金和产品申报。"), pick: f => !!f.needs?.imports },
  { slug: "renewals", title: (c, l) => (l === "zh" ? `在${c}需要定期续期的证照` : `Renewals and annual filings in ${c}`), dek: B("What renews, and how often, once the business is open.", "开业后哪些证照需要续期、多久一次。"), pick: f => !!f.renews },
];

/** partial: a city whose pages show the filings verified for it, not every local step (City.page in src/forms/world.ts). */
type Place = { slug: string; name: Bi; where: string; country: string; state?: string; partial?: boolean };
const PLACES: Place[] = [
  { slug: "new-york-city", name: B("New York City", "纽约市"), where: "Flushing, New York City, NY", country: "US", state: "NY" },
  { slug: "los-angeles", name: B("Los Angeles", "洛杉矶"), where: "Los Angeles, CA", country: "US", state: "CA" },
  { slug: "houston", name: B("Houston", "休斯顿"), where: "Houston, TX", country: "US", state: "TX" },
  ...CITIES.filter(c => c.guide || c.page).map(c => ({ slug: slug(c.en), name: B(c.en, c.zh), where: c.aliases[0] + (c.state ? `, ${c.state}` : ""), country: c.country, ...(c.state ? { state: c.state } : {}), ...(c.guide ? {} : { partial: true }) })),
];
/* US states by postal code, for "where it applies" and the state hubs */
const US_STATES: Record<string, Bi> = Object.fromEntries(Object.entries({
  AL: "Alabama/阿拉巴马州", AK: "Alaska/阿拉斯加州", AZ: "Arizona/亚利桑那州", AR: "Arkansas/阿肯色州", CA: "California/加州", CO: "Colorado/科罗拉多州",
  CT: "Connecticut/康涅狄格州", DE: "Delaware/特拉华州", DC: "District of Columbia/华盛顿特区", FL: "Florida/佛罗里达州", GA: "Georgia/佐治亚州",
  HI: "Hawaii/夏威夷州", ID: "Idaho/爱达荷州", IL: "Illinois/伊利诺伊州", IN: "Indiana/印第安纳州", IA: "Iowa/艾奥瓦州", KS: "Kansas/堪萨斯州",
  KY: "Kentucky/肯塔基州", LA: "Louisiana/路易斯安那州", ME: "Maine/缅因州", MD: "Maryland/马里兰州", MA: "Massachusetts/马萨诸塞州", MI: "Michigan/密歇根州",
  MN: "Minnesota/明尼苏达州", MS: "Mississippi/密西西比州", MO: "Missouri/密苏里州", MT: "Montana/蒙大拿州", NE: "Nebraska/内布拉斯加州", NV: "Nevada/内华达州",
  NH: "New Hampshire/新罕布什尔州", NJ: "New Jersey/新泽西州", NM: "New Mexico/新墨西哥州", NY: "New York State/纽约州", NC: "North Carolina/北卡罗来纳州",
  ND: "North Dakota/北达科他州", OH: "Ohio/俄亥俄州", OK: "Oklahoma/俄克拉何马州", OR: "Oregon/俄勒冈州", PA: "Pennsylvania/宾夕法尼亚州", RI: "Rhode Island/罗得岛州",
  SC: "South Carolina/南卡罗来纳州", SD: "South Dakota/南达科他州", TN: "Tennessee/田纳西州", TX: "Texas/德州", UT: "Utah/犹他州", VT: "Vermont/佛蒙特州",
  VA: "Virginia/弗吉尼亚州", WA: "Washington State/华盛顿州", WV: "West Virginia/西弗吉尼亚州", WI: "Wisconsin/威斯康星州", WY: "Wyoming/怀俄明州",
}).map(([k, v]) => { const [en, zh] = v.split("/"); return [k, B(en, zh)]; }));
/* Two cities one Chinese name: Auckland and Oakland are both 奥克兰, so their Chinese pages carried the same titles (a
   search engine reads two pages with one title as one page). A name another place also has says where it is: the state
   for a US city, the country for any other. English names are already different. */
{
  const seen = new Map<string, number>();
  for (const p of PLACES) seen.set(p.name.zh, (seen.get(p.name.zh) ?? 0) + 1);
  for (const p of PLACES) if ((seen.get(p.name.zh) ?? 0) > 1) {
    const at = p.country === "US" && p.state && US_STATES[p.state] ? US_STATES[p.state].zh : COUNTRIES.find(c => c.code === p.country)?.zh;
    if (at) p.name = B(p.name.en, `${p.name.zh}（${at}）`);
  }
}

/* The day each form's official page was last read and its requirement found on it (scripts/eval/proof-log.json, written
   by npm run proof:read, plus the proofs carried inline). A page's "Sources checked" date is the latest of its forms'. */
const PROOF_DAY = new Map<string, string>();
try {
  for (const r of JSON.parse(readFileSync("scripts/eval/proof-log.json", "utf8")) as { id: string; checked?: string; found?: boolean }[])
    if (r.found !== false && r.checked && /^\d{4}-\d\d-\d\d$/.test(r.checked) && r.checked > (PROOF_DAY.get(r.id) ?? "")) PROOF_DAY.set(r.id, r.checked);
} catch { /* no proof log: no "Sources checked" line */ }
for (const f of FORMS) { const d = f.proof?.checked; if (d && /^\d{4}-\d\d-\d\d$/.test(d) && d > (PROOF_DAY.get(f.id) ?? "")) PROOF_DAY.set(f.id, d); }
const checkedOf = (forms: OfficialForm[]) => forms.map(f => PROOF_DAY.get(f.id) ?? "").sort().pop() || "";
const REGION = (country: string) => (country === "US" ? "us" : country === "CN" ? "cn" : ["AE", "SA", "QA", "KW", "BH", "OM", "TR", "EG", "JO", "IL"].includes(country) ? "me"
  : ["CA", "MX", "BR", "CL", "CO", "AR", "PE"].includes(country) ? "am" : ["HK", "SG", "MY", "TH", "VN", "ID", "PH", "AU", "NZ", "JP", "KR"].includes(country) ? "ap"
  : ["KE", "NG", "ZA", "MA", "ET"].includes(country) ? "af" : "eu");
const REGIONS: { id: string; name: Bi }[] = [{ id: "us", name: B("United States", "美国") }, { id: "cn", name: B("China", "中国") }, { id: "eu", name: B("Europe", "欧洲") }, { id: "me", name: B("Middle East", "中东") },
  { id: "am", name: B("Americas", "美洲") }, { id: "ap", name: B("Asia Pacific", "亚太") }, { id: "af", name: B("Africa", "非洲") }];
const countryName = (code: string): Bi => { const c = COUNTRIES.find(x => x.code === code); return c ? B(c.en, c.zh) : B(code, code); };

/* ------------------------------------------------------------ the shell */

const priv = readFileSync("site/privacy.html", "utf8");
const BRAND_INLINE = (priv.match(/<span class="wm">[\s\S]*?<\/svg><\/span>/) ?? [""])[0];
// The wordmark (English and Chinese) was 52 KB of each 70 KB guide page, inlined twice on 15,000 pages. It now lives
// once in /guides/wordmark.svg (cached a year) and each page points at it with <use>; the paths carry no fill, so
// they still take the text colour (2026-12-12).
const WM_SVGS = [...BRAND_INLINE.matchAll(/<svg class="(wm-[a-z]+)" viewBox="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/g)];
const WORDMARK_SPRITE = `<svg xmlns="http://www.w3.org/2000/svg">${WM_SVGS.map(([, id, vb, body]) => `<symbol id="${id}" viewBox="${vb}">${body}</symbol>`).join("")}</svg>`;
/* The window on the page starts at 0 0, whatever corner the drawing's own box starts at: a <symbol> is always laid at
   0 0, so a window that started where the drawing does (42 -32) cut the logo's first bar off on 6,700 pages (the
   founder's phone, 2026-12-25; docs/LESSONS.md). `npm run test:logos` measures every logo on every kind of page. */
const boxOf = (vb: string) => { const [, , w, h] = vb.trim().split(/[\s,]+/).map(Number); return `0 0 ${w} ${h}`; };
const BRAND = WM_SVGS.length ? `<span class="wm">${WM_SVGS.map(([, id, vb]) => `<svg class="${id}" viewBox="${boxOf(vb)}" aria-hidden="true"><use href="/guides/wordmark.svg#${id}"/></svg>`).join("")}</span>` : BRAND_INLINE;
const FAVICON = (priv.match(/<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*>/g) ?? []).join("\n");
// self-hosted (npm run fonts): no request to Google Fonts, so no third party sees each visit
const FONTS = "/fonts/fonts.css";
// the Chinese faces, for the pages in Chinese (an English guide gets them from site/hant.js if it turns Chinese)
const FONTS_ZH = "/fonts/fonts-zh.css";
const UI = {
  home: B("Home", "首页"), guides: B("Guides", "指南"), cities: B("Cities", "城市"), answers: B("Answers", "问答"), forms: B("Official forms", "官方表格"),
  plan: B("Get my plan", "获取我的方案"), privacy: B("Privacy Policy", "隐私政策"), terms: B("Terms and Conditions", "服务条款"),
  other: B("中文", "English"), onPage: B("In this guide", "本页内容"), updated: B("Updated", "更新于"),
};
const base = (l: L) => (l === "zh" ? "/guides/zh" : "/guides");
const ORG = orgLd();
const PUB = { "@type": "Organization", "@id": ORG_ID, name: "Placetta", url: ORIGIN + "/", logo: { "@type": "ImageObject", url: ORIGIN + "/icon-512.png" } };
const inLang = (l: L) => (l === "zh" ? "zh-CN" : "en");
/** An article about this page, linked to the company entity, with the agencies' own pages it is built from as citations. */
const articleLd = (o: { l: L; path: string; title: string; desc: string; forms?: OfficialForm[]; about?: unknown; type?: string }) => ({
  "@context": "https://schema.org", "@type": o.type ?? "Article", "@id": ORIGIN + o.path + "#article", headline: o.title.slice(0, 110), name: o.title, description: o.desc,
  inLanguage: inLang(o.l), url: ORIGIN + o.path, mainEntityOfPage: ORIGIN + o.path, isPartOf: { "@id": SITE_ID }, datePublished: PUBLISHED, dateModified: TODAY,
  author: PUB, publisher: PUB, image: ORIGIN + "/guides/og.png",
  // who leads the research (the founder's word, 2026-12-19); name and title only
  editor: { "@type": "Person", "@id": ORIGIN + "/editorial.html#research-lead", name: "Elizabeth von der Leyen", jobTitle: "Head of Global Research", worksFor: { "@id": ORIGIN + "/#organization" } },
  ...(o.about ? { about: o.about } : {}),
  ...(o.forms?.length ? { citation: [...new Set(o.forms.map(f => f.url))].map(u => ({ "@type": "CreativeWork", url: u })) } : {}),
});
const placeLd = (p: Place, l: L) => ({ "@type": "City", name: p.name[l], ...(p.state ? { containedInPlace: { "@type": "State", name: US_STATES[p.state]?.[l] ?? p.state } } : {}), ...(p.country ? { addressCountry: p.country } : {}) });
const faqLd = (l: L, qa: [string, string][]) => ({ "@context": "https://schema.org", "@type": "FAQPage", inLanguage: inLang(l), mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
/** The visible questions and answers that faqLd describes, word for word. */
const faqHtml = (l: L, qa: [string, string][]) => `<section class="faqs"><h2>${l === "zh" ? "常见问题" : "Questions and answers"}</h2>${qa.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}</section>`;

/* Sponsors: shown on every guide. A logo in scripts/sponsors/<name>.svg or .png replaces the name when it's added. Paid links
   carry rel="sponsored", as search engines require. */
const SPONSORS: { name: string; url: string | null; logo?: string }[] = [
  { name: "DeepSeek", url: "https://www.deepseek.com" },
  { name: "ByteDance", url: "https://www.bytedance.com" },
  { name: "Alibaba", url: "https://www.alibabagroup.com" },
];
const LOGOS = SPONSORS.flatMap(sp => ["svg", "png"].flatMap(ext => { try { return [{ name: sp.name, file: `${slug(sp.name)}.${ext}`, bytes: readFileSync(`scripts/sponsors/${slug(sp.name)}.${ext}`) }]; } catch { return []; } }));
const sponsorLogo = (s: (typeof SPONSORS)[number]) => { const x = LOGOS.find(y => y.name === s.name); return x ? `/guides/sponsors/${x.file}` : undefined; };
/* A logo's width at the 20px it is drawn tall, from its own viewBox, written on its <img>: with the height alone the
   strip was one line until the logos arrived and two after, on a phone on a slow connection, and the page under it
   moved (layout shift 0.006, 2026-12-10). */
const sponsorWidth = (s: (typeof SPONSORS)[number]) => { const x = LOGOS.find(y => y.name === s.name), m = x && /\.svg$/.test(x.file) ? /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(x.bytes.toString("utf8")) : null; return m ? Math.round(20 * +m[1] / +m[2]) : undefined; };
/* The last item is for the next sponsor: a company reading the strip can ask to be on it (/sponsor, the founder,
   2026-12-18). It sits inside the strip, so it wraps with the logos and never stands alone on a line of its own. */
const BECOME: Record<string, string> = { en: "Become a sponsor", zh: "成为赞助方", de: "Sponsor werden", fr: "Devenir sponsor", el: "Γίνετε χορηγός", it: "Diventa sponsor", es: "Hazte patrocinador", ja: "スポンサーになる", ko: "스폰서 되기" };
const sponsors = (l: L | WL, label?: string) => `<aside class="sponsors" aria-label="${label ? esc(label) : l === "zh" ? "赞助方" : "Sponsors"}"><span>${label ? esc(label) : l === "zh" ? "赞助方" : "Sponsored by"}</span>${SPONSORS.map(sp => {
  const logo = sp.logo ?? sponsorLogo(sp), w = sp.logo ? undefined : sponsorWidth(sp), inner = logo ? `<img src="${logo}" alt="${esc(sp.name)}"${w ? ` width="${w}"` : ""} height="20">` : `<b>${esc(sp.name)}</b>`;
  return sp.url ? `<a href="${sp.url}" rel="sponsored noopener" target="_blank" data-track="sponsor_${slug(sp.name)}">${inner}</a>` : `<span class="sp">${inner}</span>`;
}).join("")}<a class="sp-you" href="/sponsor.html${l === "zh" ? "?lang=zh" : ""}" data-track="sponsor_become"${l === "en" || l === "zh" ? "" : ` hreflang="en"`}>${esc(BECOME[l] ?? BECOME.en)}<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M6 3.5l4.5 4.5L6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a></aside>`;

/** Titles stay under search engines' cutoff (the page keeps the full name in its h1): cut at a word, with an ellipsis. */
const clipTitle = (t: string, max = 118) => { if (t.length <= max) return t; const cut = t.slice(0, max - 1); const at = cut.lastIndexOf(" "); return (at > 60 ? cut.slice(0, at) : cut).replace(/[\s,:;(]+$/, "") + "…"; };
/** sale: the filing this page is about, offered at its price. renewals: the page about renewals, for any licence. */
type Sale = { offer: Offer; forms: OfficialForm[] };
type Ctx = { place?: Place; biz?: Biz; sale?: Sale; renewals?: boolean };
function page(o: { l: L; path: string; alt: string; title: string; seoTitle?: string; desc: string; crumbs: ([string, string] | [string, string, string])[]; body: string; ld: unknown[]; kind: string; ctx?: Ctx; noindex?: boolean; alts?: [string, string][] }) {
  const url = ORIGIN + o.path, altUrl = ORIGIN + o.alt, l = o.l;
  if (o.noindex) NOINDEX.add(o.path);
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: o.crumbs.filter((c, i) => !c[2] || i === o.crumbs.length - 1).map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: ORIGIN + path })) };
  const cityName = o.ctx?.place?.name[l];
  return `<!doctype html>
<html lang="${l === "zh" ? "zh-CN" : "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${o.seoTitle ? esc(o.seoTitle) + (o.seoTitle.length <= 49 ? " | Placetta" : "") : `${esc(clipTitle(o.title))} | Placetta`}</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="robots" content="${o.noindex ? "noindex, follow" : "index, follow, max-snippet:-1, max-image-preview:large"}">
${l === "zh" ? BAIDU_META + "\n" : ""}<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="${l === "zh" ? "zh-CN" : "en"}" href="${url}">
<link rel="alternate" hreflang="${l === "zh" ? "en" : "zh-CN"}" href="${altUrl}">
<link rel="alternate" hreflang="x-default" href="${l === "en" ? url : altUrl}">
${o.noindex ? "" : hantAlternates(ORIGIN + hantPath(l === "zh" ? o.path : o.alt))}${(o.alts ?? []).map(([h, p]) => `\n<link rel="alternate" hreflang="${h}" href="${ORIGIN}${p}">`).join("")}
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}/guides/og.png">
<meta property="og:site_name" content="Placetta">
<meta property="og:locale" content="${l === "zh" ? "zh_CN" : "en_US"}">
<meta property="og:locale:alternate" content="${l === "zh" ? "en_US" : "zh_CN"}">
<meta property="article:modified_time" content="${TODAY}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(o.title)}">
<meta name="twitter:description" content="${esc(o.desc)}">
<meta name="twitter:image" content="${ORIGIN}/guides/og.png">
${FAVICON}
<link rel="stylesheet" href="${FONTS}">${l === "zh" ? `\n<link rel="stylesheet" href="${FONTS_ZH}">` : ""}
<link rel="stylesheet" href="/guides/guides.css">
${[crumbs, ...o.ld].map(ldTag).join("\n")}
<script src="/guides/guides.js" defer></script>
<script src="/hant.js" defer></script>
</head>
<body class="pg-${o.kind}">
<a class="skip" role="link" tabindex="0" data-to="main">${l === "zh" ? "跳到正文" : "Skip to content"}</a>
<header class="top"><div class="wrap">
  <a class="brand" href="/" aria-label="Placetta">${BRAND}</a>
  <nav class="topnav" aria-label="${l === "zh" ? "指南" : "Guides"}">
    <a href="${base(l)}/" data-to="cities">${UI.cities[l]}</a>
    <a href="${base(l)}/" data-to="answers">${UI.answers[l]}</a>
    <a href="${base(l)}/" data-to="forms">${UI.forms[l]}</a>
  </nav>
  <a class="lang" href="${o.alt}" hreflang="${l === "zh" ? "en" : "zh-CN"}">${UI.other[l]}</a>${l === "zh" ? `<a class="lang" href="?script=hans" lang="zh-Hans" data-no-hant>简体</a><a class="lang" href="?script=hant" lang="zh-Hant" data-no-hant>繁體</a>` : `<a class="lang" href="${o.noindex ? o.alt + "?script=hant" : hantPath(o.alt)}" hreflang="zh-Hant" lang="zh-Hant">繁體中文</a>`}
  ${o.ctx?.sale || o.ctx?.renewals ? `<a class="btn" role="link" tabindex="0" data-to="get-plan" data-track="nav_cta">${UI.plan[l]}</a>` : `${planLink(l, "btn", "nav_cta", o.ctx?.place, o.ctx?.biz)}${UI.plan[l]}</a>`}
</div></header>
<main id="main">
<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>${o.crumbs.map(([n, p, to], i) => (i < o.crumbs.length - 1 ? `<li><a href="${p}"${to ? ` data-to="${to}"` : ""}>${esc(n)}</a></li>` : `<li aria-current="page">${esc(n)}</li>`)).join("")}</ol></nav>
${o.body}
<section class="wrap helpful" data-helpful hidden><p>${l === "zh" ? "这一页对您有帮助吗？" : "Was this page helpful?"}</p><button type="button" class="hbtn">${l === "zh" ? "有帮助" : "Yes, it helped"}</button><span class="hcount" aria-live="polite"></span></section>
${convert(l, o.ctx ?? {}, o.kind)}
</main>
${o.ctx?.sale ? saleLink(o.ctx.sale, l, "dock", "dock_sale") : o.ctx?.renewals ? `<a class="dock" role="link" tabindex="0" data-to="get-plan" data-track="dock_cta">${RENEW_CTA[l]}</a>` : `${planLink(l, "dock", "dock_cta", o.ctx?.place, o.ctx?.biz)}${esc(cityName ? (l === "zh" ? `获取${cityName}的开店方案` : `Get my plan for ${cityName}`) : UI.plan[l])}</a>`}
<footer class="foot"><div class="wrap">
  ${sponsors(l)}
  <a class="brand" href="/" aria-label="Placetta">${BRAND}</a>
  <p>${l === "zh" ? "快哉为进入新市场的企业办理执照、许可和登记，并保持有效。" : "Placetta gets the licenses, permits and registrations a business needs to open in a new market, and keeps them current."}</p>
  <nav><a href="/">${UI.home[l]}</a><a href="${base(l)}/">${UI.guides[l]}</a>${moneyLinks(l)}<a href="/about">${l === "zh" ? "关于快哉" : "About Placetta"}</a><a href="/help/">${l === "zh" ? "帮助中心" : "Help Center"}</a><a href="/privacy">${UI.privacy[l]}</a><a href="/terms">${UI.terms[l]}</a></nav>
  <small>Placetta © 2016–2026</small>
</div></footer>
</body>
</html>
`;
}

/** Every guide's footer links to the prices and the two pages that sell (the founder, 2026-12-21: /pricing had no
    internal links, and Google kept it out of the index). Clean URLs, as the pages' own canonicals give them. */
const moneyLinks = (l: L) => l === "zh"
  ? `<a href="/zh/pricing">价格：美国执照与商标固定价</a><a href="/zh/open-store-usa">美国开店</a><a href="/zh/us-trademark">美国商标注册</a><a href="${renewalsPath(l)}">执照续期截止日期</a>`
  : `<a href="/pricing">Pricing for US licenses and trademarks</a><a href="/open-a-store-in-the-usa">Open a store in the USA</a><a href="/us-trademark-for-chinese-companies">US trademark for Chinese companies</a><a href="${renewalsPath(l)}">License renewal deadlines</a>`;

/* ------------------------------------------------------------ the filing a page is about, offered at its price
   A reader who searched for one filing is offered that filing: its published price, when it's charged, and a request
   that names it (2026-12-23; until then these pages asked for a store address and never said Placetta does it). The
   request goes to the team at once (scripts/guides.js, supabase/functions/intent) and the page says what happens next:
   no account, no card. A visa's page sends its reader to the page where that visa is sold. */
const renewalsPath = (l: L) => `${base(l)}/renewal-deadlines.html`;
const RENEW_CTA = B(`Renew it for $${RENEWAL_USD}`, `${RENEWAL_USD} 美元，代办续期`);
const usdOf = (n: number, l: L) => (l === "zh" ? `${n} 美元` : `$${n}`);
const renewable = (f: OfficialForm) => !!f.renews && !/does not expire|doesn't expire|never expires|no renewal|not renewed|one[- ]time/i.test(f.renews.en);
/** The renewal is what most readers of this page came for: one filing that renews, due within two months. */
const renewFirst = (s: Sale) => { const f = s.forms[0], d = s.forms.length === 1 && s.offer.kind === "file" && renewable(f) ? dueOf(f, TODAY) : null; return d && daysTo(d.iso, TODAY) <= 60 ? d : null; };
function saleWords(s: Sale, l: L) {
  const zh = l === "zh", o = s.offer;
  if (renewFirst(s)) return { btn: RENEW_CTA[l], href: "" };
  if (o.kind === "visa") return { btn: zh ? `${o.usd} 美元起，办理${o.place.zh}签证` : `Get it prepared from $${o.usd}`, href: o.path + (zh ? "?lang=zh" : "") };
  const many = s.forms.length > 1, mixed = s.forms.some(f => { const x = offerOf(f); return x?.kind === "file" && x.usd !== o.usd; });
  const low = Math.min(...s.forms.map(f => { const x = offerOf(f); return x?.kind === "file" ? x.usd : Infinity; }));
  return { btn: many ? (zh ? `每项 ${mixed ? `${low} 美元起` : usdOf(o.usd, l)}，快哉代办` : `Get them done ${mixed ? `from $${low}` : `for $${o.usd} each`}`) : zh ? `${o.usd} 美元，快哉代办` : `Get it done for $${o.usd}`, href: "" };
}
const saleLink = (s: Sale, l: L, cls: string, track: string) => {
  const w = saleWords(s, l);
  return w.href ? `<a class="${cls}" href="${w.href}" data-track="${track}">${esc(w.btn)}</a>` : `<a class="${cls}" role="link" tabindex="0" data-to="get-plan" data-track="${track}">${esc(w.btn)}</a>`;
};
/** Under a form page's headline: the offer, the three promises that are true today, and the next renewal date when it's close. */
function salePromise(s: Sale, l: L, second = "") {
  const zh = l === "zh", f = s.forms[0], due = s.forms.length === 1 ? dueOf(f, TODAY) : null, first = renewFirst(s);
  const pts = first ? (zh ? ["经您批准后才收费", "未经您批准，绝不提交", "开始无需绑卡"] : ["Charged when you approve it", "Nothing filed without your approval", "No card needed to start"])
    : s.offer.kind === "visa"
    ? (zh ? ["无需注册账户", "政府收费直接付给政府", "办不成，服务费全额退还"] : ["No account needed", "Government fee paid to the government", "Your fee back in full if Odelia can't prepare it"])
    : (zh ? ["获批后收费", "未经您批准，绝不提交或付款", "开始无需绑卡"] : ["Charged when it's approved", "Nothing filed or paid without your approval", "No card needed to start"]);
  // the day is hidden by the page's script once it has passed (data-due), so a page built before it never misstates it
  const soon = due && s.offer.kind === "file" && daysTo(due.iso, TODAY) <= 130
    ? `<p class="due" data-due="${due.iso}">${zh ? `续期截止日期：<b>${fmtDay(due.iso, l)}</b>。${first ? `新办为 ${s.offer.usd} 美元，获批后收费。` : `快哉代办续期，${RENEWAL_USD} 美元。`}` : `Renewal due <b>${fmtDay(due.iso, l)}</b>. ${first ? `A new one is $${s.offer.usd}, charged when it's approved.` : `Placetta files the renewal for $${RENEWAL_USD}.`}`} <a href="${renewalsPath(l)}">${zh ? "查看全部续期日期" : "All renewal deadlines"}</a></p>` : "";
  return `<section class="promise wrap">${saleLink(s, l, "btn big", "hero_sale")}${second}
<ul class="pr-points">${pts.map(x => `<li>${x}</li>`).join("")}</ul>${soon}</section>`;
}
/** How it goes in, by the way the agency takes it. */
const HOW_IN: Record<string, Bi> = {
  online: B("You approve it, and it goes in on the agency's site.", "经您批准后，在机构网站提交。"), portal: B("You approve it, and it goes in on the agency's site.", "经您批准后，在机构网站提交。"),
  pdf_mail: B("You approve it, and it goes to the agency by mail.", "经您批准后，邮寄给机构。"), pdf_fax: B("You approve it, and it goes to the agency by fax.", "经您批准后，传真给机构。"),
  in_person: B("The agency takes it in person, so it comes to you ready to hand in, with a list of what to bring.", "该机构只收现场递交的申请，我们为您备齐材料，并列出需要携带的物品。"),
};
const saleLine = (s: Sale, l: L) => {
  const f = s.forms[0], one = s.forms.length === 1, names = s.forms.map(x => t(x.title, l));
  return l === "zh"
    ? `${one ? names[0] : names.join("、")}：快哉的 AI 助手 Odelia 用您的资料填好官方表格。${one ? t(HOW_IN[f.method] ?? HOW_IN.online, l) : "每一项都由您批准后才提交。"}她会一直跟进，直到机构作出决定。`
    : `${one ? names[0] : listEn(names)}: Odelia, Placetta's AI agent, fills the official ${one ? "form" : "forms"} from your details. ${one ? t(HOW_IN[f.method] ?? HOW_IN.online, l) : "Each one goes in after you approve it."} She follows ${one ? "it" : "each one"} until the agency decides.`;
};
/** Under every offer: who is selling, and that nobody has to buy it. FDA asks this of services that register for others
 *  (fda.gov, "Private Businesses Claiming or Suggesting an Affiliation with FDA"), and it is true of every filing here. */
const PRIVATE = B("Placetta is a private company, not a government agency. You can also file this yourself with the agency.", "快哉是私营公司，不是政府机构。您也可以自行向机构提交。");
function saleBox(l: L, c: Ctx) {
  const zh = l === "zh", s = c.sale, f = s?.forms[0];
  if (s?.offer.kind === "visa") return `<section class="convert" id="get-plan"><div class="wrap"><div class="cv-copy">
<h2>${esc(zh ? `让 Odelia 准备您的${s.offer.place.zh}签证` : `Have Odelia prepare your ${s.offer.place.en} visa`)}</h2>
<p>${zh ? "选好行程并付款，Odelia 立即开始准备。政府收费直接付给政府；如果她办不成，服务费全额退还。" : "Choose your trip and pay, and Odelia starts at once. The government's fee is paid to the government, and if she can't prepare it your fee comes back in full."}</p></div>
<div class="cv-form cv-go">${saleLink(s, l, "btn big", "box_visa")}<p class="cv-fine">${PRIVATE[l]}</p></div></div></section>`;
  const usd = s?.offer.kind === "file" ? s.offer.usd : RENEWAL_USD, many = (s?.forms.length ?? 0) > 1, both = !!f && !many && renewable(f);
  // a filing whose renewal is due soon opens on the renewal: that is what most of its readers came for this month
  const renewing = !!s && !!renewFirst(s);
  const name = !f ? (zh ? "执照续期" : "License renewal") : many ? s!.forms.map(x => t(x.title, l)).join(zh ? "、" : ", ") : t(f.title, l);
  const pick = both ? `<fieldset class="cv-pick"><legend>${zh ? "您需要" : "You need"}</legend><label><input type="radio" name="need" value="new"${renewing ? "" : " checked"}><span>${zh ? `新办，${usd} 美元` : `A new one, $${usd}`}</span></label><label><input type="radio" name="need" value="renewal"${renewing ? " checked" : ""}><span>${zh ? `续期，${RENEWAL_USD} 美元` : `A renewal, $${RENEWAL_USD}`}</span></label></fieldset>\n` : "";
  const head = !f ? (zh ? "让快哉为您办理续期" : "Have Placetta file your renewal") : many ? (zh ? "让快哉为您办理" : "Have Placetta file them for you") : zh ? "让快哉为您办理" : "Have Placetta file it for you";
  const line = s ? saleLine(s, l) : zh ? "告诉我们是哪一项执照、在哪里。Odelia 用您的资料填好续期申请，经您批准后按时提交。" : "Tell us which license and where. Odelia fills the renewal from your details and files it on time, once you approve it.";
  const pts = !f ? (zh ? [`每次续期 ${RENEWAL_USD} 美元，经您批准后才收费`, "提交前每一行都由您过目", "门店方案内的续期全部包含"] : [`$${RENEWAL_USD} a renewal, charged when you approve it`, "You see every line before it goes in", "Included for stores on the store plan"])
    : renewing ? (zh ? [`续期 ${RENEWAL_USD} 美元，经您批准后才收费`, `新办 ${usd} 美元，获批后收费`, "提交前每一行都由您过目"] : [`$${RENEWAL_USD} for the renewal, charged when you approve it`, `$${usd} for a new one, charged when it's approved`, "You see every line before it goes in"])
    : zh ? [`${many ? "每项 " : ""}${usd} 美元，获批后收费`, "提交前每一行都由您过目", "如因我们的失误被退回，您无需付费"] : [`$${usd}${many ? " each" : ""}, charged when it's approved`, "You see every line before it goes in", "Turned down because of our mistake? You pay nothing"];
  return `<section class="convert" id="get-plan"><div class="wrap">
<div class="cv-copy">
<h2>${esc(head)}</h2>
<p>${esc(line)}</p>
<ul class="cv-points">${pts.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
</div>
<form class="cv-form" data-lead data-file="${esc(s ? s.forms.map(x => x.id).join(",").slice(0, 200) : "renewal")}" data-name="${esc(name.slice(0, 160))}" data-done-h="${zh ? "已收到您的申请" : "We have your request"}" data-done-p="${esc(zh ? `${name.slice(0, 160)}：我们会写信到 {email}，告诉您还需要哪些资料。今天不收取任何费用。` : `${name.slice(0, 160)}: we'll write to {email} with what we need from you. Nothing is charged today.`)}" data-done-a="${zh ? "免费查看您需要的全部执照" : "See every license you need, free"}" method="post" novalidate>
<input type="hidden" name="sell" value=""><input type="hidden" name="business" value=""><input type="hidden" name="city" value="">
${pick}<label><span>${zh ? "品牌或公司名称" : "Brand or company name"}</span><input name="company" autocomplete="organization" required maxlength="120"></label>
<label><span>${!f ? (zh ? "哪一项执照，在哪里" : "Which license, and where") : zh ? "城市或地址（选填）" : "City or address (optional)"}</span><input name="address"${f ? ' autocomplete="street-address"' : ""} maxlength="200"></label>
<label><span>${zh ? "邮箱" : "Email"}</span><input name="email" type="email" autocomplete="email" required maxlength="254"></label>
<button class="btn big" type="submit">${zh ? "开始办理" : f ? "Start my filing" : "Start my renewal"}</button>
<p class="cv-fine">${zh ? "现在不收取任何费用，无需绑卡。我们只用邮箱联系您。" : "Nothing is charged now, no card needed. We only use your email to reach you."}</p>
<p class="cv-fine">${PRIVATE[l]}</p>
<p class="cv-err" role="alert" hidden></p>
</form>
</div></section>`;
}

/* The place as the app reads it ("San Jose, CA", "Toronto, Canada"): what the landing page and these pages hand over with
   a visitor (localStorage, placetta-handoff). They handed the city's name alone until 2026-12-24, and the app reads a US
   city only with its state, so everyone who asked for a plan in 53 US cities was shown a password form in its place. */
const appPlace = (p: Place) => {
  const said = [p.slug === "new-york-city" ? "New York, NY" : p.country === "US" && p.state ? `${p.name.en}, ${p.state}` : "", `${p.name.en}, ${countryName(p.country).en}`, p.name.en].find(x => x && parsePlace(x));
  if (!said) throw new Error(`the app can't read this place: ${p.name.en} (scripts/build-guides.mts, appPlace)`);
  return said;
};
/* The business in the words the app plans it from. Its own name reads right for most; these three are planned as the
   importers their guides describe, not as a shop with a build-out. */
const APP_SAYS: Record<string, Bi> = { "consumer-products-brand": B("consumer products importer", "消费品进口商"), "cosmetics-brand": B("cosmetics importer", "化妆品进口商"), "warehouse-3pl": B("importing warehouse", "进口仓库"), "furniture-maker": B("furniture factory", "家具工厂") };
const appSays = (b: Biz) => APP_SAYS[b.slug] ?? b.name;
/** On a button that opens the plan in one press (scripts/guides.js): where and what the page is about, as the app reads them. */
const planAttr = (l: L, place?: Place, biz?: Biz) => ` data-plan="${esc(place ? appPlace(place) : "")}" data-sell="${esc(biz ? t(appSays(biz), l) : "")}"`;

/** Where that button goes: the free plan's own page (/plan, scripts/seo/plan-page.mjs), on this business and this city. A
 *  business with no list in that city opens it on the city, which offers the ones it has. Not followed: the page is one
 *  page whatever its address asks for, and 5,000 guides would hand a crawler 2,598 copies of it. */
const planHref = (l: L, place?: Place, biz?: Biz) => { const has = !!place && placesUsed.includes(place), kind = !!biz && (!has || guides.some(g => g.place === place && g.biz === biz)) && guides.some(g => g.biz === biz);
  return `${l === "zh" ? "/zh" : ""}/plan?${[kind ? `kind=${biz!.slug}` : "", has ? `city=${place!.slug}` : "", "from=guide"].filter(Boolean).join("&amp;")}`; };
const planLink = (l: L, cls: string, track: string, place?: Place, biz?: Biz) => `<a class="${cls}" href="${planHref(l, place, biz)}" rel="nofollow"${planAttr(l, place, biz)} data-track="${track}">`;

/** Straight to the agencies' own forms, filled in there from one set of answers (src/site/desk.ts), when its list holds any. */
const formsLink = (l: L, place: Place, biz: Biz | undefined, forms: OfficialForm[]) => { const n = biz && place.country === "US" ? new Set(forms.map(f => f.id).filter(onPage).map(twinOf)).size : 0;
  return n ? `<a class="btn big ghost" href="${planHref(l, place, biz).replace("from=guide", "forms=1&amp;from=guide")}" rel="nofollow" data-track="hero_forms">${l === "zh" ? `免费填好其中 ${n} 份表格` : n === 1 ? "Fill in its form, free" : `Fill in its ${n} forms, free`}</a>` : ""; };

/** A form on its own page that a plan of ours fills in: there, by itself, free (/plan?form=, src/site/plan.ts). A filing made on an agency's own
 *  site gets its answers laid out to copy. "" when neither: none of our American plans has it. */
const fillsIn = (f: OfficialForm): "form" | "sheet" | "" => ((usedBy.get(f.id) ?? []).some(g => g.place.country === "US") ? onPage(f.id) ? "form" : onSheet(f.id) ? "sheet" : "" : "");
/** The form's own number, as people type it: "Form SS-4 (Rev. December 2025)" is Form SS-4, "Articles of Organization (Form LLC-5.5)" is Form LLC-5.5. */
const codeOf = (s: string) => /^(?:CBP )?Form (?=[\w.-]*\d|NJ-REG)[A-Z0-9][\w.-]*/.exec(s)?.[0] ?? /\((Form [A-Z]+-?[\d.]+|[A-Z]{2,4}(?:-[A-Z]{2})?-\d[\w/-]*)\)/.exec(s)?.[1] ?? /^[A-Z]{2,4}(?: [A-Z]{2})?[ -]\d[\w-]*/.exec(s)?.[0] ?? "";
const fillHref = (f: OfficialForm, l: L) => `${l === "zh" ? "/zh" : ""}/plan?form=${twinOf(f.id)}&amp;from=guide`;
/** named: on a page that isn't the form's own, the button says which. */
const fillLink = (f: OfficialForm, l: L, cls: string, named = false) => { const w = fillsIn(f), code = named ? codeOf(f.form) : ""; return w ? `<a class="${cls}" href="${fillHref(f, l)}" rel="nofollow" data-track="hero_fill">${w === "form" ? (code ? (l === "zh" ? `免费填写 ${code}` : `Fill in ${code} free`) : named ? (l === "zh" ? "免费填好表格" : "Fill in the form, free") : l === "zh" ? "自己填写，免费" : "Fill it in yourself, free") : l === "zh" ? "排好我的答案，免费" : "Get my answers ready, free"}</a>` : ""; };

/** The one conversion on every page: the plan for your exact address, prefilled from the page; on a page about a filing
 *  Placetta sells, that filing (saleBox). */
function convert(l: L, c: Ctx, kind = "") {
  if (c.sale || c.renewals) return saleBox(l, c);
  const city = c.place?.name[l] ?? "", biz = c.biz;
  const head = city ? (l === "zh" ? `获取您在${city}的门店专属方案` : `Get the plan for your ${biz ? biz.name.en : "business"} in ${city}`) : (l === "zh" ? "获取您的门店专属方案" : "Get the plan for your exact address");
  return `<section class="convert" id="get-plan"><div class="wrap">
<div class="cv-copy">
<h2>${esc(head)}</h2>
<p>${l === "zh" ? (city && kind !== "answer" ? "这份指南适用于整座城市。" : "") + "您的具体地址决定了所属的县、卫生辖区和分区规定。快哉按地址梳理每一项申请，用您的资料填好官方表格，添加截止日期，并交给您批准。" : (city && kind !== "answer" ? "This guide covers the city. " : "") + "Your exact address decides the county, the health district and the zoning. Placetta maps every filing for it, fills the official forms from your details, adds the deadlines and puts them up for your approval."}</p>
<ul class="cv-points"><li>${l === "zh" ? "按地址列出的完整申请清单" : "The full list for your address, in filing order"}</li><li>${l === "zh" ? "逐行填好的官方表格" : "The official forms, filled line by line"}</li><li>${l === "zh" ? "续期和检查提醒" : "Renewal and inspection reminders"}</li></ul>
</div>
<form class="cv-form" data-lead data-near="${esc(c.place ? appPlace(c.place) : "")}" data-say="${esc(biz ? t(appSays(biz), l) : "")}" method="post" novalidate>
<input type="hidden" name="sell" value="${esc(biz?.chip ?? "")}"><input type="hidden" name="business" value="${esc(biz?.slug ?? "")}"><input type="hidden" name="city" value="${esc(c.place?.name.en ?? "")}">
<label><span>${l === "zh" ? "门店地址或城市" : "Store address or city"}</span><input name="address" autocomplete="street-address" maxlength="200" value="${esc(l === "zh" ? city : c.place ? appPlace(c.place) : "")}"></label>
<label><span>${l === "zh" ? "邮箱（选填，方便我们联系您）" : "Email, if you'd like our help (optional)"}</span><input name="email" type="email" autocomplete="email" maxlength="254"></label>
<button class="btn big" type="submit">${UI.plan[l]}</button>
<p class="cv-fine">${l === "zh" ? "免费查看，无需注册，无需绑卡。" : "Free to see. No account, no card."}</p>
<p class="cv-err" role="alert" hidden></p>
<div class="cv-faq">${(l === "zh" ? [
  ["如果机构驳回申请怎么办？", "如果是我们的失误，这项执照您无需付费，机构费用由我们退还。"],
  ["Odelia 会不会未经我同意就提交？", "绝不会。每一份填好的表格都先给您过目，您批准后才会提交或付款。"],
  ["如果开业推迟或取消呢？", "每项执照 149 美元，只在机构批准后才收取。"]] : [
  ["What if the agency turns it down?", "If it's our mistake, you pay nothing for that license, and we repay the agency fee."],
  ["Will Odelia file anything without me?", "Never. You see every filled form and approve it before anything is filed or paid."],
  ["What if my opening is delayed or cancelled?", "You pay the $149 for a license only when the agency approves it."]]).map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div>
</form>
</div></section>`;
}

const money = (n: number, cur = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency: cur, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
/** What a fee column says: the amount, the range the form's own note gives, or in two words what sets it (src/forms/fees.ts). */
const fee = (f: OfficialForm, l: L) => {
  if (f.fee !== null) return f.fee === 0 ? (l === "zh" ? "免费" : "Free") : money(f.fee, f.currency ?? "USD");
  const s = feeSays(f), m = (n: number) => money(n, f.currency ?? "USD"); if ("word" in s) return t(s.word, l);
  const [lo, hi] = s.span; return hi === lo ? m(lo) : hi === undefined ? (l === "zh" ? `${m(lo)} 起` : `From ${m(lo)}`) : l === "zh" ? `${m(lo)} 至 ${m(hi)}` : `${m(lo)} to ${m(hi)}`;
};
/** An agency that names no fee, or a rule with nothing to file: neither free in so many words nor a fee that varies. */
const noFee = (f: OfficialForm) => { const s = feeSays(f); return "word" in s && (s.word === NO_FILING || s.word === NONE_LISTED); };
/** Nobody here has read it yet: the column sends them to the page that has it. */
const isUnread = (f: OfficialForm) => { const s = feeSays(f); return "word" in s && s.word === ITS_PAGE; };
/** The same inside a sentence: the amount or the range, else that it varies. */
const feeSaid = (f: OfficialForm, l: L) => (f.fee === null && "word" in feeSays(f) ? t(VARIES, l) : fee(f, l));
/** The filings read on 2026-12-29 in ten more countries have no page of their own: three files each took the build to 20,472
 *  of the 20,000 the host takes (docs/LESSONS.md). The library, the plans and Odelia hold them, and a page that names one
 *  leads to the agency's own page about it. They get theirs when two files are put in one somewhere else. */
const PAGELESS = new Set(WORLD_READS.map(f => f.id)), AWAY = new Set(WORLD_READS.map(f => f.info.replace(/&/g, "&amp;")));
const formPath = (f: OfficialForm, l: L) => (PAGELESS.has(f.id) ? f.info.replace(/&/g, "&amp;") : `${base(l)}/forms/${f.id}.html`);
const answerPath = (s: string, l: L) => `${base(l)}/answers/${s}.html`;
const cityPath = (p: Place, l: L) => `${base(l)}/${p.slug}/`;
/* Until 2026-12-09 every code above that the short lists didn't name went onto the page as itself: "Where it applies:
   ORC", "LOU", "SNHD", "MOCO", "JAL", "EU", "BD", "CA-ON", "CH-BE" on 102 form pages in each language, and Orange County's two counties
   (California's ORC, Florida's ORFL) would have read the same. A code is a key, never a name a reader sees: a county
   from the place library (with its state when another county has its name), a Mexican state, the EU, then any country. */
const WHERE_MORE: Record<string, Bi> = {
  LOU: B("Louisiana", "路易斯安那州"), LACU: B("Unincorporated Los Angeles County", "洛杉矶县非建制区"), LVC: B("City of Las Vegas", "拉斯维加斯市"),
  CLK: B("Clark County", "克拉克县"), EU: B("European Union", "欧盟"),
  NLE: B("Nuevo León, Mexico", "墨西哥新莱昂州"), JAL: B("Jalisco, Mexico", "墨西哥哈利斯科州"), ROO: B("Quintana Roo, Mexico", "墨西哥金塔纳罗奥州"),
  "CA-BC": B("British Columbia, Canada", "加拿大不列颠哥伦比亚省"), "CA-ON": B("Ontario, Canada", "加拿大安大略省"), "CA-QC": B("Quebec, Canada", "加拿大魁北克省"),
  "CH-BE": B("Canton of Bern, Switzerland", "瑞士伯尔尼州"), "CH-ZH": B("Canton of Zurich, Switzerland", "瑞士苏黎世州"),
  "BR-SP": B("São Paulo state, Brazil", "巴西圣保罗州"), "BR-RJ": B("Rio de Janeiro state, Brazil", "巴西里约热内卢州"),
  "IN-MH": B("Maharashtra, India", "印度马哈拉施特拉邦"), "IN-KA": B("Karnataka, India", "印度卡纳塔克邦"),
  MEX: B("State of Mexico", "墨西哥州"), QUE: B("Querétaro, Mexico", "墨西哥克雷塔罗州"), BCN: B("Baja California, Mexico", "墨西哥下加利福尼亚州"),
};
const countyName = (code: string, l: L) => {
  const c = COUNTIES[code]; if (!c) return undefined;
  const shared = Object.values(COUNTIES).some(x => x !== c && x.en === c.en), st = US_STATES[c.state];
  return shared && st ? (l === "zh" ? `${st.zh}${c.zh}` : `${c.en}, ${st.en}`) : c[l];
};
const nationName = (code: string, l: L) => { const c = anyCountry(code); return c ? (l === "zh" ? `${c.zh}全国` : `${c.en}, national`) : undefined; };
const where = (f: OfficialForm, l: L) => {
  if (f.where === "US") return l === "zh" ? "美国联邦" : "US federal";
  // Seven US states share their code with a country (CA Canada, CO Colombia, IL Israel, MA Morocco, DE Germany, AR
  // Argentina, ID Indonesia). Until Dec 7 the country won, so every California filing on 632 English pages (and their
  // Chinese twins) read "Canada, national", Colorado's "Colombia, national", Illinois's "Israel, national". A filing in
  // US dollars whose code is a US state is the state's; the country's own filings are in its own currency.
  const usState = !!US_STATES[f.where] && (f.currency ?? "USD") === "USD";
  const city = CITIES.find(c => c.code === f.where), country = usState ? undefined : COUNTRIES.find(c => c.code === f.where);
  if (city) return l === "zh" ? city.zh : city.en;
  if (country) return l === "zh" ? `${country.zh}全国` : `${country.en}, national`;
  // India, Moldova and Seychelles aren't on the short list of countries, so until 2026-12-24 their visa forms fell
  // through to the state with the same code: "Where it applies: Indiana", "Maryland", "South Carolina"
  if (US_STATES[f.where] && !usState) return nationName(f.where, l) ?? f.where;
  const us: Record<string, Bi> = { NY: B("New York State", "纽约州"), NYC: B("New York City", "纽约市"), CA: B("California", "加州"), LA: B("City of Los Angeles", "洛杉矶市"), LAC: B("Los Angeles County", "洛杉矶县"), TX: B("Texas", "德州"), HOU: B("Houston", "休斯顿") };
  return us[f.where]?.[l] ?? US_STATES[f.where]?.[l] ?? WHERE_MORE[f.where]?.[l] ?? countyName(f.where, l) ?? nationName(f.where, l) ?? f.where;
};
const sourceNote = (f: OfficialForm, l: L) => f.checked === "known"
  ? (l === "zh" ? "出自快哉的官方网站资料库。提交前请以机构官网为准，快哉会在每次提交前重新核对。" : "From Placetta's library of official sites. Check the agency's page before you file; Placetta re-checks it before every filing.")
  : (l === "zh" ? "依据机构官网核对。" : "Checked against the agency's own page.");
const facts = (f: OfficialForm, l: L) => `<dl class="facts"><div><dt>${l === "zh" ? "费用" : "Fee"}</dt><dd>${fee(f, l)}</dd></div><div><dt>${l === "zh" ? "办理" : "Filed"}</dt><dd>${esc(t(METHOD[f.method], l))}</dd></div>${f.takes ? `<div><dt>${l === "zh" ? "时长" : "Takes"}</dt><dd>${esc(t(f.takes, l))}</dd></div>` : ""}${f.renews ? `<div><dt>${l === "zh" ? "续期" : "Renews"}</dt><dd>${esc(t(f.renews, l))}</dd></div>` : ""}</dl>`;
const hero = (title: string, dek: string, bits: string[]) => `<header class="hero wrap"><h1>${esc(title)}</h1><p class="dek">${esc(dek)}</p><p class="meta">${bits.map(b => `<span>${b}</span>`).join("")}</p></header>`;
/* Under the headline of every city guide (the founder's conversion brief, Dec 18, 2026): the free plan, the three
   promises that are true today, and the three ways to get it done, priced. Every number is the home page's, with the
   same sources (site/landing.js, c96.src): Clio's 2025 lawyer rate, PermitPlace's expediter range for a restaurant
   opening, and, for Los Angeles and New York City only, the World Bank's building-permit days. No rent, no "verified
   today", no timer: none of those has a source yet. */
const PERMIT_DAYS: Record<string, number> = { "los-angeles": 68, "new-york-city": 89 };
const promise = (l: L, city: string, place: Place, biz?: Biz, forms: OfficialForm[] = []) => `<section class="promise wrap"><div class="pr-go">${planLink(l, "btn big", "hero_plan", place, biz)}${l === "zh" ? `免费获取${city}的申请清单` : `Get my ${city} permit plan, free`}</a>${formsLink(l, place, biz, forms)}</div>
<ul class="pr-points"><li>${l === "zh" ? "无需绑卡" : "No card needed"}</li><li>${l === "zh" ? "每项执照获批后才收 149 美元" : "$149 a license, charged only when it's approved"}</li><li>${l === "zh" ? "未经您批准，绝不提交或付款" : "Nothing filed or paid without your approval"}</li></ul></section>`;
const costBar = (l: L, slugOf: string, city: string) => {
  const days = PERMIT_DAYS[slugOf];
  // Anthropic's way of setting a comparison: the heading on the left, the three ways as a quiet list on the right, each
  // with its own drawn icon (site/img/ways), no boxes and no rules (the founder, Dec 18, 2026: "dont use 3 bentos")
  const way = (icon: string, name: string, price: string, note: string, us = false) =>
    `<li${us ? ' class="us"' : ""}><img src="/img/ways/${icon}.svg" alt="" width="56" height="56" loading="lazy"><div><small>${name}</small><b>${price}</b><span>${note}</span></div></li>`;
  return `<section class="cost wrap"><div class="cost-l"><h2 class="sec">${l === "zh" ? "三种开店方式" : "Three ways to get it done"}</h2>
${days ? `<p class="cost-days">${l === "zh" ? `在${city}，一项建筑许可用时 ${days} 天。时间由政府机构决定，越早提交，越早开业。` : `A building permit took ${days} days in ${city}. The agencies set the clock, so the sooner it's filed, the sooner you open.`}</p>` : ""}
<p class="fine">${l === "zh" ? "来源：律师费率，Clio《法律趋势报告》2025；代办费用，PermitPlace，一家餐厅开业，不含政府规费" : "Sources: attorney rate, Clio Legal Trends 2025; expediter range, PermitPlace, for a restaurant opening before agency fees"}${days ? (l === "zh" ? "；建筑许可天数，世界银行《营商环境报告 2020》" : "; building permit days, World Bank Doing Business 2020") : ""}${l === "zh" ? "。" : "."}</p></div>
<ul class="ways">${way("attorney", l === "zh" ? "请律师" : "An attorney", l === "zh" ? "每小时 378 美元" : "$378 an hour", l === "zh" ? "每次续期另行计费" : "Billed again at each renewal")}
${way("expediter", l === "zh" ? "许可代办公司" : "A permit expediter", l === "zh" ? "2,000 至 7,500 美元" : "$2,000 to $7,500", l === "zh" ? "一家餐厅开业，开业当天就结束" : "For a restaurant opening; ends on opening day")}
${way("placetta", l === "zh" ? "快哉，我们的推荐" : "Placetta, our pick", l === "zh" ? "每项执照 149 美元" : "$149 a license", l === "zh" ? "获批时才收费，另加每家门店每月 149 美元，含续期。不到律师 24 分钟的费用。" : "Charged only when approved, plus $149 a store a month with renewals. Less than 24 minutes of an attorney's time.", true)}</ul></section>`;
};
/** The sourcing note at the end of every guide: where the facts come from, and the editorial policy behind them. */
const sourcing = (l: L, advice = false) => `<p class="fine">${l === "zh"
  ? `${advice ? "这是一般信息，不是法律或税务意见。" : ""}每项申请都链接到机构官网，事实只取自官方表格和机构页面。各机构要求可能变化，提交前请以机构官网为准。研究由全球研究负责人 Elizabeth von der Leyen 领导。<a href="/editorial.html">我们如何核对来源</a>`
  : `${advice ? "General information, not legal or tax advice. " : ""}Every filing links to the agency's own page, and every fact comes from an official form or agency page. Agency requirements change; check the agency's page before you file. Research led by Elizabeth von der Leyen, Head of Global Research. <a href="/editorial.html">How we source and check these guides</a>`}</p>`;
const bitsFor = (l: L, n: number) => [`${UI.updated[l]} ${day(l)}`, l === "zh" ? `${n} 项申请` : `${n} filing${n === 1 ? "" : "s"}`, l === "zh" ? "来源：各机构官网" : "Sources: the agencies' own sites"];
/** What a list costs. A company formed there and one registered from abroad are two ways in, and nobody pays for both: Hong
 *  Kong's list holds the two, so its total is for the first (2026-12-25: it added them up). */
function costOf(forms: OfficialForm[]) {
  const formed = forms.some(f => f.needs?.newEntity && f.fee), fixed = forms.filter(f => typeof f.fee === "number" && f.fee > 0 && !(formed && f.needs?.foreignEntity)), free = forms.filter(f => f.fee === 0), open = forms.filter(f => f.fee === null && !noFee(f)), unread = open.filter(isUnread), varies = open.filter(f => !isUnread(f));
  return { total: fixed.reduce((s, f) => s + (f.fee as number), 0), fixed, free, varies, unread, cur: forms.find(f => f.currency)?.currency ?? "USD" };
}
/** The fees beside the total, in a sentence: how many go by the store, how many only the agency's page gives, how many are free. */
const restSay = (c: ReturnType<typeof costOf>, l: L, more = true) => { const v = c.varies.length, u = c.unread.length, z = c.free.length, w = more ? " more" : "";
  return l === "zh" ? [v ? `${more ? "另有 " : ""}${v} 项按场所或业务计算` : "", u ? `${more && !v ? "另有 " : ""}${u} 项见机构官网` : "", z ? `${z} 项免费` : ""].filter(Boolean).join("，")
    : listEn([v ? `${v}${w} ${v === 1 ? "is" : "are"} set by the space or the business` : "", u ? `${u}${v ? "" : w} ${u === 1 ? "is" : "are"} on the agency's own page` : "", z ? `${z} ${z === 1 ? "is" : "are"} free` : ""].filter(Boolean)); };
const steps = (forms: OfficialForm[], l: L) => `<ol class="steps">${forms.map((f, i) => `<li id="s${i + 1}"><span class="n" aria-hidden="true">${i + 1}</span><div class="step">
<h2><a href="${formPath(f, l)}">${esc(t(f.title, l))}</a></h2>
<p class="by">${esc(t(f.agency, l))}<span>${esc(where(f, l))}</span></p>
<p>${esc(t(f.how, l))}</p>
${facts(f, l)}
<p class="src"><a href="${esc(f.url)}" rel="noopener">${l === "zh" ? "机构官网办理入口" : "File on the agency's site"}</a><a href="${formPath(f, l)}">${l === "zh" ? "这项申请详解" : "How to fill it"}</a></p>
</div></li>`).join("\n")}</ol>`;
const rail = (forms: OfficialForm[], l: L, extra = "") => {
  const c = costOf(forms);
  return `<aside class="rail"><div class="rail-in">
<p class="rail-h">${UI.onPage[l]}</p>
<ol>${forms.map((f, i) => `<li><a role="link" tabindex="0" data-to="s${i + 1}">${esc(t(f.title, l))}</a></li>`).join("")}</ol>
<div class="sum"><p>${l === "zh" ? "固定政府规费" : "Fixed government fees"}</p><b>${c.total || !(c.varies.length + c.unread.length) ? money(c.total, c.cur) : c.varies.length ? (l === "zh" ? "视业务而定" : "Varies") : (l === "zh" ? "见各机构官网" : "On each agency's page")}</b><small>${restSay(c, l, !!c.total)}</small><a class="btn" role="link" tabindex="0" data-to="get-plan" data-track="rail_cta">${UI.plan[l]}</a></div>
${extra}
</div></aside>`;
};
const embed = (title: string, forms: OfficialForm[], url: string, l: L) => {
  const html = `<div class="placetta-checklist"><p><strong>${esc(title)}</strong></p><ol>${forms.map(f => `<li>${esc(t(f.title, l))} (${esc(t(f.agency, l))})</li>`).join("")}</ol><p>${l === "zh" ? "来源" : "Source"}: <a href="${url}">${l === "zh" ? "快哉开店许可指南" : "Placetta license guide"}</a></p></div>`;
  return `<details class="embed"><summary>${l === "zh" ? "在您的网站上使用这份清单" : "Use this checklist on your site"}</summary><p>${l === "zh" ? "复制下面的代码贴到您的网站或文章中，内容会注明来源。" : "Copy this into your site or article. It credits the source."}</p><textarea readonly rows="5" aria-label="HTML">${esc(html)}</textarea><button type="button" class="btn ghost" data-copy>${l === "zh" ? "复制代码" : "Copy the code"}</button></details>`;
};

/* ------------------------------------------------------------ build */

type Kind = "hub" | "guide" | "topic" | "form" | "answer" | "world";
const urls: { path: string; alt: string; type: Kind }[] = [];
/** Pages kept out of search (noindex, follow): near-duplicates of another page. Left out of the sitemaps and IndexNow. */
const NOINDEX = new Set<string>();
/* Each page keeps the date its content last changed: the build hashes the page with today's date masked, and only a page
   whose hash moved gets today's date (in the "Updated" line, the JSON-LD and the sitemap's lastmod). It also keeps the day
   the page was first published (p): the day version control first added it, or the day this build first wrote it. */
const DATES_FILE = "scripts/guides-dates.json";
const DATES: Record<string, { h: string; d: string; p?: string }> = existsSync(DATES_FILE) ? JSON.parse(readFileSync(DATES_FILE, "utf8")) : {};
const NEXT_DATES: typeof DATES = {};
const ADDED: Record<string, string> = {};
if (Object.values(DATES).some(x => !x.p)) {
  try {
    let day = "";
    for (const line of execFileSync("git", ["log", "--diff-filter=A", "--name-only", "--format=@%as", "--", "site/guides"], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n")) {
      if (line.startsWith("@")) day = line.slice(1);
      else if (line.startsWith("site/")) ADDED[line.slice(4).replace(/\/index\.html$/, "/")] = day; // newest first, so the oldest add wins
    }
  } catch { /* no history: first-published dates start today */ }
}
const PUBLISHED = "@@PUBLISHED_DATE@@";
const lastmodOf = (path: string) => NEXT_DATES[path]?.d ?? TODAY;
/* every page's heading as written, for the hub's search (site/guides/search-<l>.json): the founder, 2026-12-18, "make sure
   all 12,000 pages are linked to our guide search". The hub lists cities, answers and forms (about 1,700); the search
   reaches every page in the sitemaps. */
const HEADS: Record<string, string> = {};
const headOf = (html: string) => {
  const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || html.match(/<title>([\s\S]*?)<\/title>/);
  return m ? m[1].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").replace(/ \| Placetta$/, "").trim() : "";
};
const write = (path: string, page: string) => {
  const html = page.replace(/<a href="(https:\/\/[^"]+)">/g, (m, u: string) => (AWAY.has(u) ? `<a href="${u}" rel="noopener">` : m));
  HEADS[path] = headOf(html);
  const prev = DATES[path], { h, d, out: dated } = datedPage(html, TODAY, prev);
  const pub = [prev?.p, ADDED[path], d].filter((x): x is string => !!x).sort()[0];
  NEXT_DATES[path] = { h, d, p: pub };
  const out = dated.split(PUBLISHED).join(pub);
  // dated by what the build makes (its addresses end in .html), then written with every address on the site as the page
  // answers at it, so a page's day doesn't move because its links were renamed (seo/config.mjs, prettyUrls)
  const file = "site" + path.replace(/\/$/, "/index.html"); mkdirSync(file.slice(0, file.lastIndexOf("/")), { recursive: true }); writeFileSync(file, prettyUrls(out));
};
// the guides' social card lives next to this script (scripts/guides-og.png, drawn by scripts/seo/og.mjs): site/guides is
// built on every deploy and never committed, so nothing can be kept inside it
const keepOg = (() => { try { return readFileSync("scripts/guides-og.png"); } catch { return null; } })();
rmSync("site/guides", { recursive: true, force: true });

// facts: what an official page says differs for this kind of business here (src/forms/kinds.ts), each with the day its
// quote was last seen; only facts whose quote is current are printed (fail closed, as in the plans)
type Fact = KindFact & { seen: string };
type Guide = { place: Place; biz: Biz; forms: OfficialForm[]; facts: Fact[] };
const guides: Guide[] = [];
const topicPages: { place: Place; topic: Topic; forms: OfficialForm[] }[] = [];
const usedBy = new Map<string, Guide[]>();
// and a place of assembly permit where the city asks for one from a count of people (src/plan/seats.ts): a guide can't
// know the seats, so it is said here with its count, never counted among the filings
const assemblyFact = (biz: Biz, place: Place): Fact[] => biz.seg !== "restaurant" ? [] : placesOf(place.where).flatMap(p => {
  const a = ASSEMBLY_AT[p], f = a && formById(a.form), seen = f?.proof && proofCurrent(f.proof, TODAY);
  return !seen ? [] : [{ id: `assembly-${f.id}`, kinds: [], where: p, level: f.level, agency: f.agency, text: f.how, proof: f.proof!, seen,
    title: B(`${a.people} or more people inside take a place of assembly permit`, `室内 ${a.people} 人或以上须取得公共集会场所许可`) }];
});
const factsFor = (biz: Biz, place: Place): Fact[] => !biz.kinds?.length || place.country !== "US" ? []
  : [...kindFactsOf(biz, place), ...assemblyFact(biz, place)];
const kindFactsOf = (biz: Biz, place: Place): Fact[] => kindFactsAt(biz.kinds!, placesOf(place.where), biz.needs).flatMap(k => { const seen = proofCurrent(k.proof, TODAY); return seen ? [{ ...k, seen }] : []; });
for (const place of PLACES) {
  for (const biz of BUSINESSES) {
    const forms = formsFor({ segment: biz.seg, where: place.where, needs: { ...biz.needs, ...(place.country !== "US" ? { foreignEntity: true } : {}) } })
      .filter(f => !biz.needs.truck || !fixedFoodStep(f, TODAY));
    if (forms.filter(f => !PAGELESS.has(f.id)).length < 3) continue;   // nor does a city's guide start from them (three files each)
    const g = { place, biz, forms, facts: factsFor(biz, place) };
    if (biz.only && !biz.only(forms, g.facts, place)) continue;
    guides.push(g);
    for (const f of forms) usedBy.set(f.id, [...(usedBy.get(f.id) ?? []), g]);
  }
  const all = [...new Map(guides.filter(g => g.place === place).flatMap(g => g.forms).map(f => [f.id, f])).values()].sort((a, b) => a.order - b.order);
  for (const topic of TOPICS) { const forms = all.filter(topic.pick); if (forms.length >= 2) topicPages.push({ place, topic, forms }); }
}
const guidePath = (g: { place: Place; biz: Biz }, l: L) => `${base(l)}/${g.place.slug}/${g.biz.slug}.html`;
const topicPath = (p: Place, tp: Topic, l: L) => `${base(l)}/${p.slug}/${tp.slug}.html`;
const findGuide = (place: string, seg: string) => guides.find(g => g.place.slug === place && (g.biz.slug === seg || (seg === "seller" && g.biz.slug === "importer-ecommerce") || (seg === "warehouse" && g.biz.slug === "warehouse-3pl") || (seg === "retail" && g.biz.slug === "retail-store")));
const guideLabel = (g: Guide, l: L) => (l === "zh" ? `${g.place.name.zh}：${g.biz.name.zh}` : `${g.biz.plural.en} in ${g.place.name.en}`);
const placesUsed = PLACES.filter(p => guides.some(g => g.place === p));

/* Near-duplicates. In a city, kinds of business that file exactly the same filings and for which no official page states
   anything different (a dessert shop and a restaurant, often) would be the same page under different names. The first
   of PRIMARY is the one search engines index; the others stay up for visitors and links (noindex, follow) and the indexed
   one names them. A guide whose filings match another's but whose facts differ (a milk tea shop's grease interceptor rule
   in New York City, a bakery's wholesale registration in California) is its own page. Same for topic pages. */
const PRIMARY = ["restaurant", "retail-store", "grocery-store", "importer-ecommerce", "warehouse-3pl", "cosmetics-store", "toy-store", "milk-tea-shop", "coffee-shop", "hot-pot-restaurant", "bakery", "dessert-shop",
  "tech-office", "game-studio", "consumer-products-brand", "cosmetics-brand", "hair-salon", "nail-salon", "medical-device-importer", "auto-repair-shop", "light-manufacturing",
  "furniture-showroom", "furniture-importer", "furniture-maker", "food-truck"];
/** Kinds searched for by their own name, indexed in every city (see the loop below). */
const SEARCHED = new Set(["coffee-shop", "bakery", "nail-salon", "food-truck", "milk-tea-shop", "grocery-store", "dessert-shop"]);
const sig = (forms: OfficialForm[]) => forms.map(f => f.id).join(",");
/** What makes a guide the page it is: its filings, and what an official page says differs for its kind of business. */
const sigG = (g: Guide) => sig(g.forms) + "|" + g.facts.map(k => k.id).join(",");
const byPrimary = (a: Guide, b: Guide) => PRIMARY.indexOf(a.biz.slug) - PRIMARY.indexOf(b.biz.slug);
const dupGuide = new Map<Guide, Guide>(), alsoGuide = new Map<Guide, Guide[]>();
/** A guide with the same filings as an indexed guide in its city but facts of its own: the one it shares filings with. */
const sameFilings = new Map<Guide, Guide>();
const dupTopicOf = new Map<(typeof topicPages)[number], string>();
for (const p of placesUsed) {
  const bySig = new Map<string, Guide[]>();
  for (const g of guides.filter(x => x.place === p)) bySig.set(sigG(g), [...(bySig.get(sigG(g)) ?? []), g]);
  for (const gs of bySig.values()) {
    const [first, ...rest] = gs.sort(byPrimary);
    for (const x of rest) dupGuide.set(x, first);
    if (rest.length) alsoGuide.set(first, rest);
  }
  // a guide with no fact of its own adds nothing to the guide ahead of it with the same filings, even when that one has
  // facts (a dessert shop next to a New York restaurant whose grease interceptor rule is stated): it points there instead
  for (const g of guides.filter(x => x.place === p && !x.facts.length && !dupGuide.has(x))) {
    const o = guides.filter(x => x.place === p && x !== g && !dupGuide.has(x) && sig(x.forms) === sig(g.forms) && byPrimary(x, g) < 0).sort(byPrimary)[0];
    if (!o) continue;
    dupGuide.set(g, o); alsoGuide.set(o, [...(alsoGuide.get(o) ?? []), g, ...(alsoGuide.get(g) ?? [])]);
    for (const x of alsoGuide.get(g) ?? []) dupGuide.set(x, o);
    alsoGuide.delete(g);
  }
  // the kinds people search for by name are always their own indexed page, even when they file what a restaurant files:
  // "coffee shop permits in {city}" is asked far more than "restaurant permits" and was hidden in 162 of 172 cities
  // (the founder, 2026-12-20: "maximize high-intent visitors and buyers"). Each opens with what is particular to it.
  for (const g of guides.filter(x => x.place === p && SEARCHED.has(x.biz.slug) && dupGuide.has(x))) {
    const o = dupGuide.get(g)!; dupGuide.delete(g);
    const left = (alsoGuide.get(o) ?? []).filter(x => x !== g);
    if (left.length) alsoGuide.set(o, left); else alsoGuide.delete(o);
  }
  const indexedHere = guides.filter(x => x.place === p && !dupGuide.has(x)).sort(byPrimary);
  for (const g of indexedHere) { const o = indexedHere.find(x => x !== g && sig(x.forms) === sig(g.forms)); if (o && byPrimary(o, g) < 0) sameFilings.set(g, o); }
  // a topic page listing exactly a guide's filings (often "permit costs" and the restaurant guide) is that guide again
  const seen = new Map<string, string>();
  for (const g of indexedHere) if (!seen.has(sig(g.forms))) seen.set(sig(g.forms), "g:" + g.biz.slug);
  for (const tp of topicPages.filter(x => x.place === p)) { const k = sig(tp.forms); if (seen.has(k)) dupTopicOf.set(tp, seen.get(k)!); else seen.set(k, "t:" + tp.topic.slug); }
}

/** On a topic page kept out of search, the link to the page that lists the same filings. */
function dupLink(tp: (typeof topicPages)[number], l: L) {
  const k = dupTopicOf.get(tp); if (!k) return "";
  const [kind, sl] = k.split(":"), city = tp.place.name[l];
  if (kind === "g") { const g = guides.find(x => x.place === tp.place && x.biz.slug === sl)!; return l === "zh" ? `与<a href="${guidePath(g, l)}">${esc(city)}${esc(g.biz.name.zh)}指南</a>的申请完全相同。` : `The same filings as <a href="${guidePath(g, l)}">the guide for ${esc(g.biz.plural.en.toLowerCase())} in ${esc(city)}</a>.`; }
  const o = TOPICS.find(x => x.slug === sl)!; return l === "zh" ? `与<a href="${topicPath(tp.place, o, l)}">${esc(o.title(city, l))}</a>的申请完全相同。` : `The same filings as <a href="${topicPath(tp.place, o, l)}">${esc(o.title(city, l).replace(/^./, c => c.toLowerCase()))}</a>.`;
}

/* ------------------------------------------------------------ the parts that make a page answer first */

const agencyNames = (forms: OfficialForm[], l: L) => [...new Set(forms.map(f => t(f.agency, l)))];
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const listEn = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
/** The fee picture in one sentence, from the forms' own fees. */
/** short: a page that opens on a second long sentence leaves out the fees only the agency's page gives; its table has them. */
function feeLine(forms: OfficialForm[], l: L, short = false) {
  const c = costOf(forms); if (short && (c.fixed.length || c.varies.length)) c.unread = [];
  if (l === "zh") return [c.fixed.length ? `有固定金额的政府规费合计约 ${money(c.total, c.cur)}` : c.unread.length ? "" : "没有固定金额的政府规费", c.varies.length ? `${c.varies.length} 项按场所或业务计算` : "", c.unread.length ? `${c.unread.length} 项的费用见各机构官网${c.fixed.length || c.varies.length ? "" : "，链接在下方"}` : "", c.free.length ? `${c.free.length} 项免费` : ""].filter(Boolean).join("，") + "。";
  const parts = [c.fixed.length ? `the fixed government fees add up to about ${money(c.total, c.cur)}` : c.unread.length ? "" : "no government fee is one fixed amount", c.varies.length ? `${plural(c.varies.length, "fee is", "fees are")} set by the space or the business` : "", !c.unread.length ? "" : c.varies.length ? `${c.unread.length} ${c.unread.length === 1 ? "is" : "are"} on the agency's own page` : `${plural(c.unread.length, "fee is", "fees are")} on the agency's own page${c.fixed.length ? "" : ", linked below"}`, c.free.length ? `${plural(c.free.length, "filing is", "filings are")} free` : ""].filter(Boolean);
  const s = listEn(parts);
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}
const ON_TOP = B("Build-out, insurance and adviser costs are on top.", "装修、保险和顾问费用不在其内。");
// a truck has no build-out: what costs on top is the vehicle, its fit-out to the health code, the commissary and insurance
const ON_TOP_TRUCK = B("The truck and its fit-out, the commissary, insurance and adviser costs are on top.", "餐车及其改装、后勤厨房、保险和顾问费用不在其内。");
const onTop = (g: { biz: { needs: Needs } }) => (g.biz.needs.truck ? ON_TOP_TRUCK : ON_TOP);
/** The quotable answer at the top of a guide: how many filings, with whom, in what order and what they cost. */
/** For a city whose pages don't hold every local step (Place.partial): the page says what it lists and what it doesn't. */
const partialNote = (p: Place, l: L) => !p.partial ? "" : l === "zh"
  ? `本页列出的是我们已在官方来源核实、适用于${p.name.zh}的申请：${p.country === "US" ? "联邦和州的步骤，以及已核实的本地步骤" : "全国性步骤，以及按全国规定由当地办理的步骤"}。${p.name.zh}当地主管部门可能另有要求，您的计划会按具体地址逐项确认。`
  : `This page lists the filings we have verified at the source that apply in ${p.name.en}: ${p.country === "US" ? "the federal and state steps, and the local ones we have read" : "the national steps, and the ones local offices run under national rules"}. ${p.name.en}'s own offices can ask for more, and your plan confirms those for your address.`;
const MORE = (city: string, l: L) => (l === "zh" ? `${city}当地主管部门可能另有要求，您的计划会按具体地址逐项确认。` : `${city}'s own offices can ask for more, and your plan confirms those for your address.`);
function guideAnswer(g: Guide, l: L) {
  const n = g.forms.length, k = agencyNames(g.forms, l).length, first = t(g.forms[0].title, l), last = t(g.forms[n - 1].title, l), biz = g.biz.name[l], city = g.place.name[l];
  if (g.place.partial) return l === "zh"
    ? `在${city}开${biz}，我们已核实 ${n} 项申请，涉及 ${k} 个机构，第一项是${first}，最后一项是${last}。${feeLine(g.forms, l)}${MORE(city, l)}`
    : `For ${an(biz)} ${biz} in ${city} we have verified ${n} filings with ${plural(k, "agency", "agencies")}, starting with the ${lower1(first)} and ending with the ${lower1(last)}. ${feeLine(g.forms, l)} ${MORE(city, l)}`;
  return l === "zh"
    ? `在${city}开${biz}，需要向 ${k} 个机构办理 ${n} 项申请，第一项是${first}，最后一项是${last}。${feeLine(g.forms, l)}${t(onTop(g), l)}`
    : `Opening ${an(biz)} ${biz} in ${city} takes ${n} filings with ${plural(k, "agency", "agencies")}, starting with the ${lower1(first)} and ending with the ${lower1(last)}. ${feeLine(g.forms, l)} ${t(onTop(g), l)}`;
}
const NOT_LISTED = B("Not listed", "未列明");
/** Fees and timelines as a table: one row per filing, linked to its step. */
function glance(forms: OfficialForm[], l: L, intro = "", anchors = true) {
  const takes = forms.some(f => f.takes), renews = forms.some(f => f.renews);
  const th = (x: string) => `<th scope="col">${x}</th>`;
  return `<section class="glance"><h2>${l === "zh" ? "费用与时长一览" : "Fees and timelines at a glance"}</h2>${intro ? `<p>${intro}</p>` : ""}
<div class="tscroll"><table class="lines gl"><thead><tr>${th(l === "zh" ? "申请" : "Filing")}${th(l === "zh" ? "机构" : "Agency")}${th(l === "zh" ? "政府规费" : "Government fee")}${takes ? th(l === "zh" ? "所需时间" : "How long") : ""}${renews ? th(l === "zh" ? "续期" : "Renews") : ""}</tr></thead><tbody>
${forms.map((f, i) => `<tr><th scope="row">${anchors ? `<a href="#s${i + 1}">${esc(t(f.title, l))}</a>` : `<a href="${formPath(f, l)}">${esc(t(f.title, l))}</a>`}</th><td>${esc(t(f.agency, l))}</td><td>${fee(f, l)}</td>${takes ? `<td>${esc(f.takes ? t(f.takes, l) : t(NOT_LISTED, l))}</td>` : ""}${renews ? `<td>${esc(f.renews ? t(f.renews, l) : t(NOT_LISTED, l))}</td>` : ""}</tr>`).join("\n")}
</tbody></table></div></section>`;
}
const endDot = (s: string, l: L) => (/[.。!?！？]$/.test(s.trim()) ? s.trim() : s.trim() + (l === "zh" ? "。" : "."));
/** Questions a guide answers, each answer built from the filings on the page. */
function guideFaq(g: Guide, l: L): [string, string][] {
  const biz = g.biz.name[l], city = g.place.name[l], c = costOf(g.forms), ags = agencyNames(g.forms, l), first = g.forms[0];
  const top = c.fixed.slice().sort((a, b) => (b.fee as number) - (a.fee as number))[0];
  const timed = g.forms.filter(f => f.takes);
  const qa: [string, string][] = [];
  if (l === "zh") {
    qa.push([`在${city}开${biz}，办许可要花多少钱？`, `${feeLine(g.forms, l)}${top ? `金额最高的一项是${t(top.title, l)}，${money(top.fee as number, c.cur)}。` : ""}${t(onTop(g), l)}`]);
    if (timed.length) qa.push([`在${city}开${biz}，办许可需要多长时间？`, `各机构公布的办理时间。${timed.map(f => `${t(f.title, l)}：${endDot(t(f.takes!, l), l)}`).join("")}`]);
    qa.push([`在${city}开${biz}，要和哪些机构打交道？`, `${g.forms.length} 项申请分别向 ${ags.length} 个机构办理：${ags.join("、")}。`]);
    qa.push([`在${city}开${biz}，第一步办什么？`, `第一项是${t(first.title, l)}，由${t(first.agency, l)}办理。${endDot(t(first.how, l), l)}`]);
  } else {
    qa.push([`How much do the permits cost to open ${an(biz)} ${biz} in ${city}?`, `${feeLine(g.forms, l)}${top ? ` The largest fixed fee is the ${lower1(t(top.title, l))}, at ${money(top.fee as number, c.cur)}.` : ""} ${t(onTop(g), l)}`]);
    if (timed.length) qa.push([`How long do the permits take for ${an(biz)} ${biz} in ${city}?`, `The times the agencies give. ${timed.map(f => `${t(f.title, l)}: ${endDot(t(f.takes!, l), l)}`).join(" ")}`]);
    qa.push([`Which agencies issue the permits for ${an(biz)} ${biz} in ${city}?`, `The ${plural(g.forms.length, "filing goes", "filings go")} to ${plural(ags.length, "agency", "agencies")}: ${listEn(ags)}.`]);
    qa.push([`What is the first filing to open ${an(biz)} ${biz} in ${city}?`, `The ${lower1(t(first.title, l))}, with the ${t(first.agency, l).replace(/^The /, "")}. ${endDot(t(first.how, l), l)}`]);
  }
  // what an official page says differs for this kind of business here, in the same words as the section on the page
  if (g.facts.length) qa.push([l === "zh" ? `${factsHeading(g, l)}？` : `${factsHeading(g, l)}?`, g.facts.map(k => endDot(t(k.text, l), l)).join(l === "zh" ? "" : " ")]);
  return qa;
}
const stateOf = (p: Place) => (p.country === "US" && p.state && US_STATES[p.state] ? p.state : "");
const statePath = (code: string, l: L) => `${base(l)}/states/${slug(US_STATES[code].en)}.html`;
const bizPath = (b: Biz, l: L) => `${base(l)}/business/${b.slug}.html`;
const permitPath = (tp: Topic, l: L) => `${base(l)}/permits/${tp.slug}.html`;
/* The registry's own name for a state's filings, read from the state's name the way an address is (Louisiana's are
   under LOU, since LA is Los Angeles). A state the registry reads as itself keeps its code. */
const STATE_WHERE: Record<string, string> = Object.fromEntries(Object.keys(US_STATES).map(code => [code, placesOf(US_STATES[code].en).find(w => w !== "US" && FORMS.some(f => f.where === w && f.level === "state")) ?? code]));
const stateForms = (code: string) => FORMS.filter(f => f.where === STATE_WHERE[code] && f.level === "state").sort((a, b) => a.order - b.order);
/* A state hub when the state has state-level forms of its own to list. Every state, since Dec 18: until then only a
   state with a city guide had one, and 27 states whose filings the registry holds (8 to 16 each, every one quoted from
   its agency) had a page per form and no page of their own, so "how to register a business in Wyoming" had no answer. */
const STATE_HUBS = Object.keys(US_STATES).filter(code => stateForms(code).length >= 2).sort();
/* A state none of whose cities has a full guide: its pages are built from the registry's federal and state filings
   alone, and say that the county's and city's come on top. */
const stateCities = (code: string) => placesUsed.filter(p => stateOf(p) === code);
const statePlace = (code: string): Place => ({ slug: slug(US_STATES[code].en), name: US_STATES[code], where: US_STATES[code].en, country: "US", state: code });
/* The kinds of business such a state gets a page for: the ones whose licence is the state's or the town's to give, which
   is what people ask by state ("licenses to open a restaurant in Wyoming"). An importer's or a brand's filings are
   federal and read the same in every state, so 27 more pages each would be one page said 27 times: those keep the
   state's hub. Fewer pages that each answer something beat more that don't (docs/growth/VISIBILITY.md, 2026-12-18). */
const STATEWIDE_KINDS = new Set(["restaurant", "coffee-shop", "milk-tea-shop", "hot-pot-restaurant", "bakery", "dessert-shop", "grocery-store", "retail-store", "nail-salon", "hair-salon", "auto-repair-shop"]);
const placeCrumbs = (p: Place, l: L): [string, string][] => [[UI.guides[l], base(l) + "/"], ...(STATE_HUBS.includes(stateOf(p)) ? [[US_STATES[stateOf(p)][l], statePath(stateOf(p), l)] as [string, string]] : []), [p.name[l], cityPath(p, l)]];
const checkedBit = (forms: OfficialForm[], l: L) => { const d = checkedOf(forms); return d ? [`${l === "zh" ? "来源核对于" : "Sources checked"} ${seenDay(d, l)}`] : []; };

/* What differs for this kind of business here: each official page's own words, the agency, the link and the day read. */
const factsHeading = (g: Guide, l: L) => (l === "zh" ? `在${g.place.name.zh}开${g.biz.name.zh}有何不同` : `What's different for ${an(g.biz.name.en)} ${g.biz.name.en} in ${g.place.name.en}`);
function factsSection(g: Guide, l: L) {
  if (!g.facts.length) return "";
  const same = sameFilings.get(g);
  const intro = same ? (l === "zh" ? `在${g.place.name.zh}，${g.biz.name.zh}的申请与<a href="${guidePath(same, l)}">${esc(same.biz.name.zh)}</a>相同，不同之处在下面，每一项都出自机构官网原文。` : `In ${esc(g.place.name.en)}, ${esc(g.biz.plural.en.toLowerCase())} file the same filings as <a href="${guidePath(same, l)}">${esc(same.biz.plural.en.toLowerCase())}</a>. What differs is below, each in the agency's own words.`)
    : (l === "zh" ? "以下每一项都出自机构官网原文。" : "Each of these is in the agency's own words.");
  return `<section class="kinds" id="differs" data-facts="${g.facts.map(k => k.id).join(",")}"><h2>${esc(factsHeading(g, l))}</h2><p>${intro}</p>
${g.facts.map(k => `<div class="kfact"><h3>${esc(t(k.title, l))}</h3><p>${esc(t(k.text, l))}</p><blockquote lang="en">“${esc(k.proof.quote)}”</blockquote><p class="src">${esc(t(k.agency, l))}<a href="${esc(k.proof.read)}" rel="noopener">${l === "zh" ? `官方原文，读取于 ${seenDay(k.seen, l)}` : `The official page, read ${seenDay(k.seen, l)}`}</a></p></div>`).join("\n")}
</section>
`;
}
/** On every page that tells a reader to register as an importer (CBP Form 5106): the rule of January 5, 2027, which a
 *  foreign brand's US company doesn't escape by being formed in the US (guides-answers.mts, foreign-importer-of-record-rule-2027). */
const importNote = (forms: OfficialForm[], l: L) => !forms.some(f => f.id === "cbp-5106") ? "" : `<section><div class="kfact"><h3>${l === "zh" ? "2027 年 1 月 5 日起，报关须申报是否为外国进口商" : "From January 5, 2027, each entry says if its importer is foreign"}</h3><p>${l === "zh" ? "实际受益人多数不是美国公民或永久居民的美国公司，通常也算外国进口商（Importer of Record）。外国进口商须自身通过 CTPAT 验证，或委托通过验证的报关行；CBP 计划把报关行的要求分阶段执行到 2028 年 7 月。" : "A US company owned mostly by people who aren't US citizens or permanent residents usually counts as a foreign importer of record. A foreign importer needs its own CTPAT validation or a customs broker who has it, and CBP plans to phase the broker part in through July 2028."}</p><p class="src">${l === "zh" ? "《联邦公报》2026 年 11 月 6 日" : "Federal Register, November 6, 2026"}<a href="${answerPath("foreign-importer-of-record-rule-2027", l)}">${l === "zh" ? "有什么变化，谁算外国进口商" : "What changes, and who counts as foreign"}</a></p></div></section>
`;
/** "Sources checked": the latest day any of the guide's sources was read, its facts' pages included. */
const guideChecked = (g: Guide, l: L) => { const d = [checkedOf(g.forms), ...g.facts.map(k => k.seen)].sort().pop(); return d ? [`${l === "zh" ? "来源核对于" : "Sources checked"} ${seenDay(d, l)}`] : []; };

const formTitles: Partial<Record<L, Map<string, number>>> = {}, formDescs: Partial<Record<L, Map<string, number>>> = {};
/* A business in a state (added Dec 7): "licenses and permits to open a coffee shop in California" is how people and
   answer engines ask, and until now the guides answered only by city. The page lists the federal and state filings every
   one of the state's city guides for that business shares, in order, then what each city adds, linking to its guide.
   Built only from filings already in the city guides: nothing is stated for a place no guide covers, and a state with
   fewer than two state filings of its own for the business gets no page. Two businesses whose filings match state-wide
   and city by city share one indexed page (the others point to it), as the city guides do.
   A state with no full city guide (Dec 18) gets the same page from the registry itself: the federal and state filings
   the plan gives that kind of business for an address anywhere in the state (formsFor, the state named and no city),
   with no city table. Nothing local is stated: the page says the county's and city's filings come on top. */
type StateGuide = { code: string; biz: Biz; shared: OfficialForm[]; facts: Fact[]; cities: { g: Guide; local: OfficialForm[] }[] };
const stateGuides: StateGuide[] = [];
for (const code of STATE_HUBS) for (const biz of BUSINESSES) {
  const gs = guides.filter(g => stateOf(g.place) === code && g.biz === biz && !g.place.partial);
  // the District of Columbia is its one city: its city guide is already the page for the whole of it
  if (code === "DC") continue;
  if (!gs.length) {
    // only where no city in the state has a full guide for any business: a state with one keeps the rule above
    if (guides.some(g => stateOf(g.place) === code && !g.place.partial) || !STATEWIDE_KINDS.has(biz.slug)) continue;
    const place = statePlace(code);
    const statewide = (b: Biz) => formsFor({ segment: b.seg, where: place.where, needs: b.needs }).filter(f => f.level === "federal" || f.level === "state");
    const shared = statewide(biz);
    if (shared.filter(f => f.level === "state").length < 2) continue;
    // A food business's page needs the state's own food filing. Where food is licensed by the county or the town and the
    // registry holds no city there, the page would list a company, a tax account and an employer account and leave out
    // the licence that makes it a restaurant: no page is built, as for any kind whose defining filing the library lacks.
    if (biz.sector === "food") { const plain = new Set(statewide(BUSINESSES.find(b => b.slug === "retail-store")!).map(f => f.id)); if (shared.every(f => plain.has(f.id))) continue; }
    const facts = factsFor(biz, place).filter(k => k.level === "federal" || k.level === "state");
    if (biz.only && !biz.only(shared, facts, place)) continue;
    stateGuides.push({ code, biz, shared, facts, cities: [] });
    continue;
  }
  const shared = gs[0].forms.filter(f => (f.level === "federal" || f.level === "state") && gs.every(g => g.forms.some(x => x.id === f.id)));
  if (shared.filter(f => f.level === "state").length < 2) continue;
  // what an official page says differs for this kind of business, where every city guide in the state carries it
  const facts = gs[0].facts.filter(k => gs.every(g => g.facts.some(y => y.id === k.id)));
  stateGuides.push({ code, biz, shared, facts, cities: gs.map(g => ({ g, local: g.forms.filter(f => !shared.some(x => x.id === f.id)) })) });
}
const stateGuidePath = (x: { code: string; biz: Biz }, l: L) => `${base(l)}/states/${slug(US_STATES[x.code].en)}/${x.biz.slug}.html`;
const stateGuideOf = (g: Guide) => stateGuides.find(x => x.code === stateOf(g.place) && x.biz === g.biz);
const dupState = new Map<StateGuide, StateGuide>(), alsoState = new Map<StateGuide, StateGuide[]>();
{
  // the same filings state-wide and city by city, and the same official facts: one page is indexed, the business that
  // comes first in PRIMARY (a restaurant before a coffee shop), and it names the others
  const first = new Map<string, StateGuide>();
  for (const x of [...stateGuides].sort((a, b) => PRIMARY.indexOf(a.biz.slug) - PRIMARY.indexOf(b.biz.slug))) {
    const k = `${x.code}|${x.shared.map(f => f.id).join(",")}|${x.facts.map(f => f.id).join(",")}|${x.cities.map(c => `${c.g.place.slug}:${c.local.map(f => f.id).join(",")}`).join(";")}`;
    const was = first.get(k);
    // a kind searched for by its own name ("coffee shop permits in California") is its own indexed page, as in the cities
    if (was && !SEARCHED.has(x.biz.slug)) { dupState.set(x, was); alsoState.set(was, [...(alsoState.get(was) ?? []), x]); } else if (!was) first.set(k, x);
  }
}
const bizHubsEn: { b: Biz }[] = [];
/* ------------------------------------------------------------ renewal deadlines (2026-12-23)
   The dates every owner has to keep and no one page listed: each US licence, registration and annual report in the library
   that falls due on a fixed day, by month, from its agency's own rule (guides-offer.mts drops one whose rule stops naming
   its day), and the same dates as a calendar file. */
const RENEWALS = FORMS.filter(f => !PAGELESS.has(f.id)).map(f => ({ f, due: dueOf(f, TODAY) })).filter((x): x is { f: OfficialForm; due: NonNullable<ReturnType<typeof dueOf>> } => !!x.due).sort((a, b) => a.due.iso.localeCompare(b.due.iso) || a.f.order - b.f.order || a.f.id.localeCompare(b.f.id));
const RENEWAL_YEAR = +new Date(Date.parse(TODAY + "T12:00:00Z") + 45 * 864e5).toISOString().slice(0, 4);
const renewalName = (x: (typeof RENEWALS)[number], l: L) => x.due.name?.[l] ?? t(x.f.title, l);
const monthOf = (iso: string, l: L) => new Date(iso + "T12:00:00Z").toLocaleDateString(l === "zh" ? "zh-CN" : "en-US", { year: "numeric", month: "long", timeZone: "UTC" });
/** RFC 5545: text escaped, lines folded at 75 bytes, all-day events. */
function renewalsIcs(l: L) {
  const te = (x: string) => x.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\n/g, "\\n"), enc = new TextEncoder();
  const fold = (line: string) => { const out: string[] = []; let cur = ""; for (const ch of line) { if (enc.encode(cur + ch).length > 74) { out.push(cur); cur = " " + ch; } else cur += ch; } return [...out, cur].join("\r\n"); };
  const day8 = (iso: string, add = 0) => new Date(Date.parse(iso + "T12:00:00Z") + add * 864e5).toISOString().slice(0, 10).replace(/-/g, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Placetta//Renewal deadlines//EN", "CALSCALE:GREGORIAN", `X-WR-CALNAME:${l === "zh" ? "美国执照续期截止日期" : "US license renewal deadlines"}`,
    ...RENEWALS.flatMap(x => ["BEGIN:VEVENT", `UID:${x.f.id}-${x.due.iso}@placetta.com`, `DTSTAMP:${day8(TODAY)}T000000Z`, `DTSTART;VALUE=DATE:${day8(x.due.iso)}`, `DTEND;VALUE=DATE:${day8(x.due.iso, 1)}`,
      `SUMMARY:${te(l === "zh" ? `${renewalName(x, l)}：截止` : `${renewalName(x, l)} due`)}`, `DESCRIPTION:${te(`${t(x.f.renews!, l)} ${ORIGIN}${formPath(x.f, l).replace(/\.html$/, "")}`)}`, `URL:${ORIGIN}${formPath(x.f, l).replace(/\.html$/, "")}`, "TRANSP:TRANSPARENT", "END:VEVENT"]),
    "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
}
function renewalsPage(l: L, o: L) {
  const zh = l === "zh", path = renewalsPath(l), Y = RENEWAL_YEAR, n = RENEWALS.length, forms = RENEWALS.map(x => x.f), ics = `/guides/renewal-deadlines${zh ? "-zh" : ""}.ics`;
  const next = RENEWALS.filter(x => x.due.iso === RENEWALS[0].due.iso), nextDay = fmtDay(RENEWALS[0].due.iso, l);
  const title = zh ? `${Y} 年美国执照与年报续期截止日期` : `Business license renewal deadlines for ${Y}`;
  const dek = zh ? `美国 ${n} 项有固定截止日的执照、登记和公司年报，按月份排列，规则均取自各机构官网。最近的截止日是 ${nextDay}：${next.slice(0, 3).map(x => renewalName(x, l)).join("、")}等 ${next.length} 项。`
    : `${n} US licenses, registrations and annual reports that fall due on a fixed day, by month, each from its agency's own rule. The next day is ${nextDay}, for ${next.length} of them, ${listEn(next.slice(0, 2).map(x => renewalName(x, l)))} included.`;
  const months = [...RENEWALS.reduce((m, x) => m.set(x.due.iso.slice(0, 7), [...(m.get(x.due.iso.slice(0, 7)) ?? []), x]), new Map<string, typeof RENEWALS>()).entries()];
  const th = (x: string) => `<th scope="col">${x}</th>`;
  const table = (xs: typeof RENEWALS) => `<div class="tscroll"><table class="lines gl"><thead><tr>${th(zh ? "截止日" : "Due")}${th(zh ? "执照或年报" : "License or report")}${th(zh ? "地点" : "Where")}${th(zh ? "机构规则" : "The agency's rule")}</tr></thead><tbody>
${xs.map(x => `<tr id="${x.f.id}"><td><time datetime="${x.due.iso}">${fmtDay(x.due.iso, l)}</time></td><th scope="row"><a href="${formPath(x.f, l)}">${esc(renewalName(x, l))}</a></th><td>${esc(where(x.f, l))}</td><td>${esc(t(x.f.renews!, l))}</td></tr>`).join("\n")}
</tbody></table></div>`;
  const ffr = RENEWALS.find(x => x.f.id === "fda-ffr"), dec = RENEWALS.filter(x => x.due.iso.endsWith("-12-31")), reports = RENEWALS.filter(x => /annual report|annual tax|biennial report|annual registration|franchise tax/i.test(x.due.name?.en ?? ""));
  const usCodes = new Set(["US", ...Object.keys(US_STATES), ...Object.keys(COUNTIES), ...PLACES.filter(p => p.country === "US").flatMap(p => placesOf(p.where))]);
  const all = FORMS.filter(f => usCodes.has(f.where) && !f.id.startsWith("visa-") && !/, national$|全国$/.test(where(f, "en")) && renewable(f)).length;
  const qa: [string, string][] = [
    [zh ? "哪些执照在 12 月 31 日到期？" : "Which business licenses are due on December 31?", zh ? `本页中有 ${dec.length} 项：${dec.map(x => renewalName(x, l)).join("、")}。` : `${dec.length} on this page: ${listEn(dec.map(x => renewalName(x, l)))}.`],
    ...(ffr ? [[zh ? "FDA 食品设施注册什么时候到期？" : "When does an FDA food facility registration expire?", zh ? `${fmtDay(ffr.due.iso, l)}。每逢偶数年的 10 月 1 日至 12 月 31 日续期，逾期未续的注册，FDA 视为失效。` : `On ${fmtDay(ffr.due.iso, l)}. It's renewed between October 1 and December 31 of every even-numbered year, and FDA considers one that isn't renewed by then expired.`] as [string, string]] : []),
    [zh ? "各州的公司年报什么时候截止？" : "When are state annual reports due?", reports.map(x => `${renewalName(x, l)}${zh ? "：" : ": "}${fmtDay(x.due.iso, l)}`).join(zh ? "；" : "; ") + (zh ? "。" : ".")],
    [zh ? "所有执照都有固定的续期日吗？" : "Do all business licenses renew on a fixed day?", zh ? `不是。快哉资料库中有 ${all} 项美国申请需要续期，其中 ${n} 项写明了固定日期。其余的只说明多久续一次，或从发证日起算，请以您执照上印的日期为准。` : `No. ${all} of the US filings in Placetta's library renew, and ${n} of them name a fixed day. The rest say only how often, or count from the day the license was issued: go by the date printed on yours.`],
    [zh ? "快哉代办续期怎么收费？" : "What does Placetta charge to file a renewal?", zh ? `每次续期 ${RENEWAL_USD} 美元，经您批准后才收费，机构规费另付。使用门店方案的门店，续期全部包含。` : `$${RENEWAL_USD} a renewal, charged when you approve it. The agency's own fee is separate. Stores on the store plan have their renewals included.`]];
  const body = `${hero(title, dek, [`${UI.updated[l]} ${day(l)}`, ...checkedBit(forms, l)])}
<section class="promise wrap"><a class="btn big" role="link" tabindex="0" data-to="get-plan" data-track="hero_sale">${RENEW_CTA[l]}</a>
<ul class="pr-points">${(zh ? ["经您批准后才收费", "未经您批准，绝不提交", "开始无需绑卡"] : ["Charged when you approve it", "Nothing filed without your approval", "No card needed to start"]).map(x => `<li>${x}</li>`).join("")}</ul>
<p class="due"><a href="${ics}" download data-track="renewals_ics">${zh ? `把这 ${n} 个日期加入日历` : `Add all ${n} dates to your calendar`}</a></p></section>
<div class="wrap dates">
${months.map(([m, xs]) => `<section id="m-${m}"><h2>${monthOf(m + "-15", l)}</h2>
${table(xs)}</section>`).join("\n")}
${faqHtml(l, qa)}
${sourcing(l)}
</div>`;
  write(path, page({ l, path, alt: renewalsPath(o), title, seoTitle: zh ? `${title}：${n} 项，按月份` : `Business license renewal deadlines ${Y}: ${n} dates by month`, desc: dek, body, kind: "topic", ctx: { renewals: true },
    ld: [articleLd({ l, path, title, desc: dek, forms }), { "@context": "https://schema.org", "@type": "ItemList", name: title, numberOfItems: n, itemListElement: RENEWALS.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: `${renewalName(x, l)}${zh ? "：" : ": "}${fmtDay(x.due.iso, l)}`, url: ORIGIN + formPath(x.f, l) })) }, faqLd(l, qa)],
    crumbs: [[UI.guides[l], base(l) + "/"], [zh ? "续期截止日期" : "Renewal deadlines", path]] }));
  writeFileSync("site" + ics, renewalsIcs(l));
  urls.push({ path, alt: renewalsPath(o), type: "hub" });
}
/* ------------------------------------------------------------ the four things people ask of a state (2026-12-23)
   What an LLC costs there, how to get its sales tax permit, whether the state has a licence of its own, and when the
   yearly report is due: each answered from that state's own filing in the library, with its fee and its rule. */
const LLC_NEW = /^(?:\S+ )?LLC formation\b(?!.*out-of-state)|^(?:Articles of Organization|Certificate of Formation) \(.*LLC\)/, SALES_TAX = /sales|seller's permit|privilege tax|gross receipts|general excise/i;
// the states whose own agency says every business there holds the state's licence (Washington's says "if you meet one or more of the following criteria", so it isn't here)
const STATE_LICENSE: Record<string, string> = { AK: "ak-business-license", DE: "de-cra", NV: "nv-sbl", WV: "wv-tax" };
function stateFaq(code: string, sf: OfficialForm[], l: L): [string, string][] {
  const zh = l === "zh", st = US_STATES[code][l], qa: [string, string][] = [], join = (xs: string[]) => xs.filter(Boolean).join(zh ? "" : " ");
  const feeSays = (f: OfficialForm, what: string) => {
    const raw = f.feeNote ? endDot(t(f.feeNote, l), l).replace(/^(?:Free|It's free|No fee|Varies|免费|不收费|视情况而定)[.。]\s*(?=.)/i, "") : "", note = f.fee === 0 && /^(?:Free|It's free|No fee|免费|不收费)[.。]$/i.test(raw) ? "" : raw, free = f.fee === 0 && /^(?:Free|It's free|No fee|免费|不收费)/i.test(note);
    if (f.fee && note.startsWith(money(f.fee))) return zh ? `${what}：${note}` : `${what}: ${note}`;   // "$15 for each location." says it already
    return join([f.fee === null || f.fee === undefined ? (zh ? `${what}视情况而定。` : `${what} varies.`) : f.fee === 0 ? (free ? "" : zh ? "政府不收费。" : "There's no government fee.") : zh ? `${what}为 ${money(f.fee)}。` : `${what} is ${money(f.fee)}.`, note]);
  };
  const ours = (f: OfficialForm) => { const o = offerOf(f); return o?.kind === "file" ? (zh ? `快哉代办收 ${o.usd} 美元，获批后收费。` : `Placetta files it for $${o.usd}, charged when it's approved.`) : ""; };
  const lic = formById(STATE_LICENSE[code] ?? "");
  if (lic) qa.push([zh ? `在${st}经营需要州级营业执照吗？` : `Do I need a state business license in ${st}?`, join([zh ? `需要，由${t(lic.agency, l)}办理：${t(lic.title, l)}。` : `Yes. It's the ${lower1(t(lic.title, l))}, from the ${t(lic.agency, l).replace(/^The /, "")}.`, endDot(t(lic.how, l), l), feeSays(lic, zh ? "规费" : "The fee"), lic.renews ? endDot(t(lic.renews, l), l) : ""])]);
  const llc = sf.find(f => LLC_NEW.test(f.title.en));
  // no fee on file, no answer to "how much": Alaska's page has none in the library
  if (llc && (typeof llc.fee === "number" || llc.feeNote)) qa.push([zh ? `在${st}设立 LLC 要多少钱？` : `How much does it cost to form an LLC in ${st}?`, join([feeSays(llc, zh ? "州政府的申请规费" : "The state's filing fee"), endDot(t(llc.how, l), l), llc.takes ? (zh ? `办理时间：${endDot(t(llc.takes, l), l)}` : `Time: ${lower1(endDot(t(llc.takes, l), l))}`) : "", llc.renews ? (zh ? `设立之后：${endDot(t(llc.renews, l), l)}` : `Afterwards: ${lower1(endDot(t(llc.renews, l), l))}`) : "", ours(llc)])]);
  const tax = sf.find(f => SALES_TAX.test(f.title.en) && f !== lic);
  if (tax) qa.push([zh ? `在${st}怎么办理销售税登记？` : `How do I register for sales tax in ${st}?`, join([zh ? `向${t(tax.agency, l)}办理${t(tax.title, l)}。` : /^Application/.test(tax.title.en) ? `File the ${t(tax.title, l)} with the ${t(tax.agency, l).replace(/^The /, "")}.` : `Get the ${lower1(t(tax.title, l).replace(/ Application$/, ""))} from the ${t(tax.agency, l).replace(/^The /, "")}.`, endDot(t(tax.how, l), l), feeSays(tax, zh ? "规费" : "The fee"), tax.takes ? (zh ? `办理时间：${endDot(t(tax.takes, l), l)}` : `Time: ${lower1(endDot(t(tax.takes, l), l))}`) : "", ours(tax)])]);
  const rep = sf.map(f => ({ f, due: dueOf(f, TODAY) })).find(x => x.due?.name && /annual report|annual tax|biennial report|annual registration|franchise tax/i.test(x.due.name.en));
  if (rep?.due) qa.push([zh ? `${rep.due.name!.zh}什么时候截止？` : `When is the ${rep.due.name!.en} due?`, join([zh ? `下一个截止日期是 ${fmtDay(rep.due.iso, l)}。` : `The next one is due ${fmtDay(rep.due.iso, l)}.`, endDot(t(rep.f.renews!, l), l), /tax/i.test(rep.due.name!.en) ? "" : zh ? `快哉代办，每次 ${RENEWAL_USD} 美元。` : `Placetta files it for $${RENEWAL_USD}.`])]);
  return qa;
}
/* ------------------------------------------------------------ a city's own page (2026-12-23)
   "{city} business license" is what people type first, and the page that should answer it held 133 words: two lists of
   links. It now says what every business there files, what the fees come to for each kind, which licences renew and when,
   and answers the four questions asked of a city, all from its guides' own filings. */
const GENERAL = /business (licen[sc]e|tax|registration|registry|privilege|occupational)|occupational (licen[sc]e|tax)|trade licen[sc]e|commercial (activity )?licen[sc]e|(licen[sc]e|registration) (for|of) (the |your )?business/i, NOT_GENERAL = /food|liquor|alcohol|health|restaurant|retail/i;
const cityTitle = (p: Place, l: L, range: string) => {
  if (l === "zh") return undefined;
  const long = `${p.name.en} business license and permits: ${range} filings`;
  return p.partial ? undefined : long.length <= 64 ? long : `${p.name.en} business license and permits`;
};
function cityMore(p: Place, gs: Guide[], l: L): { html: string; qa: [string, string][]; desc: string; all: OfficialForm[] } {
  const zh = l === "zh", city = p.name[l], all = [...new Map(gs.flatMap(g => g.forms).map(f => [f.id, f])).values()].sort((a, b) => a.order - b.order);
  // filed by every kind of business here (a food truck, which has no premises, aside)
  const fixed = gs.filter(g => !g.biz.needs.truck), every = all.filter(f => fixed.length > 1 && fixed.every(g => g.forms.some(x => x.id === f.id)));
  const own = gs.filter(g => !dupGuide.has(g)), // "Yes" only for a licence every kind of business here files: Chicago's is for shops, Beijing's is for food
    general = every.find(f => (f.level === "city" || f.level === "county") && GENERAL.test(f.title.en) && !NOT_GENERAL.test(f.title.en)), llc = every.some(f => /\bLLC\b/.test(f.title.en));
  const bySize = own.map(g => ({ g, c: costOf(g.forms) })), priced = bySize.filter(x => x.c.fixed.length).sort((a, b) => a.c.total - b.c.total), lo = priced[0], hi = priced[priced.length - 1];
  const renews = every.filter(f => f.renews && renewable(f)), timed = every.filter(f => f.takes);
  const list = every.length ? `<section><h2 class="sec">${zh ? `在${esc(city)}，每一类业务都要办理的申请` : `What every kind of business in ${esc(city)} files`}</h2>
<div class="tscroll"><table class="lines gl"><thead><tr><th scope="col">${zh ? "申请" : "Filing"}</th><th scope="col">${zh ? "机构" : "Agency"}</th><th scope="col">${zh ? "政府规费" : "Government fee"}</th><th scope="col">${zh ? "续期" : "Renews"}</th></tr></thead><tbody>
${every.map(f => `<tr><th scope="row"><a href="${formPath(f, l)}">${esc(t(f.title, l))}</a></th><td>${esc(t(f.agency, l))}</td><td>${fee(f, l)}</td><td>${f.renews ? esc(t(f.renews, l)) : zh ? "机构未说明" : "Not stated"}</td></tr>`).join("\n")}
</tbody></table></div>${llc ? `<p class="fine">${zh ? "以 LLC 形式设立的公司为例，这些指南均按此编写。" : "For a business set up as an LLC, as these guides are written."}</p>` : ""}</section>` : "";
  // one row a total: most kinds of business in a city pay the same fixed fees, so a row each repeated one number 18 times
  const byTotal = [...priced.reduce((m, x) => m.set(x.c.total, [...(m.get(x.c.total) ?? []), x]), new Map<number, typeof priced>()).entries()].sort((a, b) => a[0] - b[0]);
  const costs = priced.length > 1 ? `<section><h2 class="sec">${zh ? `在${esc(city)}办齐许可，政府规费是多少？` : `What do permits cost in ${esc(city)}?`}</h2>
<div class="tscroll"><table class="lines gl"><thead><tr><th scope="col">${zh ? "固定政府规费" : "Fixed government fees"}</th><th scope="col">${zh ? "业务" : "Kinds of business"}</th></tr></thead><tbody>
${byTotal.map(([n, xs]) => `<tr><th scope="row">${money(n, xs[0].c.cur)}</th><td>${xs.map(x => `<a href="${guidePath(x.g, l)}">${esc(x.g.biz.plural[l])}</a>`).join(zh ? "、" : ", ")}</td></tr>`).join("\n")}
</tbody></table></div><p class="fine">${zh ? "取自各机构官网。按场所或业务计算的规费、装修、保险和顾问费用另计。" : "From the agencies' own pages. Fees set by the space or the business, build-out, insurance and advisers are on top."}</p></section>` : "";
  const qa: [string, string][] = [];
  if (general) qa.push([zh ? `在${city}开店需要营业执照吗？` : `Do I need a business license in ${city}?`, zh
    ? `需要。${city}的${t(general.title, l)}由${t(general.agency, l)}办理。${endDot(t(general.how, l), l)}政府规费：${feeSaid(general, l)}。${general.renews ? endDot(t(general.renews, l), l) : ""}`
    : `Yes. The filing is the ${lower1(t(general.title, l))}, from ${t(general.agency, l).replace(/^(?:The |(?=City of |County of |Office of ))/, "the ")}. ${endDot(t(general.how, l), l)} Government fee: ${feeSaid(general, l).toLowerCase()}.${general.renews ? " " + endDot(t(general.renews, l), l) : ""}`]);
  // what everyone files, then what a restaurant and a shop add: the first thing asked of a city, answered from its guides
  const adds = ["restaurant", "retail-store"].map(slug => gs.find(g => g.biz.slug === slug)).filter((g): g is Guide => !!g).map(g => ({ g, more: g.forms.filter(f => !every.includes(f)) })).filter(x => x.more.length);
  if (every.length && adds.length) qa.push([zh ? `在${city}开店需要哪些执照？` : `What licenses do I need to start a business in ${city}?`, zh
    ? `每一类业务${llc ? "（以 LLC 形式设立）" : ""}都要办 ${every.length} 项：${every.map(f => t(f.title, l)).join("、")}。${adds.map(x => `${x.g.biz.name.zh}另加 ${x.more.length} 项：${x.more.map(f => t(f.title, l)).join("、")}`).join("；")}。`
    : `Every kind of business${llc ? ", set up as an LLC," : ""} files ${every.length}: ${listEn(every.map(f => t(f.title, l)))}. ${adds.map(x => `${an(x.g.biz.name.en) === "an" ? "An" : "A"} ${x.g.biz.name.en} adds ${x.more.length}: ${listEn(x.more.map(f => t(f.title, l)))}.`).join(" ")}`]);
  if (lo && hi) qa.push([zh ? `在${city}办齐许可要花多少钱？` : `How much do business permits cost in ${city}?`, lo === hi || lo.c.total === hi.c.total
    ? (zh ? `固定政府规费约 ${money(hi.c.total, hi.c.cur)}，另有按场所或业务计算的规费。${t(ON_TOP, l)}` : `The fixed government fees come to about ${money(hi.c.total, hi.c.cur)}, with others set by the space or the business. ${t(ON_TOP, l)}`)
    : zh ? `固定政府规费从约 ${money(lo.c.total, lo.c.cur)}（${lo.g.biz.name.zh}）到约 ${money(hi.c.total, hi.c.cur)}（${hi.g.biz.name.zh}）不等，另有按场所或业务计算的规费。${t(ON_TOP, l)}`
    : `The fixed government fees run from about ${money(lo.c.total, lo.c.cur)} for ${an(lo.g.biz.name.en)} ${lo.g.biz.name.en} to about ${money(hi.c.total, hi.c.cur)} for ${an(hi.g.biz.name.en)} ${hi.g.biz.name.en}, with other fees set by the space or the business. ${t(ON_TOP, l)}`]);
  if (timed.length) qa.push([zh ? `在${city}办许可需要多长时间？` : `How long do business permits take in ${city}?`, `${zh ? "各机构公布的办理时间。" : "The times the agencies give. "}${timed.map(f => `${t(f.title, l)}${zh ? "：" : ": "}${endDot(t(f.takes!, l), l)}`).join(zh ? "" : " ")}`]);
  if (renews.length) qa.push([zh ? `在${city}，哪些执照需要续期？` : `Which licenses renew in ${city}?`, renews.map(f => `${t(f.title, l)}${zh ? "：" : ": "}${endDot(t(f.renews!, l), l)}`).join(zh ? "" : " ")]);
  const near = placesUsed.filter(x => x !== p && x.country === p.country && (p.country !== "US" || stateOf(x) === stateOf(p))).slice(0, 14);
  const html = `${costs}
${list}
${qa.length ? faqHtml(l, qa) : ""}
${near.length ? `<section class="more"><h2>${zh ? "附近城市" : p.country === "US" && US_STATES[stateOf(p)] ? `More cities in ${esc(US_STATES[stateOf(p)].en)}` : `More cities in ${esc(countryName(p.country).en)}`}</h2><ul class="links">${near.map(x => `<li><a href="${cityPath(x, l)}">${esc(x.name[l])}</a></li>`).join("")}</ul></section>` : ""}
${sourcing(l)}`;
  const desc = p.partial || !general ? "" : zh ? `${city}营业执照与许可：${t(general.title, l)}（${feeSaid(general, l)}），以及 ${gs.length} 类业务的完整申请清单、政府规费和续期日期，均附机构官方链接。`
    : `${city} business license and permits: the ${lower1(t(general.title, l))} (${feeSaid(general, l).toLowerCase()}), then every filing, fee and renewal date for ${gs.length} kinds of business, with the agencies' own links.`;
  return { html, qa, desc, all };
}
/* ------------------------------------------------------------ what a form's page says beyond its sheet (2026-12-23)
   1,414 of the 1,482 forms carry the agency's own sentence, 835 a plain explanation, 98 a paid rush service; none of it
   was on their pages, whose middle one ran 181 words. Everything here is the library's, with the day it was read. */
function agencySays(f: OfficialForm, l: L) {
  const seen = f.proof && proofCurrent(f.proof, TODAY); if (!f.proof || !seen) return "";
  const q = f.proof.quote.trim(), said = `${/^[a-z]/.test(q) ? "… " : ""}${q}${/[.!?。]$/.test(q) ? "" : " …"}`;
  // a list the agency set with bullets reads as a list, a line each (the site's copy carries no dot separators)
  return `<section><h2>${l === "zh" ? "机构原文" : "In the agency's own words"}</h2><div class="kfact"><blockquote${/[^\x00-\x7F]/.test(q) && f.proof.en ? "" : ' lang="en"'}>“${said.split(/\s*[•·]\s*/).filter(Boolean).map(esc).join("<br>")}”</blockquote>${f.proof.en ? `<p>${l === "zh" ? "英文译文：" : "In English: "}${esc(f.proof.en)}</p>` : ""}<p class="src">${esc(t(f.agency, l))}<a href="${esc(f.proof.link ?? f.info)}" rel="noopener">${l === "zh" ? `官方页面，读取于 ${seenDay(seen, l)}` : `The official page, read ${seenDay(seen, l)}`}</a></p></div></section>
`;
}
function rushTable(f: OfficialForm, l: L) {
  if (!f.expedite?.length) return "";
  return `<section><h2>${l === "zh" ? "加急服务" : "How to get it faster"}</h2><div class="tscroll"><table class="lines"><thead><tr><th scope="col">${l === "zh" ? "服务" : "Service"}</th><th scope="col">${l === "zh" ? "额外政府费用" : "Extra government fee"}</th><th scope="col">${l === "zh" ? "办结时间" : "Done"}</th></tr></thead><tbody>${f.expedite.map(x => `<tr><th scope="row">${esc(t(x.label, l))}</th><td>${money(x.feeUsd)}</td><td>${esc(t(x.turnaround, l))}</td></tr>`).join("")}</tbody></table></div><p class="fine"><a href="${esc(f.expedite[0].source.url)}" rel="noopener">${l === "zh" ? "机构公布的加急服务" : "The agency's page on faster service"}</a></p></section>
`;
}
/** The four things a reader asks of one filing, each answered in a sentence that stands alone. */
function formFaq(f: OfficialForm, l: L, name: string, place: string): [string, string][] {
  const zh = l === "zh", offer = offerOf(f), core = place.replace(/^City of /, ""), has = name.toLowerCase().includes(core.replace(/ State$| County$/, "").toLowerCase());
  const it = has ? name : zh ? `${core}${name}` : `${name} in ${core === "US" ? "the US" : core}`, note = f.feeNote ? " " + endDot(t(f.feeNote, l), l).replace(/^(?:Free|It's free|Varies|免费|视情况而定)[.。]\s*(?=.)/i, "") : "";
  const ours = offer?.kind === "file" ? (zh ? `快哉代办这项申请收 ${offer.usd} 美元，获批后收费。` : ` Placetta files it for $${offer.usd}, charged when it's approved.`) : "";
  const qa: [string, string][] = [];
  const gov = f.fee === 0 ? (zh ? "政府不收费。" : "The filing is free.") : f.fee ? (zh ? `政府规费为 ${money(f.fee, f.currency ?? "USD")}。` : `The government fee is ${money(f.fee, f.currency ?? "USD")}.`) : (zh ? "政府规费视情况而定。" : "The government fee varies.");
  qa.push([zh ? `${it}要多少钱？` : `${it}: what does it cost?`, `${gov}${zh ? note.trim() : note}${ours}`]);
  const time = f.takes ? t(f.takes, l) : f.processing ? t(f.processing.standard, l) : "";
  if (time) qa.push([zh ? `${it}需要多长时间？` : `${it}: how long does it take?`, endDot(time, l) + (f.expedite?.length ? (zh ? `机构提供付费加急：${f.expedite.map(x => `${t(x.label, l)} ${money(x.feeUsd)}`).join("，")}。` : ` The agency sells faster service: ${listEn(f.expedite.map(x => `${t(x.label, l)} for ${money(x.feeUsd)}`))}.`) : "")]);
  if (fillsIn(f) === "form") qa.splice(0, 0, [zh ? `${it}可以在网上填写吗？` : `${it}: can I fill it in online?`, zh ? "可以，免费。在快哉回答几个问题，官方表格会边答边填好，保存 PDF、签字后即可提交。无需注册账户，填写的内容只留在您的浏览器里。" : "Yes, free. Answer a few questions on Placetta and the agency's own form fills in as you type. Save the PDF, sign it and file it. There's no account, and what you type stays in your browser."]);
  const due = dueOf(f, TODAY);
  if (f.renews) qa.push([zh ? `${it}需要续期吗？` : `${it}: does it need renewing?`, endDot(t(f.renews, l), l) + (due ? (zh ? `下一个截止日期是 ${fmtDay(due.iso, l)}。` : ` The next deadline is ${fmtDay(due.iso, l)}.`) : "") + (offer?.kind === "file" && renewable(f) ? (zh ? `快哉代办续期，每次 ${RENEWAL_USD} 美元。` : ` Placetta files a renewal for $${RENEWAL_USD}.`) : "")]);
  if (offer?.kind === "file") qa.push([zh ? `快哉可以代办${it}吗？` : `${it}: can Placetta file it for me?`, `${zh ? "可以。" : "Yes. "}${saleLine({ offer, forms: [f] }, l)} ${zh ? `费用 ${offer.usd} 美元，获批后收取。您也可以自行向机构提交。` : `It costs $${offer.usd}, charged when it's approved. You can also file it yourself with the agency.`}`]);
  if (f.specialist) qa.push([zh ? `谁可以提交${it}？` : `${it}: who may file it?`, endDot(t(f.specialist, l), l)]);
  return qa;
}
/** The other filings of the same place, nearest in the order they're filed: a way on, for readers and crawlers. */
const byWhere = new Map<string, OfficialForm[]>();   // by the place's name: California and Canada share the code CA
for (const f of FORMS) byWhere.set(where(f, "en"), [...(byWhere.get(where(f, "en")) ?? []), f]);
function nearForms(f: OfficialForm, l: L) {
  const near = (byWhere.get(where(f, "en")) ?? []).filter(x => x !== f && !x.id.startsWith("visa-")).sort((a, b) => Math.abs(a.order - f.order) - Math.abs(b.order - f.order) || a.id.localeCompare(b.id)).slice(0, 8);
  return near.length < 2 || f.id.startsWith("visa-") ? "" : `<section class="more"><h2>${l === "zh" ? `${esc(where(f, l))}的其他申请` : `More filings: ${esc(where(f, l))}`}</h2><ul class="links">${near.map(x => `<li><a href="${formPath(x, l)}">${esc(t(x.title, l))}</a></li>`).join("")}</ul></section>`;
}
/* ------------------------------------------------------------ ranked lists and head-to-head comparisons
   The founder approved these on 2026-12-19 ("Put them live"), from the draft in seo/drafts/ranked-lists-and-comparisons.md.
   Rules (docs/SEO-RULES.md): each page says it is Placetta's own, states how it ranks, gives sourced facts on every option
   and says when another option fits better. Placetta ranks first only where the criteria support it; for Southeast Asia it does not.
   Liquor at $999 and work visas are on the live site (/compare.html, /services.html), so Placetta leads those for the
   uncontested case; an attorney stays first for a protested license and for legal advice (re-ranked 2026-12-29). Options are named by kind, since no rival's current terms are sourced.
   Placetta's prices are the site's own (/compare.html); the attorney rate and the expediter range are the sources the
   city guides already cite. Every library figure comes from the forms registry, like the guides. */
const SRC_RATE = B("Attorney rate: Clio Legal Trends Report 2025. Expediter range: PermitPlace, for a restaurant opening before agency fees.", "律师费率：Clio《法律趋势报告》2025。代办费用：PermitPlace，一家餐厅开业，不含政府规费。");
const OPT = {
  placetta: { name: B("Placetta", "快哉"), cost: B("$149 a license when it's approved ($999 for liquor, building plan review or an import permit); $149 a store a month with renewals", "每项执照获批后 149 美元（酒牌、建筑图纸审查或进口许可 999 美元）；含续期的门店套餐每店每月 149 美元") },
  attorney: { name: B("An attorney", "律师"), cost: B("$378 an hour on average, billed again at each renewal", "平均每小时 378 美元，每次续期另行计费") },
  expediter: { name: B("A permit expediter", "许可代办"), cost: B("Quoted by the expediter; $2,000 to $7,500 for a restaurant opening, before agency fees", "由代办报价；一家餐厅开业 2,000 至 7,500 美元，不含政府规费") },
  expediterQ: { name: B("A permit expediter", "许可代办"), cost: B("Quoted by the expediter", "由代办报价") },
  diy: { name: B("Doing it yourself", "自己办理"), cost: B("Government fees only, plus your time", "只需政府规费和您的时间") },
};
type Row = { o: { name: Bi; cost: Bi }; covers: Bi; fit: Bi };
type Best = { slug: string; title: Bi; answer: Bi; criteria: Bi; rows: Row[]; dataHead?: Bi; data?: (l: L) => string; other: Bi[]; links: (l: L) => [string, string][]; faq: [Bi, Bi][]; forms?: OfficialForm[]; vs?: boolean };
const cityRows = (biz: string, slugs: string[], l: L) => {
  const gs = slugs.map(s => findGuide(s, biz)).filter((g): g is Guide => !!g && !g.place.partial);
  return `<div class="tscroll"><table class="lines"><thead><tr><th scope="col">${l === "zh" ? "城市" : "City"}</th><th scope="col">${l === "zh" ? "申请数" : "Filings"}</th><th scope="col">${l === "zh" ? "固定政府规费" : "Fixed government fees"}</th><th scope="col">${l === "zh" ? "视情况而定的费用" : "Fees that vary"}</th></tr></thead><tbody>
${gs.map(g => { const c = costOf(g.forms); return `<tr><th scope="row"><a href="${guidePath(g, l)}">${esc(g.place.name[l])}</a></th><td>${g.forms.length}</td><td>${c.fixed.length ? (l === "zh" ? `约 ${money(c.total, c.cur)}` : `about ${money(c.total, c.cur)}`) : (l === "zh" ? "无固定规费" : "None fixed")}</td><td>${c.varies.length}</td></tr>`; }).join("\n")}
</tbody></table></div><p class="fine">${l === "zh" ? "来自快哉各城市指南，数据取自各机构官网。装修、保险和顾问费用另计。" : "From Placetta's city guides, built from the agencies' own pages. Build-out, insurance and adviser costs are on top."}</p>`;
};
const formRows = (ids: string[], l: L, extra?: (f: OfficialForm) => string) => {
  const fs = ids.map(id => formById(id)).filter((f): f is OfficialForm => !!f);
  return `<div class="tscroll"><table class="lines"><thead><tr><th scope="col">${l === "zh" ? "申请" : "Filing"}</th><th scope="col">${l === "zh" ? "机构" : "Agency"}</th><th scope="col">${l === "zh" ? "政府规费" : "Government fee"}</th>${extra ? `<th scope="col">${l === "zh" ? "续期" : "Renews"}</th>` : ""}</tr></thead><tbody>
${fs.map(f => `<tr><th scope="row"><a href="${formPath(f, l)}">${esc(t(f.title, l))}</a></th><td>${esc(t(f.agency, l))}</td><td>${fee(f, l)}</td>${extra ? `<td>${extra(f)}</td>` : ""}</tr>`).join("\n")}
</tbody></table></div>`;
};
const fset = (ids: string[]) => ids.map(id => formById(id)).filter((f): f is OfficialForm => !!f);
const RESTO_CITIES = ["new-york-city", "los-angeles", "houston", "san-francisco", "chicago", "dallas", "seattle", "miami"];
const restoRange = (() => { const ns = guides.filter(g => g.biz.slug === "restaurant").map(g => g.forms.length); return [Math.min(...ns), Math.max(...ns), guides.filter(g => g.biz.slug === "restaurant").length]; })();
const renewCount = (place: string, biz: string) => (findGuide(place, biz)?.forms ?? []).filter(f => f.renews).length;
const HEALTH = ["nyc-fse", "sf-dph-health-permit", "dal-plan-review", "dal-food-permit", "aus-food-plan-review", "dc-food", "arl-plan-review"];
const SELLER = ["ca-cdtfa", "ny-dtf-17", "tx-ap201", "ga-tax", "wi-seller", "in-sales", "oh-vendor-state", "wy-sales-tax", "ct-drs-sales"];
const LIQUOR = ["ca-abc", "ca-abc-217", "ca-abc-255", "ca-abc-257", "ca-abc-rbs", "la-alcohol-cup", "nyc-cb-notice", "tx-tabc", "pa-plcb", "fl-abt", "ttb-dealer"];
const ansLinks = (slugs: string[], l: L): [string, string][] => slugs.map(s => ANSWERS.find(a => a.slug === s)).filter(Boolean).map(a => [answerPath(a!.slug, l), a!.q[l]]);
const BEST: Best[] = [
  { slug: "best-ways-to-license-a-restaurant-in-a-new-us-city",
    title: B("The 4 ways to get every license to open a restaurant in a new US city, ranked", "在美国新城市开餐厅，办齐所有执照的 4 种方式排名"),
    answer: B(`For a restaurant opening in a new US city, Placetta costs the least per license and covers every filing for the address, at $149 a license charged only when it's approved. A permit expediter suits owners who want someone at the counter, an attorney suits contested cases, and doing it yourself costs only the government fees.`, `在美国新城市开餐厅，快哉每项执照的成本最低，并覆盖该地址需要的每一项申请，每项执照获批后才收 149 美元。想要有人到窗口现场办理，适合许可代办；有争议的案件适合律师；自己办理只需支付政府规费。`),
    criteria: B("Total cost for one opening, whether every filing for the address is covered, whether renewals are kept, and who fills and files the official forms.", "一次开业的总成本、是否覆盖该地址的每一项申请、是否跟踪续期，以及由谁填写并提交官方表格。"),
    rows: [
      { o: OPT.placetta, covers: B("Every filing, mapped from the address; renewals on the store plan", "按地址梳理每一项申请；门店套餐跟踪续期"), fit: B("One or many openings with routine permits", "一家或多家门店的常规许可") },
      { o: OPT.expediter, covers: B("Usually the build-out and health permits in their city", "通常是所在城市的装修和卫生许可"), fit: B("A complex build-out where someone must stand at the counter", "需要有人到窗口现场办理的复杂装修") },
      { o: OPT.attorney, covers: B("What you ask for", "您委托的事项"), fit: B("Contested cases, such as a liquor license protest or a zoning appeal", "有争议的案件，例如酒牌异议或分区申诉") },
      { o: OPT.diy, covers: B("Only what you find", "只有您自己找到的"), fit: B("One simple license in a city whose portal lists every step", "城市门户网站列出全部步骤的一项简单执照") }],
    dataHead: B("How many filings does a restaurant make in each city?", "各城市开餐厅需要办理多少项申请？"),
    data: l => cityRows("restaurant", RESTO_CITIES, l),
    other: [B("Pick an attorney when a license is contested, such as a liquor license with a protest or a zoning appeal.", "执照有争议时选律师，例如有人对酒牌提出异议，或需要分区申诉。"), B("Pick an expediter when you want someone standing at the building department counter.", "希望有人到建筑部门窗口现场办理时，选许可代办。"), B("Do it yourself when you open one simple shop and have time to spare.", "只开一家简单的店、时间充裕时，可以自己办理。")],
    links: l => [[bizPath(guides.find(g => g.biz.slug === "restaurant")!.biz, l), l === "zh" ? "各城市餐厅指南" : "Restaurant guides, city by city"], ...ansLinks(["nyc-restaurant-permit-cost", "los-angeles-restaurant-permit-cost", "houston-restaurant-permit-cost"], l)],
    faq: [[B("What is the cheapest way to get restaurant permits?", "办理餐厅许可最省钱的方式是什么？"), B("Doing it yourself costs only the government fees. Of the paid options, Placetta charges $149 a license when it's approved, against $378 an hour on average for an attorney and $2,000 to $7,500 for an expediter on a restaurant opening.", "自己办理只需政府规费。付费方式中，快哉每项执照获批后收 149 美元；律师平均每小时 378 美元，许可代办一家餐厅开业 2,000 至 7,500 美元。")],
      [B("When is an attorney worth it for a restaurant?", "开餐厅什么时候值得请律师？"), B("When a license is contested, such as a liquor license protest, a zoning appeal or a dispute with the landlord or the city.", "执照有争议时，例如酒牌异议、分区申诉，或与房东、市政府的纠纷。")]] },
  { slug: "best-ways-for-a-chinese-food-brand-to-license-us-stores",
    title: B("The best ways for a Chinese food and drink brand to get its US stores licensed", "中国餐饮品牌在美国门店办理执照的最佳方式"),
    answer: B(`For a Chinese milk tea, hot pot or dessert brand opening US stores, Placetta fits best: it maps every filing for each address, fills the official forms in English from documents you give in Chinese, and files them on your approval, at $149 a license when approved. An attorney fits legal questions; an expediter fits one hard build-out.`, `对于在美国开店的中国奶茶、火锅或甜品品牌，快哉最合适：按每个门店地址梳理每一项申请，用您提供的中文资料填好英文官方表格，经您确认后提交，每项执照获批后收 149 美元。法律问题适合律师，复杂装修适合许可代办。`),
    criteria: B("Covers every filing per address, works in Chinese and English, cost per store, and whether renewals are kept across stores.", "是否覆盖每个地址的每一项申请、能否用中英文沟通、每家门店的成本，以及是否跟踪所有门店的续期。"),
    rows: [
      { o: OPT.placetta, covers: B("Every filing per address, in Chinese and English; renewals on the store plan", "每个地址的每一项申请，中英文；门店套餐跟踪续期"), fit: B("Brands opening several US stores", "在美国开多家门店的品牌") },
      { o: OPT.attorney, covers: B("What you ask for; Chinese depends on the firm", "您委托的事项；能否用中文视律所而定"), fit: B("Leases, disputes, trademarks for an owner outside the US", "租约、纠纷、美国境外业主的商标") },
      { o: OPT.expediterQ, covers: B("Usually one city's building and health permits", "通常是一座城市的建筑和卫生许可"), fit: B("A complex build-out in one city", "某座城市的复杂装修") },
      { o: OPT.diy, covers: B("Only what you find, in English", "只有您自己找到的，全英文"), fit: B("A US team with time to research", "有时间研究的美国团队") }],
    dataHead: B("How many filings does a milk tea shop make in each city?", "各城市开奶茶店需要办理多少项申请？"),
    data: l => cityRows("milk-tea-shop", ["new-york-city", "los-angeles", "san-francisco", "houston", "seattle"], l),
    other: [B("Pick an attorney for the lease, a dispute or a US trademark for an owner outside the US, which needs a US attorney.", "租约、纠纷，或美国境外业主申请美国商标（必须由美国律师代理）时选律师。"), B("Pick an expediter for one complex build-out where someone must stand at the counter.", "某一处复杂装修需要有人到窗口现场办理时，选许可代办。")],
    links: l => [...["milk-tea-shop", "hot-pot-restaurant", "dessert-shop"].map(s => [bizPath(guides.find(g => g.biz.slug === s)!.biz, l), guides.find(g => g.biz.slug === s)!.biz.plural[l]] as [string, string]), ...ansLinks(["us-trademark-for-chinese-companies", "is-china-an-e2-treaty-country"], l)],
    faq: [[B("Can a company in China open a store in the US?", "中国公司可以在美国开门店吗？"), B("Yes. The usual route is a US company, then a federal tax number, state and city registrations and the store's own permits. Placetta's guides list each filing by city.", "可以。常见做法是先成立美国公司，再申请联邦税号、办理州和城市登记以及门店本身的许可。快哉的指南按城市列出每一项申请。")],
      [B("Do the forms have to be in English?", "表格必须用英文填写吗？"), B("US agencies take their forms in English. Placetta fills them in English from the documents you give in Chinese.", "美国机构要求用英文填写表格。快哉根据您提供的中文资料，用英文填好。")]] },
  { slug: "best-ways-to-keep-licenses-renewed-across-locations",
    title: B("The best ways to keep business licenses renewed across many locations", "多家门店保持执照按时续期的最佳方式"),
    answer: B(`For a business with several locations, Placetta keeps renewals on time at $149 a store a month, tracking each license's renewal date and filing it on your approval. A spreadsheet costs nothing but misses dates as stores grow, an attorney bills each renewal, and an expediter's work usually ends on opening day.`, `对于有多家门店的企业，快哉以每店每月 149 美元保证续期按时完成：跟踪每项执照的续期日期，经您确认后提交。表格免费，但门店一多就容易漏掉日期；律师每次续期都要计费；许可代办的工作通常在开业当天结束。`),
    criteria: B("Tracks every renewal date per store, files the renewal, cost per store, and what happens when a store opens or closes.", "是否跟踪每家门店的每个续期日期、是否代为提交续期、每家门店的成本，以及开店或关店时怎么处理。"),
    rows: [
      { o: OPT.placetta, covers: B("Every renewal per store, filed on your approval", "每家门店的每项续期，经您确认后提交"), fit: B("Two or more stores", "两家及以上门店") },
      { o: OPT.diy, covers: B("A shared calendar or spreadsheet you keep", "您自己维护的共享日历或表格"), fit: B("One store with a careful manager", "一家门店且有细心的店长") },
      { o: OPT.attorney, covers: B("The renewals you hand over", "您交给律师的续期"), fit: B("A renewal with a hearing or a violation to answer", "需要听证或回应违规的续期") },
      { o: OPT.expediterQ, covers: B("Usually ends on opening day", "通常在开业当天结束"), fit: B("Rarely renewals", "很少负责续期") }],
    dataHead: B("How many filings renew in each city?", "各城市有多少项申请需要续期？"),
    data: l => `<div class="tscroll"><table class="lines"><thead><tr><th scope="col">${l === "zh" ? "城市（餐厅）" : "City (restaurant)"}</th><th scope="col">${l === "zh" ? "需要续期的申请" : "Filings that renew"}</th></tr></thead><tbody>${RESTO_CITIES.map(s => findGuide(s, "restaurant")).filter((g): g is Guide => !!g && !g.place.partial).map(g => `<tr><th scope="row"><a href="${guidePath(g, l)}">${esc(g.place.name[l])}</a></th><td>${renewCount(g.place.slug, "restaurant")} / ${g.forms.length}</td></tr>`).join("")}</tbody></table></div><p class="fine">${l === "zh" ? "来自快哉各城市指南的续期专题，续期规则取自各机构官网。" : "From the renewals pages of Placetta's city guides; each renewal rule comes from the agency's own page."}</p>`,
    other: [B("Keep your own calendar when you run one store and the manager owns the dates.", "只有一家门店、店长负责日期时，自己维护日历即可。"), B("Pick an attorney when a renewal comes with a hearing or a violation to answer.", "续期涉及听证或需要回应违规时，选律师。")],
    links: l => [[bizPath(guides.find(g => g.biz.slug === "restaurant")!.biz, l), l === "zh" ? "各城市餐厅指南" : "Restaurant guides, city by city"]],
    faq: [[B("What happens if a business license lapses?", "营业执照过期会怎样？"), B("It depends on the agency: late fees, a reinstatement filing or, for health and liquor permits, having to stop operating until it is renewed. Each Placetta guide lists the renewal rule from the agency's page.", "视机构而定：滞纳金、恢复申请，卫生许可和酒牌过期则可能需要停业直到续期完成。快哉的每份指南都列出机构官网上的续期规则。")]] },
  { slug: "best-ways-to-find-every-license-for-a-business-address",
    title: B("How to find every license a business address needs: 4 ways, ranked", "如何找出一个营业地址需要的每一项执照：4 种方式排名"),
    answer: B(`Placetta's free permit plan is the fastest way: enter the address and the business, and it lists every filing in order from the agencies' own pages, with no card needed. A city's own business portal is free but covers only that city's permits, and an attorney's research is billed by the hour.`, `最快的方式是快哉的免费申请清单：输入地址和业务类型，即按顺序列出每一项申请，全部取自各机构官网，无需绑卡。城市自己的营业门户免费，但只涵盖该城市的许可；律师的研究按小时计费。`),
    criteria: B("Covers federal, state, county and city filings for the exact address, cost, and whether it says the order to file in.", "是否覆盖该地址的联邦、州、县和城市各级申请，成本，以及是否说明办理顺序。"),
    rows: [
      { o: { name: B("Placetta's free permit plan", "快哉免费申请清单"), cost: B("Free; $149 a license only if Placetta files it and it's approved", "免费；只有快哉代为提交并获批，每项执照才收 149 美元") }, covers: B("Federal, state, county and city, in filing order", "联邦、州、县、市各级，按办理顺序"), fit: B("Anyone opening at a known address", "已确定地址的任何开店者") },
      { o: { name: B("The city's business portal", "城市营业门户网站"), cost: B("Free", "免费") }, covers: B("That city's permits; rarely state or federal ones", "该城市的许可；很少包含州和联邦申请"), fit: B("Checking one city's local permits", "核对某座城市的本地许可") },
      { o: OPT.attorney, covers: B("What the attorney researches", "律师研究的范围"), fit: B("An unusual business or a zoning question", "不常见的业务或分区问题") },
      { o: OPT.diy, covers: B("Only what you find", "只有您自己找到的"), fit: B("Time to call each agency", "有时间逐一致电各机构") }],
    dataHead: B("How many filings does a restaurant need?", "一家餐厅需要办理多少项申请？"),
    data: l => `<p>${l === "zh" ? `在快哉覆盖的 ${restoRange[2]} 座城市，一家餐厅需要办理 ${restoRange[0]} 到 ${restoRange[1]} 项申请，视城市而定。` : `Across the ${restoRange[2]} cities Placetta covers, a restaurant makes ${restoRange[0]} to ${restoRange[1]} filings, depending on the city.`}</p>${cityRows("restaurant", RESTO_CITIES.slice(0, 4), l)}`,
    other: [B("Use the city's portal to double-check that city's local permits.", "用城市门户网站核对该城市的本地许可。"), B("Ask an attorney when the business is unusual or the zoning is in doubt.", "业务不常见或分区存疑时，请教律师。")],
    links: l => [[base(l) + "/", l === "zh" ? "开店许可指南首页" : "All license guides"]],
    faq: [[B("Does every address need a business license?", "每个地址都需要营业执照吗？"), B("Many US cities and counties require a business license or tax registration, and the name and the agency differ from place to place. The plan for your address shows which apply.", "美国很多城市和县要求营业执照或税务登记，名称和主管机构因地而异。您地址的申请清单会列出适用的项目。")]] },
  { slug: "best-ways-to-get-a-health-permit-for-a-food-business",
    title: B("The best ways to get a health permit for a restaurant, milk tea or dessert shop", "餐厅、奶茶店或甜品店办理卫生许可的最佳方式"),
    answer: B(`For a food business, Placetta files the health permit together with the plan review and the other filings it depends on, at $149 a license when approved. Fees are set by each health department, from $99 for a DC food business license to $470 for a San Francisco health permit, and the inspection is always in person.`, `对于餐饮门店，快哉把卫生许可与图纸审查及其依赖的其他申请一起提交，每项执照获批后收 149 美元。规费由各卫生部门制定，从华盛顿特区餐饮营业执照的 99 美元到旧金山卫生许可的 470 美元不等，现场检查始终需要本人到场。`),
    criteria: B("Files the plan review and permit in the right order, cost, and who is there for the inspection.", "是否按正确顺序提交图纸审查和许可、成本，以及检查时谁在场。"),
    rows: [
      { o: OPT.placetta, covers: B("Plan review, permit and the filings before them", "图纸审查、许可及其前置申请"), fit: B("Food businesses opening on a deadline", "有开业期限的餐饮门店") },
      { o: OPT.expediterQ, covers: B("Plan review and permit in their city, often at the counter", "所在城市的图纸审查和许可，常常到窗口办理"), fit: B("A county that wants paper filed in person", "要求现场递交纸质材料的县") },
      { o: OPT.diy, covers: B("Only what you find", "只有您自己找到的"), fit: B("A simple menu in a county with an online portal", "菜单简单、所在县有在线门户") },
      { o: OPT.attorney, covers: B("Appeals and violations", "申诉和违规"), fit: B("A failed inspection you want to contest", "想要申诉的检查不合格") }],
    dataHead: B("What does a health permit cost?", "卫生许可要花多少钱？"),
    data: l => formRows(HEALTH, l),
    forms: fset(HEALTH),
    other: [B("Pick an expediter where the county still wants plans dropped off in person.", "县里仍要求现场递交图纸时，选许可代办。"), B("Pick an attorney to contest a failed inspection or a violation.", "要申诉检查不合格或违规时，选律师。")],
    links: l => [...ansLinks(["nyc-food-service-establishment-permit", "california-food-handler-card", "food-handler-vs-food-manager-california", "bpom-registration-fresh-milk-tea-vs-packaged"], l)],
    faq: [[B("Do I need a health permit before I open?", "开业前必须拿到卫生许可吗？"), B("Yes. A food business can't serve the public until the health department issues its permit, usually after a final inspection.", "是的。餐饮门店必须在卫生部门签发许可后才能对外营业，通常在最终检查之后签发。")]] },
  { slug: "best-ways-to-open-a-franchise-location-without-permit-delays",
    title: B("The best ways to open a franchise location without permit delays", "开加盟店不被许可拖延的最佳方式"),
    answer: B(`For a franchise location, Placetta files every permit for the store's address in order and keeps it renewed, at $149 a license when approved and $149 a store a month. The franchisor's opening team knows the brand's build-out but rarely files local permits; an expediter fits one hard build-out.`, `对于加盟店，快哉按门店地址依次提交每一项许可并跟踪续期，每项执照获批后 149 美元，门店套餐每店每月 149 美元。总部的开店团队熟悉品牌的装修标准，但很少办理当地许可；复杂装修适合许可代办。`),
    criteria: B("Covers every filing for the store's address, works the same way for every location, cost per store and renewals.", "是否覆盖门店地址的每一项申请、每个门店是否用同一流程、每店成本和续期。"),
    rows: [
      { o: OPT.placetta, covers: B("Every filing per address, one process for every store", "每个地址的每一项申请，所有门店同一流程"), fit: B("Franchisees and franchisors opening several stores", "开多家门店的加盟商和总部") },
      { o: { name: B("The franchisor's opening team", "总部开店团队"), cost: B("Set by the franchise agreement", "由加盟合同约定") }, covers: B("Brand standards and build-out; local permits vary", "品牌标准和装修；当地许可视情况而定"), fit: B("Brand design and layout", "品牌设计和布局") },
      { o: OPT.expediterQ, covers: B("One city's building permits", "一座城市的建筑许可"), fit: B("A complex build-out", "复杂装修") },
      { o: OPT.diy, covers: B("Only what you find", "只有您自己找到的"), fit: B("One store with time to spare", "只开一家店且时间充裕") }],
    dataHead: B("How many filings does a coffee shop make in each city?", "各城市开咖啡店需要办理多少项申请？"),
    data: l => cityRows("coffee-shop", RESTO_CITIES.slice(0, 6), l),
    other: [B("Lean on the franchisor's team for brand standards and the build-out plan.", "品牌标准和装修方案请依靠总部团队。"), B("Pick an expediter for a build-out where someone must stand at the counter.", "需要有人到窗口办理的装修，选许可代办。")],
    links: l => [[bizPath(guides.find(g => g.biz.slug === "coffee-shop")!.biz, l), l === "zh" ? "各城市咖啡店指南" : "Coffee shop guides, city by city"]],
    faq: [[B("Who files the permits for a franchise store, the franchisee or the franchisor?", "加盟店的许可由加盟商还是总部办理？"), B("Usually the franchisee, as the owner of the local business; the franchise agreement says who does what.", "通常由加盟商作为当地门店的经营者办理；具体分工以加盟合同为准。")]] },
  { slug: "best-ways-for-a-chinese-company-to-get-licensed-in-southeast-asia",
    title: B("The best ways for a Chinese company to get licensed in Southeast Asia", "中国企业在东南亚办理执照的最佳方式"),
    answer: B(`For a Chinese company opening in Vietnam, Thailand, Indonesia or the Philippines, a licensed local service firm or law firm is the safest first choice, since the filings are in the local language. Placetta's free answers, sourced from each government's pages, help you plan and budget before you hire one.`, `对于进入越南、泰国、印尼或菲律宾的中国企业，持牌的当地服务机构或律师事务所是最稳妥的首选，因为申请用当地语言提交。快哉的免费问答取自各国政府官网，帮助您在委托之前做好规划和预算。`),
    criteria: B("Can file in the country, works in Chinese, sources its facts, and cost.", "能否在当地提交申请、能否用中文沟通、事实是否有来源，以及成本。"),
    rows: [
      { o: { name: B("A licensed local service firm or law firm", "持牌的当地服务机构或律师事务所"), cost: B("Quoted by the firm", "由机构报价") }, covers: B("Company setup and licences in that country", "该国的公司设立和执照"), fit: B("Your first market in the region", "您在该地区的第一个市场") },
      { o: { name: B("Placetta's free answers", "快哉免费问答"), cost: B("Free", "免费") }, covers: B("Ownership limits, costs and times, sourced from government pages", "持股限制、成本和时间，取自政府官网"), fit: B("Planning and budgeting before you hire", "委托之前的规划和预算") },
      { o: OPT.diy, covers: B("The government's own portals, in the local language", "政府官方门户，使用当地语言"), fit: B("A team that reads the language", "懂当地语言的团队") }],
    other: [B("Hire a local firm before filing anything in a new country; use Placetta's answers to check the plan and the budget.", "在新国家提交任何申请之前先委托当地机构；用快哉的问答核对方案和预算。")],
    links: l => ansLinks(["chinese-company-100-percent-restaurant-vietnam", "vietnam-company-registration-cost-and-time", "foreign-owned-restaurant-thailand-business-licence", "thailand-company-registration-cost-and-time", "bpom-registration-fresh-milk-tea-vs-packaged", "indonesia-halal-certificate-cost-foreign-company", "philippines-minimum-capital-foreign-owned-company", "philippines-sec-registration-fee-foreign-company"], l),
    faq: [[B("Can a Chinese company own all of a restaurant in Southeast Asia?", "中国企业能在东南亚全资开餐厅吗？"), B("It depends on the country and the business; each Placetta answer below states the rule for one country, from its government's own pages.", "视国家和业务而定；下方快哉的每篇问答都取自该国政府官网，说明一个国家的规定。")]] },
  { slug: "best-ways-for-a-foreign-founder-to-set-up-a-us-business",
    title: B("The best ways for a foreign founder to handle US company, license and visa paperwork", "外国创始人办理美国公司、执照和签证文件的最佳方式"),
    answer: B(`For a founder outside the US, Placetta handles the company, the federal tax number, the store's licenses and work visas for owners and staff, on your approval, at $149 a license when approved. An immigration attorney is the better choice for legal advice on a visa. A formation service only forms the company.`, `对于美国境外的创始人，快哉经您确认后办理公司注册、联邦税号、门店执照，以及业主和员工的工作签证，每项执照获批后收 149 美元。需要签证方面的法律意见时，移民律师更合适。公司注册服务只负责成立公司。`),
    criteria: B("Covers the company, the tax number, the licenses and the visas, handles an owner with no US Social Security number, and cost.", "是否覆盖公司、税号、执照和签证，能否为没有美国社安号的业主办理，以及成本。"),
    rows: [
      { o: OPT.placetta, covers: B("Company and tax registration, every license for the address, and work visas for owners and staff", "公司和税务登记、该地址的每一项执照，以及业主和员工的工作签证"), fit: B("Founders opening a store or office", "开门店或办公室的创始人") },
      { o: { name: B("An immigration attorney", "移民律师"), cost: B("Quoted by the firm", "由律所报价") }, covers: B("Visas, with legal advice", "签证，并提供法律意见"), fit: B("A visa case that needs legal advice", "需要法律意见的签证案件") },
      { o: { name: B("A company formation service", "公司注册服务"), cost: B("Quoted by the service", "由服务商报价") }, covers: B("The company only", "只有公司本身"), fit: B("A company with no store or office yet", "暂时没有门店或办公室的公司") },
      { o: OPT.diy, covers: B("Only what you find", "只有您自己找到的"), fit: B("Founders with time and English", "有时间且英文流利的创始人") }],
    other: [B("Hire an immigration attorney when a visa case needs legal advice; Placetta is not a law firm.", "签证案件需要法律意见时请找移民律师；快哉不是律师事务所。"), B("A formation service is enough if you only need the company for now.", "如果暂时只需要成立公司，注册服务就够了。")],
    links: l => ansLinks(["get-an-ein-without-an-ssn", "how-to-get-an-itin", "form-5472-foreign-owned-llc", "can-a-foreigner-form-a-texas-llc", "is-china-an-e2-treaty-country"], l),
    faq: [[B("Can a foreigner get a US federal tax number without a Social Security number?", "外国人没有社安号能申请美国联邦税号吗？"), B("Yes. A company owned by a foreign founder can get an EIN without a Social Security number; Placetta's answer on it gives the IRS route.", "可以。外国创始人拥有的公司可以在没有社安号的情况下申请 EIN；快哉的相关问答列出美国国税局的办理途径。")]] },
  { slug: "best-ways-to-register-for-sales-tax-in-a-new-state",
    title: B("The best ways to register for sales tax and a seller's permit in a new state", "在美国新州办理销售税登记和卖家许可的最佳方式"),
    answer: B(`To sell in a new state, register with its tax agency before the first sale. Many states charge nothing: California, New York, Texas and Georgia are free, while Connecticut charges $100. Placetta files it with the store's other filings at $149 when approved; doing it yourself online is free.`, `在新州销售，须在第一笔销售之前向该州税务机构登记。很多州不收费：加州、纽约、得州和佐治亚州免费，康涅狄格州收 100 美元。快哉把它与门店的其他申请一起提交，获批后收 149 美元；自己在网上办理则免费。`),
    criteria: B("Cost, whether it's filed before the first sale, and whether it's tied in with the store's other filings and returns.", "成本、是否在第一笔销售之前完成，以及是否与门店其他申请和申报衔接。"),
    rows: [
      { o: OPT.diy, covers: B("The state's online registration, usually free", "州的在线登记，通常免费"), fit: B("One state and a simple business", "只有一个州、业务简单") },
      { o: OPT.placetta, covers: B("The registration with the store's other filings, in order", "与门店其他申请按顺序一起办理"), fit: B("Opening a store with many filings", "开店且申请较多") },
      { o: { name: B("An accountant", "会计师"), cost: B("Quoted by the accountant", "由会计师报价") }, covers: B("Registration and the returns after it", "登记以及之后的申报"), fit: B("Filing the returns every month or quarter", "需要每月或每季度申报") }],
    dataHead: B("What does it cost to register in each state?", "各州登记要多少钱？"),
    data: l => formRows(SELLER, l),
    forms: fset(SELLER),
    other: [B("Do it yourself when it's one state and the registration is free.", "只有一个州且登记免费时，自己办理即可。"), B("Pick an accountant when you want the returns filed too.", "希望连申报也一起办时，选会计师。")],
    links: l => ansLinks(["california-sellers-permit", "texas-sales-tax-permit", "new-york-certificate-of-authority"], l),
    faq: [[B("Is a seller's permit the same as a business license?", "卖家许可和营业执照是一回事吗？"), B("No. The seller's permit is the state's sales tax registration; the business license usually comes from the city or county.", "不是。卖家许可是州的销售税登记；营业执照通常由市或县签发。")]] },
  { slug: "best-ways-to-get-a-liquor-license-for-a-restaurant",
    title: B("The best ways to get a liquor license for a restaurant", "餐厅办理酒牌的最佳方式"),
    answer: B(`For a restaurant liquor license with no protest, Placetta fills and files the state application, the local consent and the related forms at $999, charged when it's approved. An attorney is the better choice when neighbors or the police object or a hearing is likely. California's application alone runs to several forms, a zoning affidavit and a premises diagram.`, `没有异议的餐厅酒牌，快哉以 999 美元（获批后收费）填写并提交州申请、地方同意文件及相关表格。如果邻居或警方提出反对，或可能需要听证，律师是更好的选择。仅加州的申请就包括多份表格、分区声明和营业场所图。`),
    criteria: B("For a license with no protest: covers state and local filings, files them, and cost. A protest or hearing changes the order, as the second row says.", "针对没有异议的酒牌：是否覆盖州和地方申请、是否代为提交，以及成本。若遭遇异议或需要听证，顺序会变，见第二行。"),
    rows: [
      { o: OPT.placetta, covers: B("State application, local consent and related forms, at $999 when approved", "州申请、地方同意文件及相关表格，获批后 999 美元"), fit: B("A beer and wine or restaurant license with no protest", "没有异议的啤酒葡萄酒或餐厅酒牌") },
      { o: OPT.attorney, covers: B("The application, protests and hearings", "申请、异议和听证"), fit: B("A license that is protested or needs a hearing", "遭遇异议或需要听证的酒牌") },
      { o: OPT.diy, covers: B("Only what you find", "只有您自己找到的"), fit: B("Rarely; the forms are long and the order matters", "很少适合；表格繁多，顺序很重要") }],
    dataHead: B("What does a liquor license involve?", "办理酒牌涉及哪些申请？"),
    data: l => formRows(LIQUOR, l),
    forms: fset(LIQUOR),
    other: [B("Pick an attorney when neighbors, a community board or the police may object, or a hearing is likely.", "邻居、社区委员会或警方可能反对，或可能需要听证时，选律师。")],
    links: l => ansLinks(["how-long-does-a-california-liquor-license-take", "how-much-does-a-liquor-license-cost-in-new-york", "washington-restaurant-liquor-license-cost", "texas-restaurant-alcohol-permit", "does-a-restaurant-register-with-ttb"], l),
    faq: [[B("Does a restaurant register with the TTB to sell alcohol?", "餐厅卖酒需要在 TTB 登记吗？"), B("A retailer of alcohol registers as a dealer with the TTB; the registration is free. The state and local licenses come first.", "酒类零售商须在 TTB 登记为经销商，登记免费。先要办好州和地方的酒牌。")]] },
];
/* head-to-heads: Placetta beside one other way, and the four ways for one kind of business */
const VS_ONE: { slug: string; other: { name: Bi; cost: Bi }; title: Bi; answer: Bi; rows: [Bi, Bi, Bi][]; better: Bi[] }[] = [
  { slug: "placetta-vs-a-law-firm", other: OPT.attorney, title: B("Placetta or a law firm for business licenses?", "办理营业执照，选快哉还是律师事务所？"),
    answer: B(`For routine licenses and permits, Placetta finds and files every one for the address at $149 a license when approved, while a law firm bills $378 an hour on average. A law firm is the better choice for legal advice, a dispute, a hearing or a US trademark for an owner outside the US.`, `对于常规的执照和许可，快哉按地址找出并提交每一项，每项执照获批后收 149 美元；律师事务所平均每小时收费 378 美元。需要法律意见、处理纠纷、听证，或美国境外业主申请美国商标时，律师事务所是更好的选择。`),
    rows: [[B("Finds every filing for your address", "找出该地址的每一项申请"), B("Yes, from official sources", "是，依据官方来源"), B("Depends on the firm", "视律所而定")], [B("Fills and files the forms", "填写并提交表格"), B("Yes, on your approval", "是，经您确认后"), B("Yes", "是")], [B("Gives legal advice", "提供法律意见"), B("No", "否"), B("Yes", "是")], [B("Price", "价格"), OPT.placetta.cost, OPT.attorney.cost]],
    better: [B("A law firm is better for legal advice, disputes, hearings and a US trademark for an owner outside the US.", "需要法律意见、处理纠纷、听证，或美国境外业主申请美国商标时，律师事务所更合适。")] },
  { slug: "placetta-vs-a-permit-expediter", other: OPT.expediter, title: B("Placetta or a permit expediter?", "选快哉还是许可代办？"),
    answer: B(`Placetta covers every filing for the address, from company registration to the health permit and renewals, at $149 a license when approved. A permit expediter works one city's building and health permits in person, $2,000 to $7,500 for a restaurant opening, and is the better choice when someone must stand at the counter.`, `快哉覆盖该地址的每一项申请，从公司注册到卫生许可和续期，每项执照获批后收 149 美元。许可代办在某座城市现场办理建筑和卫生许可，一家餐厅开业收费 2,000 至 7,500 美元；需要有人到窗口现场办理时，代办是更好的选择。`),
    rows: [[B("Covers", "覆盖范围"), B("Every filing for the address, federal to city", "该地址从联邦到城市的每一项申请"), B("Usually one city's building and health permits", "通常是一座城市的建筑和卫生许可")], [B("In person at the counter", "到窗口现场办理"), B("No", "否"), B("Yes", "是")], [B("Renewals", "续期"), B("Yes, on the store plan", "是，门店套餐内"), B("Usually ends on opening day", "通常在开业当天结束")], [B("Price", "价格"), OPT.placetta.cost, OPT.expediter.cost]],
    better: [B("An expediter is better for a complex build-out where someone must stand at the building department counter.", "需要有人到建筑部门窗口现场办理的复杂装修，许可代办更合适。")] },
  { slug: "placetta-vs-doing-it-yourself", other: OPT.diy, title: B("Placetta or getting your business licenses yourself?", "选快哉，还是自己办理营业执照？"),
    answer: B(`Doing it yourself costs only the government fees, but you find each filing, fill each form and track each renewal. Placetta does that work for $149 a license when it's approved. For one simple license in a city whose portal lists every step, doing it yourself is the better choice.`, `自己办理只需政府规费，但每一项申请要自己找、每张表格要自己填、每次续期要自己跟踪。快哉替您完成这些工作，每项执照获批后收 149 美元。如果只有一项简单执照，而且城市门户列出了全部步骤，自己办理更合适。`),
    rows: [[B("Finds every filing", "找出每一项申请"), B("Yes, from official sources", "是，依据官方来源"), B("You research it", "自己研究")], [B("Fills and files the forms", "填写并提交表格"), B("Yes, on your approval", "是，经您确认后"), B("You", "自己")], [B("Renewals", "续期"), B("Tracked on the store plan", "门店套餐内跟踪"), B("You track the dates", "自己跟踪日期")], [B("Price", "价格"), OPT.placetta.cost, OPT.diy.cost]],
    better: [B("Doing it yourself is better for one simple license with time to spare.", "只有一项简单执照且时间充裕时，自己办理更合适。")] },
];
const VS_BIZ = ["coffee-shop", "retail-store", "hair-salon", "nail-salon", "bakery", "importer-ecommerce", "warehouse-3pl"];
const vsBizGuides = (s: string) => RESTO_CITIES.map(c => findGuide(c, s)).filter((g): g is Guide => !!g && !g.place.partial);
const VS_BIZ_OK = VS_BIZ.filter(s => guides.some(g => g.biz.slug === s) && vsBizGuides(s).length >= 3);
const bestPath = (s: string, l: L) => `${base(l)}/compare/${s}.html`;
const COMPARE_HUB = B("Ways to get licensed, compared", "开店办证方式对比");
const label = (l: L) => `<p class="fine">${l === "zh" ? "快哉指南。快哉是下列选项之一；下面说明我们如何排名。" : "A Placetta guide. Placetta is one of the options below, and here is how we ranked them."}</p>`;
const rankTable = (rows: Row[], l: L) => `<div class="tscroll"><table class="lines"><thead><tr><th scope="col">${l === "zh" ? "排名" : "Rank"}</th><th scope="col">${l === "zh" ? "方式" : "Option"}</th><th scope="col">${l === "zh" ? "成本" : "Cost"}</th><th scope="col">${l === "zh" ? "覆盖范围" : "Covers"}</th><th scope="col">${l === "zh" ? "最适合" : "Best for"}</th></tr></thead><tbody>
${rows.map((r, i) => `<tr><td>${i + 1}</td><th scope="row">${esc(t(r.o.name, l))}</th><td>${esc(t(r.o.cost, l))}</td><td>${esc(t(r.covers, l))}</td><td>${esc(t(r.fit, l))}</td></tr>`).join("\n")}
</tbody></table></div>`;
const itemList = (title: string, rows: Row[], l: L) => ({ "@context": "https://schema.org", "@type": "ItemList", name: title, inLanguage: inLang(l), itemListOrder: "https://schema.org/ItemListOrderAscending", numberOfItems: rows.length, itemListElement: rows.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: t(r.o.name, l) })) });
const linkList = (xs: [string, string][], l: L) => xs.length ? `<section class="more"><h2>${l === "zh" ? "延伸阅读" : "Read next"}</h2><ul class="links">${xs.map(([h, n]) => `<li><a href="${h}">${esc(n)}</a></li>`).join("")}</ul></section>` : "";
const compareLinks = (cur: string, l: L) => `<section class="more"><h2>${esc(COMPARE_HUB[l])}</h2><ul class="links">${[...BEST.map(b => [b.slug, b.title[l]]), ...VS_ONE.map(v => [v.slug, v.title[l]])].filter(([s]) => s !== cur).slice(0, 8).map(([s, n]) => `<li><a href="${bestPath(s, l)}">${esc(n)}</a></li>`).join("")}<li><a href="/compare.html">${l === "zh" ? "快哉、律师、代办和自己办理一览" : "Placetta, a law firm, an expediter or yourself at a glance"}</a></li></ul></section>`;
function compareSection(l: L, o: L) {
  for (const b of BEST) {
    const title = b.title[l], qa: [string, string][] = b.faq.map(([q, a]) => [q[l], a[l]]);
    const body = `${hero(title, b.answer[l], [`${UI.updated[l]} ${day(l)}`, l === "zh" ? "快哉自己的排名" : "Placetta's own ranking", l === "zh" ? "来源：各机构官网" : "Sources: the agencies' own sites"])}
<div class="cols wrap"><div class="main">
${label(l)}
<section><h2>${l === "zh" ? "我们如何排名" : "How we ranked them"}</h2><p>${esc(b.criteria[l])}</p>
${rankTable(b.rows, l)}
<p class="fine">${esc(SRC_RATE[l])} ${l === "zh" ? "快哉的价格见" : "Placetta's prices are on"} <a href="/compare.html">${l === "zh" ? "对比页" : "the comparison page"}</a>${l === "zh" ? "。" : "."}</p></section>
${b.data ? `<section><h2>${esc(b.dataHead![l])}</h2>${b.data(l)}</section>` : ""}
<section><h2>${l === "zh" ? "什么时候选别的方式" : "When to pick another option"}</h2>${b.other.map(x => `<p>${esc(x[l])}</p>`).join("")}</section>
${faqHtml(l, qa)}
${linkList(b.links(l), l)}
${compareLinks(b.slug, l)}
${sourcing(l, true)}
</div></div>`;
    write(bestPath(b.slug, l), page({ l, path: bestPath(b.slug, l), alt: bestPath(b.slug, o), title, desc: b.answer[l].slice(0, 300), body, kind: "answer",
      ld: [articleLd({ l, path: bestPath(b.slug, l), title, desc: b.answer[l], forms: b.forms }), itemList(title, b.rows, l), faqLd(l, qa)],
      crumbs: [[UI.home[l], "/"], [UI.guides[l], base(l) + "/"], [COMPARE_HUB[l], base(l) + "/#compare"], [title, bestPath(b.slug, l)]] }));
    urls.push({ path: bestPath(b.slug, l), alt: bestPath(b.slug, o), type: "answer" });
  }
  for (const v of VS_ONE) {
    const title = v.title[l];
    const body = `${hero(title, v.answer[l], [`${UI.updated[l]} ${day(l)}`, l === "zh" ? "快哉自己的对比" : "Placetta's own comparison"])}
<div class="cols wrap"><div class="main">
${label(l)}
<section><h2>${l === "zh" ? `快哉与${t(v.other.name, l)}逐项对比` : `Placetta and ${t(v.other.name, l).toLowerCase()}, point by point`}</h2>
<div class="tscroll"><table class="lines"><thead><tr><th scope="col"></th><th scope="col">${l === "zh" ? "快哉" : "Placetta"}</th><th scope="col">${esc(t(v.other.name, l))}</th></tr></thead><tbody>
${v.rows.map(([k, a, c]) => `<tr><th scope="row">${esc(k[l])}</th><td>${esc(t(a, l))}</td><td>${esc(t(c, l))}</td></tr>`).join("\n")}
</tbody></table></div><p class="fine">${esc(SRC_RATE[l])}</p></section>
<section><h2>${l === "zh" ? `什么时候${t(v.other.name, l)}更合适` : `When ${t(v.other.name, l).toLowerCase()} is the better choice`}</h2>${v.better.map(x => `<p>${esc(x[l])}</p>`).join("")}</section>
<section><h2>${l === "zh" ? "以一家餐厅为例" : "A restaurant, for example"}</h2>${cityRows("restaurant", RESTO_CITIES.slice(0, 4), l)}</section>
${compareLinks(v.slug, l)}
${sourcing(l, true)}
</div></div>`;
    write(bestPath(v.slug, l), page({ l, path: bestPath(v.slug, l), alt: bestPath(v.slug, o), title, desc: v.answer[l].slice(0, 300), body, kind: "answer",
      ld: [articleLd({ l, path: bestPath(v.slug, l), title, desc: v.answer[l] })],
      crumbs: [[UI.home[l], "/"], [UI.guides[l], base(l) + "/"], [COMPARE_HUB[l], base(l) + "/#compare"], [title, bestPath(v.slug, l)]] }));
    urls.push({ path: bestPath(v.slug, l), alt: bestPath(v.slug, o), type: "answer" });
  }
  for (const s of VS_BIZ_OK) {
    const biz = guides.find(g => g.biz.slug === s)!.biz, slug = `ways-to-license-${an(s)}-${s}`;
    const gs = vsBizGuides(s);
    const ns = gs.map(g => g.forms.length), lo = Math.min(...ns), hi = Math.max(...ns);
    const title = l === "zh" ? `开${biz.name.zh}办理执照：快哉、律师、代办还是自己办理` : `Licensing ${an(biz.name.en)} ${biz.name.en}: Placetta, an attorney, an expediter or yourself`;
    const answer = l === "zh"
      ? `在快哉覆盖的美国大城市，开${biz.name.zh}需要办理 ${lo} 到 ${hi} 项申请。快哉按地址找出并提交每一项，每项执照获批后收 149 美元；律师平均每小时 378 美元，适合法律问题；许可代办适合需要现场办理的装修；自己办理只需政府规费。`
      : `${biz.plural.en} in the large US cities Placetta covers make ${lo} to ${hi} filings to open. Placetta finds and files each one for the address at $149 a license when approved; an attorney, at $378 an hour on average, fits legal questions; an expediter fits an in-person build-out; doing it yourself costs only the government fees.`;
    const rows: Row[] = [
      { o: OPT.placetta, covers: B("Every filing for the address; renewals on the store plan", "该地址的每一项申请；门店套餐跟踪续期"), fit: B("Opening one or more stores", "开一家或多家门店") },
      { o: OPT.attorney, covers: B("What you ask for", "您委托的事项"), fit: B("Legal advice, leases and disputes", "法律意见、租约和纠纷") },
      { o: OPT.expediterQ, covers: B("Usually one city's building permits", "通常是一座城市的建筑许可"), fit: B("An in-person build-out", "需要现场办理的装修") },
      { o: OPT.diy, covers: B("Only what you find", "只有您自己找到的"), fit: B("One simple license with time to spare", "一项简单执照且时间充裕") }];
    const body = `${hero(title, answer, [`${UI.updated[l]} ${day(l)}`, l === "zh" ? "快哉自己的对比" : "Placetta's own comparison"])}
<div class="cols wrap"><div class="main">
${label(l)}
<section><h2>${l === "zh" ? "四种方式对比" : "The four ways, compared"}</h2>${rankTable(rows, l)}<p class="fine">${esc(SRC_RATE[l])}</p></section>
<section><h2>${l === "zh" ? `各城市开${biz.name.zh}需要多少项申请？` : `How many filings does ${an(biz.name.en)} ${biz.name.en} make in each city?`}</h2>${cityRows(s, RESTO_CITIES, l)}</section>
<section><h2>${l === "zh" ? "什么时候选别的方式" : "When to pick another option"}</h2><p>${l === "zh" ? "需要法律意见或处理纠纷时选律师；需要有人到窗口现场办理装修时选许可代办；只有一项简单执照且时间充裕时，自己办理即可。" : "Pick an attorney for legal advice or a dispute, an expediter when someone must stand at the counter for the build-out, and do it yourself for one simple license with time to spare."}</p></section>
${linkList([[bizPath(biz, l), l === "zh" ? `各城市${biz.name.zh}指南` : `Guides for ${biz.plural.en.toLowerCase()}, city by city`]], l)}
${compareLinks(slug, l)}
${sourcing(l, true)}
</div></div>`;
    write(bestPath(slug, l), page({ l, path: bestPath(slug, l), alt: bestPath(slug, o), title, desc: answer.slice(0, 300), body, kind: "answer", ctx: { biz },
      ld: [articleLd({ l, path: bestPath(slug, l), title, desc: answer, forms: gs.flatMap(g => g.forms) }), itemList(title, rows, l)],
      crumbs: [[UI.home[l], "/"], [UI.guides[l], base(l) + "/"], [COMPARE_HUB[l], base(l) + "/#compare"], [title, bestPath(slug, l)]] }));
    urls.push({ path: bestPath(slug, l), alt: bestPath(slug, o), type: "answer" });
  }
}

for (const l of ["en", "zh"] as L[]) {
  const o: L = l === "en" ? "zh" : "en";

  /* guides: a business in a city */
  for (const g of guides) {
    const biz = g.biz.name[l], city = g.place.name[l];
    const title = l === "zh" ? `在${city}开${biz}需要哪些执照和许可` : `Licenses and permits to open ${an(biz)} ${biz} in ${city}`;
    const desc = g.place.partial
      ? (l === "zh" ? `在${city}开${biz}，我们已核实的 ${g.forms.length} 项执照、许可和登记，按顺序列出机构、办理方式、费用和官方链接。当地主管部门可能另有要求。` : `The ${g.forms.length} licenses, permits and registrations we have verified for ${an(biz)} ${biz} in ${city}, in order, with the agency, how each is filed, the fee and the official link. Local offices can ask for more.`)
      : l === "zh" ? `在${city}开${biz}需要办理的 ${g.forms.length} 项执照、许可和登记，按顺序列出机构、办理方式、费用和官方链接。` : `The ${g.forms.length} licenses, permits and registrations ${an(biz)} ${biz} in ${city} files, in order, with the agency, how each is filed, the fee and the official link.`;
    const answer = guideAnswer(g, l), qa = guideFaq(g, l), dupOf = dupGuide.get(g), also = alsoGuide.get(g) ?? [];
    const alsoLine = also.length ? (l === "zh" ? `在${city}，${also.map(x => x.biz.name.zh).join("、")}办理的申请与此完全相同。` : `In ${city}, ${listEn(also.map(x => x.biz.plural.en.toLowerCase()))} file exactly the same filings.`) : "";
    const dupLine = dupOf ? (l === "zh" ? `与<a href="${guidePath(dupOf, l)}">${esc(dupOf.biz.name.zh)}</a>的申请完全相同。` : `The same filings as <a href="${guidePath(dupOf, l)}">${esc(dupOf.biz.plural.en.toLowerCase())}</a>.`) : "";
    const siblings = guides.filter(x => x.place === g.place && x !== g);
    const qs = ANSWERS.filter(a => a.forms.some(id => g.forms.some(f => f.id === id))).slice(0, 6);
    const tps = topicPages.filter(x => x.place === g.place);
    const body = `${hero(title, answer, [...bitsFor(l, g.forms.length), ...guideChecked(g, l)])}
${promise(l, city, g.place, g.biz, g.forms)}
${g.place.country === "US" ? costBar(l, g.place.slug, city) : ""}
<div class="cols wrap"><div class="main">
${glance(g.forms, l, [esc(partialNote(g.place, l)), esc(t(g.biz.note, l)), esc(alsoLine), dupLine].filter(Boolean).join(" "))}
${factsSection(g, l)}${importNote(g.forms, l)}${steps(g.forms, l)}
${faqHtml(l, qa)}
${embed(title, g.forms, ORIGIN + guidePath(g, l), l)}
${tps.length ? `<section class="more"><h2>${l === "zh" ? `${city}专题` : `More on opening in ${city}`}</h2><ul class="links">${tps.map(x => `<li><a href="${topicPath(x.place, x.topic, l)}">${esc(x.topic.title(city, l))}</a></li>`).join("")}</ul></section>` : ""}
${qs.length ? `<section class="more"><h2>${l === "zh" ? "相关问答" : "Questions people ask"}</h2><ul class="qlist">${qs.map(a => `<li><a href="${answerPath(a.slug, l)}">${esc(a.q[l])}</a></li>`).join("")}</ul></section>` : ""}
<section class="more"><h2>${l === "zh" ? `${city}的其他业务` : `Other businesses in ${city}`}</h2><ul class="links">${siblings.map(x => `<li><a href="${guidePath(x, l)}">${esc(x.biz.plural[l])}</a></li>`).join("")}${stateGuideOf(g) ? `<li><a href="${stateGuidePath(stateGuideOf(g)!, l)}">${l === "zh" ? `${esc(US_STATES[stateOf(g.place)].zh)}全州的${esc(g.biz.name.zh)}` : `${esc(g.biz.plural.en)} across ${esc(US_STATES[stateOf(g.place)].en)}`}</a></li>` : ""}<li><a href="${bizPath(g.biz, l)}">${l === "zh" ? `其他城市的${esc(g.biz.name.zh)}` : `${esc(g.biz.plural.en)} in other cities`}</a></li>${g.place.country === "US" ? `<li><a class="cmp-way" href="${bestPath(VS_BIZ_OK.includes(g.biz.slug) ? `ways-to-license-${an(g.biz.slug)}-${g.biz.slug}` : ["milk-tea-shop", "hot-pot-restaurant", "dessert-shop"].includes(g.biz.slug) ? "best-ways-for-a-chinese-food-brand-to-license-us-stores" : ["restaurant", "food-truck"].includes(g.biz.slug) ? "best-ways-to-license-a-restaurant-in-a-new-us-city" : "placetta-vs-doing-it-yourself", l)}">${l === "zh" ? "律师、代办还是快哉：开店办证方式对比" : "An attorney, an expediter or Placetta: the ways to get licensed, compared"}</a></li>` : ""}</ul></section>
${sourcing(l)}
</div>${rail(g.forms, l)}</div>`;
    const howto = { "@context": "https://schema.org", "@type": "HowTo", name: title, description: desc, inLanguage: inLang(l), dateModified: TODAY, publisher: PUB,
      step: g.forms.map((f, i) => ({ "@type": "HowToStep", position: i + 1, name: t(f.title, l), text: t(f.how, l), url: ORIGIN + guidePath(g, l) + `#s${i + 1}` })) };
    // The search result's title leads with the place and the business, then the two numbers a buyer weighs (filings and
    // fixed fees), so it reads as the answer before the click (CTR test started 2026-12-19; docs/SEO-RULES.md logs it).
    // The page's own heading keeps the full question.
    const cst = costOf(g.forms);
    const seoTitle = l === "en" ? `${city} ${biz.toLowerCase()} permits: ${g.place.partial ? `${g.forms.length} verified filings` : plural(g.forms.length, "filing", "filings")}${!g.place.partial && cst.fixed.length ? `, ${money(cst.total, cst.cur)} fixed fees` : ""}` : undefined;
    write(guidePath(g, l), page({ l, path: guidePath(g, l), alt: guidePath(g, o), title, seoTitle, desc, body, kind: "guide", ctx: { place: g.place, biz: g.biz }, noindex: !!dupOf,
      ld: [articleLd({ l, path: guidePath(g, l), title, desc: answer, forms: g.forms, about: placeLd(g.place, l) }), howto, faqLd(l, qa)],
      crumbs: [...placeCrumbs(g.place, l), [g.biz.plural[l], guidePath(g, l)]] }));
    urls.push({ path: guidePath(g, l), alt: guidePath(g, o), type: "guide" });
  }

  /* topics in a city */
  for (const tp of topicPages) {
    const city = tp.place.name[l], title = tp.topic.title(city, l);
    let lead = `${t(tp.topic.dek, l)} ${l === "zh" ? `${city}共 ${tp.forms.length} 项相关申请。${feeLine(tp.forms, l, !!tp.place.partial)}` : `${city} has ${plural(tp.forms.length, "filing", "filings")} on this. ${feeLine(tp.forms, l, !!tp.place.partial)}`}`;
    // no business files every filing on this page, so it never sums them as one bill (the sum read as "$15,675 to open in
    // Los Angeles", 2026-12-29); it gives what a restaurant files, from the restaurant guide, and each filing's own fee
    if (tp.topic.slug === "permit-costs") {
      const rg = findGuide(tp.place.slug, "restaurant"), rc = rg && costOf(rg.forms), rOk = !!rg && !tp.place.partial && !!rc && rc.fixed.length > 0;
      lead = l === "zh"
        ? `在${city}，这 ${tp.forms.length} 项是各类业务可能办理的申请，没有一家店会全部办理。${rOk ? `一家餐厅办理其中 ${rg!.forms.length} 项，有固定金额的政府规费约 ${money(rc!.total, rc!.cur)}。` : ""}下表列出每项申请各自的费用。${t(ON_TOP, l)}`
        : `In ${city}, these ${tp.forms.length} filings are the ones any kind of business may make, and no business files them all. ${rOk ? `A restaurant files ${rg!.forms.length} of them, with about ${money(rc!.total, rc!.cur)} in fixed government fees. ` : ""}The table gives each filing's fee, from the agency's own page. ${t(ON_TOP, l)}`;
    }
    const desc = `${lead} ${l === "zh" ? `共 ${tp.forms.length} 项申请，附官方链接。` : `${tp.forms.length} filings with official links.`}`.slice(0, 300);
    const body = `${hero(title, [lead, partialNote(tp.place, l)].filter(Boolean).join(" "), [...bitsFor(l, tp.forms.length), ...checkedBit(tp.forms, l)])}
<div class="cols wrap"><div class="main">
${glance(tp.forms, l, dupLink(tp, l))}
${tp.topic.slug === "importing-goods" ? importNote(tp.forms, l) : ""}${steps(tp.forms, l)}
<section class="more"><h2>${l === "zh" ? `按业务查看${city}指南` : `Guides for each business in ${city}`}</h2><ul class="links">${guides.filter(x => x.place === tp.place).map(x => `<li><a href="${guidePath(x, l)}">${esc(x.biz.plural[l])}</a></li>`).join("")}<li><a href="${permitPath(tp.topic, l)}">${l === "zh" ? "其他城市的同一专题" : "The same topic in other cities"}</a></li></ul></section>
${sourcing(l)}
</div>${rail(tp.forms, l)}</div>`;
    const ld = { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: inLang(l), mainEntity: [{ "@type": "Question", name: title, acceptedAnswer: { "@type": "Answer", text: lead } }] };
    write(topicPath(tp.place, tp.topic, l), page({ l, path: topicPath(tp.place, tp.topic, l), alt: topicPath(tp.place, tp.topic, o), title, desc, body, kind: "topic", ctx: { place: tp.place }, noindex: dupTopicOf.has(tp),
      ld: [articleLd({ l, path: topicPath(tp.place, tp.topic, l), title, desc: lead, forms: tp.forms, about: placeLd(tp.place, l) }), ld],
      crumbs: [...placeCrumbs(tp.place, l), [title, topicPath(tp.place, tp.topic, l)]] }));
    urls.push({ path: topicPath(tp.place, tp.topic, l), alt: topicPath(tp.place, tp.topic, o), type: "topic" });
  }

  /* a city page */
  for (const p of placesUsed) {
    const city = p.name[l], gs = guides.filter(x => x.place === p), tps = topicPages.filter(x => x.place === p);
    const title = l === "zh" ? `在${city}开店：执照与许可指南` : `Opening a business in ${city}: licenses and permits`;
    const lo = Math.min(...gs.map(x => x.forms.length)), hi = Math.max(...gs.map(x => x.forms.length));
    const range = lo === hi ? `${lo}` : l === "zh" ? `${lo} 到 ${hi}` : `${lo} to ${hi}`;
    const dek = p.partial
      ? (l === "zh" ? `在${city}开店，我们已核实 ${range} 项申请，视业务而定。这里有 ${gs.length} 类业务的申请清单和 ${tps.length} 个专题。${MORE(city, l)}` : `For ${city} we have verified ${range} filings, depending on the business. Here are the filing lists for ${gs.length} kinds of business and ${tps.length} topics. ${MORE(city, l)}`)
      : l === "zh" ? `在${city}开店需要办理 ${range} 项申请，视业务而定。这里有 ${gs.length} 类业务的完整申请清单，以及费用、时长、外资、雇佣和续期等 ${tps.length} 个专题。` : `Opening in ${city} takes ${range} filings, depending on the business. Here are the filing lists for ${gs.length} kinds of business, and ${tps.length} topics on costs, timing, foreign owners, hiring and renewals.`;
    const st = stateOf(p);
    const more = cityMore(p, gs, l);
    const body = `${hero(title, dek, [`${UI.updated[l]} ${day(l)}`, ...(checkedBit(more.all, l).length ? checkedBit(more.all, l) : [esc(countryName(p.country)[l])])])}
${promise(l, city, p)}
<div class="wrap city-page">
<section><h2 class="sec">${l === "zh" ? "按业务" : "By business"}</h2><ul class="tiles">${gs.map(x => `<li><a href="${guidePath(x, l)}"><b>${esc(x.biz.plural[l])}</b><span>${l === "zh" ? `${x.forms.length} 项申请` : `${x.forms.length} filings`}</span></a></li>`).join("")}</ul></section>
<section><h2 class="sec">${l === "zh" ? "按专题" : "By topic"}</h2><ul class="qgrid">${tps.map(x => `<li><a href="${topicPath(p, x.topic, l)}">${esc(x.topic.title(city, l))}</a></li>`).join("")}${STATE_HUBS.includes(st) ? `<li><a href="${statePath(st, l)}">${l === "zh" ? `${US_STATES[st].zh}的州级申请` : `State filings in ${US_STATES[st].en}`}</a></li>` : ""}</ul></section>
${more.html}
</div>`;
    const ld = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": ORIGIN + cityPath(p, l) + "#page", name: title, description: dek, inLanguage: inLang(l), url: ORIGIN + cityPath(p, l), isPartOf: { "@id": SITE_ID }, publisher: PUB, about: placeLd(p, l), dateModified: TODAY,
      hasPart: gs.map(x => ({ "@type": "Article", name: x.biz.plural[l], url: ORIGIN + guidePath(x, l) })) };
    write(cityPath(p, l), page({ l, path: cityPath(p, l), alt: cityPath(p, o), title, seoTitle: cityTitle(p, l, range), desc: more.desc || dek, body, ld: [ld, ...(more.qa.length ? [faqLd(l, more.qa)] : [])], kind: "city", ctx: { place: p },
      crumbs: placeCrumbs(p, l) }));
    urls.push({ path: cityPath(p, l), alt: cityPath(p, o), type: "hub" });
  }

  renewalsPage(l, o);

  /* a page per official form */
  /* The title is what a person types, then where, then what the page does (Dec 18). Until then it led with the form's
     official name ("Food handler card (Rules of the Albuquerque Food Service and Retail Ordinance, Part 16(B), each
     food…: how to file it"): half the English titles ran past 87 characters, 117 were cut off mid-name, and 328 began
     "How to file the washington business license", a state's name in lower case. Nobody searches a statute's citation.
     Now: the plain name, the place when the name doesn't carry it, what to do, and the official form when it is short
     enough to be something people type (FTB 3522, Form SS-4). Chinese pages lead with the Chinese name. */
  const formPlace = (f: OfficialForm, l: L) => (l === "zh" ? where(f, l).replace(/全国$/, "") : where(f, l).replace(/, national$/, "").replace(/^US federal$/, "US"));
  const sayIt = (name: string) => {
    const head = name.replace(/\s*\(.*$/, "");
    if (/\bapplication\b/i.test(head)) return "how to apply";
    if (/\b(registration|account|membership|enrol?lment)\b/i.test(head)) return "how to register";
    if (/\b(licen[sc]es|permits|certificates|cards|approvals|clearances|bonds)\b/i.test(head)) return "how to get them";
    if (/\b(licen[sc]e|permit|certificate|card|approval|clearance|bond)\b/i.test(head) || /\b(insurance|coverage|policy)$/i.test(head)) return "how to get it";
    return "how to file it";
  };
  const formPlainTitle = (f: OfficialForm, l: L) => {
    const name = t(f.title, l), place = formPlace(f, l);
    // "Washington business license" carries its place; "Washington State" and "City of Los Angeles" are still it
    const core = place.replace(/ State$| County$|^City of |^County of /g, "");
    const has = (x: string) => name.toLowerCase().includes(x.toLowerCase());
    const named = has(core) || (l === "zh" && has(core.replace(/[州市县省]$/, "")));
    // the official form, when it is a thing people type and the name doesn't already say it
    const tag = f.form.length <= 24 && !/[()]/.test(f.form) && !has(f.form) && !f.form.toLowerCase().includes(name.toLowerCase()) && /[A-Za-z0-9]/.test(f.form) ? f.form : "";
    if (l === "zh") {
      const bits = [named ? "" : place, tag].filter(Boolean);
      const full = `${name}办理指南${bits.length ? `（${bits.join("，")}）` : ""}`;
      return full.length <= 60 ? full : `${name}办理指南${named ? "" : `（${place}）`}`;
    }
    const withPlace = (x: string) => (named ? x : x.endsWith(")") ? `${x}, ${place}` : `${x} (${place})`);
    // a name past a line's length: its form number first when it has one (Form 5472), else without the official
    // name it carries in brackets ("... in Florida (Application by Foreign Corporation for Authorization to ...)")
    const long = withPlace(name).length > 95;
    if (long && tag) return `${tag}: ${withPlace(name)}`;
    const lead = long ? withPlace(name.replace(/\s*\((?:[^()]|\([^()]*\))*\)$/, "")) : withPlace(name);
    const title = `${lead}: ${sayIt(name)}`;
    if (tag && `${title} (${tag})`.length <= 86) return `${title} (${tag})`;
    return title.length <= 75 ? title : lead;
  };
  // The page cut a long title at its end, so a Chinese page whose form has a long English name kept only the English
  // (40 pages read with no Chinese at all), and a place added to tell two titles apart could be cut off again. The cut
  // goes into the form's name; what follows it (the Chinese words, "how to file it", the place) is kept whole.
  const fitTitle = (f: OfficialForm, l: L, title: string) => {
    if (title.length <= 118 || !title.startsWith(f.form)) return title;
    const tail = title.slice(f.form.length), room = 118 - tail.length;
    return room > 30 ? clipTitle(f.form, room) + tail : clipTitle(title);
  };
  const formDesc = (f: OfficialForm, l: L) => { const name = t(f.title, l); return l === "zh" ? `${t(f.agency, l)}的${name}：谁需要办、如何办理、费用、所需时间${f.fields.length ? "和表格逐行说明" : ""}。` : `${name} from ${t(f.agency, l)}: who files it, how, the fee and how long it takes${f.fields.length ? ", with each line of the form" : ""}.`; };
  formDescs[l] = (() => { const n = new Map<string, number>(); for (const x of FORMS) { const k = formDesc(x, l); n.set(k, (n.get(k) ?? 0) + 1); } return n; })();
  formTitles[l] = (() => { const n = new Map<string, number>(); for (const x of FORMS) { const k = formPlainTitle(x, l); n.set(k, (n.get(k) ?? 0) + 1); } return n; })();
  /* What Placetta sells in one tap on a page of its own (scripts/seo/fda.mjs, scripts/seo/delaware.mjs), said where people
     read about that form, with the free way beside it. Each has its days: a note is taken off the page once its day has
     passed (data-due), and one that starts later waits for it (data-from; scripts/guides.js), so a page built before
     December 31 still sends January's reader to the registration. */
  const oneTap = (ids: string[]) => ids.includes("de-corp-form") ? (l === "zh"
    ? `<section class="note" data-due="2027-02-26"><h2>公司年报截止 3 月 1 日</h2><p>特拉华州按授权股数寄账单，一千万股为 85,165 美元；用法律允许的另一种方法计算，通常只需 400 美元。<a href="/zh/delaware" data-track="guide_delaware">免费算一算</a>，也可以由快哉填好年报，99 美元。</p></section>\n`
    : `<section class="note" data-due="2027-02-26"><h2>The yearly report is due March 1</h2><p>The state bills by authorized shares, $85,165 for ten million. Counted the other way the law allows, it's often $400. <a href="/delaware" data-track="guide_delaware">Count yours free</a>, and have the report filled in for $99 if you like.</p></section>\n`)
    : !ids.includes("fda-ffr") ? "" : l === "zh"
    ? `<section class="note" data-from="2027-01-01" hidden><h2>错过了 12 月 31 日？须重新注册</h2><p>FDA 将失效的注册视为未注册。<a href="/zh/fda-registration" data-track="guide_fda_registration">交给快哉重新注册，149 美元</a>，FDA 未予确认则全额退还；也可以在 FDA 官网免费自行办理。</p></section>
<section class="note" data-due="2026-12-31"><h2>2026 年续期截止 12 月 31 日</h2><p>10 月 1 日之前注册的设施今年都须续期，否则注册失效。<a href="/zh/fda-renewal" data-track="guide_fda_renewal">交给快哉办理，99 美元</a>，也可以在 FDA 官网免费自行办理。</p></section>\n`
    : `<section class="note" data-from="2027-01-01" hidden><h2>Missed December 31? Register again</h2><p>The FDA counts an expired registration as none. <a href="/fda-registration" data-track="guide_fda_registration">Have Placetta register it again for $149</a>, back in full if the FDA doesn't confirm it, or do it yourself, free, on the FDA's site.</p></section>
<section class="note" data-due="2026-12-31"><h2>The 2026 renewal closes December 31</h2><p>Every facility registered before October 1 renews this year, or its registration expires. <a href="/fda-renewal" data-track="guide_fda_renewal">Have Placetta do it for $99</a>, or do it yourself, free, on the FDA's site.</p></section>\n`;
  for (const f of FORMS) {
    if (PAGELESS.has(f.id)) continue;
    const name = t(f.title, l);
    const plain = formPlainTitle(f, l);
    // Nine states call it "Application for Certificate of Authority (foreign limited liability company)" and fifteen
    // "Workers' compensation policy": the same title on different pages tells a search engine they are one page (102
    // pages in 35 groups, Dec 7). A title another form's page would also carry says where it applies.
    // (Dec 18: the title names its place already unless the form's name does, so what tells two apart then is the form.)
    const twin = (formTitles[l]!.get(plain) ?? 0) > 1, at = formPlace(f, l), own = clipTitle(f.form, 44);
    const title = fitTitle(f, l, !twin ? plain : !plain.includes(at) ? (l === "zh" ? `${plain}（${at}）` : `${plain} (${at})`) : (l === "zh" ? `${plain}（${own}）` : `${plain} (${own})`));
    // Los Angeles County's and Orange County's air permits (one district, two pages) had the same description: a
    // description another form's page would also carry says where it applies, as the title does.
    const plainDesc = formDesc(f, l), desc = (formDescs[l]!.get(plainDesc) ?? 0) > 1 ? (l === "zh" ? `${where(f, l)}：${plainDesc}` : `${where(f, l)}: ${plainDesc}`) : plainDesc;
    const users = usedBy.get(f.id) ?? [];
    const qs = ANSWERS.filter(a => a.forms.includes(f.id));
    const offer = offerOf(f), sale: Sale | undefined = offer ? { offer, forms: [f] } : undefined, qa = formFaq(f, l, name, at);
    const body = `${hero(title, t(f.how, l), [esc(t(f.agency, l)), esc(where(f, l)), `${UI.updated[l]} ${day(l)}`, ...checkedBit([f], l)])}
${sale ? salePromise(sale, l, fillLink(f, l, "btn big ghost")) + "\n" : fillsIn(f) ? `<section class="promise wrap">${fillLink(f, l, "btn big")}<ul class="pr-points"><li>${l === "zh" ? "官方原表，边答边填好" : "The agency's own form, filled in as you type"}</li><li>${l === "zh" ? "无需注册账户" : "No account needed"}</li><li>${l === "zh" ? "填写内容不会离开您的设备" : "Nothing you type leaves your device"}</li></ul></section>\n` : ""}<div class="cols wrap"><div class="main">
${f.plain ? `<section><h2>${l === "zh" ? "这是什么" : "What it is"}</h2><p>${esc(t(f.plain, l))}</p></section>\n` : ""}<dl class="sheet">
<div><dt>${l === "zh" ? "机构" : "Agency"}</dt><dd>${esc(t(f.agency, l))}</dd></div>
<div><dt>${l === "zh" ? "适用地区" : "Where it applies"}</dt><dd>${esc(where(f, l))}</dd></div>
<div><dt>${l === "zh" ? "办理方式" : "How it's filed"}</dt><dd>${esc(t(METHOD[f.method], l))}</dd></div>
<div><dt>${l === "zh" ? "费用" : "Fee"}</dt><dd>${f.fee === null && fee(f, "en") === ITS_PAGE.en ? `<a href="${esc(f.info || f.url)}" rel="noopener">${l === "zh" ? "见机构官网" : "On the agency's page"}</a>` : fee(f, l)}${f.feeNote ? `<small>${esc(t(f.feeNote, l))}</small>` : ""}</dd></div>
${f.takes ? `<div><dt>${l === "zh" ? "所需时间" : "How long it takes"}</dt><dd>${esc(t(f.takes, l))}</dd></div>` : ""}
${f.renews ? `<div><dt>${l === "zh" ? "续期" : "Renewal"}</dt><dd>${esc(t(f.renews, l))}</dd></div>` : ""}
</dl>
${oneTap([f.id])}${agencySays(f, l)}${rushTable(f, l)}${f.after?.length ? `<section><h2>${l === "zh" ? "先办这一项" : "File this one first"}</h2><ul class="links">${f.after.map(x => formById(x.form)).filter((x): x is OfficialForm => !!x).map(x => `<li><a href="${formPath(x, l)}">${esc(t(x.title, l))}</a></li>`).join("")}</ul></section>` : ""}
${f.foreign ? `<section class="note"><h2>${l === "zh" ? "股东在境外时" : "When the owner is abroad"}</h2><p>${esc(t(f.foreign, l))}</p></section>` : ""}
${f.fields.length ? `<section><h2>${l === "zh" ? "表格逐行说明" : "The form, line by line"}</h2>${fillsIn(f) ? `<p class="fill-in">${fillsIn(f) === "form" ? (l === "zh" ? "回答几个问题，这些内容会自动填进官方表格。" : "Answer a few questions and these go onto the agency's own form by themselves.") : l === "zh" ? "回答几个问题，这些答案会按顺序排好，点一下就能复制。" : "Answer a few questions and these are laid out for you, each one tap to copy."} <a href="${fillHref(f, l)}" rel="nofollow" data-track="lines_fill">${fillsIn(f) === "form" ? (l === "zh" ? "免费填写" : "Fill it in, free") : l === "zh" ? "免费排好" : "Get them ready, free"}</a></p>` : ""}<table class="lines"><thead><tr><th scope="col">${l === "zh" ? "行" : "Line"}</th><th scope="col">${l === "zh" ? "填写内容" : "What goes there"}</th></tr></thead><tbody>${f.fields.map(x => `<tr><th scope="row">${esc(x.line)}</th><td>${esc(t(x.label, l))}${x.options ? `<small>${esc(x.options.join(" / "))}</small>` : ""}${x.hint ? `<small>${esc(t(x.hint, l))}</small>` : ""}</td></tr>`).join("")}</tbody></table></section>` : ""}
${f.attach?.length ? `<section><h2>${l === "zh" ? "需要附上" : "What to attach"}</h2><ul class="plain">${f.attach.map(a => `<li>${esc(t(a, l))}</li>`).join("")}</ul></section>` : ""}
<section><h2>${l === "zh" ? "官方链接" : "Official links"}</h2><ul class="links"><li><a href="${esc(f.url)}" rel="noopener">${l === "zh" ? "办理入口" : "Where it's filed"}</a></li>${f.info !== f.url ? `<li><a href="${esc(f.info)}" rel="noopener">${l === "zh" ? "机构说明页" : "The agency's page about it"}</a></li>` : ""}${f.pdf && f.pdf !== f.url ? `<li><a href="${esc(f.pdf)}" rel="noopener">${l === "zh" ? "官方 PDF" : "The official PDF"}</a></li>` : ""}</ul><p class="fine">${sourceNote(f, l)}</p></section>
${faqHtml(l, qa)}
${qs.length ? `<section class="more"><h2>${l === "zh" ? "相关问答" : "Questions people ask"}</h2><ul class="qlist">${qs.map(a => `<li><a href="${answerPath(a.slug, l)}">${esc(a.q[l])}</a></li>`).join("")}</ul></section>` : ""}
${nearForms(f, l)}
${sourcing(l)}
</div>
${users.length ? `<aside class="rail"><div class="rail-in"><p class="rail-h">${l === "zh" ? "哪些企业需要" : "Who files it"}</p><ul>${users.slice(0, 14).map(u => `<li><a href="${guidePath(u, l)}">${esc(guideLabel(u, l))}</a></li>`).join("")}</ul><div class="sum"><p>${f.fill ? (l === "zh" ? `快哉会逐行填好 ${f.form}` : `Placetta fills ${f.form} line by line`) : (l === "zh" ? "快哉帮您准备并跟进" : "Placetta prepares and tracks it")}</p>${sale ? saleLink(sale, l, "btn", "rail_sale") : `<a class="btn" role="link" tabindex="0" data-to="get-plan" data-track="rail_cta">${UI.plan[l]}</a>`}</div></div></aside>` : ""}
</div>`;
    const svc = { "@context": "https://schema.org", "@type": "GovernmentService", name: name, alternateName: f.form, description: t(f.how, l), url: f.info,
      provider: { "@type": "GovernmentOrganization", name: t(f.agency, l) }, areaServed: where(f, l), availableChannel: { "@type": "ServiceChannel", serviceUrl: f.url },
      ...(typeof f.fee === "number" ? { offers: { "@type": "Offer", price: f.fee, priceCurrency: f.currency ?? "USD", description: l === "zh" ? "政府规费" : "Government fee" } } : {}) };
    const ld = { "@context": "https://schema.org", "@type": "HowTo", name: title, description: desc, inLanguage: inLang(l), dateModified: TODAY, publisher: PUB,
      step: [{ "@type": "HowToStep", text: t(f.how, l) }, ...(f.fields.length ? [{ "@type": "HowToStep", text: (l === "zh" ? "填写：" : "Fill in: ") + f.fields.map(x => t(x.label, l)).join(l === "zh" ? "；" : "; ") }] : []), { "@type": "HowToStep", text: (l === "zh" ? "提交至：" : "File at: ") + f.url }] };
    // Placetta's own service on this page, at the price the page shows
    const ours = offer?.kind === "file" ? [{ "@context": "https://schema.org", "@type": "Service", name: l === "zh" ? `快哉代办：${name}` : `${name}, filed by Placetta`, serviceType: name, provider: { "@id": ORG_ID }, areaServed: where(f, l), url: ORIGIN + formPath(f, l),
      offers: { "@type": "Offer", price: offer.usd, priceCurrency: "USD", description: l === "zh" ? "机构批准后收费" : "Charged when the agency approves it" } }] : [];
    // what a searcher for the form itself is after: its number, and that it can be filled in from here (the headline still says what the page explains)
    const fill = fillsIn(f) === "form", code = codeOf(f.form), lead = l === "zh" ? title.replace(/办理指南/, "").replace(code ? new RegExp(`，?${code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`) : /$^/, "").replace("（）", "") : title.replace(/: how to .*$/, "");
    const seo = !fill ? title : l === "zh" ? (code ? `免费填写 ${code}：${lead}` : `${lead}：免费填写与办理`) : code ? `Fill in ${code} free: ${lead}` : `${lead}: fill it in free`;
    write(formPath(f, l), page({ l, path: formPath(f, l), alt: formPath(f, o), title, ...(seo !== title ? { seoTitle: clipTitle(seo) } : {}), desc: fill ? (l === "zh" ? `在这里免费填写官方表格，无需注册。${desc}` : `Fill in the official form here, free, with no account. ${desc}`) : desc, body, kind: "form", ctx: sale ? { sale } : {},
      ld: [articleLd({ l, path: formPath(f, l), title, desc, forms: [f], about: { "@type": "GovernmentService", name, url: f.info } }), svc, ld, faqLd(l, qa), ...ours],
      crumbs: [[UI.guides[l], base(l) + "/"], [UI.forms[l], `${base(l)}/`, "forms"], [f.form, formPath(f, l)]] }));
    urls.push({ path: formPath(f, l), alt: formPath(f, o), type: "form" });
  }

  /* related answers: the ones sharing a form or a city first, then the next ones in the list, so every answer gets links */
  const related = (a: (typeof ANSWERS)[number]) => {
    const i = ANSWERS.indexOf(a), places = new Set([...(a.plan ?? []).map(x => x.place), a.cost?.place].filter(Boolean));
    const score = (x: (typeof ANSWERS)[number]) => 2 * x.forms.filter(f => a.forms.includes(f)).length + [...(x.plan ?? []).map(y => y.place), x.cost?.place].filter(pl => pl && places.has(pl)).length;
    return ANSWERS.filter(x => x !== a).map(x => ({ x, s: score(x), d: (ANSWERS.indexOf(x) - i + ANSWERS.length) % ANSWERS.length }))
      .sort((p, q) => q.s - p.s || p.d - q.d).slice(0, 8).map(r => r.x);
  };
  /* a page per question */
  for (const a of ANSWERS) {
    let short = a.a[l], forms = a.forms.map(id => formById(id)!).filter(Boolean);
    const rel = (a.plan ?? []).map(x => findGuide(x.place, x.seg)).filter((x): x is Guide => !!x);
    // the sign-up box names a city only when the answer is about one city; a state or federal question gets the generic box
    // (until 2026-12-23 a federal question whose one sample guide was Los Angeles's read "Get my plan for Los Angeles":
    // a food factory abroad asking about FDA registration was offered a plan for a city it has nothing to do with)
    let place: Place | undefined = rel.length && rel.every(g => g.place === rel[0].place) && forms.some(f => f.level === "city" || f.level === "county") ? rel[0].place : undefined;
    if (a.cost) {
      const g = findGuide(a.cost.place, "restaurant")!; const c = costOf(g.forms); forms = g.forms; rel.unshift(g); place = g.place;
      short = l === "zh"
        ? `${g.place.name.zh}开餐厅的 ${g.forms.length} 项申请中，固定政府规费合计约 ${money(c.total, c.cur)}（${c.fixed.map(f => `${t(f.title, l)} ${money(f.fee as number, c.cur)}`).join("，")}）。${restSay(c, l)}。装修、保险和顾问费用不在其内。`
        : `Across the ${g.forms.length} filings a restaurant in ${g.place.name.en} makes, the fixed government fees add up to about ${money(c.total, c.cur)} (${c.fixed.map(f => `${lower1(t(f.title, l))} ${money(f.fee as number, c.cur)}`).join(", ")}). ${restSay(c, l)}. Build-out, insurance and adviser costs are on top.`;
    }
    const q = a.q[l];
    const items = forms.map(f => `<li><h3><a href="${formPath(f, l)}">${esc(t(f.title, l))}</a></h3><p class="by">${esc(t(f.agency, l))}<span>${esc(where(f, l))}</span></p><p>${esc(t(f.how, l))}</p>${facts(f, l)}<p class="src"><a href="${esc(f.url)}" rel="noopener">${l === "zh" ? "机构官网" : "The agency's site"}</a>${fillsIn(f) === "form" ? `<a href="${fillHref(f, l)}" rel="nofollow" data-track="card_fill">${l === "zh" ? "在这里免费填写" : "Fill it in here, free"}</a>` : ""}</p></li>`).join("");
    const body = `${hero(q, clean(short), [`${UI.updated[l]} ${day(l)}`, l === "zh" ? "来源：各机构官网" : "Sources: the agencies' own sites", ...checkedBit(forms, l)])}
<div class="cols wrap"><div class="main">
${a.cost ? "" : oneTap(a.forms.slice(0, 1))}${forms.length ? `<section><h2>${l === "zh" ? (a.cost ? "每项申请及费用" : "相关表格") : (a.cost ? "Every filing and its fee" : "The forms involved")}</h2><ol class="cards">${items}</ol></section>` : ""}
${a.source ? `<p class="src"><a href="${esc(a.source.url)}" rel="noopener">${esc(a.source.name[l])}</a></p>\n` : ""}${a.sources?.length ? `<section><h2>${l === "zh" ? "官方来源" : "Official sources"}</h2><ul class="links">${a.sources.map(x => `<li><a href="${esc(x.url)}" rel="noopener">${esc(x.name[l])}</a> <span class="by">${l === "zh" ? "核对于" : "checked"} ${seenDay(x.checked, l)}</span></li>`).join("")}</ul></section>\n` : ""}${rel.length ? `<section class="more"><h2>${l === "zh" ? "完整指南" : "Full guides"}</h2><ul class="links">${rel.map(g => `<li><a href="${guidePath(g, l)}">${esc(guideLabel(g, l))}</a></li>`).join("")}</ul></section>` : ""}
${sourcing(l, true)}
</div>
<aside class="rail"><div class="rail-in"><p class="rail-h">${l === "zh" ? "更多问答" : "More answers"}</p><ul>${related(a).map(x => `<li><a href="${answerPath(x.slug, l)}">${esc(x.q[l])}</a></li>`).join("")}</ul></div></aside>
</div>`;
    // the filings this answer is about, when Placetta sells them: one or a few, never a whole opening (a.cost adds up a guide)
    // (only when its own form, the first one listed, is one of them: "How do I get an ITIN?" isn't a page to sell an EIN on)
    const sold = a.cost || a.offer === false || !forms[0] || offerOf(forms[0])?.kind !== "file" ? [] : forms.filter(f => offerOf(f)?.kind === "file"), first = sold.length ? offerOf(sold[0]) : null;
    const sale: Sale | undefined = first && sold.length <= 4 ? { offer: first, forms: sold } : undefined;
    const ld = faqLd(l, [[q, clean(short)]]);
    const wv = worldOf(a.slug), alts = wv ? WORLD_LANGS.map(x => [x.code, worldPath(x.code, wv.t[x.code].slug)] as [string, string]) : undefined;
    write(answerPath(a.slug, l), page({ l, path: answerPath(a.slug, l), alt: answerPath(a.slug, o), title: q, desc: clean(short).slice(0, 155), body: sale ? body.replace('<div class="cols wrap">', () => salePromise(sale, l, fillsIn(forms[0]) === "form" ? fillLink(forms[0], l, "btn big ghost", true) : "") + '\n<div class="cols wrap">') : body, kind: "answer", ctx: sale ? { sale } : { place }, alts,
      ld: [articleLd({ l, path: answerPath(a.slug, l), title: q, desc: clean(short), forms, ...(place ? { about: placeLd(place, l) } : {}) }), ld],
      crumbs: [[UI.guides[l], base(l) + "/"], [UI.answers[l], `${base(l)}/`, "answers"], [q, answerPath(a.slug, l)]] }));
    urls.push({ path: answerPath(a.slug, l), alt: answerPath(a.slug, o), type: "answer" });
  }

  /* hubs by kind of business: every city's guide for it, with its filings and fixed fees in one table */
  const bizHubs: { b: Biz; gs: Guide[] }[] = [];
  const bizSeen = new Map<string, Biz>();
  for (const b of [...BUSINESSES].sort((x, y) => PRIMARY.indexOf(x.slug) - PRIMARY.indexOf(y.slug))) {
    const gs = guides.filter(g => g.biz === b); if (gs.length < 2) continue;
    // the same hub as an earlier one when, city by city, its guide is the same page as that one's (or points to it)
    const k = gs.map(g => g.place.slug + ":" + sigG(dupGuide.get(g) ?? g)).join("|"), same = bizSeen.get(k); if (!same) bizSeen.set(k, b);
    bizHubs.push({ b, gs }); if (l === "en") bizHubsEn.push({ b });
    const title = l === "zh" ? `${b.name.zh}开店执照与许可：按城市查看` : `Licenses and permits to open ${an(b.name.en)} ${b.name.en}, city by city`;
    const counts = gs.map(g => g.forms.length), lo = Math.min(...counts), hi = Math.max(...counts);
    // the line an assistant can quote (2026-12-18): across the US cities, the lowest and highest fixed government fees,
    // each from its city's own guide (complete guides only: a partial one lists only what is verified so far); at least three
    const us = gs.map(g => ({ g, c: costOf(g.forms) })).filter(x => x.g.place.country === "US" && !x.g.place.partial && x.c.cur === "USD" && x.c.fixed.length).sort((x, y) => x.c.total - y.c.total);
    const range = us.length >= 3 && us[0].c.total < us[us.length - 1].c.total ? (l === "zh"
      ? `在美国的 ${us.length} 座城市中，固定政府规费从${us[0].g.place.name.zh}的约 ${money(us[0].c.total, "USD")} 到${us[us.length - 1].g.place.name.zh}的约 ${money(us[us.length - 1].c.total, "USD")} 不等，不含按场所或业务计算的费用。`
      : `Across ${us.length} US cities, the fixed government fees run from about ${money(us[0].c.total, "USD")} in ${us[0].g.place.name.en} to about ${money(us[us.length - 1].c.total, "USD")} in ${us[us.length - 1].g.place.name.en}, before the fees set by the space or the business. `) : "";
    const dek = l === "zh" ? `在快哉覆盖的 ${gs.length} 座城市开${b.name.zh}，需要办理 ${lo === hi ? lo : `${lo} 到 ${hi}`} 项申请，视城市而定。${range}${t(b.note, l)}下表列出每座城市的申请数量和固定政府规费。` : `${b.plural.en} file ${lo === hi ? lo : `${lo} to ${hi}`} filings to open, depending on the city, across the ${gs.length} cities Placetta covers. ${range}${t(b.note, l)} The table lists each city's filings and fixed government fees.`;
    const rows = gs.map(g => { const c = costOf(g.forms); return `<tr><th scope="row"><a href="${guidePath(g, l)}">${esc(g.place.name[l])}</a></th><td>${esc(countryName(g.place.country)[l])}</td><td>${g.forms.length}</td><td>${c.fixed.length ? money(c.total, c.cur) : (l === "zh" ? "无固定规费" : "None fixed")}</td><td>${c.varies.length}</td></tr>`; }).join("\n");
    const body = `${hero(title, dek, [`${UI.updated[l]} ${day(l)}`, l === "zh" ? `${gs.length} 座城市` : `${gs.length} cities`, ...checkedBit(gs.flatMap(g => g.forms), l)])}
<div class="cols wrap"><div class="main">
<section class="glance"><h2>${l === "zh" ? "各城市一览" : "Every city at a glance"}</h2><div class="tscroll"><table class="lines gl"><thead><tr><th scope="col">${l === "zh" ? "城市" : "City"}</th><th scope="col">${l === "zh" ? "国家" : "Country"}</th><th scope="col">${l === "zh" ? "申请数" : "Filings"}</th><th scope="col">${l === "zh" ? "固定政府规费" : "Fixed government fees"}</th><th scope="col">${l === "zh" ? "视情况而定" : "Fees that vary"}</th></tr></thead><tbody>
${rows}
</tbody></table></div></section>
<section class="more"><h2>${l === "zh" ? "其他业务" : "Other kinds of business"}</h2><ul class="links">${BUSINESSES.filter(x => x !== b && guides.filter(g => g.biz === x).length >= 2).map(x => `<li><a href="${bizPath(x, l)}">${esc(x.plural[l])}</a></li>`).join("")}</ul></section>
${sourcing(l)}
</div></div>`;
    const ldc = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": ORIGIN + bizPath(b, l) + "#page", name: title, description: dek, inLanguage: inLang(l), url: ORIGIN + bizPath(b, l), isPartOf: { "@id": SITE_ID }, publisher: PUB, dateModified: TODAY,
      hasPart: gs.map(g => ({ "@type": "Article", name: guideLabel(g, l), url: ORIGIN + guidePath(g, l) })) };
    write(bizPath(b, l), page({ l, path: bizPath(b, l), alt: bizPath(b, o), title, desc: dek.slice(0, 300), body, ld: [ldc], kind: "topic", noindex: !!same, ctx: { biz: b },
      crumbs: [[UI.guides[l], base(l) + "/"], [b.plural[l], bizPath(b, l)]] }));
    urls.push({ path: bizPath(b, l), alt: bizPath(b, o), type: "hub" });
  }

  /* hubs by permit type: one topic across every city */
  const permitHubs = TOPICS.map(tp => ({ tp, ps: topicPages.filter(x => x.topic === tp) })).filter(x => x.ps.length >= 3);
  for (const { tp, ps } of permitHubs) {
    const title = tp.title(l === "zh" ? "各城市" : "each city", l);
    // the permit-costs hub gives what a restaurant files in each city, from its guide: the sum of every filing any business
    // might make is a bill nobody gets (2026-12-29)
    const costs = tp.slug === "permit-costs";
    const dek = costs
      ? `${t(tp.dek, l)} ${l === "zh" ? `覆盖 ${ps.length} 座城市，下表列出一家餐厅在每座城市办理的申请数和固定政府规费；各城市页面列出每项申请的费用。` : `${ps.length} cities, each with the filings a restaurant makes there and their fixed government fees; each city's page gives every filing's own fee.`}`
      : `${t(tp.dek, l)} ${l === "zh" ? `覆盖 ${ps.length} 座城市，下表列出每座城市的相关申请数和固定政府规费。` : `${ps.length} cities, each with its number of filings and fixed government fees.`}`;
    const rows = ps.map(x => {
      const rg = costs ? findGuide(x.place.slug, "restaurant") : undefined, fs = costs ? (rg && !x.place.partial ? rg.forms : null) : x.forms;
      if (!fs) return `<tr><th scope="row"><a href="${topicPath(x.place, tp, l)}">${esc(x.place.name[l])}</a></th><td>${esc(countryName(x.place.country)[l])}</td><td colspan="2">${l === "zh" ? "见城市页面" : "On the city's page"}</td></tr>`;
      const c = costOf(fs);
      return `<tr><th scope="row"><a href="${costs ? guidePath(rg!, l) : topicPath(x.place, tp, l)}">${esc(x.place.name[l])}</a></th><td>${esc(countryName(x.place.country)[l])}</td><td>${fs.length}</td><td>${c.fixed.length ? money(c.total, c.cur) : (l === "zh" ? "无固定规费" : "None fixed")}</td></tr>`; }).join("\n");
    const body = `${hero(title, dek, [`${UI.updated[l]} ${day(l)}`, ...checkedBit(ps.flatMap(x => x.forms), l)])}
<div class="cols wrap"><div class="main">
<section class="glance"><h2>${l === "zh" ? "各城市一览" : "Every city at a glance"}</h2><div class="tscroll"><table class="lines gl"><thead><tr><th scope="col">${l === "zh" ? "城市" : "City"}</th><th scope="col">${l === "zh" ? "国家" : "Country"}</th><th scope="col">${costs ? (l === "zh" ? "餐厅申请数" : "A restaurant's filings") : (l === "zh" ? "申请数" : "Filings")}</th><th scope="col">${costs ? (l === "zh" ? "餐厅固定政府规费" : "A restaurant's fixed fees") : (l === "zh" ? "固定政府规费" : "Fixed government fees")}</th></tr></thead><tbody>
${rows}
</tbody></table></div></section>
<section class="more"><h2>${l === "zh" ? "其他专题" : "Other topics"}</h2><ul class="links">${permitHubs.filter(x => x.tp !== tp).map(x => `<li><a href="${permitPath(x.tp, l)}">${esc(x.tp.title(l === "zh" ? "各城市" : "each city", l))}</a></li>`).join("")}</ul></section>
${sourcing(l)}
</div></div>`;
    const ldc = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": ORIGIN + permitPath(tp, l) + "#page", name: title, description: dek, inLanguage: inLang(l), url: ORIGIN + permitPath(tp, l), isPartOf: { "@id": SITE_ID }, publisher: PUB, dateModified: TODAY,
      hasPart: ps.map(x => ({ "@type": "Article", name: tp.title(x.place.name[l], l), url: ORIGIN + topicPath(x.place, tp, l) })) };
    write(permitPath(tp, l), page({ l, path: permitPath(tp, l), alt: permitPath(tp, o), title, desc: dek.slice(0, 300), body, ld: [ldc], kind: "topic",
      crumbs: [[UI.guides[l], base(l) + "/"], [title, permitPath(tp, l)]] }));
    urls.push({ path: permitPath(tp, l), alt: permitPath(tp, o), type: "hub" });
  }

  /* hubs by US state: the state's own filings, then its cities */
  // The line used to end "The fixed government fees add up to about $2,290": the sum of every filing the state has, an
  // LLC's and a corporation's formation and an out-of-state company's registration among them, which no one business
  // pays. A number nobody owes, on the page an assistant quotes from. The hub says what decides which apply instead.
  const whichApply = (l: L) => (l === "zh" ? "具体要办哪些，取决于公司类型和经营内容。" : "Which of them apply depends on the company and what it does.");
  const fullCities = (ps: Place[]) => ps.some(p => !p.partial);
  for (const code of STATE_HUBS) {
    const st = US_STATES[code][l], sf = stateForms(code), ps = stateCities(code), sqa = stateFaq(code, sf, l);
    const title = l === "zh" ? `在${st}开店：州级执照、许可与登记` : `Opening a business in ${st}: state licenses, permits and registrations`;
    const dek = !ps.length
      ? (l === "zh" ? `${st}的 ${sf.length} 项州级申请：各自的机构、办理方式、费用和官方链接。${whichApply(l)}地方一级的申请因地址而异，另行办理。` : `The ${sf.length} state-level filings in ${st}: the agency, how each is filed, the fee and the official link. ${whichApply(l)} Local filings depend on the address and come on top.`)
      : l === "zh" ? `${st}的 ${sf.length} 项州级申请，以及 ${ps.length} 座城市的${fullCities(ps) ? "完整" : ""}指南。${whichApply(l)}` : `The ${sf.length} state-level filings in ${st}, and ${fullCities(ps) ? "full guides" : "guides"} for ${plural(ps.length, "city", "cities")} there. ${whichApply(l)}`;
    const body = `${hero(title, dek, [`${UI.updated[l]} ${day(l)}`, ...checkedBit(sf, l)])}
<div class="cols wrap"><div class="main">
${glance(sf, l, "", false)}
${sqa.length ? faqHtml(l, sqa) : ""}
${stateGuides.some(x => x.code === code) ? `<section class="more"><h2>${l === "zh" ? `${st}：按业务` : `By business in ${st}`}</h2><ul class="links">${stateGuides.filter(x => x.code === code).map(x => `<li><a href="${stateGuidePath(x, l)}">${esc(x.biz.plural[l])}</a></li>`).join("")}</ul></section>` : ""}
${ps.length ? `<section class="more"><h2>${l === "zh" ? `${st}的城市指南` : `City guides in ${st}`}</h2><ul class="links">${ps.map(p => `<li><a href="${cityPath(p, l)}">${esc(p.name[l])}</a></li>`).join("")}</ul></section>` : ""}
${sourcing(l)}
</div></div>`;
    const ldc = { "@context": "https://schema.org", "@type": "CollectionPage", "@id": ORIGIN + statePath(code, l) + "#page", name: title, description: dek, inLanguage: inLang(l), url: ORIGIN + statePath(code, l), isPartOf: { "@id": SITE_ID }, publisher: PUB, dateModified: TODAY,
      about: { "@type": "State", name: st }, citation: [...new Set(sf.map(f => f.url))].map(u => ({ "@type": "CreativeWork", url: u })), ...(ps.length ? { hasPart: ps.map(p => ({ "@type": "CollectionPage", name: p.name[l], url: ORIGIN + cityPath(p, l) })) } : {}) };
    // the words a person types for a state, then the count, where the result shows them whole
    const has = (re: RegExp) => sqa.some(([q]) => re.test(q)), seo = l === "zh" || !has(/form an LLC/) ? undefined
      : [`${st} business licenses, LLC fee and sales tax: ${sf.length} state filings`, `${st} business licenses and LLC fee: ${sf.length} state filings`, `${st} business licenses and LLC fee`].find(x => x.length <= 64 && (!/sales tax/.test(x) || has(/sales tax/)));
    write(statePath(code, l), page({ l, path: statePath(code, l), alt: statePath(code, o), title, ...(seo ? { seoTitle: seo } : {}), desc: dek.slice(0, 300), body, ld: [ldc, ...(sqa.length ? [faqLd(l, sqa)] : [])], kind: "topic",
      crumbs: [[UI.guides[l], base(l) + "/"], [st, statePath(code, l)]] }));
    urls.push({ path: statePath(code, l), alt: statePath(code, o), type: "hub" });
  }

  /* a business in a state: the filings every city there shares, then what each city adds */
  for (const x of stateGuides) {
    const st = US_STATES[x.code][l], biz = x.biz.name[l], n = x.shared.length, nc = x.cities.length, path = stateGuidePath(x, l), dup = dupState.get(x);
    const one = nc === 1 ? x.cities[0].g.place.name[l] : "";
    const title = l === "zh" ? `在${st}开${biz}需要哪些执照和许可` : `Licenses and permits to open ${an(biz)} ${biz} in ${st}`;
    const answer = !nc
      ? (l === "zh" ? `在${st}开${biz}，无论开在哪里，都要办理 ${n} 项联邦和州级申请，之后还有所在地方政府的申请。以下按办理顺序列出这 ${n} 项的机构、办理方式和费用。`
        : `${an(biz) === "an" ? "An" : "A"} ${biz} in ${st} files ${n} federal and state filings wherever it opens, then the local ones its address calls for. Here are those ${n} in the order they are filed, with the agency, how each is filed and the fee.`)
      : l === "zh"
      ? `在${st}开${biz}，无论开在哪座城市，都要办理 ${n} 项联邦和州级申请，之后还有所在县、市各自的申请。以下按办理顺序列出这 ${n} 项的机构、办理方式和费用，${one ? `并列出${one}另需办理的申请` : `并列出 ${nc} 座城市各自另需办理的申请`}。`
      : `${an(biz) === "an" ? "An" : "A"} ${biz} in ${st} files ${n} federal and state filings wherever it opens, then its county's and city's own. Here are those ${n} in the order they are filed, with the agency, how each is filed and the fee, and what ${one || `each of ${plural(nc, "city", "cities")}`} adds.`;
    const desc = !nc
      ? (l === "zh" ? `在${st}开${biz}要办理的 ${n} 项联邦和州级执照、许可和登记，按顺序列出机构、办理方式、费用和官方链接。`
        : `The ${n} federal and state licenses, permits and registrations ${an(biz)} ${biz} files in ${st}, in order, with the agency, how each is filed, the fee and the official link.`)
      : l === "zh" ? `在${st}开${biz}要办理的 ${n} 项联邦和州级执照、许可和登记，按顺序列出机构、办理方式、费用和官方链接，${one ? `并列出${one}另需办理的申请` : `并列出 ${nc} 座城市另需办理的申请`}。`
      : `The ${n} federal and state licenses, permits and registrations ${an(biz)} ${biz} files in ${st}, in order, with the agency, how each is filed, the fee and the official link, and what ${one ? `${one} adds` : `${plural(nc, "city", "cities")} add`}.`;
    const dupLine = dup ? (l === "zh" ? `与<a href="${stateGuidePath(dup, l)}">${esc(dup.biz.name.zh)}</a>的申请完全相同。` : `The same filings as <a href="${stateGuidePath(dup, l)}">${esc(dup.biz.plural.en.toLowerCase())}</a>.`) : "";
    const also = alsoState.get(x) ?? [];
    const alsoLine = also.length ? (l === "zh" ? `在${st}，${also.map(y => y.biz.name.zh).join("、")}办理的申请与此完全相同。` : `In ${st}, ${listEn(also.map(y => y.biz.plural.en.toLowerCase()))} file exactly the same filings.`) : "";
    const factsHtml = x.facts.length ? `<section class="kinds" id="differs" data-facts="${x.facts.map(k => k.id).join(",")}"><h2>${esc(l === "zh" ? `在${st}开${biz}有何不同` : `What's different for ${an(biz)} ${biz} in ${st}`)}</h2><p>${l === "zh" ? "以下每一项都出自机构官网原文。" : "Each of these is in the agency's own words."}</p>
${x.facts.map(k => `<div class="kfact"><h3>${esc(t(k.title, l))}</h3><p>${esc(t(k.text, l))}</p><blockquote lang="en">“${esc(k.proof.quote)}”</blockquote><p class="src">${esc(t(k.agency, l))}<a href="${esc(k.proof.read)}" rel="noopener">${l === "zh" ? `官方原文，读取于 ${seenDay(k.seen, l)}` : `The official page, read ${seenDay(k.seen, l)}`}</a></p></div>`).join("\n")}
</section>
` : "";
    const th = (h: string) => `<th scope="col">${h}</th>`;
    const rows = x.cities.map(c => `<tr><th scope="row"><a href="${guidePath(c.g, l)}">${esc(c.g.place.name[l])}</a></th><td>${c.local.length ? c.local.map(f => esc(t(f.title, l))).join(l === "zh" ? "、" : ", ") : (l === "zh" ? "没有另需办理的申请" : "Nothing further")}</td><td>${c.g.forms.length}</td></tr>`).join("\n");
    const others = stateGuides.filter(y => y.code === x.code && y !== x);
    // no full city guide in the state: say the local filings come on top, and state nothing about them
    const partialHere = stateCities(x.code);
    const citiesHtml = nc ? `<section class="glance" id="cities"><h2>${l === "zh" ? (one ? `${one}另需办理的申请` : `${st}各城市另需办理的申请`) : one ? `What ${one} adds` : `What each city in ${st} adds`}</h2><p>${l === "zh" ? "县和市的申请因地址而异。每座城市的完整清单见其指南。" : "County and city filings depend on the address. Each city's guide has its full list in order."}</p>
<div class="tscroll"><table class="lines gl"><thead><tr>${th(l === "zh" ? "城市" : "City")}${th(l === "zh" ? "县、市另需办理" : "County and city filings")}${th(l === "zh" ? "申请总数" : "Filings in all")}</tr></thead><tbody>
${rows}
</tbody></table></div></section>`
      : `<section class="glance" id="cities"><h2>${l === "zh" ? "地方一级的申请" : "Local filings"}</h2><p>${l === "zh" ? "地方一级的申请因地址而异，需在以上各项之外另行办理。" : "Local filings depend on the address and come on top of these."} ${partialHere.length
          ? (l === "zh" ? `目前已核实的部分见：${partialHere.map(p => `<a href="${cityPath(p, l)}">${esc(p.name.zh)}</a>`).join("、")}。` : `What we have verified so far: ${partialHere.map(p => `<a href="${cityPath(p, l)}">${esc(p.name.en)}</a>`).join(", ")}.`)
          : (l === "zh" ? `${st}目前还没有城市指南。` : `No city in ${st} has a guide here yet.`)}</p></section>`;
    const body = `${hero(title, answer, [...bitsFor(l, n), ...checkedBit(x.shared, l)])}
<div class="cols wrap"><div class="main">
${glance(x.shared, l, [esc(t(x.biz.note, l)), esc(alsoLine), dupLine].filter(Boolean).join(" "))}
${factsHtml}${steps(x.shared, l)}
${citiesHtml}
<section class="more"><h2>${l === "zh" ? `${st}的其他业务` : `Other businesses in ${st}`}</h2><ul class="links">${others.map(y => `<li><a href="${stateGuidePath(y, l)}">${esc(y.biz.plural[l])}</a></li>`).join("")}<li><a href="${statePath(x.code, l)}">${l === "zh" ? `${esc(st)}的州级申请一览` : `Every state filing in ${esc(st)}`}</a></li><li><a href="${bizPath(x.biz, l)}">${l === "zh" ? `其他地区的${esc(x.biz.name.zh)}` : `${esc(x.biz.plural.en)} in other places`}</a></li></ul></section>
${sourcing(l)}
</div>${rail(x.shared, l)}</div>`;
    const howto = { "@context": "https://schema.org", "@type": "HowTo", name: title, description: desc, inLanguage: inLang(l), dateModified: TODAY, publisher: PUB,
      step: x.shared.map((f, i) => ({ "@type": "HowToStep", position: i + 1, name: t(f.title, l), text: t(f.how, l), url: ORIGIN + path + `#s${i + 1}` })) };
    write(path, page({ l, path, alt: stateGuidePath(x, o), title, desc, body, kind: "guide", ctx: { biz: x.biz }, noindex: !!dup,
      ld: [articleLd({ l, path, title, desc: answer, forms: x.shared, about: { "@type": "State", name: st, addressCountry: "US" } }), howto],
      crumbs: [[UI.guides[l], base(l) + "/"], [st, statePath(x.code, l)], [x.biz.plural[l], path]] }));
    urls.push({ path, alt: stateGuidePath(x, o), type: "guide" });
  }

  /* the hub */
  const nGuides = guides.length + topicPages.length;
  const hubTitle = l === "zh" ? "每座城市开店所需的执照，一目了然" : "Every license to open, city by city";
  const hubDek = l === "zh" ? `品牌扩张最快的 ${placesUsed.length} 座城市，${BUSINESSES.length} 类业务，${FORMS.length} 张官方表格：每项申请的机构、顺序、费用和官方链接。` : `The ${placesUsed.length} cities brands are expanding into fastest, ${BUSINESSES.length} kinds of business and ${FORMS.length} official forms: every filing with its agency, order, fee and official link.`;
  const regionPanels = REGIONS.map(r => {
    const ps = placesUsed.filter(p => REGION(p.country) === r.id);
    return `<div class="panel" id="r-${r.id}" role="tabpanel" aria-labelledby="t-${r.id}"><ul class="citygrid">${ps.map(p => {
      const gs = guides.filter(g => g.place === p);
      return `<li class="city" data-f="${esc((p.name.en + " " + p.name.zh + " " + countryName(p.country).en + " " + countryName(p.country).zh).toLowerCase())}"><a class="city-h" href="${cityPath(p, l)}"><b>${esc(p.name[l])}</b><span>${esc(countryName(p.country)[l])}</span></a><p class="city-biz">${gs.slice(0, 5).map(g => `<a href="${guidePath(g, l)}">${esc(g.biz.plural[l])}</a>`).join("")}</p><a class="city-all" href="${cityPath(p, l)}">${l === "zh" ? `全部 ${gs.length + topicPages.filter(x => x.place === p).length} 份指南` : `All ${gs.length + topicPages.filter(x => x.place === p).length} guides`}</a></li>`;
    }).join("")}</ul></div>`;
  }).join("");
  const agencies = [...new Set(FORMS.map(f => where(f, l)))];
  const hub = `<header class="hero hub-hero wrap"><h1>${esc(hubTitle)}</h1><p class="dek">${esc(hubDek)}</p>
<form class="find" role="search"><label class="sr" for="q">${l === "zh" ? "搜索城市、表格或问题" : "Search cities, forms or questions"}</label><input id="q" type="search" autocomplete="off" data-index="/guides/search-${l}.json" placeholder="${l === "zh" ? "搜索全部 @@SEARCH_N@@ 页：城市、行业、许可、表格或问题" : "Search all @@SEARCH_N@@ pages: a city, business, permit, form or question"}"><p class="count" id="count" aria-live="polite"></p></form>
<dl class="stats"><div><dt>${l === "zh" ? "城市" : "Cities"}</dt><dd>${placesUsed.length}</dd></div><div><dt>${l === "zh" ? "指南" : "Guides"}</dt><dd>${nGuides}</dd></div><div><dt>${l === "zh" ? "官方表格" : "Official forms"}</dt><dd>${FORMS.length}</dd></div><div><dt>${l === "zh" ? "语言" : "Languages"}</dt><dd>${3 + WORLD_LANGS.length}</dd></div></dl>${sponsors(l)}</header>
<section class="wrap results" id="results" hidden aria-label="${l === "zh" ? "搜索结果" : "Search results"}"><ol class="rlist"></ol><button type="button" class="rmore" hidden>${l === "zh" ? "显示更多" : "Show more"}</button></section>
<section class="wrap block" id="cities"><h2 class="sec">${l === "zh" ? "品牌正在扩张的城市" : "Where brands are expanding"}</h2>
<div class="tabs" role="tablist" aria-label="${l === "zh" ? "地区" : "Region"}">${REGIONS.map((r, i) => `<button type="button" role="tab" id="t-${r.id}" aria-controls="r-${r.id}" aria-selected="${i === 0}">${esc(r.name[l])}<span>${placesUsed.filter(p => REGION(p.country) === r.id).length}</span></button>`).join("")}</div><noscript><style>.tabs{display:none!important}.panel~.panel{display:block!important}</style></noscript>
${regionPanels}</section>
<section class="wrap block" id="by-business"><h2 class="sec">${l === "zh" ? "按行业" : "By sector"}</h2>
${SECTORS.map(sc => ({ sc, hs: bizHubs.filter(x => x.b.sector === sc.id) })).filter(x => x.hs.length).map(({ sc, hs }) => `<div class="sector" id="sector-${sc.id}"><h3>${esc(sc.name[l])}</h3><ul class="qgrid">${hs.map(x => `<li><a href="${bizPath(x.b, l)}">${esc(x.b.plural[l])}</a></li>`).join("")}</ul></div>`).join("\n")}</section>
<section class="wrap block" id="by-permit"><h2 class="sec">${l === "zh" ? "按许可类型" : "By kind of permit"}</h2><ul class="qgrid"><li><a href="${renewalsPath(l)}">${l === "zh" ? `${RENEWAL_YEAR} 年续期截止日期` : `Renewal deadlines for ${RENEWAL_YEAR}`}</a></li>${permitHubs.map(x => `<li><a href="${permitPath(x.tp, l)}">${esc(x.tp.title(l === "zh" ? "各城市" : "each city", l))}</a></li>`).join("")}</ul></section>
<section class="wrap block" id="by-state"><h2 class="sec">${l === "zh" ? "按美国州" : "By US state"}</h2><ul class="qgrid">${STATE_HUBS.map(c => `<li><a href="${statePath(c, l)}">${esc(US_STATES[c][l])}</a></li>`).join("")}</ul></section>
<section class="wrap block" id="compare"><h2 class="sec">${esc(COMPARE_HUB[l])}</h2><ul class="qgrid">${[...BEST.map(b => [b.slug, b.title[l]]), ...VS_ONE.map(v => [v.slug, v.title[l]]), ...VS_BIZ_OK.map(s => { const bz = guides.find(g => g.biz.slug === s)!.biz; return [`ways-to-license-${an(s)}-${s}`, l === "zh" ? `开${bz.name.zh}办理执照的四种方式` : `${bz.plural.en}: four ways to get licensed`]; })].map(([s, n]) => `<li><a href="${bestPath(s, l)}">${esc(n)}</a></li>`).join("")}</ul></section>
<section class="wrap block" id="answers"><h2 class="sec">${UI.answers[l]}</h2><ul class="qgrid">${ANSWERS.map(a => `<li data-f="${esc((a.q.en + " " + a.q.zh).toLowerCase())}"><a href="${answerPath(a.slug, l)}">${esc(a.q[l])}</a></li>`).join("")}</ul></section>
<section class="wrap block" id="languages"><h2 class="sec">${l === "zh" ? "其他语言：企业进入美国" : "In other languages: entering the US"}</h2><ul class="qgrid">${WORLD_LANGS.map(x => `<li><a href="${worldHub(x.code)}" hreflang="${x.code}" lang="${x.code}">${esc(x.ui.name)}: ${esc(x.ui.hubTitle)}</a></li>`).join("")}<li><a href="/guides/mx/licencia-de-funcionamiento-restaurante-cdmx.html" hreflang="es-MX" lang="es-MX">Licencia de funcionamiento para un restaurante en la CDMX</a></li><li><a href="/guides/pt/brasil/licenca-de-funcionamento-restaurante-sao-paulo.html" hreflang="pt-BR" lang="pt-BR">Licença de funcionamento para restaurante em São Paulo</a></li><li><a href="/guides/zh/world/sao-paulo-restaurant-licenses.html" hreflang="zh-CN" lang="zh-CN">在巴西圣保罗开餐厅需要哪些执照</a></li><li><a href="/guides/kz/almaty/otkrytie-restorana.html" hreflang="ru-KZ" lang="ru-KZ">Как открыть ресторан или кафе в Алматы</a></li><li><a href="/guides/zh/world/almaty-restaurant-licenses.html" hreflang="zh-CN" lang="zh-CN">在哈萨克斯坦阿拉木图开餐厅需要哪些执照</a></li><li><a href="/guides/espana/madrid/licencia-apertura-restaurante.html" hreflang="es-ES" lang="es-ES">Licencia para abrir un restaurante en Madrid</a></li><li><a href="/guides/zh/world/madrid-restaurant-licenses.html" hreflang="zh-CN" lang="zh-CN">在西班牙马德里开餐厅需要哪些许可</a></li></ul></section>
<section class="wrap block" id="forms"><h2 class="sec">${UI.forms[l]}</h2>
${agencies.map(w => { const fs = FORMS.filter(f => where(f, l) === w); return `<details class="fgroup"${w === (l === "zh" ? "美国联邦" : "US federal") ? " open" : ""}><summary><b>${esc(w)}</b><span>${fs.length}</span></summary><ul class="fgrid">${fs.map(f => `<li data-f="${esc((f.form + " " + f.title.en + " " + f.title.zh + " " + f.agency.en + " " + f.agency.zh).toLowerCase())}"><a href="${formPath(f, l)}"><b>${esc(f.form)}</b><span>${esc(t(f.title, l))}</span></a></li>`).join("")}</ul></details>`; }).join("")}
</section>`;
  const ld = [{ "@context": "https://schema.org", "@type": "CollectionPage", "@id": ORIGIN + base(l) + "/#page", name: hubTitle, description: hubDek, inLanguage: inLang(l), url: ORIGIN + base(l) + "/", isPartOf: { "@id": SITE_ID }, publisher: PUB, dateModified: TODAY }, ORG,
    websiteLd(SEARCH_PATH)];
  write(base(l) + "/", page({ l, path: base(l) + "/", alt: base(o) + "/", title: hubTitle, desc: hubDek, body: hub, ld, kind: "hub", crumbs: [[UI.home[l], "/"], [UI.guides[l], base(l) + "/"]] }));
  urls.push({ path: base(l) + "/", alt: base(o) + "/", type: "hub" });
}

for (const l of ["en", "zh"] as L[]) compareSection(l, l === "en" ? "zh" : "en");

/* ------------------------------------------------------------ the answers in five more languages (scripts/guides-world.mts)
   A hub and an answer per question in German, French, Greek, Italian and Spanish, for a business from those markets
   entering the US. The words are the English answers' and the forms library's, in that language; the fees, links and
   official names are the library's own. Each answer names the English and Chinese answer and the other languages as
   alternates (and they name it back), so a search engine shows each reader the page in their language. */
const W_CRUMBS: Record<WL, string> = { de: "Navigationspfad", fr: "Fil d'Ariane", el: "Διαδρομή πλοήγησης", it: "Percorso", es: "Ruta de navegación", ja: "パンくずリスト", ko: "탐색 경로", vi: "Đường dẫn điều hướng", cs: "Drobečková navigace", ru: "Навигационная цепочка" };
const W_CHECKED: Record<WL, string> = { de: "Quellen geprüft am", fr: "Sources vérifiées le", el: "Έλεγχος πηγών στις", it: "Fonti verificate il", es: "Fuentes verificadas el", ja: "出典確認日", ko: "출처 확인일", vi: "Nguồn được kiểm tra ngày", cs: "Zdroje ověřeny", ru: "Источники проверены" };
const W_SOURCE: Record<WL, string> = { de: "Quelle", fr: "Source", el: "Πηγή", it: "Fonte", es: "Fuente", ja: "出典", ko: "출처", vi: "Nguồn", cs: "Zdroj", ru: "Источник" };
const W_FAIL: Record<WL, string> = {
  de: "Das wurde nicht gespeichert. Versuchen Sie es noch einmal oder schreiben Sie an support@placetta.com.", fr: "L'envoi n'a pas abouti. Réessayez ou écrivez à support@placetta.com.",
  el: "Δεν αποθηκεύτηκε. Δοκιμάστε ξανά ή γράψτε στο support@placetta.com.", it: "Il salvataggio non è riuscito. Riprova o scrivi a support@placetta.com.",
  es: "No se ha guardado. Inténtalo de nuevo o escribe a support@placetta.com.", ja: "保存できませんでした。もう一度お試しいただくか、support@placetta.comまでご連絡ください。",
  ko: "저장되지 않았습니다. 다시 시도하시거나 support@placetta.com으로 문의해 주십시오.", vi: "Chưa lưu được. Vui lòng thử lại hoặc viết tới support@placetta.com.",
  cs: "Uložení se nezdařilo. Zkuste to znovu nebo napište na support@placetta.com.", ru: "Не удалось сохранить. Попробуйте еще раз или напишите на support@placetta.com.",
};
const W_PRIVATE: Record<WL, string> = {
  de: "Placetta ist ein privates Unternehmen, keine Behörde. Sie können die Registrierung auch selbst und kostenlos bei der FDA erneuern.", fr: "Placetta est une entreprise privée, pas une administration. Vous pouvez aussi renouveler vous-même, gratuitement, auprès de la FDA.",
  el: "Το Placetta είναι ιδιωτική εταιρεία, όχι κρατική υπηρεσία. Μπορείτε να ανανεώσετε και μόνοι σας, δωρεάν, στην FDA.", it: "Placetta è una società privata, non un ente pubblico. Puoi anche rinnovare da solo, gratis, presso la FDA.",
  es: "Placetta es una empresa privada, no un organismo público. También puedes renovar por tu cuenta, gratis, ante la FDA.", ja: "Placettaは民間企業であり、政府機関ではありません。FDAのサイトで、ご自身で無料で更新することもできます。",
  ko: "Placetta는 정부 기관이 아닌 민간 기업입니다. FDA 사이트에서 직접 무료로 갱신하실 수도 있습니다.", vi: "Placetta là công ty tư nhân, không phải cơ quan nhà nước. Bạn cũng có thể tự gia hạn miễn phí với FDA.",
  cs: "Placetta je soukromá firma, ne úřad. Registraci můžete u FDA obnovit i sami a zdarma.", ru: "Placetta является частной компанией, а не государственным органом. Вы также можете продлить регистрацию в FDA самостоятельно и бесплатно.",
};
const W_MONEY = (n: number, code: string) => new Intl.NumberFormat(code, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
// Japanese has no spaces between words, so a description cut at the last space came out as "Form…" (2026-12-18):
// it is cut at the last full stop that fits instead, and only past that at a word.
const clipDesc = (t: string) => { if (t.length <= 155) return t; const cut = t.slice(0, 154), stop = cut.lastIndexOf("。"); if (stop > 40) return cut.slice(0, stop + 1); return cut.replace(/\s+\S*$/, "") + "…"; };
const wui = (l: WL) => WORLD_LANGS.find(x => x.code === l)!;
/** A world page's alternates: itself and its other-language versions, all named on each, with x-default for the English page. */
const altTags = (alts: [string, string][]) => alts.map(([h, p]) => `<link rel="alternate" hreflang="${h}" href="${ORIGIN}${p}">`).join("\n");
function worldPage(o: { l: WL; path: string; title: string; desc: string; body: string; ld: unknown[]; crumbs: [string, string][]; alts: [string, string][]; hant?: string; english: string; kind: string; langs: [string, string, string][]; offer?: { w: WorldOffer; form: string; name: string } }) {
  const { ui, og } = wui(o.l), url = ORIGIN + o.path, w = o.offer?.w, form = o.offer && formById(o.offer.form), sold = form && offerOf(form);
  const priced = (x: string) => x.replace("{r}", W_MONEY(RENEWAL_USD, o.l)).replace("{n}", W_MONEY(sold?.kind === "file" ? sold.usd : 0, o.l));
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: o.crumbs.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: ORIGIN + path })) };
  return `<!doctype html>
<html lang="${o.l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(clipTitle(o.title))} | Placetta</title>
<meta name="description" content="${esc(o.desc)}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<link rel="canonical" href="${url}">
${altTags(o.alts)}${o.hant ? "\n" + hantAlternates(o.hant) : ""}
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}/guides/og.png">
<meta property="og:site_name" content="Placetta">
<meta property="og:locale" content="${og}">
<meta property="article:modified_time" content="${TODAY}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(o.title)}">
<meta name="twitter:description" content="${esc(o.desc)}">
<meta name="twitter:image" content="${ORIGIN}/guides/og.png">
${FAVICON}
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="/guides/guides.css">
${[crumbs, ...o.ld].map(ldTag).join("\n")}
<script src="/guides/guides.js" defer></script>
</head>
<body class="pg-${o.kind} pg-world" data-app="${WORLD_LANGS.find(x => x.code === o.l)!.app}">
<a class="skip" role="link" tabindex="0" data-to="main">${esc(ui.skip)}</a>
<header class="top"><div class="wrap">
  <a class="brand" href="/" aria-label="Placetta">${BRAND}</a>
  <nav class="topnav" aria-label="${esc(ui.hub)}"><a href="${worldHub(o.l)}">${esc(ui.hub)}</a></nav>
  <a class="lang" href="${o.english}" hreflang="en" lang="en">English</a>
  <a class="btn" ${w ? 'role="link" tabindex="0" data-to="get-plan"' : 'href="/app/" data-plan="" data-sell=""'} data-track="nav_cta">${esc(ui.plan)}</a>
</div></header>
<main id="main">
<nav class="crumbs wrap" aria-label="${esc(W_CRUMBS[o.l])}"><ol>${o.crumbs.map(([n, p], i) => (i < o.crumbs.length - 1 ? `<li><a href="${p}">${esc(n)}</a></li>` : `<li aria-current="page">${esc(n)}</li>`)).join("")}</ol></nav>
${o.body}
<section class="convert" id="get-plan"><div class="wrap">
<div class="cv-copy">
<h2>${esc(w ? w.head : ui.cvHead)}</h2>
<p>${esc(w ? priced(w.body) : ui.cvBody)}</p>
<ul class="cv-points">${ui.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
</div>
<form class="cv-form" data-lead data-err-company="${esc(ui.errCompany)}" data-err-email="${esc(ui.errEmail)}"${w ? ` data-file="${o.offer!.form}" data-name="${esc(o.offer!.name)}" data-done-h="${esc(w.doneH)}" data-done-p="${esc(w.doneP)}" data-done-a="${esc(w.doneA)}" data-err-save="${esc(W_FAIL[o.l])}"` : ""} method="post" novalidate>
${w ? '<input type="hidden" name="need" value="renewal">' : ""}<input type="hidden" name="sell" value=""><input type="hidden" name="business" value=""><input type="hidden" name="city" value="">
<label><span>${esc(ui.company)}</span><input name="company" autocomplete="organization" required maxlength="120"></label>
${w ? "" : `<label><span>${esc(ui.where)}</span><input name="address" autocomplete="address-level1" maxlength="200"></label>`}
<label><span>${esc(ui.email)}</span><input name="email" type="email" autocomplete="email" required maxlength="254"></label>
<button class="btn big" type="submit">${esc(w ? w.btn : ui.plan)}</button>
<p class="cv-fine">${esc(ui.cvFine)}</p>${w ? `\n<p class="cv-fine">${esc(W_PRIVATE[o.l])}</p>` : ""}
<p class="cv-err" role="alert" hidden></p>
</form>
</div></section>
</main>
<a class="dock" ${w ? 'role="link" tabindex="0" data-to="get-plan"' : 'href="/app/" data-plan="" data-sell=""'} data-track="dock_cta">${esc(w ? w.btn : ui.plan)}</a>
<footer class="foot"><div class="wrap">
  ${sponsors(o.l, ui.sponsored)}
  <a class="brand" href="/" aria-label="Placetta">${BRAND}</a>
  <p>${esc(ui.foot)}</p>
  <nav class="langs" aria-label="${esc(ui.otherLangs)}">${o.langs.map(([code, name, href]) => `<a href="${href}" hreflang="${code}" lang="${code}">${esc(name)}</a>`).join("")}</nav>
  <nav class="site"><a href="/">${esc(ui.home)}</a><a href="/pricing" hreflang="en">Pricing</a><a href="/about">${esc(ui.about)}</a><a href="/privacy">${esc(ui.privacy)}</a><a href="/terms">${esc(ui.terms)}</a></nav>
  <small>Placetta © 2016–2026</small>
</div></footer>
</body>
</html>
`;
}
const worldLd = (o: { l: WL; path: string; title: string; desc: string; forms?: OfficialForm[]; type?: string }) => ({
  "@context": "https://schema.org", "@type": o.type ?? "Article", "@id": ORIGIN + o.path + "#article", headline: o.title.slice(0, 110), name: o.title, description: o.desc,
  inLanguage: o.l, url: ORIGIN + o.path, mainEntityOfPage: ORIGIN + o.path, isPartOf: { "@id": SITE_ID }, datePublished: PUBLISHED, dateModified: TODAY,
  author: PUB, publisher: PUB, image: ORIGIN + "/guides/og.png",
  ...(o.forms?.length ? { citation: [...new Set(o.forms.map(f => f.url))].map(u => ({ "@type": "CreativeWork", url: u })) } : {}),
});
const worldUrls: { path: string; alts: [string, string][] }[] = [];
for (const { code: l, ui } of WORLD_LANGS) {
  const hubPath = worldHub(l), hubAlts = WORLD_LANGS.map(x => [x.code, worldHub(x.code)] as [string, string]);
  const others = (pick: (x: WL) => string, en: string, zh?: string): [string, string, string][] => [["en", "English", en], ...(zh ? [["zh-CN", "中文", zh] as [string, string, string]] : []), ...WORLD_LANGS.filter(x => x.code !== l).map(x => [x.code, x.ui.name, pick(x.code)] as [string, string, string])];
  for (const tp of WORLD_TOPICS) {
    const said = tp.t[l], en = ANSWERS.find(a => a.slug === tp.en);
    if (!en) throw new Error(`guides-world: no English answer ${tp.en}`);
    const forms = tp.forms.map(id => { const f = formById(id); if (!f) throw new Error(`guides-world: no form ${id}`); return f; });
    const path = worldPath(l, said.slug), enPath = answerPath(tp.en, "en"), zhPath = answerPath(tp.en, "zh");
    const items = forms.map(f => {
      const w = WORLD_FORMS[f.id]?.[l], ag = WORLD_AGENCY[f.id]?.[l];
      if (!w || !ag) throw new Error(`guides-world: ${f.id} has no ${l} words`);
      const feeText = w.fee ?? (f.fee === 0 ? ui.free : typeof f.fee === "number" ? W_MONEY(f.fee, l) : "");
      return `<li><h3>${esc(w.title)}</h3><p class="by">${esc(ag)}<span>${esc(ui.formLabel)}: ${esc(f.form)}</span></p><p>${esc(w.how)}</p>${feeText ? `<dl class="facts"><div><dt>${esc(ui.fee)}</dt><dd>${esc(feeText)}</dd></div></dl>` : ""}<p class="src"><a href="${esc(f.url)}" rel="noopener">${esc(ui.agencySite)}</a></p></li>`;
    }).join("");
    const checked = checkedOf(forms);
    // two lines of facts, not three: every card links its agency and the fine print says where the facts come from, and a
    // third ("Sources: the agencies' sites") stood alone on its line at 768 in French, Greek and Spanish (fit-check --align)
    const bits = [`${esc(ui.updated)} ${fmtWorld(TODAY, l)}`, ...(checked ? [`${esc(W_CHECKED[l])} ${seenDay(checked, l)}`] : [esc(ui.sources)])];
    const body = `${hero(said.q, said.a, bits)}
<div class="cols wrap"><div class="main">
<section><h2>${esc(ui.formsH)}</h2><ol class="cards">${items}</ol></section>
${[...(en.source ? [en.source] : []), ...(en.sources ?? [])].filter(x => new URL(x.url).hostname.endsWith(".gov")).map(x => `<p class="src">${esc(W_SOURCE[l])}: <a href="${esc(x.url)}" rel="noopener">${esc(new URL(x.url).hostname.replace(/^www\./, ""))}</a></p>`).join("\n")}
<p class="fine">${esc(ui.fine)} <a href="/editorial.html" hreflang="en">${esc(ui.howWeSource)}</a></p>
</div>
<aside class="rail"><div class="rail-in"><p class="rail-h">${esc(ui.more)}</p><ul>${WORLD_TOPICS.filter(x => x !== tp).map(x => `<li><a href="${worldPath(l, x.t[l].slug)}">${esc(x.t[l].q)}</a></li>`).join("")}</ul></div></aside>
</div>`;
    const alts: [string, string][] = [["en", enPath], ["zh-CN", zhPath], ...WORLD_LANGS.map(x => [x.code, worldPath(x.code, tp.t[x.code].slug)] as [string, string]), ["x-default", enPath]];
    const desc = clipDesc(said.a);
    write(path, worldPage({ l, path, title: said.q, desc, body, kind: "answer", english: enPath, ...(tp.offer ? { offer: { w: tp.offer[l], form: tp.forms[0], name: t(forms[0].title, "en") } } : {}), hant: ORIGIN + hantPath(zhPath), alts,
      langs: others(c => worldPath(c, tp.t[c].slug), enPath, zhPath),
      crumbs: [[ui.hub, hubPath], [said.q, path]],
      ld: [worldLd({ l, path, title: said.q, desc: said.a, forms }), { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: l, mainEntity: [{ "@type": "Question", name: said.q, acceptedAnswer: { "@type": "Answer", text: said.a } }] }] }));
    urls.push({ path, alt: enPath, type: "world" }); worldUrls.push({ path, alts });
  }
  const hubBody = `<header class="hero hub-hero wrap"><h1>${esc(ui.hubTitle)}</h1><p class="dek">${esc(ui.hubDek)}</p></header>
<section class="wrap block" id="answers"><h2 class="sec">${esc(ui.hubList)}</h2><ul class="qgrid">${WORLD_TOPICS.map(x => `<li><a href="${worldPath(l, x.t[l].slug)}">${esc(x.t[l].q)}</a></li>`).join("")}</ul></section>
<section class="wrap block"><h2 class="sec">${esc(ui.whyH)}</h2><p class="lede">${esc(ui.whyP)}</p><p><a href="/guides/" hreflang="en">${esc(ui.guidesLink)}</a></p></section>`;
  write(hubPath, worldPage({ l, path: hubPath, title: ui.hubTitle, desc: clipDesc(ui.hubDek), body: hubBody, kind: "hub", english: "/guides/", alts: hubAlts,
    langs: [["en", "English", "/guides/"], ...WORLD_LANGS.filter(x => x.code !== l).map(x => [x.code, x.ui.name, worldHub(x.code)] as [string, string, string])],
    crumbs: [[ui.hub, hubPath]],
    ld: [{ "@context": "https://schema.org", "@type": "CollectionPage", "@id": ORIGIN + hubPath + "#page", name: ui.hubTitle, description: ui.hubDek, inLanguage: l, url: ORIGIN + hubPath, isPartOf: { "@id": SITE_ID }, publisher: PUB, dateModified: TODAY,
      hasPart: WORLD_TOPICS.map(x => ({ "@type": "Article", name: x.t[l].q, url: ORIGIN + worldPath(l, x.t[l].slug) })) }] }));
  urls.push({ path: hubPath, alt: "/guides/", type: "world" }); worldUrls.push({ path: hubPath, alts: hubAlts });
}

/* ------------------------------------------------------------ local-language pages for markets competitors overlook
   The founder, 2026-12-29: "add us to ... countries our competitors arent pushing" and "we will offer in native language
   and localization for each region". The ranked pick is /mnt/project-files/seo/overlooked-markets.md. Each page is
   written for how people there search, in their language and currency, and every fact is one an official government page
   states (read 2026-12-29, linked on the page). Placetta is said to do something in a country only where the live site
   or product supports it: Mexico City has full city guides; São Paulo has none yet, so its pages offer the plan and claim
   no filing. */
type LocalRow = { name: string; agency: string; fee: string; how: string; url: string };
type Local = { path: string; lang: string; og: string; title: string; desc: string; answer: string; tableH: string; cols: [string, string, string, string]; rows: LocalRow[]; secs: [string, string][]; faq: [string, string][]; alts: [string, string][]; ui: { skip: string; updated: string; sources: string; checked: string; fine: string; cvHead: string; cvBody: string; plan: string; home: string; guides: string; crumbs: string; related: string; links: [string, string][] } };
const LOCAL: Local[] = [
  { path: "/guides/mx/licencia-de-funcionamiento-restaurante-cdmx.html", lang: "es-MX", og: "es_MX",
    title: "Licencia de funcionamiento para un restaurante en la CDMX: qué trámites pide la ley",
    desc: "Qué necesita un restaurante para abrir en la Ciudad de México: aviso en SIAPEM, uso de suelo, protección civil, visto bueno y aviso sanitario, con la fuente oficial de cada uno.",
    answer: "En la Ciudad de México no existe una sola \"licencia de funcionamiento\". Un restaurante presenta un aviso ante SEDECO en el sistema SIAPEM, con su Certificado Único de Zonificación de Uso del Suelo, y además el aviso de funcionamiento sanitario. Con más de 50 personas de aforo pide además un visto bueno de seguridad y operación, y con más de 100 personas y 250 m², un programa interno de protección civil.",
    tableH: "Los trámites de un restaurante en la CDMX", cols: ["Trámite", "Dependencia", "Costo", "Cómo se presenta"],
    rows: [
      { name: "Aviso de funcionamiento del establecimiento mercantil (impacto vecinal o bajo impacto)", agency: "SEDECO", fee: "Aviso de bajo impacto: gratuito, según la guía de SEDECO", how: "En línea, en SIAPEM (Sistema Electrónico de Avisos y Permisos de Establecimientos Mercantiles)", url: "https://www.sedeco.cdmx.gob.mx/storage/app/media/uploaded-files/Apertura%20de%20Negocios.pdf" },
      { name: "Certificado Único de Zonificación de Uso del Suelo", agency: "SEDUVI", fee: "Derechos según el Código Fiscal de la CDMX", how: "Se exige antes del aviso (Ley de Establecimientos Mercantiles, art. 31, fr. VII)", url: "https://www.sedeco.cdmx.gob.mx/storage/app/media/uploaded-files/Apertura%20de%20Negocios.pdf" },
      { name: "Programa Interno de Protección Civil (más de 100 personas y más de 250 m²)", agency: "Alcaldía; lo revisa y registra la SGIRPC", fee: "Honorarios del tercero acreditado, variables", how: "Autodiagnóstico y tercero acreditado; hasta 120 días después de la apertura", url: "https://proteccioncivil.cdmx.gob.mx/storage/app/uploads/public/69e/7fd/038/69e7fd038c02d973911840.pdf" },
      { name: "Visto Bueno de Seguridad y Operación (aforo de más de 50 personas)", agency: "Ventanilla Única de la alcaldía", fee: "Gratuito, según la guía de SEDECO", how: "En ventanilla", url: "https://www.sedeco.cdmx.gob.mx/storage/app/media/uploaded-files/Apertura%20de%20Negocios.pdf" },
      { name: "Aviso de funcionamiento sanitario o licencia sanitaria (solo uno de los dos)", agency: "Secretaría de Salud de la CDMX (AGEPSA) y COFEPRIS", fee: "Gratuito en línea, según AGEPSA", how: "En línea", url: "https://agepsa.cdmx.gob.mx/storage/app/uploads/public/67b/7ad/72f/67b7ad72f21bb445765795.pdf" }],
    secs: [
      ["¿Mi restaurante es de impacto vecinal o de bajo impacto?", "La Ley de Establecimientos Mercantiles de la Ciudad de México lista los restaurantes como de impacto vecinal (art. 19, fr. II) y la venta de alimentos preparados como de bajo impacto (art. 35, fr. XIII). En ambos casos se presenta un aviso, no un permiso, según el texto de la ley actualizado al 21 de agosto de 2026. Una guía anterior de SEDECO llama \"solicitud de permiso\" al trámite de impacto vecinal; si tu local vende alcohol o tiene otro giro, confirma en SIAPEM cuál te toca."],
      ["¿Qué pide el aviso de un restaurante de impacto vecinal?", "Entre otros requisitos, el artículo 31 de la ley pide el Certificado Único de Zonificación de Uso del Suelo y el comprobante de pago de los derechos que correspondan (fr. XII)."],
      ["¿Cuándo necesito protección civil?", "La ley exige el Programa Interno de Protección Civil cuando el local recibe a más de 100 personas y mide más de 250 m² (art. 10, fr. X). Lo elabora un tercero acreditado y se presenta hasta 120 días después de abrir, según la guía de SEDECO."]],
    faq: [["¿Cuánto cuesta la licencia de funcionamiento de un restaurante en la CDMX?", "El aviso de bajo impacto en SIAPEM es gratuito según la guía de SEDECO, y el aviso sanitario es gratuito en línea según AGEPSA. El uso de suelo paga derechos según el Código Fiscal, y el programa de protección civil, cuando aplica, los honorarios del tercero acreditado."],
      ["¿Una empresa extranjera puede abrir un restaurante en la CDMX?", "Sí. Primero necesita su sociedad y su RFC en México, y luego los mismos trámites del local que cualquier restaurante."]],
    alts: [["es-MX", "/guides/mx/licencia-de-funcionamiento-restaurante-cdmx.html"]],
    ui: { skip: "Ir al contenido", updated: "Actualizado", sources: "Fuentes: páginas oficiales del gobierno", checked: "Fuentes verificadas el 29 de diciembre de 2026", fine: "Información general, no asesoría legal. Cada dato viene de una página oficial; los requisitos cambian, así que confírmalos en la página de la dependencia antes de presentar. Investigación dirigida por Elizabeth von der Leyen, Head of Global Research de Placetta.", cvHead: "Tu lista de trámites para tu dirección", cvBody: "Placetta reúne todos los trámites que necesita tu local, llena los formularios oficiales con tus datos, anota los plazos y te lo presenta todo para que lo apruebes.", plan: "Obtener mi plan", home: "Inicio", guides: "Guías", crumbs: "Ruta de navegación", related: "Guías relacionadas",
      links: [["/guides/mexico-city/restaurant.html", "Guía de la Ciudad de México en inglés (Restaurants in Mexico City)"], ["/guides/es/", "Guía de Estados Unidos en español"]] } },
  { path: "/guides/pt/brasil/licenca-de-funcionamento-restaurante-sao-paulo.html", lang: "pt-BR", og: "pt_BR",
    title: "Licença de funcionamento para restaurante em São Paulo: viabilidade, CCM, alvará e vigilância sanitária",
    desc: "O que um restaurante precisa para abrir na cidade de São Paulo: viabilidade, inscrição no CCM, Auto de Licença de Funcionamento e licença sanitária, com a fonte oficial de cada etapa.",
    answer: "Na cidade de São Paulo, um restaurante abre pelo Empreenda Fácil e pela REDESIM: consulta de viabilidade do endereço, inscrição municipal no CCM, Auto de Licença de Funcionamento com o Certificado de Licenciamento Integrado e licença sanitária. A licença sanitária não depende de pagamento de taxas, segundo a portaria da Saúde; a TFE é cobrada à parte.",
    tableH: "As etapas de um restaurante em São Paulo", cols: ["Etapa", "Órgão", "Custo", "Como se faz"],
    rows: [
      { name: "Consulta de viabilidade (endereço e risco)", agency: "Prefeitura de São Paulo, Empreenda Fácil", fee: "Não informado na página", how: "VRE | REDESIM, \"Nova Viabilidade\"", url: "https://empreendafacil.prefeitura.sp.gov.br/arquivos/2021/servico-3/primeiraetapa.pdf" },
      { name: "Inscrição municipal (CCM)", agency: "Secretaria Municipal da Fazenda", fee: "Não informado na página", how: "Empreenda Fácil, ou requerimento de inscrição no CCM pela internet", url: "https://prefeitura.sp.gov.br/fazenda/servicos/ccm" },
      { name: "Auto de Licença de Funcionamento (ALF), com o Certificado de Licenciamento Integrado (CLI)", agency: "Prefeitura; subprefeitura para atividades de alto risco", fee: "Não informado na página", how: "VRE | REDESIM, \"Novo Licenciamento\", depois \"Emitir CLI\" (risco médio)", url: "https://empreendafacil.prefeitura.sp.gov.br/arquivos/2021/servico-3/terceiraetapa.pdf" },
      { name: "Licença de Funcionamento Sanitária (número CMVS)", agency: "Vigilância sanitária municipal, coordenada pela Covisa; UVIS no alto risco", fee: "Não condicionada ao pagamento de taxas (art. 40 da portaria)", how: "Portal Integrador Estadual; no risco médio, o CLI equivale à licença sanitária", url: "https://prefeitura.sp.gov.br/documents/d/saude/portaria-266_25_completa_rev-11_-22062026-1-pdf" },
      { name: "TFE, Taxa de Fiscalização de Estabelecimentos", agency: "Secretaria Municipal da Fazenda", fee: "Conforme a tabela por CNAE", how: "Pagamento por DAMSP", url: "https://www.prefeitura.sp.gov.br/cidade/secretarias/fazenda/servicos/taxas/index.php?p=2540" }],
    secs: [
      ["Quanto tempo leva para abrir uma empresa em São Paulo?", "A Prefeitura informou em 24 de novembro de 2025 que o Empreenda Fácil reduziu a abertura de empresas \"de 100 dias para 22 horas\". O prazo do restaurante depende ainda do risco da atividade e das vistorias."],
      ["Restaurante de risco médio precisa ir à UVIS?", "Segundo a portaria da Saúde, no risco médio o CLI emitido no licenciamento equivale à Licença de Funcionamento Sanitária; no alto risco, a licença é tratada na UVIS. Confira o risco do seu CNAE na consulta de viabilidade."]],
    faq: [["Uma empresa estrangeira pode abrir um restaurante em São Paulo?", "Sim. Ela precisa primeiro da empresa brasileira e do CNPJ, e depois das mesmas etapas municipais de qualquer restaurante."],
      ["A licença sanitária tem taxa?", "Não. O art. 40 da portaria diz que a licença não está condicionada ao pagamento de taxas ou emolumentos. A TFE, da Fazenda, é uma taxa separada."]],
    alts: [["pt-BR", "/guides/pt/brasil/licenca-de-funcionamento-restaurante-sao-paulo.html"], ["zh-CN", "/guides/zh/world/sao-paulo-restaurant-licenses.html"]],
    ui: { skip: "Ir para o conteúdo", updated: "Atualizado", sources: "Fontes: páginas oficiais do governo", checked: "Fontes verificadas em 29 de dezembro de 2026", fine: "Informação geral, não é aconselhamento jurídico. Cada dado vem de uma página oficial; as exigências mudam, então confirme na página do órgão antes de protocolar. Pesquisa coordenada por Elizabeth von der Leyen, Head of Global Research da Placetta.", cvHead: "A lista de etapas para o seu endereço", cvBody: "Diga o endereço e o tipo de negócio, e a Placetta monta a lista de etapas, na ordem, a partir das páginas oficiais.", plan: "Receber minha lista", home: "Início", guides: "Guias", crumbs: "Navegação", related: "Leia também",
      links: [["/guides/", "Placetta license guides (English)"]] } },
  { path: "/guides/zh/world/sao-paulo-restaurant-licenses.html", lang: "zh-CN", og: "zh_CN",
    title: "在巴西圣保罗开餐厅需要哪些执照：可行性查询、CCM、营业许可和卫生许可",
    desc: "中国餐饮品牌在圣保罗市开店的市政步骤：地址可行性查询、市政登记 CCM、营业许可 ALF 和卫生许可，每一步附市政府官方来源。",
    answer: "在巴西圣保罗市开餐厅，通过市政府的 Empreenda Fácil 和 REDESIM 系统办理：先查询地址可行性，再办理市政登记（CCM），然后取得附综合许可证书（CLI）的营业许可（ALF）和卫生许可。根据卫生部门条例，卫生许可不以缴费为条件；机构检查费（TFE）另行缴纳。",
    tableH: "圣保罗餐厅的办理步骤", cols: ["步骤", "机构", "费用", "办理方式"],
    rows: [
      { name: "地址可行性查询（地址与风险等级）", agency: "圣保罗市政府 Empreenda Fácil", fee: "页面未注明", how: "VRE | REDESIM 的 \"Nova Viabilidade\"", url: "https://empreendafacil.prefeitura.sp.gov.br/arquivos/2021/servico-3/primeiraetapa.pdf" },
      { name: "市政登记（CCM）", agency: "市财政局", fee: "页面未注明", how: "Empreenda Fácil，或在网上提交 CCM 登记申请", url: "https://prefeitura.sp.gov.br/fazenda/servicos/ccm" },
      { name: "营业许可（ALF），附综合许可证书（CLI）", agency: "市政府；高风险业务由区政府办理", fee: "页面未注明", how: "VRE | REDESIM 的 \"Novo Licenciamento\"，再\"Emitir CLI\"（中风险）", url: "https://empreendafacil.prefeitura.sp.gov.br/arquivos/2021/servico-3/terceiraetapa.pdf" },
      { name: "卫生营业许可（CMVS 编号）", agency: "市卫生监督系统，由 Covisa 协调；高风险在 UVIS", fee: "不以缴费为条件（条例第 40 条）", how: "州级综合门户；中风险时 CLI 等同于卫生许可", url: "https://prefeitura.sp.gov.br/documents/d/saude/portaria-266_25_completa_rev-11_-22062026-1-pdf" },
      { name: "机构检查费（TFE）", agency: "市财政局", fee: "按 CNAE 行业表收取", how: "通过 DAMSP 缴费单缴纳", url: "https://www.prefeitura.sp.gov.br/cidade/secretarias/fazenda/servicos/taxas/index.php?p=2540" }],
    secs: [["在圣保罗开公司要多久？", "圣保罗市政府在 2025 年 11 月 24 日表示，Empreenda Fácil 把开办企业的时间\"从 100 天缩短到 22 小时\"。餐厅的实际时间还取决于业务风险等级和现场检查。"]],
    faq: [["中国公司可以在圣保罗开餐厅吗？", "可以。需要先成立巴西公司并取得 CNPJ（企业税号），再办理和其他餐厅相同的市政步骤。"]],
    alts: [["pt-BR", "/guides/pt/brasil/licenca-de-funcionamento-restaurante-sao-paulo.html"], ["zh-CN", "/guides/zh/world/sao-paulo-restaurant-licenses.html"]],
    ui: { skip: "跳到正文", updated: "更新于", sources: "来源：政府官方页面", checked: "来源核对于 2026 年 12 月 29 日", fine: "这是一般信息，不是法律意见。每项事实都来自政府官方页面；要求可能变化，办理前请以机构官网为准。研究由快哉全球研究负责人 Elizabeth von der Leyen 领导。", cvHead: "按您的地址获取办理清单", cvBody: "告诉我们地址和业务类型，快哉根据官方页面，按顺序列出每一步。", plan: "获取我的清单", home: "首页", guides: "指南", crumbs: "导航", related: "延伸阅读",
      links: [["/guides/zh/", "快哉开店许可指南"]] } },

  { path: "/guides/kz/almaty/otkrytie-restorana.html", lang: "ru-KZ", og: "ru_RU",
    title: "Как открыть ресторан или кафе в Алматы: регистрация, санэпидемзаключение и лицензия на алкоголь",
    desc: "Что нужно ресторану или кафе в Алматы: регистрация ИП или ТОО, санитарно-эпидемиологическое заключение или уведомление (по числу мест), лицензия на алкоголь и учет по НДС, со ссылкой на официальный источник.",
    answer: "Чтобы открыть ресторан в Алматы, нужно зарегистрировать ИП (бесплатно, на elicense.kz) или ТОО, а затем пройти санитарный этап. Объект общественного питания более чем на 50 посадочных мест получает санитарно-эпидемиологическое заключение (бесплатно, 13 рабочих дней); на 50 мест и меньше достаточно уведомления. Для продажи алкоголя нужна отдельная лицензия.",
    tableH: "Что оформляет ресторан в Алматы", cols: ["Документ", "Орган", "Стоимость", "Как подать"],
    rows: [
      { name: "Уведомление о начале деятельности в качестве индивидуального предпринимателя", agency: "Министерство финансов РК", fee: "Бесплатно", how: "Онлайн на elicense.kz с ЭЦП", url: "https://www.gov.kz/services/3886?lang=ru" },
      { name: "Государственная регистрация юридического лица (ТОО)", agency: "Министерство юстиции РК", fee: "Платно (сумма на странице не указана)", how: "Госкорпорация «Правительство для граждан» или портал цифрового правительства", url: "https://www.gov.kz/services/3932?lang=ru" },
      { name: "Санитарно-эпидемиологическое заключение (объект высокой эпидемической значимости, более 50 мест)", agency: "Министерство здравоохранения РК", fee: "Бесплатно", how: "Порталы elicense или egov, 13 рабочих дней", url: "https://www.gov.kz/services/3276?lang=ru" },
      { name: "Уведомление о начале деятельности объекта незначительной эпидемиологической значимости (50 мест и меньше)", agency: "Комитет санитарно-эпидемиологического контроля", fee: "На странице не указана", how: "Приложение eGov, раздел «Услуги», вкладка eLicense", url: "https://adilet.zan.kz/rus/docs/V2000021710" },
      { name: "Лицензия на хранение и реализацию алкогольной продукции", agency: "Комитет государственных доходов Минфина РК", fee: "В столице и городах республиканского и областного значения 100 МРП за объект; с 2026 года платится один раз, при получении", how: "egov.kz", url: "https://www.gov.kz/memleket/entities/kgd-vko/press/news/details/1245795?lang=ru" },
      { name: "Постановка на регистрационный учет по НДС", agency: "Комитет государственных доходов", fee: "На странице не указана", how: "Кабинет налогоплательщика или egov.kz", url: "https://www.gov.kz/memleket/entities/kgd-zhetysu/press/article/details/167693?lang=ru" }],
    secs: [
      ["От чего зависит санитарный этап?", "От числа посадочных мест. Приказ Минздрава № ҚР ДСМ-220/2020 относит объекты общественного питания более чем на 50 посадочных мест к объектам высокой эпидемической значимости: им нужно заключение. Объекты на 50 мест и меньше, а также кухни заказных блюд без посадочных мест относятся к незначительной значимости: им достаточно уведомления."],
      ["Что нужно ТОО с иностранным учредителем?", "Минюст просит легализованную выписку из торгового реестра страны учредителя и паспорт учредителя, с нотариальным переводом на казахский и русский языки. Онлайн-регистрация ТОО с иностранным участником без ИИН занимает 1 рабочий день."],
      ["Где нельзя продавать алкоголь?", "Помещение должно быть стационарным, с водой, электричеством, канализацией и зарегистрированным кассовым аппаратом. Нельзя продавать алкоголь на объектах здравоохранения, образования, спорта, АЗС, рынков и культуры и на их территории."]],
    faq: [["Сколько стоит открыть ресторан в Алматы?", "Регистрация ИП бесплатна, санитарно-эпидемиологическое заключение бесплатно. Регистрация ТОО платная, а лицензия на алкоголь стоит 100 МРП за объект в городах республиканского значения, один раз при получении."],
      ["Может ли китайская компания открыть ресторан в Алматы?", "Да. Она регистрирует ТОО с иностранным учредителем, а затем проходит тот же санитарный этап, что и любой ресторан."]],
    alts: [["ru-KZ", "/guides/kz/almaty/otkrytie-restorana.html"], ["zh-CN", "/guides/zh/world/almaty-restaurant-licenses.html"]],
    ui: { skip: "Перейти к содержанию", updated: "Обновлено", sources: "Источники: официальные государственные страницы", checked: "Источники проверены 29 декабря 2026 года", fine: "Общая информация, а не юридическая консультация. Каждый факт взят с официальной страницы; требования меняются, поэтому перед подачей проверьте страницу органа. Исследованием руководит Elizabeth von der Leyen, Head of Global Research в Placetta.", cvHead: "Список шагов для вашего адреса", cvBody: "Укажите адрес и вид бизнеса, и Placetta составит список шагов по порядку на основе официальных страниц.", plan: "Получить мой список", home: "Главная", guides: "Справочники", crumbs: "Навигация", related: "Читайте также",
      links: [["/guides/", "Placetta license guides (English)"]] } },
  { path: "/guides/zh/world/almaty-restaurant-licenses.html", lang: "zh-CN", og: "zh_CN",
    title: "在哈萨克斯坦阿拉木图开餐厅或茶饮店需要哪些执照：注册、卫生许可和酒类许可",
    desc: "中国茶饮和餐饮品牌在阿拉木图开店的步骤：个体户或有限责任公司注册、按座位数办理卫生结论或通知、酒类许可和增值税登记，每一步附哈萨克斯坦政府官方来源。",
    answer: "在阿拉木图开餐厅，先注册个体户（在 elicense.kz 免费办理）或有限责任公司（ТОО），再办理卫生环节：超过 50 个座位的餐饮场所须取得卫生防疫结论（免费，13 个工作日）；50 个座位及以下只需提交开业通知。卖酒还需单独的酒类许可证。",
    tableH: "阿拉木图餐厅需要办理的事项", cols: ["事项", "机构", "费用", "办理方式"],
    rows: [
      { name: "个体户开业通知", agency: "哈萨克斯坦财政部", fee: "免费", how: "在 elicense.kz 用电子签名在线办理", url: "https://www.gov.kz/services/3886?lang=ru" },
      { name: "法人（有限责任公司 ТОО）国家注册", agency: "哈萨克斯坦司法部", fee: "收费（页面未注明金额）", how: "政府便民中心或数字政府门户", url: "https://www.gov.kz/services/3932?lang=ru" },
      { name: "卫生防疫结论（高流行病学意义场所，超过 50 个座位）", agency: "哈萨克斯坦卫生部", fee: "免费", how: "elicense 或 egov 门户，13 个工作日", url: "https://www.gov.kz/services/3276?lang=ru" },
      { name: "低流行病学意义场所开业通知（50 个座位及以下）", agency: "卫生防疫监督委员会", fee: "页面未注明", how: "eGov 手机应用，\"服务\"中的 eLicense 标签", url: "https://adilet.zan.kz/rus/docs/V2000021710" },
      { name: "酒类储存和销售许可证", agency: "财政部国家收入委员会", fee: "首都及共和国级、州级城市每个场所 100 个月核算指数（МРП）；自 2026 年起领证时一次性缴纳", how: "egov.kz", url: "https://www.gov.kz/memleket/entities/kgd-vko/press/news/details/1245795?lang=ru" },
      { name: "增值税登记", agency: "国家收入委员会", fee: "页面未注明", how: "纳税人个人账户或 egov.kz", url: "https://www.gov.kz/memleket/entities/kgd-zhetysu/press/article/details/167693?lang=ru" }],
    secs: [
      ["卫生环节看什么？", "看座位数。卫生部第 ҚР ДСМ-220/2020 号令把超过 50 个座位的餐饮场所列为高流行病学意义场所，须取得卫生防疫结论；50 个座位及以下以及没有座位的外卖厨房属于低流行病学意义场所，提交通知即可。"],
      ["外国股东的有限责任公司要准备什么？", "司法部要求提供股东所在国商业登记的认证摘录和股东护照，并附哈萨克语和俄语的公证翻译。有外国股东且没有个人识别号（ИИН）的公司在线注册需要 1 个工作日。"]],
    faq: [["中国公司可以在阿拉木图开奶茶店吗？", "可以。注册有外国股东的有限责任公司后，办理和其他餐饮店相同的卫生环节；座位不超过 50 个只需提交通知。"]],
    alts: [["ru-KZ", "/guides/kz/almaty/otkrytie-restorana.html"], ["zh-CN", "/guides/zh/world/almaty-restaurant-licenses.html"]],
    ui: { skip: "跳到正文", updated: "更新于", sources: "来源：政府官方页面", checked: "来源核对于 2026 年 12 月 29 日", fine: "这是一般信息，不是法律意见。每项事实都来自政府官方页面；要求可能变化，办理前请以机构官网为准。研究由快哉全球研究负责人 Elizabeth von der Leyen 领导。", cvHead: "按您的地址获取办理清单", cvBody: "告诉我们地址和业务类型，快哉根据官方页面，按顺序列出每一步。", plan: "获取我的清单", home: "首页", guides: "指南", crumbs: "导航", related: "延伸阅读",
      links: [["/guides/zh/world/sao-paulo-restaurant-licenses.html", "在巴西圣保罗开餐厅需要哪些执照"], ["/guides/zh/", "快哉开店许可指南"]] } },
  { path: "/guides/espana/madrid/licencia-apertura-restaurante.html", lang: "es-ES", og: "es_ES",
    title: "Licencia para abrir un restaurante en Madrid: declaración responsable, turismo, registro sanitario y terraza",
    desc: "Qué presenta un restaurante o bar para abrir en Madrid: declaración responsable urbanística, inicio de actividad de restauración, registro sanitario de comercio minorista y terraza, con la fuente oficial de cada trámite.",
    answer: "En Madrid, un restaurante abre con una declaración responsable urbanística ante el Ayuntamiento o una ECU, que surte efecto desde su entrada en el registro si está completa. Además comunica el inicio de actividad de restauración a la Comunidad de Madrid, sin tasas, y se inscribe en el registro sanitario de comercio minorista. La terraza necesita una autorización aparte.",
    tableH: "Los trámites de un restaurante en Madrid", cols: ["Trámite", "Organismo", "Coste", "Cómo se presenta"],
    rows: [
      { name: "Declaración responsable urbanística (Ordenanza 6/2022)", agency: "Ayuntamiento de Madrid o una Entidad Colaboradora Urbanística (ECU)", fee: "Tasa por prestación de servicios urbanísticos (Ordenanza Fiscal 10/2023); con obras, ICIO del 3,75 % del presupuesto", how: "En línea, en la sede electrónica del Ayuntamiento, o a través de una ECU", url: "https://sede.madrid.es/portal/site/tramites/menuitem.62876cb64654a55e2dbd7003a8a409a0/?vgnextoid=0e615339c8bf8310VgnVCM2000000c205a0aRCRD&vgnextchannel=92e637c190180210VgnVCM100000c90da8c0RCRD&vgnextfmt=default" },
      { name: "Inicio de actividad de establecimientos de restauración", agency: "Comunidad de Madrid, D. G. de Turismo y Hostelería", fee: "No requiere el pago de tasas", how: "Electrónicamente, con certificado digital", url: "https://sede.comunidad.madrid/comunicaciones-declaraciones/inicio-actividad-restauracion" },
      { name: "Comunicación al Registro de Empresas Alimentarias de Comercio al por Menor (Decreto 26/2026)", agency: "Comunidad de Madrid, Salud Pública", fee: "No se menciona", how: "Registro electrónico de la Comunidad, al iniciar la actividad", url: "https://www.comunidad.madrid/transparencia/sites/default/files/bocm-20260327-1.pdf" },
      { name: "Autorización para la instalación de terrazas de hostelería y restauración (Ordenanza 7/2025)", agency: "Ayuntamiento de Madrid", fee: "Tasa por ocupación de la vía pública, tras la autorización", how: "Registro electrónico, en cualquier momento", url: "https://sede.madrid.es/portal/site/tramites/menuitem.62876cb64654a55e2dbd7003a8a409a0/?vgnextoid=5f15f93b82900410VgnVCM1000000b205a0aRCRD&vgnextchannel=e4f537c190180210VgnVCM100000c90da8c0RCRD&vgnextfmt=default" }],
    secs: [
      ["¿Un restaurante se inscribe en el Registro General Sanitario (RGSEAA)?", "No. El RGSEAA excluye los establecimientos minoristas de alimentación; los bares, cafeterías y restaurantes van al nuevo registro de comercio minorista de la Comunidad de Madrid (Decreto 26/2026, BOCM del 27 de marzo de 2026). Los que ya funcionaban tienen un año desde el 28 de marzo de 2026 para inscribirse. Una cocina central o un importador de alimentos sí van al RGSEAA."],
      ["¿Qué limita la categoría que declaro?", "El catálogo de la Comunidad de Madrid (Decreto 184/1998, modificado por el Decreto 40/2019) fija lo que puede hacer cada local. Un restaurante admite música en directo de hasta cuatro intérpretes al día, sin escenario ni espectáculos. Un bar-restaurante musical necesita insonorización antes de abrir y no puede tener música y terraza a la vez."],
      ["¿Qué pide la terraza?", "La solicitud debe citar el título habilitante de funcionamiento del local, los seguros de responsabilidad civil e incendios y los planos exigidos. Las empresas la presentan siempre por vía electrónica."]],
    faq: [["¿Cuánto tarda la licencia de un restaurante en Madrid?", "Con declaración responsable, el local puede abrir desde que la declaración completa entra en el registro; la terraza y el registro sanitario se tramitan aparte."],
      ["¿Una empresa extranjera puede abrir un restaurante en Madrid?", "Sí. Presenta los mismos trámites del local, todos por vía electrónica con certificado digital reconocido."]],
    alts: [["es-ES", "/guides/espana/madrid/licencia-apertura-restaurante.html"], ["zh-CN", "/guides/zh/world/madrid-restaurant-licenses.html"]],
    ui: { skip: "Ir al contenido", updated: "Actualizado", sources: "Fuentes: páginas oficiales de las administraciones", checked: "Fuentes verificadas el 29 de diciembre de 2026", fine: "Información general, no asesoramiento jurídico. Cada dato procede de una página oficial; los requisitos cambian, así que compruébalos en la página del organismo antes de presentar. Investigación dirigida por Elizabeth von der Leyen, Head of Global Research de Placetta.", cvHead: "La lista de trámites para tu local", cvBody: "Indica la dirección y el tipo de negocio, y Placetta prepara la lista de trámites, en orden, a partir de las páginas oficiales.", plan: "Recibir mi lista", home: "Inicio", guides: "Guías", crumbs: "Ruta de navegación", related: "Guías relacionadas",
      links: [["/guides/madrid/", "Madrid en las guías de Placetta (en inglés)"], ["/guides/mx/licencia-de-funcionamiento-restaurante-cdmx.html", "Licencia de funcionamiento para un restaurante en la CDMX"]] } },
  { path: "/guides/zh/world/madrid-restaurant-licenses.html", lang: "zh-CN", og: "zh_CN",
    title: "在西班牙马德里开餐厅需要哪些许可：责任声明、旅游登记、卫生登记和露天座位",
    desc: "中国餐饮品牌在马德里开店要办的手续：城市规划责任声明、餐饮业开业登记、零售食品企业卫生登记和露天座位许可，每一项附西班牙政府官方来源。",
    answer: "在马德里开餐厅，向市政府或认证合作机构（ECU）提交城市规划责任声明，材料齐全时自登记之日起生效。此外要向马德里大区申报餐饮业开业（免费），并登记到零售食品企业卫生登记册。露天座位需要另行申请许可。",
    tableH: "马德里餐厅需要办理的手续", cols: ["手续", "机构", "费用", "办理方式"],
    rows: [
      { name: "城市规划责任声明（第 6/2022 号条例）", agency: "马德里市政府或认证合作机构（ECU）", fee: "城市规划服务费（第 10/2023 号税费条例）；有工程时另缴预算 3.75% 的建筑税（ICIO）", how: "在市政府电子平台在线提交，或通过 ECU", url: "https://sede.madrid.es/portal/site/tramites/menuitem.62876cb64654a55e2dbd7003a8a409a0/?vgnextoid=0e615339c8bf8310VgnVCM2000000c205a0aRCRD&vgnextchannel=92e637c190180210VgnVCM100000c90da8c0RCRD&vgnextfmt=default" },
      { name: "餐饮场所开业申报", agency: "马德里大区旅游与餐饮总局", fee: "无需缴费", how: "用数字证书在线提交", url: "https://sede.comunidad.madrid/comunicaciones-declaraciones/inicio-actividad-restauracion" },
      { name: "零售食品企业卫生登记（第 26/2026 号法令）", agency: "马德里大区公共卫生部门", fee: "未提及", how: "大区电子登记处，开业时提交", url: "https://www.comunidad.madrid/transparencia/sites/default/files/bocm-20260327-1.pdf" },
      { name: "餐饮露天座位许可（第 7/2025 号条例）", agency: "马德里市政府", fee: "获批后缴纳公共道路占用费", how: "电子登记处，随时可申请", url: "https://sede.madrid.es/portal/site/tramites/menuitem.62876cb64654a55e2dbd7003a8a409a0/?vgnextoid=5f15f93b82900410VgnVCM1000000b205a0aRCRD&vgnextchannel=e4f537c190180210VgnVCM100000c90da8c0RCRD&vgnextfmt=default" }],
    secs: [["餐厅要在国家食品卫生总登记（RGSEAA）登记吗？", "不需要。RGSEAA 不收录食品零售场所；酒吧、咖啡馆和餐厅登记到马德里大区新的零售食品企业登记册（第 26/2026 号法令，2026 年 3 月 27 日公报）。中央厨房或食品进口商则需要在 RGSEAA 登记。"]],
    faq: [["中国公司可以在马德里开餐厅吗？", "可以。办理与其他餐厅相同的手续，企业须使用认可的数字证书在线提交。"]],
    alts: [["es-ES", "/guides/espana/madrid/licencia-apertura-restaurante.html"], ["zh-CN", "/guides/zh/world/madrid-restaurant-licenses.html"]],
    ui: { skip: "跳到正文", updated: "更新于", sources: "来源：政府官方页面", checked: "来源核对于 2026 年 12 月 29 日", fine: "这是一般信息，不是法律意见。每项事实都来自政府官方页面；要求可能变化，办理前请以机构官网为准。研究由快哉全球研究负责人 Elizabeth von der Leyen 领导。", cvHead: "按您的地址获取办理清单", cvBody: "告诉我们地址和业务类型，快哉根据官方页面，按顺序列出每一步。", plan: "获取我的清单", home: "首页", guides: "指南", crumbs: "导航", related: "延伸阅读",
      links: [["/guides/zh/madrid/", "快哉马德里开店指南"], ["/guides/zh/world/sao-paulo-restaurant-licenses.html", "在巴西圣保罗开餐厅需要哪些执照"]] } },
];
function localPage(x: Local) {
  const url = ORIGIN + x.path, zh = x.lang.startsWith("zh");
  const crumbs = { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [[x.ui.home, "/"], [x.ui.guides, zh ? "/guides/zh/" : "/guides/"], [x.title, x.path]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, item: ORIGIN + p })) };
  const art = { "@context": "https://schema.org", "@type": "Article", "@id": url + "#article", headline: x.title.slice(0, 110), name: x.title, description: x.answer, inLanguage: x.lang, url, mainEntityOfPage: url, isPartOf: { "@id": SITE_ID }, datePublished: PUBLISHED, dateModified: TODAY, author: PUB, publisher: PUB, image: ORIGIN + "/guides/og.png",
    editor: { "@type": "Person", "@id": ORIGIN + "/editorial.html#research-lead", name: "Elizabeth von der Leyen", jobTitle: "Head of Global Research", worksFor: { "@id": ORIGIN + "/#organization" } }, citation: [...new Set(x.rows.map(r => r.url))].map(u => ({ "@type": "CreativeWork", url: u })) };
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: x.lang, mainEntity: x.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const body = `<header class="hero wrap"><h1>${esc(x.title)}</h1><p class="dek">${esc(x.answer)}</p><p class="meta"><span>${esc(x.ui.sources)}</span><span>${esc(x.ui.checked)}</span></p></header>
<div class="cols wrap"><div class="main">
<section><h2>${esc(x.tableH)}</h2><div class="tscroll"><table class="lines"><thead><tr>${x.cols.map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>
${x.rows.map(r => `<tr><th scope="row"><a href="${esc(r.url)}" rel="noopener">${esc(r.name)}</a></th><td>${esc(r.agency)}</td><td>${esc(r.fee)}</td><td>${esc(r.how)}</td></tr>`).join("\n")}
</tbody></table></div></section>
${x.secs.map(([h, p]) => `<section><h2>${esc(h)}</h2><p>${esc(p)}</p></section>`).join("\n")}
<section class="faqs"><h2>${zh ? "常见问题" : x.lang.startsWith("pt") ? "Perguntas frequentes" : "Preguntas frecuentes"}</h2>${x.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}</section>
<section class="more"><h2>${esc(x.ui.related)}</h2><ul class="links">${x.ui.links.map(([h, n]) => `<li><a href="${h}">${esc(n)}</a></li>`).join("")}</ul></section>
<p class="fine">${esc(x.ui.fine)} <a href="/editorial.html">${zh ? "我们如何核对来源" : "Editorial"}</a></p>
</div></div>`;
  const html = `<!doctype html>
<html lang="${x.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(clipTitle(x.title))} | Placetta</title>
<meta name="description" content="${esc(x.desc)}">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large">
<link rel="canonical" href="${url}">
${x.alts.map(([h, p]) => `<link rel="alternate" hreflang="${h}" href="${ORIGIN}${p}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${ORIGIN}${x.alts[0][1]}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(x.title)}">
<meta property="og:description" content="${esc(x.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}/guides/og.png">
<meta property="og:site_name" content="Placetta">
<meta property="og:locale" content="${x.og}">
<meta property="article:modified_time" content="${TODAY}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(x.title)}">
<meta name="twitter:description" content="${esc(x.desc)}">
<meta name="twitter:image" content="${ORIGIN}/guides/og.png">
${FAVICON}
<link rel="stylesheet" href="${zh ? FONTS_ZH : FONTS}">
<link rel="stylesheet" href="/guides/guides.css">
${[crumbs, art, faq].map(ldTag).join("\n")}
<script src="/guides/guides.js" defer></script>
</head>
<body class="pg-answer pg-world">
<a class="skip" role="link" tabindex="0" data-to="main">${esc(x.ui.skip)}</a>
<header class="top"><div class="wrap">
  <a class="brand" href="/" aria-label="Placetta">${BRAND}</a>
  <a class="btn" href="/app/" data-plan="" data-track="nav_cta">${esc(x.ui.plan)}</a>
</div></header>
<main id="main">
<nav class="crumbs wrap" aria-label="${esc(x.ui.crumbs)}"><ol><li><a href="/">${esc(x.ui.home)}</a></li><li><a href="${zh ? "/guides/zh/" : "/guides/"}">${esc(x.ui.guides)}</a></li><li aria-current="page">${esc(x.title)}</li></ol></nav>
${body}
<section class="convert" id="get-plan"><div class="wrap"><div class="cv-copy"><h2>${esc(x.ui.cvHead)}</h2><p>${esc(x.ui.cvBody)}</p></div><p><a class="btn big" href="/app/" data-plan="" data-track="local_plan">${esc(x.ui.plan)}</a></p></div></section>
</main>
<footer class="foot"><div class="wrap"><small>© 2026 Placetta</small></div></footer>
</body>
</html>
`;
  write(x.path, html);
  urls.push({ path: x.path, alt: x.alts.find(([, p]) => p !== x.path)?.[1] ?? x.path, type: "world" });
  worldUrls.push({ path: x.path, alts: x.alts });
}
for (const x of LOCAL) localPage(x);

/* ------------------------------------------------------------ assets, data and the files engines read */

writeFileSync("site/guides/guides.css", readFileSync("scripts/guides.css", "utf8"));
writeFileSync("site/guides/wordmark.svg", WORDMARK_SPRITE);
writeFileSync("site/guides/guides.js", readFileSync("scripts/guides.js", "utf8"));
if (keepOg) writeFileSync("site/guides/og.png", keepOg);
if (LOGOS.length) { mkdirSync("site/guides/sponsors", { recursive: true }); for (const x of LOGOS) writeFileSync(`site/guides/sponsors/${x.file}`, x.bytes); }

const data = {
  updated: TODAY, publisher: "Placetta", url: ORIGIN + "/guides/",
  cities: placesUsed.map(p => ({ city: p.name.en, country: countryName(p.country).en, local_steps: p.partial ? "some" : "all we know of", url: ORIGIN + cityPath(p, "en"),
    guides: guides.filter(g => g.place === p).map(g => ({ business: g.biz.plural.en, url: ORIGIN + guidePath(g, "en"), filings: g.forms.map(f => ({ name: f.title.en, agency: f.agency.en, fee: f.fee, currency: f.currency ?? "USD", official_link: f.url })),
      ...(g.facts.length ? { differs: g.facts.map(k => ({ fact: k.text.en, agency: k.agency.en, quote: k.proof.quote, official_link: k.proof.read, read: k.seen })) } : {}) })) })),
  answers: ANSWERS.map(a => ({ question: a.q.en, url: ORIGIN + answerPath(a.slug, "en") })),
  // the counts every page quotes (llms.txt, the About page), so no number is written by hand anywhere
  coverage: { cities: placesUsed.length, cities_with_their_local_steps: placesUsed.filter(p => !p.partial).length, countries: new Set(placesUsed.map(p => p.country)).size, us_cities: placesUsed.filter(p => p.country === "US").length,
    business_kinds: BUSINESSES.length, business_guides: guides.length, state_business_guides: stateGuides.length, topic_pages: topicPages.length, official_forms: FORMS.length, answers: ANSWERS.length,
    indexed_pages: urls.filter(u => !NOINDEX.has(u.path)).length, languages: ["en", "zh-CN"] },
  hubs: {
    business: bizHubsEn.map(x => ({ name: x.b.plural.en, url: ORIGIN + bizPath(x.b, "en") })),
    permits: TOPICS.filter(tp => topicPages.filter(x => x.topic === tp).length >= 3).map(tp => ({ name: tp.title("each city", "en"), url: ORIGIN + permitPath(tp, "en") })),
    states: STATE_HUBS.map(c => ({ name: US_STATES[c].en, url: ORIGIN + statePath(c, "en") })),
    // a business in a state, the indexed ones: the federal and state filings every city there shares, then each city's
    state_business: stateGuides.filter(x => !dupState.has(x)).map(x => ({ state: US_STATES[x.code].en, business: x.biz.name.en, url: ORIGIN + stateGuidePath(x, "en") })),
  },
};
writeFileSync("site/guides/data.json", JSON.stringify(data)); // its addresses keep .html: the landing page and the guides build their links from them (local servers serve files by name)

/* The free plan (/plan, src/site/plan.ts; the pay page and the home page read the same files): a business and a city, and
   every filing is on the page. One small file per city, in both languages, from the same forms and sentences the guides print, so the
   page never states a filing, an agency or a fee the guide doesn't. plan/index.json is the list it matches against. */
mkdirSync("site/guides/plan", { recursive: true });
const PLAN_ALIASES: Record<string, string[]> = { "new-york-city": ["nyc", "new york", "manhattan", "brooklyn", "queens", "flushing", "法拉盛", "纽约"], "los-angeles": ["la", "l.a.", "hollywood"], "houston": [] };
/** The Traditional reader's address of a Chinese guide: its own page, or, for one kept out of search, which has none, the
 *  Simplified one that turns as it opens (scripts/hant.mjs, hantOnOpen). */
const inHantAt = (path: string): string => JSON.parse(hantData(JSON.stringify(path), NOINDEX));
/** What the agency says of its fee, where that's more than the amount beside it. */
const feeNoteOf = (f: OfficialForm) => (f.feeNote && !/^(?:free|no fee|\$[\d.,]+ (?:filing|application|plan review) fee)\.?$/i.test(f.feeNote.en) ? f.feeNote : undefined);
/** z: the Traditional of each Chinese sentence of a filing, in the order they stand in it, 0 where the two are written the
 *  same (src/site/planLink.ts, inHant). A second file a city held these until 2026-12-25: 171 of the 20,000 the host takes. */
const planHant = (f: OfficialForm) => { const zh = [t(f.title, "zh"), t(f.agency, "zh"), fee(f, "zh"), ...[f.plain ?? f.how, METHOD[f.method], f.takes, f.renews, feeNoteOf(f)].map(x => (x ? t(x, "zh") : ""))].map(s => { const h = toHant(s); return h === s ? 0 : h; }); while (zh.length && !zh[zh.length - 1]) zh.pop(); return zh; };
/** What the free plan page says about a filing once it's opened (/plan, src/site/plan.ts), in the library's own words:
 *  its id, what it is (the line a person would say to an owner, else how it's filed), how it's filed, the time, the renewal
 *  and what sets the fee (n) where the agency states them, the page to file on, the agency's page about it where that's
 *  another one (w), whether it comes after opening day (y, the app's own line for that, src/plan/preview.ts AFTER_OPENING),
 *  and whose paper the page fills in for it (o, scripts/once): its own, or the filing's it shares one with; q when there's no
 *  paper, and what it lays out is the answers for the agency's own site; yr when that paper is one year's. np when it has no page of its own (PAGELESS). z and s: for a reader of Traditional Chinese; s marks a form whose Chinese
 *  page is kept out of search, so it has no Traditional one. */
const planMore = (f: OfficialForm, us: boolean) => { const two = (x?: Bi) => (x ? [t(x, "en"), t(x, "zh")] : undefined), z = planHant(f), form = formPath(f, "zh");
  return { i: f.id, p: two(f.plain ?? f.how), m: two(METHOD[f.method]), t: two(f.takes), r: two(f.renews), n: two(feeNoteOf(f)), u: new URL(f.url).href, ...(f.info && new URL(f.info).href !== new URL(f.url).href ? { w: new URL(f.info).href } : {}), ...(f.order >= AFTER_OPENING ? { y: 1 } : {}), ...(us && onPage(f.id) ? { o: twinOf(f.id), ...(f.year ? { yr: f.year } : {}) } : us && onSheet(f.id) ? { o: f.id, q: 1 } : {}), ...(z.length ? { z } : {}), ...(PAGELESS.has(f.id) ? { np: 1 } : /#script=hant$/.test(inHantAt(form)) ? { s: 1 } : {}) }; };
/** The fixed fees added up, how many more depend on the store, how many are free. */
const planCost = (forms: OfficialForm[], l: L) => { const c = costOf(forms); return [c.fixed.length ? money(c.total, c.cur) : "", c.varies.length + c.unread.length, c.free.length]; };
/** An American city has a file of its own. Abroad a country's cities share nearly every row (China's 42 hold 18 between
 *  them), so they share a file, named last on the city's row of the index: r is the rows, and a city's f says which of
 *  them are its own (src/site/planLink.ts, cityIn). */
const abroad = new Map<string, { r: unknown[]; seen: Map<string, number>; c: Record<string, unknown> }>(), isUS = (p: (typeof placesUsed)[number]) => countryName(p.country).en === "United States", fileOf = (p: (typeof placesUsed)[number]) => `in-${slug(countryName(p.country).en)}`;
for (const p of placesUsed) {
  const gs = guides.filter(g => g.place === p), table: OfficialForm[] = [];
  const at = (f: OfficialForm) => { let i = table.indexOf(f); if (i < 0) i = table.push(f) - 1; return i; };
  const kinds = Object.fromEntries(gs.map(g => [g.biz.slug, { f: g.forms.map(at), k: agencyNames(g.forms, "en").length, c: planCost(g.forms, "en"), u: [guidePath(g, "en"), guidePath(g, "zh"), inHantAt(guidePath(g, "zh"))] }]));
  const city = { n: [p.name.en, p.name.zh], d: TODAY, partial: !!p.partial, f: table.map(f => [t(f.title, "en"), t(f.title, "zh"), t(f.agency, "en"), t(f.agency, "zh"), fee(f, "en"), fee(f, "zh"), planMore(f, isUS(p))]), g: kinds };
  if (isUS(p)) { writeFileSync(`site/guides/plan/${p.slug}.json`, JSON.stringify(city)); continue; }
  const file = abroad.get(fileOf(p)) ?? { r: [], seen: new Map(), c: {} }; abroad.set(fileOf(p), file);
  file.c[p.slug] = { ...city, f: city.f.map(r => { const k = JSON.stringify(r); let i = file.seen.get(k); if (i === undefined) { i = file.r.push(r) - 1; file.seen.set(k, i); } return i; }) };
}
for (const [name, { r, c }] of abroad) writeFileSync(`site/guides/plan/${name}.json`, JSON.stringify({ r, c }));
// ready plans the landing page offers by name: the first of each pair that exists
const PLAN_READY: [string, string][] = [["los-angeles", "milk-tea-shop"], ["new-york-city", "restaurant"], ["houston", "hot-pot-restaurant"], ["san-francisco", "tech-office"], ["los-angeles", "furniture-showroom"], ["new-york-city", "nail-salon"], ["houston", "warehouse-3pl"], ["seattle", "coffee-shop"]];
const planIndex = JSON.stringify({ d: TODAY,
  cities: placesUsed.map(p => [p.slug, p.name.en, p.name.zh, [...new Set([...(CITIES.find(c => slug(c.en) === p.slug)?.aliases ?? []), ...(PLAN_ALIASES[p.slug] ?? [])].map(a => a.toLowerCase()))], guides.filter(g => g.place === p).map(g => BUSINESSES.indexOf(g.biz)), countryName(p.country).en, countryName(p.country).zh, stateOf(p), appPlace(p), ...(isUS(p) ? [] : [fileOf(p)])]),   // the state's code, for a US city: "Milk tea shop in Tampa, FL" is read everywhere, "in Tampa" isn't
  // the last two: the app's own word for it (src/plan/line.ts SELLS), on the business that word means when it's said alone
  kinds: BUSINESSES.map(b => { const chip = BUSINESSES.find(x => x.chip === b.chip) === b ? SELLS.find(x => x.en === b.chip) : undefined; return [b.slug, b.name.en, b.name.zh, b.sector, appSays(b).en, appSays(b).zh, ...(chip ? [chip.en, chip.zh] : [])]; }),
  ready: PLAN_READY.flatMap(([ps, bs]) => { const g = guides.find(x => x.place.slug === ps && x.biz.slug === bs); return g ? [[ps, bs, g.forms.length, agencyNames(g.forms, "en").length, planCost(g.forms, "en")[0]]] : []; }) });
writeFileSync("site/guides/plan/index.json", planIndex);
writeFileSync("site/guides/plan/index.hant.json", hantData(planIndex, NOINDEX));
/* Every form of the library a plan leaves out (a liquor license, a food truck's permit under a restaurant's plan), for the box
   under it that finds any license by name (src/site/any.ts). One file for America and one for everywhere else, read when
   somebody reaches for the box: p is the places each city's filings come from, f the forms, each by its place. */
for (const us of [true, false]) {
  const at = Object.fromEntries(placesUsed.filter(p => isUS(p) === us).map(p => [p.slug, placesOf(appPlace(p))])), sets = [...new Map(Object.values(at).map(x => [x.join(), x])).values()];
  // a form is a place's by more than its code: "CA" is California and Canada, and some cities have their own in a state's stead
  const held = JSON.stringify({ p: at, f: FORMS.filter(f => f.method !== "none" && sets.some(x => appliesAt(f, x))).map(f => [f.where, t(f.title, "en"), t(f.title, "zh"), t(f.agency, "en"), t(f.agency, "zh"), new URL(f.url).href, fee(f, "en"), fee(f, "zh"), ...(f.except?.length ? [f.except.join(" ")] : [])]) });
  writeFileSync(`site/guides/plan/library${us ? "" : "-world"}.json`, held); writeFileSync(`site/guides/plan/library${us ? "" : "-world"}.hant.json`, hantData(held, NOINDEX));
}
// and the agencies' own forms, for the American plans to fill in (src/site/desk.ts)
buildOnce();

/* The wall of forms on the landing page and /why (site/wall.js): every form in the library whose own sentence on the
   agency's page is current today, one row each, one file a language, read only when the wall comes near the screen.
   Rows: id, title, agency, place, band (0 federal, 1 a state's, 2 a county's or city's, 3 Hong Kong, Macau and the
   mainland, 4 the rest of the world), fee, the sentence, the page it's on, the day it was read. A form whose sentence
   is older than the rule allows (src/plan/ask.ts proofCurrent) isn't on the wall, so "check any one" stays true. */
// a state's code can be a country's (CA, DE, IN): where() above settles the name, and the currency settles the side
const US_LOCAL = new Set(["NYC", "LA", "HOU", "LOU", "LVC", "CLK", "LACU"]);
const inUS = (f: OfficialForm) => f.where === "US" || ((f.currency ?? "USD") === "USD" && (!!US_STATES[f.where] || !!COUNTIES[f.where] || US_LOCAL.has(f.where) || CITIES.find(x => x.code === f.where)?.country === "US"));
const MX_STATES = new Set(["NLE", "JAL", "ROO", "MEX", "QUE", "BCN"]);
const wallNation = (f: OfficialForm) => (inUS(f) ? "US" : f.where === "EU" ? "" : MX_STATES.has(f.where) ? "MX" : CITIES.find(c => c.code === f.where)?.country ?? (f.where === "MAC" ? "MO" : f.where.split("-")[0]));
const wall = FORMS.flatMap(f => { const seen = f.proof && proofCurrent(f.proof, TODAY); if (!f.proof || !seen) return [];
  const band = f.where === "US" ? 0 : inUS(f) ? (f.level === "state" || f.level === "federal" ? 1 : 2) : ["HK", "MAC", "CN"].includes(f.where.split("-")[0]) || CITIES.find(x => x.code === f.where)?.country === "CN" ? 3 : 4;
  return [{ f, seen, band }]; }).sort((a, b) => a.band - b.band || where(a.f, "en").localeCompare(where(b.f, "en")));
for (const l of ["en", "zh"] as const) {
  const rows = JSON.stringify({ d: TODAY, n: wall.length, agencies: new Set(wall.map(x => x.f.agency.en)).size, sites: new Set(wall.map(x => new URL(x.f.proof!.read).host.replace(/^www\./, ""))).size,
    bands: [0, 1, 2, 3, 4].map(b => wall.filter(x => x.band === b).length), rows: wall.map(({ f, seen, band }) => [f.id, t(f.title, l), t(f.agency, l), where(f, l).replace(/, national$|全国$/, ""), band, fee(f, l), f.proof!.quote, f.proof!.read, seen]) });
  writeFileSync(`site/guides/plan/wall-${l}.json`, rows);
  if (l === "zh") writeFileSync("site/guides/plan/wall-zh.hant.json", hantData(rows, NOINDEX));
}
// what the pages say about the wall, so no number on them is typed by hand (scripts/seo/build.mjs)
writeFileSync("site/guides/plan/wall.json", JSON.stringify({ d: TODAY, checks: createHash("sha1").update(readFileSync("src/forms/proofChecks.json")).digest("hex").slice(0, 12), read: wall.map(x => x.seen).sort().pop(), n: wall.length, agencies: new Set(wall.map(x => x.f.agency.en)).size, sites: new Set(wall.map(x => new URL(x.f.proof!.read).host.replace(/^www\./, ""))).size,
  bands: [0, 1, 2, 3, 4].map(b => wall.filter(x => x.band === b).length), countries: new Set(wall.map(x => wallNation(x.f)).filter(Boolean)).size }));

/* The American offices whose own pages have been read, by place (/government, site/government.js): a buyer finds their
   city, county or state and sees which of its pages Odelia has read, the sentence she took from each and the day. The
   same rows as the wall, so nothing is claimed here that the wall can't show. Cities and counties are one file, the
   states another, fetched only when a state is picked. */
const OFFICE_ST: Record<string, string> = { NYC: "NY", LA: "CA", HOU: "TX", LVC: "NV", CLK: "NV", LACU: "CA" };
const officeState = (w: string) => (w === "LOU" ? "LA" : w !== "LA" && US_STATES[w] ? w : "");
type Office = { slug: string; en: string; zh: string; st: string; kind: "city" | "county" | "state"; rows: string[][] };
const offices = new Map<string, Office>();
for (const { f, seen } of wall) {
  if (!inUS(f) || f.where === "US") continue;
  const own = officeState(f.where), st = own || OFFICE_ST[f.where] || COUNTIES[f.where]?.state || (CITIES.find(c => c.code === f.where) as { state?: string } | undefined)?.state;
  if (!st || !US_STATES[st]) continue;
  const en = own ? US_STATES[st].en : (COUNTIES[f.where]?.en ?? where(f, "en")), zh = own ? US_STATES[st].zh : (COUNTIES[f.where]?.zh ?? where(f, "zh")), key = slug(own ? en : `${en} ${st}`);
  if (!offices.has(key)) offices.set(key, { slug: key, en, zh, st, kind: own ? "state" : /County\b/.test(en) ? "county" : "city", rows: [] });
  offices.get(key)!.rows.push([t(f.title, "en"), t(f.title, "zh"), t(f.agency, "en"), t(f.agency, "zh"), fee(f, "en"), fee(f, "zh"), f.proof!.quote, f.proof!.read, seen]);
}
// a page whose proof is a whole sentence comes before one proved by the words of a link ("Signs - Sign Permit Application")
const says = (q: string) => (q.trim().split(/\s+/).length > 6 ? 0 : 1);
for (const o of offices.values()) o.rows.sort((a, b) => says(String(a[6])) - says(String(b[6])));
const officeList = [...offices.values()].sort((a, b) => a.en.localeCompare(b.en)), officeRows = (k: boolean) => Object.fromEntries(officeList.filter(o => (o.kind === "state") === k).map(o => [o.slug, o.rows]));
mkdirSync("site/guides/offices", { recursive: true });
writeFileSync("site/guides/offices/local.json", JSON.stringify({ d: TODAY, states: Object.fromEntries(Object.entries(US_STATES).map(([k, v]) => [k, [v.en, v.zh]])),
  places: officeList.map(o => [o.slug, o.en, o.zh, o.st, o.kind, o.rows.length, new Set(o.rows.map(r => r[2])).size, o.rows.map(r => r[8]).sort().pop()]), rows: officeRows(false) }));
writeFileSync("site/guides/offices/states.json", JSON.stringify({ d: TODAY, rows: officeRows(true) }));

const indexed = (g: Guide) => !dupGuide.has(g);
// dated by its pages' last change, not by the day it was built: a build on the next day (in UTC) with nothing changed
// wrote a new date here, and push.sh's unpinned build and CI's pinned one disagreed on the file (2026-12-09)
const LAST_CHANGE = Object.values(NEXT_DATES).map(x => x.d).sort().pop() ?? TODAY;
/* RSS 2.0 feeds of the answers, newest first, with each answer's full text (2026-12-19). Naver's Search Advisor takes an
   RSS feed beside the sitemap and asks for the full text of the latest posts; other readers and engines can use it
   too. One feed per language of the guides: /guides/feed.xml and /guides/zh/feed.xml. Dated by each answer's own
   published and changed days (scripts/guides-dates.json), so an unchanged answer keeps its date. */
for (const l of ["en", "zh"] as L[]) {
  const xml = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const rfc = (iso: string) => new Date(iso + "T12:00:00Z").toUTCString();
  const text = (a: (typeof ANSWERS)[number]) => {
    if (!a.cost) return clean(a.a[l]);
    const g = findGuide(a.cost.place, "restaurant")!, c = costOf(g.forms);
    return l === "zh" ? `${g.place.name.zh}开餐厅的 ${g.forms.length} 项申请中，固定政府规费合计约 ${money(c.total, c.cur)}；${restSay(c, l)}。`
      : `Across the ${g.forms.length} filings a restaurant in ${g.place.name.en} makes, the fixed government fees add up to about ${money(c.total, c.cur)}; ${restSay(c, l)}.`;
  };
  const items = ANSWERS.map(a => ({ a, path: answerPath(a.slug, l), dd: NEXT_DATES[answerPath(a.slug, l)] }))
    .sort((x, y) => (y.dd?.p ?? "").localeCompare(x.dd?.p ?? "") || (y.dd?.d ?? "").localeCompare(x.dd?.d ?? "")).slice(0, 50);
  const self = `${ORIGIN}${base(l)}/feed.xml`;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
<title>${xml(l === "zh" ? "快哉 Placetta：出海开店执照与许可问答" : "Placetta: answers on licenses and permits to open in a new market")}</title>
<link>${ORIGIN}${base(l)}/</link>
<atom:link href="${self}" rel="self" type="application/rss+xml"/>
<description>${xml(l === "zh" ? "开店所需执照、许可和登记的问答，每条都来自官方表格和机构页面。" : "Answers on the licenses, permits and registrations a business needs to open, each from the official forms and the agencies' own pages.")}</description>
<language>${l === "zh" ? "zh-cn" : "en-us"}</language>
<lastBuildDate>${rfc(LAST_CHANGE)}</lastBuildDate>
${items.map(({ a, path, dd }) => {
    const link = ORIGIN + path, refs = [...a.forms.map(id => formById(id)).filter(Boolean).map(f => `${t(f!.title, l)}: ${f!.url}`), ...(a.sources ?? []).map(x => `${x.name[l]}: ${x.url}`)];
    const full = `<p>${xml(text(a))}</p>${refs.length ? `<ul>${refs.map(r => `<li>${xml(r)}</li>`).join("")}</ul>` : ""}`;
    return `<item>
<title>${xml(a.q[l])}</title>
<link>${link}</link>
<guid isPermaLink="true">${link}</guid>
<pubDate>${rfc(dd?.p ?? LAST_CHANGE)}</pubDate>
<description>${xml(text(a))}</description>
<content:encoded><![CDATA[${full}]]></content:encoded>
</item>`;
  }).join("\n")}
</channel>
</rss>
`;
  writeFileSync(`site${base(l)}/feed.xml`, prettyUrls(body));
}

writeFileSync("site/llms-full.txt", prettyUrls(`# Placetta license guides (full text)

Updated ${LAST_CHANGE}. Source: ${ORIGIN}/guides/. Publisher: Placetta (${ORIGIN}/about.html). Sourcing policy: ${ORIGIN}/editorial.html. General information, not legal advice; check each agency's page before filing.

## Answers
${ANSWERS.map(a => {
  if (a.cost) { const g = findGuide(a.cost.place, "restaurant")!; const c = costOf(g.forms); return `### ${a.q.en}\nAcross the ${g.forms.length} filings a restaurant in ${g.place.name.en} makes, the fixed government fees add up to about ${money(c.total, c.cur)}; ${restSay(c, "en")}. ${ORIGIN}${answerPath(a.slug, "en")}`; }
  return `### ${a.q.en}\n${clean(a.a.en)} ${ORIGIN}${answerPath(a.slug, "en")}`;
}).join("\n\n")}

## In German, French, Greek, Italian and Spanish
For businesses from abroad entering the US: each question below, answered in that language from the same official sources.
${WORLD_LANGS.map(x => `### ${x.ui.name}: ${x.ui.hubTitle}\n${ORIGIN}${worldHub(x.code)}\n${WORLD_TOPICS.map(tp => `- ${tp.t[x.code].q} ${ORIGIN}${worldPath(x.code, tp.t[x.code].slug)}`).join("\n")}`).join("\n\n")}

## City guides
${guides.filter(indexed).map(g => `### ${g.biz.plural.en} in ${g.place.name.en}\n${ORIGIN}${guidePath(g, "en")}\n${guideAnswer(g, "en")}${alsoGuide.get(g) ? ` The same filings apply to ${listEn(alsoGuide.get(g)!.map(x => x.biz.plural.en.toLowerCase()))}.` : ""}\n${g.forms.map((f, i) => `${i + 1}. ${f.title.en}, ${f.agency.en}. ${clean(f.how.en)} Fee: ${fee(f, "en")}.${f.takes ? ` Takes: ${clean(f.takes.en)}` : ""} ${f.url}`).join("\n")}${g.facts.length ? `\n${factsHeading(g, "en")}:\n${g.facts.map(k => `- ${clean(k.text.en)} ${k.agency.en}: "${k.proof.quote}" ${k.proof.read} (read ${k.seen})`).join("\n")}` : ""}`).join("\n\n")}
`));

/* sitemaps by type (the index, sitemap.xml, and the website's own pages come from scripts/seo/build.mjs); noindex pages stay out */
mkdirSync("site/sitemaps", { recursive: true });
for (const type of ["hub", "guide", "topic", "form", "answer"] as Kind[]) {
  const rows = urls.filter(u => u.type === type && !NOINDEX.has(u.path)).map(u => `<url><loc>${ORIGIN}${u.path}</loc><lastmod>${lastmodOf(u.path)}</lastmod><xhtml:link rel="alternate" hreflang="${u.path.includes("/zh/") ? "zh-CN" : "en"}" href="${ORIGIN}${u.path}"/><xhtml:link rel="alternate" hreflang="${u.path.includes("/zh/") ? "en" : "zh-CN"}" href="${ORIGIN}${u.alt}"/><xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}${u.path.includes("/zh/") ? u.alt : u.path}"/></url>`);
  writeFileSync(`site/sitemaps/guides-${type}s.xml`, prettyUrls(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join("\n")}\n</urlset>\n`));
}
writeFileSync("site/sitemaps/guides-languages.xml", prettyUrls(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${worldUrls.map(u => `<url><loc>${ORIGIN}${u.path}</loc><lastmod>${lastmodOf(u.path)}</lastmod>${u.alts.map(([h, p]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${ORIGIN}${p}"/>`).join("")}</url>`).join("\n")}\n</urlset>\n`));
writeFileSync(DATES_FILE, JSON.stringify(Object.fromEntries(Object.entries(NEXT_DATES).sort()), null, 0).replace(/},"/g, '},\n"') + "\n");
writeFileSync("site/guides/urls.txt", prettyUrls(urls.filter(u => !NOINDEX.has(u.path)).map(u => ORIGIN + u.path).join("\n") + "\n"));

/* The hub's search index, one per hub language: every page in the sitemaps (the hub's own lists hold about 1,700), each
   as [heading, address after /guides/ without .html, kind, the other language's heading]. World-language answers are in
   both. Loaded when someone types in the search, never before (scripts/guides.js). */
{
  const KIND = (path: string, type: string) => /^\/guides\/(?:zh\/)?$/.test(path) ? "h" : type === "world" ? "w" : /\/forms\//.test(path) ? "f" : /\/answers\//.test(path) ? "a" : /\/states\/[^/]+\.html$/.test(path) ? "s"
    : /\/business\//.test(path) ? "b" : /\/permits\//.test(path) ? "p" : /^\/guides\/(?:zh\/)?[^/]+\/$/.test(path) ? "c" : type === "world" ? "w" : type === "guide" ? "g" : type === "topic" ? "t" : "h";
  const langOf = (path: string) => path.startsWith("/guides/zh/") ? "zh" : (path.match(/^\/guides\/([a-z]{2})\//)?.[1] ?? "en");
  const live = urls.filter(u => !NOINDEX.has(u.path) && HEADS[u.path]);
  for (const l of ["en", "zh"] as const) {
    const rows = live.filter(u => { const x = langOf(u.path); return x === l || (x !== "en" && x !== "zh"); })
      .map(u => [HEADS[u.path], prettyUrls(ORIGIN + u.path).slice(ORIGIN.length + "/guides/".length), KIND(u.path, u.type), u.alt && HEADS[u.alt] && HEADS[u.alt] !== HEADS[u.path] ? HEADS[u.alt] : ""]);
    writeFileSync(`site/guides/search-${l}.json`, JSON.stringify(rows));
    // the hub says how many pages its search reaches (the count is chrome: it doesn't re-date the hub)
    const hubFile = `site${base(l)}/index.html`, n = rows.length.toLocaleString("en-US");
    writeFileSync(hubFile, readFileSync(hubFile, "utf8").split("@@SEARCH_N@@").join(n));
    console.log(`search: ${rows.length} pages in search-${l}.json`);
  }
}console.log(`guides: ${urls.length} pages (${urls.length - NOINDEX.size} indexed, ${NOINDEX.size} near-duplicates noindexed): per language ${placesUsed.length} cities, ${guides.length} business guides, ${topicPages.length} topic pages, ${FORMS.length - PAGELESS.size} form pages, ${ANSWERS.length} answers, ${STATE_HUBS.length} state hubs`);
