// Where each company formation is filed, for the formation rows the regional files don't name (src/forms/entities.ts,
// src/forms/entityKinds.ts). Each state's online business filing system, as the Secretary of State's (or the equivalent
// office's) own page names or links it, read on 2026-12-04; the quote is the page's sentence. A state's portal was taken
// to file every kind of company the state forms there (its fee page lists each kind), which isn't always so: Rhode
// Island's fee schedule says NO in its "Online Filing" column for two kinds (docs/LESSONS.md, 2026-12-07), so a sibling
// row still needs a line that says its own kind is filed online. A person may submit for the company:
// the organizer or incorporator is "one or more persons", not necessarily an owner (onBehalf stays "unstated" until
// each state's page says so in words).
//
// FORMATION_SIBLINGS: the formation rows of a state whose LLC or corporation row already has a verified destination
// (DEST), which file on that same portal or by that same mail. A row given as a proof ({ from, source, quote, checked })
// has its own page that says its kind is filed there: the row takes that page as its source, the parent's moves to
// also, and the row is dated by the older of the two reads (its signature and payment rest on the parent's page). A
// bare id is a row whose own kind no page has confirmed yet (scripts/lessons-properties.ts counts them, and the count
// may only fall).
//
// Not here yet, and why (they stay prepared for the owner or the team to submit): IN: in-llc-form in-corp-form in-llp-form (inbiz.in.gov files for several agencies, so its business division's tenant path is read first); AK: ak-llc-form ak-corp-form; IA: ia-llc-form ia-corp-form; IL: il-sos il-corp-form; KY: ky-llc-form ky-corp-form ky-np-form ky-pc-form ky-lp-form ky-pllc-form; ME: me-llc-form me-corp-form; MS: ms-llc-form ms-corp-form ms-lp-form ms-llp-form; NH: nh-llc-form nh-corp-form; NV: nv-silverflume nv-corp-form; OH: oh-sos-llc oh-corp-form; OR: or-sos-llc or-corp-form or-pc-form; SD: sd-llc-form sd-corp-form sd-llp-form sd-lp-form sd-np-form; WI: wi-llc-form wi-corp-form; WV: wv-llc-form wv-corp-form wv-np-form wv-llp-form wv-lp-form. Their
// pages refused automated reads or didn't name an online filing system; each is read in a browser next.
import type { Dest } from "../destinations.ts";

const READ = "2026-12-04";
const formation = (ids: string[], d: Pick<Dest, "portal" | "portalUrl" | "alsoOn" | "signature" | "source" | "namesOnPaper">): Record<string, Dest> =>
  Object.fromEntries(ids.map((id) => [id, { payment: "portal", onBehalf: "unstated", checked: READ, ...d } satisfies Dest]));

