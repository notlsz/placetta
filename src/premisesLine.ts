/** A premises line that asks for more than the address, in one box (docs/AUTONOMY.md item 96, 2026-12-23):
 *  "Establishment name, street address, city + zip, phone" (Alameda County's plan check), "Facility name, facility address,
 *  city/st/zip" (San Mateo County's), "Food facility name (DBA) and address" (Los Angeles County's), "Trade name/DBA and
 *  business location street address" (New York's AGM-20C), "General excise business location: 'address; name'"
 *  (Hawaii's BB-1). Each part the line names is read in the order it names it: the name the store trades under, its
 *  address (the street, city and ZIP parts written once), its phone. A part the record can't answer (a person's name, a
 *  legal description, a fax, an email, a signature, a title) leaves the whole line to a person, as does any part not on
 *  file: a box half filled reads as filled. Since 2026-12-27 (item 112) the address is written in the pieces the line
 *  names ("city + zip" takes the city and the ZIP, never the state), and a piece the address can't be read into holds
 *  the line. Pure, no imports. */

export type PremisesParts = { name?: string; address?: string; phone?: string };
/** The pieces of an address a line names beside its street (docs/AUTONOMY.md item 112, 2026-12-27). */
export type Piece = "street" | "city" | "state" | "zip";
type Part = "name" | "address" | "phone";

const NAME = /\b(facility|establishment|business|trade|store|shop|restaurant)\b.*\bname\b|\bname of (the )?(business|establishment|facility|store)\b|\bdba\b|\btrade name\b|\bdoing business as\b/i;
/** a name that is a person's or the company's legal one, which isn't the name over the door */
const NOT_NAME = /registrant|applicant|owner|contact|legal|officer|member|partner|corporat|entity/i;
const ADDRESS = /address|location|street|\bcity\b|\bzip\b|postal|premises|st\/zip|\bstate\b/i;
/** an address that isn't the store's: a mailing, home, agent's or head office one */
const NOT_ADDRESS = /mailing|home|residen|agent|billing|owner|previous|prior|registered|principal|office|headquarter|corporate|commissary|warehouse|landlord/i;
const PHONE = /\b(phone|telephone|tel)\b/i;
const NOT_PHONE = /\b(fax|cell|mobile|home|emergency|owner|contact)\b/i;

const PIECE_WORD: Record<string, Piece | ""> = { city: "city", town: "city", st: "state", state: "state", zip: "zip", postal: "zip", postcode: "zip", code: "", and: "" };
/** The address pieces one bit of a line names: "city/st/zip", "city + zip", "state ZIP", "ZIP code"; a bit with any other
 *  word ("street address", "facility address", "number") is the street. */
function bitPieces(bit: string): Piece[] {
  const words = bit.replace(/[()]/g, " ").toLowerCase().split(/[\/\s]+/).filter(Boolean);
  const named = words.map(x => PIECE_WORD[x]);
  if (!words.length || named.some(x => x === undefined)) return ["street"];
  return named.filter((x): x is Piece => !!x);
}

/** The address pieces a line asks for, read from its own words: empty when it names the address only ("Premises
 *  address", "Business location"), so the store's one address goes there as it is. */
export function askedPieces(label: string): Set<Piece> {
  const l = String(label ?? "").replace(/^line [\w.-]+:\s*/i, "").replace(/\bnumbers? (and|&) (street )?name\b/gi, "number").replace(/[()]/g, ",");
  const bits = l.split(/\s*(?:[,;]|\band\b|&|\+)\s*/i).map(x => x.trim()).filter(Boolean);
  const out = new Set<Piece>();
  for (const b of bits) if (ADDRESS.test(b) && !NOT_ADDRESS.test(b)) for (const p of bitPieces(b)) out.add(p);
  return out.has("city") || out.has("state") || out.has("zip") ? out : new Set();
}

const STATES = new Set("AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC PR GU VI AS MP".split(" "));
/** "41-28 Main St, Flushing, NY 11355", "136 N Broadway, Los Angeles CA 90012" or "41-28 Main St, Flushing, NY" read into
 *  its street, city, state and ZIP; null for an address abroad or one that can't be read with confidence. */
