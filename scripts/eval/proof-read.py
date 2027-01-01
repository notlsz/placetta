#!/usr/bin/env python3
"""Re-reads every proof's page and records what was found (scripts/eval/proof-log.json), and what the app may claim
(src/forms/proofChecks.json).

usage: python3 -I scripts/eval/proof-read.py PROOFS.json [LOG.json] [CHECKS.json]
PROOFS.json is the list of {id, read, quote} the registry carries (dump it with the snippet in scripts/eval/proof.ts).
Each page is fetched with curl through the session's proxy (with a browser's user agent, then curl's own: some .gov
sites wall off one and not the other); the quote must appear in the page's text after whitespace, quotes and spacing
before punctuation are normalized. A quote found today is logged with today's date. Pages that refuse automated requests
(403 or a bot wall) were read through a browser-grade fetch (WebFetch) instead: they are logged as method "webfetch"
with the day they were last read that way, which this script can't advance. Pages that refused even that were read by a
person in a real browser and the sentence copied as it appears: they are logged as method "browser" (BROWSER_SEEN), with
that day.

The checks file is what keeps the app's claims current: for each (page, quote) found, the day it was last seen. A plan
row claims a requirement only while its quote was seen within the last 90 days (src/plan/ask.ts); after that, or when a
re-read no longer finds it, the row abstains and names who to ask. Run this at least monthly."""
import datetime, hashlib, html, json, os, re, subprocess, sys, tempfile, time, urllib.parse


def proof_key(read, quote):
    """cyrb53 of the page and the quote over UTF-16 code units, base 36: src/plan/ask.ts proofKey, the same keys."""
    M = 0xFFFFFFFF
    imul = lambda a, b: (a * b) & M
    b = (read + "\n" + quote).encode("utf-16-le")
    h1, h2 = 0xdeadbeef, 0x41c6ce57
    for i in range(0, len(b), 2):
        c = b[i] | (b[i + 1] << 8)
        h1 = imul(h1 ^ c, 2654435761); h2 = imul(h2 ^ c, 1597334677)
    h1 = imul(h1 ^ (h1 >> 16), 2246822507); h1 ^= imul(h2 ^ (h2 >> 13), 3266489909)
    h2 = imul(h2 ^ (h2 >> 16), 2246822507); h2 ^= imul(h1 ^ (h1 >> 13), 3266489909)
    n = 4294967296 * (2097151 & h2) + (h1 & M)
    d = "0123456789abcdefghijklmnopqrstuvwxyz"; out = ""
    while True:
        n, r = divmod(n, 36); out = d[r] + out
        if not n: return out

