// Filling the instant plan from what a person typed at sign-up, with no model: the one line (what and where), and the
// three optional answers on the second screen (the legal business name, the owner's full name, the store address).
// Every line of every official form in the plan that those answers settle is filled, each with its source. Nothing is
// guessed: a line the answers don't settle stays empty for Odelia to ask about, and a Social Security number, ITIN or
// EIN is never written anywhere.
//
// Then the first win: one application that needs no fee and no document, whose lines are the most complete, goes up
// for approval exactly the way Odelia's request_filing_approval puts one up (src/live.ts), with the same card and the
// same check before approval. On a paper form the owner signs by hand (the IRS's Form SS-4 is faxed with a wet
// signature), a line only the owner can answer is marked "By hand": the owner writes it on the signed copy, the way
// Odelia answers line 7b of the SS-4. Placetta never prints anything in those boxes (src/forms/fill.ts).
//
// Pure functions: Root.tsx writes the result into the new workspace; the tests call them directly.
import { B, type Bi } from "../bi";
import { filingBlockers, isBlank } from "../core";
import { countyOf, stateCode } from "../counties";
import { addressProblems } from "../forms/addressCheck";
import { BAKES, CANDY_STORES, CATERING, CONVENIENCE_STORES, FISH_STORES, GROCERY_STORES, LIQUOR_STORES, MARKET_WORDS, MEAL_KITS, MEAL_PREP, MEAT_STORES, PRODUCE_STORES, SOFT_BAR, SPECIALTY_STORES, SWEETS, TORTILLA_STORES, WORLD_CAFES, WORLD_TEAS, foodTrade, formById, ownWords, segmentOf, type FormField, type OfficialForm, NO_ALCOHOL_WORDS } from "../forms/registry";
import { BY_HAND } from "../guard";
import type { Application, Approval, Field, Store, Workspace } from "../model";
import { preflight } from "../smart";
import { OTHER_SCRIPT } from "../validate";
import { asPrinted, printable } from "../forms/printable";
import { SERVES, servedOut } from "../forms/served";
import { ANIMAL_CARE, ANIMAL_MEDICINE, ANIMAL_REST, servesAnimals } from "../forms/animals";
import { FURNITURE } from "../forms/furniture";
import { unaccent } from "../forms/world";
import { simp } from "../zhFold";
import { AUTO_WORDS, BARBER_WORDS, BARE_SALON, BEAUTY_WORDS, NAIL_WORDS, NOT_CARE, UNAS, alcoholMaker, careFold, sectorNeeds, smokes } from "../forms/sectors";
import { LAW_FIRM_NAMED, firmNamed, tradesOf, type TradeKey } from "../forms/trades";
import { firmTwin } from "../forms/twins";
import { DRINKS, MEALS } from "./line";
import { MOBILE } from "./preview";
import { daysFromNow, money } from "../time";
import { premisesParts, premisesValue } from "../premisesLine";

/** What the person told us at sign-up. Everything but what and where is optional. */
export type Signup = {
  what: string;              // their own words: "Milk tea shop", "奶茶店"
  where: string;             // "Flushing, NY"
  legal?: string;            // the legal business name, as registered; empty when it isn't formed yet or wasn't given
  owner?: string;            // the owner's full name
  address?: string;          // the store's address, as typed
  brand?: string;            // the name on the sign, when they gave one
  open?: boolean;            // already open, so the reason for applying isn't a new business
  today?: string;            // YYYY-MM-DD, for tests
};
/** The store's address, read from what was typed (the city and state fall back to the one line's). */
export type Addr = { street?: string; city: string; state: string; zip?: string };
export type FirstWin = { app: string; filled: number; byHand: number; lines: number };
export type Prefilled = {
  apps: Application[];
  filled: number;                    // lines filled from the signup, every application together
  approvals: Approval[];             // the first win's approval card, when there is one
  win?: FirstWin;
  addr: Addr | null;                 // the store's address as read, for the store and Context
};

export const FROM_SIGNUP: Bi = B("From your signup", "来自您的注册信息");
export const FROM_SIGNER: Bi = B("You write it on the signed copy", "您在签字件上手写");
const HAND = "By hand";

/* --------------------------------------------------------------- the kind of business */

