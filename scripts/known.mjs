/* What every start would work out again from the same lists: the countries' names in three languages, and which towns' names
   hold another place's (src/server/known-entry.ts). Worked out once, here, and written into the bundle as constants that each
   module looks for; anywhere they aren't, it works them out as before. Odelia's server has had them since 2026-12-14
   (scripts/build-agent.mjs), the app since 2026-12-27 (vite.config.ts): on a phone they held the screen for a third of a second,
   right after Home came (docs/LESSONS.md). */
import { build } from "esbuild";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** The constants' names, each with its value as code: what a bundler's `define` takes. */
export async function known(root = process.cwd()) {
  const r = await build({ absWorkingDir: root, entryPoints: ["src/server/known-entry.ts"], bundle: true, format: "esm", platform: "node", write: false, logLevel: "error", external: ["*.pdf?inline", "thinking-orbs"] });
  const dir = mkdtempSync(join(tmpdir(), "placetta-known-"));
  try {
    writeFileSync(join(dir, "known.mjs"), r.outputFiles[0].text);
    const k = (await import(pathToFileURL(join(dir, "known.mjs")).href)).known();
    for (const [name, v] of Object.entries(k)) if (typeof v !== "string" || v.length < 100) throw new Error(`known: ${name} came out as ${JSON.stringify(v).slice(0, 80)}`);
    return Object.fromEntries(Object.entries(k).map(([name, v]) => [name, JSON.stringify(v)]));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