WEBFETCH = set("""sj-business-tax sj-building-ti sj-fire-systems sj-sign sj-building-final scc-plan-check
ac-health-permit oak-zoning oak-business-tax ma-dua ma-food-manager ma-allergen ma-tax nyc-cb-notice ny-dos-1336 ny-dos-pub
cbp-5106 cbp-301 cbp-ace fda-ffr ca-cdph-pfr ca-edd-de1 co-tax co-ui tx-twc chi-plan-review chi-limited wa-sos hen-license
cup-license cup-building dly-license dly-building fre-business-tax tor-license gln-brc mil-license smc-health-permit ca-abc""".split())
# pages that refuse curl, read word for word through WebFetch (asked whether the exact sentence is on the page), by day
WEBFETCH_SEEN = {
    # San José's tenant improvement page, its final inspection and the Fire Department's express plan review, three of
    # the sentences nearing their 90 days: each asked of WebFetch word for word on 2026-12-30, from a search's link (its
    # stored copy, which states no day of its own; the tenant improvement page says "Updated: 03/30/2026"). Each stands
    # as quoted. The sign permit's page (sj-sign) was not read that day: no search gave its address, and it waits
    "https://www.sanjoseca.gov/businesses/development-services-permit-center/start-your-project/commercial-industrial-properties/tenant-improvement": "2026-12-30",
    "https://www.sanjoseca.gov/your-government/departments-offices/planning-building-code-enforcement/building-division/inspections/inspection-success": "2026-12-30",
    "https://www.sanjoseca.gov/your-government/departments-offices/fire-department/fire-prevention-permits/fire-development-construction-permit-appointments/fire-development-express-permit-appointments": "2026-12-30",
    # four of the pages /ask states from (src/ask/held.ts) answer curl 403 from here, so their first re-read (2026-12-31)
    # called six rows not found. Each sentence asked of WebFetch word for word that day, from a search of the agency's own
    # site: the passports' three, the BitLicense's, and Arizona's two stand as quoted. (New York City's marriage license
    # page is drawn by script and is read where that script asks for its words: FRAMES, below.)
    "https://travel.state.gov/content/travel/en/passports/get-fast.html": "2026-12-31",
    "https://www.dfs.ny.gov/banking/virtualcurrency.htm": "2026-12-31",
    "https://azdot.gov/autonomous-vehicles-testing-and-operating-without-driver": "2026-12-31",
    "https://azdot.gov/mvd/services/professional-services/vehicle-hire-licensing/faq": "2026-12-31",
    # two of the fee pages (src/forms/fees.ts) answer curl 403 from here, so the nightly re-read called their three new
    # rows not found on their first night (2026-12-26). Each line asked of WebFetch word for word, on its copies of
    # 2026-12-25: Santa Clara County's schedule has both lines; PHMSA's page has a table and not the sentence the row
    # quoted, so the row quotes the table's note now
    "https://files.santaclaracounty.gov/exjcpb1761/2026-08/feeschedule-fy27.pdf": "2026-12-25",
    "https://www.phmsa.dot.gov/registration/registration-overview": "2026-12-25",
    # sentences nearing their 90 days, each asked of WebFetch word for word on 2026-12-26 (its stored copy, which states
    # no day of its own): Henderson's Apply page had changed since 2026-10-18 ("registered", and a comma after
    # "license"); San José's business tax certificate (below) and Glendale's registration certificate stand as
    # quoted; Daly City's sentence is on its page without its full stop (read at www.dalycity.org, the address a
    # search gives for it)
    "https://www.cityofhenderson.com/government/departments/finance/business-licensing/apply-for-a-business-license": "2026-12-26",
    "https://www.glendaleca.gov/government/departments/community-development/licenses-permits-and-applications/license-and-permit-applications/business-registration-certificate": "2026-12-26",
    "https://dalycity.org/206/Guide-to-Commercial-Tenant-Improvement": "2026-12-26",
    # Henderson's business licence renews every six months (src/forms/beachhead.ts, hen-license, 2026-12-25): the city's
    # site answers curl 403; the FAQ's sentence was asked for word for word with WebFetch, which read its stored copy
    "https://www.cityofhenderson.com/government/departments/business-licensing/faqs": "2026-12-25",
    # two fee schedules (src/forms/fees.ts, 2026-12-25): Los Angeles County's and San José's sites refuse curl and a
    # browser in a data centre; each table read row by row with WebFetch
    "https://admin.publichealth.lacounty.gov/eh/docs/permit/public-health-financial-management-fee-schedule.pdf": "2026-12-25",
    "https://sanjoseca.gov/your-government/departments-offices/finance/business-tax-registration/business-tax-rates": "2026-12-25",
    # who needs no visa (src/visas/world.ts, 2026-12-24): the EU's Annex II, China's list of 50, Japan's of
    # 74 and the United Kingdom's ETA list of 83, each read whole with WebFetch, name by name
    "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:02018R1806-20251230": "2026-12-24",
    "https://s.nia.gov.cn/mps/zcjd/202507/t20250750_1011.html": "2026-12-24",
    "https://www.mofa.go.jp/j_info/visit/visa/short/novisa.html": "2026-12-24",
    "https://www.gov.kz/org/mfa/press/article/details/253813?lang=en": "2026-12-24",
    "https://www.k-eta.go.kr/portal/board/viewboarddetail.do?bbsSn=332884&tmpltNm=notice&locale=EN": "2026-12-24",
    "https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-eta-national-list": "2026-12-24",
    # 217 countries (src/visas/world.ts, 2026-12-21): refuse curl from here; each sentence read word for word with WebFetch
    "https://eservices.mhaiss.gov.na/visaonarrival": "2026-12-21",
    "https://france-visas.gouv.fr/en/web/france-visas/ghana": "2026-12-21",
    "https://punetejashtme.gov.al/en/regjimi-i-vizave-per-te-huajt/": "2026-12-21",
    "https://visa.visitsaudi.com/": "2026-12-21",
    "https://www.gov.bw/visa-applications/visa-application-tourism-visa": "2026-12-21",
    "https://www.gov.kz/org/mfa-amman/press/article/details/254014?lang=en": "2026-12-21",
    "https://www.mre.gov.py/visas-de-arribo-new/": "2026-12-21",
    # Cyprus's short-stay visa (src/visas/world.ts, 2026-12-20): refuses curl; each sentence read word for word with WebFetch
    "https://mfa.gov.cy/types-of-visa": "2026-12-20",
    # South Korea's K-ETA (the foreign ministry's page, which this session's shell can't reach): read word for word with WebFetch
    "https://mofa.go.kr/il-en/wpge/m_11422/contents.do": "2026-12-20",
    # food trucks (src/forms/mobileFood.ts): each sentence read word for word with WebFetch on 2026-12-18
    "https://admin.publichealth.lacounty.gov/eh/business/food-trucks-carts.htm": "2026-12-18",
    "https://nyc-business.nyc.gov/nycbusiness/description/mobile-food-vending-license": "2026-12-18",
    "https://nyc-business.nyc.gov/nycbusiness/description/restricted-area-permit": "2026-12-18",
    "https://cd.kingcounty.gov/en/dept/dph/certificates-permits-licenses/food-business-permits/mobile-food-business-permit": "2026-12-18",
    "https://media.southernnevadahealthdistrict.org/download/eh/2021/plan-review/applications/snhd-application-packet-food-non-permanent.pdf": "2026-12-18",
    "https://www.maricopa.gov/3977/Mobile-Food-Establishments": "2026-12-18",
    # San José's outdoor dining guide (src/forms/finish.ts, sj-sidewalk-seating): the city's site gives curl a 403; the
    # sentence was read in two halves through WebFetch, whose quotes stop at 125 characters
    "https://www.sanjoseca.gov/your-government/departments-offices/planning-building-code-enforcement/planning-division/start-a-new-project-or-use/planning-guides/conversion-of-parking-to-outdoor-uses-dining": "2026-12-06",
    # a maker of alcohol's TTB approval (src/forms/us-gaps.ts, ttb-brewer, ttb-winery, ttb-dsp): the session's shell can't
    # reach ttb.gov; each sentence was read word for word with WebFetch
    "https://www.ttb.gov/regulated-commodities/beverage-alcohol/beer/ttb-beer-brewers-notice": "2026-12-10",
    "https://www.ttb.gov/regulated-commodities/beverage-alcohol/wine/permits": "2026-12-10",
    "https://www.ttb.gov/regulated-commodities/beverage-alcohol/distilled-spirits/permits": "2026-12-10",
    # France's trade mark office (src/licenses/major.ts, fr-trademark): the session's shell can't reach inpi.fr
    "https://www.inpi.fr/realiser-demarches/propriete-intellectuelle/deposant-et-cout-dune-marque": "2026-12-04",
    # Los Angeles County's yearly health permit renewal (registry.ts, lac-health-permit renewsProof): the host gives curl no connection
    "https://publichealth.lacounty.gov/eh/posts/2021/07/29/annual-invoicing-deferred-sept-30-2021.htm": "2026-12-05",
    # Cupertino's yearly business licence fee (markets-us.ts, cup-license renewsProof): the city's site answers some of
    # curl's requests with 403; read with WebFetch, and by curl the same day
    "https://cupertino.gov/i-want-to/apply-for/business-license-application": "2026-12-12",
    "https://permits.lacounty.gov/?p=315": "2026-10-21",
    "https://publichealth.lacounty.gov/eh/inspection/how-to-obtain-restaurant-food-facility-permit.htm": "2026-10-21",
    "https://atlantaga.gov/government/departments/finance/office-of-revenue/frequently-asked-questions": "2026-10-21",
    "https://atlantaga.gov/home/showdocument?id=19215": "2026-10-21",
    "https://edd.ca.gov/en/payroll_taxes/am_i_required_to_register_as_an_employer": "2026-10-21",
    "https://www.sanjoseca.gov/your-government/departments-offices/finance/business-tax-registration/register-for-a-business-tax-certificate": "2026-12-26",
    "https://www.chicago.gov/content/dam/city/depts/bacp/general/Retail%20Food%20Guide.pdf": "2026-10-21",
    # what differs by kind of food business (src/forms/kinds.ts): each page refused curl (403, or no connection)
    "https://agriculture.ny.gov/food-business-licensing": "2026-10-21",
    "https://www.cdph.ca.gov/Programs/CEH/DFDCS/Pages/FDBPrograms/FoodSafetyProgram/PFRFAQs.aspx": "2026-10-21",
    "https://chicago.gov/content/city/en/sites/chicago-business-licensing/home/wholesalefood.html": "2026-10-21",
    # furniture (src/forms/kinds.ts): EUR-Lex answers curl with an empty 202 (a bot wall)
    "https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32023R0988": "2026-10-21",
    # the finishing pass (src/forms/finish.ts): pages that build their text in script, so curl gets the frame without it
    "https://www.skatteverket.se/foretag/arbetsgivare/arbetsgivarregistrering/registreradig.4.18e1b10334ebe8bc80003496.html": "2026-10-22",
    "https://cro.ie/registration/company/required-steps/": "2026-10-22",
    # the expansion cities (src/forms/expansion.ts): Auckland Council answers curl with 406
    "https://aucklandcouncil.govt.nz/en/licences-regulations/business-licences/food-businesses-quality-grading/open-food-business/apply-food-registration.html": "2026-10-23",
    # the verification pass (src/forms/verify.ts): Santa Clara County's DEH answers curl with 403
    "https://deh.santaclaracounty.gov/food-and-retail/compliance-retail-food-operations/submit-plan-review-restaurants-grocery-stores-and": "2026-10-23",
    # company formation and foreign qualification (src/forms/entities.ts): ilga.gov fails curl's certificate check and
    # sos.iowa.gov answers curl with 403; each sentence was read word for word with WebFetch
    "https://ilga.gov/Documents/legislation/ilcs/documents/080501800K50-10.htm": "2026-10-27",
    # Iowa's page read again on 2026-12-25 (WebFetch's copy of 23:37 UTC), each sentence asked word for word; the
    # limited liability company's foreign line is written with a space before its hyphen now, as the corporation's is
    "https://sos.iowa.gov/businesses/business-entity-forms-and-fees": "2026-12-25",
    # the plains states' filings (src/forms/states/plains.json): the Kansas Departments of Agriculture and Labor answer
    # curl with 403
    "https://www.agriculture.ks.gov/licenses/food-and-lodging-applications-and-licenses/license-information-food-safety": "2026-10-28",
    "https://www.dol.ks.gov/home/showpublisheddocument/68/639015674355270000": "2026-10-28",
    # the western states (src/forms/states/west.json): Alaska's commerce and DEC sites answer curl with 403
    "https://www.commerce.alaska.gov/web/cbpl/BusinessLicensing/ObtainBusinessLicenseNumber.aspx": "2026-10-28",
    "https://dec.alaska.gov/eh/fss/food/opening/": "2026-10-28",
    # the southern states' filings (src/forms/states/south.json): dor.ms.gov fails curl's certificate check and
    # revenue.support.tn.gov answers curl with 403; each sentence was read word for word with WebFetch
    "https://dor.ms.gov/business/sales-use-tax/register-taxes": "2026-10-28",
    "https://revenue.support.tn.gov/hc/en-us/articles/360058139252-SUT-10-Sales-and-Use-Tax-Account-Registering-for-an-Account": "2026-10-28",
    # the products pass (src/forms/states/products.json): Alaska DEC answers curl with 403 and New Hampshire's
    # agriculture.nh.gov drops the connection; each sentence was read word for word with WebFetch
    "https://dec.alaska.gov/eh/pest/registration": "2026-10-28",
    "https://agriculture.nh.gov/divisions/pesticide-control/registration.htm": "2026-10-28",
    # tobacco and vapor retailers (src/forms/sectors.ts): this session's shell reaches none of these hosts (the proxy
    # refuses them); each sentence was read word for word with WebFetch, whose quotes stop at 125 characters
    "https://comptroller.texas.gov/taxes/tobacco/tobacco-retailer-permit.php": "2026-12-09",
    "https://comptroller.texas.gov/taxes/tobacco/e-cig-retailer-permit.php": "2026-12-09",
    "https://cdtfa.ca.gov/taxes-and-fees/spctretailers.htm": "2026-12-09",
    "https://www.tax.ny.gov/pdf/current_forms/cigarette/dtf716i.pdf": "2026-12-09",
    "https://www.tax.ny.gov/bus/vpt/": "2026-12-09",
    "https://tax.illinois.gov/research/taxinformation/excise/tobacco.html": "2026-12-09",
    "https://www.flsenate.gov/Laws/Statutes/2024/Chapter569/All": "2026-12-09",
    "https://dor.wa.gov/manage-business/state-endorsements/cigarette-tobacco-and-vapor": "2026-12-09",
    # the federal licences for two licensed trades (src/forms/trades.ts, atf-ffl and dea-224): the shell can't reach
    # atf.gov or deadiversion.usdoj.gov
    "https://www.atf.gov/firearms/federal-firearms-licenses": "2026-12-09",
    "https://www.deadiversion.usdoj.gov/GDP/(DEA-DC-046R1)(EO-DEA154R1)_Pharmacist's_Manual_DEA.pdf": "2026-12-09",
    # Texas's mobile food vendor license (src/plan/preview.ts, SRC_TX_MFV): the shell can't reach dshs.texas.gov; the
    # sentence was confirmed on WebFetch's copy of the page, retrieved 2026-12-08
    "https://www.dshs.texas.gov/retail-food-establishments/permits-retail-food-establishments/mobile-food-vendors": "2026-12-08",
    # Florida's food trucks, carts and event vendors (src/plan/preview.ts, fl-mobile-food, fl-temporary-food): the
    # session's shell can't reach myfloridalicense.com
    "https://www2.myfloridalicense.com/hotels-restaurants/licensing/mobilefood-guide/": "2026-12-08",
    "https://www2.myfloridalicense.com/hotels-restaurants/licensing/temporaryevent-guide/": "2026-12-09",
}
# pages that refused curl and WebFetch alike (a 403, a Cloudflare wall, a page built in script), read by a person in a
# real browser and the sentence copied as it appears there, by day
BROWSER_SEEN = {
    # work visas and visits (src/visas/routes.ts): pages drawn by script, read in the founder's browser on 2026-12-02
    "https://www.immigration.govt.nz/visas/accredited-employer-work-visa/": "2026-12-02",
    "https://www.immigration.govt.nz/visas/visitor-visa/": "2026-12-02",
    "https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600": "2026-12-02",
    "https://www.iaa.govt.nz/for-migrants/who-can-give-advice/": "2026-12-02",
    # money transmitter statutes (src/licenses/major.ts): both sites refuse automated readers; read in the founder's
    # browser on 2026-12-02
    "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=FIN&sectionNum=2030": "2026-12-02",
    "https://www.nysenate.gov/legislation/laws/BNK/641": "2026-12-02",
    # mainland city and province portals (src/licenses/major.ts): drawn by script or closed to automated readers; read in
    # the founder's browser on 2026-12-02
    # (Guangdong read again in a browser on 2026-12-09: the sentence stands on the 企业开办专区 card)
    "https://www.gdzwfw.gov.cn/": "2026-12-09",
    # the verification pass (src/forms/verify.ts, PB): the county clerks' fictitious business name pages, the Illinois
    # LLC Act on ilga.gov, and the California Health and Safety Code on leginfo
    "https://www.lavote.gov/home/county-clerk/fictitious-business-names/general-info": "2026-10-24",
    "https://clerkrecorder.santaclaracounty.gov/business-services/apply-renew-or-refile-fictitious-business-name-fbn-statement": "2026-10-24",
    "https://www.ilga.gov/Documents/legislation/ilcs/documents/080501800K45-5.htm": "2026-10-24",
    "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=113948": "2026-10-24",
    "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=113947.1": "2026-10-24",
    # Hong Kong's Travel Industry Authority (src/forms/hkmo.json): its pages build their text in script; rendered in a
    # headless Chromium (Playwright) on 2026-12-03 and the sentence found in the page's text
    "https://www.tia.org.hk/en/licensing/travel-agents.html": "2026-12-03",
    "https://www.tia.org.hk/en/licensing/travel-agents/application-for-licence-and-business-permit.html": "2026-12-03",
    # Dallas's food establishment permit (src/forms/proof.ts, dal-food-permit): Consumer Health's page answers 404 since
    # 2026-12-01 and the sentence now stands on Development Services' health inspections page; this session's shell
    # can't reach dallascityhall.com, so it was read in a browser on 2026-12-07
    "https://dallascityhall.com/departments/sustainabledevelopment/buildinginspection/Pages/Health-Inspections.aspx": "2026-12-07",
    # Irvine's business licence checklist (src/forms/proof.ts, irv-license): the old PDF answers the city's not-found
    # page since 2026-12-01; its licensing page now links a new copy, dated 12.01.2026, with the same sentence. Read in a
    # browser on 2026-12-07 (this session's shell can't reach cityofirvine.gov)
    "https://www.cityofirvine.gov/sites/default/files/legacy-documents/business-license-application-checklist-12.01.2026.pdf": "2026-12-07",
    # Mississippi's manufactured food permit (src/forms/states/south.json, ms-msdh-manufactured): MSDH moved to a new
    # site and the old page answers its not-found page since 2026-12-06; the sentence stands on "Starting a Manufactured
    # Food Business". Read in a browser on 2026-12-07 (this session's shell can't reach msdh.ms.gov)
    "https://msdh.ms.gov/safe-food-water-and-housing/food-safety/food-facilities/manufactured-foods/starting-a-manufactured-food-business": "2026-12-07",
    # Milan's business portal (src/forms/europe.ts, it-mil-vicinato, it-mil-somministrazione) was rebuilt and its old
    # pages answer 404 since 2026-12-06; both sentences stand word for word on the new pages. Read in a browser on
    # 2026-12-07 (this session's shell can't reach fareimpresa.comune.milano.it)
    "https://fareimpresa.comune.milano.it/home/attivita-di-vendita/esercizi-di-vicinato": "2026-12-07",
    "https://fareimpresa.comune.milano.it/somministrazione-e-intrattenimento/somministrazione-all-interno-di-pubblici-esercizi-bar-ristorante-": "2026-12-07",
    # Milan's food business notice (it-mil-notifica): the city's 2017 copy of the form is gone; Lombardy's unified form,
    # in the regional bulletin of 19 Aug 2025 (Allegato A), carries the same heading. Read in a browser on 2026-12-07
    # (this session's shell can't reach regione.lombardia.it)
    "https://www.regione.lombardia.it/content/dam/rl/canali-tematici-servizi/11-attivita-produttive-imprese/01-commercio/modulistica-unificata/allegati-modulistica-unificata/SEO34_19-08-2025.pdf": "2026-12-07",
    # Milan's shop sign SCIA (it-mil-insegna): the paper form is gone, and the city's page says the SCIA is filed online
    # from the personal area of Milano Entrateonline. Read in a browser on 2026-12-07 (this session's shell can't reach
    # www.comune.milano.it)
    "https://www.comune.milano.it/servizi/impresa/pubblicita-permanente": "2026-12-07",
    # Istanbul's food business registration (src/forms/finish.ts, tr-ist-gida): the directorate's 8.12.2025 guide was
    # listed here at /Belgeler/, an address that answered 404 to curl from its first re-read and the directorate's own
    # not-found page in a browser on 2026-12-09; its "Gıda ve Yem işlemleri" page links a copy under /BelgelerArsiv/ that
    # asks for a sign-in. The row now quotes the ministry's own registration page, read in a browser on 2026-12-09 (this
    # session's shell can't reach tarimorman.gov.tr)
    "https://www.tarimorman.gov.tr/Konu/1052/gida-isletmesi-kayit-proseduru-istenen-bilgi-belge": "2026-12-09",
    # Minnesota's food licenses (src/forms/states/midwest.json, mn-mda-food and mn-mda-retail-food): the pages draw their
    # words by script, and a plain reader gets them without the sentences (the nightly sweep read 106 characters of words
    # on 2026-12-08). Both sentences stand word for word, read in a browser on 2026-12-09
    "https://www.mda.state.mn.us/food-feed/wholesale-food-handler-license": "2026-12-09",
    "https://www.mda.state.mn.us/food-feed/food-licenses": "2026-12-09",
    # Mississippi's retail food permit (src/forms/states/south.json, ms-msdh-retail): MSDH moved to a new site; the
    # sentence stands word for word on its retail food permits questions and answers page, read in a browser on 2026-12-09
    "https://msdh.ms.gov/safe-food-water-and-housing/food-safety/retail-food-permits-and-inspections-questions-and-answers": "2026-12-09",
    # Japan's statuses of residence (src/visas/routes.ts): the Immigration Services Agency's own pages, reached from its
    # menu (在留手続, then 在留資格から探す) and read in a browser on 2026-12-09, each sentence copied from the page's
    # Japanese text and not from the site's machine translation. This session's shell and WebFetch got no page from
    # moj.go.jp; the nightly re-read's curl reads moj.go.jp (jp-company-registration), and a day it finds them stands.
    "https://www.moj.go.jp/isa/applications/status/gijinkoku.html": "2026-12-09",
    "https://www.moj.go.jp/isa/applications/status/temporaryvisitor.html": "2026-12-09",
    # Los Angeles County's retail food plan check page (src/forms/proof.ts lac-plan-check, src/forms/kinds.ts
    # ca-takeout-restrooms), which took over its construction guide when construction-requirements-retail-food-facilities.htm
    # began answering "could not be found": reached from the county's menu (Inspections & Permits, Find Plan Check
    # Guidance, Retail Food Facility Plan Check) and read in a browser on 2026-12-09, the restroom sentence inside its
    # Toilet Facilities panel. This session's shell gets no connection to the host; WebFetch's copy of 2026-12-07 agreed.
    "https://admin.publichealth.lacounty.gov/eh/inspection/retail-plan-check.htm": "2026-12-09",
}
NOT_FOUND_NOTE = "the site's own not-found page"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128 Safari/537.36"