/** store: a shop that sells food to take home, a food kind on a shop's plan (a grocery, a butcher, a candy store) */
type Kind = { key: string; activity: string; sells: string; naics?: [string, string]; irs: string; food: boolean; prepares: boolean; tobacco?: boolean; store?: boolean };
/** What it is, in the words an official form wants (in English, whatever language the line was typed in). */
const KINDS: [RegExp, Kind][] = [
  // furniture first: a "coffee table" or "bar stool" brand isn't a food business (src/forms/furniture.ts)
  [new RegExp(`^(?![\\s\\S]*(warehouse|3pl|fulfil|仓库|物流))[\\s\\S]*(?:${FURNITURE.source})`, "i"), { key: "furniture", activity: "Furniture store", sells: "Furniture", naics: ["449110", "Furniture Retailers"], irs: "Retail", food: false, prepares: false }],
  // a truck or a cart that serves food is a mobile food service, not a restaurant or a shop (NAICS 722330: "preparing and
  // serving meals and snacks for immediate consumption from motorized vehicles or nonmotorized carts"); until Dec 9 a food
  // truck went on the forms as a retail store and a taco truck as a full-service restaurant. First of the food rows, so
  // a coffee cart, an ice cream truck or a shaved ice truck is one too (until 2026-12-09 each was a snack bar, 722515)
  [MOBILE, { key: "mobile", activity: "Mobile food service", sells: "Prepared meals and snacks", naics: ["722330", "Mobile Food Services"], irs: "Accommodation & food service", food: true, prepares: true }],
  // and the tea houses and cafés named in the other languages Placetta speaks (WORLD_TEAS, WORLD_CAFES, src/forms/registry.ts).
  // A 喫茶店 is a coffee shop, and a 茶餐厅 a Hong Kong diner and a 茶楼, an 早茶 or a 茶点 place a dim sum restaurant
  // (the restaurant row): until 2026-12-10 the first two and the last two went on the forms
  // as a milk tea shop, and a tea room, a teahouse or an afternoon tea as a retail store with no NAICS code
  [new RegExp(`milk ?tea|bubble tea|boba|tea ?(?:shop|store|house|bar|room|garden|parlou?r|salon)s?|(?:afternoon|high) tea|奶茶|茶饮|珍珠|(?<![喫吃早])茶(?![餐楼樓点點])|${WORLD_TEAS}`, "i"), { key: "tea", activity: "Milk tea shop", sells: "Milk tea and other tea drinks", naics: ["722515", "Snack and Nonalcoholic Beverage Bars"], irs: "Accommodation & food service", food: true, prepares: true }],
  [new RegExp(`coffee|caf[eé]|espresso|咖啡|${WORLD_CAFES}`, "i"), { key: "coffee", activity: "Coffee shop", sells: "Coffee and espresso drinks", naics: ["722515", "Snack and Nonalcoholic Beverage Bars"], irs: "Accommodation & food service", food: true, prepares: true }],
  // a juice, kava or mocktail bar pours no alcohol: NAICS 722515, "Snack and Nonalcoholic Beverage Bars" (until 2026-12-09
  // a kava bar or a sober bar went on the forms as a drinking place selling alcoholic drinks)
  [new RegExp(String.raw`\b(?:${SOFT_BAR})\s+bars?\b`, "i"), { key: "drinks", activity: "Nonalcoholic beverage bar", sells: "Nonalcoholic drinks", naics: ["722515", "Snack and Nonalcoholic Beverage Bars"], irs: "Accommodation & food service", food: true, prepares: true }],
  // with the bakeries BAKES names: a pie shop, a panadería, a pastelería, a boulangerie (src/forms/registry.ts)
  [new RegExp(`bakery|bake|bread|pastr|(?<!pan)cake|烘焙|面包|蛋糕|${BAKES.source}`, "i"), { key: "bakery", activity: "Bakery", sells: "Baked goods", naics: ["311811", "Retail Bakeries"], irs: "Accommodation & food service", food: true, prepares: true }],
  // and the snacks NAICS 722515 names ("cookies, or popcorn"; its index: bagel, doughnut and pretzel shops) and SWEETS
  [new RegExp(`dessert|ice cream|dairy bars?|gelato|frozen yogurt|juice|cookies?|bagels?|donuts?|doughnuts?|pretzels?|cr[eê]pes?|churros?|甜品|冰淇淋|果汁|糖水|豆花|冰室|刨冰|双皮奶|龟苓膏|${SWEETS.source}`, "i"), { key: "dessert", activity: "Dessert shop", sells: "Desserts and drinks", naics: ["722515", "Snack and Nonalcoholic Beverage Bars"], irs: "Accommodation & food service", food: true, prepares: true }],
  // a meal prep company cooks meals ahead to sell or deliver (MEAL_PREP, src/forms/registry.ts): food service on the
  // IRS's line 16, with no NAICS code until the owner says which fits, since more than one may: a full-service
  // restaurant (722511) serves guests who are seated, a caterer (722320) serves events, and a plant that packs
  // perishable prepared meals for resale is 311991. A meal kit company packs what a meal needs and sells it as a
  // retailer does. Until 2026-12-10 the first went on the forms as a retail store
  // a caterer cooks for others' events (CATERING, src/forms/registry.ts): NAICS 722320, "establishments primarily
  // engaged in providing single event-based food services" (banquet halls with catering staff are included). Until
  // 2026-12-10 a catering company went on the forms as a full-service restaurant (722511), and a caterer or a wedding
  // caterer as a retail store with no NAICS code. A restaurant, a café or a bakery that also caters stays one.
  [new RegExp(String.raw`^(?![\s\S]*(?:restaurant|bistro|diner|eatery|pizzeria|taquer[ií]a|steak ?house|餐[厅廳馆館]|饭店|飯店|식당|레스토랑|レストラン|食堂))[\s\S]*(?:${CATERING})`, "i"),
    { key: "caterer", activity: "Catering service", sells: "Catered meals", naics: ["722320", "Caterers"], irs: "Accommodation & food service", food: true, prepares: true }],
  [new RegExp(MEAL_KITS, "i"), { key: "mealkit", activity: "Meal kit service", sells: "Meal kits", irs: "Retail", food: true, prepares: true }],
  [new RegExp(MEAL_PREP, "i"), { key: "mealprep", activity: "Meal preparation service", sells: "Prepared meals", irs: "Accommodation & food service", food: true, prepares: true }],
  [/hot ?pot|火锅/i, { key: "restaurant", activity: "Hot pot restaurant", sells: "Hot pot meals", naics: ["722511", "Full-Service Restaurants"], irs: "Accommodation & food service", food: true, prepares: true }],
  // the meals a place says it serves (MEALS, the first screen's Restaurant chip): until Dec 9 a taco shop, a taqueria or a
  // steakhouse went on the forms as a retail store with no NAICS code
  [new RegExp(`${MEALS.source}|malatang|麻辣烫|餐`, "i"), { key: "restaurant", activity: "Restaurant", sells: "Prepared meals", naics: ["722511", "Full-Service Restaurants"], irs: "Accommodation & food service", food: true, prepares: true }],
  // a bar, a pub or a tavern that serves no meals is a drinking place on a form, not a restaurant
  [DRINKS, { key: "bar", activity: "Bar", sells: "Alcoholic drinks", naics: ["722410", "Drinking Places (Alcoholic Beverages)"], irs: "Accommodation & food service", food: true, prepares: true }],
  // a market, not "marketing", a "marketplace" or "market research" (until 2026-12-09 a marketing agency went on Texas's,
  // New York's, Illinois's and Florida's registrations with a supermarket's NAICS code, 445110, selling "Groceries")
  [new RegExp(`grocery|groceries|supermarket|minimarket|超市|生鲜|${GROCERY_STORES}`, "i"), { key: "grocery", activity: "Grocery store", sells: "Groceries", naics: ["445110", "Supermarkets and Other Grocery Retailers (except Convenience Retailers)"], irs: "Retail", food: true, store: true, prepares: false }],
  // a store for one kind of food, by the NAICS code the 2022 manual gives it (445230 to 445298, 445131), and a tortillería,
  // which makes what it sells (311830); until 2026-12-10 each went on the forms as a retail store with no code
  [new RegExp(MEAT_STORES, "i"), { key: "meat", activity: "Meat market", sells: "Meat", naics: ["445240", "Meat Retailers"], irs: "Retail", food: true, store: true, prepares: false }],
  [new RegExp(FISH_STORES, "i"), { key: "fish", activity: "Fish market", sells: "Fish and seafood", naics: ["445250", "Fish and Seafood Retailers"], irs: "Retail", food: true, store: true, prepares: false }],
  [new RegExp(PRODUCE_STORES, "i"), { key: "produce", activity: "Produce market", sells: "Fruits and vegetables", naics: ["445230", "Fruit and Vegetable Retailers"], irs: "Retail", food: true, store: true, prepares: false }],
  [new RegExp(CANDY_STORES, "i"), { key: "candy", activity: "Candy store", sells: "Candy and chocolate", naics: ["445292", "Confectionery and Nut Retailers"], irs: "Retail", food: true, store: true, prepares: false }],
  [new RegExp(SPECIALTY_STORES, "i"), { key: "specialtyfood", activity: "Specialty food store", sells: "Specialty foods", naics: ["445298", "All Other Specialty Food Retailers"], irs: "Retail", food: true, store: true, prepares: false }],
  [new RegExp(CONVENIENCE_STORES, "i"), { key: "convenience", activity: "Convenience store", sells: "Groceries and snacks", naics: ["445131", "Convenience Retailers"], irs: "Retail", food: true, store: true, prepares: false }],
  [new RegExp(TORTILLA_STORES, "i"), { key: "tortilla", activity: "Tortillería", sells: "Tortillas", naics: ["311830", "Tortilla Manufacturing"], irs: "Manufacturing", food: true, store: true, prepares: true }],
  // a store that sells beer, wine or spirits to take home (LIQUOR_STORES): NAICS 445320. After the food stores, so a
  // grocery or a convenience store that also sells beer stays one; until 2026-12-10 a liquor store went on the forms as a
  // retail store with no code. A non-alcoholic or alcohol-free one sells none, as sellsAlcohol reads it (src/plan/preview.ts)
  [new RegExp(`^(?![\\s\\S]*(?:${NO_ALCOHOL_WORDS}))[\\s\\S]*(?:${LIQUOR_STORES})`, "i"), { key: "liquor", activity: "Liquor store", sells: "Beer, wine and spirits", naics: ["445320", "Beer, Wine, and Liquor Retailers"], irs: "Retail", food: false, prepares: false }],
  [new RegExp(MARKET_WORDS, "i"), { key: "grocery", activity: "Grocery store", sells: "Groceries", naics: ["445110", "Supermarkets and Other Grocery Retailers (except Convenience Retailers)"], irs: "Retail", food: true, store: true, prepares: false }],
  [/warehouse|3pl|fulfil|仓库|物流/i, { key: "warehouse", activity: "Warehouse", sells: "Warehousing and storage", naics: ["493110", "General Warehousing and Storage"], irs: "Transportation & warehousing", food: false, prepares: false }],
  [/import|e-?commerce|online|amazon|进口|进出口|电商|跨境/i, { key: "seller", activity: "Online seller", sells: "Consumer goods", irs: "Retail", food: false, prepares: false }],
];
/** The same table, for the fields that suggest a kind of business and its NAICS code as it's typed (src/suggestions.ts). */
export const BUSINESS_KINDS: readonly (readonly [RegExp, Kind])[] = KINDS;
const CONDIMENT = /\b(?:sauces?|seasonings?|spices?|marinades?|condiments?|dressings?|dry rubs?)\b|底料|调料|酱料/i, MEAL_KEYS = new Set(["restaurant", "bar", "mobile"]);
const RETAIL: Kind = { key: "retail", activity: "Retail store", sells: "Retail goods", irs: "Retail", food: false, prepares: false };
// a plant that makes food and a wholesaler that sells it (foodTrade, src/forms/registry.ts): manufacturing and wholesale on
// the IRS's line 16, with no NAICS code until the owner says what it makes (until 2026-12-09 a cookie factory went on the
// forms as a snack bar, NAICS 722515, and a noodle factory as a full-service restaurant)
const FOOD_PLANT_KIND: Kind = { key: "foodplant", activity: "Food manufacturing", sells: "Packaged food", irs: "Manufacturing", food: true, prepares: true };
// a factory that makes no food (sectorNeeds' manufactures, on the plan's industrial path): Manufacturing on the IRS's line
// 16, with a NAICS code only where the line says which industry (a machine shop, a sawmill: 87 FR 69060, the 2022 titles,
// https://govinfo.gov/content/pkg/FR-2022-11-17/pdf/2022-25013.pdf, read 2026-12-10). Until 2026-12-10 a "Clothing
// factory", a Möbelfabrik or a 服装工厂 went on the forms as a retail store (line 16: Retail), and a "Furniture factory"
// as a furniture store (NAICS 449110)
const PLANT_NAICS: [RegExp, string, string][] = [[/\bmachine shops?\b/i, "332710", "Machine Shops"], [/\bsaw ?mills?\b/i, "321113", "Sawmills"]];
const plantKind = (what: string, listed: Kind | undefined): Kind => {
  const furniture = listed?.key === "furniture", n = PLANT_NAICS.find(([re]) => re.test(what));
  return { key: "plant", activity: furniture ? "Furniture manufacturing" : "Manufacturing", sells: furniture ? "Furniture" : "Manufactured goods",
    ...(n ? { naics: [n[1], n[2]] as [string, string] } : {}), irs: "Manufacturing", food: false, prepares: false };
};
const FOOD_WHOLESALE_KIND: Kind = { key: "foodwholesale", activity: "Food wholesale", sells: "Food sold to stores and restaurants", irs: "Wholesale-other", food: true, prepares: false };
// a maker of alcohol (alcoholMaker, src/forms/sectors.ts): Manufacturing on the IRS's line 16, with the NAICS code of what
// it makes by its 2022 title (https://www.census.gov/naics/reference_files_tools/2022_NAICS_Manual.pdf, read 2026-12-10:
// 312120 Breweries, 312130 Wineries, 312140 Distilleries; the index puts "Cider, alcoholic, manufacturing" under 312130,
// and TTB regulates mead as wine), and no code where the words don't say what it makes (酿酒厂). A maker that names a
// bar, a taproom, a tasting room or a restaurant keeps that kind ("Brewery and taproom", a brewpub). Until 2026-12-10 a
// brewery, a winery or a distillery went on the SS-4 as a retail store, and a cidery or a meadery as a bar
const MAKER_KINDS: Record<"brews" | "makesWine" | "distills", Kind> = {
  brews: { key: "brewery", activity: "Brewery", sells: "Beer", naics: ["312120", "Breweries"], irs: "Manufacturing", food: false, prepares: false },
  makesWine: { key: "winery", activity: "Winery", sells: "Wine", naics: ["312130", "Wineries"], irs: "Manufacturing", food: false, prepares: false },
  distills: { key: "distillery", activity: "Distillery", sells: "Distilled spirits", naics: ["312140", "Distilleries"], irs: "Manufacturing", food: false, prepares: false },
};
const ALCOHOL_MAKER_KIND: Kind = { key: "alcoholmaker", activity: "Alcoholic beverage manufacturing", sells: "Alcoholic beverages", irs: "Manufacturing", food: false, prepares: false };
const POURS_HERE = /\b(?:brew ?pubs?|tap ?rooms?|tap ?houses?|tasting rooms?|bars?|pubs?|gastropubs?|taverns?|beer (?:gardens?|halls?)|biergartens?|restaurants?|eatery|kitchens?|bistros?|grills?|caf[eé]s?|lounges?)\b|酒吧|酒馆|餐厅|饭店|餐馆|居酒屋|ブルーパブ|레스토랑|(?<![가-힣])펍(?![가-힣])/;
const makerKind = (what: string): Kind | undefined => {
  const m = alcoholMaker(what);
  if (!m.makesAlcohol || POURS_HERE.test(careFold(what))) return undefined;
  const which = (["brews", "makesWine", "distills"] as const).filter(x => m[x]);
  return which.length === 1 ? MAKER_KINDS[which[0]] : ALCOHOL_MAKER_KIND;
};
// a shop that sells tobacco or vapes (smokes, src/forms/sectors.ts): NAICS 459991 (until 2026-12-09 a smoke shop or a
// vape shop went on the forms as a retail store with no code); a lounge or bar that serves them, and a 烟酒店 that sells
// liquor too, keep their own kind
const TOBACCO_KIND: Kind = { key: "tobacco", activity: "Tobacco and vape shop", sells: "Tobacco, e-cigarettes and smoking supplies", naics: ["459991", "Tobacco, Electronic Cigarette, and Other Smoking Supplies Retailers"], irs: "Retail", food: false, prepares: false };
// a licensed trade (src/forms/trades.ts) on the forms (until 2026-12-09 each went on as a retail store selling "Retail
// goods", so a daycare's SS-4 said Retail on line 16 and a funeral home's state registration "Retail trade"):
// - line 16 of the SS-4 takes the box the IRS's instructions give it (https://www.irs.gov/instructions/iss4, read
//   2026-12-09): "daycare" under Health care & social assistance, "special trade contractors" under Construction,
//   lodging under Accommodation & food services, "renting or leasing real estate to others" (and for others) under Real
//   estate, transporting cargo under Transportation & warehousing; a trade the list doesn't name checks Other, with the
//   activity on its line ("Other: Funeral services": src/forms/fill.ts writes what follows "Other:" there);
// - a NAICS code only where the line says which industry it is, with its 2022 title as SBA's list of 2022 WOSB program
//   NAICS codes and 13 CFR 121.201 (1-1-26 edition) give it: a "car dealership" may sell new cars or used ones, and a
//   "medical clinic" may be a doctor's office or an outpatient centre, so neither gets one until the owner says.
type TradeKind = { activity: string; sells: string; irs: string; naics?: [RegExp, string, string][] };
const TRADE_KIND: Record<TradeKey, TradeKind | ((w: string) => TradeKind)> = {
  pharmacy: { activity: "Pharmacy", sells: "Prescription drugs and health products", irs: "Retail", naics: [[/./, "456110", "Pharmacies and Drug Retailers"]] },
  firearms: w => /gunsmith/i.test(w) ? { activity: "Gunsmith", sells: "Firearm repair and gunsmithing", irs: "Other: Gunsmithing" } : { activity: "Firearms dealer", sells: "Firearms and ammunition", irs: "Retail" },
  pawn: { activity: "Pawnshop", sells: "Pawn loans and used merchandise", irs: "Retail" },
  carDealer: { activity: "Car dealership", sells: "Motor vehicles", irs: "Retail", naics: [
    [/\b(?:motorcycles?|motor ?bikes?|atvs?|scooters?)\b|摩托/i, "441227", "Motorcycle, ATV, and All Other Motor Vehicle Dealers"],
    [/\b(?:used|pre-?owned) (?:cars?|autos?|automobiles?|vehicles?)\b|二手车/i, "441120", "Used Car Dealers"],
    [/\bnew (?:cars?|autos?|automobiles?|vehicles?)\b/i, "441110", "New Car Dealers"]] },
  childCare: { activity: "Child care center", sells: "Child care", irs: "Health care & social assistance", naics: [[/./, "624410", "Child Care Services"]] },
  massage: { activity: "Massage", sells: "Massage", irs: "Other: Massage" },
  tattoo: { activity: "Tattoo studio", sells: "Tattooing and body piercing", irs: "Other: Tattooing and body piercing" },
  // landscaping is no construction on the IRS's list (NAICS puts it with building services)
  contractor: w => /landscap/i.test(w) ? { activity: "Landscaping", sells: "Landscaping services", irs: "Other: Landscaping services" }
    : { activity: "Contractor", sells: "Construction work", irs: "Construction", naics: [
      [/\bplumb|\bhvac\b|\bheating\b|air[- ]?condition|水管|暖通/i, "238220", "Plumbing, Heating, and Air-Conditioning Contractors"],
      [/\belectric|电工/i, "238210", "Electrical Contractors and Other Wiring Installation Contractors"]] },
  realEstate: { activity: "Real estate brokerage", sells: "Real estate brokerage", irs: "Real estate", naics: [[/./, "531210", "Offices of Real Estate Agents and Brokers"]] },
  funeral: w => /cremat(?:or|ion)/i.test(w) && !/funeral|mortuar|undertak|殡仪/i.test(w)
    ? { activity: "Crematory", sells: "Cremation", irs: "Other: Cremation services", naics: [[/cremator/i, "812220", "Cemeteries and Crematories"]] }
    : { activity: "Funeral home", sells: "Funeral services", irs: "Other: Funeral services", naics: [[/./, "812210", "Funeral Homes and Funeral Services"]] },
  mover: { activity: "Moving company", sells: "Household and office moving", irs: "Transportation & warehousing", naics: [[/./, "484210", "Used Household and Office Goods Moving"]] },
  security: w => /investigat|detective/i.test(w)
    ? { activity: "Private investigation", sells: "Investigation services", irs: "Other: Private investigation", naics: [[/./, "561611", "Investigation and Personal Background Check Services"]] }
    : { activity: "Security guard company", sells: "Security guard services", irs: "Other: Security guard services", naics: [[/./, "561612", "Security Guards and Patrol Services"]] },
  homeCare: { activity: "Home care agency", sells: "Home care", irs: "Health care & social assistance", naics: [[/home health/i, "621610", "Home Health Care Services"]] },
  careHome: { activity: "Senior care home", sells: "Residential care for older adults", irs: "Health care & social assistance", naics: [[/nursing homes?|skilled nursing/i, "623110", "Nursing Care Facilities (Skilled Nursing Facilities)"]] },
  vet: { activity: "Veterinary clinic", sells: "Veterinary care", irs: "Other: Veterinary services", naics: [[/./, "541940", "Veterinary Services"]] },
  clinic: w => /dent(?:al|ists?)|牙科/i.test(w)
    ? { activity: "Dental clinic", sells: "Dental care", irs: "Health care & social assistance", naics: [[/./, "621210", "Offices of Dentists"]] }
    : { activity: "Medical clinic", sells: "Medical care", irs: "Health care & social assistance" },
  lodging: { activity: "Hotel", sells: "Lodging", irs: "Accommodation & food service", naics: [
    [/\bbed (?:and|&) breakfasts?\b|\bb ?& ?b\b/i, "721191", "Bed-and-Breakfast Inns"],
    [/\b(?:hotels?|motels?)\b|酒店|宾馆/i, "721110", "Hotels (except Casino Hotels) and Motels"]] },
  travelAgency: w => /tour operator/i.test(w)
    ? { activity: "Tour operator", sells: "Tours", irs: "Other: Tour operator", naics: [[/./, "561520", "Tour Operators"]] }
    : { activity: "Travel agency", sells: "Travel arrangements", irs: "Other: Travel agency", naics: [[/./, "561510", "Travel Agencies"]] },
  employmentAgency: w => /staffing|\btemp(?:orary)?\b|劳务派遣/i.test(w)
    ? { activity: "Staffing agency", sells: "Temporary staffing", irs: "Other: Staffing services", naics: [[/./, "561320", "Temporary Help Services"]] }
    : { activity: "Employment agency", sells: "Job placement", irs: "Other: Employment placement", naics: [[/./, "561311", "Employment Placement Agencies"]] },
  // (Dec 10) licensed services that went on as a retail store: a lender is a financial transaction, as an insurance
  // agency is ("Finance & insurance"); property managed for others is Real estate; a tow is transport; an ambulance is
  // health care; the rest check Other with the service beside it. No NAICS code yet, until each is read from SBA's
  // table.
  pestControl: { activity: "Pest control", sells: "Pest control services", irs: "Other: Pest control services" },
  locksmith: { activity: "Locksmith", sells: "Locksmith services", irs: "Other: Locksmith services" },
  alarm: { activity: "Security systems installation", sells: "Alarm and security systems", irs: "Other: Security systems services" },
  propertyManager: { activity: "Property management", sells: "Property management", irs: "Real estate" },
  homeInspector: { activity: "Home inspection", sells: "Home inspections", irs: "Other: Home inspection" },
  insurance: { activity: "Insurance agency", sells: "Insurance sales", irs: "Finance & insurance", naics: [[/./, "524210", "Insurance Agencies and Brokerages"]] },
  lending: w => /mortgage|房贷|按揭/i.test(w)
    ? { activity: /broker|经纪/i.test(w) ? "Mortgage brokerage" : "Mortgage lending", sells: "Mortgage loans", irs: "Finance & insurance" }
    : { activity: /broker|中介|经纪/i.test(w) ? "Loan brokerage" : "Lending", sells: "Loans", irs: "Finance & insurance" },
  collection: { activity: "Collection agency", sells: "Debt collection", irs: "Other: Debt collection" },
  drivingSchool: w => /\btruck(?:s|ing)?\b|\bcdl\b|卡车|貨車|货车/i.test(w) ? { activity: "Truck driving school", sells: "Commercial driver training", irs: "Other: Educational services" }
    : { activity: "Driving school", sells: "Driving lessons", irs: "Other: Educational services" },
  towing: { activity: "Towing", sells: "Towing and roadside assistance", irs: "Transportation & warehousing" },
  mold: { activity: "Mold remediation", sells: "Mold assessment and remediation", irs: "Other: Mold remediation" },
  abatement: { activity: "Asbestos and lead abatement", sells: "Asbestos and lead abatement", irs: "Other: Abatement services" },
  ambulance: { activity: "Ambulance service", sells: "Ambulance transport", irs: "Health care & social assistance" },
  // (Dec 10, the second hunt) a tax preparer keeps an accounting firm's line and its codes; an appraiser is Real estate
  // ("related real estate services (for example, appraisal services)", the SS-4's instructions, read 2026-12-10); an
  // optician and a hearing aid dispenser sell goods and stay Retail; a well driller, an elevator or a sprinkler
  // contractor is a special trade contractor (Construction); the rest check Other with the service beside it.
  taxPreparer: w => ({ activity: "Tax preparation", sells: "Tax preparation services",
    irs: /\baccount|\bcpas?\b|\bbookkeep|会计/i.test(w) ? "Other: Accounting services" : "Other: Tax preparation services", naics: [
      [/\bcpas?\b|certified public accountant|注册会计师/i, "541211", "Offices of Certified Public Accountants"], [/\btax (?:prep|returns?)|报税/i, "541213", "Tax Preparation Services"]] }),
  bailBonds: { activity: "Bail bonds", sells: "Bail bonds", irs: "Other: Bail bonds" },
  auctioneer: { activity: "Auctioneer", sells: "Auction services", irs: "Other: Auction services" },
  appraiser: { activity: "Real estate appraisal", sells: "Real estate appraisals", irs: "Real estate" },
  surveyor: { activity: "Land surveying", sells: "Land surveying", irs: "Other: Surveying services" },
  optician: { activity: "Optician", sells: "Eyeglasses and contact lenses", irs: "Retail" },
  hearingAid: { activity: "Hearing aid dispenser", sells: "Hearing aids and fittings", irs: "Retail" },
  notary: { activity: "Notary services", sells: "Notarizations", irs: "Other: Notary services" },
  wellDriller: { activity: "Water well drilling", sells: "Water well drilling", irs: "Construction" },
  septic: { activity: "Septic services", sells: "Septic system installation and pumping", irs: "Other: Septic services" },
  elevator: { activity: "Elevator contractor", sells: "Elevator installation and repair", irs: "Construction" },
  fireProtection: w => /sprinkler|suppression|消防工程/i.test(w) ? { activity: "Fire sprinkler contractor", sells: "Fire sprinkler installation", irs: "Construction" }
    : { activity: "Fire protection services", sells: "Fire extinguisher and fire protection services", irs: "Other: Fire protection services" },
  // (2026-12-11) a trucking firm, a freight broker and a taxi, limousine or shuttle service move goods or people for
  // pay: line 16's Transportation & warehousing, as a tow is (until then each went on as a retail store). No NAICS
  // code yet, until each is read from SBA's table.
  motorCarrier: w => /\bbroker(?:s|age|ages)?\b|经纪/i.test(w)
    ? { activity: "Freight brokerage", sells: "Freight transportation arrangement", irs: "Transportation & warehousing" }
    : { activity: "Trucking", sells: "Freight trucking", irs: "Transportation & warehousing" },
  forHire: w => /\blimo|chauffeur|black car|party bus|charter|limusina|豪华轿车|豪華轎車|包车|包車|ハイヤー/i.test(w)
    ? { activity: "Limousine and charter service", sells: "Chartered passenger transportation", irs: "Transportation & warehousing" }
    : /shuttle|接送/i.test(w) ? { activity: "Shuttle service", sells: "Passenger shuttle", irs: "Transportation & warehousing" }
    : { activity: "Taxi service", sells: "Taxi rides", irs: "Transportation & warehousing" },
  // (2026-12-11) a secondhand dealer resells goods (Retail); a scrap metal dealer or salvage yard sells what it buys
  // to mills and other buyers, line 16's Wholesale-other (until then each went on as a retail store selling "Retail
  // goods")
  secondhand: w => /\b(?:gold|silver|jewel|diamond|precious)|黄金|金银|首饰/i.test(w)
    ? { activity: "Gold and jewelry buyer", sells: "Used gold and jewelry", irs: "Retail" }
    : /\b(?:electronics|phones?|smart ?phones?|iphones?|laptops?|computers?|tablets?|buy ?backs?)\b|手机|电子/i.test(w)
    ? { activity: "Used electronics dealer", sells: "Used electronics", irs: "Retail" }
    : /\bantique|古董|古玩/i.test(w) ? { activity: "Antique dealer", sells: "Antiques", irs: "Retail" }
    : /\bconsign|寄卖|寄售/i.test(w) ? { activity: "Consignment shop", sells: "Consigned used goods", irs: "Retail" }
    : { activity: "Secondhand dealer", sells: "Used merchandise", irs: "Retail" },
  scrapMetal: w => /\b(?:auto|car|vehicle|truck|junk cars?)\b|拆车|报废/i.test(w) && !/\bscrap metal|metals? recycl/i.test(w)
    ? { activity: "Auto salvage", sells: "Used auto parts and scrap vehicles", irs: "Wholesale-other" }
    : { activity: "Scrap metal recycling", sells: "Scrap metal", irs: "Wholesale-other" },
};
// a firm that sells a service (until 2026-12-09 each went on as a retail store selling "Retail goods": a law firm's and an
// insurance agency's SS-4 said Retail on line 16, 83 of 84 such lines):
// - line 16 takes Finance & insurance for an insurance agency ("facilitating such underwriting by selling insurance
//   policies") and investment advice ("facilitating such financial transactions"), and Other with the service beside it
//   for the rest ("an activity not described above": https://www.irs.gov/instructions/iss4, read 2026-12-09);
// - a NAICS code only where the line says which industry, with its 2022 title as SBA's notice of the 2022 WOSB program
//   NAICS codes prints it (87 FR 69060, https://govinfo.gov/content/pkg/FR-2022-11-17/pdf/2022-25013.pdf, read
//   2026-12-09): an "accounting firm" may be CPAs' or bookkeepers', a "marketing agency" an advertising agency or
//   marketing consultants, a "photography studio" portraits or products, so none of them gets one until the owner says.
// Read on what the business is (ownWords: "Restaurant consulting" is consulting), only where it names no goods it sells.
// (a barber shop or a hair, nail or beauty salon is read in every language Placetta speaks, on careFold, and not when it
// is a school, a supplier or a chair for one, NOT_CARE (src/forms/sectors.ts): until 2026-12-10 a Peluquería, a Friseur,
// a Парикмахерская, a Nagelstudio, a ネイルサロン or a 네일샵 was a retail shop on its forms, and a Barbería had no NAICS code)
type ServiceKind = { key: string; activity: string; sells: string; irs: string; naics?: [RegExp, string, string][]; care?: true | "raw" };
const AUTO_KIND_WORDS = new RegExp(`${AUTO_WORDS.source}|\\b(?:auto|car) detailing\\b`, "i");
/** Body, paint and collision work, on careFold's line: a body shop, a carrosserie, a Karosseriewerkstatt, a 板金塗装. */
const AUTO_BODY = /\b(?:auto|car|truck|vehicle)(?:motive)? body\b|\bbody (?:shop|work|repair)s?\b|\bcollision\b|\bpaint (?:and|&) body\b|hojalateria|chapa y pintura|carroceria|enderezado|funilaria|lanternagem|carrosser|carrozzer|karosserie|schadeherstel|bil(?:plat|skade)|peltikorjaamo|automaalaamo|blachar|кузовн|kaporta|φανοποιει|سمكر|صافکاری|板金|钣金|판금/;
const SALON_KIND: ServiceKind = { key: "salon", activity: "Beauty salon", sells: "Hair and beauty services", irs: "Other: Beauty salon", naics: [[/./, "812112", "Beauty Salons"]] };
/** A service's words, or a firm named for that service after a name of its own or the business it serves ("Smith Yoga",
 *  "Lone Star Dance", "Golden Gate Events", "Restaurant cleaning"): until 2026-12-10 each went on the SS-4 as a shop,
 *  while "Yoga studio" was a fitness studio. */
