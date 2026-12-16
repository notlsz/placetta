// Builds extension/rules.js from extension/src/rules.ts: Saudade's planner with the filer's value rules
// (worker/filer/src/derive.ts, guards.ts) and the server's hard rules (supabase/functions/browser-step/policy.ts),
// compiled from the same source the filer and the server run. Built, never committed (CLAUDE.md): run it before
// loading the extension unpacked; test:extension and extension:pack run it themselves.
import { build } from "esbuild";
const root = new URL("..", import.meta.url).pathname;
await build({
  entryPoints: [root + "extension/src/rules.ts"], outfile: root + "extension/rules.js", bundle: true, format: "iife", platform: "browser",
  target: "chrome116", minify: true, legalComments: "none", charset: "utf8", logLevel: "error",
  banner: { js: "/* Built by scripts/extension-build.mjs from extension/src/rules.ts. Do not edit. */" },
});
