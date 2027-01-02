/* Odelia in Chrome: the hard rules for a live session, bundled from supabase/functions/browser-step/policy.ts into
   extension/policy.js, so the extension checks each live step with the very code the server and its tests use (one rule
   set, never a copy that drifts). Built, never committed: npm run extension:build (test:extension, test:extension-live
   and extension:pack run it first). Run it once before Load unpacked. */
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
await build({
  entryPoints: [root + "supabase/functions/browser-step/policy.ts"],
  bundle: true, format: "esm", platform: "browser", target: "chrome116", outfile: root + "extension/policy.js", logLevel: "error",
  banner: { js: "/* built by npm run extension:build from supabase/functions/browser-step/policy.ts; never edit, never commit */" },
});
console.log("extension/policy.js");
