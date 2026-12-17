/* The visa answers the website's /visas page gives, signed out: every short-visit route in the library whose own
   sentence is current today (src/visas/index.ts visaRoutes, the same rule Odelia answers by), as one small file the
   page reads. Nothing here is typed by hand: a route that goes stale drops out at the next build.
   Beside the routes: `passports`, every country a traveller's passport can be from (the app's own list of countries,
   src/geo/allCountries.ts, so nobody's is missing), and on a place `advise`, the country's own rule when its law
   restricts who may advise on immigration for pay (the page then shows the government's page and prepares nothing).
   npm run site:visas writes site/data/visas.json; `--check` exits 1 when the committed file has a route the library no
   longer vouches for. */
import { build } from "esbuild";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const out = join(mkdtempSync(join(tmpdir(), "visa-site-")), "v.mjs");
await build({ stdin: { contents: `export { visaRoutes, visaCountryName, VISIT_COUNTRIES, adviserRule } from "./src/visas/index.ts"; export { VISA_PORTAL_OF } from "./src/forms/visaPortals.ts"; export { allCountries } from "./src/geo/allCountries.ts";`, resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "esm", platform: "node", outfile: out, logLevel: "silent" });
const { visaRoutes, visaCountryName, VISIT_COUNTRIES, VISA_PORTAL_OF, adviserRule, allCountries } = await import(pathToFileURL(out).href);
const today = new Date().toISOString().slice(0, 10);
const host = (u) => { try { return new URL(u).host.replace(/^www\./, ""); } catch { return ""; } };
const nameOf = (code) => { const n = visaCountryName(code); return [n.en.replace(/^the /, ""), n.zh]; };
const places = [];
for (const code of VISIT_COUNTRIES) {
  const routes = visaRoutes({ to: code, today, purpose: "visit" }).map(({ route: r, seen, fee }) => ({
    id: r.id, name: [r.name.en, r.name.zh], who: [r.who.en, r.who.zh], stay: [r.employer.en, r.employer.zh], agency: [r.agency.en, r.agency.zh],
    url: r.proof.read || r.url, host: host(r.proof.read || r.url), quote: r.proof.quote, seen,
    ...(fee ? { fee: [fee.amount, fee.currency] } : {}), ...(r.only ? { only: r.only.nationals } : {}), ...(r.notFor ? { notFor: r.notFor } : {}), ...(VISA_PORTAL_OF[r.id] ? { online: 1 } : {}),
  }));
  if (!routes.length) continue;
  const rule = adviserRule(code, today);
  places.push({ code, name: nameOf(code), routes, ...(rule ? { advise: [rule.text.en, rule.text.zh, rule.url] } : {}) });
}
places.sort((a, b) => a.name[0].localeCompare(b.name[0]));
// every passport: the library writes Macau as MAC (and names it as the mainland's pages do), the country list as MO
const codes = new Set([...allCountries().map((c) => c.code), "US", ...places.map((p) => p.code)]);
if (codes.has("MAC")) codes.delete("MO");
const passports = [...codes].map((code) => [code, ...nameOf(code)]).sort((a, b) => a[1].localeCompare(b[1]));
const data = { countries: places.length, online: places.flatMap((p) => p.routes).filter((r) => r.online).length, places, passports };
const file = "site/data/visas.json", text = JSON.stringify(data) + "\n";
if (process.argv.includes("--check")) {
  const had = JSON.parse(readFileSync(file, "utf8")), now = new Set(places.flatMap((p) => p.routes.map((r) => r.id)));
  const gone = had.places.flatMap((p) => p.routes.map((r) => r.id)).filter((id) => !now.has(id));
  if (gone.length) { console.log(`site/data/visas.json names ${gone.length} route(s) the library no longer vouches for: ${gone.slice(0, 5).join(", ")}. Run npm run site:visas.`); process.exit(1); }
  console.log(`site/data/visas.json: ${had.countries} countries, every route still current`);
} else { writeFileSync(file, text); console.log(`${file}: ${data.countries} countries, ${places.reduce((n, p) => n + p.routes.length, 0)} routes, ${data.online} applied for online, ${passports.length} passports, ${text.length} bytes`); }
