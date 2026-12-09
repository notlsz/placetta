// How many people a place holds, when the business's own words say ("a 120-seat restaurant", "seats 60", "80座火锅店"),
// and the count from which a city's own page asks for a place of assembly permit (docs/AUTONOMY.md item 12, 2026-12-09).
// With enough seats said, the permit is a step of the plan; with fewer, or none said, it stays a line with its condition.
// Fewer seats never drop the line: the agencies count people, and staff and people standing count too. Pure, no model.
import { simp } from "../zhFold";
import type { Where } from "../forms/registry";

/** People inside at once from which the city asks for its permit, as each form's own proof states: New York City's
 *  nyc-paco ("75 or more members of the public gather indoors") and San Francisco's sf-fire-assembly ("If 50 people or
 *  more will gather in your business at any time"). test:plan checks each number against its form's quote. */
export const ASSEMBLY_AT: Record<Where, { people: number; form: string }> = {
  NYC: { people: 75, form: "nyc-paco" },
  SF: { people: 50, form: "sf-fire-assembly" },
};

const N = String.raw`(?<![\d.,$¥#])(\d{1,3}(?:,\d{3})+|\d{1,5})`;
// "50-60 seats" counts as its lower end
const RANGE = String.raw`${N}(?:\s*(?:-|–|—|to|~|至|到)\s*\d[\d,]*)?`;
const SEATS = [
  new RegExp(String.raw`${RANGE}\+?[\s-]*(?:seats?|seaters?|covers)\b`, "gi"),                                    // 60-seat, 60 seats, 60-seater
  new RegExp(String.raw`\b(?:seats|seating(?: for| of| capacity(?: of)?)?|capacity(?: of| for)?)(?: (?:up to|about|around|over))? ${RANGE}(?!\s*(?:sq|square|°|%|hours|days))(?:\s*(?:people|guests|diners|customers))?`, "gi"),   // seats 60, seating for 60
  new RegExp(String.raw`${RANGE}\s*(?:多)?\s*(?:个|張|张)?(?:座位|座|个位子)`, "g"),                                  // 60座, 60个座位
  new RegExp(String.raw`(?:可坐|能坐|坐得下|可容纳|容纳)\s*${RANGE}\s*(?:人|位)`, "g"),                                // 可容纳60人
];
// seats outside don't fill the room: "60 seats on the patio", "patio seating for 60", "外摆60座"
const OUT_AFTER = /^\s*(?:(?:on|in) (?:the |our |a )?)?(?:patio|terrace|outdoors?|outside|sidewalk|rooftop|garden|parklet)/i;
const OUT_BEFORE = /(?:patio|terrace|outdoors?|outside|sidewalk|rooftop|garden|parklet|露台|外摆|户外)\s*(?:设|有|that|which)?\s*$/i;

/** The seats (or people) inside the words say, the largest room when they name several; undefined when they say none. */
export function seatsSaid(what: string): number | undefined {
  const w = simp(what);
  let most: number | undefined;
  for (const re of SEATS) for (const m of w.matchAll(re)) {
    if (OUT_AFTER.test(w.slice(m.index + m[0].length)) || OUT_BEFORE.test(w.slice(0, m.index))) continue;
    const n = Number(m[1].replace(/,/g, ""));
    if (n > 0 && (most === undefined || n > most)) most = n;
  }
  return most;
}

/** The "Seats" fact on file (a floor plan Odelia read, or the owner's answer), only for a business with one location:
 *  with several, the fact doesn't say whose seats they are. */
export function seatsFact(facts: { label: { en: string }; value: { en: string } }[], locations: number): number | undefined {
  const said = facts.filter(f => /^(number of )?seats$/i.test(f.label.en.trim()));
  if (locations > 1 || said.length !== 1) return undefined;
  const m = /^(\d{1,3}(?:,\d{3})+|\d{1,5})(?:\s+(?:seats?|inside|indoors?))?$/i.exec(said[0].value.en.trim());
  return m ? Number(m[1].replace(/,/g, "")) : undefined;
}

/** Whether that many people make the place one of assembly where it opens; false where no city page gives a count. */
export const assemblyRoom = (places: Where[], people: number | undefined): boolean =>
  people !== undefined && places.some(p => ASSEMBLY_AT[p] && people >= ASSEMBLY_AT[p].people);
