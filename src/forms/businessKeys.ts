/* The answers a business gives once and every store of it gives the same way, beyond its name and numbers
   (./meaning.ts CONCEPTS): what it sells and how (alcohol, online, at events, e-cigarettes), how it is run (all year,
   from a storefront), who runs it (its officers and members, their titles and shares), who keeps its records, its bank
   and card processor, the kind of place it is (open food, seating, a dance floor). A copied store answers them the way
   the store it copies did, whatever each form calls them, and shows them for the owner to confirm (src/replicate.ts
   fillByMeaning). Nothing here is about one location (its landlord, its directions, the business before it there), and
   no ID number is ever a key: an SSN, a driver's license or an account number is never carried. */

const NEVER = /\b(ssn|social security|driver.?s? licen|license number|itin|passport|account number|routing|merchant id|taxpayer number|file number|vendor or payee number|tin\b|date of birth|signature)/i;

/** [key, pattern on the line's words]: the first that matches names the answer. */
const KEYS: [string, RegExp][] = [
  ["sells_alcohol", /\b(alcohol|alcoholic|liquor|beer|wine)\b.*\b(sold|served|sell|serve)\b|\b(sell|serve)\b.*\b(alcohol|alcoholic|liquor|beer|wine)\b/],
  ["internet_sales", /\binternet\b|\bmail order\b|\bonline sales\b/],
  ["temporary_sales", /temporary locations|\bfairs?\b.*\b(markets?|events?)\b/],
  ["marketplace_provider", /marketplace provider/],
  ["ecigarettes", /electronic cigarettes?|e-?cigarettes?|vapor products/],
  ["fireworks", /\bfireworks\b/],
  ["smoking_paraphernalia", /smoking paraphernalia|tobacco products/],
  ["health_spa", /health spa/],
  ["diesel_equipment", /heavy-duty diesel/],
  ["prepaid_wireless", /prepaid wireless/],
  ["all_year", /operate all year|months you operate|seasonal business/],
  ["home_based", /operated from your home|home.?based/],
  ["hazardous_foods", /potentially hazardous foods|open foods/],
  ["dance_floor", /dance floor/],
  ["medical_use", /doctor.?s office|dentist office|medical use/],
  ["personal_services", /personal services/],
  ["seating_type", /type of seating/],
  ["restaurant_use", /restaurant use/],
  ["interest_earned", /report interest earned/],
  ["single_local_tax", /single local tax/],
  ["effective", /when the filing takes effect|effective date of (this )?filing|effectiveness/],
  ["duration", /period of duration/],
  ["bank", /\bbank\b|financial institution/],
  ["card_processor", /card or online payment processor|payment processor/],
  ["mobile", /^mobile( phone)?( number)?$|\bmobile phone number\b/],
];

const PEOPLE = /\b(partner|officer|managing member|member|director|governing person|manager)s?\b/;
const PART: [string, RegExp][] = [["percent", /percent|ownership|share/], ["position", /position|title/], ["phone", /phone/], ["email", /e-?mail/], ["address", /address/], ["county", /county/], ["name", /name/]];

/** Which business-wide answer a line asks, or null. */
export function businessKey(id: string, label: string): string | null {
  const t = label.replace(/^(line|item|question)\s+[\w\-, ]+:\s*/i, "").toLowerCase();
  if (NEVER.test(t) || NEVER.test(id.replace(/_/g, " "))) return null;
  // the business before this one at this location, its landlord, how to find it: about one place, never carried
  if (/bought a business|previous owner|prior (food )?business|landlord|directions|city limits|change in use|this address|deliver to/.test(t)) return null;
  for (const [k, re] of KEYS) if (re.test(t)) return k;
  if (/records/.test(t) || /alternate contact/.test(t)) {
    const who = /alternate/.test(t) ? "alt_contact" : "records";
    const part = /e-?mail/.test(t) ? "email" : /phone/.test(t) ? "phone" : /name/.test(t) ? "name" : null;
    return part ? `${who}:${part}` : null;
  }
  if (PEOPLE.test(t) && !/property owner|business owner/.test(t)) {
    const n = t.match(/\b(?:partner|officer|member|director|person|manager)s?\D{0,20}?(\d)\b/)?.[1] ?? (/\bsigner\s*(\d)/.exec(t)?.[1]) ?? "1";
    const part = PART.find(([, re]) => re.test(t.split(":").pop() ?? t))?.[0];
    return part ? `person${n}:${part}` : null;
  }
  const signer = /\bsigner\s*(\d)\b.*name and title/.exec(t);
  if (signer) return `signer${signer[1]}:nametitle`;
  return null;
}
