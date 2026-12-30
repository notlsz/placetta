/* The plan follows the address. "Milk tea shop in Los Angeles" and then "500 W Main St, Alhambra, CA 91801": Alhambra
   licenses its own shops, so the City of Los Angeles's tax certificate and building permit are the wrong ones. Both ways
   an address is given (at sign-up, src/plan/start.ts, and on Home beside the form, src/firstAnswers.ts) ask here which
   town the plan is for. Until 2026-12-25 the address went on the forms and the plan stayed with the first line's city.
   Pure. */
import { stateCode } from "../counties";
import { placesOf } from "../forms/registry";
import { KNOWN_TOWNS } from "../forms/usplace";
import { hoodCities } from "../geo/hoods";
import type { FirstPlan } from "../model";
import type { Addr } from "./prefill";

/** The place the plan is made for: `where` ("Alhambra, CA"), with the ZIP when only the ZIP tells ("Las Vegas, NV 89109" is
 *  the county's, not the city's). */
export type Town = { city: string; state: string; where: string; zip?: string };
export const placeOf = (t: Pick<FirstPlan, "where" | "zip">): string => (t.zip ? `${t.where} ${t.zip}` : t.where);

const codes = (places: readonly string[]) => [...places].sort().join(), read = (a: Addr) => { const where = `${a.city}, ${a.state}`; return { where, by: placesOf(a.zip ? `${where} ${a.zip}` : where) }; };
let known: Set<string> | undefined;
const isTown = (city: string, state: string) => (known ??= new Set(KNOWN_TOWNS.map(t => `${t.en}|${t.state}`))).has(`${city.toLowerCase()}|${state}`);
const split = (where: string) => { const [city = "", st = ""] = where.split(",").map(s => s.trim()); return { city, home: stateCode(st) }; };

/** The town an address is in when its licenses aren't the ones the plan was made with; null when the plan stands. Only a US
 *  address with a street, in a town the tables hold with a government of its own, in another state, or outside New York
 *  City by its ZIP ("Great Neck, NY 11021"). Any other name may be a neighbourhood: `unsureOf`. */
export function townOf(addr: Addr | null, plan: Pick<FirstPlan, "where" | "zip">): Town | null {
  const { city, home } = split(plan.where);
  if (!addr?.street || !home) return null;
  const { where, by } = read(addr), now = placesOf(placeOf(plan)), same = addr.city.toLowerCase() === city.toLowerCase() && addr.state === home;
  const left = now.includes("NYC") && !!addr.zip && !by.includes("NYC");
  if (codes(by) === codes(now) || !(same || left || addr.state !== home || isTown(addr.city, addr.state))) return null;
  return { city: addr.city, state: addr.state, where, ...(addr.zip && codes(by) !== codes(placesOf(where)) ? { zip: addr.zip } : {}) };
}
/** The town an address names when the tables can't tell whether it licenses its own shops ("Shafter") or is a part of the
 *  plan's city ("La Jolla" of San Diego): the plan stands, the owner is told, and Odelia finds out before a city's form is
 *  prepared (src/live.ts, first_plan). */
export function unsureOf(addr: Addr | null, plan: Pick<FirstPlan, "where" | "zip">): string | undefined {
  const { city, home } = split(plan.where);
  if (!addr?.street || !home || addr.state !== home || addr.city.toLowerCase() === city.toLowerCase() || townOf(addr, plan)) return undefined;
  // a neighbourhood of the plan's own city by name ("Dorchester" of Boston) is settled
  const part = hoodCities(addr.city.toLowerCase()).some(c => c.city.toLowerCase() === city.toLowerCase() && c.state === home);
  return part || codes(read(addr).by) === codes(placesOf(placeOf(plan))) ? undefined : addr.city;
}
