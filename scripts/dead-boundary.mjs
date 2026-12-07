/* A \b that a letter outside ASCII never meets (LESSONS 2026-12-06 "a \b beside 身份证号, über or até never matched").
   In JavaScript \b is the edge of [A-Za-z0-9_], with or without the u flag: beside 中, é or ж it holds only where the
   other side is an ASCII letter or digit, so an alternative that starts or ends with such a letter next to a \b is dead
   in any ordinary text. deadBoundaries(source) lists those alternatives in one regular expression's source. */
const isW = (c) => /^[A-Za-z0-9_]$/.test(c);
const isFar = (c) => /^\p{L}$/u.test(c) && !isW(c);
// the group that closes at i (src[i] === ")"): its open index; and the one opening at i: its close index
function close(src, i) { let d = 0; for (let k = i; k < src.length; k++) { const c = src[k]; if (c === "\\") { k++; continue; } if (c === "[") { while (k < src.length && src[k] !== "]") { if (src[k] === "\\") k++; k++; } continue; } if (c === "(") d++; else if (c === ")" && --d === 0) return k; } return -1; }
function open(src, j) { let d = 0; for (let k = j; k >= 0; k--) { const c = src[k]; if (k > 0 && src[k - 1] === "\\" && (k < 2 || src[k - 2] !== "\\")) continue; if (c === ")") d++; else if (c === "(" && --d === 0) return k; } return -1; }
function alts(body) { const out = []; let d = 0, s = 0; for (let k = 0; k < body.length; k++) { const c = body[k]; if (c === "\\") { k++; continue; } if (c === "[") { while (k < body.length && body[k] !== "]") { if (body[k] === "\\") k++; k++; } continue; } if (c === "(") d++; else if (c === ")") d--; else if (c === "|" && d === 0) { out.push(body.slice(s, k)); s = k + 1; } } out.push(body.slice(s)); return out; }
const groupBody = (src, o, c) => { let b = src.slice(o + 1, c); const m = /^\?(?::|<?[=!]|<[A-Za-z]\w*>)/.exec(b); return m ? (m[0].includes("=") || m[0].includes("!") ? null : b.slice(m[0].length)) : b; };
const classEnd = (s, i) => { for (let k = i + 1; k < s.length; k++) { if (s[k] === "\\") { k++; continue; } if (s[k] === "]") return k; } return -1; };
// a class that lists a letter outside ASCII (not negated, not a range): that letter can't stand by a \b
const farClass = (body) => !body.startsWith("^") && [...body.replace(/\\./g, "")].some((c, k, a) => isFar(c) && a[k - 1] !== "-" && a[k + 1] !== "-");
/** The alternatives starting (side "start") or ending ("end") with a letter outside ASCII. */
function far(piece, side) {
  if (!piece) return [];
  if (side === "start") {
    if (piece[0] === "(") { const c = close(piece, 0); if (c < 0 || /^[?*{]/.test(piece[c + 1] ?? "")) return []; const b = groupBody(piece, 0, c); return b == null ? [] : alts(b).flatMap((a) => far(a, side)); }
    if (piece[0] === "[") { const e = classEnd(piece, 0); return e > 0 && !/^[?*{]/.test(piece[e + 1] ?? "") && farClass(piece.slice(1, e)) ? [piece] : []; }
    return isFar(piece[0]) && !/^[?*{]/.test(piece[1] ?? "") ? [piece] : [];
  }
  const L = piece.length - 1;
  if (piece[L] === ")" && piece[L - 1] !== "\\") { const o = open(piece, L); if (o < 0) return []; const b = groupBody(piece, o, L); return b == null ? [] : alts(b).flatMap((a) => far(a, side)); }
  if (piece[L] === "]" && piece[L - 1] !== "\\") { const o = piece.lastIndexOf("[", L); return o >= 0 && farClass(piece.slice(o + 1, L)) ? [piece] : []; }
  return isFar(piece[L]) && piece[L - 1] !== "\\" ? [piece] : [];
}
export function deadBoundaries(src) {
  const bad = new Set();
  for (let i = 0; i < src.length; i++) {
    if (src[i] !== "\\") continue;
    if (src[i + 1] !== "b") { i++; continue; }
    if (i > 0 && src[i - 1] === "\\" ) continue;
    // after: the alternatives that start right after this \b
    const after = src.slice(i + 2);
    for (const a of far(after[0] === "(" ? after.slice(0, close(after, 0) + 1) : after.slice(0, 1), "start")) bad.add(a);
    // before: the alternatives that end right before it
    let before = src.slice(0, i);
    // an optional letter or class just before (the "s?" of "caf[eé]s?\b") may match nothing: what comes before it then
    const opt = /(?:\[(?:\\.|[^\]])*\]|\\?[^\\()|])[?*]$/.exec(before);
    if (opt) before = before.slice(0, before.length - opt[0].length);
    const piece = before.endsWith(")") ? before.slice(open(before, before.length - 1)) : before.slice(-1);
    for (const a of far(piece, "end")) bad.add(a);
  }
  return [...bad];
}
