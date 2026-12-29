/* What counts as a rehearsal on the agency's own page or paper, and why the rest don't (docs/REHEARSALS.md). The rows are
   the rehearsal fleet's (src/coverage/rehearsed.json, written by scripts/rehearse-write.mts):
   [how far, day, web or paper, boxes, boxes written and read back right, why not further]. */
export type Row = [string, string, string, number, number, string];
/** Every box of the agency's real form met: answered and read back, or kept as a question for the owner, as far as it goes
 *  before sending. A page of a few boxes that took no answer is a search or a feedback box, never a filing. */
export const rehearsed = ([reach, , how, boxes, kept]: Row): boolean => reach === "whole" && kept > 0 && (how === "paper" || boxes >= 5);
/** Why a filing wasn't, in words an owner would use. */
export const WHY_NOT: Record<string, string> = {
  part: "the next page is only drawn once the agency's server takes an answer", sign_in: "the form is behind an account", captcha: "the page checks that a person is there", robots: "the site closes the page to robots",
  refused: "the site turned the reader away", info: "the agency's page explains the filing and no form was found from it", flat: "the agency's PDF has no boxes to type in", locked: "the agency locked its PDF",
  whole: "the form was read and nothing on it could be answered", gone: "the page is gone", error: "the page didn't open", paper: "its PDF was not read", never: "added since the last run",
};
export function tallyOf(ids: string[], rows: Record<string, Row>): { of: number; rehearsed: number; why: [string, number][] } {
  const why = new Map<string, number>(); let n = 0;
  for (const id of ids) { const r = rows[id]; if (r && rehearsed(r)) n++; else { const k = r ? r[0] : "never"; why.set(k, (why.get(k) ?? 0) + 1); } }
  return { of: ids.length, rehearsed: n, why: [...why].sort((a, b) => b[1] - a[1]) };
}
