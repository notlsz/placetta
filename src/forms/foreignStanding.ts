/* The paper each state asks for with an out-of-state company's registration: most want a certificate of existence or
   good standing from the home jurisdiction, dated within some number of days; Virginia and Illinois's corporations want
   an authenticated copy of the articles instead; Oregon wants one only from a state that doesn't show status online.
   Until 2026-12-09 only 5 of the 102 state foreign registrations named it, so the checklist never asked for the one
   paper that takes days to order from another state, and the filing stalled once it was ready to go; and the default
   description claimed a good standing certificate for Pennsylvania, Nevada, Colorado and Minnesota, which ask for none.
   Each entry was read on the state's own form, instructions or statute on 2026-12-09 and quotes it. The registry adds
   each paper to the form's own list (src/forms/registry.ts); test:lessons checks that every state foreign registration
   is here, in NONE or in UNREAD, and that a description never names a certificate a state doesn't ask for. */
import { B, type Bi } from "../bi";

export type Standing = { paper: Bi[]; read: string; quote: string; also?: string };
export const STANDING_CHECKED = "2026-12-09";

const S = (en: string, zh: string, read: string, quote: string, also?: string): Standing => ({ paper: [B(en, zh)], read, quote, ...(also ? { also } : {}) });

const NY_EXIST = ["Certificate of Existence from the home jurisdiction, dated within the past year", "注册地出具的存续证明（Certificate of Existence），一年内出具"] as const;
const MA_FEES = "https://www.sec.state.ma.us/divisions/corporations/download/Fee_Schedule.pdf";
const AZ_LLC = "https://azcc.gov/docs/default-source/corps-files/instructions/l025i-instructions-application-for-registration7123c29d942a43c2810255de1f40cd19.pdf?sfvrsn=e87d3b27_12";
const AZ_CORP = "https://azcc.gov/docs/default-source/corps-files/instructions/c018i-instructions-application-for-authority5432c624ef494608810196b6feb8c2f0.pdf?sfvrsn=7a5272d6_6";
const OR_ONLY = ["Only if the home state doesn't show the company's status online (Delaware and New Jersey, for example): an official certificate of existence, current within 60 days",
  "仅当注册地州不在网上公示公司状态时（例如特拉华州和新泽西州）：官方存续证明，60 天内出具"] as const;
