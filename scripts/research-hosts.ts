/* The official sites whose names don't say they are a government's (service-public.fr, kvk.nl, prh.fi), by country, for the
   world researcher (supabase/functions/research/hosts.json). A page counts as a government's by its name (gov.xx and the
   like) or when its host is here. Two ways in, both after the site was read:
     from the libraries   every host a form, a licence or a visa route quotes, under that country's own ending; their pages
                          are read again every night
     by hand (HAND)       opened, and named by its own title as the registry, the tax office, the food authority
     npm run research:hosts            writes the file
     CHECK=1 npm run research:hosts     fails when the file isn't what this makes (in test:world) */
import { readFileSync, writeFileSync } from "node:fs";
import { agencyHosts } from "../src/security/registry";
import { allCountries } from "../src/geo/allCountries";
import { governmentName } from "../supabase/functions/_shared/web/open";

const FILE = "supabase/functions/research/hosts.json";
/** Opened on 2026-12-23, each named by its own title. Left out: a free zone's site (its rules are one zone's), a region's,
 *  a private guide's, and every site that didn't open that day. */
const HAND: Record<string, string> = {
  AL: "e-albania.al", AM: "e-register.am", AT: "wko.at", BE: "belgium.be", BG: "registryagency.bg mfa.bg", BH: "sijilat.bh", CA: "alberta.ca canada.ca ontario.ca quebec.ca", CH: "ahv-iv.ch easygov.swiss",
  CL: "registrodeempresasysociedades.cl serviciomigraciones.cl sii.cl", CO: "rues.org.co", CR: "rnpdigital.com", CZ: "financnisprava.cz justice.cz mzv.cz svscr.cz",
  DE: "arbeitsagentur.de bmas.de elster.de existenzgruendungsportal.de ihk.de zoll.de", DK: "virk.dk erhvervsstyrelsen.dk foedevarestyrelsen.dk skat.dk", EE: "eesti.ee emta.ee politsei.ee rik.ee",
  ES: "paeelectronico.es rmc.es", FI: "prh.fi ruokavirasto.fi suomi.fi vero.fi ytj.fi", FR: "inpi.fr net-entreprises.fr service-public.fr welcometofrance.com", GE: "rs.ge", GR: "businessportal.gr", HR: "fina.hr hok.hr",
  IE: "fsai.ie localenterprise.ie revenue.ie", IS: "island.is mast.is utl.is", IT: "camcom.it esteri.it inps.it registroimprese.it", KR: "investkorea.org", KZ: "egov.kz", LI: "llv.li", LT: "vmi.lt", LU: "guichet.public.lu lbr.lu",
  MA: "directinfo.ma ompic.ma", MT: "mbr.mt", MU: "edbmauritius.org govmu.org", MY: "ssm.com.my", NL: "belastingdienst.nl ind.nl kvk.nl nvwa.nl rijksoverheid.nl rvo.nl uwv.nl",
  NO: "altinn.no brreg.no mattilsynet.no nav.no skatteetaten.no udi.no", PT: "seg-social.pt", RO: "anaf.ro onrc.ro", SE: "livsmedelsverket.se migrationsverket.se skatteverket.se verksamt.se", SI: "ajpes.si",
  SK: "minv.sk orsr.sk slovensko.sk svps.sk", TN: "registre-entreprises.tn", ZA: "cipc.co.za",
};
/** In the libraries for one city's or one emirate's own forms, or an embassy of somebody else: not where a country speaks. */
const ONE_PLACE = new Set(("invest.dubai.ae sedd.ae graz.at bruxelles.be montreal.ca toronto.ca vancouver.ca vch.ca bern.ch hra.dij.be.ch rsta.dij.be.ch stadt-zuerich.ch zh.ch ccb.org.co berlin.de frankfurt.de hamburg.de "
  + "stadt.muenchen.de stadt-koeln.de koeln.de muenchen.de stuttgart.de duesseldorf.de leipzig.de aarhus.dk kk.dk madrid.es algerianembassy.fi hel.fi lyon.fr paris.fr corkcity.ie dublincity.ie comune.milano.it regione.lombardia.it "
  + "hokeniryo1.metro.tokyo.lg.jp amsterdam.nl service.berlin.de fareimpresa.comune.milano.it warszawa19115.pl goteborg.se beyoglu.bel.tr").split(" "));
const out: Record<string, Set<string>> = {}, add = (cc: string, h: string) => (out[cc] ??= new Set()).add(h);
for (const [cc, hs] of Object.entries(HAND)) for (const h of hs.split(" ")) add(cc, h);
const codes = new Map(allCountries().map(c => [c.code === "GB" ? "uk" : c.code.toLowerCase(), c.code]));
for (const h of agencyHosts()) { const cc = codes.get(h.split(".").pop()!); if (cc && !["US", "RU", "BY", "IR", "KP", "SY", "CU"].includes(cc) && !governmentName(h) && !ONE_PLACE.has(h)) add(cc, h); }
// a host inside one already here says nothing more
const tidy = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)).map(([cc, s]) => [cc, [...s].filter(h => ![...s].some(p => p !== h && h.endsWith("." + p))).sort()]));
const text = "{\n" + Object.entries(tidy).map(([cc, hs]) => ` ${JSON.stringify(cc)}: ${JSON.stringify(hs)}`).join(",\n") + "\n}\n";
if (process.env.CHECK) { if (readFileSync(FILE, "utf8") !== text) { console.log(`${FILE} isn't what scripts/research-hosts.ts makes: npm run research:hosts`); process.exit(1); } console.log(`${FILE}: as made`); }
else { writeFileSync(FILE, text); console.log(`${FILE}: ${Object.values(tidy).flat().length} hosts in ${Object.keys(tidy).length} countries`); }
