import { B, type Bi } from "../bi";
import SIGN from "./filingSign.json";
import { LINES } from "./lines";

/* ------------------------------------------------------------------ *
 * Signatures under Autopilot: may Placetta place the owner's adopted
 * signature on this form, or does the owner sign it themselves?
 *
 * Two questions, each answered from a cited source and never guessed:
 *
 *   eSignOk   The agency accepts an electronic signature on this form.
 *             From the verified destination (supabase/functions/file/
 *             destinations.ts, copied into ./filingSign.json by
 *             scripts/filing-coverage.mjs): "typed" or "drawn" there means
 *             the agency's own page, cited as `source`, says it takes one.
 *             A form with no destination, or "wet" or "none", is false.
 *
 *   attest    What the signature attests to. "sworn": the form's own
 *             words (its line-by-line research in ./lines.ts, or the law
 *             cited in SWORN below) make the signer declare, certify or
 *             affirm under penalty of perjury. "plain": a cited source
 *             shows a signature with no such declaration (PLAIN below,
 *             empty until someone reads one). "unknown": neither, and
 *             Autopilot treats it as sworn.
 *
 * A declaration under penalty of perjury is the signer's own act about
 * facts they swear to. An authorization signed months earlier can't make
 * it for them, so Placetta never applies a stored signature to one: the
 * owner reviews that filing and signs it with one tap (their saved
 * signature, placed only after they tap). Only an e-signature-ok form
 * with a plain signature gets the adopted signature without a tap, and
 * a wet-signature form is always a printed packet the owner signs.
 * ------------------------------------------------------------------ */

/** f: the form's signature flag (supabase/functions/file/destinations.ts signFlag): originals in ink (wet), the owner's
 *  adopted signature, once (esign), Placetta's named agent signs (agent), or nothing to sign (none). */
type Row = { s: "none" | "typed" | "drawn" | "wet"; f?: "wet" | "esign" | "agent" | "none"; p?: string; site?: string; open?: boolean; owner?: boolean; src: string; chk: string };
const ROWS = SIGN as Record<string, Row>;

export type Attest = "sworn" | "plain" | "unknown";
export type SignRule = {
  /** The agency's own page says it takes an electronic signature on this form. Default false. */
  eSignOk: boolean;
  /** The form has a signature line at all ("none": nothing to sign; "unknown": no verified destination says). */
  signs: "none" | "esign" | "wet" | "unknown";
  attest: Attest;
  /** The page that says how the agency takes the signature, and the day Placetta checked it. */
  source?: string; checked?: string;
  /** Where the sworn or plain call comes from: the form's words, or the law. */
  attestSource?: string;
};

/** Forms whose signature the law makes a declaration under penalty of perjury, whatever the form prints. A California
 *  building permit application carries the declarations of Health and Safety Code 19825: "I hereby affirm under
 *  penalty of perjury that I am exempt from the Contractors' State License Law" (owner-builder), the workers'
 *  compensation declaration, and "I declare under penalty of perjury that I am the property owner" when an agent
 *  applies (read 2026-10-27). */
const HSC_19825 = "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=19825";
const SWORN: Record<string, string> = { "sj-building-ti": HSC_19825, "la-ladbs": HSC_19825 };
/** Filings with no signature line that still carry the business's own statement (docs/AUTONOMY.md). "Nothing to sign"
 *  isn't "nothing declared", so the owner approves each one. The first two were read when renewing them under Autopilot
 *  was looked at, the rest the same day (2026-12-10), when every filing marked "nothing to sign" was. `says` is the
 *  agency's sentence; `renews` is there only where the agency renews on the same form, in its own words too
 *  (src/renewCarry.ts takesRenewal). Each is re-read with the other proofs (scripts/eval/proof-dump.ts, `declares:` and
 *  `renews-on:` rows). */
