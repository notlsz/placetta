#!/usr/bin/env node
// Which translations have the words of the line beside them? On Dec 27, 2026 a link at the foot of the French home page read
// "Teams in China and the US" where it says "Our experts", in a run of 32 one place off, and the box that agrees to renew had the
// words of the hint above it: each a good translation of another line, so no rule about one line could see it (docs/LESSONS.md). This
// reads a language's whole dictionary: which words go with which English words is learned from its own five thousand pairs (IBM's first model, a second of arithmetic), and
// each line is asked whether its translation goes better with the English of a line near it on the page, by itself and as part of a run.
// No model is called and no language has to be known.
//
//   node scripts/i18n-whose.mjs                    every language as it stands on the website, the lines to read
//   node scripts/i18n-whose.mjs --langs fr-FR,ja-JP [--dir <folder of <lang>.json>]
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SMALL = new Set("a an the of to in on for and or is are be it its that this with by as at from your you we i no not".split(" "));
/** An English line's words, less the small ones, cut to six letters: "renewal" and "renewals" are one. */
const english = t => { const w = t.toLowerCase().match(/[a-z]+|\d+/g) || [], s = w.filter(x => !SMALL.has(x)); return (s.length ? s : w).map(x => x.slice(0, 6)).slice(0, 40); };
/** A translation's words; pairs of letters where a language writes none apart. */
const said = (t, lang) => {
  t = t.toLowerCase(); if (!/^(ja|ko|th|zh)/.test(lang)) return (t.match(/[\p{L}\p{M}]+|\d+/gu) || []).map(x => [...x].slice(0, 6).join("")).slice(0, 60);
  return (t.match(/[a-z]+|\d+|[^\P{L}a-z]+|\p{M}+/gu) || []).flatMap(r => { if (/^[a-z\d]/.test(r)) return [r.slice(0, 6)]; const c = [...r]; return c.length < 2 ? c : c.slice(1).map((x, i) => c[i] + x); }).slice(0, 60);
};

/** The lines of `dict` (key to translation) that go better with a neighbour's English than with their own. catalog: s, the lines, and at,
 *  the website's in page order (supabase/functions/i18n/catalog.json). skip: lines that aren't a machine's. */
