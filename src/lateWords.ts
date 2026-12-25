/* A long pattern that costs what the text needs, not what the pattern weighs.

   V8 turns a pattern into code the first time it runs and again the second time. A list of grocery words in thirty
   languages (11,600 letters) takes 21 ms of that to answer one question, the injection rules 40 ms, and Supabase gives
   an instance of a function 2 seconds of processor time in all (docs/LESSONS.md, 2026-12-24). Nearly all of it is spent
   on words that aren't in the text.

   late(source, flags) is a RegExp in every way (test, exec, replace, match, source, flags) that first drops the parts
   that can't match this text and compiles what is left. "Can't match" is read from the pattern itself: a side of an "or"
   that always contains "sklep" can't match a text without it. So the answer is the same one, always
   (scripts/late-words-test.ts proves it on 60,000 patterns made at random, on every pattern this is used for against
   thousands of texts, and on the whole of Unicode for letters that are equal in both cases).

   For a pattern run a few times in a process. One run on hundreds of short texts is better compiled once. No imports:
   the filer's image and the browser's app both carry this file. */

/** A letter and its other case are one letter here, whatever pair Unicode makes of them (ß and ẞ, σ and ς, k and K). */
export const plainCase = (s: string) => s.toLowerCase().toUpperCase();

/** One side of an "or", as where it is in the pattern, and the most telling word written plainly in it, which every match
 *  of it holds ("" when it has none: it may match anything). */
type Side = { from: number; to: number; word: string };
/** What is left of a side, or of an "or", for one text; on: whether it can still match. */
type Left = { on: boolean; src: string };

