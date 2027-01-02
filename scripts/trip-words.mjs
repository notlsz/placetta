/* The travel page's words in Traditional Chinese (trip/assets/js/live/words-hant.js), made from its Simplified ones with the
   converter every page here uses (scripts/hant.mjs), and committed: trip/ has no build step of its own that could.
   node scripts/trip-words.mjs writes it; --check says whether it is current (npm run test:trip). */
import { readFileSync, writeFileSync } from "node:fs";
import { toHant } from "./hant.mjs";

const dir = new URL("../trip/assets/js/live/", import.meta.url), from = new URL("words-zh.js", dir), to = new URL("words-hant.js", dir);
export const made = () => toHant(readFileSync(from, "utf8").replace(/^\/\*[\s\S]*?\*\/\n/, "")).replace("export const ZH", "/* Made by node scripts/trip-words.mjs from words-zh.js. Never edited by hand. */\nexport const HANT").replace(/酒店/g, "飯店");
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  if (process.argv.includes("--check")) { let had = ""; try { had = readFileSync(to, "utf8"); } catch { /* not made yet */ } if (had !== made()) { console.log("trip/assets/js/live/words-hant.js is not what words-zh.js makes: run node scripts/trip-words.mjs"); process.exit(1); } }
  else { writeFileSync(to, made()); console.log("words-hant.js"); }
}
