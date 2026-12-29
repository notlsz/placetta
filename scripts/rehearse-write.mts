// Puts one run of the rehearsal fleet where the product, the tests and the next session read it:
//   src/coverage/rehearsed.json          each filing: how far it was rehearsed on the agency's own page, the day, and why not further
//   worker/filer/bench/misses.json       what she couldn't read on filings that aren't kept back, the most common words first
//   worker/filer/bench/exam.json         the filings kept back: their boxes and what she put, for whoever marks the exam (never for
//                                        whoever writes the rules: docs/REHEARSALS.md)
//   node .rehearse-write.mjs run-dir
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const dir = process.argv[2];
const read = (f: string) => JSON.parse(readFileSync(`${dir}/${f}`, "utf8"));
type R = { id: string; reach: string; day: string; url: string; boxes: number; filled: number; kept: number; asked: number; pages?: number; sha?: string; misses: { label: string; type: string; group?: string; hint?: string; options?: string[] }[]; exam?: unknown[]; end: string };
const web = readdirSync(dir).filter((f) => /^rehearse-\d+\.json$/.test(f)).flatMap((f) => read(f) as R[]), paper = (() => { try { return read("paper.json") as R[]; } catch { return []; } })();
const all = new Map<string, R & { how: "web" | "paper" }>();
for (const r of web) all.set(r.id, { ...r, how: "web" });
// the paper counts where the page led to it, or where it went further than the page did
const far = (r?: R) => (!r ? -1 : r.reach === "whole" ? 3 : r.reach === "part" ? 2 : 0);
for (const r of paper) { const w = all.get(r.id); if (!w || w.reach === "paper" || far(r) > far(w)) all.set(r.id, { ...r, how: "paper" }); }
const rows = [...all.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const file = new URL("src/coverage/rehearsed.json", `file://${process.cwd()}/`);
const before = (() => { try { return JSON.parse(readFileSync(file, "utf8")).filings as Record<string, [string, string, string, number, number, string]>; } catch { return {}; } })();
const filings: Record<string, unknown> = { ...before };
for (const r of rows) filings[r.id] = [r.reach, r.day, r.how, r.boxes, r.kept, r.reach === "whole" ? "" : r.end.slice(0, 90)];
writeFileSync(file, `{\n"about": "Each filing rehearsed on the agency's own page or paper by the real worker, nothing sent (docs/REHEARSALS.md): [how far, day, web or paper, boxes, boxes written and read back right, why not further].",\n"filings": {\n${Object.keys(filings).sort().map((k) => `${JSON.stringify(k)}: ${JSON.stringify(filings[k])}`).join(",\n")}\n}\n}\n`);
const key = (m: { label: string; group?: string }) => m.label.normalize("NFKC").toLowerCase().replace(/[\s*:.()0-9]+/g, " ").trim();
const miss = new Map<string, { label: string; type: string; group?: string; hint?: string; options?: string[]; filings: Set<string> }>();
for (const r of rows) for (const m of r.misses) { const k = `${key(m)}|${m.type}`; if (!key(m)) continue; const x = miss.get(k) ?? { ...m, filings: new Set<string>() }; x.filings.add(r.id); miss.set(k, x); }
const list = [...miss.values()].sort((a, b) => b.filings.size - a.filings.size || (a.label < b.label ? -1 : 1)).map(({ filings: f, ...m }) => ({ ...m, on: [...f].slice(0, 4), n: f.size }));
writeFileSync("worker/filer/bench/misses.json", `[\n${list.map((x) => JSON.stringify(x)).join(",\n")}\n]\n`);
writeFileSync("worker/filer/bench/exam.json", `[\n${rows.filter((r) => r.exam?.length).map((r) => JSON.stringify({ id: r.id, url: r.url, how: r.how, day: r.day, boxes: r.exam })).join(",\n")}\n]\n`);
const by: Record<string, number> = {}; for (const r of rows) by[`${r.how} ${r.reach}`] = (by[`${r.how} ${r.reach}`] ?? 0) + 1;
console.log(rows.length, JSON.stringify(by), `${list.length} kinds of question she couldn't read`);