export const FORMATION_DEST: Record<string, Dest> = {
  // TX: each kind's own instructions page says "For faster processing submit your filing through SOSPortal" and "Mail
  // filings to: P.O. Box 13697, Austin, TX 78711-3697", as tx-205's does (forms 202, 203, 206, 207 and 701)
  ...Object.fromEntries([["tx-np-form", "202"], ["tx-pc-form", "203"], ["tx-pllc-form", "206"], ["tx-lp-form", "207"], ["tx-llp-form", "701"]].map(([id, n]) => [id, {
    mail: { name: "Secretary of State, Corporations Section", line1: "P.O. Box 13697", city: "Austin", state: "TX", zip: "78711-3697" },
    portal: "webservices.sos.state.tx.us", portalUrl: "https://webservices.sos.state.tx.us/termsandconditions/tac.html",
    signature: "drawn", payment: "with_filing", checked: READ,
    source: `https://www.sos.texas.gov/business/form-${n}-instructions`,
    also: ["https://www.sos.texas.gov/resource-hub/faq-library?search=wet+ink+signature"],
  } satisfies Dest])),
  // MI: "We strongly encourage you conduct business with us online through our MiBusiness Registry Portal , instead of U.S. mail, FedEx, or UPS." (https://www.michigan.gov/lara/bureau-list/cscl/corps)
  ...formation(["mi-llc-form", "mi-corp-form"], { portal: "mibusinessregistry.lara.state.mi.us", portalUrl: "https://mibusinessregistry.lara.state.mi.us/", signature: "typed", source: "https://www.michigan.gov/lara/bureau-list/cscl/corps" }),
  // ND: "Once you have completed the above steps, go to Start a Business in the FirstStop Portal to begin your business registration." (https://www.sos.nd.gov/business/business-services/register-business)
  ...formation(["nd-llc-form", "nd-corp-form"], { portal: "firststop.sos.nd.gov", portalUrl: "https://firststop.sos.nd.gov/", signature: "typed", source: "https://www.sos.nd.gov/business/business-services/register-business" }),
  // NC: "Turn-Around Times (Online is always faster) Entity Creation – 5-10 business days", and its "Register Your New Business" link (/online_filing/filing/creation) (https://www.sosnc.gov/divisions/business_registration)
  ...formation(["nc-llc-form", "nc-corp-form", "nc-llp-form", "nc-lp-form"], { portal: "www.sosnc.gov", portalUrl: "https://www.sosnc.gov/online_filing/filing/creation", signature: "typed", source: "https://www.sosnc.gov/divisions/business_registration" }),
  // AL: "File the original and one copy of the Domestic Business Corporation Certificate of Formation ... with the Alabama Secretary of State"
  // (domestic-corporations); the address the LLC page gives the Business Entities Division: "Alabama Secretary of State,
  // Attention: Business Entities Division, P.O. Box 5616, Montgomery, Alabama 36103" (https://www.sos.alabama.gov/business-entities/llcs)
  // The LLC cites the LLC page and the corporations cite the corporations page (the bug hunt, 2026-12-07 18:40).
  ...Object.fromEntries(["al-llc-form", "al-corp-form", "al-np-form"].map((id) => {
    const [source, other] = id === "al-llc-form"
      ? ["https://www.sos.alabama.gov/business-entities/llcs", "https://www.sos.alabama.gov/business-entities/domestic-corporations"]
      : ["https://www.sos.alabama.gov/business-entities/domestic-corporations", "https://www.sos.alabama.gov/business-entities/llcs"];
    return [id, {
      mail: { name: "Alabama Secretary of State, Business Entities Division", line1: "P.O. Box 5616", city: "Montgomery", state: "AL", zip: "36103" },
      signature: "wet", payment: "with_filing", onBehalf: "unstated", checked: READ, source, also: [other],
    } satisfies Dest];
  })),
  // AR: "Choose to file online by clicking the ONLINE link and proceed to file electronically which is payable by credit card." (https://www.sos.arkansas.gov/business-commercial-services-bcs/forms-fees/llc)
  ...formation(["ar-llc-form"], { portal: "sos-corpfilings.ark.org", portalUrl: "https://sos-corpfilings.ark.org/", alsoOn: ["www.ark.org"], signature: "typed", source: "https://www.sos.arkansas.gov/business-commercial-services-bcs/forms-fees/llc" }),
  // AR corporation: its own forms page says the same ("Choose to file online by clicking the ONLINE link") and links
  // Articles of Incorporation DN-01 to https://sos-corpfilings.ark.org/?form_id=1. Read 2026-12-07.
  "ar-corp-form": { portal: "sos-corpfilings.ark.org", portalUrl: "https://sos-corpfilings.ark.org/", alsoOn: ["www.ark.org"], signature: "typed", payment: "portal",
    onBehalf: "unstated", checked: "2026-12-07", source: "https://www.sos.arkansas.gov/business-commercial-services-bcs/forms-fees/corporations/" },
  // AR benefit corporation: the corporations forms page gives all four Domestic Benefit Corporation forms a PDF and no
  // ONLINE link, and its fee schedule reads "Articles of Incorporation for a Benefit Corporation N/A $50.00" (online N/A,
  // paper $50.00). The Corporations Online Filing System's 36 filings (sos-corpfilings.ark.org) and the older one at
  // www.ark.org/sos/ofs/docs name no benefit corporation, and the amendment that adds the status later is a PDF too, so
  // there is no online route. The form ("ARTICLES OF INCORPORATION FOR BENEFIT CORPORATION", "Fee: $50.00 Rev. 1/25") is
  // signed by "The undersigned acting as incorporators". Where: the forms page says a filing not available online is
  // printed, paid and sent "to the Business and Commercial Services office", "Victory Building 1401 W. Capitol Avenue,
  // Suite 250 Little Rock, AR 72201" (the form's letterhead, 500 Woodlane Avenue, Suite 256, is the Secretary's own
  // office at the Capitol, printed on every Rev. 1/25 form). Payee: the corporation's own articles, DN-01 Rev. 1/25 on
  // the same page, "Filing Fee $50.00 payable to Arkansas Secretary of State"; the state's Doing Business in Arkansas
  // guide (Rev. 8-2023): "make it payable to the Arkansas Secretary of State". Read 2026-12-08.
  "ar-bc-form": {
    mail: { name: "Business and Commercial Services, Arkansas Secretary of State", line1: "Victory Building", line2: "1401 W. Capitol Avenue, Suite 250", city: "Little Rock", state: "AR", zip: "72201" },
    signature: "wet", payment: "with_filing", payTo: "Arkansas Secretary of State", onBehalf: "unstated", checked: "2026-12-08",
    source: "https://www.sos.arkansas.gov/uploads/bcs/BenefitCorpArticlesIncorporation_2.pdf",
    also: ["https://www.sos.arkansas.gov/business-commercial-services-bcs/forms-fees/corporations/", "https://www.sos.arkansas.gov/uploads/bcs/DN-01_1.pdf",
      "https://sos-corpfilings.ark.org/"],
  },
  // CT: "You can submit most business filings online using your Business.CT.gov account." (https://business.ct.gov/knowledge-base/articles/domestic-limited-liability-companies-forms-and-fees)
  // Each kind cites its own forms-and-fees page (the bug hunt, 2026-12-07 18:40): the stock corporation's links its
  // "Certificate of Incorporation (file online)" and the LLP's its certificate to service.ct.gov/business/s/brsflow; the
  // LP's says "To file online, select your form from the list below" but lists "Certificate of Limited Partnership - no
  // form available" with no link, and the paper filings page lists none either (read 2026-12-08), so nothing shows how
  // an LP is formed and the team confirms it before it's sent (notReady).
  ...Object.fromEntries(([["ct-llc-form", "domestic-limited-liability-companies"], ["ct-corp-form", "domestic-stock-corporations"],
    ["ct-lp-form", "limited-partnerships"], ["ct-llp-form", "domestic-limited-liability-partnerships"]] as const).map(([id, page]) => [id, {
    portal: "business.ct.gov", portalUrl: "https://business.ct.gov/", signature: "typed", payment: "portal", onBehalf: "unstated",
    checked: id === "ct-llc-form" ? READ : "2026-12-07", source: `https://business.ct.gov/knowledge-base/articles/${page}-forms-and-fees`,
    ...(id === "ct-llc-form" ? {} : { also: ["https://business.ct.gov/knowledge-base/articles/domestic-limited-liability-companies-forms-and-fees"] }),
    ...(id === "ct-lp-form" ? { notReady: "Connecticut's limited partnership page lists the Certificate of Limited Partnership with no form and no online link, and its paper filings page lists none (read 2026-12-08), so the team confirms how it's filed before it's sent." } : {}),
  } satisfies Dest])),
  // DC: "Expedited service is available for certain web filings at CorpOnline site." (https://dlcp.dc.gov/node/1621901)
  ...formation(["dc-corp-form"], { portal: "corponline.dlcp.dc.gov", portalUrl: "https://corponline.dlcp.dc.gov/", signature: "typed", source: "https://dlcp.dc.gov/node/1621901" }),
  // ID: "Most business filings can be completed online at sosbiz.idaho.gov." (https://sos.idaho.gov/business-forms/)
  ...formation(["id-llc-form", "id-corp-form", "id-np-form", "id-pc-form", "id-llp-form", "id-lp-form"], { portal: "sosbiz.idaho.gov", portalUrl: "https://sosbiz.idaho.gov/forms/business", signature: "typed", source: "https://sos.idaho.gov/business-forms/" }),
  // KS: "File this document directly online at https://www.sos.ks.gov/businesses/register-a-business.html." (https://sos.ks.gov/forms/business_services/dl.pdf)
  ...formation(["ks-llc-form", "ks-corp-form"], { portal: "www.sos.ks.gov", portalUrl: "https://www.sos.ks.gov/businesses/register-a-business.html", alsoOn: ["sos.ks.gov"], signature: "typed", source: "https://sos.ks.gov/forms/business_services/dl.pdf" }),
  // LOU: "GeauxBiz.com provides online filings" (https://www.sos.la.gov/business-services/file-business-documents)
  ...formation(["la-llc-form", "la-corp-form", "lou-llp-form"], { portal: "geauxbiz.sos.la.gov", portalUrl: "https://geauxbiz.sos.la.gov/", signature: "typed", source: "https://www.sos.la.gov/business-services/file-business-documents" }),
  // MO: "Visit Missouri Business Filings to explore our online filing services—many are processed immediately after submission." (https://www.sos.mo.gov/business/corporations)
  ...formation(["mo-llc-form", "mo-corp-form", "mo-lp-form", "mo-llp-form"], { portal: "bsd.sos.mo.gov", portalUrl: "https://bsd.sos.mo.gov/", signature: "typed", source: "https://www.sos.mo.gov/business/corporations" }),
  // MT: "Register a new business or maintain your existing business registration by signing into the online filing portal at https://biz.sosmt.gov" (https://sosmt.gov/business/)
  ...formation(["mt-llc-form", "mt-corp-form", "mt-np-form", "mt-llp-form", "mt-lp-form"], { portal: "biz.sosmt.gov", portalUrl: "https://biz.sosmt.gov/", signature: "typed", source: "https://sosmt.gov/business/" }),
  // NE: "Form / Documents with the eDelivery link can be filed online https://www.nebraska.gov/apps-sos-edocs" (https://sos.nebraska.gov/business-services/forms-and-fee-information)
  ...formation(["ne-llc-form", "ne-corp-form", "ne-np-form", "ne-pllc-form", "ne-lp-form", "ne-llp-form"], { portal: "www.nebraska.gov", portalUrl: "https://www.nebraska.gov/apps-sos-edocs", signature: "drawn", source: "https://sos.nebraska.gov/business-services/forms-and-fee-information" }),
  // NM: "For online services, please proceed to our online filing portal at enterprise.sos.nm.gov." (https://www.sos.nm.gov/business-services/)
  ...formation(["nm-llc-form", "nm-corp-form"], { portal: "enterprise.sos.nm.gov", portalUrl: "https://enterprise.sos.nm.gov/", signature: "typed", source: "https://www.sos.nm.gov/business-services/" }),
  // NY: each kind's own Department of State page (read 2026-12-08), none of which offers online filing (the business
  // corporation's and the LLC's pages do; these five were copies of the business corporation's row). Each says the
  // completed form, "together with the filing fee", "should be forwarded to: New York Department of State, Division of
  // Corporations, One Commerce Plaza, 99 Washington Avenue, Albany, NY 12231" (the not-for-profit's names the division in
  // full, "Division of Corporations, State Records and Uniform Commercial Code", at the same address), and "Money orders
  // should be made payable to the "Department of State."" (the LLP's: "Checks and money orders"). Each form (Rev. 12/22)
  // is signed by hand: "(Signature of Incorporator)", "(Signature of General Partner)", "(Signature of Partner)", "X
  // (Signature of Organizer)". The professional corporation and PLLC pages: "A Certificate of Good Standing from the
  // appropriate Appellate Division or a Certificate of Authority (Form PLS709) ... must be submitted with" the filing.
  ...Object.fromEntries(([
    ["ny-np-form", "certificate-incorporation-domestic-not-profit-corporations-0", "certificate-incorporation-domestic-not-profit-corporations"],
    ["ny-lp-form", "certificate-limited-partnership-domestic-limited-partnership-0", "certificate-limited-partnership-domestic-limited-partnership"],
    ["ny-llp-form", "certificate-registration-domestic-limited-liability-partnership-0", "certificate-registration-domestic-limited-liability-partnership"],
    ["ny-pc-form", "certificate-incorporation-professional-service-domestic-corporations", "certificate-incorporation-domestic-professional-service-corporation"],
    ["ny-pllc-form", "articles-organization-professional-service-domestic-limited-liability-companies-0", "articles-organization-professional-service-domestic-limited-liability-companies"],
  ] as const).map(([id, page, form]) => [id, {
    mail: { name: "New York Department of State, Division of Corporations", line1: "One Commerce Plaza, 99 Washington Avenue", city: "Albany", state: "NY", zip: "12231" },
    signature: "wet", payment: "with_filing", payTo: "Department of State", onBehalf: "unstated", checked: "2026-12-08",
    source: `https://dos.ny.gov/${page}`, also: [`https://dos.ny.gov/${form}`, "https://dos.ny.gov/fee-schedules"],
    ...(id === "ny-pc-form" || id === "ny-pllc-form" ? { attach: ["Certificate of Good Standing from the appropriate Appellate Division, or a Certificate of Authority (Form PLS709) from the New York State Department of Education"] } : {}),
  } satisfies Dest])),
  // OK: "Start your application online through our secure filing portal for faster processing." (https://oklahoma.gov/sos/businesses.html)
  ...formation(["ok-llc-form", "ok-corp-form", "ok-np-form", "ok-lp-form"], { portal: "business.sos.ok.gov", portalUrl: "https://business.sos.ok.gov/", signature: "typed", source: "https://oklahoma.gov/sos/businesses.html" }),
  // RI: "File Online Use our electronic filing system to quickly file your corporate documents." (https://www.sos.ri.gov/divisions/business-services)
  ...formation(["ri-llc-form", "ri-corp-form"], { portal: "business.sos.ri.gov", portalUrl: "https://business.sos.ri.gov/corp/loginsystem/login_form.asp", signature: "typed", source: "https://www.sos.ri.gov/divisions/business-services" }),
  // RI's paper-only kinds: the fee schedule's "Online Filing" column says "412 ARTICLES OF ORGANIZATION – PROFESSIONAL
  // LIMITED LIABILITY COMPANY NO $150.00" and "500 STATEMENT OF QUALIFICATION OF LIMITED LIABILITY PARTNERSHIP NO
  // $150.00" (business-forms-fee-schedule.pdf). Form 500 (rev. 03/2026): "A person authorized to execute this application
  // MUST sign and date the form", the fee "payable either by mail via check made payable to RI Department of State or in
  // person", "MAIL TO: Division of Business Services 148 W. River Street, Providence, Rhode Island 02904-2615". Read
  // 2026-12-07. The forms library has no Form 412, so the PLLC's route waits on the form itself (notReady).
  ...Object.fromEntries(([
    ["ri-llp-form", "https://docs.sos.ri.gov/documents/BusinessServices/500-registration-of-partnership.pdf", ["https://docs.sos.ri.gov/documents/BusinessServices/business-forms-fee-schedule.pdf"], undefined],
    ["ri-pllc-form", "https://docs.sos.ri.gov/documents/BusinessServices/business-forms-fee-schedule.pdf", ["https://docs.sos.ri.gov/documents/BusinessServices/500-registration-of-partnership.pdf"],
      "The state's forms library has no Form 412 to download (read 2026-12-07), so the form is got from the Division of Business Services before it's prepared."],
  ] as const).map(([id, source, also, notReady]) => [id, {
    mail: { name: "Division of Business Services", line1: "148 W. River Street", city: "Providence", state: "RI", zip: "02904-2615" },
    signature: "wet", payment: "with_filing", payTo: "RI Department of State", onBehalf: "unstated", checked: "2026-12-07", source, also: [...also],
    ...(notReady ? { notReady } : {}),
  } satisfies Dest])),
  // WY LLP: the online registration lists only "Limited Liability Company (Domestic)", "Profit Corporation (Domestic)",
  // "Nonprofit Corporation (Domestic)" and "Limited Partnership (Domestic)", and says "The Wizard is not available for all
  // business entity types" (https://wyobiz.wyo.gov/Business/RegistrationType.aspx). The RLLP Statement of Registration
  // (rev. June 2021): "Filing fee of $100.00. Make check or money order payable to Wyoming Secretary of State", "You're
  // Ready to Mail in Your Documents!", to "Herschler Building East, Suite 101 122 W 25th Street Cheyenne, WY
  // 82002-0020", and "Signature: ____" by the partners executing it. Read 2026-12-07.
  "wy-llp-form": {
    mail: { name: "Wyoming Secretary of State", line1: "Herschler Building East, Suite 101", line2: "122 W 25th Street", city: "Cheyenne", state: "WY", zip: "82002-0020" },
    signature: "wet", payment: "with_filing", payTo: "Wyoming Secretary of State", onBehalf: "unstated", checked: "2026-12-07",
    source: "https://sos.wyo.gov/Forms/Business/RLLP/RLLP-StatementRegistration.pdf", also: ["https://wyobiz.wyo.gov/Business/RegistrationType.aspx"],
  },
  // MD LP and LLP: Business Express answers "What types of businesses can I register online?" with "Sole
  // Proprietorship", "General Partnership", "Maryland Limited Liability Company", "Maryland Stock Corporation", "Maryland
  // Tax-Exempt Nonstock Corporation", "Maryland Religious Corporation", "Maryland Close Corporation" and the foreign LLC
  // and corporation, and "For business filing types not currently accepted online, please visit the Maryland Department
  // of Assessments and Taxation website" (https://egov.maryland.gov/BusinessExpress/Home/faq). SDAT's forms page gives
  // the LLC and the stock corporation a link to file online and the Certificate of Limited Liability Partnership none,
  // and lists no domestic certificate of limited partnership at all (https://dat.maryland.gov/Pages/sdatforms.aspx). The
  // LLP certificate (revised August 2024) still carries SDAT's general "To file online: Follow the instructions for filing
  // on the Maryland Business Express portal", which the portal's own list contradicts, so both are mailed: "The person
  // forming this LLP must sign here", "Checks or money orders should be made payable to the State Department of
  // Assessments and Taxation or SDAT", to "State Department of Assessments and Taxation Charter Division 700 East Pratt
  // Street, Suite 2700 Baltimore, Maryland 21202". Read 2026-12-07.
  ...Object.fromEntries(([
    ["md-llp-form", "https://dat.maryland.gov/Documents/Accessible%20Documents/Charter%20-%20Create%20or%20Start%20a%20Business/Certificate%20of%20Limited%20Liability%20Partnership_0326-A.pdf",
      ["https://egov.maryland.gov/BusinessExpress/Home/faq", "https://dat.maryland.gov/Pages/sdatforms.aspx"], undefined],
    ["md-lp-form", "https://egov.maryland.gov/BusinessExpress/Home/faq",
      ["https://dat.maryland.gov/Pages/sdatforms.aspx", "https://dat.maryland.gov/Documents/Accessible%20Documents/Charter%20-%20Create%20or%20Start%20a%20Business/Certificate%20of%20Limited%20Liability%20Partnership_0326-A.pdf"],
      "SDAT's forms page has no certificate of limited partnership to download (read 2026-12-07), so the form is got from its Charter Division before it's prepared."],
  ] as const).map(([id, source, also, notReady]) => [id, {
    mail: { name: "State Department of Assessments and Taxation, Charter Division", line1: "700 East Pratt Street, Suite 2700", city: "Baltimore", state: "MD", zip: "21202" },
    signature: "wet", payment: "with_filing", payTo: "State Department of Assessments and Taxation", onBehalf: "unstated", checked: "2026-12-07", source, also: [...also],
    ...(notReady ? { notReady } : {}),
  } satisfies Dest])),
  // FL: each kind starts on its own page of efile.sunbiz.org, not the LLC's (llc_file.html): "File or Correct Florida
  // Profit Articles of Incorporation" (https://efile.sunbiz.org/profit_file.html) and "File or Correct a Certificate of
  // Limited Partnership" (https://efile.sunbiz.org/lp_file.html); "Typing your name in the signature block is
  // sufficient". Read 2026-12-07.
  ...Object.fromEntries([["fl-corp-form", "profit_file.html", "fl-profit-corporation"], ["fl-lp-form", "lp_file.html", "fl-limited-partnership"]].map(([id, page, kind]) => [id, {
    portal: "efile.sunbiz.org", portalUrl: `https://efile.sunbiz.org/${page}`, signature: "typed", payment: "portal", onBehalf: "unstated",
    checked: "2026-12-07", source: `https://dos.fl.gov/sunbiz/start-business/efile/${kind}/`,
  } satisfies Dest])),
  // FL LLP: the e-filing page lists only the LLC, the profit and non-profit corporation, the limited partnership and the
  // fictitious name (https://dos.fl.gov/sunbiz/start-business/efile/), and the forms page offers the LLP's Statement of
  // Qualification only as a PDF, where the limited partnership's has "File FL Certificate of Limited Partnership Online"
  // beside it; "Make all checks payable to the Florida Department of State" (https://dos.fl.gov/sunbiz/forms/partnerships/).
  // The form (INHS67, 9/15): "Mailing Address: Reinstatement Section Division of Corporations P.O. Box 6327 Tallahassee,
  // FL 32314", "Signature of a partner or authorized person", "Filing Fee: $25.00", and the partnership's Florida
  // registration number ("GP") or an attached "completed Partnership Registration Statement and $50 filing fee". Read
  // 2026-12-07.
  "fl-llp-form": {
    mail: { name: "Reinstatement Section, Division of Corporations", line1: "P.O. Box 6327", city: "Tallahassee", state: "FL", zip: "32314" },
    signature: "wet", payment: "with_filing", payTo: "Florida Department of State", onBehalf: "unstated", checked: "2026-12-07",
    source: "https://form.sunbiz.org/pdf/inhs67.pdf", also: ["https://dos.fl.gov/sunbiz/forms/partnerships/", "https://dos.fl.gov/sunbiz/start-business/efile/"],
  },
  // SC: "Online Filings Business Entities File and Search Online" (https://sos.sc.gov/online-filings/business-entities)
  ...formation(["sc-llc-form", "sc-corp-form"], { portal: "businessfilings.sc.gov", portalUrl: "https://businessfilings.sc.gov/businessfiling", signature: "typed", source: "https://sos.sc.gov/online-filings/business-entities" }),
  // TN: "File New Businesses Online Create Account in TNCaB" (https://sos.tn.gov/businesses)
  ...formation(["tn-llc-form", "tn-corp-form", "tn-np-form"], { portal: "tncab.tnsos.gov", portalUrl: "https://tncab.tnsos.gov/portal", signature: "typed", source: "https://sos.tn.gov/businesses" }),
  // VT: "Online Business Service Center - Quick Links Online Business Service Center Business Name Search" (https://sos.vermont.gov/business-services/fees-statutes)
  ...formation(["vt-llc-form", "vt-corp-form", "vt-lp-form"], { portal: "bizfilings.vermont.gov", portalUrl: "https://bizfilings.vermont.gov/homepage", signature: "typed", source: "https://sos.vermont.gov/business-services/fees-statutes" }),
  // WY: "Business E-Filing" (https://sos.wyo.gov/Business/Default.aspx). Its online registration turns away a name that
  // starts with "A" ("A Red Wagon LLC; A J Construction LLC; A & J Construction LLC; A.J. Construction LLC"), which the
  // office reviews on paper: a specialist files those by hand (logic.ts nameOnPaper); its nonprofit and LP rows borrow this.
  ...formation(["wy-llc-form", "wy-corp-form"], { portal: "wyobiz.wyo.gov", portalUrl: "https://wyobiz.wyo.gov/Business/Default.aspx", signature: "typed", source: "https://sos.wyo.gov/Business/Default.aspx",
    namesOnPaper: { first: ["A"], source: "https://wyobiz.wyo.gov/Business/RegistrationInstr.aspx", checked: "2026-12-09",
      quote: "Due to the complexity of name availability requirements any entity beginning with the letter \u201cA\u201d will be required to file via paper for manual review in the Secretary of State\u2019s Office." } }),
};

