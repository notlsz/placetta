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
// (DEST), which file on that same portal or by that same mail.
//
// Not here yet, and why (they stay prepared for the owner or the team to submit): IN: in-llc-form in-corp-form in-llp-form (inbiz.in.gov files for several agencies, so its business division's tenant path is read first); AK: ak-llc-form ak-corp-form; IA: ia-llc-form ia-corp-form; IL: il-sos il-corp-form; KY: ky-llc-form ky-corp-form ky-np-form ky-pc-form ky-lp-form ky-pllc-form; ME: me-llc-form me-corp-form; MS: ms-llc-form ms-corp-form ms-lp-form ms-llp-form; NH: nh-llc-form nh-corp-form; NV: nv-silverflume nv-corp-form; OH: oh-sos-llc oh-corp-form; OR: or-sos-llc or-corp-form or-pc-form; SD: sd-llc-form sd-corp-form sd-llp-form sd-lp-form sd-np-form; WI: wi-llc-form wi-corp-form; WV: wv-llc-form wv-corp-form wv-np-form wv-llp-form wv-lp-form. Their
// pages refused automated reads or didn't name an online filing system; each is read in a browser next.
import type { Dest } from "../destinations.ts";

const READ = "2026-12-04";
const formation = (ids: string[], d: Pick<Dest, "portal" | "portalUrl" | "alsoOn" | "signature" | "source">): Record<string, Dest> =>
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
  ...Object.fromEntries(["al-llc-form", "al-corp-form", "al-np-form"].map((id) => [id, {
    mail: { name: "Alabama Secretary of State, Business Entities Division", line1: "P.O. Box 5616", city: "Montgomery", state: "AL", zip: "36103" },
    signature: "wet", payment: "with_filing", onBehalf: "unstated", checked: READ, source: "https://www.sos.alabama.gov/business-entities/domestic-corporations",
    also: ["https://www.sos.alabama.gov/business-entities/llcs"],
  } satisfies Dest])),
  // AR: "Choose to file online by clicking the ONLINE link and proceed to file electronically which is payable by credit card." (https://www.sos.arkansas.gov/business-commercial-services-bcs/forms-fees/llc)
  ...formation(["ar-llc-form", "ar-corp-form", "ar-bc-form"], { portal: "sos-corpfilings.ark.org", portalUrl: "https://sos-corpfilings.ark.org/", alsoOn: ["www.ark.org"], signature: "typed", source: "https://www.sos.arkansas.gov/business-commercial-services-bcs/forms-fees/llc" }),
  // CT: "You can submit most business filings online using your Business.CT.gov account." (https://business.ct.gov/knowledge-base/articles/domestic-limited-liability-companies-forms-and-fees)
  ...formation(["ct-llc-form", "ct-corp-form", "ct-lp-form", "ct-llp-form"], { portal: "business.ct.gov", portalUrl: "https://business.ct.gov/", signature: "typed", source: "https://business.ct.gov/knowledge-base/articles/domestic-limited-liability-companies-forms-and-fees" }),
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
  // WY: "Business E-Filing" (https://sos.wyo.gov/Business/Default.aspx)
  ...formation(["wy-llc-form", "wy-corp-form"], { portal: "wyobiz.wyo.gov", portalUrl: "https://wyobiz.wyo.gov/Business/Default.aspx", signature: "typed", source: "https://sos.wyo.gov/Business/Default.aspx" }),
};

export const FORMATION_SIBLINGS: Record<string, string> = {
  // SC: "The Secretary of State's Office administers corporate filings for corporations, nonprofit corporations, limited
  // liability companies, limited partnerships, and limited liability partnerships" (its online business filings page)
  "sc-np-form": "sc-llc-form",
  "sc-lp-form": "sc-llc-form",
  "sc-llp-form": "sc-llc-form",
  // ND: "Register your nonprofit corporation or nonprofit LLC by going to the FirstStop Portal" (the nonprofit page), and
  // the partnership and corporation pages' registrations, on the same FirstStop portal as the LLC
  "nd-np-form": "nd-llc-form",
  "nd-lp-form": "nd-llc-form",
  "nd-llp-form": "nd-llc-form",
  "nd-pc-form": "nd-llc-form",
  // AZ: the Corporation Commission files nonprofit articles as it does the others (its corporations fee schedule)
  "az-np-form": "az-llc",
  // MI: the fee schedule marks each "Yes" under SUBMIT ONLINE (forms 502, 401, 701, 501), the same MiBusiness portal
  "mi-np-form": "mi-llc-form",
  "mi-lp-form": "mi-llc-form",
  "mi-pllc-form": "mi-llc-form",
  "mi-pc-form": "mi-llc-form",
  "va-lp-form": "va-llc",
  // VA: the State Corporation Commission's LLP forms page says "File Online or Download Form UPA132-DOC" (read 2026-12-07)
  "va-llp-form": "va-llc",
  // WY: the online registration's entity types include "Nonprofit Corporation (Domestic)" and "Limited Partnership
  // (Domestic)" (https://wyobiz.wyo.gov/Business/RegistrationType.aspx, read 2026-12-07); its LLP is mailed (above)
  "wy-np-form": "wy-llc-form",
  "wy-lp-form": "wy-llc-form",
  "ri-np-form": "ri-llc-form",
  "ri-lp-form": "ri-llc-form",
  "ri-pc-form": "ri-llc-form",
  "ri-bc-form": "ri-llc-form",
  "wa-lp-form": "wa-sos",
  "wa-llp-form": "wa-sos",
  "wa-np-form": "wa-sos",
  "az-corp-form": "az-llc",
  "ca-pc-form": "ca-corp-form",
  "ca-np-form": "ca-corp-form",
  "co-corp-form": "co-sos",
  "co-np-form": "co-sos",
  "co-lp-form": "co-sos",
  "co-llp-form": "co-sos",
  "de-bc-form": "de-corp-form",
  "de-lp-form": "de-corp-form",
  "ga-corp-form": "ga-sos",
  "ga-np-form": "ga-sos",
  "ga-pc-form": "ga-sos",
  "hi-corp-form": "hi-llc",
  "hi-lp-form": "hi-llc",
  "hi-llp-form": "hi-llc",
  "ma-corp-form": "ma-sos",
  "md-corp-form": "md-llc",
  "md-lp-form": "md-llc",
  "md-llp-form": "md-llc",
  "mn-corp-form": "mn-sos-llc",
  "nj-np-form": "nj-corp-form",
  "nj-lp-form": "nj-corp-form",
  "nj-llp-form": "nj-corp-form",
  "ny-np-form": "ny-corp-form",
  "ny-lp-form": "ny-corp-form",
  "ny-llp-form": "ny-corp-form",
  "ny-pllc-form": "ny-corp-form",
  "ny-pc-form": "ny-corp-form",
  "pa-corp-form": "pa-dos",
  "pa-np-form": "pa-dos",
  "pa-lp-form": "pa-dos",
  "pa-llp-form": "pa-dos",
  "ut-corp-form": "ut-llc",
  "va-corp-form": "va-llc",
  "va-pllc-form": "va-llc",
  "va-np-form": "va-llc",
};
