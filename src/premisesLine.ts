/** A premises line that asks for more than the address, in one box (docs/AUTONOMY.md item 96, 2026-12-23):
 *  "Establishment name, street address, city + zip, phone" (Alameda County's plan check), "Facility name, facility address,
 *  city/st/zip" (San Mateo County's), "Food facility name (DBA) and address" (Los Angeles County's), "Trade name/DBA and
 *  business location street address" (New York's AGM-20C), "General excise business location: 'address; name'"
 *  (Hawaii's BB-1). Each part the line names is read in the order it names it: the name the store trades under, its
 *  address (the street, city and ZIP parts written once), its phone. A part the record can't answer (a person's name, a
 *  legal description, a fax, an email, a signature, a title) leaves the whole line to a person, as does any part not on
 *  file: a box half filled reads as filled. The address is checked against the parts the line names (src/addressAsked.ts,
 *  item 112): "street address, city + zip" waits for a ZIP on file and holds a store abroad. Pure. */
import { addressAsked, addressInParts, type AddrPart } from "./addressAsked";

export type PremisesParts = { name?: string; address?: string; phone?: string };
type Part = "name" | "address" | "phone";

const NAME = /\b(facility|establishment|business|trade|store|shop|restaurant)\b.*\bname\b|\bname of (the )?(business|establishment|facility|store)\b|\bdba\b|\btrade name\b|\bdoing business as\b/i;
/** a name that is a person's or the company's legal one, which isn't the name over the door */
const NOT_NAME = /registrant|applicant|owner|contact|legal|officer|member|partner|corporat|entity/i;
const ADDRESS = /address|location|street|\bcity\b|\bzip\b|postal|premises|st\/zip|\bstate\b/i;
/** an address that isn't the store's: a mailing, home, agent's or head office one */
const NOT_ADDRESS = /mailing|home|residen|agent|billing|owner|previous|prior|registered|principal|office|headquarter|corporate|commissary|warehouse|landlord/i;
const PHONE = /\b(phone|telephone|tel)\b/i;
const NOT_PHONE = /\b(fax|cell|mobile|home|emergency|owner|contact)\b/i;

/** The parts a line names, in its order; null when it names one the record can't answer. */
export function premisesParts(label: string): { parts: Part[]; sep: string; address?: AddrPart[] | "whole" } | null {
  // "street number and name" is only an address, as MORE_THAN_PLACE reads it (src/connectorFacts.ts)
  let l = String(label ?? "").replace(/^line [\w.-]+:\s*/i, "").replace(/\bnumbers? (and|&) (street )?name\b/gi, "number").replace(/\s+/g, " ").trim();
  // a quoted pattern after a colon is the line's own order: "business location: 'address; name'"
  const q = /:\s*['"‘“](.+?)['"’”]\s*$/.exec(l);
  // where the line is the business's own place, a bare "name" inside its pattern is the business's
  const own = !!q && /business|establishment|facility/i.test(l.slice(0, q.index));
  if (q) l = q[1];
  const sep = /;/.test(l) ? "; " : ", ";
  const bits = l.split(/\s*(?:[,;]|\band\b|&|\+)\s*/i).map(x => x.trim()).filter(Boolean);
  const parts: Part[] = [], run: string[] = [];
  for (const b of bits) {
    const p: Part | null = PHONE.test(b) ? (NOT_PHONE.test(b) ? null : "phone")
      : /\bname\b|\bdba\b|\(dba\)/i.test(b) ? ((NAME.test(b) || (own && /^name$/i.test(b))) && !NOT_NAME.test(b) ? "name" : null)
      : /legal description|e-?mail|fax|signed|signature|title|contact|parcel|apn|\bdate\b/i.test(b) ? null
      : ADDRESS.test(b) && !NOT_ADDRESS.test(b) ? "address" : null;
    if (!p) return null;
    if (p === "address") run.push(b);
    if (parts[parts.length - 1] === p && p === "address") continue;   // "street address, city + zip": the address once
    if (parts.includes(p)) return null;
    parts.push(p);
  }
  // the address's own parts, in the line's words; one this doesn't read part by part is written whole, as before
  return parts.length > 1 && parts.includes("address") ? { parts, sep, address: addressAsked(run) ?? "whole" } : null;
}

/** The whole line from the record, in the order it asks, or null when a part isn't on file or the line asks for one the
 *  record can't answer. */
export function premisesValue(label: string, have: PremisesParts): string | null {
  const r = premisesParts(label);
  if (!r) return null;
  const vals = r.parts.map(p => (p === "address" ? addressInParts(r.address ?? "whole", String(have.address ?? ""), r.sep) ?? "" : String(have[p] ?? "").trim()));
  return vals.every(Boolean) ? vals.join(r.sep) : null;
}
