/* npm run test:ask: any line, for a company or for the person typing it (src/ask). Every line here was typed, or is one a partner, a
   founder or somebody at home would type about themselves; the answer beside it was written down from the agencies' own pages and
   the library, then the engine was made to give it.

   [line, act, must, never]: must and never are words looked for in the rows ("●" a row an official page says, "○" one that only
   names who decides), in "no", "free" and "needs". What this holds above all: never a confident wrong answer (nobody who gets
   married is told to form an LLC, a company that exists isn't told to form again), and never a fact without its page. */
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { load, read } from "../src/site/where";
import { ask, type Asked, type Read } from "../src/ask";
import { HELD } from "../src/ask/held";
import { spotOf, start } from "../src/site/ask-engine";
import AT from "../src/ask/at.json";
import { ASK_WORDS } from "./seo/ask-page.mjs";
import type { PageShard } from "../src/licenses/pages";

const ROOT = process.cwd(), TODAY = "2026-12-30", text = (p: string) => readFileSync(`${ROOT}/${p}`, "utf8");
load(text("site/where.txt"), JSON.parse(text("site/guides/plan/index.json")));
const kept = new Map<string, PageShard>(), file = (f: string) => { if (!kept.has(f)) kept.set(f, JSON.parse(text(`site/data/licenses/${f}.json`))); return kept.get(f)!; };
const answer = (l: string, o: { today?: string; passport?: string } = {}): Asked => { const r = read(l) as unknown as Read, a = ask(l, r, { today: TODAY, ...o }); return a.files.length ? ask(l, r, { today: TODAY, ...o, shards: a.files.map(file) }) : a; };
const shown = (a: Asked) => [...a.rows.map(x => `${x.sure ? "●" : "○"} ${x.name.en} | ${x.by.en} | ${x.fee?.en ?? ""}`), a.no ? `NO ${a.no.en}` : "", a.free ? `FREE ${a.free.en}` : "", a.needs ? `NEEDS ${a.needs}` : ""].filter(Boolean);

type Line = [line: string, act: string, must?: string[], never?: string[]];
const FORMS_IT = ["Articles of Organization", "LLC formation", "Certificate of Formation (Texas LLC)"];
/** Lines the engine had never seen when they were first put to it (six sets, 439 in all, 2026-12-30), kept where it was wrong, thin or silent.
 *  The last three sets are the honest score of the day, as they stood before anything was fixed for them: 45 of 65 right, 8 handed to a
 *  person, 12 thin or wrong; then 45 of 62, 4 and 13; then, of 60 meant to be odd, 30, 11 and 19. The next set to write is one nobody here has read. */
