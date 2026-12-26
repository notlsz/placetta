// The federal holidays most agencies close for, in a year: the fixed ones and the Mondays and Thursdays, each on its own
// day and on the day it is observed (5 U.S.C. 6103: a Saturday's on the Friday before, a Sunday's on the Monday after).
// State holidays such as California's Cesar Chavez Day aren't here: an agency closed that day just doesn't answer.
// One list for every promise of a business day: when a specialist answers (src/escalate.ts) or starts on a filing
// (supabase/functions/file/logic.ts), and when an agency is called (_shared/voice_rules.ts). The database's own copy is
// public.us_holiday (20261224050000_specialist_late.sql); supabase/tests/specialist.sql holds it to these days.
export function federalHolidays(y: number): Set<string> {
  const at = (m: number, d: number) => new Date(Date.UTC(y, m - 1, d)), iso = (d: Date) => d.toISOString().slice(0, 10);
  const nth = (m: number, wd: number, n: number) => at(m, 1 + ((wd - at(m, 1).getUTCDay() + 7) % 7) + 7 * (n - 1));
  const last = (m: number, wd: number) => { const e = at(m + 1, 0); return at(m, e.getUTCDate() - ((e.getUTCDay() - wd + 7) % 7)); };
  const fixed = [at(1, 1), at(6, 19), at(7, 4), at(11, 11), at(12, 25)];
  const seen = fixed.flatMap((d) => (d.getUTCDay() === 6 ? [new Date(+d - 864e5)] : d.getUTCDay() === 0 ? [new Date(+d + 864e5)] : []));
  // New Year's Day on a Saturday is observed on December 31 of the year before
  if (new Date(Date.UTC(y + 1, 0, 1)).getUTCDay() === 6) seen.push(at(12, 31));
  return new Set([...fixed, ...seen, nth(1, 1, 3), nth(2, 1, 3), last(5, 1), nth(9, 1, 1), nth(11, 4, 4)].map(iso).filter((d) => d.startsWith(`${y}-`)));
}
