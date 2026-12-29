/** The store's address checked against the parts a line asks for (docs/AUTONOMY.md item 112, 2026-12-27).
 *  "Business Address, City, State, Zip", "street address, city + zip" (Alameda County), "facility address, city/st/zip"
 *  (San Mateo County), "Address of Establishment; Suite; Zip Code", "…, Zip Code, Country", "…, ZIP, county": the
 *  address as the record has it, then the county and the country where the line names them, joined by the line's own
 *  mark. A line that names a part the address can't be read into (an address abroad, no ZIP on file, a county the city
 *  and ZIP don't settle) is held: null, never a box that reads filled and isn't. A line that names only "address" or
 *  "location", or a part this doesn't know, takes the whole address as before. Pure. */
import { address as split } from "./forms/boxes";
import { countyAt } from "./counties";

export type AddrPart = "street" | "unit" | "city" | "county" | "state" | "zip" | "country"
  /** the line takes an address abroad as it is: it names a province, a postal code or a country ("state or province,
   *  ZIP or postal code, and country if abroad", the IRS's) */
  | "abroad";

/** The parts one piece of a line's address run names, in its order ("ST ZIP" is the state and the ZIP); null for a
 *  piece that names none this knows. */
function partsOf(bit: string): AddrPart[] | null {
  const b = bit.toLowerCase().replace(/[()]/g, " ").replace(/\s+/g, " ").trim();
  // "country if abroad" is asked of an address abroad only, so a US one doesn't add it
  const KINDS: [AddrPart, RegExp][] = [["abroad", /\bprovince\b|\bpostal\b|\bcountry\b/g], ["county", /\bcounty\b/g], ["country", /\bcountry\b(?! if (abroad|outside|foreign|not))/g], ["zip", /\bzip\b|\bpostal\b|\bpost ?code\b/g],
    ["state", /^st\b|\bst$|\bst (?=zip)|\bstate\b/g], ["city", /\bcity\b|\btown\b/g], ["unit", /\bunit\b|\bsuite\b|\bste\b|\bapt\b|\bline 2\b|^2$/g],
    ["street", /address|street|\bnumber\b|location|premises|\bline 1\b|\bsite\b/g]];
  const hits: [number, AddrPart][] = [];
  for (const [k, re] of KINDS) for (const m of b.matchAll(re)) hits.push([m.index ?? 0, k]);
  if (!hits.length) return null;
  return hits.sort((x, y) => x[0] - y[0]).map(h => h[1]);
}

/** The parts a run of address words names, in its order ("street address, city + zip" is street, city, zip); "whole"
 *  when it names the address and nothing finer, null when it names something this doesn't know. */
export function addressAsked(run: string[]): AddrPart[] | "whole" | null {
  const out: AddrPart[] = [];
  for (const piece of run.flatMap(r => r.split(/\s*\/\s*/))) {
    const ps = partsOf(piece);
    if (!ps) return null;
    for (const p of ps) if (out[out.length - 1] !== p) out.push(p);
  }
  const finer = out.filter(p => p !== "street" && p !== "unit" && p !== "abroad");
  return finer.length ? out : "whole";
}

/** The address as the parts ask, or null when one of them isn't in it. The street, city, state and ZIP are written as
 *  the record has them (a box that asks for fewer still reads right with all of them); a county or a country the line
 *  names is added after, joined by the line's own mark. */
export function addressInParts(parts: AddrPart[] | "whole", whole: string, sep = ", "): string | null {
  const v = String(whole ?? "").replace(/\s+/g, " ").trim();
  if (!v) return null;
  if (parts === "whole") return v;
  const bare = v.replace(/,\s*(usa|us|united states( of america)?)\s*$/i, "");
  const a = split(bare), has = new Set(parts);
  // only a US address reads into these parts, unless the line takes one abroad: there a province isn't a state and a
  // postcode isn't a ZIP
  if (a.country !== "USA" || !a.street.trim() || !a.city.trim()) return has.has("abroad") && a.country && a.country !== "USA" ? v : null;
  if (has.has("zip") && !/^\d{5}(-\d{4})?$/.test(a.zip)) return null;
  const county = has.has("county") ? countyAt(a.city, a.state, a.zip) : "";
  if (has.has("county") && !county) return null;
  return [has.has("country") ? bare : v, county, has.has("country") ? "USA" : ""].filter(Boolean).join(sep);
}

/** A whole line that asks only where the store is ("Location Address, City, State, Zip"): the store's address in the
 *  line's parts, the whole address where it names no finer part, or null when it can't be read into them. */
export function addressAs(label: string, whole: string): string | null {
  const l = String(label ?? "").replace(/^line [\w.-]+:\s*/i, "").replace(/\((?![^)]*\b(street|city|zip|state)\b)[^)]*\)/gi, " ")
    .replace(/\bnumbers? (and|&) (street )?name\b/gi, "number").replace(/\btown or village\b/gi, "town").replace(/\s+/g, " ").trim();
  const sep = /;/.test(l) ? "; " : ", ";
  const run = l.split(/\s*(?:[,;]|\band\b|&|\+)\s*/i).map(x => x.trim()).filter(Boolean);
  const parts = addressAsked(run);
  // a line this doesn't read part by part is written whole, as before
  return addressInParts(parts ?? "whole", whole, sep);
}
