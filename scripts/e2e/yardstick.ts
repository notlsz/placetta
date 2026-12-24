// How fast a machine is at what a job is made of, measured the way a job is: an instance of a function on Supabase's own
// runtime, by the runtime's count of its processor time (scripts/e2e/cpu.ts). The function never changes with the
// product, so a slower product can't pass for a slower machine: 6,000 small functions met for the first time, a table
// read, and a form of 180 lines made, read back and filled by pdf-lib at the version package-lock.json names.
/** Writes the function into dir as one file, index.js, and says how it went. */
export async function writeYardstick(root: string, dir: string): Promise<void> {
  let code = "", calls = "";
  for (let i = 0; i < 6000; i++) {
    code += `function f${i}(a, b) { const t = { k${i % 97}: a, n: b, w: "w${(i * 7919).toString(36)}", r: [a, ${i}, b] }; let s = ${i % 13}; for (const x of t.r) if (typeof x === "number") s += x % ${3 + (i % 11)}; else s += String(x).length; return t.w.startsWith("w${i % 7}") ? s + t.k${i % 97} : s - ${i}; }\n`;
    calls += `s += f${i}(s % 7, "x${i}");${i % 20 === 19 ? "\n" : ""}`;
  }
  await Deno.mkdir(dir, { recursive: true });
  await Deno.writeTextFile(`${dir}/code.js`, `${code}export const run = () => { let s = 0;\n${calls} return s; };\n`);
  await Deno.writeTextFile(`${dir}/in.js`, `import { PDFDocument } from "pdf-lib";
import { run } from "./code.js";
Deno.serve(async () => {
  let n = run();
  n += JSON.parse(JSON.stringify(Array.from({ length: 12000 }, (_, i) => ({ id: i, name: "row " + i, pair: ["a" + i, (i * 7919).toString(36)] })))).length;
  const doc = await PDFDocument.create(), form = doc.getForm();
  for (let p = 0; p < 3; p++) { const page = doc.addPage(); for (let i = 0; i < 60; i++) { const f = form.createTextField("page" + p + ".line" + i); f.setText("Qinghuan Tea House " + i); f.addToPage(page, { x: 40, y: 760 - i * 12, width: 300, height: 10 }); } }
  const again = await PDFDocument.load(await doc.save());
  for (const f of again.getForm().getFields()) f.setText("Filled " + f.getName());
  return new Response(String(n + (await again.save()).length));
});
`);
  const r = await new Deno.Command(`${root}/node_modules/.bin/esbuild`, { args: [`${dir}/in.js`, "--bundle", "--format=esm", "--platform=neutral", "--main-fields=module,main", `--outfile=${dir}/index.js`, "--log-level=error"], env: { NODE_PATH: `${root}/node_modules` }, stdout: "piped", stderr: "piped" }).output();
  if (!r.success) throw new Error("the yardstick wasn't built: " + new TextDecoder().decode(r.stderr).slice(-500));
  await Deno.remove(`${dir}/in.js`); await Deno.remove(`${dir}/code.js`);
}
