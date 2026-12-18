/* Trip by Tor inside Placetta: placetta.com/trip/ (the founder, 2026-12-17: "integrate into placetta ... our platform
   will do the entire cycle from visa to starting business to flights, hotels").

   trip/ is the founder's repository notlsz/Tor-Trip, vendored as it is (docs/TRIP.md has the commit). This builds it
   the way its own CLAUDE.md says a public static host must get it, `--preview`, and fits it to this site's rules:

     the site's Content-Security-Policy    script-src 'self', so the script and the styles are files beside the page
     (vercel.json)                         (--split), never inline; no outside fonts (--no-webfonts)
     this site's type                      Inter and Newsreader from /fonts/fonts.css, the faces every Placetta page uses
     no code of ours on a page visit       a preview never calls /api, and nothing here adds a function or a rewrite
     honesty                               every page says the listings, prices and reviews are samples and that nothing
                                           can be booked; checkout is a door, not a form; search engines are asked not
                                           to index it

   Built, never committed (CLAUDE.md): `npm run build` runs this last, into dist/trip. To look at it locally:
   `node scripts/trip-site.mjs /tmp/trip && cd /tmp && python3 -m http.server` (then /trip/).
   Usage: node scripts/trip-site.mjs [outDir = dist/trip] */
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const out = resolve(process.argv[2] || join(root, "dist", "trip"));
mkdirSync(out, { recursive: true });

execFileSync(process.execPath, [join(root, "trip", "build-standalone.mjs"), join(out, "index.html"),
  "--preview", "--split", "--no-webfonts", "--host-name=Placetta", "--host-href=/"], { stdio: ["ignore", "pipe", "inherit"] });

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
put("<title>Trip by Tor | Hotels, Flights, Cars, Packages &amp; Things to do</title>", "<title>Trip by Tor on Placetta: flights and hotels (preview)</title>");
writeFileSync(page, html);

const kb = (f) => Math.round(readFileSync(join(out, f)).length / 1024);
console.log(`trip: ${out} (index.html ${kb("index.html")} KB, app.js ${kb("app.js")} KB, app.css ${kb("app.css")} KB)`);
