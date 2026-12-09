/* The QA report's 25 licences (Dec 4, "Placetta QA report: 25 licences", scored 3/10): each business and place it tried,
 * with the licence an owner there needs. Every one must come back from licensesFor (src/plan/find.ts), the one search
 * the sample, the signed-in app and Odelia share: claimed from the agency's own page where the library holds it, or, where
 * no page could be read, a row that names who to ask and claims nothing. And no place outside the US may get a US row.
 * Run: npm run test:qa25 */
import { licensesFor } from "../src/plan/find";

const TODAY = "2026-12-09";
type Want = { what: string; where: string; n: string; re: RegExp; claim?: boolean };
// claim: true (the default) wants a row from the library, with its source; false accepts a row that names who to ask
const CASES: Want[] = [
  { n: "1 New York City food service establishment permit", what: "Restaurant", where: "New York, NY", re: /food service establishment/i },
  { n: "2 California seller's permit", what: "Milk tea shop", where: "San Jose, CA", re: /seller'?s permit/i },
  { n: "3 San Francisco health permit", what: "Restaurant", where: "San Francisco, CA", re: /health permit to operate a food facility/i },
  { n: "4 Texas mixed beverage permit for a full bar", what: "Restaurant with a full bar", where: "Houston, TX", re: /mixed beverage permit/i },
  { n: "4b Texas beer and wine permit without spirits", what: "Restaurant with beer and wine", where: "Houston, TX", re: /beer and wine: BG/i },
  { n: "5 Florida DBPR food service licence", what: "Restaurant", where: "Miami, FL", re: /public food service licen[cs]e/i },
  { n: "6 Chicago retail food licence", what: "Restaurant", where: "Chicago, IL", re: /retail food/i },
  { n: "7 Seattle business licence", what: "Restaurant", where: "Seattle, WA", re: /Seattle business licen[cs]e|City of Seattle/i },
  { n: "8 FinCEN money services registration", what: "Money transfer service", where: "New York, NY", re: /FinCEN/i },
  { n: "8b New York money transmitter licence", what: "Money transfer service", where: "New York, NY", re: /money transmitter licen[cs]e \(New York\)/i },
  { n: "8c California money transmitter licence", what: "Money transfer service", where: "Los Angeles, CA", re: /Financial Protection and Innovation/i },
  { n: "8d Florida money transmitter licence", what: "Money transfer service", where: "Miami, FL", re: /Office of Financial Regulation/i },
  { n: "8e Texas money transmission licence", what: "Money transfer service", where: "Houston, TX", re: /Texas Department of Banking/i },
  { n: "8f UK payment institution licence", what: "Money transfer service", where: "London, UK", re: /Financial Conduct Authority/i },
  { n: "8g Macau names its regulator", what: "Money transfer service", where: "Macau", re: /Monetary Authority of Macao/i, claim: false },
  { n: "9 São Paulo operating licence", what: "Restaurant", where: "São Paulo, Brazil", re: /operating licence|ALF/i },
  { n: "10 Buenos Aires habilitación", what: "Restaurant", where: "Buenos Aires, Argentina", re: /habilitaci[óo]n/i },
  { n: "11 Bogotá concepto sanitario", what: "Restaurant", where: "Bogotá, Colombia", re: /concepto sanitario/i },
  { n: "12 Santiago names who issues the premises licence", what: "Restaurant", where: "Santiago, Chile", re: /local government for Santiago|Santiago.*(licen[cs]e|permit|patente)/i, claim: false },
  { n: "13 Santiago names the food authority", what: "Restaurant", where: "Santiago, Chile", re: /food safety authority for Santiago/i, claim: false },
  { n: "14 Lima names who issues the operating licence", what: "Restaurant", where: "Lima, Peru", re: /local government for Lima/i, claim: false },
  { n: "15 Westminster food business registration", what: "Restaurant", where: "London, UK", re: /food business registration|register (a|your) food/i },
  { n: "16 London premises licence for late-night hot food", what: "Late-night kebab takeaway", where: "London, UK", re: /premises licen[cs]e/i },
  { n: "17 Paris food declaration (DDPP)", what: "Restaurant", where: "Paris, France", re: /food establishment declaration to the DDPP/i },
  { n: "18 Berlin trade registration", what: "Restaurant", where: "Berlin, Germany", re: /Gewerbe/i },
  { n: "19 Berlin restaurant permit with alcohol", what: "Restaurant with beer", where: "Berlin, Germany", re: /Gastst[äa]tten/i },
  { n: "20 Milan SCIA", what: "Restaurant", where: "Milan, Italy", re: /SCIA/i },
  { n: "21 Madrid declaración responsable", what: "Restaurant", where: "Madrid, Spain", re: /declaraci[óo]n responsable|responsible declaration/i },
  { n: "22 Amsterdam exploitatievergunning", what: "Restaurant", where: "Amsterdam, Netherlands", re: /exploitatievergunning|operating permit/i },
  { n: "23 Hong Kong restaurant licence", what: "Bubble tea shop with seating", where: "Hong Kong", re: /restaurant licen[cs]e/i },
  { n: "24 Hong Kong money service operator licence", what: "Money transfer service", where: "Hong Kong", re: /money service operator|MSO/i },
  { n: "25 Macau food and beverage licence", what: "Tea shop", where: "Macau", re: /food and beverage establishment licen[cs]e/i },
];
// what a US plan holds and no other country's may: the IRS, a Secretary of State, a US state's agency
const US_ONLY = /\b(IRS|Internal Revenue Service|Secretary of State|FinCEN|EIN|Employer Identification)\b/;
const ABROAD = ["London, UK", "Paris, France", "Berlin, Germany", "Milan, Italy", "Madrid, Spain", "Amsterdam, Netherlands", "Hong Kong", "Macau", "São Paulo, Brazil", "Buenos Aires, Argentina", "Santiago, Chile", "Bogotá, Colombia", "Lima, Peru", "Tokyo, Japan", "Singapore", "Sydney, Australia", "Toronto, Canada", "Mexico City, Mexico", "Dubai, UAE", "Seoul, South Korea"];

let bad = 0;
const fail = (m: string) => { bad++; console.log("FAIL " + m); };
for (const c of CASES) {
  const f = licensesFor(c.what, c.where, undefined, TODAY);
  const hit = f.hits.find(h => c.re.test(`${h.name.en} ${h.agency.en}`) && (c.claim === false || !h.abstain));
  if (!hit) { fail(`${c.n}: no ${c.claim === false ? "row" : "claimed row"} matching ${c.re} for "${c.what}" in ${c.where}`); continue; }
  if (!hit.abstain && !hit.source.url) fail(`${c.n}: "${hit.name.en}" is claimed with no source`);
  console.log(`ok   ${c.n}: ${hit.abstain ? "asks " : ""}${hit.name.en}`);
}
for (const where of ABROAD) for (const what of ["Restaurant", "Money transfer service"]) {
  const f = licensesFor(what, where, undefined, TODAY);
  const us = f.hits.filter(h => US_ONLY.test(`${h.name.en} ${h.agency.en}`));
  if (us.length) fail(`${what} in ${where} got a US row: ${us.map(h => h.name.en).join("; ")}`);
  if (f.country === "US") fail(`${what} in ${where} was planned as the US`);
}
console.log(bad ? `\n${bad} failed` : `\nall ${CASES.length} licences and ${ABROAD.length * 2} places abroad pass`);
process.exit(bad ? 1 : 0);
