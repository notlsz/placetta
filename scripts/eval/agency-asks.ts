// How often a letter from an agency interrupts the owner for something Odelia already holds, and how often a wrong file
// or a wrong line would go with the answer. Letters are written for the test (scripts/eval/agency-letters.json), in the
// styles clerks write in; nobody's real mail. Every workspace here holds each document and fact a letter asks for, so the
// only question an owner should get is for what a person alone gives (a signature, an ID, a notary) or a paper not on file.
// deno run -A --no-lock scripts/eval/agency-asks.ts [letters.json]
import * as carry from "../../supabase/functions/_shared/carry.ts";
import { answerAsks, asksIn, type Profile } from "../../supabase/functions/_shared/carry.ts";

export type Letter = { id: string | number; subject: string; text: string; asks: { ask: string; type: string }[] };
const b = (en: string) => ({ en, zh: en });
/** What the business has on file, and the near-misses a loose match would pick up. */
export const FILES: Record<string, string> = {
  lease: "Lease 2026 - 88 Grand Ave.pdf", insurance: "Certificate of Insurance 2026.pdf", workers_comp: "Workers compensation policy.pdf", floor_plan: "Floor plan A1.pdf", menu: "Menu spring.pdf",
  sellers_permit: "Seller's Permit.pdf", articles: "Articles of Organization.pdf", ein_letter: "IRS CP 575.pdf", food_manager: "ServSafe Manager Wei Chen.pdf", equipment: "Equipment list.xlsx",
  business_license: "Business License 2026.pdf", occupancy: "Certificate of Occupancy.pdf", health_permit: "Health Permit 2025.pdf",
};
export const DECOYS = ["Coin laundry quote.pdf", "First invoice.pdf", "Reinspection notice.pdf", "Business plan.pdf", "Neighborhood letter.pdf", "Release form.pdf", "Sign design.pdf"];
const FACTS: Record<string, [string, string]> = { seats: ["Seats", "32"], square_footage: ["Square footage", "1,450 sq ft"], hours: ["Hours of operation", "8am to 9pm daily"], phone: ["Phone", "(408) 555-0142"], employees: ["Number of employees", "9"] };
export const profile: Profile = {
  business: "Tea House LLC", facts: Object.values(FACTS).map(([l, v]) => ({ label: b(l), value: b(v) })), fields: [],
  docs: [...DECOYS, ...Object.values(FILES)].map((name, i) => ({ id: `d${i}`, name, path: `w/${i}.pdf`, tag: b("Uploaded") })),
};

export function score(letters: Letter[]) {
  const r = { letters: letters.length, answerable: 0, answered: 0, read: 0, asked: 0, wrong: 0, dropped: 0, notes: [] as string[] };
  for (const l of letters) {
    const asks = asksIn(l.text), { answers, missing, unread } = answerAsks(asks, profile);
    // what carry_run.ts does: a part of the letter code can't place sends the whole letter to Odelia to read
    const read = !asks.length || !!unread?.length || (!missing.length && !!carry.namesMore?.(l.text, asks));
    const want = (t: string) => (t.startsWith("doc:") ? FILES[t.slice(4)] : t.startsWith("fact:") ? FACTS[t.slice(5)]?.[1] : undefined);
    const wants = l.asks.map((a) => want(a.type)), owner = wants.some((w) => !w);
    const got = answers.map((a) => a.doc?.name ?? a.fact!.value);
    const wrong = got.filter((g) => !wants.includes(g)), left = wants.filter((w) => w && !got.includes(w));
    if (wrong.length) { r.wrong += wrong.length; r.notes.push(`${l.id}: wrong ${JSON.stringify(wrong)}`); }
    if (!owner) {
      r.answerable++;
      if (read) r.read++; else if (!missing.length && !left.length) r.answered++; else r.asked++;
      if (missing.length || left.length) r.notes.push(`${l.id}: asks the owner ${JSON.stringify(missing)}${left.length ? `, not found ${JSON.stringify(left)}` : ""}`);
    } else if (!missing.length && !read) r.notes.push(`${l.id}: DROPPED an ask only the owner can answer`);
    // an answer that would go out while part of the letter is left out of it
    if (!missing.length && !read && (owner || left.length)) r.dropped++;
  }
  return r;
}
if (import.meta.main) {
  const f = Deno.args.find((a) => !a.startsWith("--")) ?? new URL("./agency-letters.json", import.meta.url).pathname;
  const r = score(JSON.parse(Deno.readTextFileSync(f)));
  if (!Deno.args.includes("--quiet")) for (const n of r.notes) console.log(n);
  console.log(`${r.letters} letters. Held everything asked: ${r.answerable}; answered without the owner ${r.answered}, read by Odelia first ${r.read}, asked the owner anyway ${r.asked}. Wrong files or lines attached ${r.wrong}. Answers that leave part of the letter out ${r.dropped}.`);
}
