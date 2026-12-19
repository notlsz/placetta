/* Odelia in Chrome: the zip the Chrome Web Store takes (extension/, less its README), at dist-extension/, built and
   never committed. npm run extension:pack. Upload it in the Chrome Web Store Developer Dashboard (extension/README.md). */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
execFileSync("node", ["scripts/extension-build.mjs"], { stdio: "inherit" });   // extension/policy.js, the live rules
const v = JSON.parse(readFileSync("extension/manifest.json", "utf8")).version, out = `dist-extension/placetta-odelia-${v}.zip`;
mkdirSync("dist-extension", { recursive: true }); rmSync(out, { force: true });
execFileSync("zip", ["-r", "-X", "-q", "../" + out, ".", "-x", "README.md", "-x", ".*"], { cwd: "extension", stdio: "inherit" });
console.log(out);