def decode(data):
    """A page's bytes as text, in its own character set (see the note in text_of)."""
    m = re.search(rb"charset=[\"']?([A-Za-z0-9_-]+)", data[:4000])
    try:
        return data.decode(m.group(1).decode(), errors="replace") if m else data.decode("utf-8")
    except UnicodeDecodeError:
        return data.decode("cp1252", errors="replace")
    except LookupError:
        return data.decode("utf-8", errors="replace")


# A link to one of a site's pages that ended on the site's home page: the page was not read. Poland's Biznes.gov.pl sent
# every address to its home page for a night's service break (2026-12-16, "Przerwa serwisowa"), in words WALL did not
# hold, the third notice in a week a list of words missed. A home page or a language's root asked for itself is a page
# like any other. The same rule as sentHome in src/qa/sweep.ts: the two readers judge the same pages.
HOME = re.compile(r"^/?(?:[a-z]{2}(?:-[a-z]{2})?/?)?(?:(?:index|home|default)(?:\.\w+)?)?$", re.I)
SENT_HOME = set()


def sent_home(asked, landed):
    a, l = urllib.parse.urlsplit(asked), urllib.parse.urlsplit(landed or "")
    host = lambda h: (h or "").lower().removeprefix("www.")
    return bool(l.netloc) and same_site(host(a.hostname), host(l.hostname)) and bool(HOME.match(l.path)) and not HOME.match(a.path)