const OR_QUOTE = "Entities from such places must instead attach an official certificate of existence";
const VA_LLC = "https://scc.virginia.gov/getdoc/70a0b2df-a30c-4a02-8ab2-cebf9e0a6986/llc1052pdf";
const VA_CORP = "https://scc.virginia.gov/getdoc/777634cd-d857-47ee-9a73-71063641d654/scc759pdf";
const MD_PAPER = ["Written proof of existence from the home state, equivalent to a Certificate of Good Standing, issued within the last 60 days", "注册地州出具的书面存续证明（相当于良好存续证明），60 天内出具"] as const;
const DC_FN1 = "https://dlcp.dc.gov/sites/default/files/dc/sites/DLCP/publication/attachments/FN-1%20Foreign%20Registration%20Statement.pdf";
const DC_PAPER = ["Original Certificate of Good Standing (Certificate of Existence) from the home jurisdiction's registration authority, not over 90 days old", "注册地登记机关出具的良好存续证明（存续证明）原件，90 天内出具"] as const;
const DE_PAPER = ["Certificate of Existence from the home jurisdiction, dated within 6 months before filing", "注册地出具的存续证明（Certificate of Existence），6 个月内出具"] as const;
const AR_PAPER = ["Certificate of existence, or a document of similar import, from the home jurisdiction", "注册地出具的存续证明或类似文件"] as const;
const CT_PAPER = ["Certificate of legal existence (good standing) from the home state, authenticated by its proper officer and received within 90 days of issue", "注册地州主管官员认证的合法存续证明（良好存续证明），须在签发后 90 天内送达"] as const;
const IN_FORM = "https://forms.in.gov/Download.aspx?id=17073";
const IN_PAPER = ["Certificate of existence from the home jurisdiction, issued within the last 60 days", "注册地出具的存续证明，60 天内出具"] as const;
const IN_QUOTE = "Applicants must submit a certificate of existence issued by the proper authority within the last sixty (60) days.";
const SIMILAR_90 = ["Certificate of existence, or a document of similar import, from the home jurisdiction, dated within 90 days", "注册地出具的存续证明或类似文件，90 天内出具"] as const;
const IA_QUOTE = "and also deliver to the secretary of state a certificate of existence or a document of similar import";
const MI_PAPER = ["Certificate of good standing from the official who keeps company records in the home jurisdiction, dated within 30 days before Michigan receives the application", "注册地公司档案主管官员出具的良好存续证明，须在密歇根州收件前 30 天内出具"] as const;
const MS_READ = "https://www.sos.ms.gov/content/documents/Business/Business%20Entities%20(Clean).pdf";
const MS_PAPER = ["Certificate of good standing or existence from the home state, dated within the last six months", "注册地州出具的良好存续证明或存续证明，6 个月内出具"] as const;
const MS_QUOTE = "a certificate of good standing from your home state dated within the last six months must also be provided";
const NM_PAPER = ["Certificate of good standing and compliance from the home jurisdiction, current within 30 days", "注册地出具的良好存续及合规证明，30 天内出具"] as const;
const ND_PAPER = ["Certificate of good standing or of existence from the home jurisdiction", "注册地出具的良好存续证明或存续证明"] as const;
const RI_PAPER = ["Certificate of Good Standing or Letter of Status from the state or country of formation, dated within 60 days", "成立地州或国家出具的良好存续证明或状态函（Letter of Status），60 天内出具"] as const;
const RI_QUOTE = "must be accompanied by a Certificate of Good Standing/Letter of Status from the state or country of formation dated within 60 days";
const SC_READ = "https://sos.sc.gov/faqs-about-business-entities/";
const SC_PAPER = ["Certificate of existence from the home state's Secretary of State, not more than 30 days old", "注册地州务卿出具的存续证明，30 天内出具"] as const;
const SC_QUOTE = "certificate of existence (not more than 30 days old) from the Secretary of State of the applying entity's domestic state must accompany the application";
const SD_PAPER = ["One-page original Certificate of Existence from the home state's Secretary of State or other official", "注册地州务卿或其他官员出具的一页存续证明原件"] as const;
const SD_QUOTE = "Application must be accompanied by a one page Original Certificate of Existence issued by the Secretary of State or other official";
const TN_READ = "https://sos.tn.gov/node/1157";
const TN_PAPER = ["Current certificate of existence from the home state, uploaded with the online application", "注册地州出具的现行存续证明，随网上申请上传"] as const;
const TN_QUOTE = "complete an application for certificate of authority, upload a current certificate of existence from their home state";
const UT_READ = "https://le.utah.gov/xcode/Title16/Chapter1A/C16-1a_2026050620261001.pdf";
const UT_QUOTE = "A filing foreign entity shall include with the foreign registration statement described in Subsection (1) a certificate of existence, or a document of similar import";
const VT_AGE = "https://sos.vermont.gov/business-services/business-filings/foreign-registration";
const WY_PAPER = ["Original certificate of existence or good standing from the home jurisdiction, dated within 60 days before filing", "注册地出具的存续证明或良好存续证明原件，60 天内出具"] as const;
const WY_QUOTE = "The application must be accompanied by an original certificate of existence/good standing, dated not more than sixty (60) days prior to filing in Wyoming";

