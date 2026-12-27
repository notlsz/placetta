import DATA from './clauses.data.js';
/**
 * What is in a contract: which of 33 kinds of clauses it has, and the sentence that says so. She learned this from 408 real contracts in which
 * lawyers had marked them, the CUAD collection of The Atticus Project, and was tested on 102 others. It is a list of words and pairs of words
 * with a weight for each kind of clause, nothing more, so a hundred pages take a few hundredths of a second and nothing leaves the computer.
 */
const SHORT = /(?:\b(?:Inc|Corp|Ltd|Co|No|Nos|Sec|Art|St|Mr|Mrs|Ms|Dr|vs|etc|al|seq|approx|incl|Bros|Jr|Sr|cf|Ph|Attn|Tel|Fax|Rev|Reg|Dept)|\b[A-Za-z]|\be\.g|\bi\.e|\bU\.S|\bU\.K|\bD\.C|\bN\.A|\bS\.A|\ba\.m|\bp\.m|\b\d{1,2})\.$/;
/** Where one sentence ends and the next begins. @returns [[from, to]] */
export function sentences(s) {
  const out = []; let a = 0; const put = b => { while (a < b && /\s/.test(s[a])) a++; let e = b; while (e > a && /\s/.test(s[e - 1])) e--; if (e - a > 2) out.push([a, e]); a = b; };
  for (const m of s.matchAll(/\n\s*\n|[.?!;][”"’')\]]*(?=\s+["“'(\[]*[A-Z0-9(])/g)) { const b = m.index + m[0].length; if (m[0][0] !== '\n' && (b - a < 25 && m[0][0] === '.' || m[0][0] === '.' && SHORT.test(s.slice(Math.max(a, m.index - 9), m.index + 1)) || m[0][0] === ';' && b - a < 160)) continue; put(b); }
  put(s.length); return out;
}
/** The words of a sentence as the list knows them: small letters, every number a 0. */
export const words = s => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\d[\d.,]*/g, ' 0 ').match(/[a-z]+(?:'[a-z]+)?|0|%|\$/g) ?? [];
export const grams = w => { const out = new Set(); for (let i = 0; i < w.length; i++) { out.add(w[i]); if (i + 1 < w.length) out.add(`${w[i]} ${w[i + 1]}`); if (i + 2 < w.length) out.add(`${w[i]} ${w[i + 1]} ${w[i + 2]}`); } return out; };
let list = null; function open() { if (list) return list; const W = new Map(); for (const l of DATA.list.split('\n')) { const i = l.indexOf('\t'); W.set(l.slice(0, i), l.slice(i + 1).split(' ').map(x => { const k = x.indexOf(':'); return [+x.slice(0, k), +x.slice(k + 1) / DATA.scale]; })); } return list = W; }
export const KINDS = DATA.kinds;
/** How much each kind of clause is in one sentence, as numbers above or below its own line. */
export function weigh(s) { const W = open(), out = Float64Array.from(DATA.base), g = grams(words(s)), n = Math.sqrt(g.size) || 1; for (const x of g) for (const [k, w] of W.get(x) ?? []) out[k] += w / n; return out; }
/**
 * @param P the paragraphs, [{ text }]
 * @returns a list, one for each kind of clause that is there: { kind, p, a, b, sure } with the best sentence first, and up to three of them in `more`
 */
export function clauses(P) {
  const best = KINDS.map(() => []); P.forEach((x, p) => { for (const [a, b] of sentences(x.text)) { if (b - a < 25) continue; const v = weigh(x.text.slice(a, b)); v.forEach((s, k) => { if (s > DATA.line[k]) best[k].push({ p, a, b, sure: s - DATA.line[k] }); }); } });
  return best.flatMap((l, k) => { if (!l.length) return []; l.sort((a, b) => b.sure - a.sure); return [{ kind: KINDS[k], ...l[0], more: l.slice(1, 3) }]; });
}