# One site under two names: the same host, a host and one name under it, or two names under one parent that is a site's
# own (thaiembassy.org) and not a country's shelf (gov.uk, go.th). Thailand's foreign ministry sent every embassy's page
# to maintenance-page.thaiembassy.org/ for a night on 2026-12-25. The same rule as sameSite in src/qa/sweep.ts.
SHELF = re.compile(r"^(?:gov|govt|go|gob|gouv|gv|co|com|org|or|ac|edu|net|ne|nic|mil|state)\.[a-z]{2}$")


def same_site(a, l):
    up = lambda h: ".".join(h.split(".")[1:])
    own = lambda h: len(h.split(".")) >= 2 and not SHELF.match(h)
    return a == l or (own(a) and up(l) == a) or (own(l) and up(a) == l) or (own(up(a)) and up(a) == up(l))


# A page that is an empty frame: its own script (the city's content-loader.js) fetches the words from another address of
# the same government, so no reader that doesn't run scripts gets them at the page's own. New York City's Clerk
# (2026-12-31): /content/marriage-license is 10 KB of frame, and its words come from apps.nyc.gov's content service, where
# that script asks for them. The row keeps the page a person opens; the reader asks where the page asks.
FRAMES = [(re.compile(r"^https://www\.cityclerk\.nyc\.gov/content/([\w-]+)$"), r"https://apps.nyc.gov/content-api/v1/content/cityclerk/\1")]


def words_at(url):
    for page, words in FRAMES:
        if page.match(url):
            return page.sub(words, url)
    return url


def strings(x):
    """Every string in a JSON answer, in order: a frame's words come as JSON with the page's HTML inside."""
    if isinstance(x, str):
        return [x]
    if isinstance(x, dict):
        return [s for v in x.values() for s in strings(v)]
    if isinstance(x, list):
        return [s for v in x for s in strings(v)]
    return []


