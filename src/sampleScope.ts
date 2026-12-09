import { worldPlaces } from "./forms/world";

/** What the public sample may say about a place, read by the one place reader every other surface uses
 *  (src/forms/world.ts). The sample holds two worked examples (San Jose and Fremont, California) and a labelled first
 *  pass for the rest of the US. Anywhere else it lists nothing: no list is better than one built for another country.
 *  Until 2026-12-04 it read places with its own patterns, so Hong Kong, Paris and Buenos Aires got the IRS, a "state"
 *  sales tax and county health rows, "San José, Costa Rica" got San Jose's list and "Fremont, Nebraska" Fremont's.
 *  scripts/prevention-test.ts holds the cases. */
export type SampleScope = "sanjose" | "fremont" | "us" | "abroad";

export function sampleScope(where: string): SampleScope {
  const p = worldPlaces(where);
  if (p.country && p.country.code !== "US") return "abroad";
  const bare = where.trim().toLowerCase();
  if (p.city?.en === "San Jose" || /^(san jos[eé]|圣何塞)$/.test(bare)) return "sanjose";
  if (p.city?.code === "FRE" || /^(fremont|弗里蒙特)$/.test(bare)) return "fremont";
  return "us";
}