const orNamed = (re: RegExp, words: string) => new RegExp(`${re.source}|${firmNamed(words)}`, re.flags);
const SERVICE_KINDS: [RegExp, ServiceKind][] = [
  [/\binsurance (?:agenc\w*|agents?|brokers?|brokerage|services)\b|保险(?:代理|经纪)/i, { key: "insurance", activity: "Insurance agency", sells: "Insurance sales", irs: "Finance & insurance", naics: [[/./, "524210", "Insurance Agencies and Brokerages"]] }],
  [/\bfinancial (?:advis[eo]rs?|advisory|planners?|planning)\b|\bwealth (?:management|advis\w*)\b|\binvestment (?:advis\w*|management)\b|理财顾问/i, { key: "finance", activity: "Financial planning", sells: "Financial planning and investment advice", irs: "Finance & insurance", naics: [[/./, "523940", "Portfolio Management and Investment Advice"]] }],
  // ("Smith Law", "Garcia Family Law": until 2026-12-10 a shop on the SS-4, with Texas's and California's sales tax permit)
  // and in Spanish, abogados first, a bufete or a despacho de abogados (until 2026-12-10 "Abogados García" was a shop)
  [orNamed(/\blaw (?:firm|office|practice|group)s?\b|\blawyers?\b|\battorneys?\b|\blegal (?:services|counsel)\b|律师|律所|法律服务|^\s*abogad[oa]s?\b|\bbufetes?\b|\bdespachos? (?:de abogados|jur[ií]dicos?)\b/i, LAW_FIRM_NAMED), { key: "legal", activity: "Law firm", sells: "Legal services", irs: "Other: Legal services", naics: [[new RegExp(`\\blaw (?:firm|office|practice|group)|\\blawyer|\\battorney|律师|律所|${firmNamed(LAW_FIRM_NAMED)}`, "i"), "541110", "Offices of Lawyers"]] }],
  [/\baccount(?:ing|ants?|ancy)\b|\bcpas?\b|\bbookkeep\w*|\btax (?:prep\w*|preparers?|returns?|services|advis[eo]rs?)\b|\bpayroll (?:services?|company|firm)\b|^\s*contador(?:es|as)\b(?! de (?:agua|luz|gas|electricidad))|^\s*contabilidad\b|\bservicios? de contabilidad\b|\bdespachos? contables?\b|\bservicios? de impuestos\b|\bpreparaci[oó]n de impuestos\b|会计|审计|代账|记账|财税/i, { key: "accounting", activity: "Accounting firm", sells: "Accounting services", irs: "Other: Accounting services", naics: [
    [/\bcpas?\b|certified public accountant|注册会计师/i, "541211", "Offices of Certified Public Accountants"], [/\btax (?:prep|returns?)|\bimpuestos\b/i, "541213", "Tax Preparation Services"],
    [/\bpayroll/i, "541214", "Payroll Services"], [/\bbookkeep|代账|记账/i, "541219", "Other Accounting Services"]] }],
  [/\btranslat\w*|\binterpret(?:ers?|ing|ation)\b|翻译/i, { key: "translation", activity: "Translation agency", sells: "Translation and interpretation", irs: "Other: Translation services", naics: [[/./, "541930", "Translation and Interpretation Services"]] }],
  [/\b(?:custom )?software (?:development|engineering|company|studio|agency|firm|consult\w*)\b|\bapps? (?:development|developers?|studio)\b|\bweb(?:site)? (?:design|development|developers?)(?: (?:studios?|agency|agencies|firms?|company|services))?\b|\bweb (?:agency|studio)\b|\b(?:it|tech|technology|computer) (?:services|support|solutions|consult\w*)\b|\bmanaged it\b|软件开发|网站(?:设计|建设|开发)/i, { key: "software", activity: "Software and IT services", sells: "Software development and IT services", irs: "Other: Software and IT services", naics: [
    [/software (?:development|engineering)|\bcustom software|\bapps? develop|\bweb(?:site)? (?:design|develop)|软件开发|网站/i, "541511", "Custom Computer Programming Services"]] }],
  [/\bmarketing consult\w*|\badvertising\b|\bmarketing\b(?! (?:research|materials?|supplies))|\bseo (?:agency|services|firm|company)\b|\bsocial media (?:marketing|management|agency)\b|\bpublic relations\b|\bpr (?:firm|agency)\b|\bbranding (?:agency|studio|firm)\b|营销|广告|公关/i, { key: "marketing", activity: "Marketing agency", sells: "Marketing and advertising", irs: "Other: Marketing and advertising", naics: [
    [/\badvertising agenc|广告公司/i, "541810", "Advertising Agencies"], [/\bpublic relations|\bpr (?:firm|agency)|公关/i, "541820", "Public Relations Agencies"], [/\bmarketing consult/i, "541613", "Marketing Consulting Services"]] }],
  [/\barchitect(?:ure|ural)? (?:firm|studio|office|practice|services)\b|建筑设计/i, { key: "architecture", activity: "Architecture firm", sells: "Architectural services", irs: "Other: Architectural services", naics: [[/./, "541310", "Architectural Services"]] }],
  [/(?<!software )\bengineering (?:firm|services|company|consult\w*)\b|工程设计/i, { key: "engineering", activity: "Engineering firm", sells: "Engineering services", irs: "Other: Engineering services", naics: [[/./, "541330", "Engineering Services"]] }],
  [/\bconsult(?:ing|ancy|ancies|ants?)\b|咨询|顾问/i, { key: "consulting", activity: "Consulting firm", sells: "Consulting services", irs: "Other: Consulting services", naics: [
    [/\b(?:management|business|strategy) consult|管理咨询/i, "541611", "Administrative Management and General Management Consulting Services"], [/\b(?:hr|human resources?) consult/i, "541612", "Human Resources Consulting Services"]] }],
  [/\b(?:video|film) production\b|\bvideograph\w*|影视制作|视频制作/i, { key: "video", activity: "Video production", sells: "Video production", irs: "Other: Video production", naics: [[/\b(?:video|film) production|影视制作|视频制作/i, "512110", "Motion Picture and Video Production"]] }],
  [/\bphotograph\w*|\b(?:photo|portrait) studios?\b|摄影/i, { key: "photo", activity: "Photography", sells: "Photography", irs: "Other: Photography", naics: [
    [/\b(?:wedding|portrait|family|newborn|baby|senior|headshot|pet) photograph|\bportrait studio/i, "541921", "Photography Studios, Portrait"], [/\b(?:commercial|product|food|real estate|architectural) photograph/i, "541922", "Commercial Photography"]] }],
  [orNamed(/(?<!\b(?:dental|teeth|tooth|ear|facial|skin|colon|dry)\s)\bcleaning (?:services?|company|companies|business)\b|\b(?:house|home|office|commercial|residential|carpet|upholstery|window|maid) cleaning\b|\bjanitorial\b|\bmaid services?\b|^\s*(?:servicios? de |empresa de )?limpieza\b(?! (?:dental|facial|de cutis|de dientes|de autos|de carros))|\blimpieza de (?:casas|oficinas|hogares|alfombras|ventanas|edificios)\b|保洁|清洁服务|家政/i, String.raw`(?<!\b(?:dental|teeth|tooth|ear|facial|skin|colon|dry|car|auto|vehicle|boat|pool|gun|jewelry|shoe)\s)cleaning`), { key: "cleaning", activity: "Cleaning service", sells: "Cleaning services", irs: "Other: Cleaning services", naics: [
    [/\b(?:carpet|upholstery) cleaning/i, "561740", "Carpet and Upholstery Cleaning Services"], [/\b(?:house|home|office|commercial|residential|window|maid) cleaning|\bjanitorial|\bmaid services?|保洁/i, "561720", "Janitorial Services"]] }],
  [/\blaundromats?\b|\bcoin(?:-operated)? laundr\w*|\bself-service laundr\w*|\blavander[ií]as?\b(?! y tintorer)|自助洗衣店?/i, { key: "laundromat", activity: "Laundromat", sells: "Self-service laundry", irs: "Other: Laundromat", naics: [[/./, "812310", "Coin-Operated Laundries and Drycleaners"]] }],
  [/\bdry ?clean\w*|\blaundry (?:service|pickup|delivery)s?\b|\btintorer[ií]as?\b|干洗|洗衣店/i, { key: "drycleaning", activity: "Dry cleaner", sells: "Dry cleaning and laundry", irs: "Other: Dry cleaning and laundry", naics: [[/./, "812320", "Drycleaning and Laundry Services (except Coin-Operated)"]] }],
  [NAIL_WORDS, { key: "nails", activity: "Nail salon", sells: "Nail care", irs: "Other: Nail salon", naics: [[/./, "812113", "Nail Salons"]], care: true }],
  [UNAS, { key: "nails", activity: "Nail salon", sells: "Nail care", irs: "Other: Nail salon", naics: [[/./, "812113", "Nail Salons"]], care: "raw" }],
  [BARBER_WORDS, { key: "barber", activity: "Barber shop", sells: "Haircuts", irs: "Other: Barber shop", naics: [[/./, "812111", "Barber Shops"]], care: true }],
  [/\bday spas?\b/i, { key: "spa", activity: "Day spa", sells: "Spa and personal care services", irs: "Other: Day spa" }],
  [BEAUTY_WORDS, { ...SALON_KIND, care: true }], [BARE_SALON, { ...SALON_KIND, care: "raw" }],
  [/\bpet (?:grooming|groomers?|sitting|sitters?|boarding|care|daycare|hotel)\b|\bdog (?:grooming|groomers?|walk\w*|sitting|sitters?|boarding|daycare|training|trainers?)\b|\bgroomers?\b|\b(?:dog|pet|cat|boarding) kennels?\b|宠物美容|宠物寄养|狗舍/i, { key: "petcare", activity: "Pet care", sells: "Pet care", irs: "Other: Pet care", naics: [[/./, "812910", "Pet Care (except Veterinary) Services"]] }],
  [orNamed(/\bgyms?\b|\bfitness (?:center|centre|studio|club|gym|classes|training)s?\b|\bhealth clubs?\b|\bpersonal trainers?\b|\b(?:yoga|pilates|spin|cycling|barre|boxing|crossfit) (?:studio|gym|box)s?\b|健身/i, String.raw`(?<!\b(?:free|chair) )(?:yoga|pilates|barre|crossfit)`), { key: "fitness", activity: "Fitness center", sells: "Fitness classes and training", irs: "Other: Fitness and training", naics: [[/\bgyms?\b|\bfitness (?:center|centre|club|gym)|\bhealth club|健身房/i, "713940", "Fitness and Recreational Sports Centers"]] }],
  [orNamed(/\btutor\w*|\b(?:test|exam) prep\w*|\blanguage (?:school|lessons|classes)\b|\bdriving school\b|\bmusic (?:lessons|school|studio)\b|\bmartial arts\b|\bdance (?:school|studio|classes)\b|\bcoding (?:school|bootcamp)\b|补习|家教|辅导|培训/i, String.raw`(?<!\b(?:school|prom|first|slow|wedding) )dance(?: academy)?|karate|taekwondo`), { key: "education", activity: "Tutoring and lessons", sells: "Instruction and tutoring", irs: "Other: Educational services" }],
  [/\b(?:computer|laptop|phone|iphone|cell ?phone|electronics?|tv) repair\b|手机维修|电脑维修/i, { key: "electronicsRepair", activity: "Electronics repair", sells: "Electronics repair", irs: "Other: Electronics repair", naics: [[/./, "811210", "Electronic and Precision Equipment Repair and Maintenance"]] }],
  [/\bappliance repair\b|家电维修/i, { key: "applianceRepair", activity: "Appliance repair", sells: "Appliance repair", irs: "Other: Appliance repair", naics: [[/./, "811412", "Appliance Repair and Maintenance"]] }],
  [/\bshoe repair\b|\bcobblers?\b|修鞋/i, { key: "shoeRepair", activity: "Shoe repair", sells: "Shoe and leather repair", irs: "Other: Shoe repair", naics: [[/./, "811430", "Footwear and Leather Goods Repair"]] }],
  // a repair shop in any language (AUTO_WORDS, read on careFold's line): until 2026-12-10 a Taller mecánico, an
  // Autowerkstatt, an Автосервис, a 카센터 and an auto body shop were shops with no code
  // and a body shop is coded for body work; a repair shop's line doesn't say general or specialized repair, so no code
  [AUTO_KIND_WORDS, { key: "autoRepair", activity: "Auto repair", sells: "Automotive repair", irs: "Other: Automotive repair", care: true, naics: [
    [AUTO_BODY, "811121", "Automotive Body, Paint, and Interior Repair and Maintenance"]] }],
  // (Dec 10) yard, pool and tree work: until then a retail store on the SS-4
  [/\blandscap\w*|\blawn (?:care|mowing|services?)\b|(?<!\b(?:tienda|art[ií]culos|productos|herramientas|venta|libros?|revistas?|cursos?|escuela) de )\bjardiner[ií]a\b|\bpaisajis(?:mo|tas?)\b|园林绿化|草坪(?:护理|养护)/i, { key: "landscaping", activity: "Landscaping", sells: "Landscaping services", irs: "Other: Landscaping services" }],
  [/\b(?:swimming )?pool (?:services?|cleaning|maintenance|care|repair)\b|泳池(?:清洁|维护)/i, { key: "pool", activity: "Pool service", sells: "Pool cleaning and maintenance", irs: "Other: Pool services" }],
  [/\btree (?:services?|removal|trimming|care|surgeons?|cutting)\b|\barborists?\b|树木修剪/i, { key: "tree", activity: "Tree service", sells: "Tree trimming and removal", irs: "Other: Tree services" }],
  [/\bcar ?wash(?:es)?\b|洗车/i, { key: "carWash", activity: "Car wash", sells: "Car washing", irs: "Other: Car wash" }],
  [orNamed(/\bevent (?:planning|planners?|management)\b|\b(?:wedding|party) planners?\b|\bdj (?:services|company)\b|婚庆|活动策划/i, String.raw`(?<!\b(?:upcoming|local|free|fun|weekend|current|future|past|recent|nearby) )events`), { key: "events", activity: "Event planning", sells: "Event planning", irs: "Other: Event planning" }],
  [/\bmarket(?:ing)? research\b|市场调研|市场调查/i, { key: "research", activity: "Market research", sells: "Market research", irs: "Other: Market research" }],
  [/\b(?:graphic|interior) design\w*|\bdesign (?:studio|agency|firm)s?\b|平面设计|室内设计/i, { key: "design", activity: "Design studio", sells: "Design services", irs: "Other: Design services" }],
];
// a line that names goods it sells, makes or ships is a shop, a maker or a trader, whatever service it names beside them
// ("Cleaning supplies store", "Nail salon and beauty supply store", "Bookstore and tutoring center", "Barber chair
// importer", "Gym equipment factory")
const NAMES_GOODS = /\b\w*stores?\b|\bboutiques?\b|\bsuppl(?:y|ies)\b|\bproducts?\b|\bbrands?\b|\bretail\w*|\bwholesal\w*|\be-?commerce\b|\bmerchandise\b|\bdistribut(?:ors?|ion)\b|\b(?:im|ex)port(?:ers?|ing)?\b|\bfactor(?:y|ies)\b|\bmanufactur\w*|\bmakers?\b|商店|零售|批发|超市|工厂|进口|出口/i;
// and an app or a software product named for a service is software, not the service ("Barber app", "Gym booking app")
const NAMES_SOFTWARE = /\b(?:apps?|software|platforms?|saas)\b|软件|应用程序/i;
/** An app or a marketplace, which sells the goods it names to those who use it ("Furniture app", "Grocery app"). */
const SELLS_IN_APP = /\b(?:apps?|platforms?|marketplaces?)\b|应用程序/i;
const SERVICE_ALL = SERVICE_KINDS.map(([re, k]) => [new RegExp(re.source, re.flags + "g"), k] as const);
/** The kind for a business that sells a service, when what it is (ownWords) names no goods: the service named last, as
 *  a line names its own business last ("Law firm marketing" is marketing, "Nail salon consulting" consulting), before
 *  whom it serves ("Marketing agency for law firms"). */