def text_of(url, ua=UA, lang=None):
    with tempfile.NamedTemporaryFile(delete=False) as t:
        path = t.name
    page, url = url, words_at(url)
    ask = ["curl", "-sS", "-L", "--compressed", "--max-time", "40", "-A", ua, *(["-H", "Accept-Language: " + lang] if lang else []), "-o", path, "-w", "%{http_code} %{url_effective}", url]
    r = subprocess.run(ask, capture_output=True, text=True)
    if r.returncode == 35 and "dh key too small" in r.stderr:
        # a server whose key exchange is older than this machine's OpenSSL takes by default (Mexico's wwwmat.sat.gob.mx,
        # 2026-12-26: no connection here, the page in any browser). Asked once more at the older level; the certificate
        # is checked as before
        r = subprocess.run(ask[:1] + ["--ciphers", "DEFAULT@SECLEVEL=1"] + ask[1:], capture_output=True, text=True)
    data = open(path, "rb").read(); os.unlink(path)
    code, _, landed = r.stdout.partition(" ")
    if sent_home(url, landed):
        SENT_HOME.add(page)
    else:
        SENT_HOME.discard(page)
    if not code.startswith("200"):
        return None, code
    if url != page:
        try:
            data = "<html><body>" + " ".join(strings(json.loads(data))) + "</body></html>"
            data = data.encode()
        except ValueError:
            pass
    if data[:4] == b"%PDF":
        with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as t:
            t.write(data); pdf = t.name
        # both readings of the page: laid out as printed, and in reading order (a two-column brochure splits sentences
        # across columns when laid out, so a quote is found in either)
        out = subprocess.run(["pdftotext", "-layout", pdf, "-"], capture_output=True, text=True).stdout + "\n\f\n" + subprocess.run(["pdftotext", pdf, "-"], capture_output=True, text=True).stdout; os.unlink(pdf)
        return out, "200"
    # the page's own charset when it declares one (gesetze-im-internet.de serves ISO-8859-1); else UTF-8 when the bytes
    # are valid UTF-8, and Windows-1252 when they aren't (planalto.gov.br declares none and serves it: read as UTF-8,
    # every accented letter of Brazil's migration law became a replacement mark and its quote was "not on the page")
    s = decode(data)
    s = re.sub(r"(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>", " ", s)
    s = re.sub(r"<[^>]+>", " ", s)
    return html.unescape(s), "200"


WALL = re.compile(r"verifying your browser|radware|perfdrive|access denied|request rejected|attention required|just a moment|are you a robot|captcha|enable javascript|incident id|"
                  # a site answering 200 with its stand-in while it is down: French customs' "Portail de secours" stood where
                  # the EORI page is on 2026-12-09 and was read as "the sentence is gone"
                  r"portail de secours|temporarily (?:unavailable|offline|out of service)|(?:under|down for|en cours de) maintenance|"
                  # a notice that names the hours and not the state: Thailand's foreign ministry on 2026-12-25, "System maintenance
                  # is scheduled to improve performance" under "ปิดปรับปรุงระบบชั่วคราว", where every embassy's page is
                  r"maintenance is scheduled|scheduled (?:system |site )?maintenance|\u0e1b\u0e34\u0e14\u0e1b\u0e23\u0e31\u0e1a\u0e1b\u0e23\u0e38\u0e07|"
                  # an agency that took its systems offline: Mississippi's MDES answered every address with "MDES Services are
                  # Offline ... will remain unavailable until further notice" from 2026-12-15, held here only by the page's length
                  r"(?:services?|systems?|website|site|portal) (?:is|are) (?:currently |temporarily )?offline|(?:taken|took|brought) [^.]{0,80}offline|unavailable until further notice|"
                  # the same stand-in in the site's own language: Poland's Biznes.gov.pl answered 200 with "Prace serwisowe:
                  # Strona Biznes.gov.pl jest czasowo niedostępna" on 2026-12-11 and its KRS sentence was called gone
                  r"prac(?:e|ami|ach) serwisow|przerw(?:a|y|ie|\u0119) (?:serwisow|techniczn|konserwacyjn)|(?:czasowo|tymczasowo|b\u0119dzie|jest) niedost\u0119pn|wartungsarbeiten|vor\u00fcbergehend nicht (?:verf\u00fcgbar|erreichbar)|"
                  r"temporairement indisponible|(?:en|em|in) (?:mantenimiento|manuten\u00e7\u00e3o|manutenzione)|temporalmente (?:no disponible|fuera de servicio)|"
                  r"temporariamente indispon\u00edvel|temporaneamente non disponibile|tijdelijk niet beschikbaar|"
                  r"\u30e1\u30f3\u30c6\u30ca\u30f3\u30b9\u4e2d|\u7cfb\u7edf\u7ef4\u62a4|\u7cfb\u7d71\u7dad\u8b77|\u7f51\u7ad9\u7ef4\u62a4|\uc810\uac80 ?\uc911|bak\u0131m \u00e7al\u0131\u015fmas\u0131", re.I)


# a site's own "not found" page, answered with 200: "404 Error", "Page not found", "The page you're looking for may have
# moved" (the Texas Secretary of State's whole old site on 2026-12-03), Thailand's "404 ข้อผิดพลาด". Looked for where a
# page names itself (its title and first heading), so a real page about Form 404 or a (404) phone number is still read.
NOT_FOUND = re.compile(r"(?:^|[^\w$.])404(?!\w)[^.]{0,40}(?:error|not found|ข้อผิดพลาด)|(?:error|not found)[^.]{0,40}(?<![\w$.])404(?!\w)|page not found|"
                       r"page (?:you(?:'re| are| were)? (?:looking for|requested|trying to reach) )?(?:may have |has |was |could |can)?(?:moved|been moved|been removed|not be found|n[o']t be found|no longer exists?)", re.I)


def not_found(text):
    """A short page that calls itself not found or moved, in its title, its first heading or the lines under it."""
    t = re.sub(r"\s+", " ", text or "").strip().replace("\u2019", "'")
    if len(t) >= 6000:
        return False
    # the title, then the first words after the site's menu: a not-found page says so in one of the two
    return bool(NOT_FOUND.search(t[:300]) or NOT_FOUND.search(t[-3500:] if len(t) > 3500 else t))


# a site that refuses a link straight to one of its pages: a short notice to start from its home page (Japan's law
# translation site, every page of it, from 2026-12-06), or that the session ran out. The same rule as GATE in
# src/qa/sweep.ts: the two readers judge the same pages.
GATE = re.compile(r"start (?:again )?from the (?:home|top|main) ?page|(?:go|return|proceed) to the (?:home|top|main) ?page (?:first|to (?:access|continue))|"
                  r"(?:session|link) (?:has )?(?:expired|timed out)|direct (?:links?|access) (?:to this page )?(?:is|are) not (?:allowed|permitted)|トップページから|ホームページから", re.I)


def walled(text, url=None):
    """A page that answered 200 with a bot wall, an empty shell or the site's own "not found" page: a few hundred
    characters, or a wall's own words on a short page. On 2026-12-01 these were read as "the sentence is gone" and 12
    rules stopped claiming over a wall; on 2026-12-03 a not-found page was read the same way (36 sentences)."""
    t = re.sub(r"\s+", " ", text or "").strip()
    return url in SENT_HOME or len(t) < 1500 or (len(t) < 6000 and bool(WALL.search(t))) or (len(t) < 3000 and bool(GATE.search(t))) or not_found(text)


