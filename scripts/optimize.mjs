#!/usr/bin/env node
// npm run eval:optimize [-- --dry --rounds 6 --minibatch 4 --budget 15 --only map --seed file.md]: bundles
// scripts/eval/optimize.ts (GEPA-style reflective prompt optimizer over the live evaluation) and runs it.
import { build } from "esbuild";
import { rmSync } from "node:fs";
import { pathToFileURL } from "node:url";

const out = ".optimize-run.mjs";
await build({ entryPoints: ["scripts/eval/optimize.ts"], bundle: true, platform: "node", format: "esm", outfile: out, external: ["*.pdf?inline", "thinking-orbs"], logLevel: "error" });
process.env.OPTIMIZE_MAIN = "1";
try { await import(pathToFileURL(out).href); } finally { rmSync(out, { force: true }); }
