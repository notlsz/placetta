// How far a transcript is from what was said, the way speech is scored: word error rate for English, character error
// rate for Chinese and Cantonese, one number for speech that mixes them (English words and Chinese characters are each
// one unit). Case, punctuation and spacing don't count, and traditional and simplified characters are the same
// character (FLEURS writes Cantonese in traditional characters; an ear may answer in either).
import * as OpenCC from "npm:opencc-js@1.0.5";

const toCn = OpenCC.Converter({ from: "hk", to: "cn" });

/** The units scored: each Chinese character, each English word or number, lowercased, punctuation gone. */
export function units(s: string): string[] {
  const t = toCn(String(s ?? "")).toLowerCase().replace(/[’']/g, "'");
  return t.match(/\p{Script=Han}|[a-z0-9]+(?:'[a-z]+)?/gu) ?? [];
}

/** Edits (substitutions, insertions, deletions) to turn one list into the other. */
export function edits(a: string[], b: string[]): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

/** The error rate of a transcript against the reference, over many: total edits over total reference units. */
export function errorRate(pairs: { ref: string; hyp: string }[]): number {
  let e = 0, n = 0;
  for (const p of pairs) { const r = units(p.ref); e += edits(r, units(p.hyp)); n += r.length; }
  return n ? e / n : 0;
}

export const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
