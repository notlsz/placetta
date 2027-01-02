export type Ask = {
  kind: "stays" | "homes" | "flights" | "cars" | "packages" | "things" | "trains" | "transfers" | "cruises";
  /** A place in words: a city, or a street address to be near. */
  to?: string; toCode?: string; from?: string; fromCode?: string;
  start?: string; end?: string; adults?: number; children?: number[]; rooms?: number;
  cabin?: string; oneway?: boolean; lat?: number; lng?: number;
  /** en, zh, hant, or a two-letter language. */
  lang?: string;
};
export type Seller = { id: string; name: string; url: string; fills: ("place" | "dates" | "people")[] };
export function sellers(a: Ask): Seller[];
export function packageOf(a: Ask): { flights: Seller[]; stays: Seller[] };
