// One library form from one entry, for Europe's forms (europe.ts) and the nations, territories and gaps that use the same
// shape (nations.ts, hkmo.ts, macau.ts, mexico.ts, intl.ts, expansion.ts, verify.ts, us-gaps.ts). Europe's entries are
// data in europe.ts, which Odelia's server copy carries packed (scripts/build-agent.mjs): until Dec 9 E was written there,
// and a module that exports a function is built as code, 94 KB of it.
import { B, type Bi } from "../bi";
import type { Level } from "../model";
import type { Method, Needs, OfficialForm, Segment } from "./registry";
import { EUROPE_ENTRIES } from "./europe";

export const READ_EU = "2026-10-21";
type T = readonly [string, string];
const b = (t: T): Bi => B(t[0], t[1]);
const ALL: Segment[] = ["restaurant", "retail", "seller", "warehouse"];

export type EuEntry = {
  id: string; where: string; level: Level; segs?: Segment[]; needs?: Needs; anyOf?: (keyof Needs)[]; unless?: (keyof Needs)[]; method: Method; order: number; form: string;
  title: T; agency: T; how: T; url: string; fee?: number | null; cur: string; feeNote?: T; takes?: T; renews?: T; foreign?: T; specialist?: T; plain?: T;
  /** [the page read, the sentence as written, its English translation when the page isn't in English] */
  proof?: readonly [string, string, string?];
  /** [the page read, the sentence that states the renewal rule, the day it was read]: as OfficialForm.renewsProof */
  renewsProof?: readonly [string, string, string];
  info?: string;
  /** what the application asks for, read on the agency's own page with the rest of the entry: [id, English, Chinese] */
  lines?: (readonly [string, string, string])[];
  /** places inside `where` where a local entry replaces this one (Paris's Préfecture de police for the mairie) */
  except?: string[];
  /** internal only, never shown or cited: a secondary source that named the filing when no official page could be read */
  lead?: string;
};
export function E(o: EuEntry): OfficialForm {
  const info = o.proof?.[0] ?? o.info ?? o.url;
  return {
    id: o.id, form: o.form, title: b(o.title), agency: b(o.agency), level: o.level, where: o.where, segments: o.segs ?? ALL,
    ...(o.needs ? { needs: o.needs } : {}), ...(o.anyOf ? { anyOf: o.anyOf } : {}), ...(o.unless ? { unless: o.unless } : {}), method: o.method, how: b(o.how), url: o.url, info,
    fee: o.fee === undefined ? null : o.fee, currency: o.cur, ...(o.feeNote ? { feeNote: b(o.feeNote) } : {}), ...(o.takes ? { takes: b(o.takes) } : {}),
    ...(o.renews ? { renews: b(o.renews) } : {}), fields: (o.lines ?? []).map(([id, en, zh]) => ({ id, line: "", label: B(en, zh) })), ...(o.foreign ? { foreign: b(o.foreign) } : {}), ...(o.specialist ? { specialist: b(o.specialist) } : {}),
    ...(o.plain ? { plain: b(o.plain) } : {}), ...(o.except ? { except: o.except } : {}), ...(o.lead ? { lead: o.lead } : {}), checked: o.proof ? "page" : "known", order: o.order,
    ...(o.proof ? { proof: { read: o.proof[0], quote: o.proof[1], checked: READ_EU, ...(o.proof[2] ? { en: o.proof[2] } : {}) } } : {}),
    ...(o.renewsProof ? { renewsProof: { read: o.renewsProof[0], quote: o.renewsProof[1], checked: o.renewsProof[2] } } : {}),
  };
}

/** Europe's forms, one for each of europe.ts's entries. */
export const EUROPE_FORMS: OfficialForm[] = EUROPE_ENTRIES.map(E);
