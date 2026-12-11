// Trades licensed before the doors open: a pharmacy, a gun shop, a pawn shop, a car dealer, a child care centre, a
// massage or tattoo studio, a contractor, a real estate brokerage, a funeral home, a mover, a security company, a home
// care agency, a care home, a veterinary or health clinic, a hotel, a travel agency, an employment agency; and (Dec 10)
// a pest control firm, a locksmith, an alarm installer, a property manager, a home inspector, an insurance agency, a
// lender, a collection agency, a driving school, a tow company, a mold or asbestos remover and an ambulance service;
// a tax preparer, a bail bond agency, an auctioneer, an appraiser, a land surveyor, an optician, a hearing aid
// dispenser, a notary, a well driller, a septic service, an elevator contractor and a fire protection contractor.
//
// Dec 9, 2026: a sweep asked what Odelia plans for these trades in 6 US cities. Every plan had the company, tax,
// employer and building steps and nothing for the trade: a pharmacy in Houston had no pharmacy licence, a gun shop in
// Chicago no federal firearms licence, a daycare in Brooklyn no child care licence. Hong Kong's and Macau's licences for
// them were in the library (src/forms/hkmo.json) but marked as references, so no plan listed them either.
//
// What a plan gets now, for a line one of these trades reads (tradesOf):
// - the federal licence where one applies in the US: ATF's federal firearms licence for a firearms dealer, DEA's
//   registration for a pharmacy (both below, quoted from the agency's own page);
// - a library licence for the place where one is held (Hong Kong's and Macau's, by the trade's need);
// - otherwise a row that names who licenses the trade there and claims nothing: in a US state, the state agency (a
//   board of pharmacy, a real estate commission); in another country, its regulator. Which board, which form and
//   which fee is what Odelia confirms on the regulator's own page, as for alcohol and money services (src/plan/preview.ts).
//
// A maker, a wholesaler, a school, a software or marketing firm, or a supplier of the trade is not the trade (NOT_TRADE):
// "Pharmacy software", "Real estate photography", "Plumbing supply store" and "Gun cleaning kit brand" get none.
// Not covered yet: a state's own named licence (each state's board and form, read from its page), a firearms or
// ammunition maker's licence, cannabis, and each practitioner's own professional licence.
//
// The trades and their federal licences, as data: the only run-time import is ../bi, so Odelia's server copy carries
// them packed (scripts/build-agent.mjs, MUST_PACK). Which trades a business line names is read in trades.ts.
import { B, type Bi } from "../bi";
import type { Needs, OfficialForm, Segment } from "./registry";

export const TRADE_KEYS = ["pharmacy", "firearms", "pawn", "carDealer", "childCare", "massage", "tattoo", "contractor", "realEstate", "funeral", "mover",
  "security", "homeCare", "careHome", "vet", "clinic", "lodging", "travelAgency", "employmentAgency",
  "pestControl", "locksmith", "alarm", "propertyManager", "homeInspector", "insurance", "lending", "collection", "drivingSchool", "towing", "mold", "abatement",
  "ambulance", "taxPreparer", "bailBonds", "auctioneer", "appraiser", "surveyor", "optician", "hearingAid", "notary", "wellDriller", "septic",
  "elevator", "fireProtection", "motorCarrier", "forHire", "secondhand", "scrapMetal"] as const;
export type TradeKey = typeof TRADE_KEYS[number];

export type Trade = {
  key: TradeKey; re: RegExp; not?: RegExp;
  /** The trade's word as the end of a firm's own name, after that name ("Smith Electric"): read on the whole line. */
  named?: RegExp;
  /** The licence, without a place ("pharmacy license"). */
  licence: Bi;
  /** Who licenses it in a US state, "{st}" standing for the state's name; and in another country, "{c}" for its name (none
   *  where few countries license the trade: a locksmith, a tow company, a home inspector abroad gets no row). */
  us: Bi; abroad?: Bi;
  /** Every state licenses it: the row's title then says so, without "if one is required". */
  every?: boolean;
  plain: Bi;
};

const T = (key: TradeKey, re: RegExp, o: { not?: RegExp; named?: RegExp; licence: [string, string]; us: [string, string]; abroad?: [string, string]; every?: boolean; plain: [string, string] }): Trade =>
  ({ key, re, ...(o.not ? { not: o.not } : {}), ...(o.named ? { named: o.named } : {}), licence: B(...o.licence), us: B(...o.us), ...(o.abroad ? { abroad: B(...o.abroad) } : {}), ...(o.every ? { every: true } : {}), plain: B(...o.plain) });

/** What a food or drink place is named for, before a trade's word that ends its name: "Burger Builders", "Pizza
 *  Builders", "Taco Builders", "Boba Electric", "Sushi Solar" are restaurants and tea shops, not contractors. Until
 *  2026-12-10 each got a contractor's licence step in its plan (FIRM_NAMED, the same day). A kitchen or a bath is the
 *  room a contractor works on, so "Smith Kitchen Remodeling" stays one; and a café, bakery, bar, pub or coffee shop
 *  first is a client the firm serves ("Bar electrical", startsWithClient in served.ts), so they aren't listed here. */
const FOOD_BEFORE = String.raw`(?<!\b(?:burgers?|hamburgers?|pizzas?|pizzeria|tacos?|taqueria|burritos?|sushi|ramen|pho|noodles?|dumplings?|sandwich(?:es)?|subs|hoagies?|bagels?|donuts?|doughnuts?|waffles?|pancakes?|crepes?|salads?|smoothies?|juices?|boba|bubble tea|milk tea|tea|teas|coffee|espresso|bbq|barbecue|grill|wings?|chicken|hot ?dogs?|poke|ice cream|gelato|froyo|yogurt|cupcakes?|cookies?|cakes?|pies?|bake|deli|diner|bistro|cantina|steaks?|steakhouse|seafood|crab|lobster|curry|kebabs?|kabobs?|gyros?|falafel|shawarma|pretzels?|churros?|empanadas?|arepas?|tamales?|pupusas?|kombucha|brew|brews|brewing|tap|taps|taproom|grille|eats|kitchen (?:&|and) bar)(?: (?:house|shack|room|truck|joint|spot|stand|kitchen))?\s)`;
/** A firm named for its trade after a name of its own, with its legal form or "Group" after it or not: "Smith
 *  Electric", "Lone Star Dental", "Garcia Insurance", "Bay Area Staffing", "Smith Electric LLC", "Smith Dental Group".
 *  Until 2026-12-10 none was read as its trade: "Smith Electric in Houston, TX" started no account, and "Smith
 *  Construction Co" went on the SS-4 as a store, with no contractor's licence step. Written as text with {words} for
 *  the trade's words, since this file is packed as data for the server (firmNamed in trades.ts builds on it too). */
export const FIRM_NAMED = String.raw`(?<=\S\s)${FOOD_BEFORE}(?:{words})(?:,?\s+(?:llc|l\.l\.c\.?|inc\.?|co\.?|corp\.?|company|ltd\.?|pllc|p\.?l\.?l\.?c\.?|p\.?c\.?|p\.?a\.?|group|(?:&|and) associates|associates))?\.?$`;
const firmRe = (words: string) => new RegExp(FIRM_NAMED.replace("{words}", () => words), "i");

