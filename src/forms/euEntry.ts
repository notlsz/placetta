// E(): one Europe-style library entry (europe.ts, intl.ts, nations.ts and the other country files) made into an
// OfficialForm. It lives apart from the tables so each table file's only run-time imports are ../bi and this builder,
// and scripts/build-agent.mjs can carry the table as packed data instead of code (Dec 9: agent-run passed its 4.6 MB
// limit when nine forms were added, with europe.ts and intl.ts still bundled as code because they held or imported E).
import { B, type Bi } from "../bi";
import type { Level } from "../model";
import type { Method, Needs, OfficialForm, Segment } from "./registry";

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
    ...(o.renews ? { renews: b(o.renews) } : {}), fields: [], ...(o.foreign ? { foreign: b(o.foreign) } : {}), ...(o.specialist ? { specialist: b(o.specialist) } : {}),
    ...(o.plain ? { plain: b(o.plain) } : {}), ...(o.except ? { except: o.except } : {}), ...(o.lead ? { lead: o.lead } : {}), checked: o.proof ? "page" : "known", order: o.order,
    ...(o.proof ? { proof: { read: o.proof[0], quote: o.proof[1], checked: READ_EU, ...(o.proof[2] ? { en: o.proof[2] } : {}) } } : {}),
    ...(o.renewsProof ? { renewsProof: { read: o.renewsProof[0], quote: o.renewsProof[1], checked: o.renewsProof[2] } } : {}),
  };
}
