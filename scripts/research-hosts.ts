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
 *  a private guide's, and every site that didn't open that day. With the offices that take an employer's contributions and
 *  a business's tax, and the places a country publishes its laws. */
const HAND: Record<string, string> = {
  AL: "e-albania.al", AM: "arlis.am e-register.am src.am", AT: "oegk.at wko.at", BE: "belgium.be fasfc.be fgov.be ibz.be inasti.be onss.be rsz.be", BG: "mfa.bg nssi.bg parliament.bg registryagency.bg",
  BH: "sijilat.bh", BW: "burs.org.bw", CA: "alberta.ca canada.ca ontario.ca quebec.ca", CH: "ahv-iv.ch ch.ch easygov.swiss", CL: "minsal.cl registrodeempresasysociedades.cl serviciomigraciones.cl sii.cl",
  CM: "impots.cm", CO: "rues.org.co", CR: "rnpdigital.com", CZ: "cssz.cz financnisprava.cz justice.cz mpsv.cz mzv.cz svscr.cz",
  DE: "arbeitsagentur.de bafa.de bfarm.de bmas.de bund.de bundesjustizamt.de bundesregierung.de bzst.de deutsche-rentenversicherung.de elster.de existenzgruendungsportal.de ihk.de zoll.de",
  DK: "virk.dk erhvervsstyrelsen.dk foedevarestyrelsen.dk skat.dk", EE: "agri.ee eesti.ee emta.ee politsei.ee riigiteataja.ee rik.ee ti.ee",
  ES: "agenciatributaria.es boe.es ipyme.org paeelectronico.es plataformapyme.es rmc.es sepe.es", FI: "etk.fi finlex.fi kela.fi prh.fi ruokavirasto.fi suomi.fi um.fi vero.fi ytj.fi",
  FR: "inpi.fr net-entreprises.fr service-public.fr welcome.businessfrance.fr welcometofrance.com", GE: "rs.ge", GR: "businessportal.gr et.gr", GT: "igssgt.org", HR: "fina.hr hok.hr hzzo.hr mirovinsko.hr nn.hr",
  IE: "fsai.ie irishstatutebook.ie localenterprise.ie revenue.ie", IS: "island.is mast.is utl.is", IT: "camcom.it esteri.it gazzettaufficiale.it inail.it inps.it normattiva.it registroimprese.it",
  KE: "kenyalaw.org nssf.or.ke", KR: "investkorea.org klri.re.kr", KZ: "egov.kz zan.kz", LI: "llv.li", LS: "rsl.org.ls", LT: "migracija.lt vmi.lt", LU: "gouvernement.lu lbr.lu public.lu",
  LV: "latvija.lv likumi.lv", MA: "directinfo.ma ompic.ma", MN: "legalinfo.mn", MT: "legislation.mt mbr.mt", MU: "edbmauritius.org govmu.org mra.mu", MW: "mra.mw", MY: "ssm.com.my", NA: "namra.org.na",
  NL: "belastingdienst.nl ind.nl kvk.nl nvwa.nl rijksoverheid.nl rvo.nl uwv.nl", NO: "altinn.no arbeidstilsynet.no brreg.no mattilsynet.no nav.no skatteetaten.no udi.no", PL: "zus.pl",
  PT: "iapmei.pt seg-social.pt", QA: "almeezan.qa", RO: "anaf.ro onrc.ro", RW: "rssb.rw", SA: "visitsaudi.com",
  SE: "av.se forsakringskassan.se livsmedelsverket.se migrationsverket.se riksdagen.se skatteverket.se tillvaxtverket.se verksamt.se", SI: "ajpes.si",
  SK: "minv.sk orsr.sk slov-lex.sk slovensko.sk socpoist.sk svps.sk", SN: "dgid.sn", SZ: "ers.org.sz", TN: "investintunisia.tn jibaya.tn registre-entreprises.tn", UY: "impo.com.uy", VN: "chinhphu.vn",
  XK: "atk-ks.org", ZA: "cipc.co.za", ZM: "zra.org.zm", ZW: "zimra.co.zw",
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
