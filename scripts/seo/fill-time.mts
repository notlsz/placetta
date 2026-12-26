// How long the product's own fill takes for the eight forms the home page's demo shows (site/fill.js): the agency's PDF opened,
// every answer written on it by the code that fills a customer's (src/forms/fill.ts, fillForm), and the filled copy saved. One
// after another, on this machine; the first pass, which loads the PDF library, is thrown away. The page prints the figure this
// keeps for each form (site/img/fill/forms.json, "ms"), and the film runs to the same clock. `npm run seo:papers -- --time` runs it.
import { readFileSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { FORMS } from "../../src/forms/registry.ts";
import { fillForm } from "../../src/forms/fill.ts";
import type { Field } from "../../src/model.ts";
import { sample } from "../forms-samples.mts";

const IDS: string[] = JSON.parse(readFileSync("scripts/seo/papers.json", "utf8")).filter((p: { to?: string }) => p.to === "fill").map((p: { id: string }) => p.id);
const load = async (file: string) => new Uint8Array(readFileSync(file.startsWith("pdf/") ? `src/forms/${file}` : `public/forms/${file}`));
const jobs = IDS.map(id => { const form = FORMS.find(f => f.id === id)!; return { id, fields: form.fields.map(f => ({ id: f.id, label: f.label, value: sample(form, f, "a") })) as Field[] }; });
const pass = async () => { const t = performance.now(); let boxes = 0; const each: string[] = [], took: number[] = []; for (const j of jobs) { const a = performance.now(), r = (await fillForm(j.id, j.fields, load))!; const n = r.wrote.filter(w => w.ok !== false).length; boxes += n; took.push(Math.round(performance.now() - a)); each.push(`${j.id} ${n} in ${Math.round(performance.now() - a)} ms`); } return { ms: performance.now() - t, boxes, each, took }; };
await pass(); const runs = []; for (let i = 0; i < 7; i++) runs.push(await pass());
const by = runs.slice().sort((a, b) => a.ms - b.ms), mid = by[3];
const at = "site/img/fill/forms.json"; writeFileSync(at, JSON.stringify({ ...JSON.parse(readFileSync(at, "utf8")), ms: mid.took }));
console.log(mid.each.join("\n")); console.log(`${jobs.length} forms, ${mid.boxes} boxes: ${Math.round(mid.ms)} ms in the middle of seven runs (${Math.round(by[0].ms)} to ${Math.round(by[6].ms)}), on ${cpus()[0].model}`);