function serviceKind(what: string): Kind | null {
  if (NAMES_GOODS.test(ownWords(what))) return null;
  const reads = (s: string) => { const f = careFold(s), care = !NOT_CARE.test(f); return (x: ServiceKind) => !x.care ? s : !care ? null : x.care === "raw" ? s : f; };
  const cut0 = what.replace(new RegExp(String.raw`\s+${SERVES}\s[\s\S]*$`, "i"), ""), head = servedOut(what).trim();
  // (in the languages that name the clients after their own word for "for", servedOut cuts them: until 2026-12-10 an
  // "Installateur pour salons de coiffure" and a "Consultoría para peluquerías" were hair salons)
  const cut = cut0 === what && head !== what.trim() && what.trim().toLowerCase().startsWith(`${head.toLowerCase()} `) ? head : cut0,
    inCut = reads(cut);
  // (and the clients after "for" are never the service, where the words before it name one: "Podcast for gyms" sells no
  // fitness classes, servedOut)
  const forOut = cut !== what && cut.trim().toLowerCase().endsWith(servedOut(what).trim().toLowerCase());
  const w = forOut || SERVICE_KINDS.some(([re, x]) => { const s = inCut(x); return s !== null && re.test(s); }) ? cut : what, inW = reads(w);
  // where the line names its clients before its service (servedOut), the service named last must reach into the
  // service's own words: a "Gym podcast" or a "Hair salon newsletter" sells no fitness classes or hair care (until
  // 2026-12-10 each went on the SS-4 as its clients' trade), while "Pool cleaning", "IT consulting" and "Web design
  // studio" are each the service their words name; an app or software named for a service is read whole, to be software
  const served = servedOut(w), own = served !== w && !NAMES_SOFTWARE.test(served) && w.toLowerCase().endsWith(served.toLowerCase()) ? reads(served) : null;
  let k: ServiceKind | undefined, end = -1;
  for (const [re, x] of SERVICE_ALL) {
    const s = inW(x);
    if (s === null) continue;
    re.lastIndex = 0;
    let e = -1;
    for (let m = re.exec(s); m; m = re.exec(s)) { e = m.index + m[0].length; if (!m[0]) re.lastIndex++; }
    if (own && e <= s.length - (own(x) ?? "").length) continue;
    if (e > end) { end = e; k = x; }
  }
  if (!k || k.key !== "software" && NAMES_SOFTWARE.test(ownWords(what))) return null;
  const t = k.care && k.care !== "raw" ? careFold(w) : w, n = k.naics?.find(([re]) => re.test(t));
  return { key: k.key, activity: k.activity, sells: k.sells, irs: k.irs, ...(n ? { naics: [n[1], n[2]] as [string, string] } : {}), food: false, prepares: false };
}
/** The kinds of a business that cares for people, which an animal's business is not ("Salon for dogs", "Hotel for
 *  cats"), and the plain shop or seller a line falls back to. */
