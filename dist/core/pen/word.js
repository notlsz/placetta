import { unent } from '../pages.js';
import { attr, wordy } from '../doc/office.js';
import { zip } from '../zip.js';
/**
 * A Word file, read so that a remark can go back to the very letter it is about. The file stays as it is: remarks go in as comments in the
 * margin and corrections as tracked changes, so whoever wrote it can take or leave each one in Word.
 */
const TAG = /<(\/?)([\w.-]+:)?([\w.-]+)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<[?!][^>]*>/g;
const X = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '');

/** @param z an unpacked .docx  @returns { kind, paras: [{ text, label, level, table, bits }], xml, file } */
export function openWord(z) {
  const { file, style, count } = wordy(z), xml = z.text(file), P = [], stack = []; let p = null, run = null, tables = 0, away = 0, pr = 0, t = null, fall = 0; const re = new RegExp(TAG); let cell = null; const spots = [];
  for (let m; (m = re.exec(xml));) {
    const n = m[3]; if (!n) continue; const open = !m[1], self = !!m[5], a = m[4], x0 = m.index, x1 = re.lastIndex;
    if (n === 'Fallback') { if (!self) fall += open ? 1 : -1; continue; } if (fall) continue; if (n === 'del' || n === 'moveFrom') { if (!self && !pr) away += open ? 1 : -1; continue; }
    if (n === 'p') { if (open) { stack.push([p, run, pr]); p = { text: '', bits: [], x0, table: tables > 0, cell: cell && { ...cell }, lvl: -1, num: null, style: '' }; run = null; pr = 0; if (self) { ({ 0: p } = stack.pop()); } } else if (p) { p.x1 = x1; const { lvl, num } = p, l = num?.id && num.id !== '0' ? count(num.id, num.level ?? 0) : ''; P.push(Object.assign(p, { label: /^\s*- $/.test(l) ? '' : l.trim(), bullet: /^\s*- $/.test(l), level: lvl })); const s = stack.pop(); [p, run, pr] = s; } continue; }
    if (n === 'tbl') { if (!self) { tables += open ? 1 : -1; if (open) { spots.push(cell); cell = { t: (cell?.t ?? -1) + 1, r: -1, c: -1 }; } else cell = spots.pop(); } continue; } if (n === 'tr' && open && cell) { cell.r++; cell.c = -1; continue; } if (n === 'tc' && open && cell) { cell.c++; continue; }
    if (!p) continue; if (n === 'pPr') { if (!self) pr += open ? 1 : -1; continue; }
    if (pr) { if (!open) continue; if (n === 'pStyle') { const s = style.get(p.style = attr(a, 'val') ?? ''); if (s) { if (s.level != null) p.lvl = s.level; if (s.num) p.num ??= { ...s.num }; } } else if (n === 'outlineLvl') p.lvl = +attr(a, 'val'); else if (n === 'ilvl') p.num = { ...p.num, level: +attr(a, 'val') }; else if (n === 'numId') p.num = { ...p.num, id: attr(a, 'val') }; continue; }
    if (n === 'r') { if (open && !self) run = { r0: x0, open: m[0], pr: '', first: p.bits.length }; else if (!open && run) { for (let i = run.first; i < p.bits.length; i++) p.bits[i].r1 = x1; run = null; } continue; }
    if (n === 'rPr' && run && !run.pr) { if (open && !self) { const e = xml.indexOf(`</${m[2] ?? ''}rPr>`, x1); if (e > 0) { run.pr = xml.slice(x0, e + `</${m[2] ?? ''}rPr>`.length); re.lastIndex = e + `</${m[2] ?? ''}rPr>`.length; run.after = re.lastIndex; } } else if (self) run.pr = m[0]; continue; }
    if (away || !run) continue; const put = (s, kind, x) => { p.bits.push({ a: p.text.length, b: p.text.length + s.length, kind, run, ...x }); p.text += s; };
    if (n === 't') { if (open && !self) t = { x0, x1, tag: m[0] }; else if (t) { put(unent(xml.slice(t.x1, x0)), 't', { x0: t.x0, x1, in0: t.x1, in1: x0, tag: t.tag }); t = null; } } else if (open && (n === 'tab' || n === 'br' || n === 'cr' || n === 'noBreakHyphen' || n === 'sym')) put({ tab: '\t', noBreakHyphen: '-', sym: '•' }[n] ?? '\n', n, { x0, x1: self ? x1 : x1 });
  }
  // the ones inside of others, such as a text box, close first; people read them where they begin
  P.sort((a, b) => a.x0 - b.x0); return { kind: 'doc', paras: P, xml, file, z };
}
/** Where a letter of a piece of text stands in the raw file: "&amp;" is five there and one here. */
const raw = (s, k) => { let i = 0; for (let n = 0; n < k && i < s.length; n++) { const m = /^&(?:#x?[\da-f]+|\w+);/i.exec(s.slice(i, i + 12)); if (m) { i += m[0].length; n += unent(m[0]).length - 1; } else i++; } return i; };

/**
 * @param d what openWord gave back
 * @param notes [{ p, a, b, text, fix }] what to write in the margin, and what to put in its place, if there is only one right answer
 * @returns the whole file again, as a Blob
 */
export async function markWord(d, notes, { author = 'Meg', now = new Date() } = {}) {
  const { xml, z, file } = d, W = /<([\w.-]+:)document[\s>]/.exec(xml)?.[1] ?? 'w:', cuts = [], when = now.toISOString().replace(/\.\d+Z$/, 'Z'), dir = file.slice(0, file.lastIndexOf('/') + 1), relfile = `${dir}_rels/${file.slice(dir.length)}.rels`, rels = z.text(relfile), had = /<(?:\w+:)?Relationship\s[^>]*Type="[^"]*\/comments"[^>]*>/.exec(rels), cfile = had ? (t => t[0] === '/' ? t.slice(1) : dir + t)(attr(had[0], 'Target')) : `${dir}comments.xml`, before = z.text(cfile);
  let id = Math.max(0, ...[...`${xml}${before}`.matchAll(/\b[\w.-]+:id="(\d+)"/g)].map(m => +m[1]).filter(n => n < 1e6)) + 1; const said = [];
  const spaced = tag => /xml:space/.test(tag) ? tag : tag.replace(/>$/, ' xml:space="preserve">'), kept = new Set(), keep = q => { if (!kept.has(q.x0) && spaced(q.tag) !== q.tag) cuts.push({ at: q.x0, del: q.tag.length, ins: spaced(q.tag), o: 0 }); kept.add(q.x0); };
  /** Puts something between two letters. */
  const between = (P, at, ins, o, end) => {
    const l = P.bits.filter(q => q.kind === 't' || q.b > q.a); if (!l.length) { const i = xml.lastIndexOf('<', P.x1 - 2); cuts.push({ at: i, del: 0, ins, o }); return; }
    let i = end ? l.findLastIndex(q => q.a < at) : l.findIndex(q => q.b > at); if (i < 0) i = end ? 0 : l.length - 1; const q = l[i];
    if (at <= q.a && (i === 0 || l[i - 1].run !== q.run)) cuts.push({ at: q.run.r0, del: 0, ins, o }); else if (at >= q.b && (i === l.length - 1 || l[i + 1].run !== q.run)) cuts.push({ at: q.r1, del: 0, ins, o });
    else if (at <= q.a || at >= q.b) cuts.push({ at: at <= q.a ? q.x0 : q.x1, del: 0, ins: `</${W}r>${ins}${q.run.open}${q.run.pr}`, o }); else { keep(q); cuts.push({ at: q.in0 + raw(xml.slice(q.in0, q.in1), at - q.a), del: 0, ins: `</${W}t></${W}r>${ins}${q.run.open}${q.run.pr}<${W}t xml:space="preserve">`, o }); }
  };
  for (const n of notes) {
    const P = d.paras[n.p]; if (!P) continue; const a = Math.max(0, Math.min(n.a, P.text.length)), b = Math.max(a, Math.min(n.b, P.text.length)), c = id++; said.push([c, n.text]); between(P, a, `<${W}commentRangeStart ${W}id="${c}"/>`, 2, false);
    if (n.fix != null && b > a) { let first = true; for (const q of P.bits) { if (q.kind !== 't' || q.b <= a || q.a >= b) continue; keep(q); const s = xml.slice(q.in0, q.in1), u = raw(s, Math.max(0, a - q.a)), v = raw(s, Math.min(q.b, b) - q.a), who = () => `${W}id="${id++}" ${W}author="${X(author)}" ${W}date="${when}"`; cuts.push({ at: q.in0 + u, del: v - u, o: 3, ins: `</${W}t></${W}r><${W}del ${who()}>${q.run.open}${q.run.pr}<${W}delText xml:space="preserve">${s.slice(u, v)}</${W}delText></${W}r></${W}del>${first && n.fix ? `<${W}ins ${who()}>${q.run.open}${q.run.pr}<${W}t xml:space="preserve">${X(n.fix)}</${W}t></${W}r></${W}ins>` : ''}${q.run.open}${q.run.pr}<${W}t xml:space="preserve">` }); first = false; } }
    between(P, b, `<${W}commentRangeEnd ${W}id="${c}"/><${W}r><${W}commentReference ${W}id="${c}"/></${W}r>`, 4, true);
  }
  let out = '', at = 0; for (const c of cuts.sort((x, y) => x.at - y.at || x.o - y.o)) { if (c.at < at) continue; out += xml.slice(at, c.at) + c.ins; at = c.at + c.del; } out += xml.slice(at);
  const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', one = ([c, s]) => `<w:comment ${before ? `${ns} ` : ''}w:id="${c}" w:author="${X(author)}" w:date="${when}" w:initials="M">${String(s).split('\n').map(l => `<w:p><w:r><w:t xml:space="preserve">${X(l)}</w:t></w:r></w:p>`).join('')}</w:comment>`, list = said.map(one).join('');
  const comments = before ? before.replace(/<\/([\w.-]+:)?comments>\s*$/, m => list + m) : `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:comments ${ns}>${list}</w:comments>`, types = z.text('[Content_Types].xml');
  const swap = new Map([[file, out], [cfile, comments]]); if (!had) { swap.set(relfile, (rels || '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>').replace(/<\/((?:\w+:)?)Relationships>/, (m, x) => `<${x}Relationship Id="rIdMeg1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>${m}`)); swap.set('[Content_Types].xml', types.replace(/<\/((?:\w+:)?)Types>/, (m, x) => `<${x}Override PartName="/${cfile}" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>${m}`)); }
  return zip([...new Set([...z.names, ...swap.keys()])].filter(n => !n.endsWith('/')).map(n => [n, swap.get(n) ?? z.bytes(n)]), now);
}
