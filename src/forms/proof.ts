// Passage-level proof for the library's forms: for each, a sentence (or the opening of one) of under 25 words from the
// official page that states the requirement, the day it was read and the URL that was fetched to read it. `link` moves
// the row's source link to that page when the sentence isn't on the page the form linked before, so the link and the
// quote always match. Entries are copied from the page as fetched, never written from memory; scripts/eval/proof-log.json
// records how each page was fetched and scripts/eval/proof.ts checks every plan row of the accuracy sets against it.
// Forms added in src/forms/beachhead.ts carry their proof inline.
export type Proof = { quote: string; checked: string; read: string; link?: string };

const D = "2026-10-18";
/** A proof read from the form's own source page. */
const p = (read: string, quote: string): Proof => ({ quote, checked: D, read });
/** A proof read from another official page, which becomes the row's source link. */
const at = (read: string, quote: string): Proof => ({ quote, checked: D, read, link: read });

const BOS_GUIDE = "https://www.boston.gov/sites/default/files/file/2025/11/Eng%20resturant%20guide-.pdf";
const LAC_HOWTO = "https://admin.publichealth.lacounty.gov/eh/inspection/how-to-obtain-restaurant-food-facility-permit.htm";
// Los Angeles County's retail food plan check page, read in a browser on 2026-12-09: its construction guide moved here
// from construction-requirements-retail-food-facilities.htm, which now answers "could not be found"
const LAC_PLAN_CHECK = "https://admin.publichealth.lacounty.gov/eh/inspection/retail-plan-check.htm";
const SNHD_PACKET = "https://media.southernnevadahealthdistrict.org/download/eh/2022/plan-review/applications/snhd-application-packet-food-202207.pdf";
const KC_FOOD = "https://kingcounty.gov/en/dept/dph/certificates-permits-licenses/food-business-permits/permanent-food-business-permit";
const FFX_HEALTH = "https://www.fairfaxcounty.gov/health/permits/new-food-establishment";
const NY_LLC = "https://dos.ny.gov/node/16156";
const MA_ALLERGEN = "https://www.mass.gov/lists/food-allergen-awareness-guidance";
const NJ_REG = "https://www.nj.gov/treasury/revenue/gettingregistered.shtml";
const SJ_FIRE_EXPRESS = "https://www.sanjoseca.gov/your-government/departments-offices/fire-department/fire-prevention-permits/fire-development-construction-permit-appointments/fire-development-express-permit-appointments";
const SJ_PLANNING_APPS = "https://www.sanjoseca.gov/your-government/departments-offices/planning-building-code-enforcement/planning-division/start-a-new-project-or-use/applications-and-appointments";
const SCC_DEH_FIXED = "https://deh.santaclaracounty.gov/food-and-retail/compliance-retail-food-operations/restaurant-grocery-store-or-other-fixed-food";
const CDTFA_PUB73 = "https://www.cdtfa.ca.gov/formspubs/pub73.pdf";
const NV_TAX = "https://tax.nv.gov/faqs/register-a-business/";
const DAL_CO = "https://dallascityhall.com/departments/sustainabledevelopment/buildinginspection/Pages/certificate_occupancy.aspx";
const AUS_FOOD = "https://www.austintexas.gov/health/programs/fixed-food-establishments";
const FULTON_GUIDE = "https://FultonCountyGa.gov/-/media/Departments/Board-of-Health/Environmental-Health/Restaurant-Inspection/Link-List-Items/Starting-A-Food-Service-Business.pdf";
const FL_DBPR = "https://www2.myfloridalicense.com/hotels-restaurants/licensing/general/";
const MIA_BTR = "https://www.miami.gov/Business/Business-Tax-Receipt-BTR";
const ARL_FOOD = "https://arlingtonva.us/Government/Programs/Health/Environmental-Health/Food-Establishment-Plans-Construction";
const MARICOPA_QUALIFY = "https://www.wrr.maricopa.gov/DocumentCenter/View/5798/Responsibilities-to-Qualify-for-a-Permit-PDF";