const FOR_PEOPLE = new Set(["retail", "seller", "salon", "barber", "spa", "nails", "fitness", "education", "childCare", "careHome", "homeCare", "lodging",
  "massage", "clinic", "funeral", "ambulance"]);
/** A resting place for animals: a pet cemetery or crematory (NAICS counts pet cemeteries and crematories with people's,
 *  and keeps them out of pet care). */
const PET_REST: Kind = { key: "petcare", activity: "Pet cemetery and crematory", sells: "Pet burial and cremation", irs: "Other: Pet burial and cremation",
  naics: ["812220", "Cemeteries and Crematories"], food: false, prepares: false };
/** The kind of a business that cares for animals: a vet's where the trades read one, a resting place, or pet care. */
function animalKind(what: string): Kind | null {
  if (ANIMAL_MEDICINE.test(what) && tradesOf(what).includes("vet")) return tradeKind(what) ?? serviceKind("Pet care");
  if (ANIMAL_REST.test(what)) return PET_REST;
  return ANIMAL_CARE.test(what) ? serviceKind("Pet care") : null;
}
/** The kind for a line that reads as one licensed trade, and no other. */
function tradeKind(what: string): Kind | null {
  const ts = tradesOf(what);
  if (ts.length !== 1) return null;
  const t = TRADE_KIND[ts[0]], k = typeof t === "function" ? t(what) : t;
  const n = k.naics?.find(([re]) => re.test(what));
  return { key: ts[0], activity: k.activity, sells: k.sells, irs: k.irs, ...(n ? { naics: [n[1], n[2]] as [string, string] } : {}), food: false, prepares: false };
}
// (and a hookah lounge named in another language, a Кальянная, a Nargile salonu, a Narguilería, a シーシャバー, a 물담배 바,
// a Shishabar, a Ναργιλέ μπαρ, a Сигарный клуб; and a tekel bayi, which sells liquor too, as a 烟酒店 does)
const SERVED_HERE = /\b(?:lounges?|bars?|clubs?|caf[eé]s?|bistros?|parlou?rs?)\b|吧|馆|館|会所|烟酒|(?<![가-힣])바(?![가-힣])|\bqu[aá]n\b|\bshisha ?(?:bars?|lounges?)\b|кальянн|(?<![а-яё])клуб|(?<![α-ωάέήίόύώ])μπαρ|\bnargile (?:salonu|kafe)|\bnarguiler[ií]as?\b|\bcachimber[ií]as?\b|シーシャ(?:バー|カフェ|ラウンジ)|हुक्का (?:बार|लाउंज)|قلیان ?سرا|\btekel\b/i;
/** How much of a line the kind is read from. A business line is a few words; one of 200,000 Chinese characters took a
 *  second to read through every pattern below once the patterns had run on other lines (CI, 2026-12-09: 1,006 ms, and
 *  main went red). What a person wrote past this many characters is not what kind of business it is. */
