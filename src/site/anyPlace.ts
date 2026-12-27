/* What the plan's own script knows of the licenses beside it (any.ts holds the rest, and loads when it's wanted): how many
   can be looked up for each city, and which files hold them. */
import { shardsFor } from "../licenses/where";
import HAVE from "../licenses/pageShards.json";

const COUNTRY: Record<string, string> = { "United States": "US", Australia: "AU", Canada: "CA", "United Kingdom": "GB", France: "FR", Singapore: "SG", Netherlands: "NL", Germany: "DE", Austria: "AT", Belgium: "BE", Switzerland: "CH", Denmark: "DK", Norway: "NO", Sweden: "SE", Finland: "FI", Ireland: "IE", "New Zealand": "NZ", Spain: "ES", Italy: "IT", "South Africa": "ZA", Japan: "JP", China: "CN", Taiwan: "TW", "South Korea": "KR", Mexico: "MX", Brazil: "BR", Argentina: "AR", "Saudi Arabia": "SA", "United Arab Emirates": "AE", Poland: "PL", Malaysia: "MY", India: "IN", Thailand: "TH", Indonesia: "ID", Philippines: "PH", Vietnam: "VN", Turkey: "TR" };
export type At = { slug: string; city: string; country: string; state: string };
export type Want = { n: string; by: string };
export type AnyBox = { look: (o: { q: HTMLInputElement; list: HTMLElement; note: HTMLElement; at: () => At; doing: string; w: Record<string, string>; zh: boolean; hant: boolean; esc: (s: unknown) => string; want: (x: Want) => string }) => Promise<number> };
/** The files a plan's city reads, and how the city is asked for in them. */
export const placeOf = (x: At) => { const c = COUNTRY[x.country], place = `${x.city}, ${x.state || x.country}`; return { place, files: c ? shardsFor(c, c === "US" ? x.state : undefined, place, Object.keys(HAVE)) : [] }; };
