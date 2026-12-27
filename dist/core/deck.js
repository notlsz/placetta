/**
 * Slides are plain text: one slide after another, with --- between them. The layout follows from what is on the slide.
 *
 *   # Title          the headline of the slide
 *   Text, - points   the body                    ![what](address)   a picture on the right
 *   ## 42% | of what one or more big figures      > words            something someone said, with "— who" under it
 *   | a | b |        a table                      Notes: words       only the speaker sees these
 *   Chart: bars      above a table: draws it instead, as bars, stack, line or pie. It stays a real chart in PowerPoint.
 *   Color: sky       on the first slide, for all of them
 */
export const TONES = { sky: ['#2f9bff', '#eaf5ff'], sun: ['#ffc61a', '#fff7dd'], leaf: ['#2cc069', '#e6f8ec'], rose: ['#ff6fae', '#ffeaf3'], iris: ['#7a5cff', '#efebff'], clay: ['#ff7a2f', '#fff0e6'], reef: ['#12b5b0', '#e2f7f6'], ink: ['#111418', '#f0f3f6'] };
const FIGURE = /^[~<>≈+-]?[$€£¥₩]?[\d.,]+\s*(%|×|x|k|m|bn|b|h|s|ms)?$/i;
/** Between slides there is a line of ---. If somebody forgot, every new headline starts one. */
function apart(text) {
  const t = String(text ?? '').replace(/\r/g, ''), tidy = a => a.map(s => s.trim()).filter(Boolean), a = tidy(t.split(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/m)); if (a.length > 1) return a;
  for (const h of ['#', '##']) { const b = tidy(t.split(new RegExp(`^(?=${h}\\s)`, 'm'))).reduce((o, s) => { const w = s.split('\n')[0].replace(/^#+\s+/, ''); if (o.length && h === '##' && (w.includes('|') || FIGURE.test(w))) o[o.length - 1] += `\n${s}`; else o.push(s); return o; }, []); if (b.length > 1) return b; } return a;
}
/** The same, from a list: [{ title, body, notes }]. Plain lines become points. */
export const fromSlides = list => list.map(s => { const lines = String(s.body ?? '').replace(/\\n/g, '\n').split('\n').map(l => l.trim()).filter(Boolean), plain = lines.length > 1 && !lines.some(l => /^([-*•>|#!]|\d+[.)]|colou?r:|chart:|notes?:)/i.test(l)); return [`# ${String(s.title ?? '').replace(/^#+\s*/, '')}`, ...lines.map(l => plain ? `- ${l}` : l), s.notes && `Notes: ${s.notes}`].filter(Boolean).join('\n'); }).join('\n\n---\n\n');
export function slides(text) {
  let color = 'sky'; const parts = apart(text);
  const list = parts.map((src, n) => {
    const s = { title: '', text: [], points: [], figures: [], table: null, chart: '', quote: null, image: null, notes: '' }; let inNotes = false;
    for (const l of src.split('\n')) {
      const x = l.trim(); if (!x) { continue; } if (inNotes) { s.notes += ` ${x}`; continue; } let m;
      if ((m = /^colou?r:\s*(\w+)/i.exec(x)) && TONES[m[1].toLowerCase()]) { color = m[1].toLowerCase(); continue; } if ((m = /^chart:\s*(bars?|columns?|stack(?:ed)?|lines?|pie|doughnut)\b/i.exec(x))) { s.chart = { b: 'bars', c: 'bars', s: 'stack', l: 'line', p: 'pie', d: 'pie' }[m[1][0].toLowerCase()]; continue; } if ((m = /^notes?:\s*(.*)$/i.exec(x))) { inNotes = true; s.notes = m[1]; continue; }
      if ((m = /^#\s+(.+)$/.exec(x)) && !s.title) s.title = m[1]; else if ((m = /^##+\s+(.+)$/.exec(x))) { const [a, ...b] = m[1].split('|'); if (b.length || FIGURE.test(a.trim())) s.figures.push({ n: a.trim(), of: b.join('|').trim() }); else if (!s.title) s.title = m[1]; else s.text.push(`**${m[1]}**`); }
      else if ((m = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(x))) s.image = { alt: m[1], src: m[2] }; else if ((m = /^>\s?(.*)$/.exec(x))) { s.quote ??= { words: '', who: '' }; const w = /^[—–-]{1,2}\s*(.+)$/.exec(m[1]); if (w && s.quote.words) s.quote.who = w[1]; else s.quote.words += `${s.quote.words ? ' ' : ''}${m[1]}`; }
      else if (s.quote && !s.quote.who && (m = /^[—–]\s*(.+)$/.exec(x))) s.quote.who = m[1]; else if (/^\|.*\|$/.test(x)) { if (!/^\|[\s:|-]+\|$/.test(x)) (s.table ??= []).push(x.slice(1, -1).split('|').map(c => c.trim())); } else if ((m = /^(?:[-*•]|\d+[.)])\s+(.+)$/.exec(x))) s.points.push(m[1]); else s.text.push(x);
    }
    s.notes = s.notes.trim(); const bare = !s.points.length && !s.figures.length && !s.table && !s.quote; s.kind = n === 0 && bare ? 'cover' : s.quote ? 'quote' : s.figures.length ? 'figures' : s.table ? 'table' : bare && !s.image && s.text.join('').length < 90 ? 'section' : 'body'; return s;
  }); return { color, tone: TONES[color], list };
}
/** **bold**, *italic*, `code` and [links](address) as runs of plain text. */
export function runs(text) { const out = []; let i = 0; for (const m of String(text).matchAll(/\*\*(.+?)\*\*(?!\*)|__(.+?)__|\*([^*\s][^*]*?)\*|(?<![\w])_([^_]+?)_(?![\w])|`([^`]+)`|\[([^\]]+)\]\((https?:[^)\s]+|mailto:[^)\s]+)\)/g)) { if (m.index > i) out.push({ t: text.slice(i, m.index) }); const b = m[1] ?? m[2], e = m[3] ?? m[4]; if (b) for (const r of runs(b)) out.push({ ...r, b: true }); else if (e) out.push({ t: e, i: true }); else if (m[5]) out.push({ t: m[5], code: true }); else out.push({ t: m[6], href: m[7] }); i = m.index + m[0].length; } if (i < text.length) out.push({ t: text.slice(i) }); return out; }
export const bare = text => runs(text).map(r => r.t).join('');