STOPPED = re.compile(r"service has to be suspended|有關服務需停用|有关服务需停用|this service (?:has been|is) (?:discontinued|suspended|no longer (?:available|offered))|no longer accept(?:s|ing)? (?:new )?applications", re.I)


# sentences that say another program has stopped, on a page whose own is open: each read in its place on the day named, and
# left out before a page is asked whether it has stopped. Only the sentence as written: a second one on the same page counts.
# On 2027-01-01, the first whole re-read with `stopped`, these two were called stopped: New York City's outdoor dining page
# ends with a note on the pandemic's temporary program ("Temporary Open Restaurants Program"), under the Dining Out NYC
# program the row is about; Gibraltar's notice on Schengen visas says the United Kingdom's visa centres have closed for
# Gibraltar, which is why the Schengen visa the row states is the one to get (docs/LESSONS.md, 2027-01-01)
STOPPED_OTHER = [
    "NYC DOT is no longer accepting new applications under the temporary program.",          # 2027-01-01, nyc-outdoor-dining
    "UK Visa Application Centres (VACs) will no longer accept new applications for Gibraltar.",   # 2027-01-01, visa:gi-schengen
]


def stopped(text, quote):
    """The page's own words that its service has stopped, when the row's sentence doesn't already say so; else "".
    On 2027-01-01 (Macau's day) IAM's four advertising licences ended with the Advertising Law and each page said "the
    relevant service has to be suspended" above the same list of documents. The shop sign's sentence, about stamp duty,
    still stood there, so the re-read of 2026-12-31 called that row found and the plan went on sending shops to IAM
    (docs/LESSONS.md, 2026-12-31). A sentence that stands on a page that says the office has stopped is not a reading."""
    t = re.sub(r"\s+", " ", text or "")
    for other in STOPPED_OTHER:
        t = t.replace(other, " ")
    m = STOPPED.search(t)
    return m.group(0) if m and not STOPPED.search(quote or "") else ""


SITES = {}


def whole_site(url, status, fetch=None):
    """True when a page answered 404 or 410 and its site's home page did too: the site is down or refusing this reader,
    which says nothing about where the page is. Louisiana's health department answered "HTTP Error 404. The requested
    resource is not found." at every address, its home page included, on 2026-12-11, and two of its pages were listed
    as moved. A page gone from a site whose home page still answers is a moved page, as before."""
    m = re.match(r"(https?://[^/]+)(/.*)?$", url)
    if not (status or "").startswith(("404", "410")) or not m or (m.group(2) or "/") == "/":
        return False
    root = m.group(1) + "/"
    if root not in SITES:
        SITES[root] = not any(((fetch or text_of)(root, ua)[1] or "").startswith("200") for ua in (UA, "curl/8.5.0"))
    return SITES[root]


def unread_note(url, status, text, today, seen):
    """Why a page wasn't read today, for a sentence carried on the day it was last seen."""
    why = (f"the whole site answered HTTP {status[:3]}, its home page too," if whole_site(url, status) else "HTTP " + status) if text is None else NOT_FOUND_NOTE if not_found(text) else "the link ended on the site's home page" if url in SENT_HOME else "a bot wall or an empty page"
    return f"{why} on {today}; last seen {seen}"


def read_again(fetch, quote, tries=4, wait=5):
    """More reads of a page that answered with its site's own not-found page, for a sentence found there before.
    `fetch(ua)` returns (text, status). Thailand's Revenue Department answered its VAT page's address with the real
    page on about three requests in eight and its "404" page on the rest (measured 2026-12-05, seconds apart, whatever
    the agent), so one retry called a page gone that was there, and the next run found it again. Returns the first
    (text, status) that holds the sentence, or None when none of `tries` did."""
    for k in range(tries):
        if wait:
            time.sleep(wait)
        text, status = fetch("curl/8.5.0" if k % 2 == 0 else UA)
        if text is not None and norm(quote) in norm(text):
            return text, status
    return None


# The language a country's own sites are written in, by the ending of the address. A site that keeps one address for
# several languages picks one for a reader who names none, and may pick differently from one day to the next: Spain's
# Seguridad Social answered its employer registration page in Spanish on the afternoon of 2026-12-11 and in English
# that night ("Applications for Contribution Account Codes ... must be formalised by filling in the following forms:"),
# and the Spanish sentence, still there for anyone who asks in Spanish, was called gone. What chose was the site's
# cache, not the site: it answers "vary: Accept-Encoding" and "cdn-cache; desc=HIT", so every reader of one address
# gets the language of whoever asked first after the cache emptied, whatever language they ask in. An address the cache
# has never seen (one more query parameter) reaches the site itself, which answers in the language asked for.
OWN_LANGUAGE = {
    "es": "es-ES,es;q=0.9", "mx": "es-MX,es;q=0.9", "ar": "es-AR,es;q=0.9", "cl": "es-CL,es;q=0.9", "co": "es-CO,es;q=0.9", "pe": "es-PE,es;q=0.9",
    "de": "de-DE,de;q=0.9", "at": "de-AT,de;q=0.9", "ch": "de-CH,de;q=0.9,fr-CH;q=0.8,it-CH;q=0.7", "fr": "fr-FR,fr;q=0.9", "it": "it-IT,it;q=0.9",
    "pt": "pt-PT,pt;q=0.9", "br": "pt-BR,pt;q=0.9", "nl": "nl-NL,nl;q=0.9", "be": "nl-BE,nl;q=0.9,fr-BE;q=0.8", "se": "sv-SE,sv;q=0.9", "dk": "da-DK,da;q=0.9",
    "no": "nb-NO,nb;q=0.9,no;q=0.8", "fi": "fi-FI,fi;q=0.9", "pl": "pl-PL,pl;q=0.9", "cz": "cs-CZ,cs;q=0.9", "hu": "hu-HU,hu;q=0.9", "ro": "ro-RO,ro;q=0.9",
    "gr": "el-GR,el;q=0.9", "tr": "tr-TR,tr;q=0.9", "ru": "ru-RU,ru;q=0.9", "ua": "uk-UA,uk;q=0.9", "il": "he-IL,he;q=0.9", "sa": "ar-SA,ar;q=0.9",
    "ae": "ar-AE,ar;q=0.9", "jp": "ja-JP,ja;q=0.9", "kr": "ko-KR,ko;q=0.9", "cn": "zh-CN,zh;q=0.9", "tw": "zh-TW,zh;q=0.9", "hk": "zh-HK,zh;q=0.9",
    "mo": "zh-MO,zh;q=0.9,pt;q=0.8", "th": "th-TH,th;q=0.9", "vn": "vi-VN,vi;q=0.9", "id": "id-ID,id;q=0.9",
}
ENGLISH = "en-US,en;q=0.9"


def own_language(url):
    """The language to ask a page in, from its address's country ending; None where the ending names no one language."""
    m = re.match(r"https?://([^/:?#]+)", url)
    return OWN_LANGUAGE.get(m.group(1).rsplit(".", 1)[-1].lower()) if m else None


def fresh(url):
    """The same page at an address no cache holds yet: one more query parameter, before any fragment."""
    page, mark, frag = url.partition("#")
    return f"{page}{'&' if '?' in page else '?'}_={int(time.time() * 1000)}{mark}{frag}"


def other_language(fetch, url, quote):
    """A real page that doesn't hold the sentence is asked again in its country's own language, then in English, each
    first at its own address and then at one no cache holds, before the sentence is called gone. `fetch(lang, new)`
    returns (text, status); `new` asks at a fresh address. Returns the first (text, status) that holds the sentence, or
    None: a sentence in no reading is gone, as before."""
    for lang in [own_language(url), ENGLISH]:
        if not lang:
            continue
        for new in (False, True):
            text, status = fetch(lang, new)
            if text is not None and norm(quote) in norm(text):
                return text, status
    return None