const HELD_OUT: Line[] = [
  // wrong with a straight face
  ["visit North Korea", "embargo", ["○ Special validation of a U.S. passport"], ["South Korea"]], ["build a house in Aspen", "house", ["○ Building permit for a house | City of Aspen"], ["Branch House", "Wholesale"]], ["mine bitcoin in Texas", "datacenter", ["○ Agreement to connect to the grid"], ["money transmitter"]],
  ["operate a satellite ground station in Alaska", "ground", ["○ Earth station license | Federal Communications Commission"], ["Launch and reentry"]], ["build a factory in Mexico", "business", ["○ Air permit | Mexico"], ["8700-12", "Environmental Protection Agency"]], ["store customer data in Europe", "none", [], ["●", "○"]],
  ["become a therapist in California", "become", ["● Marriage and Family Therapist license"], ["Physical Therapist"]], ["open carry in Texas", "carry", ["○ License to carry a handgun"], ["LLC", "Sales"]], ["sell our software to hospitals", "business", [], ["Health facility", "Medicare"]], ["take my dog to France", "pet", ["○ Health certificate for the trip"], ["Dog license"]],
  ["film a commercial in Times Square", "film", ["○ Film permit"], ["Cellulose", "Certificate of Fitness"]], ["sidewalk dining in New York", "sidewalk", ["○ Sidewalk or outdoor dining permit"], ["Heaters"]], ["sell hot sauce at the farmers market in Oakland", "product", ["● Food Facility Registration", "● Seller's permit"], ["Special event permit"]],
  ["start a church in Tennessee", "nonprofit", ["● Nonprofit corporation formation in Tennessee"], ["LLC", "83(b)", "Charity registration"]], ["hire a nanny in California", "nanny", ["○ Household employer registration | California"], ["Commercial Employers"]], ["get a work permit for my teenager", "minorwork", ["○ Work permit for a minor"]], ["给父母申请来美国旅游的签证", "family", ["○ Visitor visa (B-2)"], ["FREE"]],
  ["get a disabled parking permit in Oregon", "placard", ["○ Disabled parking placard | Oregon"]], ["apply for a green card for my wife", "family", ["○ Petition for a relative (Form I-130)"], ["B-2"]], ["register a company in Estonia", "incorporate", ["○ Company registration"]], ["visit Russia", "trip", ["○ Visitor visa | The government of Russia"], ["NEEDS"]], ["open an office in Moscow", "sanctions", ["○ A license, or a check that none is needed"], ["●"]], ["retire in Portugal", "trip", ["pension or savings"], ["Blue Card"]],
  ["launch a supersonic jet over the US", "aircraft", ["○ Type certificate"], ["Employer Identification"]], ["申请美国签证", "trip", ["○ Visitor visa", "● H-1B"]],
  // a trade without its own license
  ["sell insurance in Florida", "insure", ["○ Insurance producer license"]], ["sell insurance in New York", "insure", ["● Property & Casualty Insurance Agent license"]], ["open a law firm in Chicago", "lawfirm", ["○ Each lawyer's license"]], ["sell CBD gummies in Texas", "business", ["○ Hemp license or registration"]], ["run a pharmacy in Brooklyn", "business", ["○ New York pharmacy license"]], ["open a daycare at home in San Jose", "homecare", ["● Family child care home license"], ["tenant improvement", "Child care center"]],
  ["start a moving company in New Jersey", "business", ["○ Mover's license", "● USDOT number"]], ["start a home care agency in Pennsylvania", "business", ["○ Home care agency license"]], ["open a barbershop in Detroit", "business", ["○ Shop license for a salon or barbershop"]], ["open a dog grooming salon in Salt Lake City", "business", ["○ Kennel or pet business permit"], ["cosmetology"]], ["open a gas station in Memphis", "business", ["○ Registration of the underground fuel tanks"]],
  ["open a slaughterhouse in Iowa", "business", ["○ Grant of federal meat inspection"]], ["open a clinic in Bangkok", "business", ["○ Each clinician's own license | Thailand"]], ["launch a hard seltzer brand", "product", ["● Brewer's Notice", "● Certificate of Label Approval"]], ["import cheese from France", "importer", ["● Food Facility Registration"]], ["open a fund in the Cayman Islands", "fund", ["○ Registration or license for the fund"]],
  // silent
  ["ship a wearable with a heart rate monitor", "wearable", ["● Equipment authorization", "○ Clearance as a medical device"]], ["put up a billboard in Los Angeles", "sign", ["○ Sign permit | City of Los Angeles", "○ Outdoor advertising permit"]], ["autonomous boats in Seattle", "vessel", ["United States Coast Guard"]], ["launch a credit card", "card", ["○ A bank that issues the card"]], ["train a frontier model", "model", ["● Frontier AI framework", "● Notice of a model with systemic risk"]],
  ["work remotely from Bali", "trip", ["○ Residence visa for people who work for somebody abroad", "The government of Indonesia"]], ["bring my parents from China to the US", "family", ["○ Visitor visa (B-2)", "○ Petition for a relative"]], ["sell lemonade on my street", "event", ["NEEDS place"]], ["park an RV on my street in Palo Alto", "parking", ["○ Parking permit for the street | City of Palo Alto"]], ["own a tiger", "animal", ["○ Permit to keep a wild animal"]], ["change my baby's name", "name", ["○ Court order"]], ["get a gun in Texas", "gun", ["○ Background check at the dealer"]],
  ["scatter ashes at sea", "ashes", ["○ Burial at sea"]], ["burn leaves in my yard", "burn", ["NEEDS place"]], ["surf in Malibu", "free", ["FREE"]], ["propose on the Golden Gate Bridge", "free", ["FREE"]], ["climb Mount Rainier", "camp", ["○ Climbing or wilderness permit | National Park Service, Mount Rainier"]], ["climb Mount Everest", "camp", ["○ Climbing permit | The government of Nepal"]], ["vote in Georgia", "vote", ["○ Voter registration | Georgia"]], ["drive for Uber", "ride", ["○ Rideshare driver permit"]],
  ["sell my house without an agent", "sellhome", ["○ The deed"]], ["open a bank account for my startup", "bankaccount", ["Employer Identification"]], ["get a duplicate car title", "title", ["○ Duplicate title"]], ["get a motorcycle license in Ohio", "drive", ["○ Motorcycle license"]], ["play music in Washington Square Park", "event", ["○ Street performance permit"]], ["fly a hot air balloon", "pilot", ["○ Pilot certificate"]], ["file for bankruptcy", "court", ["○ Bankruptcy petition"]], ["get divorced in Nevada", "court", ["○ Petition for divorce"]],
  ["get a restraining order", "court", ["○ Petition for a protective order"]], ["把狗带到中国", "pet", ["○ Health certificate for the trip"]], ["在旧金山养鸡", "animal", ["○ Permit to keep chickens"]],
  // the fourth set
  ["register my kid for school in Palo Alto", "enroll", ["○ School enrollment"], ["LLC", "Seller's permit"]], ["become a citizen of Canada", "citizen", ["○ Citizenship application | The government of Canada"], ["work permit"]], ["drive a golf cart on the street", "golfcart", ["○ Golf cart or low-speed vehicle"], ["Employer Identification"]], ["sell stock options to employees", "equity", ["○ Equity plan"], ["Form D"]],
  ["给公司注册商标", "trademark", ["● US trademark application"], ["Corporation formation"]], ["在纽约做美甲师", "become", ["nail technician"], ["LLC"]], ["从日本进口威士忌", "importer", ["● Federal basic importer's permit", "● Certificate of Label Approval"]], ["在德州开养老院", "business", ["○ Health facility license"]], ["open a branch of our bank in New York", "bankbranch", ["○ Approval of the new branch"]], ["build an EV charging station in Oregon", "business", ["○ Agreement to connect to the grid"]],
  ["get married in Hawaii", "marry", ["Hawaii State Department of Health"]], ["study abroad in Spain for a semester", "trip", ["○ Student visa"]], ["buy land in Montana", "buyhome", ["○ The deed"]], ["sell art on the street in New Orleans", "vendor", ["○ Street vendor or artist permit"]], ["renew my nursing license in Texas", "renewlic", ["○ Renewal of the license"]], ["bring medication into Japan", "meds", ["The health authority of Japan"]],
  // the fifth set
  ["Open a pet hotel in Seattle", "petbiz", ["○ Kennel or pet business permit", "● Seattle business license"], ["Dog license", "Lodging"]], ["Open a credit union", "bank", ["National Credit Union Administration"], ["Employer Identification"]], ["Rent my apartment to tourists in Barcelona", "rental", ["○ Short-term rental permit | Barcelona"]],
  ["Host a wedding on the beach in Maui", "marry", ["○ Marriage license | Hawaii State Department of Health", "○ Event permit for the beach"], ["NEEDS"]], ["Teach yoga in Bali", "trip", ["○ Work or residence permit | The government of Indonesia"], ["OSS"]], ["Work remotely from Portugal", "trip", ["○ Residence visa for people who work for somebody abroad"], ["Blue Card"]],
  ["Sell perfume on Amazon", "product", ["● Cosmetic product facility registration (MoCRA)", "● Cosmetic product listing (MoCRA)"]], ["Sell baby food in Europe", "product", ["○ Registration as a food business", "NEEDS place"], ["Internal Revenue Service"]], ["Open a cafe in Europe", "business", ["NEEDS place"], ["Internal Revenue Service"]], ["Sell toys in the EU", "product", ["○ A responsible business inside the EU"], ["Children's Product Certificate"]],
  ["Sell medical devices in Germany", "device", ["○ CE marking"], ["Medical device approval"]], ["Adopt a baby from Colombia", "child", ["○ Finding that you may adopt from abroad", "○ The country's own approval"]], ["Open a dental clinic in Austin", "business", ["○ Each dentist's license | Texas' dental board", "○ Registration of the X-ray machine"], ["Each clinician's own"]],
  ["Start a hedge fund in Connecticut", "fund", ["● Investment adviser registration"], ["sales and use tax"]], ["Make an AI doctor app", "business", ["○ Clearance as a medical device"]], ["Do lip filler injections in Miami", "medspa", ["○ License of whoever treats", "● LLC formation"]], ["Take my kid to Mexico without his dad", "kidtrip", ["○ Signed, notarized letter from the other parent"]],
  ["Register a domain name", "free", ["FREE"]], ["Start a crypto exchange", "crypto", ["● Money services business registration", "○ Money transmitter license, state by state", "NEEDS place"]],
  // the sixth, meant to be odd
  ["Sell my startup to Google", "merge", ["○ Premerger notification"], ["Employer Identification"]], ["Take my RV to Baja", "carout", ["○ Temporary import of the vehicle"]], ["Put a hot dog cart in Central Park", "business", ["○ Concession, to sell inside the park", "● Mobile food vending unit permit"]], ["Rent out e-scooters in Miami", "rentout", ["○ Shared vehicle permit"], ["Short-term rental", "Lodging"]],
  ["Open a psychedelic therapy clinic in Oregon", "business", ["Oregon Health Authority"]], ["Start a lab-grown meat company", "cultivated", ["○ Consultation on the cells", "Food Safety and Inspection Service"]], ["Turn my garage into an office in Los Angeles", "home", ["○ Building permit for the conversion | City of Los Angeles"], ["LLC"]], ["Open a fertility clinic in New York", "business", ["○ Registration as a tissue establishment"]],
  ["Sell eggs from my farm in Iowa", "business", ["○ Egg license"]], ["Put an ATM in my store in Chicago", "atm", ["○ Registration of whoever runs the machine"], ["LLC"]], ["Open a surf school in San Diego", "business", ["○ Permit to teach or rent on the beach"], ["education department"]], ["Get a liquor license in Texas", "alcohol", ["○ Liquor license | Texas' alcohol control agency"]],
  ["Convert an office building to apartments in San Francisco", "home", ["○ Planning approval for the new use"], ["LLC", "Statement of Information"]], ["Launch a Kickstarter", "free", ["FREE"]], ["Fly my private jet to Cuba", "cuba", ["Office of Foreign Assets Control", "Bureau of Industry and Security"]], ["Be a DJ in Ibiza", "trip", ["● Residence and employment work visa"]],
  ["Sell tamales from my car in Houston", "fromcar", ["● Certified food manager"]], ["Bring a team of 5 to Tokyo for a month", "trip", ["FREE"]], ["Grow marijuana at home in Michigan", "homegrow", ["○ The limit on plants at home"], ["LLC"]], ["Become an EMT in Colorado", "become", ["○ License to work as an EMT"]], ["Ship wine to customers in other states", "direct", ["○ Direct shipper's license, in each state"]],
  ["Start a podcast studio in Austin", "business", ["● Certificate of Formation (Texas LLC)"], ["no license to ask for"]], ["Run a robot delivery service in Pittsburgh", "business", ["○ Authorization for robots on the sidewalk"]], ["Release genetically modified mosquitoes", "gmo", ["Environmental Protection Agency"]], ["Open a hotel on Mars", "rocket", ["● Launch and reentry vehicle operator license"], ["Employer Identification"]],
  ["Build a tunnel under Las Vegas", "infra", ["○ Right-of-way or franchise agreement"]], ["Sell my art online", "ownwork", ["○ Sales tax account"]], ["在洛杉矶在家卖蛋糕", "homefood", ["● Seller's permit"], ["Building permit"]],
  // somebody's own life, when it isn't understood, goes to a person
  ["watch my neighbor's store", "none", [], ["LLC"]], ["fix my car in the garage", "none", [], ["LLC"]],
];
const LINES: Line[] = [
  ...HELD_OUT,
  // offices of companies that exist: they register in a state, they don't form there, and they sell nothing at the desk
  ["Anthropic office in Tokyo", "office", ["● Company registration at the Legal Affairs Bureau", "● Notification of the company's establishment"]],
  ["Open an OpenAI office in Singapore", "office", ["● Company registration with ACRA"]],
  ["Sequoia office in Menlo Park", "office", ["● Registration of an out-of-state corporation in California", "$100", "City of Menlo Park"], [...FORMS_IT, "Seller's permit", "Employer Identification", "sign permit"]],
  ["a16z office in New York", "office", ["● Registration of an out-of-state corporation in New York", "NYC Department of Buildings"], [...FORMS_IT, "Sales Tax", "Sign permit"]],
  ["YC office in San Francisco", "office", ["● San Francisco Business Registration Certificate"], [...FORMS_IT, "chain store"]],
  ["open a Y Combinator office in London", "office", ["● Company registration with Companies House", "£100"], ["shop sign"]],
  ["Stripe office in Dublin", "office", ["● Company registration with the CRO"], ["Product Safety"]],
  ["our second office in Austin", "office", ["● Registration of an out-of-state corporation in Texas"], FORMS_IT],
  ["open an office in Bangalore", "office", ["○ Company or business registration"], ["●"]],
  // shops of companies that exist
  ["Apple Store in Austin", "business", ["● Registration of an out-of-state corporation in Texas", "● Texas Sales and Use Tax", "● Sign permit"], FORMS_IT],
  ["Starbucks in Seattle", "business", ["● Food service business permit", "out-of-state corporation"], FORMS_IT],
  ["Tesla in Austin", "business", ["● Motor vehicle dealer license"], FORMS_IT],
  // the frontier
  ["OpenAI data center in Abilene, Texas", "datacenter", ["○ Air permit for the backup generators | Texas Commission on Environmental Quality", "● Construction stormwater permit", "out-of-state corporation"], [...FORMS_IT, "TX, TX", "Abilene, TX,"]],
  ["data center in Ashburn", "datacenter", ["Virginia Department of Environmental Quality"]],
  ["Waymo in Miami", "driverless", ["○ Permission to run vehicles with no driver", "out-of-state corporation"], FORMS_IT],
  ["robotaxi service in Phoenix", "driverless", ["● Written statement to operate without a driver", "● Vehicle for hire permit", "$1,000"]],
  ["robotaxi in San Francisco", "driverless", ["● Autonomous vehicle testing permit", "$3,600", "● Permit to deploy autonomous vehicles", "$3,275", "○ Permit to carry passengers"]],
  ["self-driving trucks in Texas", "driverless", ["● Automated vehicle authorization", "● USDOT number"], ["carry passengers"]],
  ["launch a rocket from Cape Canaveral", "rocket", ["● Launch and reentry vehicle operator license (Part 450)", "Space Force"], ["LLC"]],
  ["SpaceX", "rocket", ["● Launch and reentry"]], ["put a satellite in orbit", "rocket", ["○ Radio license for the satellite"]],
  ["drone delivery in Dallas", "dronedelivery", ["● Air carrier certificate (Part 119)", "● Drone registration"]], ["air taxi in Dubai", "airtaxi", ["○ Air operator certificate"], ["Federal Aviation"]],
  ["nuclear reactor in Wyoming", "business", ["○ Construction permit and operating license for the reactor | U.S. Nuclear Regulatory Commission"]], ["semiconductor fab in Phoenix", "business", ["○ Air permit"]],
  ["biotech lab in South San Francisco", "lab", ["● Hazardous waste identification number", "City of South San Francisco"], ["San Francisco Business Registration", "Seller's permit"]],
  ["run a clinical trial", "trial", ["● Investigational new drug application (IND)", "○ Approval of the study's protocol"], ["LLC"]], ["sell a medical device in the US", "device", ["○ Clearance to sell the device", "● Medical device establishment registration"]],
  ["defense startup in Los Angeles", "defense", ["● Defense trade registration (ITAR)", "● SAM.gov"]], ["export GPUs to China", "chips", ["● Export license for advanced computing chips"], ["Company registration"]], ["sell to the government", "govcon", ["● SAM.gov"]],
  // money
  ["crypto exchange in New York", "crypto", ["● BitLicense", "● New York money transmitter license", "● Money services business registration"], ["Sales Tax"]], ["Coinbase in New York", "crypto", ["● BitLicense"], FORMS_IT],
  ["crypto startup in San Francisco", "crypto", ["● Digital financial assets license (DFAL)"], ["BitLicense"]], ["crypto exchange in Singapore", "crypto", ["○ License for a virtual asset", "Monetary Authority of Singapore"], ["FinCEN"]],
  ["payments company in Texas", "payments", ["● Texas money transmitter license", "● Money services business registration"]], ["start a bank", "bank", ["○ National bank charter", "○ Deposit insurance"], ["●"]],
  ["prediction market in New York", "business", ["○ Designation as a contract market"], ["food store", "Sign permit"]], ["lending startup in Utah", "software", ["○ Lending license"]],
  ["raise a seed round", "raise", ["● Form D", "● EDGAR", "○ Notice filing in each state"], ["LLC"]], ["raise $5M", "raise", ["● Form D"]], ["start a venture fund", "fund", ["● Investment adviser registration", "● Form D"]],
  // companies on paper
  ["Delaware C corp", "incorporate", ["● Corporation formation in Delaware", "$109", "● Section 83(b) election"], ["Seller"]], ["LLC in Wyoming", "incorporate", ["● LLC formation in Wyoming", "$100"], ["83(b)"]], ["form an LLC in Texas", "incorporate", ["● Certificate of Formation (Texas LLC)", "$300"]],
  ["incorporate in Singapore", "incorporate", ["● Company registration with ACRA"]], ["start a nonprofit in California", "nonprofit", ["● Nonprofit corporation formation in California", "● Tax-exempt status, 501(c)(3)"]],
  ["trademark Moonleaf", "trademark", ["● US trademark application"]], ["trademark our name in China", "trademark", ["China National Intellectual Property Administration"], ["Patent and Trademark Office"]], ["patent an algorithm", "patent", ["● Provisional application for patent"]],
  ["hire our first employee in Germany", "hire", ["● Employer number for social insurance"], ["GmbH"]], ["hire an engineer in Texas", "hire", ["● Unemployment tax account"], ["Certificate of Formation"]], ["hire in the UK", "hire", ["● Employer registration (PAYE)"]],
  ["H-1B for an engineer", "workvisa", ["● H-1B"], ["O-1"]], ["O-1 visa for our founder", "workvisa", ["● O-1"], ["H-1B"]], ["bring an engineer from India to the US", "bringpeople", ["● H-1B", "● L-1"]],
  // things sold
  ["sell hot sauce online", "product", ["● Food Facility Registration", "NEEDS place"]], ["hot sauce from my kitchen in Oakland", "homefood", ["○ Home food business registration", "Alameda County"]], ["sell cookies from home in Austin", "homefood", ["○ Home food business"], ["Building permit"]],
  ["smart speaker sold in the US", "sold", ["● Equipment authorization for radio-frequency devices"]], ["import wine from Italy", "importer", ["● Federal basic importer's permit", "● Certificate of Label Approval"], ["bonded winery"]], ["do I need a license to sell beer in Austin", "alcohol", ["alcohol license"], ["Brewer's Notice"]],
  // shops, as before
  ["coffee shop in Los Angeles", "business", ["● Public health permit (food facility)", "● Articles of Organization (California LLC)"]], ["food truck in San Francisco", "business", ["Mobile food facility permit"]], ["nail salon in Houston", "business", ["● Cosmetology establishment license"]], ["gym in London", "business", ["Companies House"]],
  ["daycare in Palo Alto", "business", ["● Child care center license | California Department of Social Services"]], ["car dealership in Houston", "business", ["● Motor vehicle dealer license"]], ["real estate brokerage in Miami", "business", ["● Real Estate Broker license"], ["Insurance license"]], ["bar in Austin", "business", ["● Texas alcohol permit"]],
  ["hospital in Boston", "business", ["○ Health facility license"]], ["casino in Las Vegas", "business", ["○ Gaming license", "Nevada Gaming Control Board"]], ["cannabis dispensary in Denver", "business", ["○ Cannabis license"]], ["school in Atherton", "business", ["○ School approval"]], ["trucking company in Atlanta", "trucking", ["● USDOT number", "● Unified Carrier Registration"]],
  ["AI startup in Paris", "software", ["● Company or branch registration"], ["shop sign", "Product Safety", "ERP"]], ["startup in San Francisco", "software", ["● Articles of Organization"], ["Seller's permit"]],
  // for the person typing
  ["renew my passport", "passport", ["● U.S. passport renewal (Form DS-82)", "$130"], ["LLC"]], ["passport for my baby", "passport", ["● U.S. passport for a child"]], ["first US passport", "passport", ["● U.S. passport, first time"]], ["renew my Chinese passport", "passport", ["consulate of China"], ["DS-82"]],
  ["visa to China", "trip", ["● M visa"]], ["trip to Japan", "trip", ["FREE", "No visa needed"]], ["trip to Las Vegas", "trip", ["FREE"], ["●"]], ["move to Lisbon", "trip", ["● EU Blue Card", "○ The country's own residence visas"]], ["become a US citizen", "citizen", ["● Application for naturalization", "$710"]],
  ["get married in Las Vegas", "marry", ["● Marriage license", "$102"], ["LLC", "business license", "Sales"]], ["get married in New York", "marry", ["● Marriage license", "$35"]], ["get married in San Francisco", "marry", ["$129"]], ["get married in Napa", "marry", ["○ Marriage license"], ["●", "$"]],
  ["register my dog in San Francisco", "pet", ["○ Dog license"], ["LLC", "chain store"]], ["bring my dog from France", "pet", ["● CDC dog import form"]],
  ["build a deck in Palo Alto", "home", ["○ Building permit for a deck | City of Palo Alto"], ["LLC", "tenant improvement"]], ["deck in Palo Alto", "home", ["○ Building permit"]], ["how do I get a permit to build a deck in Menlo Park?", "home", ["City of Menlo Park"]], ["remodel my kitchen in San Francisco", "home", ["● Kitchen or bath remodel permit"]], ["build an ADU in Berkeley", "home", ["○ Planning approval"]], ["install solar panels in San Jose", "home", ["○ Permission to switch it on"]],
  ["Airbnb in South Lake Tahoe", "rental", ["○ Short-term rental permit | City of South Lake Tahoe"]], ["Airbnb my apartment in New York", "rental", ["● Short-term rental registration"]],
  ["fly a drone in Yosemite", "drone", ["NO", "National Park Service"], ["Drone registration"]], ["fly a drone in San Francisco", "drone", ["● Drone registration"]], ["go fishing in California", "fish", ["● Sport fishing license", "$66.96"]], ["driver's license in California", "drive", ["○ Driver's license"]], ["REAL ID", "drive", ["NEEDS place"], ["Idaho"]],
  ["ham radio license", "radio", ["● Amateur radio license"]], ["Global Entry", "trusted", ["● Global Entry"]], ["ITIN", "taxid", ["Individual Taxpayer Identification Number"]], ["concealed carry in Texas", "carry", ["○ License to carry"]], ["become a nurse in Texas", "become", ["● Registered Nurse"]], ["become a real estate agent in California", "become", ["● Real estate salesperson license"], ["Appraisal"]], ["become a notary in Florida", "become", ["● Notary public commission"]],
  ["film a commercial in Golden Gate Park", "film", ["● Permit to film in San Francisco"], ["Florida"]], ["block party in San Francisco", "event", ["○ Street closure"]], ["climb Half Dome", "camp", ["Yosemite"]],
  // in Chinese, either script
  ["在洛杉矶开咖啡店", "business", ["● Public health permit (food facility)"]], ["换护照", "passport", ["○ Chinese passport", "● U.S. passport renewal"]], ["去日本旅游", "trip", ["FREE"]], ["在拉斯维加斯结婚", "marry", ["$102"]], ["在特拉华州注册公司", "incorporate", ["● Corporation formation in Delaware"]], ["在纽约开加密货币交易所", "crypto", ["● BitLicense"]], ["在舊金山拍廣告", "film", ["● Permit to film in San Francisco"]], ["我想在帕洛阿尔托建露台", "home", ["○ Building permit for a deck"]],
  // nothing to answer: nothing said
  ["hello", "none", [], ["●", "○"]], ["asdf", "none", [], ["●", "○"]], ["tell me a joke", "none", [], ["●", "○"]], ["what is this", "none", [], ["●", "○"]],
];

