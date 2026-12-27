/**
 * Two versions of a document, held against each other word by word. It also finds what nobody told you: changes in the version that came back
 * which are not marked as changes.
 */
/** Where there are no spaces between words, every sign is one. */
const ONE = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Thai}', LET = `(?:(?![${ONE}])[\\p{L}\\p{N}\\p{M}])`, WORD = new RegExp(`${LET}+(?:[.,'’\\u00a0\\u202f-]${LET}+)*|[${ONE}]\\p{M}*|\\s+|[^\\s\\p{L}\\p{N}]`, 'gu');
const words = s => s.match(WORD) ?? [];
/** The longest common row of two lists, after Myers. @returns [[from a, from b, how many]] */
export function common(a, b, most = 4000) {
  let s = 0; while (s < a.length && s < b.length && a[s] === b[s]) s++; let e = 0; while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++; const A = a.slice(s, a.length - e), B = b.slice(s, b.length - e), out = s ? [[0, 0, s]] : [];
  if (A.length && B.length) { const N = A.length, M = B.length, max = Math.min(N + M, most), V = new Int32Array(2 * max + 2), T = []; let end = -1; outer: for (let D = 0; D <= max; D++) { T.push(V.slice(max - D, max + D + 1)); for (let k = -D; k <= D; k += 2) { let x = k === -D || k !== D && V[max + k - 1] < V[max + k + 1] ? V[max + k + 1] : V[max + k - 1] + 1, y = x - k; while (x < N && y < M && A[x] === B[y]) { x++; y++; } V[max + k] = x; if (x >= N && y >= M) { end = D; break outer; } } }
    if (end >= 0) { const runs = []; let x = N, y = M; for (let D = end; D > 0; D--) { const P = T[D], at = k => P[k + D] ?? -1, k = x - y, up = k === -D || k !== D && at(k - 1) < at(k + 1), pk = up ? k + 1 : k - 1, px = at(pk), py = px - pk, sx = up ? px : px + 1, sy = sx - k; if (x > sx) runs.push([sx, sy, x - sx]); x = px; y = py; } if (x > 0) runs.push([0, 0, x]); for (const [p, q, n] of runs.reverse()) out.push([p + s, q + s, n]); } }
  if (e) out.push([a.length - e, b.length - e, e]); return out;
}
/** What a paragraph is known by: its words, and its pairs of neighbours. Two paragraphs about the same thing share the words, the same paragraph shares the pairs. */
const face = t => { const w = words(t.toLowerCase()).filter(x => /[\p{L}\p{N}]/u.test(x)), one = new Set(w), two = new Set(); for (let i = 1; i < w.length; i++) two.add(`${w[i - 1]} ${w[i]}`); return { n: w.length, one, two }; }, share = (x, y) => { if (!x.size || !y.size) return x.size === y.size ? 1 : 0; let n = 0; const [s, l] = x.size < y.size ? [x, y] : [y, x]; for (const w of s) if (l.has(w)) n++; return 2 * n / (x.size + y.size); };
/** How much two paragraphs have in common, from 0 to 1. */
const alike = (x, y) => Math.max(x.n, y.n) > 2.6 * Math.min(x.n, y.n) + 4 ? 0 : x.n < 7 || y.n < 7 ? share(x.one, y.one) * .9 : .35 * share(x.one, y.one) + .65 * share(x.two, y.two);
/** The words that went and the words that came, in one paragraph: [{ a, b, was, now }] with places in the old text. */
export function inside(a, b) { const A = words(a), B = words(b), pa = [0], pb = [0]; for (const w of A) pa.push(pa.at(-1) + w.length); for (const w of B) pb.push(pb.at(-1) + w.length); const out = []; let i = 0, j = 0; const put = (x, y) => { if (x > i || y > j) out.push({ a: pa[i], b: pa[x], was: a.slice(pa[i], pa[x]), now: b.slice(pb[j], pb[y]), at: pb[j] }); }; for (const [x, y, n] of common(A, B)) { put(x, y); i = x + n; j = y + n; } put(A.length, B.length);
  // two changes with only a space or a small word between them are one to anybody who reads it
  const l = []; for (const c of out) { const p = l.at(-1); if (p && c.a - p.b <= 3 && /^[\s\p{P}]*$/u.test(a.slice(p.b, c.a))) { const mid = a.slice(p.b, c.a); p.was += mid + c.was; p.now += mid + c.now; p.b = c.b; } else l.push({ ...c }); } return l.filter(c => c.was.replace(/\s+/g, ' ') !== c.now.replace(/\s+/g, ' ')); }
/**
 * @param A @param B the paragraphs of the old and the new version, as texts
 * @returns [{ k: 'changed' | 'new' | 'gone' | 'moved', a, b, parts }] a and b are the paragraphs, null where there is none
 */
export function compare(A, B) {
  const n = s => s.replace(/\s+/g, ' ').trim(), a = A.map(n), b = B.map(n), to = new Map(), taken = new Set(), at = new Map(); b.forEach((t, j) => { if (t) at.set(t, [...at.get(t) ?? [], j]); });
  // the same words first: the ones that stand in the same order, then the rest
  for (const [x, y, k] of common(a, b)) for (let i = 0; i < k; i++) if (a[x + i]) { to.set(x + i, y + i); taken.add(y + i); } a.forEach((t, i) => { if (t && !to.has(i)) { const j = at.get(t)?.find(j => !taken.has(j)); if (j != null) { to.set(i, j); taken.add(j); } } });
  // then the ones that look alike, the closest pair first
  const old = a.map((t, i) => i).filter(i => a[i] && !to.has(i)), now = b.map((t, j) => j).filter(j => b[j] && !taken.has(j)), fa = new Map(old.map(i => [i, face(a[i])])), fb = new Map(now.map(j => [j, face(b[j])])), l = []; for (const i of old) for (const j of now) { if (old.length * now.length > 4e6 && Math.abs(i / a.length - j / b.length) > .05) continue; const v = alike(fa.get(i), fb.get(j)); if (v > .4) l.push([v - Math.abs(i / a.length - j / b.length) * .1, i, j]); } for (const [, i, j] of l.sort((x, y) => y[0] - x[0])) if (!to.has(i) && !taken.has(j)) { to.set(i, j); taken.add(j); }
  // what kept its order stayed where it was. Everything else was moved: as little text as possible.
  const P = [...to].sort((x, y) => x[0] - y[0]), W = P.map(([i]) => a[i].length + 1), T = new Float64Array(b.length + 1), who = new Int32Array(b.length + 1).fill(-1), up = []; P.forEach(([, j], k) => { let s = 0, w = -1; for (let q = j; q > 0; q -= q & -q) if (T[q] > s) { s = T[q]; w = who[q]; } up.push(w); s += W[k]; for (let q = j + 1; q <= b.length; q += q & -q) if (s > T[q]) { T[q] = s; who[q] = k; } }); let k = -1, s = 0; for (let q = b.length; q > 0; q -= q & -q) if (T[q] > s) { s = T[q]; k = who[q]; } const stay = new Set(); while (k >= 0) { stay.add(k); k = up[k]; }
  const out = []; P.forEach(([i, j], k) => { const parts = a[i] === b[j] ? [] : inside(A[i], B[j]); if (!stay.has(k)) out.push({ k: 'moved', a: i, b: j, parts }); else if (parts.length) out.push({ k: 'changed', a: i, b: j, parts }); }); a.forEach((t, i) => { if (t && !to.has(i)) out.push({ k: 'gone', a: i, b: null, parts: [] }); }); b.forEach((t, j) => { if (t && !taken.has(j)) out.push({ k: 'new', a: null, b: j, parts: [] }); }); const back = new Map([...to]); const spot = c => { if (c.b != null) return c.b; for (let i = c.a - 1; i >= 0; i--) if (back.has(i)) return back.get(i) + .5; return -.5; }; return out.sort((x, y) => spot(x) - spot(y));
}
/** Which changes matter: a number, a date, "not", "shall" against "may". The rest is wording. */
export const heavy = c => { const s = `${c.was} ¦ ${c.now}`; return /\d/.test(s) || /\b(?:not|no|never|shall|must|may|will|only|unless|except|without|sole|exclusive|unlimited|nicht|kein\w*|muss|darf|nur|außer|ohne|unbeschränkt|ne|pas|jamais|doit|peut|sauf|sans|seul|no|nunca|debe|puede|salvo|sin|solo|non|mai|deve|può|senza|niet|geen|moet|mag|tenzij|zonder)\b/i.test(s) ? 3 : /\p{L}{3}/u.test(s.replace('¦', '')) ? 2 : 1; };
/** The text as it was before the changes that are marked in it, and as it is after them. From the raw XML of a Word file. */
export const undone = xml => xml.replace(/<((?:\w+:)?)(ins|moveTo)\b(?:[^>"]|"[^"]*")*(?<!\/)>[\s\S]*?<\/\1\2>/g, '').replace(/<\/?(?:\w+:)?(?:del|moveFrom)\b(?:[^>"]|"[^"]*")*>/g, '').replace(/<(\/?)((?:\w+:)?)delText\b/g, '<$1$2t');
