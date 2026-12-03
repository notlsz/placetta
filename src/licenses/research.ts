/* A licence in a place Placetta's library doesn't hold, as a job all the same (docs/WORLD.md). The library quotes the
   agencies of a handful of countries; a business can need a licence anywhere. The job begins with the reading: the
   agency's own page, its sentence, the day. Nothing about the licence is stated before that, and what is read is saved
   (skill_save, kind license) so license_rules returns it the next time. */
import { countryNamed } from "../geo/allCountries";

export function licenseResearchCase(question: string): { place?: string; steps: string[]; done: string[]; handled_by: string; rules: string[] } {
  const k = countryNamed(question);
  const where = k ? k.en : "the place the business opens in";
  return {
    ...(k ? { place: k.en } : {}),
    steps: [
      `Find the government office in ${where} that issues this licence (national, regional or the city's own) and open its official page. A government site only: not an agent's, a consultant's or a law firm's page`,
      "Read who needs the licence and whether this business does; copy the sentence that says so, with the page's address and today's date",
      "Read on the same site what to submit, where and how to apply (online, by post, in person, or only through a local agent or notary), the fee and the stated time; quote each or say the page doesn't state it",
      "Tell the owner what the pages say, each point with its sentence and link, and what they don't say",
      "Save it with skill_save (kind license, with the place, the agency and each page's sentence)",
      "Prepare the application in the agency's language from the business facts and documents on file; anything missing is asked for, never guessed",
      "Put the application up for the owner's approval; after approval the owner or a local agent submits it, because Placetta has no filing connection to this agency",
      "Record the receipt and the decision, and put the licence's renewal date on Deadlines, or ask for the date printed on it",
    ],
    done: ["The requirement is quoted from the agency's own page, with its address and the day it was read", "How to apply and who may file are quoted, or said to be unstated", "Everything the page lists is on file", "The owner approved the application", "The decision and any renewal date are recorded"],
    handled_by: "Odelia reads, prepares and tracks; the owner or a local agent submits",
    rules: ["Nothing about this licence is stated from memory: a name, an agency, a fee or a time is said only with the sentence read today", "If the agency's own site can't be read, say so and stop: never fall back on another site", "Not legal advice; where the page says only a licensed professional may file, say so and prepare the packet for one"],
  };
}