const KIND_READS = 2000;
export function kindOf(line: string): Kind {
  // a firm named for its trade first, in French or Portuguese, is its English twin's kind ("Comptabilité Dupont")
  const twin = firmTwin(line);
  if (twin) return kindOf(twin);
  const what = line.length > KIND_READS ? line.slice(0, KIND_READS) : line;
  // a food kind only for a place the plan reads as food: "restaurant consulting" and "grill cleaning service" aren't
  // restaurants on a form (until Dec 9 each was, with the restaurants' NAICS code); a grocery is food and a shop both
  // and a sauce, a seasoning or a spice is a product, not a meal: a "BBQ sauce brand", "taco seasoning" or 火锅底料 isn't a
  // restaurant, a bar or a food truck on a form (until Dec 9 the first and the last went on as full-service restaurants)
  const food = segmentOf(what) === "restaurant", product = CONDIMENT.test(what);
  const trade = foodTrade(what);
  const sm = smokes(what), smokeShop = (sm.tobacco || sm.vapes) && segmentOf(what) === "retail" && !SERVED_HERE.test(what);
  // a licensed trade takes the place of a plain shop or an online seller ("Online travel agency"), not of a food place
  // or a store of its own kind ("Pharmacy and grocery" stays a grocery)
  // a service firm is the service it sells, not the clients it names ("Restaurant consulting", "Furniture store consulting":
  // ownWords), and a service takes the place of a plain shop or an online seller as a trade does ("Online tutoring")
  // (and where it is no service, as written: a "Furniture app" still sells furniture)
  // and in Traditional as in Simplified (simp): until 2026-12-10 a 火鍋店, 餃子館 or 酒樓 went on the SS-4 as Retail, while
  // its Simplified twin was a restaurant
  // each kind's words are tried once on each distinct form of the line (a Simplified line is its own unaccented and
  // Simplified form), and only for a kind the line can be: late in a long process V8 reads Chinese text with its slower
  // regexp interpreter, and three tries of every kind took a 2,000-character line to 117 ms in CI (LESSONS 2026-12-10
  // "a long Chinese line took 117 ms to read late in the test run")
  // nor where the line names a service its words don't list a kind for ("Liquor store podcast", "Grocery staffing
  // agency", "Liquor store software", "Grocery sign maker"): until 2026-12-10 each took its clients' kind, a liquor
  // store or a grocery, on the SS-4 and the state's activity line. A kind whose words run into the service's is the
  // firm's own ("Coin laundry"), and an app sells the goods it names before it, as a shop does ("Grocery app"; an "App
  // for grocery stores" sells none)
  const firm = ownWords(what), last = what.toLowerCase().endsWith(firm.toLowerCase());
  const served = firm !== what && !(last && SELLS_IN_APP.test(firm)), from = !served ? -1 : last ? what.length - firm.length : Infinity;
  const reaches = (re: RegExp, f: string) => { const g = new RegExp(re.source, re.flags.replace("g", "") + "g");
    for (let m = g.exec(f); m; m = g.exec(f)) { if (m.index + m[0].length > from) return true; if (!m[0]) g.lastIndex++; } return false; };
  const svc = serviceKind(what), on = (t: string, past = false) => { const forms = [...new Set([t, unaccent(t), simp(t)])];
    return KINDS.find(([re, x]) => (food || !x.food || x.store) && !(product && MEAL_KEYS.has(x.key))
      && forms.some(f => past ? reaches(re, f) : re.test(f)))?.[1]; };
  const listed = on(firm) ?? (svc ? undefined : on(what, served));
  // a factory takes the place of the store its goods would sell in ("Furniture factory" makes furniture, it sells none to
  // the people who use it), on the plan's own path
  const plant = !food && segmentOf(what) === "warehouse" && sectorNeeds(what).manufactures;
  // (a maker that serves a bar or a restaurant pours nothing itself: until 2026-12-10 "Brewery serving restaurants"
  // went on the SS-4 as a restaurant, and "Distillery serving bars" as a bar)
  const k00 = makerKind(firm) ?? (trade === "plant" ? FOOD_PLANT_KIND : trade === "wholesale" ? FOOD_WHOLESALE_KIND : smokeShop ? TOBACCO_KIND
    : plant ? plantKind(what, listed) : (!listed || listed.key === "seller") && (tradeKind(what) || svc) || listed || RETAIL);
  // an animal's daycare, hotel, spa, salon, gym or school is pet care, and its hospital, dentist or chiropractor a
  // vet's, as "Dog daycare" and "Animal hospital" are (src/forms/animals.ts): until 2026-12-10 "Daycare for dogs" went
  // on the SS-4 as a child care centre, "Salon for dogs" as a beauty salon and "Gym for dogs" as a fitness centre
  const k0 = !k00.food && FOR_PEOPLE.has(k00.key) && servesAnimals(what) ? animalKind(what) ?? k00 : k00;
  const k = sm.tobacco ? { ...k0, tobacco: true } : k0;
  // their own words when they wrote in English ("Hot pot and skewers restaurant"); the kind's words otherwise, for
  // Chinese and for any other script that isn't the Latin alphabet (until 2026-12-10 "케이터링", "Кафе" or "مطعم" went
  // onto the SS-4's line 10 and the state's activity line as typed). Their own words in letters the form prints: until
  // 2026-12-10 "Phở restaurant" went onto the SS-4 as "Ph restaurant" and kept it from being ready
  // (src/forms/printable.ts)
  const own = OTHER_SCRIPT.test(what) ? undefined : printable(what.trim().replace(/\s+/g, " "));
  return own && own.length <= 80 ? { ...k, activity: own.charAt(0).toUpperCase() + own.slice(1) } : k;
}

/* --------------------------------------------------------------- the address */

/** "136-20 Roosevelt Ave, Flushing, NY 11354", "136-20 Roosevelt Ave" or "136-20 Roosevelt Ave, Flushing" read against
 *  the one line's "Flushing, NY". An address written in Chinese characters or another script that isn't the Latin
 *  alphabet isn't read: US forms take it in English. */
export function parseAddress(text: string | undefined, where: string): Addr | null {
  const [wCity = "", wState = ""] = where.split(",").map(s => s.trim());
  const base: Addr = { city: wCity, state: stateCode(wState) || wState.toUpperCase() };
  // as the form prints it: a Chinese keyboard's "１３６－２０ Roosevelt Ave，Flushing，NY １１３５４" is read as typed in
  // half-width (until the bug hunt of 2026-12-10 it read as no street and no ZIP: src/forms/printable.ts asPrinted)
  const t = asPrinted(text ?? "").trim().replace(/\s+/g, " ").replace(/,\s*(usa|us|united states)$/i, "");
  if (!t || OTHER_SCRIPT.test(t)) return null;
  const parts = t.split(",").map(s => s.trim()).filter(Boolean);
  let zip: string | undefined, state: string | undefined, city: string | undefined;
  // the last part: "NY 11354", "New York 11354", "NY" or "11354"
  const last = parts[parts.length - 1];
  const m = /^(.*?)\s*(\d{5}(?:-\d{4})?)$/.exec(last);
  const head = m ? m[1] : last;
  if (parts.length > 1 && (stateCode(head) || (!head && m))) {
    if (m) zip = m[2];
    state = stateCode(head) || undefined;
    parts.pop();
    if (parts.length > 1) city = parts.pop();
  } else if (parts.length > 1 && !/\d/.test(last)) {
    city = parts.pop();          // "136-20 Roosevelt Ave, Flushing"
  } else if (parts.length === 1) {
    const z = /\s(\d{5}(?:-\d{4})?)$/.exec(parts[0]);   // "136-20 Roosevelt Ave 11354"
    if (z) { zip = z[1]; parts[0] = parts[0].slice(0, z.index).trim(); }
  }
  let street = parts.join(", ");
  // "136-20 Roosevelt Ave Flushing, NY 11354": the city ran into the street
  const c = city ?? base.city;
  if (!city && c && street.toLowerCase().endsWith(" " + c.toLowerCase())) street = street.slice(0, -c.length).trim();
  // a street address has a number in it; "Flushing, NY" alone is a place, not a street
  return { street: /\d/.test(street) ? street : undefined, city: city ?? base.city, state: state ?? base.state, zip };
}
const fullAddress = (a: Addr) => `${a.street}, ${a.city}, ${a.state}${a.zip ? " " + a.zip : ""}`;
const cityLine = (a: Addr) => `${a.city}, ${a.state} ${a.zip}`;

/* --------------------------------------------------------------- one line at a time */

