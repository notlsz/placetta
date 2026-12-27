/** What stands beside a mark. The words are the app's own; whoever draws on a screen hands them in, and here they are loaded for a file. */
export const KINDS = 'undef unused twice ref gone again jump words noday left echo copy pattern typed short double text drift lookup inside hidden hiddenrow circle tie mm sametitle source note nopage comma font unbal booked self back round under pair who blank swing silent lost came moved rest row off week open two'.split(' ');
const SAME = { askew: 'mm', jumps: 'mm', slip: 'pattern' };
/** @param list the sentences in the order of KINDS */
export function sentence(m, list, lang = 'en') {
  const s = m.say ?? {}, day = iso => new Intl.DateTimeFormat(lang, { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00Z`)), fig = v => typeof v === 'number' ? new Intl.NumberFormat(lang, { maximumFractionDigits: 2 }).format(v) : v;
  if (m.k === 'weekday') return s.is; if (m.k === 'claim') return s.is; if (['total', 'change', 'hundred'].includes(m.k)) return `= ${s.is}`; if (m.k === 'party' || m.k === 'name') return `${s.was} ≠ ${s.is}`; if (m.k === 'laws') return `${s.a} ≠ ${s.b}`; if (m.k === 'night') return `${s.on ? `${day(s.on)}, ` : ''}${s.at}?`; if (m.k === 'day') return `${day(s.on)}?`; if (m.k === 'error') return s.v ?? s.is ?? '!'; if (m.k === 'words' && s.n == null) return `“${s.text}”?`; if (m.k === 'silent' && s.was != null) return `${list[KINDS.indexOf('silent')]}: ${s.was || '–'} → ${s.now || '–'}`;
  const i = KINDS.indexOf(SAME[m.k] ?? m.k), w = list[i]; if (i < 0 || !w) return m.k; const x = w.replace(/\{(\w+)\}/g, (_, k) => fig(s[k] ?? '')); return `${/^fr/.test(lang) ? x.replace(/\s+([,.:;?])/g, '\u00a0$1') : x}${['pattern', 'typed', 'short', 'drift', 'slip'].includes(m.k) && s.should && m.long ? ` (${s.should})` : ''}`;
}
/** The same for a file: every language is asked for when the first mark of it is written. */
const got = new Map(); export async function ready(lang) { const { tongue } = await import('../tongue.js'), l = tongue(lang); if (!got.has(lang)) got.set(lang, (await import(`../../web/words/${l}.js`)).default['pn.k'].split('|')); return got.get(lang); }
export const SAY_IN = (m, lang) => sentence({ ...m, long: true }, got.get(lang) ?? got.get('en') ?? [], lang);