const BACKSLASH = 0x5c, OPEN = 0x28, SHUT = 0x29, CLASS = 0x5b, END_CLASS = 0x5d, OR = 0x7c, BRACE = 0x7b, END_BRACE = 0x7d, MAYBE = 0x3f, ANY = 0x2a, MORE = 0x2b, DOT = 0x2e, START = 0x5e, FINISH = 0x24;
const COUNTED = /\{(\d+)(?:,\d*)?\}/y, OPENING = /\((?:\?(?::|=|!|<=|<!|<[^>]*>))?/y;

/** Reads one pattern, a part at a time and only as far as it is asked. */
class Reader {
  private seen = new Map<number, Side[]>();
  private s: string;
  constructor(source: string) { this.s = source; }

  /** Past an escape: \b, \d, \., \p{L}, \u4e00, \u{1f9cb}, \x41, \cA, \k<name>, \12. */
  private escape(i: number): number {
    const s = this.s, c = s[i + 1];
    if ((c === "p" || c === "P" || c === "u") && s[i + 2] === "{") return s.indexOf("}", i) + 1 || i + 2;
    if (c === "u") return i + 6;
    if (c === "x") return i + 4;
    if (c === "c") return i + 3;
    if (c === "k") return s.indexOf(">", i) + 1 || i + 2;
    if (c >= "1" && c <= "9") { let k = i + 2; while (s[k] >= "0" && s[k] <= "9") k++; return k; }
    return i + 2;
  }
  /** Past a [class]. */
  private class(i: number): number {
    for (let k = i + 1; k < this.s.length; k++) { const c = this.s.charCodeAt(k); if (c === BACKSLASH) k++; else if (c === END_CLASS) return k + 1; }
    return this.s.length;
  }
  /** Past the group that opens here. */
  private group(i: number): number {
    for (let k = i + 1, deep = 1; k < this.s.length;) {
      const c = this.s.charCodeAt(k);
      if (c === BACKSLASH) k = this.escape(k); else if (c === CLASS) k = this.class(k);
      else { k++; if (c === OPEN) deep++; else if (c === SHUT && !--deep) return k; }
    }
    return this.s.length;
  }
  /** What counts the part before here ("", "?", "+", "{2,3}?"), and whether none of it is enough. */
  private count(i: number): { quant: string; none: boolean } {
    const c = this.s.charCodeAt(i); let to = i, none = false;
    if (c === MAYBE || c === ANY) { to++; none = true; } else if (c === MORE) to++;
    else if (c === BRACE) { COUNTED.lastIndex = i; const m = COUNTED.exec(this.s); if (m) { to += m[0].length; none = Number(m[1]) === 0; } }
    if (to > i && this.s.charCodeAt(to) === MAYBE) to++;
    return { quant: this.s.slice(i, to), none };
  }

  /** The sides of the "or" written between two places, each with its plainest word. */
  sides(from: number, to: number): Side[] {
    const had = this.seen.get(from);
    if (had) return had;
    const s = this.s, out: Side[] = [];
    let start = from, run = -1, best = "", most = 1;   // one Latin letter alone tells nothing
    const end = (k: number) => {
      if (run >= 0 && k > run) { let w = 0; for (let j = run; j < k; j++) w += s.charCodeAt(j) > 0x24f ? 2 : 1; if (w > most) { most = w; best = s.slice(run, k); } }
      run = -1;
    };
    for (let i = from; i <= to;) {
      const c = i < to ? s.charCodeAt(i) : OR;
      if (c === OR) { end(i); out.push({ from: start, to: i, word: best && plainCase(best) }); start = ++i; best = ""; most = 1; }
      else if (c === BACKSLASH) { end(i); i = this.escape(i); }
      else if (c === CLASS) { end(i); i = this.class(i); }
      else if (c === OPEN) { end(i); i = this.group(i); }
      else if (c === MAYBE || c === ANY || c === MORE || c === BRACE) {   // it counts the letter before it, which may then be missing or repeated
        if (run >= 0) end(i - ((s.charCodeAt(i - 1) & 0xfc00) === 0xdc00 ? 2 : 1));
        i += this.count(i).quant.length || 1;
      }
      else if (c === DOT || c === START || c === FINISH || c === END_BRACE || c === END_CLASS || c === SHUT) { end(i); i++; }
      else { if (run < 0) run = i; i++; }
    }
    this.seen.set(from, out);
    return out;
  }

  /** The groups between two places that are counted, as empty ones: "()", "(?<name>)". */
  private counted(from: number, to: number): string {
    let out = "";
    for (let i = from; i < to;) {
      const c = this.s.charCodeAt(i);
      if (c === BACKSLASH) i = this.escape(i); else if (c === CLASS) i = this.class(i);
      else { if (c === OPEN) { const o = this.opening(i); if (o === "(") out += "()"; else if (o.endsWith(">")) out += `${o})`; } i++; }
    }
    return out;
  }
  private opening(i: number): string { OPENING.lastIndex = i; return OPENING.exec(this.s)?.[0] ?? "("; }
  /** A part that can't match this text: nothing, or, when groups in it are counted, one that never matches and still
   *  counts them, so the groups after it keep their numbers. */
  private never(from: number, to: number): string { const g = this.counted(from, to); return g && `(?!)${g}`; }

  /** What is left of an "or" once the sides that can't match this text are gone. */
  left(from: number, to: number, has: (w: string) => boolean): Left {
    let on = false; const out: string[] = [];
    for (const side of this.sides(from, to)) {
      const l = side.word && !has(side.word) ? null : this.side(side, has);
      if (l?.on) { on = true; out.push(l.src); } else { const n = this.never(side.from, side.to); if (n) out.push(n); }
    }
    return { on, src: out.join("|") };
  }
  private side(side: Side, has: (w: string) => boolean): Left | null {
    const s = this.s; let out = "", at = side.from;
    for (let i = side.from; i < side.to;) {
      const c = s.charCodeAt(i);
      if (c === BACKSLASH) { i = this.escape(i); continue; }
      if (c === CLASS) { i = this.class(i); continue; }
      if (c !== OPEN) { i++; continue; }
      const open = this.opening(i), shut = this.group(i), { quant, none } = this.count(shut), body = this.left(i + open.length, shut - 1, has);
      out += s.slice(at, i);
      if (body.on) out += `${open}${body.src})${quant}`;
      // never there to refuse the match, or free to be missing; anything else had to be there
      else if (open === "(?!" || open === "(?<!" || none) { const n = this.never(i, shut); if (n) out += `(?:${n})?`; }
      else return null;
      i = at = shut + quant.length;
    }
    return { on: true, src: out + s.slice(at, side.to) };
  }
}

let lastText = "", lastPlain = "";
/** A text in plain case, kept for the next question about the same one. */
export const plainOf = (t: string) => { if (t !== lastText) { lastText = t; lastPlain = plainCase(t); } return lastPlain; };

export class LateRegExp extends RegExp {
  private reader?: Reader;
  private made?: Map<string, RegExp>;
  /** The pattern cut to this text, or null when nothing in it could match. */
  for(text: string): RegExp | null {
    const T = plainOf(text), l = (this.reader ??= new Reader(this.source)).left(0, this.source.length, w => T.includes(w));
    if (!l.on) return null;
    const m = (this.made ??= new Map());
    let r = m.get(l.src);
    if (!r) { if (m.size > 40) m.clear(); r = new RegExp(l.src, this.flags); m.set(l.src, r); }
    return r;
  }
  override exec(text: string): RegExpExecArray | null {
    const t = String(text), r = this.for(t);
    if (!r) { if (this.global || this.sticky) this.lastIndex = 0; return null; }
    r.lastIndex = this.lastIndex;
    const m = r.exec(t);
    if (this.global || this.sticky) this.lastIndex = r.lastIndex;
    return m;
  }
  // a copy the language makes for itself (matchAll, split) is an ordinary pattern
  static override get [Symbol.species]() { return RegExp; }
}

/** A long pattern, compiled only as far as each text needs. */
export const late = (source: string | RegExp, flags?: string): RegExp =>
  typeof source === "string" ? new LateRegExp(source, flags) : new LateRegExp(source.source, flags ?? source.flags);