type Ctx = { legal?: string; owner?: string; brand?: string; addr: Addr | null; state: string; county?: string; kind: Kind; llc: boolean; corp: boolean; open: boolean; today: string };
type Answer = { v: string; na?: boolean } | null;
const usDate = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(8, 10)}/${iso.slice(0, 4)}`;

/** Lines no signup answer settles, whatever else they mention: numbers Placetta never keeps or doesn't have yet, and
 *  the contacts, counts, money and times nobody gave. Checked against the line's section and label together. */
const NEVER = /\b(ssn|social security|itin|f?ein|employer identification|tax id|taxpayer|d-u-n-s|duns|driver|passport|file number|entity number|account number|permit number|license number|certificate number|project number|routing|bank|phone|telephone|cell|fax|e-?mail|website|seats?|seating|birth|dob|hours|days|square f|sq\.? ?ft|floors?|employees|wages|payroll|sales|income|rent|cost|assets|amount|capacity|staff|customers)\b|#/i;
/** The lines an SS-4 asks for a Social Security number or ITIN on: only ever "By hand", never a number. */
export const SECRET_LINE = /\b(ssn|social security|itin)\b/i;
/** A line that asks for an EIN: never filled, not even "By hand" (there is none yet). A yes-or-no question about one
 *  ("Has the entity ... ever applied for and received an EIN?") asks for an answer, not the number. */
const EIN_WORDS = /\b(f?ein)\b|employer identification|federal tax id/i;
export const einLine = (label: string) => EIN_WORDS.test(label) && !/\?\s*$/.test(label.trim());

/** The SS-4, line by line: the first step of nearly every opening, so its lines are spelled out here. */
function ss4(id: string, c: Ctx, has: (id: string) => boolean): Answer {
  const a = c.addr;
  switch (id) {
    case "l1": return c.legal ? { v: c.legal } : null;
    case "l2": return c.brand ? { v: c.brand } : null;
    case "l4a": return a?.street ? { v: a.street } : null;
    case "l4b": return a?.street && a.zip ? { v: cityLine(a) } : null;
    // the street address is the mailing address on 4a, so 5a and 5b ("if different") don't apply
    case "l5a": case "l5b": return has("l4a") ? { v: "N/A", na: true } : null;
    case "l6": return c.county && c.state ? { v: `${c.county}, ${c.state}` } : null;
    case "l7a": return c.owner ? { v: c.owner } : null;
    case "l8a": return c.llc ? { v: "Yes" } : c.corp ? { v: "No" } : null;
    case "l8b": case "l8c": return c.corp ? { v: "N/A", na: true } : null;
    case "l9b": return c.llc ? { v: "N/A", na: true } : null;
    // the box checked is "Started new business"; the line beside it asks for the type (src/forms/fill.ts writes it there)
    case "l10": return c.open ? null : { v: c.kind.activity };
    case "l16": return { v: c.kind.irs };
    case "l17": return { v: c.kind.sells };
    case "sign": return c.owner ? { v: `${c.owner}, Owner` } : null;
    default: return null;   // 7b, 8b, 8c, 9a, 11, 12, 13, 15, 18 and the phone: only the owner knows
  }
}

/** The answer for one line of any other form, from its label (and its section, for what to stay away from). */
function line(f: FormField, c: Ctx): Answer {
  const l = f.label.en.toLowerCase().replace(/\s+/g, " ").trim();
  const ctx = `${f.id} ${f.line} ${f.label.en}`.toLowerCase();
  const a = c.addr, legal = c.legal, owner = c.owner;
  if (NEVER.test(ctx)) return null;
  // the date the application is made
  if (/^date$|^date of (application|request)$|^application date$/.test(l)) return { v: usDate(c.today) };
  if (/\b(date|month|year|when)\b/.test(l)) return null;
  // why: a store still opening is a new business (an open one may be a new location or a new owner, so it's left)
  if (/^reason for applying$/.test(l) && f.options) return c.open ? null : f.options.some(o => /^new business$/i.test(o)) ? { v: "New business" } : null;
  // the business's legal name, and the name on the sign
  if (/^legal name and (trade name|dba)$/.test(l)) return legal ? { v: c.brand ? `${legal} DBA ${c.brand}` : legal } : null;
  if (/^(legal name|legal name of (the )?(entity|business|organization|filing entity)|legal name of organization|entity name|llc name|limited liability company name|name of (the )?(entity|limited liability company)|importer\/business\/private party name|business entity\/owner|business entity or owner, as on the ownership documents|legal owner of establishment)\b/.test(l))
    return legal ? { v: legal } : null;
  if (/^(business owner or corporation name|owner 1 \(the person, or the company|business owner \(the person, or the company)/.test(l)) return legal && (c.llc || c.corp) ? { v: legal } : null;
  // one line that asks for the name and the address together, in its own order (docs/AUTONOMY.md item 96): "Trade
  // name/DBA and business location street address" took the name alone, "General excise business location: 'address;
  // name'" the address alone
  const both = premisesParts(f.label.en);
  if (both?.parts.includes("name")) { const v = premisesValue(f.label.en, { name: c.brand || legal, address: a?.street ? fullAddress(a) : undefined }); return v ? { v } : null; }
  if (/business name|name of (the )?business|facility name|establishment name|name of establishment|business owner \(dba\)/.test(l)) {
    const name = c.brand || legal;
    if (!name) return null;
    // a line that also asks where ("Business name and business location (number, street, city, state, zip)", Fremont)
    // takes both or waits for the street
    if (/address|location|street/.test(l)) return a?.street ? { v: `${name}, ${fullAddress(a)}` } : null;
    return { v: name };
  }
  if (/\b(dba|trade name|assumed name|doing business as)\b/.test(l)) return c.brand ? { v: c.brand } : null;
  // the owner, by name
  if (/^(name of responsible party|applicant'?s full name|name of the person signing|owner name|owner or officers|owner or authorized name|printed name of the person signing|type or print name|organizer name and signature|organizer( \(electronic signature\))?|owner\/location manager: printed name|i _+ am the business owner)/.test(l))
    return owner ? { v: owner } : null;
  if (/name and title/.test(l)) return owner ? { v: `${owner}, Owner` } : null;
  if (/^(title|title of the person signing|officer: company position title)$/.test(l)) return owner ? { v: "Owner" } : null;
  if (/^officer: first name$/.test(l)) return owner && owner.includes(" ") ? { v: owner.split(" ")[0] } : null;
  if (/^officer: last name$/.test(l)) return owner && owner.includes(" ") ? { v: owner.split(" ").slice(1).join(" ") } : null;
  // what one store at one street address already answers
  if (/^multiple (permanent )?locations\?$/.test(l)) return { v: "No" };
  if (/^number of physical locations/.test(l)) return { v: "1" };
  if (/^home-based business\?$/.test(l)) return a?.street ? { v: "No" } : null;
  if (/^prepackaged foods only\?$/.test(l)) return c.kind.prepares ? { v: "No" } : null;
  if (/food service\?$|serv(e|es|ing) food\?$/.test(l)) return { v: c.kind.food ? "Yes" : "No" };
  // New York's sales tax registration asks it (DTF-17, line 43a): yes for a store that says it sells tobacco; anyone else
  // answers it themselves, since a grocery or a gas station may well sell cigarettes
  if (/^sells? cigarettes or tobacco\?$/.test(l) && c.kind.tobacco) return { v: "Yes" };
  // the store's address, never anyone else's (the owner's home, an agent's office, the billing address)
  if (/address|premises|location|street|house number|^city$|^state(\/province)?$|^zip( code)?$|county|country iso|city, state|city\/st\/zip/.test(l)
    && !/owner|home|residen|responsible|agent|officer|member|manager|governing|billing|previous|prior|contractor|supplier|bookkeeper|books|records|foreign|shareholder|related|organizer|registered office|statutory|landlord|process|job|lessee|applicant|each location|period|office_|office address|sign|facade|incorporat|organization|formation|jurisdiction|if (different|any|applicable)|if not the same|counties/.test(ctx)) {
    if (/country iso/.test(l)) return a ? { v: "US" } : null;
    if (/county/.test(l)) return c.county ? { v: /state/.test(l) && c.state ? `${c.county}, ${c.state}` : c.county } : null;
    if (/city, state,? (and )?zip|city\/st\/zip/.test(l)) return a?.street && a.zip ? { v: cityLine(a) } : null;
    if (/^zip( code)?$/.test(l)) return a?.street && a.zip ? { v: a.zip } : null;
    if (/^city$/.test(l)) return a?.street ? { v: a.city } : null;
    if (/^state(\/province)?$/.test(l)) return a?.street ? { v: a.state } : null;
    if (!a?.street || !/address|premises|location|street|house number/.test(l)) return null;
    if (/street address 1|^mailing address \(room|house number and street|^street address( of business)?$/.test(l)) return { v: a.street };
    return { v: fullAddress(a) };
  }
  // what it is
  if (/naics/.test(l)) {
    const n = c.kind.naics;
    if (!n) return null;
    return /what you sell/.test(l) ? { v: `${n[0]} ${n[1]}; ${c.kind.sells.toLowerCase()}` } : /6-digit|^naics code$/.test(l) ? { v: n[0] } : { v: `${n[0]} ${n[1]}` };
  }
  if (/^principal activity/.test(l) && f.options) {
    // the box for the IRS's kind (a trade the form's list doesn't name, or one that checks Other, takes none: Other
    // wants the activity written beside it, and these lines have no place for it)
    const irs = c.kind.irs, want = c.kind.key === "warehouse" ? /wareh|transport/i : /^transport/i.test(irs) ? /transport/i : irs === "Retail" ? /^retail/i : irs === "Manufacturing" ? /manufactur/i
      : /^wholesale/i.test(irs) ? /wholesale/i : /^health/i.test(irs) ? /health/i : irs === "Construction" ? /construction/i : irs === "Real estate" ? /real estate/i : /^accommodation/i.test(irs) ? /food/i
      : /^finance/i.test(irs) ? /financ|insurance/i : null;
    const o = want && f.options.find(x => want.test(x));
    return o ? { v: o } : null;
  }
  if (/business type|type of food establishment|establishment type|^service type$|food service license type/.test(l) && f.options) {
    // a food store's own box where the form has one: Dallas's "Grocery", Austin's "Supermarket" and "Convenience Store".
    // Read before the food types: a list of boxes takes one of its own, never what the place sells (Dallas's "Type of
    // Food Establishment" read as food types until 2026-12-10, and its box stayed empty for a restaurant too); and a
    // caterer's own box, Florida's "Caterer" food service license and the "Caterer" service type on Austin's Food
    // Enterprise Plan Review (left empty until 2026-12-10)
    const o = f.options.find(x => (c.kind.food && /^food facility$/i.test(x)) || (c.kind.key === "bakery" && /^bakery$/i.test(x)) || (c.kind.key === "restaurant" && /^restaurant$/i.test(x)) || (c.kind.key === "caterer" && /^caterers?$/i.test(x)) || (c.kind.key === "grocery" && /^(grocery|supermarket)$/i.test(x)) || (c.kind.key === "convenience" && /^convenience store$/i.test(x)));
    return o ? { v: o } : null;
  }
  if (/food types|types? of food/.test(l)) return c.kind.food ? { v: c.kind.sells } : null;
  if (/principal line of merchandise|products (to be )?sold|products\/services|what you sell/.test(l)) return { v: c.kind.sells };
  if (/business activities|brief business description|type of business|intended use|usage of the building|proposed use/.test(l)) return { v: c.kind.activity };
  // the kind of company, from the legal name's own ending (LLC, Inc.)
  if (/type of entity|entity type|ownership type|type of ownership|org(anization)? type|type of company|^legal entity$|taxpayer type/.test(l)) {
    if (!c.llc && !c.corp) return null;
    if (!f.options) return { v: c.llc ? "Limited liability company" : "Corporation" };
    const o = f.options.find(x => c.llc ? /\bllc\b|limited liability company/i.test(x) && !/professional|partnership/i.test(x) : /^corporation$|^for-profit corporation$/i.test(x));
    return o ? { v: o } : null;
  }
  return null;
}

/* --------------------------------------------------------------- the whole plan */

const words = (s: string | undefined) => (s ?? "").trim().replace(/\s+/g, " ");
const isUs = (f: OfficialForm) => /^[A-Z]{2,4}$/.test(f.where) && !/^(GB|FR|DE|ES|IT|NL|IE|BE|PT|AT|SE|DK|FI|PL|CZ|HU|GR|CN|HK|SG|JP|KR|AU|CA|MX|AE)$/.test(f.where);

/** Fills every line the signup settles, on every application in the plan, and picks the first win. */
export function prefill(apps: Application[], s: Signup): Prefilled {
  const today = s.today ?? daysFromNow(0);
  const legal = words(s.legal), owner = words(s.owner), brandIn = words(s.brand);
  const addr = parseAddress(s.address, s.where);
  const [wCity = "", wState = ""] = s.where.split(",").map(x => x.trim());
  const where = addr ?? { city: wCity, state: stateCode(wState) || wState.toUpperCase() };
  const county = countyOf(where.city, where.state).en;
  const ctx: Ctx = {
    legal: legal || undefined, owner: owner || undefined,
    brand: brandIn && brandIn.toLowerCase() !== legal.toLowerCase() ? brandIn : undefined,
    addr, state: where.state, county: /County|District/.test(county) ? county.replace(/,\s*[A-Z]{2}$/, "") : undefined,
    kind: kindOf(s.what), llc: /\b(l\.?l\.?c\.?|limited liability company)$/i.test(legal), corp: /\b(inc\.?|incorporated|corp\.?|corporation)$/i.test(legal),
    open: !!s.open, today,
  };
  let filled = 0;
  const out = apps.map(a => {
    const form = a.official ? formById(a.official) : undefined;
    if (!form || !a.fields.length) return a;
    const fields: Field[] = a.fields.map(x => ({ ...x }));
    const has = (id: string) => fields.some(y => y.id === id && !isBlank(y.value));
    for (const fl of fields) {
      if (!isBlank(fl.value)) continue;
      const def = form.fields.find(y => y.id === fl.id);
      if (!def) continue;
      const ans = form.id === "irs-ss4" ? ss4(fl.id, ctx, has) : line(def, ctx);
      if (!ans || isBlank(ans.v)) continue;
      // a line with printed choices takes one of them; a US agency's form takes English letters (no Chinese
      // characters and, since 2026-12-10, no other script that isn't the Latin alphabet: src/validate.ts OTHER_SCRIPT)
      // (or "N/A" when the line doesn't apply: nothing is ticked on the agency's form)
      // (or, where the choices end in Other, "Other: " and what it is: the SS-4's line 16 writes it beside the box)
      if (def.options && !ans.na && !def.options.some(o => o.toLowerCase() === ans.v.toLowerCase()) && !(def.options.includes("Other") && /^Other: \S/.test(ans.v))) continue;
      // and in letters its PDF prints: "Nguyễn Văn An" goes on as "Nguyen Van An", the way US records write it (until
      // 2026-12-10 the fill left ễ and ă out, and the read-back kept the application from being ready:
      // src/forms/printable.ts)
      const v = !isUs(form) ? ans.v : OTHER_SCRIPT.test(ans.v) ? undefined : printable(ans.v);
      if (v === undefined) continue;
      // never an SSN, ITIN or EIN, whatever the line
      if (SECRET_LINE.test(def.label.en) || einLine(def.label.en)) continue;
      fl.value = v; fl.from = FROM_SIGNUP;
      filled++;
    }
    return { ...a, fields };
  });
  const result: Prefilled = { apps: out, filled, approvals: [], addr };
  const won = firstWin(out, ctx, s, today);
  if (!won) return result;
  return { ...result, apps: out.map(a => (a.id === won.app.id ? won.app : a)), approvals: [won.approval], win: won.win };
}

/** The filings that come before everything else for a new business are the ones people expect first: a sales tax
 *  registration or the name on the sign. Preferred when one is as ready as the rest. */
const PREFERRED = /sales tax|sales and use tax|seller'?s permit|certificate of authority|assumed name|\bdba\b|business certificate/i;

/** The first win: an application that needs no fee and no document and waits on nothing, filled the most, put up for
 *  approval if the check before approval passes. A paper form the owner signs by hand gets "By hand" on the lines only
 *  the owner can answer (never on an EIN line: there isn't one yet); any other form must be complete from the signup. */
function firstWin(apps: Application[], c: Ctx, s: Signup, today: string): { app: Application; approval: Approval; win: FirstWin } | null {
  const scored = apps.map((a, order) => {
    const form = a.official ? formById(a.official) : undefined;
    if (!form || !a.fields.length || a.fees.some(f => f.tbd) || a.fees.reduce((t, f) => t + f.amount, 0) > 0) return null;
    if (a.checklist.some(x => x.state === "missing")) return null;   // a document to add, or a step it waits on
    const filled = a.fields.filter(f => !isBlank(f.value)).length;
    return { a, form, order, filled, score: filled / a.fields.length, preferred: PREFERRED.test(`${a.name.en} ${form.form}`) };
  }).filter((x): x is NonNullable<typeof x> => !!x)
    .sort((x, y) => Number(y.preferred) - Number(x.preferred) || y.score - x.score || x.order - y.order);
  for (const cand of scored) {
    // at least half the form from the signup: a form that's mostly "By hand" isn't filled
    if (cand.score < 0.5) continue;
    const signsByHand = (cand.form.method === "pdf_fax" || cand.form.method === "pdf_mail") && !cand.form.esign;
    let byHand = 0, stuck = false;
    const fields = cand.a.fields.map(f => {
      if (!isBlank(f.value)) return f;
      const label = cand.form.fields.find(y => y.id === f.id)?.label.en ?? f.label.en;
      if (!signsByHand || (einLine(label) && !SECRET_LINE.test(label))) { stuck = true; return f; }
      byHand++;
      return { ...f, value: HAND, from: FROM_SIGNER };
    });
    if (stuck) continue;
    const app: Application = { ...cand.a, fields, status: "ready", next: B("Ready to file. Waiting for your approval", "可以提交，等待您批准") };
    if (filingBlockers(app).empty.length || filingBlockers(app).missing.length) continue;
    if (addressProblems(cand.form.id, Object.fromEntries(fields.map(f => [f.id, f.value]))).length) continue;
    const approval = approvalFor(app, byHand);
    // the same second look Odelia's request gets, against a workspace holding just this plan
    const store: Store = { id: "store", name: { en: c.addr?.city ?? "", zh: c.addr?.city ?? "" }, address: c.addr?.street ? fullAddress(c.addr) : s.where, stage: "opening", rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps: apps.map(a => a.id) };
    const w = { business: { en: c.brand ?? c.legal ?? "", zh: c.brand ?? c.legal ?? "" }, apps: apps.map(a => (a.id === app.id ? app : a)), approvals: [approval], stores: [store], deadlines: [],
      facts: c.legal ? [{ id: "f-name", group: "business", label: B("Legal name", "法定名称"), value: { en: c.legal, zh: c.legal }, source: FROM_SIGNUP }] : [], meta: { entity: c.legal } } as unknown as Workspace;
    if (preflight(w, approval, today).errors.length) continue;
    return { app, approval, win: { app: app.id, filled: fields.filter(f => !isBlank(f.value) && !BY_HAND.test(f.value)).length, byHand, lines: fields.length } };
  }
  return null;
}

/** "the seller's permit" mid-sentence; a Title Case name ("Application for Employer Identification Number (EIN)") keeps
 *  its capitals, as in src/live.ts. */
const mid = (n: string) => (/^[A-Z][a-z]/.test(n) && n.split(/\s+/).filter(w => /^[A-Z]/.test(w)).length <= 1 ? n.charAt(0).toLowerCase() + n.slice(1) : n);

/** A filled application by the name a person knows it by: "EIN application (Form SS-4)", "seller's permit". */
export function filledName(a: Pick<Application, "name" | "form">): Bi {
  const no = a.form?.en.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const num = no && /^(Form )?[A-Z]{1,5}[- ]?\d/.test(no) ? no : "";
  const acr = /\(([A-Z]{2,6})\)/.exec(a.name.en)?.[1];
  const en = acr ? `${acr} application` : mid(a.name.en);
  return B(num ? `${en} (${num})` : en, num ? `${a.name.zh}（${num}）` : a.name.zh);
}

/** The approval card, the shape Odelia's request_filing_approval puts up in an account, with what happens on approval. */
function approvalFor(a: Application, byHand: number): Approval {
  const fee = a.fees.reduce((t, f) => t + f.amount, 0);
  const site = a.source.label || a.agency.en;
  return {
    id: "ap-" + a.id, kind: "file", app: a.id, title: B(`File the ${mid(a.name.en)}`, `提交${a.name.zh}`), agency: a.agency, action: B("Approve & file", "批准并提交"),
    does: [
      B("Placetta checks it against the agency's current requirements", "快哉对照机构现行要求逐项核对"),
      B(`Placetta submits the application below to ${site} by email, fax, certified mail or the agency's site, with its attachments, and saves the confirmation`, `快哉通过邮件、传真、挂号信或机构网站向 ${site} 提交下方申请及附件，并保存回执`),
      B("If the agency asks for a CAPTCHA, an identity check, a payment or a handwritten signature, Placetta asks you to do that one step", "如机构要求验证码、身份验证、付款或手写签名，快哉会请您完成这一步"),
      ...(byHand ? [B(`When you sign, you write the ${byHand} line${byHand === 1 ? "" : "s"} marked "By hand", such as the Social Security number, on the signed copy`, `签字时，您在签字件上手写标有“By hand”的 ${byHand} 栏，例如社会安全号`)] : []),
      ...(fee ? [B(`The agency's fee (about ${money(fee, a.currency)}) is paid by you directly to the agency, through the payment link we send`, `机构费用（约 ${money(fee, a.currency)}）由您通过我们发送的付款链接直接支付给机构`)] : []),
      B("The receipt and every status change appear here", "收据和每次状态变化都会显示在这里"),
    ],
  };
}

