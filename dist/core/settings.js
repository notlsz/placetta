import { company } from './company.js';
/**
 * Settings are changed one line at a time: a number here, the switch beside it there. What comes in is laid onto what is there, so two
 * quick presses, or two devices at once, never undo each other.
 */
const GROUPS = ['budget', 'brief', 'checkin', 'practice', 'notify', 'look'], OF_A_COMPANY = ['two', 'sites', 'forward', 'sso'];
const plain = x => !!x && typeof x === 'object' && !Array.isArray(x), onto = (was, now) => plain(was) && plain(now) ? { ...was, ...now } : now;
export function laid(was = {}, part = {}) {
  const o = { ...part }; for (const k of GROUPS) if (k in o) o[k] = onto(was[k], o[k]);
  if ('company' in o) { const a = was.company ?? {}, b = o.company ?? {}, c = { ...a, ...b }; for (const k of OF_A_COMPANY) if (k in b) c[k] = onto(a[k], b[k]); o.company = company(c); }
  return o;
}