# A page read in a browser or through WebFetch is one curl can't read: a wall, a refusal, a page drawn by script. A 404 or
# a 410 is none of those. It is the server saying the page is gone, and until 2026-12-09 the note said "curl got 404" and
# the page kept its browser day, so the moved-page list never saw it: Istanbul's food registration guide was cited at an
# address that answered 404 from its first re-read. Now the note says so in the words the moved list looks for.
GONE = ("404", "410")


def listed_note(status, text, today, on, how):
    """The note for a page listed as read in a browser or with WebFetch, which curl didn't find the sentence on."""
    if text is None and status in GONE:
        return f"HTTP {status} on {today}; {how} on {on}, last seen {on}"
    return f"curl got {status if text is None else 'the page without the sentence'}; {how} on {on}"


def norm(s):
    s = s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"').replace(" ", " ")
    s = re.sub(r"\s+", " ", s)
    s = re.sub(r"\s+([.,;:)])", r"\1", s)
    # French pages set a space inside their quotation marks one month and none the next (Montreal, 2026-12-05)
    s = re.sub(r"«\s+", "«", s); s = re.sub(r"\s+»", "»", s)
    # Chinese is set without spaces, and a page's markup leaves one where a tag closed: Macau's page reads "准照有效期："
    # in one element and "自簽發日起為期兩年。" in the next (2026-12-09, read as "the sentence is gone")
    s = re.sub(r"\s*([：；，。、！？（）])\s*", r"\1", s)
    # a fee schedule's row of dots between a filing's name and its fee is layout, as a line break is: Missouri's
    # Secretary of State saved its schedule again between 2026-12-30 and the next day's read with one dot fewer in two
    # rows (80 where 81 were quoted, 139 where 140), every fee as it was, and both rows were called gone. Four dots or
    # more, with the space after them, read as four; an ellipsis of three is the writer's and is left alone
    s = re.sub(r"\.{4,}\s*", "....", s)
    return s.strip().lower()


def states(text, lacks):
    """The words of `lacks` (a pattern) found on the page, or None: a page with a wall or nothing on it says nothing."""
    if not lacks or text is None or walled(text):
        return None
    m = re.search(lacks, norm(text), re.I)
    return m.group(0) if m else None


def last_look(log, fetch, today, wait=0):
    """One more read, when the run ends, of each page that answered 404 or 410 for a sentence found there before.
    Arizona's Corporation Commission answered 404 at six addresses (31 sentences, all found earlier that day) while
    its home page still answered, on the evening of 2026-12-16; minutes later every address gave 503 and "The requested
    service is temporarily unavailable. It is either overloaded or under maintenance.", and within the hour the pages
    were back with their sentences. A site going into maintenance looks, for a while, like a site that moved its
    pages, and a run takes most of an hour, so the pages are asked again at its end. `fetch(url, ua)` returns
    (text, status). Found: read today. Answering anything but not-found now (a 503, a wall, a timeout, or its home
    page gone too): carried in those words, not listed as moved. Still not found, or a real page without the
    sentence: left as it was, for someone to find where it went. Returns the entries it looked at."""
    gone = [e for e in log if "last seen" in e.get("note", "") and e["note"].startswith(("HTTP 404", "HTTP 410"))]
    if gone and wait:
        time.sleep(wait)
    pages = {}
    for e in gone:
        url = e["read"]
        if url not in pages:
            m = re.match(r"(https?://[^/]+)", url)
            SITES.pop(m.group(1) + "/", None)  # the home page is asked again too
            pages[url] = fetch(url, UA)
        text, status = pages[url]
        seen = e["note"].rsplit("last seen ", 1)[1]
        if text is not None and norm(e["quote"]) in norm(text):
            n = norm(text); k = n.index(norm(e["quote"]))
            del e["note"]
            e.update(checked=today, method="curl", found=True, sha256=hashlib.sha256(n.encode()).hexdigest()[:16], context=n[max(0, k - 80):k + len(norm(e["quote"])) + 80])
        elif text is None:
            why = f"the whole site answered HTTP {status[:3]}, its home page too," if whole_site(url, status, fetch) else "HTTP " + status
            e["note"] = f"{why} on {today}; last seen {seen}"
        elif not_found(text) or url in SENT_HOME or walled(text, url):
            why = NOT_FOUND_NOTE if not_found(text) else "the link ended on the site's home page" if url in SENT_HOME else "a bot wall or an empty page"
            e["note"] = f"{why} on {today}; last seen {seen}"
    return gone


def merged(log, before, partial):
    """A read of a few proofs (fewer than half the log: a run checking the ones it just added) keeps every other entry
    the log already holds, so the checks file written from it still lets the app claim them. A full read (npm run
    proof:read) writes only what it read, so a proof taken out of the library leaves the log. Until 2026-12-09 a read of
    one new proof against the real files wrote a log of one and a checks file of one: every other claim in the app
    would have abstained (docs/LESSONS.md)."""
    if not partial:
        return log
    # keyed by id too: two proofs (a form and a kind's note, say) often quote one sentence from one page, and each keeps
    # its own entry (until 2026-12-09 evening a read of two new proofs collapsed 363 such pairs into one: docs/LESSONS.md)
    read = {(e["id"], e["read"], e["quote"]) for e in log}
    return [e for e in before if (e["id"], e["read"], e["quote"]) not in read] + log


def office(url):
    """The office a page belongs to: its host without the name of a server in front ("www", "s1", "apps2")."""
    host = urllib.parse.urlsplit(url).netloc.lower().split(":")[0]
    return re.sub(r"^(?:www|s|web|apps?|portal)\d*\.(?=[^.]+\.[^.]+)", "", host)


def same_office(log, bad):
    """{office: [ids]} for each office one of whose sentences is gone today: every other proof read on that office's
    pages. An office that changes one fee has usually changed its schedule, and its other pages keep the old numbers
    for months. Missouri's Secretary of State took $5 off every filing on 2026-10-01; on 2026-12-30 only the foreign
    LLC's form had been replaced at the address we read, so one sentence was called gone, while the FAQ, the
    "business.asp" page and the old forms on another server still said $105, $58 and $155, and five more rows went on
    being found, wrong. A sentence that leaves is a reason to read the office's own schedule and each of these again."""
    gone = set(bad)
    out = {}
    for e in log:
        if e["id"] in gone:
            out.setdefault(office(e["read"]), [])
    for e in log:
        o = office(e["read"])
        if o in out and e["id"] not in gone and e["id"] not in out[o]:
            out[o].append(e["id"])
    return {o: ids for o, ids in out.items() if ids}


def going_quiet(log, today, warn=60, limit=90):
    """[days left, id] for every sentence found but last seen `warn` days ago or more, soonest first. A sentence nobody
    has seen for `limit` days stops being claimed (MAX_PROOF_AGE, src/plan/ask.ts), and the pages this script can't
    read itself (WebFetch, a browser, a wall) keep their listed day, so each is named while there is still time to read
    it again. Until 2026-12-26 nothing named them: 46 rows read between October 18 and 27 were due to go quiet from
    January 16, and Henderson's sentence had changed on its page meanwhile (docs/LESSONS.md)."""
    day = datetime.date.fromisoformat
    return sorted([limit - (day(today) - day(e["checked"])).days, e["id"]] for e in log if e.get("found") and (day(today) - day(e["checked"])).days >= warn)


