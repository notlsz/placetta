import { B, type Bi } from "../bi";
import { proofCurrent } from "../plan/ask";

/** Filings that pay nothing when they're sent: the agency sets its fee afterwards and bills the business (docs/AUTONOMY.md
 *  item 14). Each is the agency's own sentence, read on 2026-12-14 and re-read with the other proofs (scripts/eval/
 *  proof-dump.ts, `billed-later:` rows). A card says so only while that sentence was seen within MAX_PROOF_AGE days
 *  (src/plan/ask.ts proofCurrent): otherwise it says nothing about when the fee is paid.
 *
 *  This only words the card. Whether Autopilot may send a filing whose bill comes later is the founder's to decide, so
 *  src/autopilot.ts still keeps these for the owner (an unknown fee can't be held to the cap). */
export type BillRead = { quote: string; read: string; checked: string };
export const BILLED_LATER: Record<string, BillRead> = {
  // the application's own page 2, "Applying for a Permit"; and the fee is "determined based on Risk Based Inspection
  // Assessment" (same paragraph)
  "hou-food-dealer": { quote: "you will receive an email with your invoice, total amount due, and instructions on how to make payment.", read: "https://www.houstonhealth.org/media/14901/download", checked: "2026-12-14" },
  // what goes to the State is documentation; the application comes back by email, and any fee is the county's
  "al-adph-mfp": { quote: "Fees (if applicable) are assessed at the Local County Health Departments.", read: "https://www.alabamapublichealth.gov/foodsafety/mfp/permitting.html", checked: "2026-12-14" },
};

/** The agency's sentence that the fee comes after, when it is current; undefined otherwise (fail closed). */
export function billedLater(formId: string | undefined, today: string): (BillRead & { seen: string }) | undefined {
  const r = formId && Object.prototype.hasOwnProperty.call(BILLED_LATER, formId) ? BILLED_LATER[formId] : undefined;
  const seen = r ? proofCurrent(r, today) : undefined;
  return r && seen ? { ...r, seen } : undefined;
}

/** What the card says about the fee of one of these. */
export function billLaterNote(formId: string | undefined, today: string): Bi | undefined {
  const r = billedLater(formId, today);
  if (!r) return undefined;
  return B(`Nothing is paid when it's sent: any fee is set afterwards and billed to you. The agency's own words: "${r.quote}"`,
    `提交时无需付款：如有费用，由机构之后核定并向您收取。机构原文："${r.quote}"`);
}

/** Why Autopilot still leaves one of these to the owner, in place of "the fee isn't known yet". */
export function billLaterWhy(formId: string | undefined, today: string): Bi | undefined {
  if (!billedLater(formId, today)) return undefined;
  return B("Sending it pays nothing, since the agency bills any fee afterwards. Autopilot files alone only what it can hold to your fee cap before it goes, so you approve this one, and the bill comes to you later.",
    "提交本身无需付款，机构之后才收取费用。自动驾驶只自行提交出发前即可对照费用上限的申报，因此这一项由您批准，账单之后寄给您。");
}
