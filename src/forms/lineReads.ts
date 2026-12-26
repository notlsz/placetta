import { countyAt, stateCode, cityName } from "../counties";
import { proofCurrent } from "../plan/ask";

/** A line of an agency's form that names parts the record holds only once the agency's own instructions say what each
 *  part is (docs/AUTONOMY.md item 111, 2026-12-26). The State Liquor Authority's on-premises application opens with
 *  "APPLICANT: Premises Street Address, Name of Applicant, Trade Name (DBA), E-mail address": src/premisesLine.ts leaves it
 *  to a person, since "Name of Applicant" could be a person or the company. The SLA's instructions settle it: the company
 *  name for an LLC or LP, the corporate name for a corporation, each partner for a partnership and the sole proprietor's
 *  full name otherwise. So the line is written whole from Context when the legal name on file ends as an LLC, LP or
 *  corporation, the premises' county is known, and Context has a DBA and a business email; else it stays as it was, never
 *  half filled. Every part's sentence must have been seen on the SLA's page within MAX_PROOF_AGE days (src/plan/ask.ts
 *  proofCurrent, re-read with the other proofs as `line-read:` rows, scripts/eval/proof-dump.ts): one gone, and the line
 *  is a person's again (fail closed). */
export type LinePart = "premises" | "applicant" | "dba" | "email";
export type LineRead = { order: LinePart[]; sep: string; state: string; read: string; checked: string; says: Partial<Record<LinePart, string[]>> };

const SLA = "https://sla.ny.gov/system/files/documents/2026/01/on-premises-instructions-nybe_12192025.pdf";
export const LINE_READS: Record<string, LineRead> = {
  // Instructions for On-Premises Retail Application, LINE 1, read with curl on 2026-12-26
  "ny-sla-rw:applicant": {
    order: ["premises", "applicant", "dba", "email"], sep: "; ", state: "NY", read: SLA, checked: "2026-12-26",
    says: {
      premises: ["Enter the full address and county of the premises you are seeking to license"],
      applicant: ["If a corporation, enter the corporate name.", "If a Limited Liability Company (LLC) or Limited Partnership (LP), enter the company name."],
      dba: ["Enter your DBA – “Doing Business As” name."],
      email: ["Enter the e-mail address of the premises or an e-mail address where we can contact you, the applicant."],
    },
  },
};

/** Every sentence a line read carries, for the re-read. */
export const lineReadSources = (): { id: string; read: string; quote: string }[] =>
  Object.entries(LINE_READS).flatMap(([k, r]) => Object.entries(r.says).flatMap(([part, qs]) => (qs ?? []).map((quote, i) => ({ id: `line-read:${k}:${part}:${i}`, read: r.read, quote }))));

/** What the record holds for such a line: the store's address, the legal name on file, the DBA, the business email. */
export type LineHave = { address?: string; legal?: string; dba?: string; email?: string };

/** "88 Mott St, New York, NY 10013" with its county, as the SLA asks ("…, New York County"); null when the county isn't
 *  settled by the city and ZIP, or the address isn't in New York State. */
function premisesWithCounty(address: string | undefined, state: string): string | null {
  const parts = String(address ?? "").replace(/,\s*(usa|us|united states)\s*$/i, "").split(",").map(x => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  const m = /^([A-Za-z .]+?)\s+(\d{5})(?:-\d{4})?$/.exec(parts[parts.length - 1] ?? "");
  if (!m || parts.length < 3 || stateCode(m[1]) !== state) return null;
  const county = countyAt(cityName(parts[parts.length - 2]), state, m[2]);
  return county ? `${parts.join(", ")}, ${county}` : null;
}

/** The applicant the SLA names for this legal name: the company or corporate name, when its ending says which it is.
 *  A partnership (LLP), a name with no ending or one that could be either ("Co", "Ltd") is left to a person. */
const ENDS = /\b(limited liability company|professional limited liability company|p ?l ?l ?c|l ?l ?c|limited partnership|l ?p|incorporated|inc|corporation|corp)$/;
/** read as src/smart.ts nameSuffix reads the ending (not imported: smart.ts imports connectorFacts, which imports this) */
const applicantFor = (legal: string | undefined): string | null => {
  const n = String(legal ?? "").trim(), k = n.toLowerCase().replace(/\./g, " ").replace(/[,'’"()&]/g, " ").replace(/\s+/g, " ").trim();
  return n && ENDS.test(k) && !/\b(limited liability partnership|l ?l ?p)$/.test(k) ? n : null;
};

/** The whole line from the record in the order the agency's form gives, or null: no read for this line, a sentence not
 *  seen within MAX_PROOF_AGE days, or a part not on file. */
export function readLineValue(form: string | undefined, field: string, have: LineHave, today: string): string | null {
  const r = form ? LINE_READS[`${form}:${field}`] : undefined;
  if (!r) return null;
  for (const p of r.order) if (!(r.says[p] ?? []).length || !(r.says[p] ?? []).every(quote => proofCurrent({ read: r.read, quote }, today))) return null;
  const email = String(have.email ?? "").trim(), dba = String(have.dba ?? "").trim();
  const vals: Record<LinePart, string | null> = {
    premises: premisesWithCounty(have.address, r.state),
    applicant: applicantFor(have.legal),
    dba: dba || null,
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null,
  };
  const out = r.order.map(p => vals[p]);
  return out.every(Boolean) ? out.join(r.sep) : null;
}

/** Whether a line has such a read: the generic premises reading then leaves it alone. */
export const hasLineRead = (form: string | undefined, field: string) => !!form && Object.prototype.hasOwnProperty.call(LINE_READS, `${form}:${field}`);
