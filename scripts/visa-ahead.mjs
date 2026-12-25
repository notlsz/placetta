/* The popular trips /visas has no settled answer for (docs/VISAS.md, "Read ahead"): the passports that travel most, to the places
   they go most, answered by the page's own rule (site/visas.js WAY). What it prints goes into public.visa_ahead
   (supabase/migrations/20261225020000_visa_ahead.sql), whose trips Odelia reads before anyone asks.
   node scripts/visa-ahead.mjs */
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
const d = JSON.parse(readFileSync("site/data/visas.json", "utf8")), J = {}; runInNewContext(readFileSync("site/visas.js", "utf8"), J);
const L = (s) => s.split(" "), place = new Map(d.places.map((p) => [p.code, p])), law = new Set([...d.places.filter((p) => p.advise).map((p) => p.code), ...d.more.filter((m) => m[3]).map((m) => m[0]), ...Object.keys(d.blocked)]);
const FROM = L("US CN IN GB DE FR JP KR CA AU BR MX ID PH VN TH NG PK BD RU TR ZA EG SA AE IT ES NL SG MY HK TW PL UA SE CH BE AT IE NZ IL AR CO CL PE KE GH MA LK NP KZ UZ RO GR PT CZ HU DK NO FI QA KW LB JO DZ TN VE EC DO");
const TO = L("FR ES US IT TR MX GB DE GR AT JP TH CN HK MY SA AE PT NL CA PL HR KR VN IN ID SG EG MA ZA CH AU BR AR PH DO CZ DK IE TW NZ KE TZ LK MV NP KH GE PE CO CL CR IS NO SE FI BE HU JO IL QA OM BH KW TN CY MT AL RS ME AM AZ KZ UZ LA MN JM BS PA EC UY MU SC FJ RW GH SN NG ET UG ZM NA BW");
let all = 0; const open = [];
for (const f of FROM) for (const t of TO) { if (f === t || law.has(t) || d.blocked[f]) continue; all++; if (J.__visaWay(place.get(t) ?? { code: t, routes: [] }, f, d.need).k === "open") open.push(f + ">" + t); }
console.log(`${all} popular trips, ${open.length} with no settled answer (${(100 - open.length / all * 100).toFixed(1)}% answered at once)\n${open.join(" ")}`);