let bad = 0, n = 0; const fail = (l: string, why: string, a?: Asked) => { bad++; if (bad < 25) console.log(`FAIL ${l}: ${why}${a ? `\n     ${shown(a).join("\n     ")}` : ""}`); };
for (const [l, act, must = [], never = []] of LINES) {
  n++; const a = answer(l), say = shown(a).join("\n");
  if (a.act !== act) { fail(l, `read as "${a.act}", not "${act}"`, a); continue; }
  for (const m of must) if (!say.toLowerCase().includes(m.toLowerCase())) { fail(l, `doesn't say "${m}"`, a); break; }
  for (const m of never) if (say.toLowerCase().includes(m.toLowerCase())) { fail(l, `says "${m}"`, a); break; }
}
/* every row of every answer: a sure one has its page, one that isn't sure states no fee, no time and no quote, both languages are there, and no template's hole shows */
for (const [l] of LINES) for (const x of answer(l).rows) {
  if (x.sure && !/^https:\/\//.test(x.url ?? "")) fail(l, `"${x.name.en}" is said with no page`);
  if (!x.sure && (x.fee || x.takes || x.says)) fail(l, `"${x.name.en}" isn't sure, and states a fee, a time or a quote`);
  if (!x.name.en || !x.name.zh || !x.by.en || !x.by.zh) fail(l, `"${x.name.en}" is missing a language`);
  if ([x.name.en, x.by.en, x.fee?.en ?? "", x.takes?.en ?? ""].some(t => /undefined|\bnull\b|[{}]|'s's|, ,|\s\s|^\s|\s$/.test(t))) fail(l, `"${x.name.en} | ${x.by.en}" shows a hole`);
  if (/We'll confirm/.test(x.name.en)) fail(l, `"${x.name.en}" keeps the plan's own aside`);
}
/* what was read for this is stated for 90 days and not a day longer */
{ const old = answer("get married in Las Vegas", { today: "2027-04-15" }).rows[0]; if (old.sure || old.fee || old.says) fail("90 days", "a fee read on December 30 is still stated on April 15"); }
for (const [k, h] of Object.entries(HELD)) { if (h.says.split(/\s+/).length > 30) fail(k, "its quote is longer than a sentence"); if (!/\.gov\/|\.europa\.eu\//.test(h.url)) fail(k, "its page isn't a government's"); }
/* another passport, another answer */
{ const a = answer("trip to Japan", { passport: "CN" }); if (a.free) fail("trip to Japan on a Chinese passport", "is told no visa is needed", a); }
/* the Earth turns to the right place: a town, a neighborhood's city, a state's capital, a country's, and Washington for what is asked of the country */
{ const bin = readFileSync(`${ROOT}/src/ask/towns.bin`), names = text("site/where.txt"), n = names.slice(names.lastIndexOf("\n\n") + 2).split("\n").filter(l => l && l[0] !== "=").length; if (bin.length / 4 !== n) fail("towns.bin", `${bin.length / 4} places for the ${n} towns of where.txt: node scripts/ask-places.mjs`);
  await start({ "/where.txt": names, "/guides/plan/index.json": text("site/guides/plan/index.json") });
  for (const [l, la, lo] of [["Open an office in London", 51.5, -.1], ["Get married in Las Vegas", 36.2, -115.1], ["build a deck in Palo Alto", 37.4, -122.1], ["coffee shop in Shibuya", 35.7, 139.7], ["LLC in Wyoming", 41.1, -104.8], ["Trip to Japan", 35.7, 139.7], ["Renew my passport", 38.9, -77], ["在洛杉矶开咖啡店", 34.1, -118.2], ["launch a rocket from Cape Canaveral", 28.4, -80.6], ["Coffee shop in Washington, DC", 38.9, -77], ["Open a gym in Querétaro", 20.6, -100.4]] as [string, number, number][]) { const r = read(l) as unknown as Read, p = spotOf(ask(l, r, { today: TODAY }), r); if (!p || Math.abs(p[0] - la) > .6 || Math.abs(p[1] - lo) > .8) fail(l, `the Earth turns to ${p}, not ${la}, ${lo}`); } }
/* and every US city with a list of its own stands in its own state: a name shared with another town put Washington, DC in Utah until 2027-01-01 */
{ const at = AT as unknown as { cities: Record<string, number[]>; states: Record<string, number[]> }, R = Math.PI / 180; for (const c of JSON.parse(text("site/guides/plan/index.json")).cities as string[][]) { if (c[5] !== "United States") continue; const p = at.cities[c[0]], s = at.states[`US|${c[7]}`], km = p && s ? 6371 * Math.acos(Math.min(1, Math.sin(p[0] * R) * Math.sin(s[0] * R) + Math.cos(p[0] * R) * Math.cos(s[0] * R) * Math.cos((p[1] - s[1]) * R))) : Infinity; if (km > (c[7] === "CA" || c[7] === "TX" ? 1000 : 700)) fail(c[1], `stands ${Math.round(km)} km from the capital of ${c[7]}: src/ask/at.json has another town of that name`); } }
/* the page's own examples, in both languages, each have a whole answer */
for (const w of [ASK_WORDS.en, ASK_WORDS.zh] as { eg: string[]; ph: string }[]) for (const l of [w.ph, ...w.eg]) { const a = answer(l); if (a.act === "none" || !a.rows.length && !a.free && !a.no || a.needs) fail(l, "is one of the page's own examples, and isn't answered whole", a); }
for (const k of Object.keys(ASK_WORDS.en)) if (!(k in ASK_WORDS.zh)) fail(k, "is a word the page has in one language only");
/* and fast enough to answer as it's typed */
{ const l = LINES.map(x => x[0]), r = l.map(x => read(x) as unknown as Read), t0 = performance.now(); for (let i = 0; i < l.length; i++) ask(l[i], r[i], { today: TODAY }); const ms = (performance.now() - t0) / l.length; if (ms > 60) fail("speed", `${ms.toFixed(0)} ms a line`); console.log(`${n} lines, ${bad ? `${bad} wrong` : "all as written"}, ${ms.toFixed(1)} ms each`); }
process.exit(bad ? 1 : 0);
