/* Work visas: the routes an employer uses to bring an employee to a country, each stated by the government's own page
   or law. Same rule as the forms library: a fact is here only with the sentence that states it and the address it was
   read at, and `npm run proof:read` re-reads every one (scripts/eval/proof-dump.ts). A route answers only while its
   own sentence has been seen on its page within the proof window (src/plan/ask.ts, proofCurrent).

   What is not here is not known: a country with no route below gets "not verified yet", never a guess.
   First read 2026-12-01. United States routes quote the regulations (8 CFR, on ecfr.gov), since USCIS's and the State
   Department's own pages refuse automated readers and could not be re-read nightly. */
import type { Bi } from "../bi";
import { WORLD_VISAS, WORLD_WORK } from "./world";
import { ADVISER_RULES, BLUE_CARD_STATES, OWN_VISAS, SCHENGEN_STATES } from "./routeTable";
export { ADVISER_RULES, BLUE_CARD_STATES, SCHENGEN_STATES };

export type VisaProof = { quote: string; read: string };
export type VisaRoute = {
  id: string;
  /** Where the person will work: an ISO country code, or "EU" for a route every member state in `countries` applies. */
  country: string;
  countries?: string[];
  short: string;                 // what people call it: "H-1B", "Skilled Worker"
  name: Bi;
  /** visit: a short trip (meetings, a trade show, tourism), not a route to work there. */
  kind: "skilled" | "transfer" | "talent" | "treaty" | "visit";
  who: Bi;                       // who it fits, in the source's terms
  employer: Bi;                  // what the employer does; for a visit, how long it runs and what it doesn't allow
  agency: Bi;
  url: string;                   // the official page or law a person can open
  proof: VisaProof;              // the sentence that states the route
  more?: { text: Bi; proof: VisaProof }[];   // other sourced facts: a salary floor, a step, how long it runs
  fee?: { amount: number; currency: string; note?: Bi; proof: VisaProof };
  takes?: { text: Bi; proof: VisaProof };
  /** Open only to nationals of these countries. */
  only?: { nationals: string[]; text: Bi };
  /** The page's own list those nationals were read from, quoted whole in pieces that each begin with the name the last
   *  one ended on: a name added or taken out anywhere on the list is a sentence gone at the next re-read. Shown to nobody.
   *  (Chad's list went from 22 names to 56 and only four names in a row were quoted: docs/LESSONS.md, 2027-01-01.) */
  listed?: VisaProof[];
  /** Not the route for people from these places (Hong Kong, Macau and Taiwan residents are not foreigners in the mainland). */
  notFor?: string[];
};
/** Who may give immigration advice or represent someone for pay, where the country's law restricts it. */
export type AdviserRule = { country: string; text: Bi; url: string; proof: VisaProof };


export const VISAS: VisaRoute[] = [...OWN_VISAS, ...WORLD_VISAS, ...WORLD_WORK];

/** Every sourced sentence in the library, for the nightly re-read. */
export const VISA_SOURCES: { id: string; read: string; quote: string }[] = [
  ...VISAS.flatMap(v => [{ id: `visa:${v.id}`, ...v.proof }, ...(v.more ?? []).map((m, i) => ({ id: `visa:${v.id}:more${i + 1}`, ...m.proof })),
    ...(v.fee ? [{ id: `visa:${v.id}:fee`, ...v.fee.proof }] : []), ...(v.takes ? [{ id: `visa:${v.id}:takes`, ...v.takes.proof }] : []),
    ...(v.listed ?? []).map((l, i) => ({ id: `visa:${v.id}:list${i + 1}`, ...l }))]),
  ...ADVISER_RULES.map(a => ({ id: `visa:adviser:${a.country}`, ...a.proof })),
];