/** A sibling row's own page that says its kind is filed on the parent's portal (FORMATION_SIBLINGS). */
export type SiblingProof = { from: string; source: string; quote: string; checked: string };
const on = (from: string, source: string, quote: string, checked = "2026-12-07"): SiblingProof => ({ from, source, quote, checked });
const WA_START = "https://www.sos.wa.gov/corporations-charities/business-entities/online-filing-instructions/";
const HI_ONLINE = "https://cca.hawaii.gov/breg/what-breg-forms-can-i-file-online/";
const CA_CORPS = "https://www.sos.ca.gov/business-programs/business-entities/forms/corporations-california-domestic";
const WY_TYPES = "https://wyobiz.wyo.gov/Business/RegistrationType.aspx";
const CO_FEES = "https://www.sos.state.co.us/pubs/info_center/fees/business.html";
const GA_CORP = "https://georgia.gov/register-corporation";
const GA_KINDS = 'Select "I am creating a new domestic business" and choose your desired domestic corporation: domestic profit, domestic professional, or domestic nonprofit';
const AZ_START = "https://azcc.gov/corporations/10-steps-to-starting-a-business-in-arizona";
const AZ_ONLINE = "The fastest, most convenient way to submit your documentation is by using the A.C.C.'s online services";
const NJ_NEW = "https://www.nj.gov/treasury/revenue/gettingregistered.shtml";
const NJ_KINDS = "For-Profit Corporations, Non-Profit Corporations, Limited Partnerships, Limited Liability Companies and Limited Liability Partnerships … File your certificate online.";
// PA: Business Filing Services' own "Register a Business" page, whose buttons start each kind's filing
const PA_REGISTER = "https://hub.business.pa.gov/Home/QuickAction/084c236e-4a54-4f94-8a2f-50fdc2c840f4";
const PA_ONLINE = "Documents processed online WILL NOT be mailed or emailed";
// ND: FirstStop's forms page (firststop.sos.nd.gov/forms opens its Business tab)
const ND_FORMS = "https://firststop.sos.nd.gov/forms/business";
// MI: LARA's filing fee schedule, whose SUBMIT ONLINE column says Yes or No for each form
const MI_FEES = "https://www.michigan.gov/-/media/Project/Websites/lara/cscl/Folder6/Filing_Fees.pdf?rev=db2522dff4d445a581c925e6f840d3f8";