export function usParts(address: string): { street: string; city: string; state: string; zip?: string } | null {
  const parts = String(address ?? "").replace(/\s+/g, " ").split(",").map(x => x.trim()).filter(Boolean);
  if (parts.length && /^(usa|us|united states( of america)?)$/i.test(parts[parts.length - 1])) parts.pop();
  let last = parts.pop() ?? "", zip: string | undefined;
  // "Flushing, NY, 11355": the ZIP had a comma of its own
  if (/^\d{5}(-\d{4})?$/.test(last) && parts.length) { zip = last; last = parts.pop()!; }
  const m = /^(?:(.+?)\s+)?([A-Za-z]{2})(?:\s+(\d{5}(?:-\d{4})?))?$/.exec(last);
  if (!m || !STATES.has(m[2].toUpperCase()) || (zip && m[3])) return null;
  const city = (m[1] ?? parts.pop() ?? "").trim(), street = parts.join(", ").trim();
  if (!city || /\d/.test(city) || !street || !/\d/.test(street)) return null;
  return { street, city, state: m[2].toUpperCase(), ...(zip || m[3] ? { zip: zip || m[3] } : {}) };
}

/** The store's address as the line asks for it: "street address, city + zip" takes "41-28 Main St, Flushing 11355",
 *  "city/st/zip" beside the street "41-28 Main St, Flushing, NY 11355". A line that names a piece the address can't be
 *  read into (an address abroad, no ZIP on file) gets nothing: a box half filled reads as filled. A line that names the
 *  address only takes it as it is. sep: the mark between the street and the city, the line's own. */
export function addressAsAsked(label: string, address: string | undefined, sep = ", "): string | null {
  const a = String(address ?? "").trim();
  if (!a) return null;
  const want = askedPieces(label);
  if (!want.size) return a;
  const p = usParts(a);
  if (!p || (want.has("zip") && !p.zip)) return null;
  const city = want.has("city") ? p.city : "", st = want.has("state") ? p.state : "", zip = want.has("zip") ? p.zip! : "";
  const place = [city, [st, zip].filter(Boolean).join(" ")].filter(Boolean).join(st ? ", " : " ");
  return want.has("street") ? `${p.street}${sep}${place}` : place;
}

/** The parts a line names, in its order; null when it names one the record can't answer. */
export function premisesParts(label: string): { parts: Part[]; sep: string } | null {
  // "street number and name" is only an address, as MORE_THAN_PLACE reads it (src/connectorFacts.ts)
  let l = String(label ?? "").replace(/^line [\w.-]+:\s*/i, "").replace(/\bnumbers? (and|&) (street )?name\b/gi, "number").replace(/\s+/g, " ").trim();
  // a quoted pattern after a colon is the line's own order: "business location: 'address; name'"
  const q = /:\s*['"‘“](.+?)['"’”]\s*$/.exec(l);
  // where the line is the business's own place, a bare "name" inside its pattern is the business's
  const own = !!q && /business|establishment|facility/i.test(l.slice(0, q.index));
  if (q) l = q[1];
  const sep = /;/.test(l) ? "; " : ", ";
  const bits = l.split(/\s*(?:[,;]|\band\b|&|\+)\s*/i).map(x => x.trim()).filter(Boolean);
  const parts: Part[] = [];
  for (const b of bits) {
    const p: Part | null = PHONE.test(b) ? (NOT_PHONE.test(b) ? null : "phone")
      : /\bname\b|\bdba\b|\(dba\)/i.test(b) ? ((NAME.test(b) || (own && /^name$/i.test(b))) && !NOT_NAME.test(b) ? "name" : null)
      : /legal description|e-?mail|fax|signed|signature|title|contact|parcel|apn|\bdate\b/i.test(b) ? null
      : ADDRESS.test(b) && !NOT_ADDRESS.test(b) ? "address" : null;
    if (!p) return null;
    if (parts[parts.length - 1] === p && p === "address") continue;   // "street address, city + zip": the address once
    if (parts.includes(p)) return null;
    parts.push(p);
  }
  return parts.length > 1 && parts.includes("address") ? { parts, sep } : null;
}

/** The whole line from the record, in the order it asks, or null when a part isn't on file or the line asks for one the
 *  record can't answer. */
export function premisesValue(label: string, have: PremisesParts, asIs = false): string | null {
  const r = premisesParts(label);
  if (!r) return null;
  // the address in the pieces the line names (item 112); asIs: the store's one string, as lines were written until then
  const vals = r.parts.map(p => p === "address" && !asIs ? addressAsAsked(label, have.address, r.sep) ?? "" : String(have[p] ?? "").trim());
  return vals.every(Boolean) ? vals.join(r.sep) : null;
}