def main():
    proofs = json.load(open(sys.argv[1]))
    here = os.path.dirname(os.path.abspath(__file__))
    out_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(here, "proof-log.json")
    checks_path = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "..", "..", "src", "forms", "proofChecks.json")
    today = datetime.date.today().isoformat()
    # the day each WebFetch-only proof was last read that way (this script can't re-read them)
    try:
        before_all = json.load(open(out_path))
    except (OSError, ValueError):
        before_all = []
    before = {(e["read"], e["quote"]): e for e in before_all}
    cache, log, bad, retried, patient, spoken = {}, [], [], set(), set(), {}
    for p in proofs:
        url = p["read"]
        if url not in cache:
            for ua in [UA, "curl/8.5.0", UA]:  # a browser's agent, then curl's (mass.gov walls off the first); the proxy drops a connection now and then
                cache[url] = text_of(url, ua)
                if cache[url][1] == "200":
                    break
        text, status = cache[url]
        was = before.get((url, p["quote"]), {})
        # a sentence that was there last time and isn't now gets one more read before it is called gone: a page now and
        # then answers with a wall, or half a page, and the next request gets the real one
        if was.get("found") and (text is None or norm(p["quote"]) not in norm(text)) and url not in retried:
            retried.add(url); time.sleep(3)
            again = text_of(url, "curl/8.5.0" if text is not None and walled(text) else UA)
            if again[0] is not None and norm(p["quote"]) in norm(again[0]):
                cache[url] = again; text, status = again
        # still the site's own not-found page, for a sentence that was there last time: some sites answer one address
        # both ways from one second to the next (read_again), so it is asked a few more times before it is carried
        if was.get("found") and text is not None and not_found(text) and norm(p["quote"]) not in norm(text) and url not in patient:
            patient.add(url)
            got = read_again(lambda ua: text_of(url, ua), p["quote"])
            if got:
                cache[url] = got; text, status = got
        # a real page without the sentence may be the same page in another language (OWN_LANGUAGE): asked in its own,
        # then in English, past the site's cache when it has to be, each reading fetched once however many sentences
        # the page carries
        if text is not None and not walled(text, url) and norm(p["quote"]) not in norm(text):
            def in_language(lang, new):
                if (url, lang, new) not in spoken:
                    spoken[(url, lang, new)] = text_of(fresh(url) if new else url, UA, lang)
                return spoken[(url, lang, new)]
            got = other_language(in_language, url, p["quote"])
            if got:
                text, status = got
        entry = {"id": p["id"], "read": url, "quote": p["quote"], "checked": today}
        # a page recorded for what it doesn't ask (esign.ts SILENT): the day it starts asking, the record no longer holds
        added = states(text, p.get("lacks"))
        if added:
            entry.update(method="curl", found=False, note=f"the page now says \"{added}\"")
            bad.append(p["id"]); log.append(entry)
            continue
        if text is not None and norm(p["quote"]) in norm(text):
            n = norm(text); k = n.index(norm(p["quote"]))
            entry.update(method="curl", found=True, sha256=hashlib.sha256(n.encode()).hexdigest()[:16], context=n[max(0, k - 80):k + len(norm(p["quote"])) + 80])
            if stopped(text, p["quote"]):
                entry["stopped"] = stopped(text, p["quote"])
        elif was.get("found") and was.get("checked", "") > max(BROWSER_SEEN.get(url, ""), WEBFETCH_SEEN.get(url, "")) and (url in BROWSER_SEEN or url in WEBFETCH_SEEN or p["id"] in WEBFETCH or p["id"].split(":")[0] in WEBFETCH) and was.get("method") == "curl" and (text is None or walled(text, url)):
            # a page listed as read by WebFetch or in a browser that curl has since read itself: the later day curl saw
            # the sentence stands (until 2026-12-05 a day curl couldn't read it set the row back to the listed day,
            # weeks older, and the claim aged from there)
            entry.update(checked=was["checked"], method="curl", found=True, note=unread_note(url, status, text, today, was["checked"]))
        elif url in BROWSER_SEEN:
            on = BROWSER_SEEN[url]
            entry.update(checked=on, method="browser", found=True, note=listed_note(status, text, today, on, "read in a browser"))
        elif url in WEBFETCH_SEEN or p["id"] in WEBFETCH or p["id"].split(":")[0] in WEBFETCH:
            prev = before.get((url, p["quote"]), {})
            on = WEBFETCH_SEEN.get(url) or (prev.get("checked", "2026-10-18") if prev.get("method") == "webfetch" else "2026-10-18")
            entry.update(checked=on, method="webfetch", found=True, note=listed_note(status, text, today, on, "read with WebFetch"))
        elif (text is None or walled(text, url)) and before.get((url, p["quote"]), {}).get("found"):
            # the page couldn't be read today (a bot wall, a timeout): that is not evidence the sentence is gone, so the
            # day it was last seen stands, and the claim ages out MAX_PROOF_AGE days after it unless a read finds it again
            prev = before[(url, p["quote"])]
            entry.update(checked=prev["checked"], method=prev["method"], found=True, note=unread_note(url, status, text, today, prev["checked"]))
        else:
            entry.update(method="curl", found=False, note=f"HTTP {status}" if text is None else "sentence not on the fetched page")
            bad.append(p["id"])
        log.append(entry)
    # pages that answered not found are asked once more now the run is over (last_look): a site on its way into
    # maintenance answers 404 before it answers 503
    last_look(log, text_of, today, wait=120)
    log = merged(log, before_all, len(proofs) < len(before_all) / 2)
    json.dump(log, open(out_path, "w"), indent=1, ensure_ascii=False)
    checks = {}
    for e in log:
        if e["found"]:
            k = proof_key(e["read"], e["quote"])
            checks[k] = max(checks.get(k, ""), e["checked"])
    json.dump(dict(sorted(checks.items())), open(checks_path, "w"), indent=0, ensure_ascii=False)
    carried = [e["id"] for e in log if "last seen" in e.get("note", "")]
    moved = [e["id"] for e in log if "last seen" in e.get("note", "") and (e["note"].startswith(NOT_FOUND_NOTE) or e["note"].startswith("HTTP 404") or e["note"].startswith("HTTP 410"))]
    print(f"{len(log)} proofs: {sum(1 for e in log if e['method'] == 'curl' and e['found'] and 'last seen' not in e.get('note', ''))} found today with curl, {sum(1 for e in log if e['method'] == 'webfetch')} read with WebFetch, {sum(1 for e in log if e['method'] == 'browser')} read in a browser, "
          f"{len(carried)} unreadable today (last-seen day kept: {carried}), {len(bad)} not found: {bad}")
    halted = sorted({e["id"] for e in log if e.get("stopped")})
    if halted:
        # the sentence stands and the page says the service doesn't: read the page and say in the row what it says now
        print(f"{len(halted)} pages say their service has stopped, though the sentence still stands (read each, and write what it says now): {halted}")
    if moved:
        # not a wall and not an outage: the agency took the page down or moved it. Each is to be found at its new address
        # (and its sentence read there) before its last-seen day runs out.
        print(f"{len(moved)} of the unreadable answered with a not-found page (find where each moved): {moved}")
    for o, ids in same_office(log, bad).items():
        print(f"{o} changed a sentence, and may have changed its fees: read its own schedule, then each of its other {len(ids)} rows again, whatever was found today: {ids}")
    late = going_quiet(log, today)
    if late:
        print(f"{len(late)} sentences were last seen 60 days ago or more and stop being claimed at 90 (days left, id): {late}")


if __name__ == "__main__":
    main()
