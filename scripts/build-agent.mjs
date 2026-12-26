// Bundles the agent's core (the same tools and instructions as in the browser) for the agent-run function.
// fflate (for Word files) and pdf-lib (for filling the agencies' forms) are loaded from npm by Deno at run time. The two
// agency PDFs kept with the code (src/forms/pdf, the SS-4 and CBP 5106) aren't in agent.js: agent-run fetches them from
// the site's /app/forms/ like every other agency PDF (agent-run sitePdf), which keeps the function under the 5 MB limit.
import { build as esbuild } from "esbuild";
import { readFileSync, statSync } from "node:fs";
import { dirname, resolve as resolvePath } from "node:path";
import { brotliCompressSync, constants as Z } from "node:zlib";
// The registry's data (the form box maps, proof checks and the rest) is most of each bundle as plain JSON. The server
// copies carry each data file over 4 KB compressed, which keeps every function well under Supabase's 5 MB deployment limit,
// and open one the first time something reads it (2026-12-24: all 157 were opened at every start, 75 ms of the 2 seconds
// of processor time Supabase gives an instance, whatever the run was about). The browser build imports the same JSON
// unchanged.
//   How a table opens late: the module carrying it is written the CommonJS way, each export a getter, and esbuild leaves
// a name imported from such a module as a property read ("COUNTRIES" becomes "import_places.COUNTRIES"), so the getter
// runs where the table is used. An object is made once and is the same one everywhere. A table read while the code itself
// loads (a Map built at the top of a module) still opens at the start: scripts/e2e/cpu.ts --tables lists those.
// A RegExp in a packed table (below) is written as { [RE]: [source, flags] } and made again on load: no data file has
// that key, and a table that did would not pack.
const RE = "\u0000re";
const SMALL = 4096, tables = new Map(), packed = new Map();
// Brotli at its hardest, not gzip: the same tables in a fifth less room (349 KB off agent-run, which had stood within
// 20 KB of its line for weeks), opened as fast. Packed once for the six bundles that carry them.
const pack = (text) => {
  if (!packed.has(text)) packed.set(text, brotliCompressSync(Buffer.from(text), { params: { [Z.BROTLI_PARAM_QUALITY]: 11, [Z.BROTLI_PARAM_LGWIN]: 22, [Z.BROTLI_PARAM_MODE]: Z.BROTLI_MODE_TEXT, [Z.BROTLI_PARAM_SIZE_HINT]: Buffer.byteLength(text) } }).toString("base64"));
  return packed.get(text);
};
const lazy = (z, keys, path, re = false) => `require("placetta-unpack").lazy(exports, ${JSON.stringify(z)}, ${JSON.stringify(keys)}, ${re ? 1 : 0}, ${/\.json$/.test(path) ? 1 : 0});`;
// A big .json file imported by default is read by name instead ("data"), which is what lets esbuild leave it a property.
// Two things a module does with one at its top would still open it there, and neither has to: giving it another name
// ("export const LINES = DATA as ...", which becomes a second name for the import) and filing it under a key of a list
// ("az-llc": m_az_llc, in the maps', the inspections' and the address rules' index), which becomes a getter.
const byName = (path, text) => {
  const spec = new Map();
  const named = text.replace(/^import\s+([\w$]+)\s+from\s+["']([^"']+\.json)["'];?/gm, (m, name, from) => {
    if (readFileSync(resolvePath(dirname(path), from), "utf8").length < SMALL) return m;
    spec.set(name, JSON.stringify(from));
    return `import { data as ${name} } from ${JSON.stringify(from)};`;
  });
  return !spec.size ? text : named
    .replace(/^(export\s+)?const\s+([\w$]+)(?:\s*:[^=\n]*)?\s*=\s*([\w$]+)(?:\s+as\s+[^=\n]+)?;[ \t]*$/gm, (m, out, name, of) =>
      spec.has(of) ? `import { data as ${name} } from ${spec.get(of)};${out ? ` export { ${name} };` : ""}` : m)
    .replace(/^ {2}("[^"\n]+"|[\w$]+):\s*([\w$]+)\s+as\s+[\w$]+,$/gm, (m, key, of) => (spec.has(of) ? `  get ${key}() { return ${of}; },` : m));
};
const packedJson = {
  name: "packed-json",
  setup(b) {
    b.onLoad({ filter: /\.json$/ }, (a) => {
      const text = readFileSync(a.path, "utf8");
      if (text.length < SMALL) return { contents: text, loader: "json" };
      const z = pack(JSON.stringify(JSON.parse(text)));
      return { contents: lazy(z, ["data"], a.path), loader: "js", resolveDir: a.path.replace(/[^/]+$/, "") };
    });
    b.onResolve({ filter: /^placetta-table:/ }, (a) => ({ path: a.path.slice(15), namespace: "packed-ts" }));
    b.onLoad({ filter: /.*/, namespace: "packed-ts" }, (a) => ({ contents: tables.get(a.path), loader: "js" }));
    b.onResolve({ filter: /^placetta-unpack$/ }, () => ({ path: "placetta-unpack", namespace: "packed-json" }));
    // each export is a getter until the table is opened, and the plain value from then on. The runtime's own unpacking and
    // base64, compiled code, where fflate did it in JavaScript.
    b.onLoad({ filter: /.*/, namespace: "packed-json" }, () => ({
      contents: `import { brotliDecompressSync } from "node:zlib";
import { Buffer } from "node:buffer";
const open = (z, re) => JSON.parse(brotliDecompressSync(Buffer.from(z, "base64")).toString("utf8"), re ? (k, v) => (v && v[${JSON.stringify(RE)}] ? new RegExp(...v[${JSON.stringify(RE)}]) : v) : undefined);
export const lazy = (e, z, keys, re, one) => {
  const set = (k, o) => Object.defineProperty(e, k, { enumerable: true, configurable: true, ...o });
  const all = () => { const d = one ? { data: open(z, re) } : open(z, re); for (const k of keys) set(k, { value: d[k] }); return d; };
  Object.defineProperty(e, "__esModule", { value: true });
  for (const k of keys) set(k, { get: () => all()[k] });
};`,
      loader: "js",
    }));
  },
};
// Data written as TypeScript is packed the same way when it is plain data (Dec 4: agent.js sat at 3.998 MB, 2 KB under
// the budget, with tables in .ts files the JSON packer never sees). A .ts file over 16 KB whose only run-time import is
// ../bi (the B() of every English and Chinese pair) is built and run once here; if everything it exports is plain data
// (strings, finite numbers, true and false, null, plain objects and arrays, nothing undefined, frozen, shared between two
// places or made by a class), the server copy carries it as compressed JSON, opened at its first use, which gives back exactly
// the same values. Anything else (a function, a RegExp, one object used in two rows) keeps the module as code. The
// source never changes, so the people and agents editing these tables keep their comments and helpers.
import { mkdtempSync, writeFileSync as writeTmp } from "node:fs";
import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
// A leaf: an array or plain object whose values are all strings, numbers, true, false or null, like a B() pair or a list
// of segments. One leaf used in two rows (a shared fee note) is read back as two equal copies, which no code can tell
// apart unless it compares them by identity or changes one in place, and the tables are never changed: allowed (Dec 4:
// that one rule kept local-us.ts, finish.ts, beachhead.ts and entity-data-3.ts, 500 KB of the server copy, as code).
// A shared object holding other objects is still refused.
const leaf = (v) => (Array.isArray(v) ? Object.getPrototypeOf(v) === Array.prototype : Object.getPrototypeOf(v) === Object.prototype)
  && Object.values(v).every(x => x === null || typeof x === "string" || typeof x === "number" || typeof x === "boolean");
const plainWhy = (v, seen, path) => {
  if (v === null || typeof v === "string" || typeof v === "boolean") return null;
  if (typeof v === "number") return Number.isFinite(v) && !Object.is(v, -0) ? null : `${path} is ${v}`;
  if (typeof v !== "object") return `${path} is ${typeof v}`;
  // a pattern packs as its source and flags (Dec 9: src/licenses/major.ts, 66 KB, was the one table left as code for its
  // patterns alone, and agent-run stood at its 4.6 MB limit). One used in two rows, or one that keeps state between
  // matches (g, y) or carries more than its pattern, stays code.
  if (v instanceof RegExp) {
    if (seen.has(v)) return `${path} is the same pattern as ${seen.get(v)}`;
    seen.set(v, path);
    return Object.getPrototypeOf(v) !== RegExp.prototype || /[gy]/.test(v.flags) || Object.keys(v).length || v.lastIndex ? `${path} is a pattern with state` : null;
  }
  // looked at in full where it was first seen
  if (seen.has(v)) return leaf(v) ? null : `${path} is the same object as ${seen.get(v)}`;
  seen.set(v, path);
  if (!Object.isExtensible(v)) return `${path} is frozen`;
  if (Array.isArray(v)) {
    if (Object.getPrototypeOf(v) !== Array.prototype || Object.keys(v).length !== v.length) return `${path} is an odd array`;
    for (let i = 0; i < v.length; i++) { const w = i in v ? plainWhy(v[i], seen, `${path}[${i}]`) : `${path}[${i}] is a hole`; if (w) return w; }
    return null;
  }
  const proto = Object.getPrototypeOf(v);
  if (proto !== Object.prototype && proto !== null) return `${path} is a ${proto?.constructor?.name ?? "class instance"}`;
  if (Object.getOwnPropertySymbols(v).length) return `${path} has symbol keys`;
  if (Object.hasOwn(v, RE)) return `${path} has the key the packer gives a pattern`;
  for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(v))) {
    if (!d.enumerable || d.get || d.set) return `${path}.${k} is an accessor`;
    const w = plainWhy(d.value, seen, `${path}.${k}`); if (w) return w;
  }
  return null;
};
const tsDataCache = new Map(), tsPacked = new Set(), tsWhy = new Map();
let tsDataDir;
const tsData = {
  name: "ts-data",
  setup(b) {
    // each module is looked at once per run, under its own file name: esbuild loads many at once, and two modules sharing
    // a file name would hand one's values to the other (Node keeps an import by its URL)
    b.onLoad({ filter: /[\\/]src[\\/].*\.tsx?$/ }, (a) => {
      if (!tsDataCache.has(a.path)) tsDataCache.set(a.path, packTs(a.path).then(r => {
        if (r) return r;
        const text = readFileSync(a.path, "utf8"), named = byName(a.path, text);
        return named === text ? undefined : { contents: named, loader: a.path.endsWith("x") ? "tsx" : "ts", resolveDir: dirname(a.path) };
      }));
      return tsDataCache.get(a.path);
    });
  },
};
async function packTs(path) {
  const text = readFileSync(path, "utf8");
  const runtime = [...text.matchAll(/^import\s+(?!type\b)[^;]*?\sfrom\s+["']([^"']+)["']/gm)].map(m => m[1]);
  if (text.length <= 16_000 || !runtime.every(s => /(^|\/)bi(\.ts)?$/.test(s))) return undefined;
  if (/^export\s+(default|(async\s+)?function|class|enum)\b|^export\s*(\*|\{[^}]*\})\s*from\b/m.test(text)) return undefined;
  const r = await esbuild({ entryPoints: [path], bundle: true, format: "esm", platform: "node", write: false, logLevel: "silent" });
  tsDataDir ??= mkdtempSync(`${tmpdir()}/placetta-ts-data-`);
  const tmp = `${tsDataDir}/${createHash("sha256").update(path).digest("hex").slice(0, 24)}.mjs`;
  writeTmp(tmp, r.outputFiles[0].text);
  const mod = await import(pathToFileURL(tmp).href);
  const seen = new Map(), why = Object.entries(mod).reduce((w, [k, v]) => w ?? plainWhy(v, seen, k), null);
  if (why) { tsWhy.set(path.slice(path.lastIndexOf("/src/") + 1), why); return undefined; }
  let patterns = false;
  const json = JSON.stringify(mod, (k, x) => (x instanceof RegExp ? ((patterns = true), { [RE]: [x.source, x.flags] }) : x));
  const back = JSON.parse(json, patterns ? (k, x) => (x && x[RE] ? new RegExp(...x[RE]) : x) : undefined);
  // what the server will read back is what the module made, value for value
  if (!isDeepStrictEqual(back, { ...mod })) throw new Error(`ts-data: ${path} doesn't read back as itself`);
  const z = pack(json);
  tsPacked.add(path.slice(path.lastIndexOf("/src/") + 1));
  // the table itself is a file of its own kind (see tables): the package says its .ts files are ES modules, which have no
  // getters to export
  tables.set(path, lazy(z, Object.keys(mod), path, patterns));
  return { contents: `export { ${Object.keys(mod).join(", ")} } from ${JSON.stringify(`placetta-table:${path}`)};`, loader: "js", resolveDir: dirname(path) };
}
// Written as UTF-8, not escaped: esbuild's default writes every character outside ASCII as \uXXXX, six bytes for a Chinese
// character UTF-8 writes in three. Deno reads its source as UTF-8, and Supabase counts bytes (Dec 9: agent-run stood 172
// bytes over its 4.6 MB line with 86,486 such escapes in agent.js, about 260 KB of it).
/** The runtime's own zlib for what a filled PDF packs (src/forms/pdfZip.ts); a browser's build keeps the module's null. */
const nativeZip = {
  name: "native-zip",
  setup(b) {
    b.onResolve({ filter: /\/nativeZip$/ }, () => ({ path: "nativeZip", namespace: "native-zip" }));
    b.onLoad({ filter: /.*/, namespace: "native-zip" }, () => ({ contents: 'import { deflateSync } from "node:zlib"; export const nativeDeflate = (b) => deflateSync(b);', loader: "js" }));
  },
};
const build = (o) => esbuild({ charset: "utf8", ...o, define: { ...known, ...o.define }, plugins: [...(o.plugins ?? []), nativeZip, packedJson, tsData] });
/** pdf-lib as the one file its own package ships (dist/pdf-lib.min.js, the same version), not its 300 modules: 24 ms to
 *  load where they took 70 (measured on Supabase's runtime, 2026-12-24). It is an older kind of module, whose library is
 *  the default export. Only ever loaded where a PDF is made: an import at the top would load it at every start. */
