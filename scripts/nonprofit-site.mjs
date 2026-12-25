#!/usr/bin/env node
/* npm run site:nonprofits: what it takes to start a nonprofit in each state, for /nonprofits (site/data/nonprofits.json).
   The filing that creates it, the state's fee and the sentence the fee was read in, from the same library a plan is made
   of (src/forms/entityKinds.ts, src/forms/entityStates.ts). A state whose nonprofit fee hasn't been read is on the list
   with its office and no fee: the page says so and never guesses one. The federal steps are the page's own
   (scripts/seo/nonprofits.mjs), each with the IRS page it was read on. */
import { writeFileSync } from "node:fs";
import { build } from "esbuild";
const r = await build({ stdin: { contents: `export { buildKinds, KIND_ROWS } from "./src/forms/entityKinds.ts"; export { ENTITY_STATES } from "./src/forms/entityStates.ts";`, resolveDir: process.cwd(), loader: "ts" }, bundle: true, write: false, format: "esm", platform: "node", logLevel: "error" });
const { buildKinds, KIND_ROWS, ENTITY_STATES } = await import("data:text/javascript;base64," + Buffer.from(r.outputFiles[0].text).toString("base64"));
const forms = Object.fromEntries(buildKinds().filter(f => f.entity.type === "np").map(f => [f.id, f])), has = new Set(KIND_ROWS.filter(x => x[1] === "np").map(x => x[0])), states = {};
for (const s of [...ENTITY_STATES].sort((a, b) => a.name[0].localeCompare(b.name[0]))) {
  if (states[s.st]) continue;
  const f = has.has(s.st) ? forms[`${(s.where ?? s.st).toLowerCase()}-np-form`] : null;
  states[s.st] = { n: s.name, a: s.agency, site: s.site, ...(f ? { fee: f.fee, ...(f.feeNote ? { note: [f.feeNote.en, f.feeNote.zh] } : {}), url: f.proof.read, q: f.proof.quote.replace(/[.…]{4,}/g, " … "), read: f.proof.checked, paper: f.method === "pdf_mail" ? 1 : 0 } : {}) };
}
writeFileSync("site/data/nonprofits.json", JSON.stringify({ states }));
console.log(`nonprofits.json: ${Object.keys(states).length} states, ${Object.values(states).filter(x => x.fee != null).length} with the fee read`);