export const TRADES: Trade[] = [
  T("pharmacy", /\bpharmac(?:y|ies)\b|\bdrug ?stores?\b|\bapothecar(?:y|ies)\b|\bchemist(?:'s| shops?)\b|药店|药房|西药房/i, {
    not: /\bpharmacy (?:benefits?|technicians?)\b/i,
    // a drugstore named for its drugs after a name of its own ("Smith Drug", "Lee Drug Mart"), and not a drug of the
    // street or a war on one: until 2026-12-10 "Smith Drug" got no pharmacy licence or DEA registration
    named: firmRe(String.raw`(?<!\b(?:war on|anti|illegal|street|wonder|miracle|gateway|party|club|designer|smart|study|date rape|rape|orphan|love|hug|research|new|generic)\s)drugs?|drug mart`),
    licence: ["pharmacy license", "药房执照"], us: ["the {st} agency that licenses pharmacies (the board of pharmacy)", "{st}负责药房执照的机构（药剂委员会）"],
    abroad: ["{c}'s pharmacy regulator", "{c}的药房监管机构"], every: true,
    plain: ["Every state licenses each pharmacy before it opens, with a licensed pharmacist in charge, and a pharmacy that dispenses controlled substances also registers with the DEA. Odelia confirms the board, the form and the inspection for your address.",
      "每个州都要求药房在开业前取得执照，并由持证药剂师负责；配发受管制药物的药房还须向 DEA 登记。Odelia 会核实您地址对应的委员会、表格和检查要求。"] }),
  T("firearms", /\bguns? (?:shops?|stores?|dealers?|counters?)\b|\bfirearms?\b|\bgunsmith(?:s|ing)?\b|\bammunition (?:shops?|stores?|dealers?)\b|\bammo (?:shops?|stores?)\b|枪店|枪支|枪械/i, {
    named: firmRe(String.raw`(?<!\b(?:top|big|young|hired|smoking|loaded|son of|stun|toy|water|squirt|nerf|airsoft|paintball|glue|nail|heat|staple|spray|sticking|blazing)\s)guns(?: (?:&|and) (?:ammo|ammunition|range|pawn|gear))?|armou?ry`),
    not: /\b(?:glue|nail|massage|spray|water|paint ?ball|airsoft|nerf|toy|heat|staple|caulk(?:ing)?|grease|foam|bubble|squirt|tattoo|radar|label|price) guns?\b|\bfirearms? (?:training|safety|instruct\w*|course|class)/i,
    licence: ["firearms dealer license, if one is required", "枪支经销执照（如需）"], us: ["the {st} agency that licenses firearms dealers (often the state police)", "{st}负责枪支经销许可的机构（通常为州警察）"],
    abroad: ["{c}'s firearms licensing authority (often the police)", "{c}的枪支许可机关（通常为警察）"],
    plain: ["Dealing in firearms takes ATF's federal firearms licence before the first sale, and some states and cities add a dealer licence or permit of their own. Odelia confirms which apply at your address.",
      "经营枪支须在首次销售前取得 ATF 的联邦枪支执照，部分州和城市另有自己的经销执照或许可。Odelia 会核实您地址适用的要求。"] }),
  T("pawn", /\bpawn ?(?:shops?|stores?|brokers?)\b|\bpawnbrok\w*|\bpawnshops?\b|当铺|典当/i, {
    named: firmRe(String.raw`(?<!\b(?:chess|queen'?s?|king'?s?)\s)pawn(?: (?:&|and) (?:jewelry|jewellery|gold|loans?|guns))?`),
    licence: ["pawnbroker license, if one is required", "典当执照（如需）"], us: ["the {st} agency that licenses pawnbrokers (often the financial regulator, or the city)", "{st}负责典当许可的机构（通常为金融监管机构或市政府）"],
    abroad: ["{c}'s pawnbroker licensing authority", "{c}的典当业发牌机关"],
    plain: ["Most states, or their cities and counties, license a pawnshop and set its loan rates and record-keeping; one that sells guns also needs ATF's federal firearms licence for pawnbrokers. Odelia confirms which apply at your address.",
      "多数州或其市县要求当铺取得执照，并规定利率和记录要求；出售枪支的当铺还须取得 ATF 的典当商联邦枪支执照。Odelia 会核实您地址适用的要求。"] }),
  T("carDealer", /\b(?:used |new |pre-?owned )?(?:car|auto|automobile|vehicle|motorcycle|motor ?bike|rv|truck|boat) (?:dealers?(?:hips?)?|lots?|sales)\b|\b(?:car|auto|vehicle) dealerships?\b|\bdealerships?\b|二手车|车行|汽车销售|4S店/i, {
    named: firmRe(String.raw`(?<!\b(?:electric|small|marine|outboard|ac|dc|stepper|servo|induction|brushless|boat)\s)motors|motor ?cars|motor company|auto (?:group|mall)|automotive group|car sales|powersports|motorsports|(?<!\b(?:toy|slot|rc|model|matchbox|hot|bumper|race|racing|used car parts|junk|scrap)\s)cars`),
    not: /\b(?:parts?|wash|rental|repair|detailing|insurance|loans?|finance|software|marketing|wrap|audio|stereo|tint)\b.*\bdealers?|自行车|单车|电动车|修车行/i,
    licence: ["motor vehicle dealer license", "机动车经销商执照"], us: ["the {st} agency that licenses vehicle dealers (often the motor vehicle department)", "{st}负责车辆经销商执照的机构（通常为车管部门）"],
    abroad: ["{c}'s authority for vehicle dealers", "{c}的车辆经销主管机构"], every: true,
    plain: ["Every state licenses a business that sells vehicles before it sells one, usually with a bond, an established lot and a sign; many cities add zoning rules for the lot. Odelia confirms the license type and what it asks for at your address.",
      "每个州都要求销售车辆的企业在销售前取得执照，通常需要保证金、固定的车场和招牌；许多城市对车场另有分区规定。Odelia 会核实您地址适用的执照类型和要求。"] }),
  T("childCare", /\bchild ?care\b|\bday ?cares?\b|\bpre-?schools?\b|\bnursery schools?\b|\bafter-?school (?:programs?|care|centers?)\b|\bearly (?:learning|childhood) (?:centers?|centres?)\b|托儿所|幼儿园|托育|早教中心/i, {
    not: /\b(?:dog|doggy|doggie|pet|puppy|cat|canine|adult|senior|elder(?:ly)?)\s+(?:day ?care|daycare|care)\b|\b(?:child ?care|day ?cares?|pre-?schools?) (?:stores?|shops?)\b/i,
    licence: ["child care license", "托儿机构执照"], us: ["the {st} agency that licenses child care (often the human services or early learning department)", "{st}负责托儿机构许可的部门（通常为公众服务或早期教育部门）"],
    abroad: ["{c}'s child care regulator", "{c}的托儿服务监管机构"], every: true,
    plain: ["Every state licenses a child care centre before it opens, with staff background checks, ratios and an inspection; some small or school-run programs are exempt. Odelia confirms the license type and the steps for your address.",
      "每个州都要求托儿中心在开业前取得执照，包括员工背景调查、师生比例和检查；部分小型或学校开办的项目可获豁免。Odelia 会核实您地址适用的执照类型和步骤。"] }),
  T("massage", /\bmassage\b(?! (?:guns?|chairs?|oils?|tables?|tools?|balls?|beds?|pillows?|rollers?|devices?))|\breflexology\b|\bfoot spa\b|按摩|推拿|足疗|足浴/i, {
    licence: ["massage establishment license, if one is required", "按摩场所执照（如需）"], us: ["the {st} massage therapy board, or your city or county", "{st}按摩治疗委员会，或所在市县"],
    abroad: ["{c}'s authority for massage establishments", "{c}的按摩场所主管机构"],
    plain: ["Many states license the massage business itself as well as each therapist, and many cities and counties add a permit of their own. Odelia confirms which apply at your address.",
      "许多州除了要求每位按摩师持证外，还要求按摩企业本身取得执照，许多市县另有许可。Odelia 会核实您地址适用的要求。"] }),
  T("tattoo", /\btattoo(?:s|ing)?\b(?! remov)|\bbody (?:art|piercing)\b|\bpiercing (?:studios?|shops?|parlou?rs?)\b|纹身|刺青/i, {
    licence: ["tattoo or body art license, if one is required", "纹身或身体艺术执照（如需）"], us: ["the {st} health department, or your county's", "{st}卫生部门，或所在县的卫生部门"],
    abroad: ["{c}'s health authority for tattoo studios", "{c}负责纹身店的卫生主管机构"],
    plain: ["Most states or counties license a tattoo or piercing studio and its artists, and inspect it for hygiene and sterilization. Odelia confirms which apply at your address.",
      "多数州或县要求纹身或穿孔工作室及其纹身师取得执照，并检查卫生和消毒。Odelia 会核实您地址适用的要求。"] }),
  // Test a new specialty with each ending a firm takes (company, services, business, builder, repair) and said alone:
  // "Fencing company" and "Garage door repair" read as shops until 2026-12-11 (docs/LESSONS.md).
  T("contractor", /\b(?:general|building|plumbing|electrical|hvac|roofing|remodel(?:l?ing)?|construction|paving|concrete|framing|drywall|flooring|fencing|solar|siding|insulation|mechanical|landscaping|pool|renovation|restoration) contractors?\b|\b(?:paint(?:ing)?|til(?:e|ing)|fence|masonry|brick|stone|glazing|glass|windows?|(?:garage )?doors?|cabinet(?:ry|s)?|countertops?|carpentry|millwork|demolition|excavation|excavating|grading|earthwork|earth ?moving|asphalt|sealcoating|gutters?|stucco|plaster(?:ing)?|lath(?:ing)?|waterproofing|sheet metal|welding|(?:structural |reinforcing )?steel|rebar|irrigation|carpet|hardwood floor(?:s|ing)?|decks?|decking|patios?|foundation|chimney|fireplace|sewer|trenching|underground utility|striping|awnings?|acoustical|ceilings?|scaffolding|skylights?|shower doors?|mirrors?|closets?|kitchens?|bath(?:room)?s?|kitchen (?:&|and) bath) (?:contractors?|contracting|subcontractors?)\b|\b(?:paint(?:ing)?|til(?:e|ing)|fenc(?:e|ing)|masonry|glazing|windows?|(?:garage )?doors?|cabinets?|countertops?|carpet|hardwood floor(?:s|ing)?|flooring|drywall|insulation|siding|gutters?|solar(?: panels?)?|decks?|fireplace|skylights?|shower doors?|mirrors?|closets?|irrigation) (?:installers?|installation)\b|\b(?:painting|fenc(?:e|ing)|fence (?:&|and) (?:decks?|gates?)|masonry|demolition|excavation|excavating|grading|earthwork|earth ?moving|sealcoating|asphalt(?: paving)?|paving|gutter|stucco|plastering|waterproofing|welding|drywall|framing|concrete|flooring|siding|insulation|carpentry|glazing|irrigation|deck building|tiling|garage doors?(?: repair)?|foundation repair|floor refinishing|land clearing|handyman) (?:company|companies|services?|business|firm)\b|\b(?:garage doors?|foundations?|chimneys?|roofs?|driveways?|fences?|stucco|masonry|concrete|drywall|siding|gutters?) repairs?\b|\b(?:fences?|pools?|patios?|pergolas?|sheds?|adus?|gazebos?|sunrooms?|porch(?:es)?|garages?|retaining walls?) builders?\b|\b(?:stone ?masons?|brick ?masons?|bricklayers?|handym[ae]n|land clearing|dirt work|floor refinishing)\b|^fencing$|\b(?:house|commercial|residential|interior|exterior) painters?\b|\bpainters? (?:&|and) decorators?\b|\brenovations? (?:company|companies|business|services?|firm)\b|\bplumb(?:er|ers|ing)(?: (?:company|services?|business))?\b|\belectricians?\b|\bhvac\b|\broof(?:er|ers|ing)\b|\bhome builders?\b|\b(?:electrical|concrete|masonry|drywall|framing|carpentry|stucco|plaster(?:ing)?|foundation|demolition|excavation|tile|roofing|plumbing) work\b|\bdrywall\b|\bdeck (?:build(?:ing|ers?)|construction)\b|\bremodel(?:l?ers?|ing) (?:company|business|services?)\b|\bconstruction (?:company|firm|business)\b|装修公司|建筑公司|水电工|水管工|电工/i, {
    named: firmRe(String.raw`electric|electrical|construction|concrete|flooring|heating,? (?:&|and) (?:air|cooling)(?: conditioning)?|air conditioning|mechanical|paving|remodel(?:l?ing)|solar|masonry|excavating|excavation|builders|framing|insulation|siding|(?<!\b(?:oil|watercolou?r|acrylic|face|body|nail|portrait|art|fine art|abstract|landscape|digital|finger|spray|car|auto|sip|canvas)\s)painting(?: (?:&|and) (?:decorating|drywall|remodel(?:l?ing)?))?|fences?|fence (?:&|and) (?:gates?|decks?)|fencing (?:&|and) gates?|(?<!\b(?:tide|car|gene|motor|typing|betting|office|mining|dark|liquidity|talent|swimming)\s)pools|pool builders|asphalt(?: paving)?|sealcoating|drywall|stucco|plastering|waterproofing|gutters|(?<!\b(?:mahjong|mah jong|scrabble|roof)\s)til(?:e|ing)(?: (?:&|and) (?:stone|marble|granite))?|demolition|carpentry|earth ?moving|earthworks?|grading (?:&|and) (?:excavating|excavation|paving)|irrigation|(?<!\b(?:microsoft|stained glass|stained)\s)windows (?:&|and) (?:doors|siding)|garage doors?|(?<!\b(?:learn|learning|underwater|spot|laser|friction|ultrasonic)\s)welding(?: (?:&|and) fabrication)?`),
    not: /\b(?:supply|supplies|store|shop|wholesal\w*|distribut\w*|parts|equipment rental|staffing|school|training|software|marketing|consult\w*|inspector|inspection|insurance|products?|marketplaces?|platforms?|kits?)\b|供应|批发|建材|工具|商店|店$/i,
    licence: ["contractor license, if one is required", "承包商执照（如需）"], us: ["the {st} contractor licensing board, or your city or county", "{st}承包商执照委员会，或所在市县"],
    abroad: ["{c}'s authority that registers builders and tradespeople", "{c}负责登记建筑商和技工的机构"],
    plain: ["Many states license plumbers, electricians and HVAC contractors, some license general contractors above a job size, and some leave it to cities and counties. Odelia confirms which apply to your work at your address.",
      "许多州要求水管工、电工和暖通空调承包商持证，部分州对超过一定金额工程的总承包商发牌，也有州交由市县管理。Odelia 会核实您地址适用于您工程的要求。"] }),
  T("realEstate", /\breal ?estate (?:agen(?:cy|cies|ts?)|brokerages?|brokers?|offices?|firms?|company|companies|team)\b|\brealt(?:ors?|y)\b|\bestate agen(?:ts?|cy|cies)\b|地产代理|房地产中介|房产中介|地产中介/i, {
    // a brokerage named for its trade after a name of its own ("Smith Real Estate"), and not real estate to buy or
    // invest in: until 2026-12-10 "Smith Real Estate" got no broker's licence step and started no account
    named: firmRe(String.raw`(?<!\b(?:in|of|about|buy|buying|sell|selling|invest|investing|flip|flipping|learn|learning|study|studying|teach|teaching|own|owning|rent|renting|my|our|your|their)\s)real ?estate(?: (?:services|partners|advisors|professionals|solutions))?|realty|realtors?`),
    not: /\b(?:photograph\w*|school|courses?|classes|training|marketing|software|law|lawyers?|attorneys?|apprais\w*|inspect\w*|staging|investment|investors?|developers?|development)\b/i,
    licence: ["real estate broker license", "房地产经纪执照"], us: ["the {st} real estate commission", "{st}房地产委员会"],
    abroad: ["{c}'s regulator for estate agents", "{c}的地产代理监管机构"], every: true,
    plain: ["Every state requires a licensed real estate broker to run a brokerage, and many license the firm itself as well as each agent. Odelia confirms what the commission asks for at your address.",
      "每个州都要求房地产经纪公司由持证经纪人负责，许多州除了每位经纪人外还要求公司本身持证。Odelia 会核实委员会对您地址的要求。"] }),
  T("funeral", /\bfuneral (?:homes?|parlou?rs?|services?|directors?|chapels?)\b|\bmortuar(?:y|ies)\b|\bcrematori(?:um|ums|a)\b|\bcremator(?:y|ies)\b|\bcremation (?:services?|company)\b|\bundertakers?\b|殡仪馆|殡葬|殡仪/i, {
    licence: ["funeral establishment license, if one is required", "殡仪场所执照（如需）"], us: ["the {st} funeral service board", "{st}殡葬服务委员会"],
    abroad: ["{c}'s authority for funeral businesses", "{c}的殡葬业主管机构"],
    plain: ["Nearly every state licenses a funeral home and the funeral director in charge, and a crematory on its own. Odelia confirms what the board asks for at your address.",
      "几乎每个州都要求殡仪馆及其负责的殡葬师持证，火葬场另需执照。Odelia 会核实委员会对您地址的要求。"] }),
  T("mover", /\bmov(?:ing|ers?) (?:company|companies|services?|business)\b|\bmovers\b|\bremovals? (?:company|firm|services?)\b|\bhousehold goods (?:carriers?|movers?)\b|搬家公司|搬家服务/i, {
    named: firmRe(String.raw`(?<!\b(?:keep|stop|start|get|go|always|still|slow|fast|fine|earth|dirt|people|life|heaven|mountain|time|picture|light|art|car|body|feet|forward|moving)\s)moving(?: (?:&|and) (?:storage|delivery|hauling|transfer))?`),
    not: /\b(?:box(?:es)?|supplies|supply|store|shop|software|marketing|brokers?)\b/i,
    licence: ["household goods mover's permit, if one is required", "家居物品搬运许可（如需）"], us: ["the {st} agency that permits movers (often the transportation department or utilities commission)", "{st}负责搬家公司许可的机构（通常为交通部门或公用事业委员会）"],
    abroad: ["{c}'s road transport authority", "{c}的道路运输主管机构"],
    plain: ["Many states license movers that carry goods within the state, and a move across state lines takes a USDOT number and operating authority from FMCSA. Odelia confirms which apply to your moves.",
      "许多州要求在州内搬运物品的搬家公司持证，跨州搬家则须向 FMCSA 取得 USDOT 编号和经营许可。Odelia 会核实您的业务适用的要求。"] }),
  T("security", /\bsecurity (?:guards?|guard (?:company|services?)|patrol|officers?|company|firms?|services?|agency)\b|\bprivate (?:security|investigat\w*|detectives?)\b|\bbodyguards?\b|保安公司|保安服务|安保公司/i, {
    named: firmRe(String.raw`(?<!\b(?:social|national|job|food|financial|homeland|border|water|energy|internet|computer|web|cloud|application|app|email|mobile|endpoint)\s)security`),
    not: /\b(?:cyber|it|information|network|data|software|systems?|alarm|cameras?|cctv|consult\w*|home security|camera|smart)\b|网络安全|信息安全/i,
    licence: ["private security license, if one is required", "私人保安执照（如需）"], us: ["the {st} private security licensing agency (often the state police or public safety department)", "{st}私人保安许可机构（通常为州警察或公共安全部门）"],
    abroad: ["{c}'s authority for private security companies", "{c}的私人保安业主管机构"],
    plain: ["Most states license a security guard or private investigation company and register each guard, with background checks. Odelia confirms what the agency asks for at your address.",
      "多数州要求保安或私家侦探公司持证，并为每名保安登记和进行背景调查。Odelia 会核实主管机构对您地址的要求。"] }),
  T("homeCare", /\bhome (?:health|care|healthcare)(?: (?:agenc(?:y|ies)|services?|company|business|aides?))?\b|\bin-home (?:care|health)\b|\bhospices?\b|居家护理|居家养老服务/i, {
    not: /\b(?:products?|supplies|equipment|store|shop|software|marketing)\b/i,
    licence: ["home health or home care agency license, if one is required", "居家护理机构执照（如需）"], us: ["the {st} health department", "{st}卫生部门"],
    abroad: ["{c}'s health or social care regulator", "{c}的卫生或社会护理监管机构"],
    plain: ["Most states license a home health agency, and many a non-medical home care agency too; billing Medicare also takes certification. Odelia confirms what the state asks for at your address.",
      "多数州要求居家医疗护理机构持证，许多州对非医疗居家照护机构也有要求；向联邦医疗保险收费还须取得认证。Odelia 会核实州政府对您地址的要求。"] }),
  T("careHome", /\bassisted living\b|\bnursing homes?\b|\b(?:senior|elder(?:ly)?) (?:care|living|homes?|day ?care)\b|\bretirement homes?\b|\bcare homes?\b|\badult day ?care\b|\bmemory care\b|养老院|老人院|护理院|安老院|敬老院/i, {
    licence: ["assisted living or care facility license", "养老或护理机构执照"], us: ["the {st} agency that licenses care facilities (the health or human services department)", "{st}负责护理机构许可的部门（卫生或公众服务部门）"],
    abroad: ["{c}'s regulator for care homes", "{c}的护理院监管机构"], every: true,
    plain: ["Every state licenses a nursing home or an assisted living facility before residents move in, with an inspection, and many license adult day care too. Odelia confirms the license type for your address.",
      "每个州都要求护理院或辅助生活机构在住客入住前取得执照并接受检查，许多州对成人日间照护也有要求。Odelia 会核实您地址适用的执照类型。"] }),
  T("vet", /\bveterinar(?:y|ian|ians)\b|\bvets?\b (?:clinic|hospital|practice|office)s?|\banimal (?:hospitals?|clinics?)\b|宠物医院|宠物诊所|动物医院|兽医/i, {
    not: /\b(?:supply|supplies|store|shop|software|marketing|school|staffing|pharmacy)\b/i,
    licence: ["veterinary premises permit, if one is required", "兽医场所许可（如需）"], us: ["the {st} veterinary medical board", "{st}兽医委员会"],
    abroad: ["{c}'s veterinary regulator", "{c}的兽医监管机构"],
    plain: ["Each veterinarian holds the state's licence, some states register the clinic too, and controlled drugs take a DEA registration. Odelia confirms which apply at your address.",
      "每位兽医须持有州执照，部分州还要求诊所登记，使用受管制药物须向 DEA 登记。Odelia 会核实您地址适用的要求。"] }),
  T("clinic", /\b(?:dental|medical|chiropractic|physical therapy|urgent care|family|walk-in|eye|optometry|dermatology|pediatric|fertility|dialysis|surgery|surgical|acupuncture|(?:traditional )?chinese medicine|tcm|oriental medicine)\s+(?:clinics?|offices?|practices?|centers?|centres?)\b|\b(?:dental|dentistry|medical|chiropractic|dermatology|pediatrics?|orthodontics?|optometry|podiatry|surgery|surgical|acupuncture|physical therapy)(?: (?:group|associates|partners))?,? (?:pllc|p\.l\.l\.c\b|p\.?c\b|p\.?a\b)|\bacupuncturists?\b|\bdentists?\b|\bdoctor'?s'? offices?\b|\bchiropractors?\b|\burgent care\b|\bmed ?spas?\b|\bmedical spas?\b|诊所|牙科|医疗中心|中医馆/i, {
    named: firmRe(String.raw`dental|dentistry|orthodontics|endodontics|periodontics|chiropractic|pediatrics|optometry|podiatry|dermatology|physical therapy|family medicine|internal medicine|acupuncture|eye care`),
    not: /\b(?:supply|supplies|equipment|software|marketing|billing|staffing|consult\w*|school|cleaning|janitorial|furniture|lab(?:oratory)?|veterinar\w*|animal|pet)\b|宠物|动物/i,
    licence: ["health care facility license, if one is required", "医疗机构执照（如需）"], us: ["the {st} health department, and the board that licenses each practitioner", "{st}卫生部门，以及为每位从业人员发证的委员会"],
    abroad: ["{c}'s health regulator", "{c}的卫生监管机构"],
    plain: ["Each dentist, doctor or therapist holds the state's licence, and many states license the clinic itself (urgent care, surgery and dialysis centres nearly always); prescribing controlled drugs takes a DEA registration. Odelia confirms which apply at your address.",
      "每位牙医、医生或治疗师须持有州执照，许多州还要求诊所本身持证（急诊、手术和透析中心几乎都需要）；开具受管制药物须向 DEA 登记。Odelia 会核实您地址适用的要求。"] }),
  T("lodging", /\b(?:hotels?|motels?|hostels?|guest ?houses?|bed (?:and|&) breakfasts?|b ?& ?b|boutique hotels?|vacation rentals?|short-?term rentals?)\b(?! (?:bars?|restaurants?|kitchens?|caf[eé]s?|lounges?|pans?|supply|supplies|software))|民宿|宾馆|旅馆|旅舍|(?<!烟)酒店(?!用品|管理|设备|家具|软件)/i, {
    not: /\b(?:dog|pet|cat|doggy|puppy|bug|insect|bee)\s+hotels?\b|\bhotel (?:management|booking|consult\w*|furniture|linens?|amenities)\b|\b(?:software|marketing|cleaning|laundry|staffing|furniture)\b/i,
    licence: ["lodging license, if one is required", "住宿业执照（如需）"], us: ["the {st} agency that licenses lodging (often the health department), and your city", "{st}负责住宿业许可的机构（通常为卫生部门），以及所在城市"],
    abroad: ["{c}'s authority that licenses hotels and guesthouses", "{c}负责酒店和宾馆发牌的机构"],
    plain: ["Many states or counties license and inspect a hotel, motel or bed and breakfast, and nearly every state and many cities charge a hotel occupancy tax that takes its own registration. Odelia confirms which apply at your address.",
      "许多州或县要求酒店、汽车旅馆或民宿取得执照并接受检查，几乎每个州和许多城市都征收酒店住宿税，须另行登记。Odelia 会核实您地址适用的要求。"] }),
  T("travelAgency", /\btravel agen(?:cy|cies|ts?)\b|\btour operators?\b|\bseller of travel\b|旅行社/i, {
    not: /\b(?:software|marketing|school|training)\b/i,
    // an agency named for its trade after a name of its own ("Smith Travel", "Smith Tours & Travel"), and not time,
    // space or safe travel: until 2026-12-10 "Smith Travel" got no seller of travel step in California
    named: firmRe(String.raw`(?<!\b(?:time|space|safe|happy|interstellar|light|pet|air|business|my|our|your|their|in|for|of|to|and|&)\s)travels?|travel (?:&|and) tours?|tours? (?:&|and) travels?|travel (?:services|planners?|advisors?)`),
    licence: ["seller of travel registration, if one is required", "旅游销售商登记（如需）"], us: ["the {st} seller of travel program, where the state has one", "{st}旅游销售商登记机构（如该州设有）"],
    abroad: ["{c}'s regulator for travel agents", "{c}的旅行代理商监管机构"],
    plain: ["A few states (California, Florida, Washington and Hawaii among them) register a business that sells travel and may require a bond or a trust account; most have no such rule. Odelia confirms whether yours does.",
      "少数州（包括加州、佛罗里达州、华盛顿州和夏威夷州）要求销售旅游产品的企业登记，并可能要求保证金或信托账户；多数州没有此类规定。Odelia 会核实您所在州是否需要。"] }),
  T("employmentAgency", /\b(?:employment|staffing|recruit(?:ing|ment)|temp(?:orary)?|domestic helper|maid|nanny|caregiver) agen(?:cy|cies)\b|\bstaffing (?:company|firm)\b|\bheadhunt(?:ing|ers?) (?:firms?|agen(?:cy|cies)|compan(?:y|ies))\b|职业介绍所|劳务派遣|家政中介|佣工介绍|人力资源(?:公司|服务|外包)|猎头公司|人才中介|职业中介/i, {
    named: firmRe(String.raw`staffing(?: (?:solutions|services))?`),
    not: /\b(?:software|marketing)\b/i,
    licence: ["employment agency license, if one is required", "职业介绍所执照（如需）"], us: ["the {st} labor department, where the state licenses employment agencies", "{st}劳工部门（如该州要求职业介绍所持证）"],
    abroad: ["{c}'s labour department", "{c}的劳工部门"],
    plain: ["Some states, and some cities such as New York, license an agency that charges job seekers or places domestic workers; a staffing firm that charges only employers often needs none. Odelia confirms whether yours does.",
      "部分州和城市（例如纽约市）要求向求职者收费或安置家政人员的中介持证；只向雇主收费的人力派遣公司通常无须执照。Odelia 会核实您是否需要。"] }),
  // Dec 10, 2026: services licensed by the state that no row named (a bug hunt of 60 licensed services in Austin, Los
  // Angeles and Brooklyn): a pest control firm, a locksmith, an alarm installer, a property manager, a home inspector,
  // an insurance agency, a lender, a collection agency, a driving school, a tow company, a mold or asbestos remover and
  // an ambulance service each got the company, tax and building steps and nothing for the trade, and went on the EIN
  // form as Retail. Each row names who licenses the trade and claims nothing, as above. Where few countries license it,
  // there is no row abroad (no `abroad`).
  T("pestControl", /\bpest (?:control|management|services?|exterminat\w*)\b|\bexterminat(?:ors?|ing|ion)\b|\b(?:termite|mosquito|rodent|bed ?bug|insect|weed|roach|cockroach) (?:control|treatment|extermination|removal|inspections?)\b|\bfumigat(?:ion|ors?|ing)\b|\blawn (?:spraying|pesticide application)\b|虫害防治|害虫防治|白蚁防治|(?:除虫|灭虫|灭鼠|杀虫|消杀)(?:公司|服务)/i, {
    // a shop is one that sells for pests, not one a firm serves (until 2026-12-10 "Coffee shop pest control" was none)
    not: /\b(?:products?|sprays?|traps?|chemicals?|insurance)\b|\b(?:pest|control|exterminat\w*|fumigat\w*)\s+(?:suppl(?:y|ies)\s+)?(?:stores?|shops?)\b|用品|药剂|商店/i,
    licence: ["pest control license, if one is required", "虫害防治执照（如需）"], us: ["the {st} agency that licenses pest control (often the agriculture department)", "{st}虫害防治发证机构（通常为农业部门）"],
    abroad: ["{c}'s authority for pesticide use", "{c}的农药使用主管机构"],
    plain: ["States license a business that applies pesticides for others and certify each applicator, usually after an exam; termites, weeds and lawn spraying are often licensed as separate categories. Odelia confirms which licence and categories your work needs at your address.",
      "各州要求为他人施用农药的企业持证，并对每名施药人员进行认证（通常须通过考试）；白蚁、杂草和草坪喷洒往往属于不同的执照类别。Odelia 会核实您的业务在当地需要哪种执照和类别。"] }),
  T("locksmith", /\blocksmith(?:s|ing)?\b|\block ?(?:and|&) ?key\b|开锁|锁匠|修锁|换锁/i, {
    not: /\b(?:tools?|picks?)\b/i,
    licence: ["locksmith license, if one is required", "锁匠执照（如需）"], us: ["the {st} agency that licenses locksmiths, where the state does", "{st}锁匠发证机构（如该州要求）"],
    plain: ["Some states license a locksmith company and each locksmith, with a background check; in others a city may, or no one does. Odelia confirms whether yours needs one at your address.",
      "部分州要求锁匠公司及每名锁匠持证，并须通过背景调查；其他州可能由城市发证，也可能无此要求。Odelia 会核实您在当地是否需要执照。"] }),
  T("alarm", /\b(?:burglar |fire |security )?alarm (?:compan(?:y|ies)|install(?:ation|ers?)|monitoring|services?|contractors?|business|systems? install(?:ation|ers?))\b|\bsecurity (?:system|camera|cctv)s? install(?:ation|ers?|ing)\b|\b(?:cctv|camera|surveillance) (?:installation|installers?)\b|\bhome security (?:compan(?:y|ies)|install(?:ation|ers?)|systems?)\b|防盗报警|安防(?:工程|安装|公司)|监控安装/i, {
    named: firmRe(String.raw`(?<!\b(?:false|smoke|car|clock|wake|morning|silent|panic|alarm)\s)alarms?(?: (?:&|and) (?:security|cameras?|cctv))?|alarm systems?`),
    not: /\b(?:stores?|shops?|cyber|network|data)\b|商店|网络安全/i,
    licence: ["alarm contractor license, if one is required", "安防报警承包商执照（如需）"],
    us: ["the {st} agency that licenses alarm installers, where the state does (often the public safety department, the fire marshal or the electrical board)", "{st}安防报警安装发证机构（如该州要求，通常为公共安全部门、消防局或电气委员会）"],
    plain: ["Many states license a company that installs or monitors alarm and security systems and register its technicians, with background checks; fire alarms often fall to the fire marshal, and some states treat the wiring as electrical work. Odelia confirms which apply at your address.",
      "许多州要求安装或监控报警及安防系统的公司持证，并为其技术人员登记，须通过背景调查；火灾报警系统往往由消防局主管，部分州把相关布线视为电气工程。Odelia 会核实当地适用的要求。"] }),
  T("propertyManager", /\bproperty manage(?:ment|rs?)\b|\b(?:rental|apartment|vacation rental|short[- ]term rental|airbnb) (?:property )?management\b|\bleasing (?:compan(?:y|ies)|agen(?:cy|cies))\b|房屋托管|租赁管理|物业管理|房产管理|代管房屋/i, {
    not: /\b(?:software|apps?|platform|school|course|training)\b|软件|培训/i,
    licence: ["real estate broker license to manage property, if one is required", "代管物业所需的房地产经纪执照（如需）"], us: ["the {st} real estate commission", "{st}房地产委员会"],
    plain: ["Most states require a real estate broker's licence to lease or manage property for others for a fee; managing your own property, or working as an owner's employee, often needs none. Odelia confirms what the commission asks for at your address.",
      "多数州要求收费为他人出租或管理物业须持有房地产经纪执照；管理自有物业或作为业主的雇员通常无须执照。Odelia 会核实当地委员会的具体要求。"] }),
  T("homeInspector", /\bhome inspect(?:ion|ions|ors?|ing)\b|\b(?:house|residential|pre-purchase) inspect(?:ion|ions|ors?)\b|验房|房屋检测|房屋检查/i, {
    not: /\b(?:software|apps?|tools?|course|training)\b|软件|培训/i,
    licence: ["home inspector license, if one is required", "验房师执照（如需）"],
    us: ["the {st} agency that licenses home inspectors, where the state does (often the real estate commission)", "{st}验房师发证机构（如该州要求，通常为房地产委员会）"],
    plain: ["Most states license home inspectors, often after a course, an exam and insurance; a few leave it unlicensed. Odelia confirms what applies at your address.",
      "多数州要求验房师持证，通常须完成课程、通过考试并投保；少数州无此要求。Odelia 会核实当地的要求。"] }),
  T("insurance", /\binsurance (?:agenc\w*|agents?|brokers?|brokerages?|services|offices?)\b|保险(?:代理|经纪)/i, {
    named: firmRe(String.raw`(?<!\b(?:health|life|car|auto|home|homeowners?|renters?|pet|travel|dental|vision|business|liability|flood|medical|disability|unemployment|crop|title|cyber|commercial|workers'? comp(?:ensation)?|cheap|affordable|best|get|buy|need)\s)insurance(?: agency)?`),
    not: /\b(?:software|apps?|platform|leads?|course|training|claims?)\b|软件|培训/i,
    licence: ["insurance license", "保险执照"], us: ["the {st} insurance department", "{st}保险监管部门"], abroad: ["{c}'s insurance regulator", "{c}的保险监管机构"], every: true,
    plain: ["Every state requires a licence to sell insurance, from its insurance department: each agent holds one, and many states also license the agency itself. Odelia confirms what the department asks for at your address.",
      "各州都要求销售保险须持有州保险监管部门核发的执照：每名代理人都须持证，许多州还要求代理机构本身持证。Odelia 会核实当地监管部门的具体要求。"] }),
  T("lending", /\bmortgage (?:brokers?|brokerages?|lenders?|lending|compan(?:y|ies)|loan originators?|bankers?|banking|offices?)\b|\b(?:payday|title|car title|auto title|installment|personal|consumer|hard money|small business) (?:loans?|lend(?:ing|ers?))\b|\bloan (?:compan(?:y|ies)|shops?|stores?|brokers?|brokerages?|offices?)\b|\blending (?:compan(?:y|ies)|business)\b|\bcash advance (?:stores?|shops?)\b|贷款(?:公司|中介|经纪)|小额贷款|房贷经纪|按揭(?:公司|经纪)/i, {
    not: /\b(?:software|apps?|platform|leads?|course|training|consult\w*)\b|软件|培训/i,
    // a lender named for its loans after a name of its own ("Smith Mortgage", "Smith Lending", "Smith Home Loans"), and
    // not a mortgage of one's own or a library's lending: until 2026-12-10 each got no lender's licence step
    named: firmRe(String.raw`(?<!\b(?:my|our|your|their|his|her|the|a|pay|paying|off|refinanc\w*|student|book|library|tool|toy|seed|clothing|equipment|art|bike)\s)(?:mortgages?|home loans|lending|loans)|mortgage (?:&|and) (?:lending|loans?|financial)`),
    licence: ["lender or loan broker license, if one is required", "放贷或贷款经纪执照（如需）"],
    us: ["the {st} financial regulator, which licenses lenders and loan brokers through NMLS", "{st}金融监管机构（通过 NMLS 系统发放放贷及贷款经纪执照）"], abroad: ["{c}'s financial regulator", "{c}的金融监管机构"],
    plain: ["States license mortgage lenders and brokers, and each loan originator, through the national NMLS system; most also license consumer, payday and title lenders, and many cap their rates. Odelia confirms which licence your loans need at your address.",
      "各州通过全国性的 NMLS 系统为房贷放贷机构、经纪公司及每名贷款发起人发证；多数州还要求消费贷款、发薪日贷款和汽车产权抵押贷款机构持证，许多州并设有利率上限。Odelia 会核实您的贷款业务在当地需要哪种执照。"] }),
  T("collection", /\bcollection agen(?:cy|cies)\b|\bdebt (?:collect(?:ion|ors?|ing)|recovery)\b|\b(?:bill|accounts? receivable) collection\b|讨债|催收|追债|收账公司/i, {
    not: /\b(?:waste|garbage|trash|refuse|junk|art|coins?|stamps?|data|samples?|blood|specimens?|software|apps?|course|training)\b|软件|培训/i,
    licence: ["collection agency license, if one is required", "收账代理执照（如需）"],
    us: ["the {st} agency that licenses collection agencies, where the state does (often the financial regulator)", "{st}收账代理发证机构（如该州要求，通常为金融监管机构）"],
    plain: ["Many states license or bond a debt collection agency before it collects for others, and federal law governs how any collector may contact people. Odelia confirms what applies at your address.",
      "许多州要求代他人收债的机构事先持证或缴纳保证金；联邦法律也规定了收债人联系债务人的方式。Odelia 会核实当地的要求。"] }),
  T("drivingSchool", /\bdriv(?:ing|ers?|er's) (?:schools?|instruction|lessons|training|education)\b|\bdriver(?:'?s)? ed\b|\b(?:cdl|truck driving) (?:schools?|training)\b|驾校|驾驶学校/i, {
    not: /\b(?:software|apps?|simulators?|games?)\b|软件/i,
    licence: ["driving school license, if one is required", "驾校执照（如需）"], us: ["the {st} agency that licenses driving schools (often the motor vehicle department)", "{st}驾校发证机构（通常为机动车管理部门）"],
    abroad: ["{c}'s authority for driving schools and instructors", "{c}负责驾校及教练的主管机构"],
    plain: ["Most states license a driving school and each instructor and approve its courses; a school that trains truck drivers for a commercial licence also registers with FMCSA's training provider registry. Odelia confirms what applies at your address.",
      "多数州要求驾校及每名教练持证，并审批其课程；培训商业驾照（卡车司机）的学校还须在联邦汽车运输安全管理局（FMCSA）的培训机构名册登记。Odelia 会核实当地的要求。"] }),
  T("towing", /\btow(?:ing)? (?:services?|compan(?:y|ies)|business|trucks?|operators?)\b|\btowing\b|\bwrecker (?:services?|compan(?:y|ies))\b|\broadside assistance\b|拖车(?:公司|服务)|道路救援/i, {
    not: /\b(?:software|apps?|parts|equipment|dealers?|sales|insurance)\b|软件/i,
    licence: ["towing license, if one is required", "拖车执照（如需）"], us: ["the {st} agency that licenses towing companies, where the state does, or your city", "{st}拖车公司发证机构（如该州要求），或所在城市"],
    plain: ["Some states license towing companies and their trucks, and many cities license tow operators, above all for towing without the owner's consent; a tow truck that crosses state lines for hire may also need a federal USDOT number. Odelia confirms what applies at your address.",
      "部分州要求拖车公司及其车辆持证，许多城市也为拖车经营者发证，尤其是未经车主同意的拖车；跨州营运的拖车可能还需要联邦 USDOT 编号。Odelia 会核实当地的要求。"] }),
  T("mold", /\bmou?ld (?:remediation|removal|abatement|assessment|assessors?|inspection|inspectors?|testing|remediators?)\b|除霉|霉菌(?:处理|检测|清除)/i, {
    not: /\b(?:products?|sprays?|kits?|stores?|shops?)\b|用品|商店/i,
    licence: ["mold remediation license, if one is required", "霉菌处理执照（如需）"], us: ["the {st} agency that licenses mold assessors and remediators, where the state does", "{st}霉菌评估及处理发证机构（如该州要求）"],
    plain: ["A few states license mold assessment and remediation companies and workers, among them Texas, Florida, Louisiana and New York; most don't. Odelia confirms whether yours does.",
      "少数州要求霉菌评估及处理公司和人员持证，包括得克萨斯州、佛罗里达州、路易斯安那州和纽约州；多数州没有此要求。Odelia 会核实您所在州是否需要。"] }),
  T("abatement", /\basbestos (?:abatement|removal|remediation|inspection|surveys?|contractors?|compan(?:y|ies))\b|\blead(?:-based)? (?:paint )?(?:abatement|removal|remediation|inspection)\b|石棉(?:清除|拆除|处理)|铅漆(?:清除|处理)/i, {
    licence: ["asbestos or lead abatement license, if one is required", "石棉或含铅涂料清除执照（如需）"],
    us: ["the {st} health or environment department, which licenses asbestos and lead abatement", "{st}卫生或环境部门（负责石棉及含铅涂料清除的发证）"],
    plain: ["States license or certify asbestos abatement contractors and workers; lead abatement firms are certified by the state or by EPA, and a firm whose work disturbs paint in a home built before 1978 needs EPA's Lead-Safe certification. Odelia confirms what your work needs at your address.",
      "各州对石棉清除承包商及工人发证或认证；含铅涂料清除公司由州政府或美国环保署（EPA）认证，在 1978 年以前建成的住宅中从事会扰动油漆的工程的公司须取得 EPA 的 Lead-Safe 认证。Odelia 会核实您的工程在当地需要哪些执照。"] }),
  T("ambulance", /\bambulance (?:services?|compan(?:y|ies)|business|providers?)\b|\bprivate ambulance\b|救护车(?:服务|公司)/i, {
    not: /\b(?:software|apps?|billing|dealers?|sales|parts)\b|软件/i,
    licence: ["ambulance service license, if one is required", "救护车服务执照（如需）"], us: ["the {st} EMS office (often in the health department)", "{st}紧急医疗服务（EMS）主管机构（通常隶属卫生部门）"],
    abroad: ["{c}'s health authority", "{c}的卫生主管机构"],
    plain: ["States license an ambulance service and inspect each ambulance through their EMS office, and certify every crew member; a county or city may also grant the right to answer its calls. Odelia confirms what applies at your address.",
      "各州通过紧急医疗服务（EMS）主管机构为救护车服务发证并检查每辆救护车，同时认证每名随车人员；县或市也可能另行授予接听当地急救呼叫的经营权。Odelia 会核实当地的要求。"] }),
  // Dec 10, 2026, a second bug hunt of the same kind: a tax preparer, a bail bond agency, an auctioneer, a real estate
  // appraiser, a land surveyor, an optician, a hearing aid dispenser, a notary, a water well driller, a septic service,
  // an elevator contractor and a fire protection contractor got nothing for the trade, 15 of 33 ways to name them
  // started no account ("Tax preparer", "Bail bonds", "Auctioneer", "Land surveyor", "Optician", "Notary public", "Well
  // driller") and 25 went on the EIN form as Retail. None gets a row abroad: few countries license them as the US does.
  T("taxPreparer", /\btax (?:prep(?:aration|arers?|arer's)?|return (?:prep\w*|services?)|filing services?)\b|\b(?:income )?tax (?:services?|offices?)\b|报税|代(?:理|办)?报税|税表代填/i, {
    not: /\b(?:sales|property|payroll) tax\b|\b(?:attorneys?|lawyers?|law|relief|resolution|debt)\b|税务律师/i,
    licence: ["tax preparer registration, if one is required", "报税员登记（如需）"],
    us: ["the {st} agency that registers tax preparers, where the state does", "{st}报税员登记机构（如该州要求）"],
    plain: ["Anyone who prepares or assists in preparing federal tax returns for pay must have a PTIN from the IRS, renewed each year, and a few states, among them California, Maryland and New York, also register their tax preparers, with exceptions for CPAs, enrolled agents and attorneys. Odelia confirms what applies at your address.",
      "凡为报酬编制或协助编制联邦税表者，都须向美国国税局（IRS）取得每年更新的报税员税务识别号（PTIN）；加利福尼亚州、马里兰州和纽约州等少数州还要求报税员登记，注册会计师、注册税务代理人和律师可获豁免。Odelia 会核实当地的要求。"] }),
  T("bailBonds", /\bbail ?bonds?(?:m[ae]n|persons?)?\b|\bbail (?:agen(?:cy|cies|ts?)|bonding)\b|保释(?:担保|金担保|保证)?(?:公司|服务)?/i, {
    licence: ["bail bond license, if one is required", "保释担保执照（如需）"],
    us: ["the {st} insurance department, which licenses bail agents where the state allows commercial bail", "{st}保险监管部门（在允许商业保释担保的州负责保释代理人执照）"],
    plain: ["Most states license bail agents through the insurance department, after a course and an exam, and some license the agency too; a few states don't allow commercial bail bonds at all. Odelia confirms whether yours does and what it asks for.",
      "多数州通过保险监管部门为保释代理人发证，须完成课程并通过考试，部分州还要求代理机构本身持证；少数州完全不允许商业保释担保。Odelia 会核实您所在州是否允许以及具体要求。"] }),
  T("auctioneer", /\bauctioneers?\b|\bauction (?:compan(?:y|ies)|houses?|services?|business|firms?)\b|\b(?:estate|farm|livestock|real estate|equipment) auctions?\b|拍卖(?:行|公司)/i, {
    not: /\b(?:online|software|apps?|platforms?|websites?|cars?|autos?|vehicles?|dealers?)\b|网上|网络|软件/i,
    licence: ["auctioneer license, if one is required", "拍卖师执照（如需）"],
    us: ["the {st} agency that licenses auctioneers, where the state does", "{st}拍卖师发证机构（如该州要求）"],
    plain: ["Many states license auctioneers, and some the auction company too, often with an exam and a bond; others leave it to a county or a city, or license no one. Odelia confirms what applies at your address.",
      "许多州要求拍卖师持证，部分州还要求拍卖公司持证，通常须通过考试并缴纳保证金；其他州可能交由县或市管理，或无此要求。Odelia 会核实当地的要求。"] }),
  T("appraiser", /\b(?:real estate|home|house|property|residential|commercial|land|mortgage) apprais(?:als?|ers?|ing)\b|\bappraisal (?:compan(?:y|ies)|firms?|services?|offices?|management compan(?:y|ies)|business)\b|\bapprais(?:ers?|als?)\b|房地产评估|房产评估|房屋评估|不动产估价/i, {
    not: /\b(?:jewel(?:le)?ry|art|antiques?|coins?|gems?|diamonds?|watches?|cars?|autos?|vehicles?|equipment|machinery|personal property|business valuation|insurance|course|training)\b|珠宝|古董/i,
    licence: ["real estate appraiser license", "房地产估价师执照"],
    us: ["the {st} board that licenses real estate appraisers", "{st}房地产估价师发证委员会"], every: true,
    plain: ["Every state licenses or certifies real estate appraisers, and an appraisal for most mortgages must come from one; many states also register appraisal management companies. Odelia confirms which licence your work needs at your address.",
      "每个州都为房地产估价师发证或认证，多数房贷所需的估价必须由持证估价师出具；许多州还要求估价管理公司登记。Odelia 会核实您的业务在当地需要哪种执照。"] }),
  T("surveyor", /\bland survey\w*|\b(?:boundary|property|topographic(?:al)?|cadastral|construction|alta|mortgage) surveys?\b|\bsurveying\b|\bsurveyors?\b|土地测量|测绘(?:公司|服务)?/i, {
    not: /\b(?:market|customer|online|opinion|satisfaction|marine|insurance|quantity|software|apps?|equipment|course|training)\b|市场调查/i,
    licence: ["land surveyor license", "土地测量师执照"],
    us: ["the {st} board that licenses land surveyors", "{st}土地测量师发证委员会"], every: true,
    plain: ["Every state licenses professional land surveyors, and many also register a firm that offers surveying, which must have a licensed surveyor in charge. Odelia confirms what the board asks for at your address.",
      "每个州都为专业土地测量师发证，许多州还要求提供测量服务的公司登记，并须由持证测量师负责。Odelia 会核实当地委员会的具体要求。"] }),
  T("optician", /\bopticians?\b|\boptical (?:shops?|stores?|boutiques?|centers?|centres?|services?)\b|\beye ?glass(?:es)? (?:shops?|stores?|boutiques?)\b|\bopticals?\b|眼镜店|配镜/i, {
    not: /\b(?:labs?|laborator(?:y|ies)|fiber|fibre|networks?|illusions?|drives?|mouse|instruments?)\b/i,
    licence: ["optician license, if one is required", "配镜师执照（如需）"],
    us: ["the {st} board that licenses opticians, where the state does", "{st}配镜师发证委员会（如该州要求）"],
    plain: ["Some states license opticians who fit and dispense eyeglasses and contact lenses, and some register the shop; a prescription is filled only from an optometrist or an ophthalmologist. Odelia confirms what applies at your address.",
      "部分州要求验配眼镜和隐形眼镜的配镜师持证，部分州还要求店铺登记；配镜只能依据验光师或眼科医生开具的处方。Odelia 会核实当地的要求。"] }),
  T("hearingAid", /\bhearing aids?(?: (?:stores?|shops?|centers?|centres?|clinics?|dispens\w*|practices?|offices?|services?))?\b|\bhearing (?:centers?|centres?|clinics?)\b|助听器/i, {
    not: /\b(?:batter(?:y|ies)|accessor(?:y|ies)|repair parts|wholesale|manufactur\w*)\b|电池|配件/i,
    licence: ["hearing aid dispenser license, if one is required", "助听器验配师执照（如需）"],
    us: ["the {st} board that licenses hearing aid dispensers (often in the health department)", "{st}助听器验配师发证委员会（通常隶属卫生部门）"],
    plain: ["States license the people who test hearing and fit and sell hearing aids, unless they are licensed audiologists; over-the-counter hearing aids, sold without a fitting, need no dispenser. Odelia confirms what applies at your address.",
      "各州要求为顾客测听、验配及销售助听器的人员持证（持证听力师除外）；无须验配的非处方助听器则不需要验配师。Odelia 会核实当地的要求。"] }),
  T("notary", /\bnotar(?:y|ies)(?: publics?| services?| signing agents?| offices?)?\b|\b(?:mobile|traveling|travelling) notar(?:y|ies)\b|\bloan signing agents?\b|公证(?:服务|员)?/i, {
    not: /\b(?:stamps?|seals?|supplies|journals?|course|classes|training|software|apps?)\b|用品/i,
    licence: ["notary public commission", "公证员委任"],
    us: ["the {st} office that commissions notaries (most often the secretary of state)", "{st}公证员委任机构（多为州务卿办公室）"], every: true,
    plain: ["Every notary needs the state's commission, often with an application, a bond and a course or an exam, and most states set the most a notary may charge for each act. Odelia confirms what applies at your address.",
      "每名公证员都须取得州政府的委任，通常须提交申请、缴纳保证金并完成课程或考试；多数州还规定了每项公证的收费上限。Odelia 会核实当地的要求。"] }),
  T("wellDriller", /\b(?:water )?well drill(?:ing|ers?)\b|\bwater wells?\b|\bwell (?:pump|digging|services?) (?:compan(?:y|ies)|contractors?|services?)\b|打井|钻井/i, {
    not: /\b(?:oil|gas|oilfield|petroleum|equipment|rigs?)\b|石油|油井|天然气/i,
    licence: ["water well driller license, if one is required", "水井钻探执照（如需）"],
    us: ["the {st} agency that licenses water well drillers (often the environment or water resources department)", "{st}水井钻探发证机构（通常为环境或水资源部门）"],
    plain: ["Most states license water well drillers and pump installers, and many ask for a permit or a log for each well. Odelia confirms what applies at your address.",
      "多数州要求水井钻探及水泵安装人员持证，许多州还要求每口井申请许可或提交钻井记录。Odelia 会核实当地的要求。"] }),
  T("septic", /\bseptic (?:services?|tanks?|systems?|pumping|pumpers?|install\w*|contractors?|compan(?:y|ies)|cleaning|inspect\w*|design\w*|repair)\b|化粪池/i, {
    named: firmRe(String.raw`septic(?: (?:&|and) (?:drain|sewer|plumbing|excavating|excavation))?`),
    not: /\b(?:products?|additives?|bacteria|treatments?)\b/i,
    licence: ["septic system license, if one is required", "化粪池系统执照（如需）"],
    us: ["the {st} agency that licenses septic installers and pumpers, where the state does (often the health or environment department), or your county", "{st}化粪池安装及清抽发证机构（如该州要求，通常为卫生或环境部门），或所在县"],
    plain: ["Many states or counties license septic system installers, pumpers and inspectors, and a new or repaired system needs a permit before the work. Odelia confirms what applies at your address.",
      "许多州或县要求化粪池系统的安装、清抽及检查人员持证，新建或维修系统须在施工前申请许可。Odelia 会核实当地的要求。"] }),
  T("elevator", /\b(?:elevator|escalator)s? (?:repair|install\w*|maintenance|modernization|compan(?:y|ies)|contractors?|services?|mechanics?|inspect\w*)\b|电梯(?:维修|安装|公司|保养|工程)/i, {
    not: /\bpitch\b|\bmusic\b|\b(?:software|apps?|course|training)\b/i,
    licence: ["elevator contractor license, if one is required", "电梯承包商执照（如需）"],
    us: ["the {st} agency that licenses elevator contractors and mechanics, where the state does (often the labor department)", "{st}电梯承包商及技工发证机构（如该州要求，通常为劳工部门）"],
    plain: ["Many states license elevator contractors and the mechanics who install and repair elevators, and inspect each elevator before it runs and then on a schedule. Odelia confirms what applies at your address.",
      "许多州要求电梯承包商及安装、维修电梯的技工持证，并在电梯投入使用前及之后定期检验。Odelia 会核实当地的要求。"] }),
  T("fireProtection", /\bfire (?:sprinklers?|suppression|protection|extinguishers?)(?: (?:install\w*|compan(?:y|ies)|contractors?|services?|systems?|inspect\w*|business|repair|maintenance))?\b|\bsprinkler fitters?\b|消防(?:工程|设备|公司|检测)/i, {
    not: /\b(?:stores?|shops?|supply|supplies|wholesale|training|course|classes|software|apps?|district|department)\b|商店/i,
    licence: ["fire protection contractor license, if one is required", "消防工程承包商执照（如需）"],
    us: ["the {st} agency that licenses fire sprinkler and extinguisher contractors, where the state does (often the fire marshal)", "{st}消防喷淋及灭火器承包商发证机构（如该州要求，通常为消防局）"],
    plain: ["Many states license fire sprinkler and fire extinguisher contractors through the fire marshal, and the local fire department permits and inspects each system. Odelia confirms what applies at your address.",
      "许多州通过消防局为消防喷淋及灭火器承包商发证，当地消防部门还会审批并检查每套系统。Odelia 会核实当地的要求。"] }),
  // (2026-12-11) a trucking firm or freight broker, and a taxi, limousine, shuttle or charter bus service: until then
  // each was planned as a shop with no step for the carrier's registration or the vehicle-for-hire licence. FMCSA, "Do
  // I Need a USDOT Number?" and "Get Operating Authority" (read 2026-12-11): a USDOT number for a vehicle of 10,001
  // pounds or more that hauls cargo, or one that carries more than 8 passengers for pay, in interstate commerce, and
  // authority too to carry goods owned by others or arrange their transport, or passengers for a fee. A truck stop, a
  // truck wash, a food truck, a tow truck, a water taxi or a taxi app is none (each trade's not, and NOT_TRADE in
  // trades.ts).
  T("motorCarrier", /\btrucking(?: (?:compan(?:y|ies)|business(?:es)?|services?|firms?|operations?|outfits?))?\b|\b(?:dump|box|semi|freight|cargo|tractor[- ]trailer|18[- ]wheeler) trucks? (?:business|compan(?:y|ies)|services?|operators?)\b|\bfreight (?:carriers?|hauling|haulers?|brokers?|brokerages?|lines|trucking|transport(?:ation)? (?:compan(?:y|ies)|services?))\b|\bmotor (?:freight )?carriers?\b|\btruck(?:ing)? brokers?\b|\bcargo (?:hauling|haulers?)\b|货运(?:公司|服务|车队)|(?:卡车|货车|货物)运输|运输车队/i, {
    named: firmRe(String.raw`trucking|freight(?: lines?)?`),
    not: /\b(?:insurance|parts|repairs?|wash(?:es)?|stops?|rentals?|dealers?|dealerships?|sales|museums?|toys?|games?|consult\w*|accounting|bookkeeping|dispatch\w*|permits? services?|compliance|factoring|load ?boards?|training|courses?|classes|coaching|mentor\w*)\b|保险|软件|驾校|培训/i,
    licence: ["motor carrier or freight broker registration, if one is required", "汽车运输或货运经纪登记（如需）"],
    us: ["the {st} agency that registers motor carriers, where the state does, and FMCSA",
      "{st}负责汽车运输登记的机构（如该州要求），以及联邦汽车运输安全管理局（FMCSA）"],
    abroad: ["{c}'s road transport authority", "{c}的道路运输主管机构"],
    plain: ["A truck of 10,001 pounds or more that hauls cargo across state lines needs a USDOT number from FMCSA, and a carrier that hauls goods it doesn't own across state lines, or a broker that arranges such loads, also needs FMCSA's operating authority; some states require a USDOT number for trucks that stay in the state too. Odelia confirms which apply to your trucks and loads.",
      "车辆总重 10,001 磅及以上、跨州运货的卡车，须向联邦汽车运输安全管理局（FMCSA）取得 USDOT 编号；跨州运输他人货物的承运商，或为此类货物安排运输的经纪商，还须取得 FMCSA 的经营许可；部分州对只在州内行驶的卡车也要求 USDOT 编号。Odelia 会核实您的车辆和货物适用哪些要求。"] }),
  T("forHire", /\b(?:taxi(?:cab)?s?|cabs?) (?:compan(?:y|ies)|services?|business(?:es)?|fleets?|operators?|dispatch)\b|\btaxicabs?\b|\blimo(?:usine)?s? (?:compan(?:y|ies)|services?|business(?:es)?|rentals?|fleets?|operators?|hire)\b|\bchauffeur(?:ed)? (?:compan(?:y|ies)|services?|business)\b|\bblack car (?:services?|compan(?:y|ies))\b|\bparty bus(?:es)? (?:compan(?:y|ies)|services?|rentals?|business)\b|\b(?:airport )?shuttle (?:compan(?:y|ies)|services?|business)\b|\bcharter bus(?:es)? (?:compan(?:y|ies)|services?|business|rentals?)\b|\b(?:motor ?coach|bus) charter (?:compan(?:y|ies)|services?)\b|\bfor[- ]hire vehicles?\b|出租车(?:公司|服务)|的士公司|豪华[轿轎]车(?:服务|公司|租赁)|包车(?:服务|公司)|机场接送(?:服务|公司)/i, {
    named: firmRe(String.raw`taxis?|limos?|limousines?(?: services?)?|black car(?: service)?`),
    not: /\b(?:water|boats?|ferr(?:y|ies)|air|space|helicopters?|seaplanes?|insurance|software|apps?|dealers?|dealerships?|sales|museums?|tint\w*|repairs?|parts|detailing|wash(?:es)?|toys?|models?|builders?|conversions?|delivery|food|couriers?|meals?)\b|保险|软件|经销/i,
    licence: ["vehicle-for-hire license, if one is required", "营运车辆许可（如需）"],
    us: ["the {st} agency that licenses vehicles for hire, where the state does, or your city", "{st}营运车辆发证机构（如该州要求），或所在城市"],
    abroad: ["{c}'s authority for taxis and vehicles for hire, or your city's", "{c}或所在城市的出租车及营运车辆主管机构"],
    plain: ["Many cities license taxis and other vehicles for hire, often with each driver and car (New York City's TLC licenses each base, driver and vehicle), and some states do instead (California's Public Utilities Commission permits charter carriers, a limousine among them); a vehicle that carries more than 8 passengers, driver included, across state lines for pay also needs a USDOT number and operating authority from FMCSA. Odelia confirms which apply at your address.",
      "许多城市要求出租车及其他营运车辆持证，往往每名司机和每辆车也须持证（纽约市出租车及豪华轿车委员会 TLC 为每个车行基地、司机和车辆发证），也有州由州政府发证（加州公用事业委员会为包车承运商发证，豪华轿车即在其列）；跨州有偿载客、核载超过 8 人（含司机）的车辆还须向 FMCSA 取得 USDOT 编号和经营许可。Odelia 会核实当地的要求。"] }),
  // (2026-12-11) a business that buys used goods, gold or jewelry from the public to resell, and one that buys scrap
  // metal or wrecked vehicles: until then "Gold buyer", "Scrap yard" and "Junkyard" started no account, and "Secondhand
  // store", "Antique store" and "Metal recycling company" were planned as plain shops, with no step for the licence or
  // registration. Read 2026-12-11: California's secondhand dealer licence comes from the local police or sheriff after
  // a DOJ check (oag.ca.gov/secondhand), and a coin dealer isn't one (B&P 21626); Florida's Department of Revenue
  // registers secondhand dealers and secondary metals recyclers (Fla. Stat. 538.09, 538.25); New York City licenses a
  // Secondhand Dealer General, though not for clothing or books (nyc.gov DCWP); Texas registers crafted precious metal
  // dealers with the OCCC (coins and bars excepted) and metal recycling entities with DPS; TxDMV licenses a salvage
  // dealer past five salvage vehicles a year, and California's DMV a dismantler. A coin, bullion or thrift store, used
  // clothing or books, and a pawnshop (its own trade) aren't read as either.
  T("secondhand", /\bsecond[- ]?hand (?:dealers?|goods(?: (?:dealers?|stores?|shops?|business(?:es)?))?|stores?|shops?|business(?:es)?)\b|\bused (?:goods|merchandise) (?:dealers?|stores?|shops?|business(?:es)?)\b|\bused (?:electronics|(?:cell ?)?phones?|smart ?phones?|iphones?|laptops?|computers?|tablets?) (?:stores?|shops?|dealers?|buyers?|business(?:es)?|resellers?)\b|\b(?:phone|cell ?phone|electronics|device) buy ?backs?(?: (?:stores?|shops?|business(?:es)?|kiosks?|services?))?\b|\bconsignment (?:shops?|stores?|boutiques?|business(?:es)?|galler(?:y|ies))\b|\bresale (?:shops?|stores?|boutiques?)\b|\bantiques? (?:stores?|shops?|dealers?|malls?|business(?:es)?|galler(?:y|ies)|emporiums?)\b|\bantiques? (?:&|and) collectibles\b|\b(?:gold|silver|jewel(?:le)?ry|diamonds?|scrap gold|precious metals?)(?: (?:&|and) (?:gold|silver|jewel(?:le)?ry|diamonds?))? buy(?:ers?|ing)(?: (?:business(?:es)?|stores?|shops?|services?|compan(?:y|ies)))?\b|\bwe buy (?:gold|silver|jewel(?:le)?ry|diamonds?|(?:cell ?)?phones?|electronics|used goods)\b|\bcash (?:for|4) (?:gold|silver|jewel(?:le)?ry|diamonds?|(?:cell ?)?phones?|electronics)\b|二手(?:店|商店|货店|物品店|奢侈品店|手机店|电子产品店|商品店)|旧货(?:店|商店|市场|行|商)|(?:[黄黃]金|金[银銀]|首饰|奢侈品)回收|回收(?:[黄黃]金|金[银銀]|首饰)|古董店|古玩店|寄卖(?:店|行)|寄售店/i, {
    named: firmRe(String.raw`antiques|consignments?|resale|gold buyers?`),
    not: /\bpawn|\b(?:software|apps?|platforms?|marketplaces?|websites?|online|e-?commerce|insurance|consult\w*|guides?|shows?|fairs?|clothing|apparel|fashion|kids'?|children'?s|baby|books?|bookstores?|coins?|bullion|cars?|autos?|vehicles?|motorcycles?|boats?|appraisals?|appraisers?)\b|当铺|典当|软件|服装|童装|书店|汽车/i,
    licence: ["secondhand dealer license or registration, if one is required", "二手商品经营执照或登记（如需）"],
    us: ["the {st} agency that licenses or registers secondhand dealers, where the state does, or your city or county police", "{st}负责二手商品经营执照或登记的机构（如该州要求），或所在市县的警察部门"],
    abroad: ["{c}'s licensing authority for secondhand dealers (often the police or the city)", "{c}的二手商品经营发证机关（通常为警察部门或市政府）"],
    plain: ["Many states, or their cities and counties, license or register a business that buys or takes in used goods to resell, and many have it record what it buys for the police: California's secondhand dealer license comes from the local police or sheriff after a Department of Justice check, Florida registers secondhand dealers with its Department of Revenue, New York City licenses them, and Texas registers dealers who buy gold or silver jewelry with its Office of Consumer Credit Commissioner. Charities, and in some places stores that sell only used clothing or books, are exempt. Odelia confirms which apply at your address.",
      "许多州或其市县要求收购或寄售二手物品再出售的商家取得执照或办理登记，并常要求其为警方记录每笔收购：加州的二手商品经营执照由当地警察局或县警长在司法部背景审查后签发，佛罗里达州由税务局为二手商品经营者登记，纽约市为其发证，得克萨斯州由消费信贷专员办公室（OCCC）为收购金银首饰的商家登记。慈善机构，以及部分地区只卖二手服装或书籍的商店，可获豁免。Odelia 会核实您地址适用的要求。"] }),
  T("scrapMetal", /\bscrap(?: metals?| iron| copper| steel)? (?:yards?|dealers?|buyers?|recycl\w*|processors?|business(?:es)?|compan(?:y|ies)|collectors?|merchants?|traders?)\b|\bscrap ?yards?\b|\bjunk ?yards?\b|\bjunk (?:dealers?|car buyers?|cars? (?:buyers?|removal)|vehicle buyers?)\b|\b(?:auto(?:mobile)?|car|vehicle|truck) salvage(?: (?:yards?|lots?|dealers?|business(?:es)?|compan(?:y|ies)))?\b|\bsalvage (?:yards?|lots?|dealers?)\b|\bauto(?:mobile|motive)? (?:wreckers|wrecking(?: yards?)?|dismantl\w*|recycl(?:ers?|ing))\b|\b(?:car|vehicle) (?:dismantl\w*|wreckers|wrecking yards?|recyclers?)\b|\bmetals? recycl(?:ers?|ing(?: (?:compan(?:y|ies)|business(?:es)?|centers?|centres?|facilit(?:y|ies)|yards?|plants?|services?))?)\b|\b(?:copper|aluminum|aluminium|brass|catalytic converters?) (?:buyers?|buying|recycl\w*)\b|\bwe buy (?:junk|scrap)(?: cars?| metal)?\b|\bcash (?:for|4) junk cars\b|[废廢]品(?:回收|收购)(?:站|公司|店)?|[废廢]旧(?:金[属屬]|物[资資])(?:回收)?|[废廢][铁鐵]回收|[废廢][钢鋼]回收|拆车(?:厂|场)|报[废廢](?:车|汽车)回收/i, {
    named: firmRe(String.raw`scrap(?: metals?| iron)?|iron (?:&|and) metals?|metals? recycling|recycling (?:&|and) salvage|salvage|junk cars|junk (?:&|and) salvage|auto (?:salvage|wreckers|wrecking|dismantlers?)`),
    not: /\b(?:dogs?|bbq|grill|bar|burgers?|cafes?|pizza|band|brewing|brewery|gym|fitness|golf|derby|games?|toys?|art|artists?|sculptures?|jewel(?:le)?ry|crafts?|insurance|software|apps?|consult\w*|marine|ship|maritime|diving|divers?)\b|保险|软件/i,
    licence: ["scrap metal dealer license or registration, if one is required", "废旧金属回收执照或登记（如需）"],
    us: ["the {st} agency that registers metal recyclers, where the state does, or your city or county", "{st}负责金属回收登记的机构（如该州要求），或所在市县"],
    abroad: ["{c}'s licensing authority for scrap metal dealers (often the city or the police)", "{c}的废旧金属回收发证机关（通常为市政府或警察部门）"],
    plain: ["Many states register a business that buys scrap metal, and have it record each seller and what it bought: Texas registers metal recycling entities with its Department of Public Safety, and Florida registers secondary metals recyclers with its Department of Revenue; some cities and counties license junk dealers too. A yard that buys or takes apart wrecked vehicles also needs the state's salvage dealer or dismantler license (Texas's from TxDMV past five salvage vehicles a year, California's from the DMV). Odelia confirms which apply at your address.",
      "许多州要求收购废旧金属的商家办理登记，并记录每位卖家及所购物品：得克萨斯州由公共安全部（DPS）为金属回收商登记，佛罗里达州由税务局为二级金属回收商登记；部分市县还要求废品收购商持证。收购或拆解事故车辆的场站还须取得州政府的报废车辆经销商或拆解商执照（得克萨斯州每年超过五辆报废车辆须向 TxDMV 申领，加州向车管局 DMV 申领）。Odelia 会核实您地址适用的要求。"] }),
];

/* ------------------------------------------------ the federal licences, quoted from the agency's own page ------------------------------------------------ */

const TRADES_READ = "2026-12-09";
const ATF_FFL = "https://www.atf.gov/firearms/federal-firearms-licenses";
const ATF_APPLY = "https://www.atf.gov/firearms/tools-and-services-firearms-industry/apply-for-a-license";
const DEA_REG = "https://www.deadiversion.usdoj.gov/drugreg/registration.html";
const DEA_MANUAL = "https://www.deadiversion.usdoj.gov/GDP/(DEA-DC-046R1)(EO-DEA154R1)_Pharmacist's_Manual_DEA.pdf";
const SHOPS: Segment[] = ["retail", "seller"];
const federal = (o: { id: string; form: string; title: [string, string]; agency: [string, string]; needs: Needs; segments?: Segment[]; method: OfficialForm["method"]; order: number;
  how: [string, string]; plain: [string, string]; url: string; info: string; fee: number | null; feeNote?: [string, string]; renews?: [string, string]; takes?: [string, string]; quote: string }): OfficialForm => ({
  id: o.id, form: o.form, title: B(...o.title), agency: B(...o.agency), level: "federal", where: "US", segments: o.segments ?? SHOPS, needs: o.needs, method: o.method, order: o.order,
  how: B(...o.how), plain: B(...o.plain), url: o.url, info: o.info, fee: o.fee, ...(o.feeNote ? { feeNote: B(...o.feeNote) } : {}), ...(o.renews ? { renews: B(...o.renews) } : {}),
  ...(o.takes ? { takes: B(...o.takes) } : {}), checked: "page", fields: [], proof: { read: o.info, quote: o.quote, checked: TRADES_READ },
});

export const TRADE_FORMS: OfficialForm[] = [
  federal({ id: "atf-ffl", form: "ATF Form 5310.12, Application for Federal Firearms License", title: ["Federal firearms license (FFL)", "联邦枪支执照（FFL）"],
    agency: ["Bureau of Alcohol, Tobacco, Firearms and Explosives (ATF)", "美国烟酒枪炮及爆炸物管理局（ATF）"], needs: { firearms: true }, method: "pdf_mail", order: 72,
    how: ["Apply on ATF Form 5310.12 with the fee, fingerprints and photos of each responsible person, before the first sale; ATF interviews the applicant and inspects the premises, and the business must also meet the state's and city's laws there. A dealer or gunsmith is Type 01.",
      "在首次销售前填写 ATF 5310.12 表，连同费用及每位负责人的指纹和照片一并提交；ATF 会面谈申请人并检查场所，企业还须符合当地州和市的法律。经销商或枪械师为 01 类。"],
    plain: ["The federal licence every business that deals in firearms holds, from ATF; it is renewed every three years.", "所有经营枪支的企业都须持有的 ATF 联邦执照，每三年续期一次。"],
    url: ATF_APPLY, info: ATF_FFL, fee: 200, feeNote: ["$200 to apply for a Type 01 dealer licence, then $90 to renew every three years (ATF's page).", "申请 01 类经销商执照 200 美元，其后每三年续期 90 美元（ATF 页面）。"],
    renews: ["Every three years", "每三年一次"], takes: ["About 60 days from a complete application, ATF says.", "ATF 称自收到完整申请起约 60 天。"],
    quote: "you must apply for a federal firearms license (FFL) from ATF." }),
  federal({ id: "dea-224", form: "DEA Form 224, Application for Registration (Retail Pharmacy)", title: ["DEA registration for the pharmacy", "药房的 DEA 登记"],
    agency: ["Drug Enforcement Administration (DEA), Diversion Control Division", "美国缉毒局（DEA）药物管控处"], needs: { pharmacy: true }, segments: ["retail"], method: "online", order: 74,
    how: ["Applied for online on DEA Form 224 once the state has licensed the pharmacy, before it dispenses a controlled substance; renewed every three years on Form 224a.",
      "在州政府核发药房执照后、配发受管制药物前，在线填写 DEA 224 表申请；每三年以 224a 表续期。"],
    plain: ["The federal registration a pharmacy needs to dispense controlled substances, on top of the state's pharmacy licence.", "药房配发受管制药物所需的联邦登记，须在州药房执照之外另行办理。"],
    url: DEA_REG, info: DEA_MANUAL, fee: null, feeNote: ["Shown on the application form, DEA says; it is not refunded.", "DEA 称金额列于申请表上，不予退还。"],
    renews: ["Every three years, on Form 224a", "每三年一次，使用 224a 表"],
    quote: "Every pharmacy that dispenses a controlled substance must be registered with DEA." }),
];