/* --------------------------------------------------------------- time to plan */

/** Signup Start to plan on screen: started by the press that builds the workspace, read once Home shows the plan. */
const CLOCK = "placetta-first-plan-start";
let started: number | null = null;
export const firstPlanClock = {
  start() { started = Date.now(); try { sessionStorage.setItem(CLOCK, String(started)); } catch { /* storage blocked: the module keeps it */ } },
  /** The milliseconds since start, once; null when nothing was started in this browser in the last ten minutes. */
  take(): number | null {
    let t = started;
    try { const v = sessionStorage.getItem(CLOCK); if (v) t = Number(v); sessionStorage.removeItem(CLOCK); } catch { /* storage blocked */ }
    started = null;
    if (t == null || !Number.isFinite(t)) return null;
    const ms = Date.now() - t;
    return ms >= 0 && ms < 600_000 ? Math.max(1, Math.round(ms)) : null;
  },
};

/** "2 seconds", "1.4 seconds", "under a second" (and the Chinese), for the line under the plan. */
export function secondsSay(ms: number): Bi {
  if (ms < 1000) return B("under a second", "不到 1 秒");
  const s = ms < 10_000 ? Math.round(ms / 100) / 10 : Math.round(ms / 1000);
  return B(`${s} second${s === 1 ? "" : "s"}`, `${s} 秒`);
}