export function strays(dict, catalog, lang, skip = {}) {
  const S = new Map(catalog.s), ids = m => x => { let i = m.get(x); if (i === undefined) m.set(x, i = m.size); return i; }, eOf = new Map(), fOf = new Map(), eId = ids(eOf), fId = ids(fOf);
  const pairs = new Map(); for (const [k, t] of Object.entries(dict)) { const src = S.get(k); if (src === undefined || t.trim() === src.trim()) continue; const E = english(src).map(eId), F = said(t, lang).map(fId); if (E.length && F.length) pairs.set(k, { E, F }); }
  if (pairs.size < 200) return [];       // too few to learn from
  // the table: how often each word of the translations goes with each English word, five rounds
  const nE = eOf.size, V = fOf.size, cell = new Map(), at = (f, e) => { const id = f * nE + e; let i = cell.get(id); if (i === undefined) cell.set(id, i = cell.size); return i; };
  const P = [...pairs.values()]; for (const p of P) p.c = Int32Array.from(p.F.flatMap(f => p.E.map(e => at(f, e))));
  let t = null, c, total; const often = new Float64Array(V); let words = 0; for (const p of P) for (const f of p.F) { often[f]++; words++; }
  for (let round = 0; round < 5; round++) {
    c = new Float64Array(cell.size); total = new Float64Array(nE);
    for (const { E, F, c: cells } of P) for (let j = 0; j < F.length; j++) {
      let z = 1 / V; for (let i = 0; i < E.length; i++) z += t ? t[cells[j * E.length + i]] : 1 / V;
      for (let i = 0; i < E.length; i++) { const x = cells[j * E.length + i], w = (t ? t[x] : 1 / V) / z; c[x] += w; total[E[i]] += w; }
    }
    t = new Float64Array(cell.size); for (const [id, i] of cell) t[i] = c[i] / total[id % nE];
  }
  /** How well the words F go with the English E: the log of their likelihood, less what the pair they come from taught the table. */
  const fits = (E, own) => {
    let sum = 0; const { E: E0, F } = own;
    for (const f of F) {
      let m = 0, z = 0;
      for (const e of E) {
        const x = cell.get(f * nE + e); let n = x === undefined ? 0 : c[x], d = total[e] ?? 0;
        if (E0.includes(e)) { if (!z) { z = 1 / V; for (const y of E0) z += t[cell.get(f * nE + y)]; } let times = 0; for (const g of F) if (g === f) times++; n = Math.max(0, n - t[x] / z * times); d = Math.max(0, d - F.length / (E0.length + 1)); }
        m += n / (d + .5);
      }
      sum += Math.log(.25 * often[f] / words + 1e-5 + m / E.length);
    }
    return sum / F.length * Math.min(F.length, 6) ** .8;
  };
  // the page's lines in order, as they were asked for; each with how well it goes with the lines up to three before and after it
  const line = Object.keys(catalog.at).filter(k => pairs.has(k) && !skip[k]), n = line.length, OFF = [-3, -2, -1, 0, 1, 2, 3], HOME = 3, SWITCH = 5.5; if (!n) return [];
  const fit = line.map((k, i) => OFF.map(o => { const other = line[i + o]; return other ? fits(o ? pairs.get(other).E : pairs.get(k).E, pairs.get(k)) : -99; }));
  // the likeliest story of the whole page: each line is its own, or so many places off, and it is rare for that to change
  const best = [], from = [];
  for (let i = 0; i < n; i++) { best.push([]); from.push([]); OFF.forEach((_, o) => {
    let top = i ? -Infinity : o === HOME ? 0 : -SWITCH, prev = o; if (i) OFF.forEach((_, q) => { const v = best[i - 1][q] - (q === o ? 0 : q === HOME || o === HOME ? SWITCH : SWITCH * 1.2); if (v > top) { top = v; prev = q; } });
    best[i][o] = top + fit[i][o]; from[i][o] = prev; }); }
  let o = OFF.reduce((a, _, q) => best[n - 1][q] - (q === HOME ? 0 : SWITCH) > best[n - 1][a] - (a === HOME ? 0 : SWITCH) ? q : a, HOME); const path = Array(n);
  for (let i = n - 1; i >= 0; i--) { path[i] = o; o = from[i][o]; }
  const out = [];
  line.forEach((k, i) => { let q = path[i]; if (q === HOME) OFF.forEach((_, x) => { if (fit[i][x] > fit[i][q]) q = x; }); const gain = fit[i][q] - fit[i][HOME]; if (path[i] !== HOME || gain > 3) out.push({ key: k, of: line[i + OFF[q]], gain: +gain.toFixed(1), run: path[i] !== HOME }); });
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, C = JSON.parse(readFileSync(join(ROOT, "supabase/functions/i18n/catalog.json"), "utf8")), S = new Map(C.s), OWN = (await import("./i18n-catalog.mjs")).ownLines(), dir = arg("--dir", "");
  const ALL = [...readFileSync(join(ROOT, "supabase/functions/_shared/ui_i18n.ts"), "utf8").split("export const UI_LANGS")[1].split("};")[0].matchAll(/(?:"([\w-]+)"|\b(\w+)):\s*"/g)].map(m => m[1] || m[2]);
  for (const lang of arg("--langs", ALL.join(",")).split(",")) {
    const j = dir ? JSON.parse(readFileSync(join(dir, `${lang}.json`), "utf8")) : await (await fetch(`${arg("--base", "https://www.placetta.com")}/i18n-api?lang=${lang}&now=${Date.now()}`)).json(), t = j.t || j, found = strays(t, C, lang, OWN[lang]);
    console.log(`${lang}: ${Object.keys(t).length} lines, ${found.length} to read`);
    for (const f of found) console.log(`  ${f.run ? "run " : "    "}${String(f.gain).padStart(5)}  ${S.get(f.key).slice(0, 70)}  =>  ${t[f.key].slice(0, 80)}  (goes with: ${S.get(f.of)?.slice(0, 50)})`);
  }
}