type Read = { quote: string; read: string; checked: string };
const CFR = (n: string) => `https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-21?part=1&section=${n}`;
export const DECLARES: Record<string, { says: Read; renews?: Read }> = {
  // 21 CFR 1.232(a)(10), and 1.230(b) and (c): a renewal carries what 1.232 asks for, this statement included
  "fda-ffr": { says: { quote: "A statement in which the owner, operator, or agent in charge certifies that the information submitted is true and accurate.", read: CFR("1.232"), checked: "2026-12-10" },
    renews: { quote: "You must register or renew a registration (including abbreviated registration renewals) using Form FDA 3537.", read: CFR("1.231"), checked: "2026-12-10" } },
  "tx-franchise": { says: { quote: "The report must be completed and signed by an officer, director or other authorized person.", read: "https://comptroller.texas.gov/taxes/franchise/pir-oir-filing-req.php", checked: "2026-12-10" },
    renews: { quote: "Texas Franchise Tax Public Information Report (PIR) annually to satisfy their filing requirements.", read: "https://comptroller.texas.gov/taxes/franchise/pir-oir-filing-req.php", checked: "2026-12-10" } },
  // CDTFA's own manual, 203.055: the Declaration of Intent "appears at the conclusion of the registration process", and
  // the applicant "must accept" it "before they are issued a seller's permit". It also certifies who may submit.
  "ca-cdtfa": { says: { quote: "I declare that all the information I provide for this electronic application has been examined by me", read: "https://cdtfa.ca.gov/taxes-and-fees/manuals/cpm-02.pdf", checked: "2026-12-10" } },
  // Section L of the application's instructions. The same application is taken online through New York Business Express,
  // whose own last screen sits behind a login and wasn't read.
  "ny-dtf-17": { says: { quote: "the responsible person certifying the information contained in this application.", read: "https://www.tax.ny.gov/pdf/current_forms/st/dtf17i.pdf", checked: "2026-12-10" } },
  // 31 CFR 1010.380(b)
  "fincen-boir": { says: { quote: "each person filing such report or application shall certify that the report or application is true, correct, and complete.", read: "https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-31?part=1010&section=1010.380", checked: "2026-12-10" } },
  // FDA's own walk through its device registration system, step 14B; and 21 CFR 807.22(b)(1), the yearly registration there
  "fda-device-reg": { says: { quote: "If / when all information is correct, click the box next to the certification statement", read: "https://www.accessdata.fda.gov/cdrh_docs/presentations/furls-initialregistration/story_content/external_files/Foreign_First_Reg_in_Account_9-15.pdf", checked: "2026-12-10" },
    renews: { quote: "Annual registration for each fiscal year is required for all establishments.", read: "https://www.ecfr.gov/api/renderer/v1/content/enhanced/current/title-21?part=807", checked: "2026-12-10" } },
};
const declares = (id: string) => (Object.prototype.hasOwnProperty.call(DECLARES, id) ? DECLARES[id] : undefined);

/** Filings read from end to end and found to make no one state, certify or declare anything: the only ones with "nothing
 *  to sign" Autopilot may send alone. `lacks` is what would have to be missing from that page still: the nightly re-read
 *  (scripts/eval/proof-read.py) stops counting the sentence as found the day any of it appears there. */
export const STATEMENT_WORDS = "perjury|signature|\\bsign(ed)? (here|by|below)|\\b(i|we|the undersigned) (hereby )?(certify|declare|affirm|attest|swear)|true (and|,) (correct|accurate|complete)";
export const SILENT: Record<string, { says: Read; lacks: string }> = {
  // all three pages of the form: business, permit and operations lines, then the risk questions; no signature line
  "hou-food-dealer": { says: { quote: "Submit completed applications and supporting documentation to Food-COO@houstontx.gov", read: "https://www.houstonhealth.org/media/14901/download", checked: "2026-12-10" }, lacks: STATEMENT_WORDS },
  // what goes to the State is drawings, food descriptions, a process flow and a food safety plan; the application itself
  // comes afterwards, from the State to the business
  "al-adph-mfp": { says: { quote: "Once the documentation is reviewed and approved, an application will be emailed to the applicant.", read: "https://www.alabamapublichealth.gov/foodsafety/mfp/permitting.html", checked: "2026-12-10" }, lacks: STATEMENT_WORDS },
};
/** Asking an agency to come and inspect: a booking, which states nothing. */
const isInspection = (id: string) => id.startsWith("insp-") || id === "sj-building-final";
/** Nothing to sign, and shown to state nothing. One nobody has read waits for the owner. */
const statesNothing = (id: string) => !declares(id) && (Object.prototype.hasOwnProperty.call(SILENT, id) || isInspection(id) || ownerOnly(id));

/** Forms a person read and found signed with no declaration, certification or attestation, with the page that shows
 *  it. Empty until someone does: nothing is "plain" by default. */
export const PLAIN: Record<string, string> = {};

const SWORN_WORDS = /perjury|under penalty|\b(i|we) (hereby )?(certify|declare|affirm|attest|swear)|certif(y|ies|ication)|declaration|affidavit|sworn|true and correct|true, correct and complete/i;

/** What the research on the form's own lines says about its signature, if it says anything. */
function attestOf(id: string, plain: Record<string, string>): { attest: Attest; from?: string } {
  if (plain[id]) return { attest: "plain", from: plain[id] };
  if (SWORN[id]) return { attest: "sworn", from: SWORN[id] };
  if (declares(id)) return { attest: "sworn", from: declares(id)!.says.read };
  const l = LINES[id];
  if (l) {
    const words = [l.submit.evidence, l.notes, ...l.fields.map(f => f.label.en)].join(" ");
    if (SWORN_WORDS.test(words)) return { attest: "sworn", from: l.submit.source };
  }
  return { attest: "unknown" };
}