function onePdfFile(out) {
  const text = readFileSync(out, "utf8"), one = text.replaceAll('import("npm:pdf-lib@1.17.1")', 'import("npm:pdf-lib@1.17.1/dist/pdf-lib.min.js").then(m=>m.default)');
  if (one === text) throw new Error(`build-agent: ${out} doesn't load pdf-lib the way this expects`);
  if (/from\s*"npm:pdf-lib/.test(one)) throw new Error(`build-agent: ${out} loads pdf-lib at every start: import it where the PDF is made (await import("pdf-lib")), as src/pdfDoc.ts does`);
  writeTmp(out, one);
}
// What every start would work out again from the same lists (src/server/known-entry.ts), worked out here and written in:
// each is named in its module as a constant that is only there in these bundles, and worked out as before anywhere else.
const known = await (async () => {
  const r = await esbuild({ entryPoints: ["src/server/known-entry.ts"], bundle: true, format: "esm", platform: "node", write: false, logLevel: "error", external: ["*.pdf?inline", "thinking-orbs"] });
  tsDataDir ??= mkdtempSync(`${tmpdir()}/placetta-ts-data-`);
  writeTmp(`${tsDataDir}/known.mjs`, r.outputFiles[0].text);
  const k = (await import(pathToFileURL(`${tsDataDir}/known.mjs`).href)).known();
  for (const [name, v] of Object.entries(k)) if (typeof v !== "string" || v.length < 100) throw new Error(`build-agent: ${name} came out as ${JSON.stringify(v).slice(0, 80)}`);
  return Object.fromEntries(Object.entries(k).map(([name, v]) => [name, JSON.stringify(v)]));
})();
// Odelia's server copy doesn't carry them: agent-run fetches them from the site (/app/forms/irs-fss4-2026-12.pdf and
// cbp-5106.pdf, copies in public/forms) like every other agency PDF, which keeps the function under Supabase's 5 MB.
const fetchedPdf = {
  name: "fetched-pdf",
  setup(b) {
    b.onResolve({ filter: /\.pdf\?inline$/ }, (a) => ({ path: a.path, namespace: "fetched-pdf" }));
    b.onLoad({ filter: /.*/, namespace: "fetched-pdf" }, () => ({ contents: `export default "data:application/pdf;base64,";`, loader: "js" }));
  },
};
// The injection detector (supabase/functions/_shared/injection.ts) is one of agent-run's own files, imported by its
// index.ts, and src/guard.ts and src/security/detect.ts import the same file: bundled, agent-run carried it twice, 29 KB
// of it inside agent.js. agent.js imports the function's copy instead (2026-12-12: agent-run stood 4 KB under its
// 4.6 MB line and a 10 KB module put it over). Only this bundle: it is the only one that sits beside ../_shared/.
// A form Placetta never mapped is worked out by the forms function (supabase/functions/forms/newform.js, built below),
// which agent-run asks (svc.newForm): agent-run carries neither the reader nor its learned model (Dec 18: with them
// inside, agent-run stood at 4.66 MB, over its 4.6 MB line). Only this bundle; the app runs src/forms/newForm.ts itself.
const newFormElsewhere = {
  name: "new-form-elsewhere",
  setup(b) {
    b.onResolve({ filter: /\/forms\/newForm$/ }, () => ({ path: "newForm", namespace: "new-form-elsewhere" }));
    b.onLoad({ filter: /.*/, namespace: "new-form-elsewhere" }, () => ({ contents: "export const newFormDraft = async () => null;", loader: "js" }));
  },
};
const sharedDetector = {
  name: "shared-detector",
  setup(b) {
    b.onResolve({ filter: /supabase\/functions\/_shared\/injection\.ts$/ }, () => ({ path: "../_shared/injection.ts", external: true }));
    // the business rules the same way: agent-run's _shared/business_rules.ts imports src/businessRules.ts itself, so
    // agent.js imports that file instead of a second copy (2026-12-21: agent-run stood 2 KB over its 4.6 MB line)
    b.onResolve({ filter: /(^|\/)businessRules(\.ts)?$/ }, () => ({ path: "../../../src/businessRules.ts", external: true }));
  },
};
await build({
  entryPoints: ["src/server/agent-entry.ts"],
  bundle: true, format: "esm", platform: "neutral", target: "es2022", minify: true, legalComments: "none",
  mainFields: ["module", "main"],
  alias: { fflate: "npm:fflate@0.8.3", "pdf-lib": "npm:pdf-lib@1.17.1" },
  external: ["npm:*", "node:*", "thinking-orbs"], plugins: [fetchedPdf, sharedDetector, newFormElsewhere],
  banner: { js: "// Generated by scripts/build-agent.mjs from src/. Do not edit." },
  outfile: "supabase/functions/agent-run/agent.js",
  // AGENT_META=file writes esbuild's metafile: what each module adds to agent.js, to find room under the line
  metafile: !!process.env.AGENT_META,
}).then(r => { if (process.env.AGENT_META) writeTmp(process.env.AGENT_META, JSON.stringify(r.metafile)); });
onePdfFile("supabase/functions/agent-run/agent.js");
console.log("built supabase/functions/agent-run/agent.js");
// The opening path alone, for the monitor's daily look at stores still opening.
await build({
  entryPoints: ["src/server/opening-entry.ts"],
  bundle: true, format: "esm", platform: "neutral", target: "es2022", minify: true, legalComments: "none",
  mainFields: ["module", "main"], external: ["npm:*", "node:*", "thinking-orbs"],
  banner: { js: "// Generated by scripts/build-agent.mjs from src/. Do not edit." },
  outfile: "supabase/functions/_shared/opening.js",
});
console.log("built supabase/functions/_shared/opening.js");
// Text to start: reading a first text from someone new and building their plan from the registry, for odelia-sms and
// chat-events (the same code as the app's first screen, src/plan/line.ts and src/plan/start.ts).
await build({
  entryPoints: ["src/server/start-entry.ts"],
  bundle: true, format: "esm", platform: "neutral", target: "es2022", minify: true, legalComments: "none",
  mainFields: ["module", "main"], external: ["npm:*", "node:*", "thinking-orbs"],
  banner: { js: "// Generated by scripts/build-agent.mjs from src/. Do not edit." },
  outfile: "supabase/functions/_shared/start.js",
});
console.log("built supabase/functions/_shared/start.js");
// The instant plan alone, for the partner-api function's embedded plan box (src/plan/preview.ts, no model).
await build({
  entryPoints: ["src/server/plan-entry.ts"],
  bundle: true, format: "esm", platform: "neutral", target: "es2022", minify: true, legalComments: "none",
  mainFields: ["module", "main"], external: ["npm:*", "node:*", "thinking-orbs"],
  banner: { js: "// Generated by scripts/build-agent.mjs from src/. Do not edit." },
  outfile: "supabase/functions/partner-api/plan.js",
});
console.log("built supabase/functions/partner-api/plan.js");
// A form Placetta never mapped, worked out box by box, for the forms function (agent-run asks it: svc.newForm).
await build({
  entryPoints: ["src/server/newform-entry.ts"],
  bundle: true, format: "esm", platform: "neutral", target: "es2022", minify: true, legalComments: "none",
  mainFields: ["module", "main"], alias: { "pdf-lib": "npm:pdf-lib@1.17.1" }, external: ["npm:*", "node:*", "thinking-orbs"],
  banner: { js: "// Generated by scripts/build-agent.mjs from src/. Do not edit." },
  outfile: "supabase/functions/forms/newform.js",
});
console.log("built supabase/functions/forms/newform.js");
// Placetta's own MCP server: its read-only tools over one workspace, and the argument checker (src/mcpServer.ts).
await build({
  entryPoints: ["src/server/mcp-entry.ts"],
  bundle: true, format: "esm", platform: "neutral", target: "es2022", minify: true, legalComments: "none",
  mainFields: ["module", "main"], external: ["npm:*", "node:*", "thinking-orbs"],
  banner: { js: "// Generated by scripts/build-agent.mjs from src/. Do not edit." },
  outfile: "supabase/functions/mcp/tools.js",
});
console.log("built supabase/functions/mcp/tools.js");
// Supabase refuses a function over 5 MB of source, and a function carries its bundle plus its own files: keep each bundle
// under 4 MB so a deploy never fails on size.
console.log(`data in .ts packed like .json: ${[...tsPacked].sort().join(", ") || "none"}`);
// The tables that pack keep packing (Dec 9: one `renews: undefined` had kept src/forms/lifecycle.ts, 74 KB, as code, with
// agent-run 40 KB from its line, and nothing said so). One on this list the build left as code fails it, with the reason.
// kindFacts.ts, sectorForms.ts and tradeData.ts joined it the evening of Dec 9, when the trades and tobacco tables,
// written beside the code that reads them, put agent-run at 4.63 MB, over its line; europe.ts later that night, when the
// same trades read in eight more languages put it at 4.60 MB again (E, which made its 94 KB of entries forms, was
// exported from it and kept it code: it is in euEntry.ts now).
// entity-data.ts and entity-data-2.ts joined it on Dec 11, when the places database put agent-run 2 KB over its line: each
// pushed the next table's rows into its own, so each imported the next and was built as code (they join in entityStates.ts).
// skillsBuiltin.ts joined it on Dec 16: the built-in playbooks, written out as code in src/skills.ts, put agent-run 238
// bytes over its line when six were added; as data in their own file they pack, and it stands 11 KB under again.
const MUST_PACK = ["src/forms/beachhead.ts", "src/forms/citySites.ts", "src/forms/entity-data.ts", "src/forms/entity-data-2.ts", "src/forms/entity-data-3.ts", "src/forms/europe.ts", "src/forms/finish.ts", "src/forms/foreignStanding.ts", "src/forms/kindFacts.ts", "src/forms/la-tx.ts", "src/forms/ny-ca.ts", "src/forms/lifecycle.ts",
  "src/forms/local-us.ts", "src/forms/markets-us.ts", "src/forms/more-us.ts", "src/forms/plain.ts", "src/forms/proof.ts", "src/forms/sectorForms.ts", "src/forms/tradeData.ts", "src/forms/visaPortals.ts",
  "src/licenses/major.ts", "src/skillsBuiltin.ts", "src/forms/world-forms.ts", "src/visas/routeTable.ts", "src/visas/world.ts"];
const asCode = MUST_PACK.filter(f => !tsPacked.has(f));
if (asCode.length) {
  console.error(`${asCode.map(f => `${f} (${tsWhy.get(f) ?? "no longer a data table: under 16 KB, a run-time import other than ../bi, or an exported function"})`).join("; ")}: built as code, not packed, which adds tens of KB to agent-run. Write the value as data (leave out a field a row doesn't have, never undefined), or take the file off MUST_PACK in scripts/build-agent.mjs and say what it adds.`);
  process.exit(1);
}
for (const f of ["agent-run/agent.js", "_shared/opening.js", "_shared/start.js", "partner-api/plan.js", "mcp/tools.js"]) {
  const n = statSync(`supabase/functions/${f}`).size;
  if (n > 4_000_000) { console.error(`${f} is ${(n / 1e6).toFixed(2)} MB: over the 4 MB budget, the deploy would fail`); process.exit(1); }
  // say how close it is every time, so the change that would cross the line is seen one change early (Dec 3: agent.js
  // sat 7 KB under the budget and the next feature's 55 KB broke the build)
  if (n > 3_900_000) console.warn(`${f} is ${(n / 1e6).toFixed(2)} MB: ${Math.round((4_000_000 - n) / 1000)} KB left of the 4 MB budget. Data goes in a .json file (packed here), not in a .ts file.`);
}

// the screens' English catalog for the 33 other languages: what supabase/functions/i18n checks keys against, and what
// site/locale.js reads (scripts/i18n-catalog.mjs)
{
  const { buildCatalog } = await import("./i18n-catalog.mjs");
  const { mkdirSync: mk, writeFileSync: put } = await import("node:fs");
  const c = buildCatalog(), t = JSON.stringify(c);
  for (const f of ["site/i18n/catalog.json", "supabase/functions/i18n/catalog.json"]) { mk(f.replace(/\/[^/]+$/, ""), { recursive: true }); put(f, t); }
  console.log(`built the i18n catalog: ${c.n} templates`);
}