export const FORMATION_SIBLINGS: Record<string, string | SiblingProof> = {
  // SC: "The Secretary of State's Office administers corporate filings for corporations, nonprofit corporations, limited
  // liability companies, limited partnerships, and limited liability partnerships" (its online business filings page)
  "sc-np-form": "sc-llc-form",
  "sc-lp-form": "sc-llc-form",
  "sc-llp-form": "sc-llc-form",
  // ND: "Register your nonprofit corporation or nonprofit LLC by going to the FirstStop Portal" (the nonprofit page), and
  // the partnership and corporation pages' registrations, on the same FirstStop portal as the LLC
  "nd-np-form": on("nd-llc-form", "https://www.sos.nd.gov/business/nonprofit-services/register-nonprofit/north-dakota-nonprofit",
    "Register your nonprofit corporation or nonprofit LLC by going to the FirstStop Portal", "2026-12-05"),
  // ND: FirstStop's own forms page lists each kind's form, and each one's button reads "File Online" (read in a browser
  // 2026-12-08). The professional corporation's articles go with the licensing board's certificate (src/forms/entityKinds.ts).
  "nd-lp-form": on("nd-llc-form", ND_FORMS, "Partnerships … Certificate of Limited Partnership … File Online", "2026-12-08"),
  "nd-llp-form": on("nd-llc-form", ND_FORMS, "Limited Liability Partnership Registration … File Online", "2026-12-08"),
  "nd-pc-form": on("nd-llc-form", ND_FORMS, "Professional Corporation Articles of Incorporation … File Online", "2026-12-08"),
  // AZ: the Commission's start-a-business steps name the nonprofit corporation among the kinds it forms, and send every
  // formation to its online services (read 2026-12-08)
  "az-np-form": on("az-llc", AZ_START, "Choose an entity type for the business (corporation, nonprofit corporation, or limited liability company … " + AZ_ONLINE, "2026-12-08"),
  // MI: the fee schedule marks each "Yes" under SUBMIT ONLINE (forms 502, 401, 701, 501), the same MiBusiness portal.
  // The nonprofit's own row quotes only its fee, so it cites the schedule's DOMESTIC NONPROFIT page, where form 502's
  // SUBMIT ONLINE cell says Yes (page 5, read in a browser 2026-12-08)
  "mi-np-form": on("mi-llc-form", MI_FEES, "DOMESTIC NONPROFIT … SUBMIT ONLINE … 502 Articles of Incorporation- Non-Profit … Yes", "2026-12-08"),
  "mi-lp-form": "mi-llc-form",
  "mi-pllc-form": "mi-llc-form",
  "mi-pc-form": "mi-llc-form",
  "va-lp-form": on("va-llc", "https://www.scc.virginia.gov/businesses/forms-and-fees/virginia-limited-partnerships/",
    "Form a new Limited Partnership (LPA73.11) $100 File Online or Download Form LPA73.11-DOC", "2026-12-08"),
  // VA: the State Corporation Commission's forms page for each kind, read 2026-12-07
  "va-llp-form": on("va-llc", "https://www.scc.virginia.gov/businesses/forms-and-fees/virginia-registered-limited-liability-partnerships/",
    "Register as a Virginia Registered Limited Liability Partnership (UPA132) $100 File Online or Download Form UPA132-DOC"),
  "va-pllc-form": on("va-llc", "https://www.scc.virginia.gov/businesses/forms-and-fees/virginia-limited-liability-companies/",
    "Form a new Virginia Professional LLC (LLC1103) Note: Only for businesses who provide the qualified services $100 File Online or Download Form LLC1103-DOC"),
  // WY: the online registration's entity types (read 2026-12-07); its LLP is mailed (above)
  "wy-np-form": on("wy-llc-form", WY_TYPES, "Nonprofit Corporation (Domestic)"),
  "wy-lp-form": on("wy-llc-form", WY_TYPES, "Limited Partnership (Domestic)"),
  "ri-np-form": "ri-llc-form",
  "ri-lp-form": "ri-llc-form",
  "ri-pc-form": "ri-llc-form",
  "ri-bc-form": "ri-llc-form",
  // WA: a "Start ... Online" instructions page for each kind, each saying to log in to the Corporations and Charities
  // Filing System (CCFS)
  "wa-lp-form": on("wa-sos", WA_START + "start-domestic-wa-lp-or-lllp-online", "Start a Domestic (WA) LP or LLLP Online", "2026-11-01"),
  "wa-llp-form": on("wa-sos", WA_START + "start-domestic-wa-limited-liability-partnership-llp-online", "Start a Domestic (WA) Limited Liability Partnership (LLP) Online", "2026-11-01"),
  "wa-np-form": on("wa-sos", WA_START + "start-domestic-wa-nonprofit-corporation-online", "Start a Domestic (WA) Nonprofit Corporation Online", "2026-11-26"),
  "az-corp-form": on("az-llc", AZ_START, AZ_ONLINE + " … If you are forming a corporation, you will submit Articles of Incorporation.", "2026-12-08"),
  // CA: the domestic corporations forms page names an "Online Filing" for each kind
  "ca-pc-form": on("ca-corp-form", CA_CORPS, "Online Filing - Articles of Incorporation - Professional"),
  "ca-np-form": on("ca-corp-form", CA_CORPS, "Online Filing - Articles of Incorporation - Nonprofit Public Benefit"),
  // CO: the business fee page's tables have an "Online fee" and a "Paper fee" column, and the paper fee of these is "n/a"
  "co-corp-form": on("co-sos", CO_FEES, "Profit corporations Online fee Paper fee Articles of Incorporation $50.00 n/a"),
  "co-np-form": "co-sos",
  "co-lp-form": "co-sos",
  "co-llp-form": on("co-sos", CO_FEES, "Partnerships Online fee Paper fee … General Partnership Registration (LLP) $50.00 n/a"),
  "de-bc-form": "de-corp-form",
  "de-lp-form": "de-corp-form",
  // GA: "Create & File Registration", the online steps on the state's register-a-corporation page
  "ga-corp-form": on("ga-sos", GA_CORP, "You can register a corporation online, by mail, or in person."),
  "ga-np-form": on("ga-sos", GA_CORP, GA_KINDS),
  "ga-pc-form": on("ga-sos", GA_CORP, GA_KINDS),
  // HI: Business Registration's list of the forms it takes online
  "hi-corp-form": on("hi-llc", HI_ONLINE, "DC-1: Articles of Incorporation (Profit)"),
  "hi-lp-form": on("hi-llc", HI_ONLINE, "LP-1: Certificate of Limited Partnership"),
  "hi-llp-form": on("hi-llc", HI_ONLINE, "LLP-1: Certificate of Limited Liability Partnership"),
  // MA: the state's starting-a-corporation page (read 2026-12-08)
  "ma-corp-form": on("ma-sos", "https://www.mass.gov/info-details/starting-a-corporation-in-massachusetts",
    "To start any type of corporation in Massachusetts, you must file Articles of Organization with the Secretary of the Commonwealth. … You can file your paperwork with the Secretary of the Commonwealth online, by fax, in person, or by mail.", "2026-12-08"),
  // MD: Business Express's own list of the types it registers online; its LP and LLP aren't on it (mailed, above)
  "md-corp-form": on("md-llc", "https://egov.maryland.gov/BusinessExpress/Home/faq", "Maryland Stock Corporation"),
  // MN: the state's forming-a-corporation page (read 2026-12-08); a public benefit corporation is mailed, and has no row
  "mn-corp-form": on("mn-sos-llc", "https://mn.gov/deed/business/starting-business/organizing/forming-corporation.jsp",
    "Start by filing articles of incorporation with the Secretary of State and paying the filing fee. You can file online", "2026-12-08"),
  // NJ: the Business Formation service itself
  "nj-np-form": on("nj-corp-form", "https://www.njportal.com/DOR/BusinessFormation/", "When you want to start a new business in the state of NJ (LLC, PA, DP, Non-Profit, etc)"),
  // NJ: the Division of Revenue's new business filings page, one section for these kinds (read 2026-12-08)
  "nj-lp-form": on("nj-corp-form", NJ_NEW, NJ_KINDS, "2026-12-08"),
  "nj-llp-form": on("nj-corp-form", NJ_NEW, NJ_KINDS, "2026-12-08"),
  "pa-corp-form": on("pa-dos", PA_REGISTER, PA_ONLINE + " … For Profit Corporation", "2026-12-08"),
  "pa-np-form": on("pa-dos", PA_REGISTER, PA_ONLINE + " … Non-Profit Corporation", "2026-12-08"),
  "pa-lp-form": on("pa-dos", PA_REGISTER, PA_ONLINE + " … Limited Partnership (LP)", "2026-12-08"),
  "pa-llp-form": on("pa-dos", PA_REGISTER, PA_ONLINE + " … Limited Liability General Partnership (LLP)", "2026-12-08"),
  // UT: the Division's own page for the kind, whose formation steps run online (read 2026-12-08)
  "ut-corp-form": on("ut-llc", "https://commerce.utah.gov/corporations/business-entities/domestic-profit-corporation/",
    "Domestic Business Corporation (Profit) … From there, continue following the online steps as directed.", "2026-12-08"),
  "va-corp-form": on("va-llc", "https://www.scc.virginia.gov/businesses/forms-and-fees/virginia-stock-corporations/",
    "Form a new Virginia Stock Corporation (SCC619) See Charter Fees File Online or Download Form SCC619-DOC", "2026-12-08"),
  "va-np-form": on("va-llc", "https://www.scc.virginia.gov/businesses/forms-and-fees/virginia-nonstock-corporations/",
    "Form a new Virginia Nonstock Corporation (SCC819) Note: See the Virginia Nonprofit Organization Toolkit for helpful information $75 File Online", "2026-12-08"),
};
