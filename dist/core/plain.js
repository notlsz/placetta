import { runs } from './deck.js';
import { clip } from './util.js';
/**
 * What a message is when there are only words: in WhatsApp, LINE, Telegram, Signal or iMessage. Buttons become a question, choices get
 * a number, and whatever she has made becomes its name and a link.
 */
/** Markdown reads badly where nothing renders it. */
export const plain = text => String(text ?? '').replace(/^#{1,6}\s+/gm, '').replace(/^\s*[-*•]\s+/gm, '• ').replace(/^\|?[\s:|-]+\|[\s:|-]*$/gm, '').replace(/^\|(.+)\|\s*$/gm, (_, l) => l.split('|').map(s => s.trim()).filter(Boolean).join(', ')).split('\n').map(l => runs(l).map(r => r.href ? r.href.replace(/^mailto:/, '') === r.t || r.href === r.t ? r.t : `${r.t} (${r.href.replace(/^mailto:/, '')})` : r.t).join('')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
/** Long answers go out in a few pieces, cut where a paragraph ends. */
export function pieces(text, most = 3500, n = 4) { const out = []; let s = String(text).trim(); while (s.length > most && out.length < n - 1) { const p = s.slice(0, most), at = Math.max(p.lastIndexOf('\n\n'), p.lastIndexOf('\n') > most / 2 ? p.lastIndexOf('\n') : -1, /[^]*[.!?。！？]\s/.exec(p)?.[0].length > most / 2 ? /[^]*[.!?。！？]\s/.exec(p)[0].length : -1), k = at > 200 ? at : most; out.push(s.slice(0, k).trim()); s = s.slice(k).trim(); } if (s) out.push(clip(s, most)); return out; }
/**
 * @param o.t (key, values) => a line in their language @param o.get (kind, id) => a record
 * @param o.page (made) => where it can be looked at, or nothing @param o.when (time) => a day and an hour in their words
 * @param o.poll (talk) => the link where others tap what suits them, or nothing @param o.leave () => where the year's leave can be seen
 */
export function asText(m, { t, get, page = () => '', when = String, poll = () => '', leave = () => '' }) {
  const out = [plain(m.text)]; for (const k of m.cards ?? []) {
    if (k.type === 'approval') { const a = get('approvals', k.ref); if (a?.state !== 'waiting') continue; out.push([a.title, ...(a.lines ?? []).filter(l => l?.v).map(l => l.v), a.body && `\n${clip(a.body, 1500)}\n`, `${t('q.yes')} / ${t('q.no')}`].filter(Boolean).join('\n')); }
    else if (k.type === 'ask') out.push([k.question, ...(k.choices ?? []).map((c, i) => `${i + 1}) ${c}`)].join('\n'));
    else if (k.type === 'made') { const d = get('made', k.ref); if (d) out.push([d.title, page(d)].filter(Boolean).join('\n')); }
    else if (k.type === 'offer') out.push([k.title, k.why].filter(Boolean).join('\n'));
    else if (k.type === 'picks') out.push([k.title, ...(k.items ?? []).slice(0, 8).map((x, i) => [`${i + 1}) ${x.title}${x.price ? `, ${x.price}` : ''}`, x.note, x.url].filter(Boolean).join('\n'))].filter(Boolean).join('\n\n'));
    else if (k.type === 'friend') { const f = get('talks', k.ref); if (f?.type === 'poll' && f.state === 'open') out.push([t('i.text', { what: f.what || t(`q.w.${f.kind}`) }), ...f.slots.map((s, i) => `${i + 1}) ${when(s)}`), poll(f)].filter(Boolean).join('\n')); }
    else if (k.type === 'leave') out.push(leave());
    else if (k.type === 'brief') out.push([k.headline, ...(k.needs ?? []).map(n => `• ${n.title}`)].filter(Boolean).join('\n'));
  }
  return out.filter(Boolean).join('\n\n').trim();
}
/** "2" after a list of choices is the second one. */
export function chosen(text, last) { const n = /^\s*([1-9])[.)]?\s*$/.exec(text)?.[1], k = n && last?.cards?.find(k => k.type === 'ask' && k.choices?.length || k.type === 'picks'), x = k && (k.type === 'ask' ? k.choices[n - 1] : k.items[n - 1]?.title); return x || text; }