export const PROOF: Record<string, Proof> = {
  /* federal */
  "irs-ss4": at("https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number", "You never have to pay a fee for an EIN."),
  "cbp-5106": at("https://govinfo.gov/content/pkg/FR-2024-05-24/pdf/2024-11495.pdf", "shall file CBP Form 5106 with the first formal entry."),
  // 19 CFR 142.4(a) on GovInfo, read with curl 2026-10-21 (CBP's own bond page only opened through WebFetch)
  "cbp-301": { quote: "unless a single entry or continuous bond on Customs Form 301, containing the bond conditions set forth in § 113.62 of this chapter,", checked: "2026-10-21",
    read: "https://www.govinfo.gov/content/pkg/CFR-2025-title19-vol2/pdf/CFR-2025-title19-vol2-part142.pdf", link: "https://www.govinfo.gov/content/pkg/CFR-2025-title19-vol2/pdf/CFR-2025-title19-vol2-part142.pdf" },
  "cbp-ace": at("https://govinfo.gov/content/pkg/FR-2024-05-24/pdf/2024-11495.pdf", "register an entity as an Importer of Record (IOR) in the Automated Commercial Environment (ACE)"),
  "fda-ffr": at("https://www.fda.gov/Food/GuidanceRegulation/FoodFacilityRegistration/ucm324780.htm", "requires food facilities that are required to register with FDA to renew such registrations."),
  "ttb-dealer": p("https://www.ttb.gov/nrc/retail-beverage-alcohol-dealers", "Registration must be made: Before engaging in business."),

  /* New York State and City */
  "ny-dos-1336": at(NY_LLC, "Organizers form an LLC by filing the Articles of Organization"),
  "ny-dos-pub": at(NY_LLC, "Failure to publish and file the Certificate of Publication with the Department of State within 120 days"),
  "ny-dtf-17": p("https://www.tax.ny.gov/bus/st/register.htm", "If you must register to collect sales tax and need information about how to register, see Tax Bulletin"),
  "ny-dol-100": p("https://dol.ny.gov/register-unemployment-insurance-0", "Liable employers pay into the unemployment fund and must register with us (NYSDOL)."),
  "ny-wcb": p("https://www.wcb.ny.gov/content/main/coverage-requirements.jsp", "Disability and Paid Family Leave benefits coverage is required for sole proprietorships with employees, including part-time employees"),
  "ny-sla-rw": p("https://ht.nyc-business.nyc.gov/nycbusiness/description/restaurant-wine-license", "The State Liquor Authority (SLA) gives this license to restaurants."),
  "nyc-cb-notice": p("https://sla.ny.gov/community-board-faqs", "notify their community board of their intention to apply for a liquor license 30 days before filing an application"),
  "nyc-co": p("https://www.nyc.gov/site/buildings/property-or-business-owner/certificate-of-occupancy.page", "No one may legally occupy a building until the Department has issued a CO or Temporary Certificate of Occupancy (TCO) ."),
  "nyc-dob-alt": p("https://www.nyc.gov/site/buildings/property-or-business-owner/renovating-kitchens-bathrooms.page", "Department of Buildings work permits are required for most construction projects."),
  "nyc-fpc": p("https://www.nyc.gov/site/doh/business/health-academy/food-protection-online-free.page", "To receive a certification, you must first complete the free Online Food Protection Course"),
  "nyc-fse": p("https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit", "A Food Protection Certificate (FPC) or course registration is needed when applying for the permit."),
  "nyc-sign": p("https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page", "A Sign permit (SG) must be filed for the copy (text or image) to be displayed."),

  /* California */
  "ca-llc-1": at("https://bpd.cdn.sos.ca.gov/llc/forms/llc-1.pdf", "Articles of Organization Limited Liability Company (LLC) Filing Fee - $70.00"),
  // the CDTFA's own Publication 73 (read with curl 2026-10-23); was San Francisco's restaurant guide, a city page cited for
  // a state permit on every California store's plan, San José's and LA's included
  "ca-cdtfa": { quote: "You must get a seller’s permit if you:", checked: "2026-10-23", read: CDTFA_PUB73, link: CDTFA_PUB73 },
  "ca-edd-de1": at("https://edd.ca.gov/en/payroll_taxes/step-1-register-as-an-employer/", "You must register as an employer within 15 days if you:"),
  // ca-food-manager and ca-food-handler: proved from the Health and Safety Code on leginfo (src/forms/verify.ts, 2026-10-24),
  // no longer from a Ventura County publication
  "ca-cdph-pfr": p("https://www.cdph.ca.gov/Programs/CEH/DFDCS/Pages/FDBPrograms/FoodSafetyProgram/ProcessedFoodRegistration.aspx", "PFR certificates are also required for general food warehouses."),
  "lac-plan-check": { quote: "submission steps needed to get approval before building, opening, or remodeling a restaurant, market, or food facility", checked: "2026-12-09", read: LAC_PLAN_CHECK, link: LAC_PLAN_CHECK },
  "lac-health-permit": at(LAC_HOWTO, "After payment of the Public Health Permit fee is made, the permit will be issued."),
  "la-btrc": p("https://finance.lacity.gov/tax-education/new-business-registration/how-register-btrc", "Once you completed the registration process, you will receive a temporary Business Tax Registration Certificate or Registration Number."),
  "la-ladbs": p("https://dbs.lacity.gov/services/plan-review-permitting/building-permits", "Building Permits are required for new constructions, additions, alterations, and demolition/removal of a building or structure."),
  "sj-business-tax": at("https://www.sanjoseca.gov/your-government/departments-offices/finance/business-tax-registration/register-for-a-business-tax-certificate", "must register for a Business Tax Certificate within 90 days of starting their business."),
  "sj-building-ti": p("https://www.sanjoseca.gov/businesses/development-services-permit-center/start-your-project/commercial-industrial-properties/tenant-improvement", "To obtain a building permit for a tenant improvement project, you must submit plans."),
  // the City's own pages (sanjoseca.gov refuses curl: read with WebFetch on 2026-10-23); were the economic development
  // site sjeconomy.com, which isn't the agency that issues either permit
  "sj-fire-systems": { quote: "Express plan review appointments for small sprinkler, suppression, and alarm projects for fire protection systems.", checked: "2026-10-23", read: SJ_FIRE_EXPRESS, link: SJ_FIRE_EXPRESS },
  "sj-sign": { quote: "Signs - Sign Permit Application", checked: "2026-10-23", read: SJ_PLANNING_APPS, link: SJ_PLANNING_APPS },
  "sj-building-final": p("https://www.sanjoseca.gov/your-government/departments-offices/planning-building-code-enforcement/building-division/inspections/inspection-success", "This final inspection is made after finish grading and the building is completed and ready for occupancy or use."),
  // the County of Santa Clara Department of Environmental Health's own page (deh.santaclaracounty.gov answers curl with a
  // Cloudflare wall: read with WebFetch on 2026-10-23)
  "scc-plan-check": { quote: "Before obtaining an operating permit, the layout of the food facility needs to be approved.", checked: "2026-10-23", read: SCC_DEH_FIXED, link: SCC_DEH_FIXED },
  // the county's own page (read with WebFetch on 2026-10-23). It was the City of Milpitas Building Safety handout: a
  // neighboring city's PDF cited as the source of a San José store's county permit (the 2026-10-23 sample review)
  "scc-health-permit": { quote: "After you have successfully completed one of these steps, you can file for an operating permit.", checked: "2026-10-23", read: SCC_DEH_FIXED, link: SCC_DEH_FIXED },
  "sf-business-registration": p("https://sftreasurer.org/registration", "In general, businesses must register if any of the below statements are true: Maintain a fixed place of business within San Francisco ."),
  // read 2026-12-13 (curl): Planning's page asks it of "any applicant" for a use that "may be considered" formula retail,
  // and its form packet says it "must accompany any Building Permit Application" for that use, chain or not
  "sf-formula-retail": { quote: "The Formula Retail Establishment Affidavit & Checklist must be submitted by any applicant seeking a permit for any of the uses", checked: "2026-12-13", read: "https://sfplanning.org/permit/chain-stores-businesses" },
  "sf-dph-plan-check": p("https://sf.gov/guide-building-and-remodeling-food-facility", "Submit your plans The process for getting a building permit includes review by the Department of Public Health."),
  "sf-dbi-building": p("https://www.sf.gov/learn-about-our-building-permit-review-processes", "Building permit projects must be sent to the required permitting agencies."),
  "sf-dph-health-permit": at("https://www.sf.gov/guide-opening-restaurant", "Apply for your Health Permit to Operate Apply within 6-8 weeks of your planned open date."),
  "sf-sign": p("https://sf.gov/step-by-step/get-permit-install-sign-or-awning", "Most exterior business signs and all awnings require a permit."),
  // the count that makes it apply, under its own heading on the City's guide for restaurants (read 2026-12-09)
  "sf-fire-assembly": { ...at("https://www.sf.gov/guide-opening-restaurant", "Place of Assembly permit If 50 people or more will gather in your business at any time, you will need this permit."), checked: "2026-12-09" },
  "irv-license": at("https://www.cityofirvine.gov/sites/default/files/legacy-documents/business-license-application-checklist-12.01.2026.pdf", "Ensure your OC Health or ABC permits are ready if you’re in food or beverage service."),
  "oc-plan-check": p("https://www.ochealthinfo.com/services-programs/environmental-health/plan-check", "Plan Approval: Congratulations on the approval of your submitted plans, which allows you to initiate construction."),
  "oc-health-permit": p("https://ochealthinfo.com/about-hca/public-health-services/environmental-health-division/food/food-facility-health-permit", "A health permit will be issued upon completion of a final inspection."),
  "sdg-business-tax": at("https://www.sandiego.gov/treasurer/taxesfees/btax", "All businesses operating in the City of San Diego are required to obtain a Business Tax Certificate."),
  "sdg-co": p("https://www.sandiego.gov/development-services/forms-publications/information-bulletin/585", "A Certificate of Occupancy is issued upon final approval of all inspections for work authorized under a building permit and associated permits."),
  "sdc-plan-check": p("https://www.sandiegocounty.gov/content/dam/sdc/deh/fhd/food/pdf/publications_plancheckreference.pdf", "The Plan Check Unit reviews and approves plans for the construction and remodeling of health-regulated facilities."),
  "sdc-health-permit": p("https://www.sandiegocounty.gov/content/dam/sdc/deh/fhd/food/pdf/publications_newbusiness664.pdf", "Apply for a Health Permit"),
  "ac-plan-check": p("https://health.alamedacountyca.gov/alameda-county-plan-check-guide-for-retail-food-facilities/", "shall receive plan approval before starting any new construction or remodeling of any facility for use as a retail food facility."),
  "ac-health-permit": at("https://www.oaklandca.gov/Business/For-Business-Owners/Starting-Your-Business", "will need permits from the Alameda County Department of Environmental Health."),
  "oak-zoning": p("https://www.oaklandca.gov/Planning-Building/Your-Commercial-Projects-Permits/Zoning-Clearance-Permit", "You’ll need to obtain the Zoning Clearance Permit before applying for your business tax certificate."),
  "oak-business-tax": at("https://www.oaklandca.gov/Business/For-Business-Owners/Starting-Your-Business", "need to file a Business Tax Certificate and pay an annual tax."),

  /* Texas */
  "tx-205": p("https://www.sos.texas.gov/business/form-205-instructions", "Title 1, chapter 3, subchapter A of the BOC governs the formation of an LLC"),
  "tx-503": p("https://www.sos.texas.gov/business/form-503-instructions", "a separate assumed name certificate must be filed for each assumed name."),
  "tx-ap201": p("https://comptroller.texas.gov/taxes/permit/", "You will need to apply using form AP-201, Texas Application (PDF) ."),
  "tx-twc": p("https://www.twc.texas.gov/services/register-tax", "register with the Texas Workforce Commission (TWC) within 10 days of becoming liable."),
  "tx-food-manager": p("https://www.dshs.texas.gov/food-managers", "The food manager certification is obtained by passing a DSHS or ANSI-CFP approved food manager certification examination."),
  "tx-food-handler": p("https://www.dshs.texas.gov/food-handlers/faq.aspx", "all food employees shall successfully complete an accredited food handler training course, within 30 days of employment."),
  "hou-co": p("https://www.houstonpermittingcenter.org/hpwcode1106", "The certificate is normally issued at the time of construction or when a remodel or change of use occurs."),
  "hou-sign": p("https://houstonpermittingcenter.org/building-code-enforcement/sign-administration", "Permits must be obtained before signs can be erected, altered, or repaired."),
  "hou-buildout": p("https://www.houstonpermittingcenter.org/hpwcode1148", "Buildout permits must be on-site for inspection."),
  "hou-plan-review": p("https://www.houstonhealth.org/food-permits/opening-food-establishment", "Plans must be submitted for the following: Construction of a food establishment."),
  "hou-food-dealer": p("https://www.houstonpermittingcenter.org/hhd1003", "If inspection is passed then an operating permit is invoiced and processed when payment is received."),
  "pla-co": p("https://content.civicplus.com/api/assets/tx-plano/d2490980-662a-4f38-8def-66070c8691e5", "A Certificate of Occupancy is required to occupy any building or property with nonresidential or multifamily uses."),
  "pla-plan-review": at("https://content.civicplus.com/api/assets/234824a7-ef4c-481f-8b7b-ab68b680a9fb", "The City of Plano Food Code requires that complete plans be submitted, reviewed and approved before any construction and/ or remodeling can begin."),
  "pla-food-permit": p("https://content.civicplus.com/api/assets/tx-plano/c39480c6-84db-4e2c-b253-d47e9ef3f83a", "No permit shall be issued or renewed until the applicable permit fee is paid."),

  /* Washington, Nevada, Illinois, Massachusetts */
  "wa-sos": at("https://sos.wa.gov/node/13051", "Certificate of Formation for a Limited Liability Company governed by RCW 25.15 is used to create a new business entity"),
  "wa-bls": p("https://dor.wa.gov/open-business/business-licensing-and-renewals-faqs", "You need a license if you meet one or more of the following criteria: Your business requires city and state endorsements."),
  // WAC 246-217-015(1) on the Legislature's own page, read with curl on 2026-12-11 (src/staffClock.ts reads its day count);
  // DOH's food worker page (doh.wa.gov/node/5754), the proof before, has answered the shell 403 since 2026-12-11
  "wa-food-worker": { quote: "All food service workers must obtain a food worker card within fourteen calendar days from the beginning of employment at a food service establishment", checked: "2026-12-11", read: "https://app.leg.wa.gov/WAC/default.aspx?cite=246-217-015", link: "https://app.leg.wa.gov/WAC/default.aspx?cite=246-217-015" },
  "sea-business-license": p("https://www.seattle.gov/licenses", "Anyone doing business in Seattle must have a Seattle business license tax certificate, also known as a business license or general business license."),
  "kc-plan-review": at(KC_FOOD, "Food business owners must submit plans for review before construction, remodeling, or changing ownership takes place."),
  "sea-food": p(KC_FOOD, "A successful plan review approval and pre-operational inspection are required prior to starting operations."),
  "sea-building": p("https://www.seattle.gov/office-of-economic-development/small-business/food-businesses/restaurants", "Final Inspections Once all permits have been approved and construction has been completed, final inspections need to be scheduled."),
  "nv-silverflume": at("https://dpbh.nv.gov/uploadedFiles/dpbhnvgov/content/Reg/Radiation-Machines/Docs/Informational_Notice_Secretary_of_State_Business_License_8-17-23ADA.pdf", "the person must obtain the state business license before conducting business in this State."),
  "nv-tax": p(NV_TAX, "You must have a Federal Identification Number (FEIN# or EIN) and Business License before registering for a tax permit."),
  "nv-esd": p(NV_TAX, "If you also need to be registered for Unemployment Insurance , DETR will share your details with the Department of Taxation."),
  "lv-license": p("https://lasvegasnevada.gov/Business/Business-License/Apply-For-A-Business-License", "This will provide you with the primary jurisdiction for your location, which determines where you must file for your business license."),
  "cc-business-license": at("https://www.clarkcountynv.gov/adobe/assets/urn:aaid:aem:0746bb4a-633d-43f6-85c8-875896f099a7/original/as/application-checklist-08-13-2026.pdf", "Proof that you have applied with the Southern Nevada Health District (SNHD)."),
  "snhd-food-handler": p("https://www.southernnevadahealthdistrict.org/?p=3661", "First-time applicants must demonstrate knowledge of safe food handling techniques to obtain their Food Handler Safety Training Card."),
  "snhd-cfsm": p(SNHD_PACKET, "A person in charge that is a Certified Food Safety Manager. (Attach copy of certification)"),
  "snhd-plan-review": at(SNHD_PACKET, "Plans are reviewed remotely on the day of the appointment."),
  "lv-food": at(SNHD_PACKET, "A Certificate of Occupancy or Temporary Certificate of Occupancy must be obtained prior to the final permitting inspection"),
  "il-tax": p("https://tax.illinois.gov/businesses/registration.html", "Register with us, using one of the above methods, before you make any purchases, sales, or hire an employee."),
  "il-ides": p("https://ides.illinois.gov/employer-resources/tax-employer-information.html", "You can access the form online through MyTax Illinois and then Register a new business (Form REG-1) ."),
  // IDPH's own food handler page, read with curl on 2026-12-11 (src/staffClock.ts reads its day count)
  "il-food-handler": { quote: "Generally, employees should receive training within 30 days of hire and may be required to renew their training every three years.", checked: "2026-12-11", read: "https://dph.illinois.gov/topics-services/food-safety/food-handler-training.html", link: "https://dph.illinois.gov/topics-services/food-safety/food-handler-training.html" },
  // Maricopa County's Environmental Health Code, Chapter VII (Rev 08/19/2026), read with curl on 2026-12-12 (src/staffClock.ts reads its day count)
  "mc-food-handler": { quote: "Maricopa County Environmental Health Code, within 30 days of performing any Food Employee activity.", checked: "2026-12-12", read: "https://www.maricopa.gov/DocumentCenter/View/5475/Chapter-7---Food-Employees-Certified-Food-Protection-Managers-PDF", link: "https://www.maricopa.gov/DocumentCenter/View/5475/Chapter-7---Food-Employees-Certified-Food-Protection-Managers-PDF" },
  // OHA's own food handler page, read with curl on 2026-12-12 (src/staffClock.ts reads its day count)
  // Utah Code 26B-7-413(2)(a), on the Legislature's own page, read with curl on 2026-12-12 (src/staffClock.ts reads its day count)
  "ut-food-handler": { quote: "completes an approved food handler training program within 14 days after the day on which the person begins employment that includes food handler services", checked: "2026-12-12", read: "https://le.utah.gov/xcode/Title26B/Chapter7/C26B-7-S413_2023050320230503.html", link: "https://le.utah.gov/xcode/Title26B/Chapter7/C26B-7-S413_2023050320230503.html" },
  // The 2026 Rules of the Albuquerque Food Service and Retail Ordinance, Part 16(B), read with curl on 2026-12-12 (src/staffClock.ts reads its day count)
  "abq-food-handler": { quote: "Valid Food Handler Card within thirty (30) days of employment in a Food", checked: "2026-12-12", read: "https://www.cabq.gov/environmentalhealth/documents/rules-of-the-fso-amendments_final_10-23-2026_unmarked.pdf", link: "https://www.cabq.gov/environmentalhealth/documents/rules-of-the-fso-amendments_final_10-23-2026_unmarked.pdf" },
  "or-food-handler": { quote: "Food service workers are required to get a food handler card within 30 days of beginning work.", checked: "2026-12-12", read: "https://www.oregon.gov/oha/ph/healthyenvironments/foodsafety/pages/cert.aspx", link: "https://www.oregon.gov/oha/ph/healthyenvironments/foodsafety/pages/cert.aspx" },
  "chi-sanitation": p("https://chicago.gov/city/en/depts/cdph/provdrs/food_safety/svcs/enroll_in_a_foodsanitationcertificationcourse.html", "To obtain a CDPH Foodservice Sanitation Manager Certificate you must attend and pass an approved course."),
  "chi-plan-review": at("https://www.chicago.gov/content/dam/city/depts/bacp/general/Retail%20Food%20Guide.pdf", "The Plan Review is coordinated between the Department of Public Heath and the Department of Buildings"),
  "chi-license": p("https://www.chicago.gov/city/en/sites/chicago-business-licensing/home/restaurantscafesgrocerystoresandmarkets.html", "A City of Chicago Retail Food Establishment license is required any time food is prepared, served, stored, sold, or distributed"),
  "chi-limited": at("https://www.chicago.gov/city/en/ofinterest/bus/retail.html", "the majority of retail establishments will be required to have a City of Chicago Limited Business License."),
  "ma-sos": at("https://www.sec.state.ma.us/divisions/corporations/download/c156c512dllccert.pdf", "Filing fee: $500"),
  "ma-tax": at("https://mass.gov/info-details/register-your-business-with-masstaxconnect", "Businesses are required to register with an EIN in MassTaxConnect."),
  "ma-dua": p("https://www.mass.gov/how-to/register-a-business-with-the-department-of-unemployment-assistance", "Employers who pay wages for work done in Massachusetts must register with DUA."),
  "ma-food-manager": at(MA_ALLERGEN, "each establishment must have a certified food protection manager trained in allergen awareness"),
  "ma-allergen": at(MA_ALLERGEN, "each establishment must have a certified food protection manager trained in allergen awareness"),
  "bos-cert": p("https://www.boston.gov/departments/city-clerk/how-apply-business-certificate", "Massachusetts law requires most businesses operating under a trade name to file with the City Clerk’s Office ."),
  "bos-cv": p("https://www.boston.gov/departments/licensing-board/how-get-common-victualler-license", "You must have this license before you can apply for a Food Service Health Permit from the Inspectional Services Department Health Division (ISD)."),
  "bos-food-permit": p("https://www.boston.gov/permitting/permits/food-service-permit", "Before you can serve food to the public, you need to apply for a Food Service Permit and pass a health inspection."),
  "bos-plan-review": p("https://www.boston.gov/permitting/permits/food-service-permit", "Depending on your situation, you may also need a Plan Review before we can issue your permit."),
  "bos-building": p(BOS_GUIDE, "File a building permit application for any necessary construction."),
  "bos-co": p(BOS_GUIDE, "Obtain a Certificate of Occupancy by submitting your Certificate of Occupancy Application."),
  "bos-site": p(BOS_GUIDE, "Apply for Site Cleanliness License."),

  /* Colorado, Pennsylvania, Georgia, Virginia, New Jersey */
  "co-sos": at("https://www.coloradosos.gov/pubs/business/helpFiles/LLCChecklist.pdf", "Filing Articles of Organization is how you form your LLC in the State of Colorado."),
  "co-tax": p("https://tax.colorado.gov/new-businesses", "you must apply for a Colorado sales tax license."),
  "co-ui": at("https://cdle.colorado.gov/employers/recruiting-hiring/new-employer-checklist", "To receive an unemployment account number, you may register your business online through MyBizColorado."),
  "den-tax": p("https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Department-of-Finance/Our-Divisions/Treasury/Business-Tax-Information/Business-Tax-FAQ", "or you have economic nexus, you are required to obtain a Denver sales tax license"),
  "den-zoning": p("https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Community-Planning-and-Development/Plan-Review-Permits-and-Inspections/Zoning-Permits/Apply-for-Commercial-Zoning-Permits", "If your plans meet the requirements of the zoning code and your permit fee has been paid, staff will issue the zoning permit."),
  "den-plan-review": p("https://denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Public-Health-Environment/Public-Health-Investigations/Food-Safety/Restaurant-Food-Establishment-Compliance", "Food Establishment Construction, Remodeling, and Plan Review Information See Plan Review Page for more information."),
  "den-food-license": p("https://www.denvergov.org/Government/Agencies-Departments-Offices/Agencies-Departments-Offices-Directory/Business-Licensing/Business-licenses/Retail-Food/Retail-food/New", "Your license will not issue until a proper zone use permit has submitted."),
  "pa-dos": at("https://www.pa.gov/agencies/dos/programs/business", "Online Filing Business Filing Services allows you to submit your filings electronically, but your application still requires human review."),
  "pa-tax": p("https://www.pa.gov/services/revenue/register-my-business-for-taxes", "New customers can register for various taxes without logging in to myPATH using the Pennsylvania Online Business Tax Registration."),
  "phl-tax-account": p("https://www.phila.gov/services/payments-assistance-taxes/taxes/get-a-tax-account/", "You also need a PHTIN to get a Commercial Activity License (CAL) , which is required to do any business in Philadelphia."),
  "phl-cal": p("https://www.phila.gov/services/permits-violations-licenses/get-a-license/business-licenses-permits-and-approvals/get-a-commercial-activity-license/", "You should always make sure you have a Commercial Activity License before applying for other business licenses."),
  "phl-food-safety": p("https://www.phila.gov/services/permits-violations-licenses/get-a-license/business-licenses/food-businesses/take-a-food-safety-certification-course", "You can apply and pay for your City of Philadelphia food safety certificate online, in person, or by mail."),
  "phl-plan-review": p("https://phila.gov/services/permits-violations-licenses/get-a-license/business-licenses/food-businesses/apply-for-a-plan-review-for-a-stationary-food-business/", "Anyone opening a stationary food business must submit a plan review for approval."),
  "phl-building": at("https://www.phila.gov/media/20260806124408/PB_007_F-EZ-Level-I-Commercial-Alterations-Standards-2021-Code.pdf", "Obtain permits for limited demolition and commercial alterations without submitting plans by meeting the Conditions and Design Limitations below."),
  "phl-food-license": p("https://www.phila.gov/services/business-self-employment/starting-a-business/business-licenses-permits-and-approvals/food-businesses/get-a-food-preparation-and-serving-license/", "You can apply for this license online using eCLIPSE or in person at the Permit and License Center."),
  "ga-sos": at("https://georgia.gov/register-llc-georgia-secretary-state", "You can register an LLC online, by mail, or in person."),
  "ga-tax": at("https://dor.georgia.gov/taxes/business-taxes/tax-registration", "must register for a sales and use tax number and certificate of registration regardless of whether all sales will be online"),
  "ga-food-manager": p("https://dph.georgia.gov/document/document/envhealthfoodfoodservice-rulespdf/download", "Enough certified food safety managers must be present whenever the establishment is in operation."),
  "va-tax": p("https://www.tax.virginia.gov/register-business-virginia", "While all new businesses are required to register with us online, the following reasons may prevent you from doing so:"),
  "va-vec": p("https://vec.virginia.gov/node/382", "The fastest and easiest way to register is through iFile/iReg ."),
  "va-food-manager": p("https://www.vdh.virginia.gov/environmental-health/food-safety-in-virginia/cfpm/", "Only facilities that meet the criteria for exemption in 12VAC5-421-55 B. or § 35.1-25 . will not need to have a CFPM."),
  "ffx-bpol": p("https://www.fairfaxcounty.gov/topics/starting-business-step-3-license-taxes", "All businesses with a physical location in Fairfax County — including home-based businesses — must have a business license"),
  "ffx-nonrup": p("https://www.fairfaxcounty.gov/plan2build/node/204", "A Non-RUP shall be deemed to authorize and is required for both the initial and continued occupancy and use of the building or land"),
  "ffx-plan-review": p(FFX_HEALTH, "The process to get a permit starts with a commercial plan review before construction begins."),
  "ffx-food-permit": p(FFX_HEALTH, "Upon completing a successful pre-occupancy inspection, the Health Department will issue a permit to operate."),
  "nj-formation": at(NJ_REG, "First, file a Certificate of formation/authorization."),
  "nj-reg": p(NJ_REG, "Second, after filing the certificate of formation/authorization, file the tax/employer registration form (Form NJ-REG)."),
  "edi-plan-review": p("https://www.nj.gov/health/ceohs/documents/phfpp/Chapter%2024%20w%20Cottage%20Food%20Rules%201-18-22.pdf", "A permit applicant or operator shall submit to the health authority properly prepared plans and specifications for review and approval before:"),
  "edi-food-license": p("https://cms2.revize.com/revize/edisonnj/document_center/Retail%20Food%20Fillable%20Application.pdf", "RETAIL FOOD APPLICATION"),

  /* the target markets' forms (src/forms/markets-us.ts, src/forms/more-us.ts) */
  "ca-llc-12": p("https://www.sos.ca.gov/business-programs/business-entities/statements", "Failure to file the required Statement of Information with the Secretary of State as outlined in statute may result in penalties"),
  "md-llc": p("https://dat.maryland.gov/sdat%20forms/artorgan.pdf", "FEES: (1) Certificate of Organization $100.00"),
  "md-cra": p("https://businessexpress.maryland.gov/start/taxes-and-insurance", "You can register tax accounts using the Maryland Comptroller's Combined Registration Application (CRA)."),
  "moco-plan-review": p("https://montgomerycountymd.gov/HHS/Resources/Files/L%26R/Guidance%20-%20DHHS%20Plan%20Review%20via%20DPS%2010_2024.pdf", "An HHS plan review & approval is required for any facility that sells or prepares food and drink items before a Building Permit"),
  "moco-food-license": p("https://www.montgomerycountymd.gov/department-health-human-services/about-us/licensure-regulatory-services/environmental-health-unit/food-service-facility-license", "A license must be obtained prior to opening a business."),
  "hi-llc": at("https://files.hawaii.gov/dcca/breg/registration/forms/llc-1.pdf", "State of Hawaii Nonrefundable Filing Fee: $50.00"),
  "hi-bb1": p("https://tax.hawaii.gov/geninfo/get/", "Complete the Form BB-1, State of Hawaii Basic Business Application, BB-1 Packet , and pay a one-time $20 registration fee."),
  "hi-ui": p("https://labor.hawaii.gov/ui/employer-registration/", "Liable employers must submit a tax report every quarter, even if there are no paid employees that quarter"),
  "ut-llc": p("https://commerce.utah.gov/corporations/business-entities/domestic-limited-liability-company/", "A Domestic Limited Liability Company (LLC) is formed by one or more individuals or entities through a special written agreement."),
  "ut-tax": p("https://tax.utah.gov/business/create-manage/tax-info-business/", "Taxpayer Access Point – TAP – Register your business, file and pay taxes, and manage your online account."),
  "ut-ui": p("https://jobs.utah.gov/ui/employer/public/osbr.aspx", "You will be required to setup a user account before you can start the employer registration process."),
  "va-llc": p("https://www.scc.virginia.gov/media/sccvirginiagov-home/business-home/business-faqs/llc-faqs/how-to-guide-form-a-virginia-limited-liability-company.pdf", "This how-to guide will walk you through forming a Virginia Limited Liability Company online in the new Clerk's Information System (CIS)"),
  "smo-license": p("https://www.cityofsanmateo.org/3323/Starting-a-Business", "Obtain a business license through the city"),
  "smc-plan-check": p("https://www.smchealth.org/food-facility-plan-check-process", "Plans must be received and approved before any construction or remodeling takes place."),
  // the form's page (smchealth.org/my-ehs-online-portal) answered 404 on 2026-10-18; the county's plan review FAQ says when the permit comes
  "smc-health-permit": at("https://www.smchealth.org/sites/main/files/file-attachments/20251104_plan_review_faqs.pdf", "Once your facility passes the final inspection, another invoice will be sent to you for the annual health permit fee."),
  // cupertino.gov refuses curl (403): read with WebFetch
  "cup-license": at("https://cupertino.gov/businesslicense", "All persons or entities conducting business within the City of Cupertino are required to obtain a business license"),
  // glendaleca.gov refuses curl (403): read with WebFetch
  "gln-brc": p("https://www.glendaleca.gov/government/departments/community-development/licenses-permits-and-applications/license-and-permit-applications/business-registration-certificate", "Every business located in Glendale, including subleases, is required to apply for"),
  "sgb-license": p("https://sangabrielcity.com/DocumentCenter/View/19742/City-Business-License-Guidelines-and-Fees-2023", "A Business License Certificate must be issued prior to conducting business."),
  "lac-business-license": p("https://ttc.lacounty.gov/business-license-requirements-2/", "you must confirm that your business activity is one that the County licenses."),

  /* Read on 2026-10-21 for the strict accuracy set (scripts/eval/strict): the top cities' forms that had no quote on
     record, so the plan abstained on them. Each sentence was copied from the fetched page (atlantaga.gov refuses curl,
     so its two were read word for word through WebFetch). */
  "dal-co": p(DAL_CO, "shall not use or change the use of a building, a portion of a building, or land without obtaining a Certificate of Occupancy"),
  "dal-food-permit": p("https://dallascityhall.com/departments/sustainabledevelopment/buildinginspection/Pages/Health-Inspections.aspx", "Food establishment permits are required for restaurants, bars, grocery stores, schools, and other retail food establishments."),
  "dal-plan-review": at("https://dallascityhall.com/departments/codecompliance/consumer-health/Pages/default.aspx", "If you are building a new food or drink establishment or remodeling an existing facility: Apply on DallasNow"),
  "aus-co": at(AUS_FOOD, "is required to obtain a Certificate of Occupancy after a new or remodeled construction"),
  "aus-food-plan-review": p(AUS_FOOD, "Plan Review — required for new construction and remodels."),
  "aus-food-preopening": p(AUS_FOOD, "Pre‑Opening Inspection — required for all new establishments, remodeled facilities, and changes of ownership."),
  "aus-food-permit": at(AUS_FOOD, "To operate a food business in Austin or Travis County, you must obtain a Food Enterprise Operating Permit."),
  "atl-license": p("https://atlantaga.gov/government/departments/finance/office-of-revenue/frequently-asked-questions", "Current state law mandates that you register your business in the municipality or jurisdiction where it is located."),
  // Fulton County's restaurant inspection page answers 404 since; its starting guide says both steps
  "fulton-plan-review": at(FULTON_GUIDE, "the facility must undergo a plan review process."),
  "fulton-food-permit": at(FULTON_GUIDE, "All food service operations must receive a food service permit from Environmental Health Services to operate in Fulton County."),
  "dc-otr": p("https://dlcp.dc.gov/node/1621001", "All applicants for a Basic Business License must be registered and in good standing with the DC Office of Tax and Revenue."),
  "dc-does": p("https://unemployment.dc.gov/page/employer-service-portal", "Any business that has employees working in the District of Columbia is required to register online at essp.does.dc.gov"),
  "dc-food-manager": at("https://dlcp.dc.gov/node/1806261", "All applicants for a Basic Business License for a Food Services Business, must have a Certified Food Protection Manager"),
  "dc-plan-review": p("https://dchealth.dc.gov/sites/default/files/dc/sites/doh/publication/attachments/FS%28redtop%29%20-%20Plan%20review%202018%20v2.pdf", "Plans are to be submitted: before construction of a food establishment, before conversion of an existing structure to a food establishment;"),
  "dc-co": p("https://dob.dc.gov/sites/default/files/dc/sites/dob/Certificate%20of%20Occupancy--A%20Quick%20Guide.pdf", "verifies that the use of a building, structure, or land in the District complies with the legal and safety standards"),
  "dc-food": at("https://dlcp.dc.gov/service/business-licensing-division", "Business Licensing at DLCP issues the licenses that businesses need to operate legally in the District."),
  "jc-co": p("https://www.jerseycitynj.gov/cityhall/HousingAndDevelopment/businesses", "Per City Code, a Certificate of Occupancy is required for new construction, major renovations or changes in building use."),
  "jc-food-license": p("https://www.jerseycitynj.gov/cms/one.aspx?pageId=7214272", "Find HHS licensing applications for beauty salons, barbershops, body art, kennels, pet shops, shelters and retail food establishments."),
  "fl-sunbiz": at("https://www.flsenate.gov/Laws/Statutes/2025/605.0201", "One or more persons may act as authorized representatives to form a limited liability company by signing and delivering articles of organization"),
  "fl-dor": at("https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx", "If they are, you must register to collect sales tax or pay use tax."),
  "fl-food-manager": p("https://www2.myfloridalicense.com/hotels-restaurants/food-lodging/food-manager/", "Florida law requires food managers to complete training and pass a certification exam within 30 days of employment."),
  "fl-dbpr": p(FL_DBPR, "to obtain a license from the division before commencing operation."),
  "fl-dbpr-plan": at(FL_DBPR, "operators of public food service establishments to submit properly prepared facility plans and specifications to the division for review and approval"),
  "mia-btr": p(MIA_BTR, "Every business needs to obtain a Business Tax Receipt to operate in the City (also known as an Occupational License)."),
  "mdc-btr": at(MIA_BTR, "In addition, every business is also required to obtain a Miami-Dade County Local Business Tax Receipt (formerly known as an Occupational License)."),
  "mia-cu": at(MIA_BTR, "Most businesses need a CU before they can get a BTR."),
  "arl-bpol": p("https://www.arlingtonva.us/Government/Programs/Taxes/Business-License-and-Taxes", "Businesses operating in or from Arlington County must register and obtain a business license within 75 days of starting operations"),
  "arl-plan-review": p(ARL_FOOD, "you will need to submit a food service establishment plan."),
  "arl-food-license": p(ARL_FOOD, "Once your plans are approved and you pay the appropriate fees, you may apply for a food establishment license."),
  "az-llc": at("https://www.azleg.gov/ars/29/03201.htm", "One or more persons may act as organizers to form a limited liability company by delivering to the commission for filing the articles"),
  "az-tpt": p("https://azdor.gov/business/transaction-privilege-tax/tpt-license", "they must register with both agencies at the same time by completing an Arizona Joint Tax Application (Form JT-1/UC-001)"),
  "mc-plan-review": at(MARICOPA_QUALIFY, "All establishments and premises undergoing remodeling or construction must meet current code and Department requirements and follow the plan review permitting process."),
  "mc-food-permit": at(MARICOPA_QUALIFY, "Prior to approval of a permit to operate, the establishment and operator must demonstrate sufficient compliance with all applicable regulations."),
  "phx-co": p("https://www.phoenix.gov/administration/departments/pdd/residential-building/resident-plan-reviews/certificate-of-occupancy.html", "A CofO is required for the following projects: New commercial and residential structures Tenant improvement of a newly occupied space"),

  // food trucks (src/forms/mobileFood.ts), each read on the agency's page on the day given (WebFetch; Texas's and Florida's
  // with src/plan/preview.ts's rows on 2026-12-08)
  "tx-dshs-mfv": { quote: "Beginning July 1, 2026, all MFVs must be licensed with the Texas Department of State Health Services", checked: "2026-12-08", read: "https://www.dshs.texas.gov/retail-food-establishments/permits-retail-food-establishments/mobile-food-vendors", link: "https://www.dshs.texas.gov/retail-food-establishments/permits-retail-food-establishments/mobile-food-vendors" },
  "fl-dbpr-mfdv": { quote: "There are three categories of mobile food vehicles licensed by the division", checked: "2026-12-08", read: "https://www2.myfloridalicense.com/hotels-restaurants/licensing/mobilefood-guide/", link: "https://www2.myfloridalicense.com/hotels-restaurants/licensing/mobilefood-guide/" },
  "lac-mff-permit": { quote: "Public Health permits and inspects all mobile food facilities in Los Angeles County.", checked: "2026-12-18", read: "https://admin.publichealth.lacounty.gov/eh/business/food-trucks-carts.htm", link: "https://admin.publichealth.lacounty.gov/eh/business/food-trucks-carts.htm" },
  "nyc-mfv-license": { quote: "There is no waiting list to apply for this license.", checked: "2026-12-18", read: "https://nyc-business.nyc.gov/nycbusiness/description/mobile-food-vending-license", link: "https://nyc-business.nyc.gov/nycbusiness/description/mobile-food-vending-license" },
  "nyc-mfv-permit": { quote: "This permit lets you sell food from a mobile unit on private property.", checked: "2026-12-18", read: "https://nyc-business.nyc.gov/nycbusiness/description/restricted-area-permit", link: "https://nyc-business.nyc.gov/nycbusiness/description/restricted-area-permit" },
  "chi-mobile-food": { quote: "Both license types require the operator to also obtain a Shared Kitchen User license in order to service the truck at a licensed commissary kitchen", checked: "2026-12-22", read: "https://www.chicago.gov/city/en/sites/chicago-business-licensing/home/mobilelicenses.html", link: "https://www.chicago.gov/city/en/sites/chicago-business-licensing/home/mobilelicenses.html" },
  "kc-mobile-food": { quote: "Mobile food businesses include food carts, trailers, and trucks as well as food kiosks.", checked: "2026-12-18", read: "https://cd.kingcounty.gov/en/dept/dph/certificates-permits-licenses/food-business-permits/mobile-food-business-permit", link: "https://cd.kingcounty.gov/en/dept/dph/certificates-permits-licenses/food-business-permits/mobile-food-business-permit" },
  "snhd-mobile-vendor": { quote: "Mobile vendors that travel from place to place selling food must apply for a Mobile Vendor health permit", checked: "2026-12-18", read: "https://media.southernnevadahealthdistrict.org/download/eh/2021/plan-review/applications/snhd-application-packet-food-non-permanent.pdf", link: "https://media.southernnevadahealthdistrict.org/download/eh/2021/plan-review/applications/snhd-application-packet-food-non-permanent.pdf" },
  "mc-mobile-food": { quote: "Mobile Food Type I, II and III are approved to operate at Farmers' Markets, Special Events, business locations", checked: "2026-12-18", read: "https://www.maricopa.gov/3977/Mobile-Food-Establishments", link: "https://www.maricopa.gov/3977/Mobile-Food-Establishments" },
};