/** The paper that goes with each state's foreign registration, as the state's own page names it. */
export const STANDING: Record<string, Standing> = {
  "ny-dos-foreign-llc": S(...NY_EXIST, "https://dos.ny.gov/application-authority-foreign-limited-liability-companies", "Attached to the Application for Authority must be a Certificate of Existence"),
  "ny-corp-qualify": S(...NY_EXIST, "https://dos.ny.gov/application-authority-foreign-business-corporation", "Attached to the Application for Authority must be a Certificate of Existence"),
  "ma-sos-foreign-llc": S("Certificate of existence or good standing from the home state, less than 90 days old", "注册地州出具的存续证明或良好存续证明，90 天内出具",
    "https://www.sec.state.ma.us/divisions/corporations/download/c156cs48fllcregistration.pdf", "Attach a certificate of existence or good standing issued by an officer or agency properly authorized in home state.", MA_FEES),
  "ma-corp-qualify": S("Certificate of legal existence or good standing from the home jurisdiction, less than 90 days old", "注册地出具的合法存续证明或良好存续证明，90 天内出具",
    "https://www.sec.state.ma.us/divisions/corporations/download/c156ds1503950c11348.pdf", "Attach certificate of legal existence or a certificate of good standing issued by an officer or agency properly authorized in the jurisdiction of organization.", MA_FEES),
  "fl-sunbiz-foreign-llc": S("Certificate of existence from the home jurisdiction, no more than 90 days old", "注册地出具的存续证明，90 天内出具",
    "https://files.floridados.gov/media/700318/cr2e027.pdf", "The foreign limited liability company must submit certificate of existence, no more than 90 days old"),
  "fl-corp-qualify": S("Original certificate of existence from the home jurisdiction, no more than 90 days old", "注册地出具的存续证明原件，90 天内出具",
    "https://form.sunbiz.org/pdf/cr2e007.pdf", "The corporation must submit an original certificate of existence, no more than 90 days old"),
  "az-acc-foreign": { paper: [B("Certificate of existence or good standing, or a similar document, from the home state or country, dated within 60 days", "注册地出具的存续证明或良好存续证明（或类似文件），60 天内出具"),
    B("Certified copy of the organizational documents on file in the home jurisdiction", "注册地存档的组织文件核证副本")],
    read: AZ_LLC, quote: "Certificate of existence or certificate of good standing or similar document from the state or country of organization or formation" },
  "az-corp-qualify": { paper: [B("Certificate of existence or good standing, or a similar document, from the state or country of incorporation, dated within 60 days", "注册地出具的存续证明或良好存续证明（或类似文件），60 天内出具"),
    B("Certified copies of the original articles of incorporation and every amendment", "原公司章程及各项修正案的核证副本")],
    read: AZ_CORP, quote: "Certificate of existence or certificate of good standing or similar document from the state or country of incorporation" },
  "il-sos-foreign-llc": S("Certificate from the home jurisdiction that the company is in existence there", "注册地出具的公司存续证明",
    "https://ilga.gov/legislation/ilcs/documents/080501800K45-5.htm", "A certificate stating that the company is in existence under the laws of the jurisdiction wherein it is organized"),
  "il-corp-qualify": S("Copy of the articles of incorporation and all amendments, authenticated by the home jurisdiction's proper officer", "经注册地主管官员认证的公司章程及全部修正案副本",
    "https://ilga.gov/legislation/ilcs/documents/080500050K13.15.htm", "shall also file a copy of its articles of incorporation and all amendments thereto, duly authenticated by the proper officer"),
  "or-foreign-registration": S(...OR_ONLY, "https://sos.oregon.gov/business/Documents/business-registry-forms/fllc-authority.pdf", OR_QUOTE),
  "or-corp-qualify": S(...OR_ONLY, "https://sos.oregon.gov/business/Documents/business-registry-forms/fbc-authority.pdf", OR_QUOTE),
  "ga-corp-qualify": S("Original certificate of existence or good standing from the home state or country, not more than 90 days old", "注册地出具的存续证明或良好存续证明原件，90 天内出具",
    "https://sos.ga.gov/how-to-guide/how-to-guide-register-foreign-entity", "An ORIGINAL certificate of existence or good standing, not more than 90 days old, certified by the home state or country."),
  "va-foreign-registration": S("Authenticated copy of the articles of organization with all amendments and corrections, authenticated within the past 12 months", "经认证的组织章程及全部修正与更正文件副本，12 个月内认证",
    VA_LLC, "Submit with this Commission-prescribed application a certified or otherwise authenticated copy of the LLC’s articles of organization"),
  "va-corp-qualify": S("Authenticated copy of the articles of incorporation and all amendments, authenticated within the past 12 months", "经认证的公司章程及全部修正案副本，12 个月内认证",
    VA_CORP, "Submit with this Commission-prescribed application a certified or otherwise authenticated copy of the corporation’s articles of incorporation and all amendments"),
  "md-foreign-registration": S(...MD_PAPER, "https://dat.maryland.gov/sdat%20forms/llc-foreign.pdf", "written proof of existence from the home state, equivalent to a Certificate of Good Standing and issued within the last 60 days"),
  "md-corp-qualify": S(...MD_PAPER, "https://dat.maryland.gov/SDAT%20Forms/forcp.pdf", "This document must be accompanied by written proof of existence from the home state dated within the last sixty (60) days"),
  "dc-foreign-registration": S(...DC_PAPER, DC_FN1, "Attach an original Certificate of Good Standing (Certificate of Existence) from Registration Authority"),
  "dc-corp-qualify": S(...DC_PAPER, DC_FN1, "Attach an original Certificate of Good Standing (Certificate of Existence) from Registration Authority"),
  "de-llc-qualify": S(...DE_PAPER, "https://corpfiles.delaware.gov/LLC_Forms/Foreign%20LLC.pdf", "The completed registration certificate must be accompanied by a Certificate of Existence, dated within 6 months prior to the filing of this certificate"),
  "de-corp-qualify": S(...DE_PAPER, "https://corpfiles.delaware.gov/Foreign_Corp/Foreign%20Corporation.pdf", "The completed qualification certificate must be accompanied by a Certificate of Existence, dated within 6 months prior to the filing of this certificate"),
  "wa-corp-qualify": S("Certificate of Existence or Good Standing, or a document of similar import, from the home jurisdiction, issued within 60 days", "注册地出具的存续证明或良好存续证明（或类似文件），60 天内出具",
    "https://www.sos.wa.gov/corporations-charities/business-entities/online-filing-instructions/register-foreign-non-wa-profit-corporation-online", "This filing requires a Certificate of Existence/Good Standing or document of similar import from the home jurisdiction"),
  "ak-llc-qualify": S("Certificate of good standing, or its equivalent, from the home jurisdiction", "注册地出具的良好存续证明或同等文件",
    "https://www.commerce.alaska.gov/web/Portals/5/pub/corp0497.pdf", "A certificate of good standing (or equivalent) from the entity's jurisdiction is attached to this application as proof of its existence"),
  "oh-corp-qualify": S("Certificate of good standing or subsistence from the home state, dated within 90 days", "注册地州出具的良好存续证明（certificate of good standing or subsistence），90 天内出具",
    "https://codes.ohio.gov/ohio-revised-code/section-1703.04", "a foreign corporation for profit shall file with the secretary of state a certificate of good standing or subsistence, dated not earlier than ninety days"),
  "ar-llc-qualify": S(...AR_PAPER, "https://www.sos.arkansas.gov/uploads/bcs/FL-01_1_1.pdf", "The Limited Liability Company shall deliver, with the completed application, a certificate of existence (or document of similar import)"),
  "ar-corp-qualify": S(...AR_PAPER, "https://www.sos.arkansas.gov/uploads/bcs/F-01_2.pdf", "The foreign corporation shall deliver with the completed application a certificate of existence (or document of similar import)"),
  "ct-llc-qualify": S(...CT_PAPER, "https://business.ct.gov/-/media/SOTS/Business-Services/BSD-Forms/Limited-Liability-Company/Foreign/Foreign_Registration_Statement_LLC_Foreign_FILLABLE_20220127.pdf",
    "from the state of formation, authenticated by a proper officer of that state, must accompany the Application for a Foreign Registration Statement"),
  "ct-corp-qualify": S(...CT_PAPER, "https://business.ct.gov/-/media/businessonestop/brs-forms/corporation-forms/app-for-cert-of-authority-2020.pdf",
    "from the state of incorporation, authenticated by a proper officer of that state, must accompany the Application for Certificate of Authority."),
  "hi-llc-qualify": S("Certificate of existence, or a record of similar import, from the home jurisdiction, dated within 60 days", "注册地出具的存续证明或类似记录，60 天内出具",
    "https://cca.hawaii.gov/wp-content/uploads/2026/01/fllc-1.pdf", "Attached is a certificate of existence or a record of similar import, authenticated by the proper government official having custody of the company records"),
  "hi-corp-qualify": S("Certificate of good standing, or a similar record, from the home jurisdiction, dated within 60 days", "注册地出具的良好存续证明或类似记录，60 天内出具",
    "https://cca.hawaii.gov/wp-content/uploads/2026/01/fc-1-pdf-1.pdf", "Attached is a certificate of good standing or other similar record duly authenticated by the secretary of state"),
  "id-llc-qualify": S("Certificate of existence, or a record of similar import, from the home jurisdiction, dated within 90 days", "注册地出具的存续证明或类似记录，90 天内出具",
    "https://legislature.idaho.gov/statutesrules/idstat/Title30/T30CH21/SECT30-21-503", "must deliver to the secretary of state with a foreign registration statement a certificate of existence or a record of similar import"),
  "id-corp-qualify": S("Certificate of Existence or Good Standing from the home jurisdiction, dated within 90 days (a certified copy of the articles is not accepted)", "注册地出具的存续证明或良好存续证明，90 天内出具（不接受章程核证副本）",
    "https://sos.idaho.gov/CORP/forms/FOREIGN/Foreign%20reg%20statement.pdf", "This application must be accompanied by a Certificate of Existence or Certificate of Goodstanding, dated within 90 days from the date of filing"),
  "in-llc-qualify": S(...IN_PAPER, IN_FORM, IN_QUOTE),
  "in-corp-qualify": S(...IN_PAPER, IN_FORM, IN_QUOTE),
  "ia-llc-qualify": S(...SIMILAR_90, "https://www.legis.iowa.gov/docs/code/2025/489.903.pdf", IA_QUOTE),
  "ia-corp-qualify": S(...SIMILAR_90, "https://www.legis.iowa.gov/docs/code/490.1503.pdf", IA_QUOTE),
  "la-llc-qualify": S("Certificate of existence or good standing from the home jurisdiction, dated within 90 days", "注册地出具的存续证明或良好存续证明，90 天内出具",
    "https://www.legis.la.gov/Legis/LawPrint.aspx?d=76300", "delivered to the secretary of state, together with a certificate of existence or a certificate of good standing,"),
  "la-corp-qualify": S("Certificate of corporate existence or good standing from the home jurisdiction, dated within 90 days", "注册地出具的公司存续证明或良好存续证明，90 天内出具",
    "https://www.legis.la.gov/Legis/LawPrint.aspx?d=76475", "shall be delivered to the secretary of state together with a certificate of corporate existence or a certificate of good standing"),
  "me-llc-qualify": S("Certificate of existence, or another document the Secretary of State finds suitable, from the home jurisdiction, dated within 90 days", "注册地出具的存续证明（或州务卿认可的其他文件），90 天内出具",
    "https://apps.web.maine.gov/sos/cec/forms/mllc/mllc12.pdf", "This statement of qualification is accompanied by a certificate of existence or such other document that the Secretary of State determines to be suitable"),
  "me-corp-qualify": S(...SIMILAR_90, "https://apps.web.maine.gov/sos/cec/forms/mbca/mbca12.pdf", "This application must be accompanied by a certificate of existence or a document of similar import duly authenticated"),
  "mi-llc-qualify": S(...MI_PAPER, "https://www.michigan.gov/lara/-/media/Project/Websites/lara/cscl/NonImages_new/Corps/forms/llc/760-0725.pdf",
    "Attach to this Application a certificate executed by the official of the jurisdiction having custody of limited liability company records"),
  "mi-corp-qualify": S(...MI_PAPER, "https://www.michigan.gov/lara/-/media/Project/Websites/lara/cscl/NonImages_new/Corps/forms/corporation/560-0725.pdf",
    "Attach to this Application a certificate executed by the official of the jurisdiction having custody of corporate records"),
  "ms-llc-qualify": S(...MS_PAPER, MS_READ, MS_QUOTE),
  "ms-corp-qualify": S(...MS_PAPER, MS_READ, MS_QUOTE),
  "mo-llc-qualify": S("Current certificate of good standing or existence from the home state, dated within 60 days", "注册地州出具的现行良好存续证明或存续证明，60 天内出具",
    "https://www.sos.mo.gov/CMSImages/Business/llc4.pdf?v=2", "This application must include a current certificate of good standing/existence from the secretary of state or other similar official in the state of domicile"),
  "mo-corp-qualify": S("Original certificate of good standing or existence from the home state, not more than 60 days old", "注册地州出具的良好存续证明或存续证明原件，60 天内出具",
    "https://www.sos.mo.gov/CMSImages/Business/corp42.pdf?v=2025", "A current (not more than 60 days old) original certificate of good standing or certificate of existence must be submitted with this application."),
  "ne-llc-qualify": S("Original certificate of existence from the home jurisdiction (a certified copy of the certificate of organization is not accepted)", "注册地出具的存续证明原件（不接受组织证书核证副本）",
    "https://sos.nebraska.gov/sites/sos.nebraska.gov/files/doc/Form%20Cert%20of%20Authority%20Foreign%20LLC_7.01.2021.pdf",
    "original certificate of existence from the appropriate authority in the jurisdiction or state under whose laws the limited liability company was organized must be filed"),
  "ne-corp-qualify": S("Certificate of existence, or a document of similar import, from the home jurisdiction, dated within 60 days", "注册地出具的存续证明或类似文件，60 天内出具",
    "https://sos.nebraska.gov/sites/default/files/doc/business-services/Corporations/Forms/ApplicationForCertificateofAuthorityFC.pdf", "Attach a certificate of existence, or document of similar import, duly authenticated by the secretary of state"),
  "nm-llc-qualify": S(...NM_PAPER, "https://www.nmlegis.gov/sessions/03%20Regular/FinalVersions/SB0379.html", "a certificate of good standing and compliance issued by the appropriate official of the state or jurisdiction"),
  "nm-corp-qualify": S(...NM_PAPER, "https://www.nmlegis.gov/Sessions/01%20Regular/FinalVersions/SB0331FV.html", "a certificate of good standing and compliance issued by the appropriate official of the state or country"),
  "nc-llc-qualify": S("Certificate of existence, or a document of similar import, from the home jurisdiction, less than six months old", "注册地出具的存续证明或类似文件，6 个月内出具",
    "https://www.sosnc.gov/webfiles/documents/forms/Business_Registration/limited_liability_companies/application_for_certificate_of_authority.pdf",
    "Attached is a certificate of existence (or document of similar import), duly authenticated by the secretary of state"),
  "nc-corp-qualify": S("Original Certificate of Existence, or a document of similar import, from the home jurisdiction, less than six months old", "注册地出具的存续证明原件或类似文件，6 个月内出具",
    "https://www.sosnc.gov/webfiles/documents/forms/Business_Registration/business_Corporations/application_of_certificate_of_authority.pdf",
    "Attached is a Certificate of Existence (or document of similar import) duly authenticated by the Secretary of State"),
  "nd-llc-qualify": S(...ND_PAPER, "https://ndlegis.gov/api/assembly/68-2023/regular/documents/23-8001-02000.pdf", "together with a certificate of good standing or a certificate of existence duly authenticated"),
  "nd-corp-qualify": S(...ND_PAPER, "https://ndlegis.gov/assembly/60-2007/session-laws/documents/CORPS.PDF", "together with a certificate of good standing or a certificate of existence"),
  "ok-llc-qualify": S("Certificate from the home jurisdiction's certifying officer of the company's organization and good standing, dated within 60 days", "注册地主管官员出具的公司成立及良好存续证明，60 天内出具",
    "https://oklahoma.gov/content/dam/ok/en/sos/documents/businesses/forms/Fm0083.pdf",
    "Attach a certificate from the certifying officer of the jurisdiction of its organization attesting to the foreign limited liability company's organization and good standing"),
  "ok-corp-qualify": S("Certificate of the corporation's existence from an authorized officer of the home jurisdiction, dated within 60 days", "注册地授权官员出具的公司存续证明，60 天内出具",
    "https://oklahoma.gov/content/dam/ok/en/sos/documents/businesses/forms/Fm0012.pdf", "Attach a certificate issued by an authorized officer of the jurisdiction of its incorporation evidencing its corporate existence."),
  "ri-llc-qualify": S(...RI_PAPER, "https://docs.sos.ri.gov/documents/BusinessServices/450-application-for-registration.pdf", RI_QUOTE),
  "ri-corp-qualify": S(...RI_PAPER, "https://docs.sos.ri.gov/documents/BusinessServices/150-certificate-of-authority.pdf", RI_QUOTE),
  "sc-llc-qualify": S(...SC_PAPER, SC_READ, SC_QUOTE),
  "sc-corp-qualify": S(...SC_PAPER, SC_READ, SC_QUOTE),
  "sd-llc-qualify": S(...SD_PAPER, "https://www.sdsos.gov/docs/business/foreignllccertificateofauthority20180215.pdf", SD_QUOTE),
  "sd-corp-qualify": S(...SD_PAPER, "https://www.sdsos.gov/docs/business/corporation-foreign-certificateofauthority.pdf", SD_QUOTE),
  "tn-llc-qualify": S(...TN_PAPER, TN_READ, TN_QUOTE),
  "tn-corp-qualify": S(...TN_PAPER, TN_READ, TN_QUOTE),
  "ut-llc-qualify": S(...SIMILAR_90, UT_READ, UT_QUOTE),
  "ut-corp-qualify": S(...SIMILAR_90, UT_READ, UT_QUOTE),
  "vt-llc-qualify": S(...SIMILAR_90, "https://legislature.vermont.gov/statutes/section/11/025/04112", "A foreign limited liability company shall deliver with the completed application a certificate of existence or a document of similar import", VT_AGE),
  "vt-corp-qualify": S("Certificate of good standing, or a document of similar import, from the home jurisdiction, dated within 30 days", "注册地出具的良好存续证明或类似文件，30 天内出具",
    "https://legislature.vermont.gov/statutes/section/11a/015/00015.03", "The foreign corporation shall deliver with the completed application a certificate of good standing (or a document of similar import)", VT_AGE),
  "wv-llc-qualify": S("Certificate of existence (good standing) from the home state, dated during the current tax year", "注册地州出具的存续（良好存续）证明，本纳税年度内出具",
    "https://sos.wv.gov/media/289/download", "submitted with this application a CERTIFICATE OF EXISTENCE (GOOD STANDING), dated during the current tax year, from your home state of original formation"),
  "wv-corp-qualify": S("Certificate of existence (good standing) from the home state, dated during the current tax year", "注册地州出具的存续（良好存续）证明，本纳税年度内出具",
    "https://sos.wv.gov/media/252/download", "submitted with this application a CERTIFICATE OF EXISTENCE (GOOD STANDING), dated during the current tax year, from your home state of original incorporation"),
  "wi-corp-qualify": S("Certificate of Status (also called a certificate of existence or good standing) from the home jurisdiction, issued within 60 days (a certified copy of the charter is not accepted)",
    "注册地出具的状态证明（Certificate of Status，亦称存续证明或良好存续证明），60 天内出具（不接受章程核证副本）",
    "https://dfi.wi.gov/Documents/BusinessServices/BusinessEntities/Forms/CORP21.pdf", "Every application must be accompanied by a current CERTIFICATE OF STATUS (sometimes called “certificate of existence” or “certificate of good standing”)"),
  "wy-llc-qualify": S(...WY_PAPER, "https://sos.wyo.gov/forms/business/fllc/fllc-certificateauthority.pdf", WY_QUOTE),
  "wy-corp-qualify": S(...WY_PAPER, "https://sos.wyo.gov/forms/business/fprof/fp-certificateauthority.pdf", WY_QUOTE),
};