/** The signature rule for one official form. */
export function signRule(formId: string | undefined, plain: Record<string, string> = PLAIN): SignRule {
  const r = formId && Object.prototype.hasOwnProperty.call(ROWS, formId) ? ROWS[formId] : undefined;
  if (!r) return { eSignOk: false, signs: "unknown", attest: "unknown" };
  const a = attestOf(formId!, plain);
  const base = { source: r.src, checked: r.chk, ...(a.from ? { attestSource: a.from } : {}) };
  if (r.s === "none") return { eSignOk: false, signs: "none", attest: a.attest, ...base };
  if (r.s === "wet") return { eSignOk: false, signs: "wet", attest: a.attest, ...base };
  return { eSignOk: true, signs: "esign", attest: a.attest, ...base };
}

/** How the signature goes on under Autopilot: none needed (and nothing declared), the adopted signature placed without a tap (e-signature
 *  accepted and nothing sworn), one tap by the owner on this filing (e-signature accepted but sworn, or not known),
 *  or a printed packet signed by hand (wet). "unknown": no verified destination, so Placetta doesn't send it and the
 *  business signs it however the agency asks when it sends it. */
export type SignPath = "none" | "adopted" | "tap" | "wet" | "unknown";
export function signPath(formId: string | undefined, plain: Record<string, string> = PLAIN): SignPath {
  const r = signRule(formId, plain);
  if (r.signs === "none") return statesNothing(formId!) ? "none" : "tap";
  if (r.signs === "unknown") return "unknown";
  if (r.signs === "wet") return "wet";
  return r.attest === "plain" ? "adopted" : "tap";
}

export const SIGN_WHY: Record<Exclude<SignPath, "none" | "adopted" | "unknown">, Bi> = {
  tap: B("The agency takes an electronic signature, but you sign this one yourself: its signature is a declaration (under penalty of perjury, or one Placetta can't confirm isn't), and only the person declaring can make it. One tap places your saved signature after you've read it.",
    "该机构接受电子签名，但这一份需要您亲自签署：签名即声明（以伪证罪处罚为前提，或快哉无法确认不是），只有声明人本人才能作出。您阅读后点一下，即可加上您保存的签名。"),
  wet: B("The agency needs a handwritten signature. With one tap Placetta mails you the page to sign. Where the agency takes a copy, you upload a photo and Placetta faxes or emails it; where it wants the original, you post it back in the return envelope, already addressed to the agency.",
    "该机构要求手写签名。点一下，快哉就会把要签的表格寄给您。机构接受复印件的，您上传照片，由快哉传真或通过邮件提交；机构要求原件的，您用已写好机构地址的回邮信封寄回即可。"),
};

/** Why a filing with no signature line still waits for the owner's approval. */
export const DECLARE_WHY: Bi = B("The agency takes this one with a statement that everything in it is true, made by the business or someone it authorizes. Placetta never makes that statement for you: read it, then approve.",
  "该机构要求企业本人或其授权的人声明所填内容属实。快哉从不代您作出这项声明：请阅读后批准。");
/** Why one nobody at Placetta has read for a statement waits. */
export const UNREAD_WHY: Bi = B("It has no signature line, but Placetta hasn't confirmed that it makes no statement on your behalf. Read it, then approve.",
  "这一份没有签名栏，但快哉尚未确认其中不含以您名义作出的声明。请阅读后批准。");
export const tapWhy = (formId: string | undefined): Bi => (signRule(formId).signs !== "none" ? SIGN_WHY.tap : formId && declares(formId) ? DECLARE_WHY : UNREAD_WHY);

/** How the agency takes its fee on this form, from the same verified destination. */
export const paymentOf = (formId: string | undefined): string | undefined => (formId && Object.prototype.hasOwnProperty.call(ROWS, formId) ? ROWS[formId].p : undefined);
/** The agency site this form is filed on, and whether it files without the owner's own login. */
export const siteOf = (formId: string | undefined): { site?: string; open: boolean } => {
  const r = formId && Object.prototype.hasOwnProperty.call(ROWS, formId) ? ROWS[formId] : undefined;
  return { site: r?.site, open: !!r?.open };
};
/** Only the business itself may submit it (the agency says so): Odelia prepares the packet. */
export const ownerOnly = (formId: string | undefined): boolean => !!(formId && Object.prototype.hasOwnProperty.call(ROWS, formId) && ROWS[formId].owner);
