/* Trip by Tor inside Placetta: placetta.com/trip/ (the founder, 2026-12-17: "integrate into placetta ... our platform
   will do the entire cycle from visa to starting business to flights, hotels"; 2026-12-31: "make the bookings work
   hotels and flights function").

   trip/ is the founder's repository notlsz/Tor-Trip, vendored (docs/TRIP.md has the commit and what was added here). This
   builds its live version, `--live`, and fits it to this site's rules:

     nothing made up                       the live build's entry reaches none of the sample hotels, prices or reviews, so
                                           they aren't in the file (scripts/trip-test.mjs holds that)
     who sells what                        hotels through supabase/functions/travel once its key is set; everything else,
                                           and hotels until then, opens a real seller with the search filled in
     the site's Content-Security-Policy    script-src 'self' and the supplier's payment form, for /trip/ alone
     (vercel.json)                         (--split: the script and the styles are files beside the page, never inline)
     this site's type                      Inter and Newsreader from /fonts/fonts.css, the faces every Placetta page uses
     no code of ours on a page visit       the page is files; only a search calls the function, from the visitor's browser

   Built, never committed (CLAUDE.md): `npm run build` runs this last, into dist/trip. To look at it locally:
   `node scripts/trip-site.mjs /tmp/t/trip` and serve /tmp/t beside site/fonts.
   Usage: node scripts/trip-site.mjs [outDir = dist/trip] [--api=https://another/server] */
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const args = process.argv.slice(2), api = args.find(a => a.startsWith("--api="))?.slice(6) || "https://esquxzcfsylffuijvzec.supabase.co/functions/v1/travel";
const out = resolve(args.find(a => !a.startsWith("--")) || join(root, "dist", "trip"));
mkdirSync(out, { recursive: true });

execFileSync(process.execPath, [join(root, "trip", "build-standalone.mjs"), join(out, "index.html"),
  `--live=${api}`, "--split", "--no-webfonts", "--host-name=Placetta", "--host-href=/"], { stdio: ["ignore", "pipe", "inherit"] });

// This site's faces, after the app's own tokens so they win. The stacks are the ones site/government.css names: each
// real face first, then its metric-matched stand-ins, so a line does not move when the real file arrives.
appendFileSync(join(out, "app.css"), `
/* Placetta (scripts/trip-site.mjs): this site's type, from /fonts/fonts.css */
:root {
  --font: "Inter", "Inter Roboto", "Inter Arial", "Inter DejaVu", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  --serif: "Newsreader", "Newsreader Georgia", "Newsreader Times", "Newsreader Noto", "Newsreader DejaVu", "Iowan Old Style", Georgia, serif;
}
`);

const page = join(out, "index.html");
let html = readFileSync(page, "utf8");
const put = (find, add) => { if (!html.includes(find)) throw new Error(`trip-site: the built page has no ${find}`); html = html.replace(find, add); };
put('<link rel="stylesheet" href="app.css" />', '<link rel="stylesheet" href="/fonts/fonts.css" />\n<link rel="stylesheet" href="app.css" />');
put("<title>Trip by Tor | Hotels, Flights, Cars, Packages &amp; Things to do</title>", "<title>Hotels and flights | Trip by Tor on Placetta</title>");
put('<script src="app.js"></script>', '<script src="app.js"></script>\n  <script src="/track.js" defer></script>');   // which search and which seller, as on every page (site/track.js)
writeFileSync(page, html);

const kb = (f) => Math.round(readFileSync(join(out, f)).length / 1024);
console.log(`trip: ${out} (index.html ${kb("index.html")} KB, app.js ${kb("app.js")} KB, app.css ${kb("app.css")} KB)`);