/** States whose own page asks for no paper from the home jurisdiction: the filing itself states that the company exists. */
export const STANDING_NONE: Record<string, { read: string; quote?: string; why: string }> = {
  "tx-304": { read: "https://www.sos.texas.gov/business/form-304-instructions", quote: "The application must contain a statement that the entity exists as a valid foreign filing entity", why: "the form itself states that the company exists" },
  "tx-corp-qualify": { read: "https://www.sos.texas.gov/business/form-301-instructions", quote: "The application must contain a statement that the entity exists as a valid foreign filing entity", why: "the form itself states that the company exists" },
  "ga-sos-foreign": { read: "https://rules.sos.ga.gov/GAC/590-7-21", quote: "A foreign limited liability company does not have to file a certified certificate of existence from its home state", why: "the rule says it doesn't" },
  "pa-foreign-registration": { read: "https://www.pa.gov/content/dam/copapwp-pagov/en/dos/programs/business/guides/Business-Guide.pdf", quote: "No. It simply completes the Foreign Registration Statement [DSCB:15-412] and docketing statement.", why: "the state's guide answers no" },
  "pa-corp-qualify": { read: "https://www.pa.gov/content/dam/copapwp-pagov/en/dos/programs/business/guides/Business-Guide.pdf", quote: "No. It simply completes the Foreign Registration Statement [DSCB:15-412] and docketing statement.", why: "the state's guide answers no" },
  "nv-corp-qualify": { read: "https://www.leg.state.nv.us/nrs/nrs-080.html", quote: "A declaration that the corporation is in good standing in the jurisdiction of its incorporation or creation", why: "the application declares it" },
  "co-foreign-registration": { read: "https://coloradosos.gov/pubs/info_center/laws/Title7/Title7Article90Part8.html", why: "the statute's list of what the statement holds (C.R.S. 7-90-803) names no certificate" },
  "co-corp-qualify": { read: "https://coloradosos.gov/pubs/info_center/laws/Title7/Title7Article90Part8.html", why: "the statute's list of what the statement holds (C.R.S. 7-90-803) names no certificate" },
  "mn-foreign-registration": { read: "https://www.revisor.mn.gov/statutes/cite/322C.0802", why: "the application states that the company complies; the statute names no certificate" },
  "mn-corp-qualify": { read: "https://www.revisor.mn.gov/statutes/cite/303.06", why: "the application states that the corporation complies; the statute names no certificate" },
  "ks-llc-qualify": { read: "https://www.ksrevisor.gov/statutes/chapters/ch17/017_079_0031.html", quote: "a statement made under penalty of perjury that, as of the day of the filing, the foreign covered entity exists in good standing", why: "the application states it" },
  "ks-corp-qualify": { read: "https://www.ksrevisor.gov/statutes/chapters/ch17/017_079_0031.html", quote: "a statement made under penalty of perjury that, as of the day of the filing, the foreign covered entity exists in good standing", why: "the application states it" },
  "ky-llc-qualify": { read: "https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=40424", quote: "a representation by that person that the foreign entity validly exists under the laws of its jurisdiction of organization", why: "the signer represents it" },
  "ky-corp-qualify": { read: "https://apps.legislature.ky.gov/law/statutes/statute.aspx?id=40424", quote: "a representation by that person that the foreign entity validly exists under the laws of its jurisdiction of organization", why: "the signer represents it" },
  "nh-llc-qualify": { read: "https://gc.nh.gov/rsa/html/XXVIII/304-C/304-C-175.htm", quote: "An affirmation that the entity is in good standing with the agency where its certificate of formation is filed in its home jurisdiction", why: "the application affirms it" },
  "wi-llc-qualify": { read: "https://dfi.wi.gov/Documents/BusinessServices/BusinessEntities/Forms/CORP521.pdf", why: "the form asks only for itself, the fee and a signature" },
  "al-llc-qualify": { read: "https://www.sos.alabama.gov/sites/default/files/2022-09/ForeignLLCRegistration.pdf", quote: "The undersigned certifies that the foreign entity exists as a valid Limited Liability Company", why: "the signer certifies it, and the form's list of what to mail names no certificate" },
  "al-corp-qualify": { read: "https://www.sos.alabama.gov/sites/default/files/2022-09/ForeignCorporationRegistration.pdf", quote: "The undersigned certifies that the foreign entity currently exists as a valid entity of the type stated above", why: "the signer certifies it, and the form's list of what to mail names no certificate" },
  "ak-corp-qualify": { read: "https://www.commerce.alaska.gov/web/Portals/5/pub/08-414.pdf", quote: "This foreign entity is active and in good standing in the state/country of domicile.", why: "the form's box states it, and the form says to mail only itself and the fee" },
  "nv-foreign-registration": { read: "https://www.leg.state.nv.us/NRS/NRS-086.html", quote: "A declaration of the existence of the foreign limited-liability company and that the foreign limited-liability company is in good standing", why: "the application declares it (NRS 86.544, read whole in a browser)" },
  "oh-foreign-registration": { read: "https://codes.ohio.gov/ohio-revised-code/section-1706.511", why: "the statute's list of what the registration states (R.C. 1706.511(B)) names no certificate; Form 617 itself sits behind a human check" },
  "mt-llc-qualify": { read: "https://mca.legmt.gov/bills/mca/title_0350/chapter_0080/part_0100/section_0030/0350-0080-0100-0030.html", quote: "a statement that the foreign limited liability company has complied with the organizational laws in the jurisdiction in which it is organized", why: "the application states it (MCA 35-8-1003); the online form sits behind a sign-in" },
  "mt-corp-qualify": { read: "https://mca.legmt.gov/bills/mca/title_0350/chapter_0140/part_0150/section_0030/0350-0140-0150-0030.html", quote: "a statement that the foreign corporation has complied with the organizational laws in the jurisdiction in which it is organized", why: "the registration statement states it (MCA 35-14-1503); the online form sits behind a sign-in" },
  "nh-corp-qualify": { read: "https://gc.nh.gov/rsa/html/XXVII/293-A/293-A-1503.htm", quote: "an affirmation that the corporation is in good standing with the agency where its articles of incorporation are filed in its home jurisdiction", why: "the application affirms it since the 2023 amendment; Form 40 refuses automated reads" },
};

/** States whose paper couldn't be settled from an official page, and why: the checklist asks for nothing until one is read.
    Empty since 2026-12-09, when the last five were read on each state's own statute; a row joins it only with a reason. */
export const STANDING_UNREAD: Record<string, string> = {};
