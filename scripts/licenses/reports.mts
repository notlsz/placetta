// Every state's yearly report as the library has it proved (src/forms/entity-data*.ts), for build.py: node reports.mjs <work>/reports.json
import { FORMS, ENTITY_ROWS } from "../../src/forms/registry.ts"; import { writeFileSync } from "node:fs";
const all = [...FORMS, ...(ENTITY_ROWS as never as typeof FORMS)]; const out: Record<string, unknown>[] = [], seen = new Set<string>();
for (const f of all) { const e = (f as never as { entity?: { kind: string; action?: string; report?: { name: { en: string }; feeUsd: number; due: { en: string }; source?: { url: string; quote?: string; checked?: string } } } }).entity; if (!e?.report) continue; const k = `${f.where}:${e.kind}`; if (seen.has(k)) continue; seen.add(k); out.push({ w: f.where, kind: e.kind, agency: f.agency.en, name: e.report.name.en, fee: e.report.feeUsd, due: e.report.due.en, src: e.report.source }); }
writeFileSync(process.argv[2] ?? "reports.json", JSON.stringify(out, null, 1)); console.log(out.length);
