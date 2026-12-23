// Where the online visa applications go (src/forms/visaPortals.ts): each portal host is the one the government's own
// page names or links, read on 2026-12-04 (the page is `source`). The worker opens only these hosts.
//
// Every one of these is the applicant's own application, with a declaration about themselves and a passport number
// Placetta never holds. Odelia files it on the portal after the approval; the worker hands the live page back at the
// steps that stay the applicant's (worker/filer/src/guards.ts, run.ts stopOf, Playbook.applicant): signing in to their
// own account, the passport number ("By hand" on the form; guards.ts numberLine, in every portal's language), the
// declaration (declarationLines: Odelia never ticks it), any CAPTCHA, and the fee, paid on the portal. The approval
// card says "You pay the agency's fee on its site" (filingRoutes steps).
// None of these portals' pages says whether someone else may submit for the applicant (onBehalf "unstated"), and the
// pages past each start page weren't walked: so each is notReady, as the GOV.UK services are (M5). The approval card
// says the applicant submits it on the portal from Odelia's prepared answers. A notReady form is never switched on by
// the word "portal" in FILER_AGENCIES (file/logic.ts selfFileScope): only its own id, listed by the founder, does.
// The six with a playbook (worker/filer/src/visaPlaybooks.ts: BJ, LR, MW, MZ, SS, TD) are filed end to end by the
// nightly dry run on copies written from their guides (ONE_RUN); their first live filing is watched by the team.
// Until an id is listed, nothing is submitted for anyone.
import type { Dest } from "../destinations.ts";

const READ = "2026-12-04";
const WALK = "The portal's pages past its start page and its rule on applying for someone else weren't seen yet; a dry run walks it before automatic filing is switched on. The passport number, the declaration and the fee stay the applicant's.";
const base = { signature: "typed" as const, payment: "portal" as const, onBehalf: "unstated" as const, notReady: WALK, checked: READ };
const ONE_RUN = "Filed end to end by the worker's dry run on a copy of the portal written from its published guide (the applicant signs in, types the passport number, ticks the declaration and pays); the live pages past the start page and the portal's rule on applying for someone else weren't seen, so the first live filing is watched by the team and only this form's own id in FILER_AGENCIES switches it on.";
const played = { notReady: ONE_RUN };

export const VISA_DEST: Record<string, Dest> = {
  // "Vietnam E-visa is valid for maximum of 90 days, single or multiple entry." (the portal's own home page)
  "visa-vn-evisa": { ...base, portal: "evisa.xuatnhapcanh.gov.vn", portalUrl: "https://evisa.xuatnhapcanh.gov.vn/en_US/web/guest/trang-chu-ttdt", account: "unknown",
    source: "https://evisa.xuatnhapcanh.gov.vn/en_US/web/guest/trang-chu-ttdt" },
  // the e-VOA page is on the portal itself
  "visa-id-visitor-voa": { ...base, portal: "evisa.imigrasi.go.id", portalUrl: "https://evisa.imigrasi.go.id/", account: "individual",
    source: "https://evisa.imigrasi.go.id/front/info/evoa" },
  // "Apply for an e-Visa at evisa.gov.kh" (Cambodia's embassy in Berlin)
  // read in a browser 2026-12-04: the start page is an "I'm not a robot" bot check; a person passes it, never Odelia
  "visa-kh-evisa": { ...base, captcha: true, portal: "www.evisa.gov.kh", alsoOn: ["evisa.gov.kh"], portalUrl: "https://www.evisa.gov.kh/", account: "unknown",
    source: "https://recberlin.mfaic.gov.kh/en-us/cambodias-e-visa" },
  // "obtain their e-Visas online (www.evisa.gov.tr)" (the foreign ministry)
  "visa-tr-evisa": { ...base, portal: "www.evisa.gov.tr", portalUrl: "https://www.evisa.gov.tr/en/", account: "unknown",
    source: "https://www.mfa.gov.tr/visa-information-for-foreigners.en.mfa" },
  // "generally must first obtain an e-Visa via the Egypt e-Visa Portal" (the portal's FAQ)
  "visa-eg-evisa": { ...base, portal: "www.visa2egypt.gov.eg", portalUrl: "https://www.visa2egypt.gov.eg/eVisa/", account: "individual",
    source: "https://www.visa2egypt.gov.eg/eVisa/FAQ" },
  "visa-ke-eta": { ...base, portal: "www.etakenya.go.ke", alsoOn: ["etakenya.go.ke"], portalUrl: "https://www.etakenya.go.ke/en", account: "unknown",
    source: "https://etakenya.go.ke/how-to-apply" },
  "visa-lk-visa-free": { ...base, portal: "www.eta.gov.lk", portalUrl: "https://www.eta.gov.lk/slvisa/", account: "unknown",
    source: "https://www.eta.gov.lk/slvisa/" },
  "visa-ph-9a": { ...base, portal: "evisa.gov.ph", portalUrl: "https://evisa.gov.ph/", account: "individual",
    source: "https://evisa.gov.ph/page/policy" },
  // The start page carries a Cloudflare Turnstile check (seen in its markup, 2026-12-04): a person passes it, never
  // Odelia (captcha.ts).
  "visa-la-evisa": { ...base, captcha: true, portal: "laoevisa.gov.la", alsoOn: ["cn.laoevisa.gov.la"], portalUrl: "https://laoevisa.gov.la/", account: "unknown",
    source: "https://cn.laoevisa.gov.la/faq" },
  "visa-pk-business-voa": { ...base, portal: "visa.nadra.gov.pk", portalUrl: "https://visa.nadra.gov.pk/", account: "individual",
    source: "https://visa.nadra.gov.pk/" },
  // "applying online through Tanzania Immigration Services official website (www.immigration.go.tz)" (its visa guideline)
  "visa-tz-visa": { ...base, portal: "www.immigration.go.tz", portalUrl: "https://www.immigration.go.tz/", account: "unknown",
    source: "https://www.immigration.go.tz/documents/Visa-guideline.pdf" },
  // the tourist visa page links "https://www.visas.immigration.go.ug/#/apply"
  // read in a browser 2026-12-04: Google reCAPTCHA loads on the start page; a person passes it
  "visa-ug-tourist": { ...base, captcha: true, portal: "www.visas.immigration.go.ug", portalUrl: "https://www.visas.immigration.go.ug/#/apply", account: "unknown",
    source: "https://www.immigration.go.ug/services/tourist-visa" },
  // "must be completed by all travellers before entering Seychelles ... via the Seychelles Electronic Border System"
  // (Immigration and Civil Status's home page, which links the portal; read 2026-12-22, when its page on visiting,
  // the source until then, served another site's pages)
  // reCAPTCHA in the portal's own markup (2026-12-04): a person passes it, never Odelia (captcha.ts).
  "visa-sc-visitor-permit": { ...base, captcha: true, portal: "seychelles.govtas.com", portalUrl: "https://seychelles.govtas.com/", noLogin: true,
    source: "https://www.ics.gov.sc/", checked: "2026-12-22" },
  "visa-in-evisa": { ...base, portal: "indianvisaonline.gov.in", portalUrl: "https://indianvisaonline.gov.in/evisa/tvoa.html", account: "unknown",
    source: "https://indianvisaonline.gov.in/evisa/tvoa.html" },
  // Seen past the start page (2026-12-04): the application form's own data lists the 65 nationalities, the visa kinds,
  // the 110 border points and its steps (personal, visit, documents, contacts and employment, marital status and
  // relatives, additional information, photos, summary); no CAPTCHA in its markup. It is filed from a personal account,
  // and the applicant consents to the processing of their data: a declaration that stays theirs.
  "visa-ru-evisa": { ...base, portal: "evisa.kdmid.ru", portalUrl: "https://evisa.kdmid.ru/", account: "individual",
    source: "https://evisa.kdmid.ru/Home/Instruction" },
  // "Apply Online ... Pay the Fee ... Download & Print" (the national immigration service's own portal)
  "visa-mz-evisa": { ...base, ...played, portal: "evisa.gov.mz", alsoOn: ["www.evisa.gov.mz"], portalUrl: "https://evisa.gov.mz/", account: "unknown",
    source: "https://evisa.gov.mz/" },
  // "apply for a visa prior to departure through the official evisa portal (evisa.gov.mw)"
  "visa-mw-evisa": { ...base, ...played, portal: "www.evisa.gov.mw", alsoOn: ["evisa.gov.mw"], portalUrl: "https://www.evisa.gov.mw/", account: "individual",
    source: "https://www.evisa.gov.mw/" },
  // the Ministry of Interior's e-visa site; an application starts with registering. Iraq's own foreign ministry names it:
  // "applicants can easily apply for their visas online by visiting the following link: https://eservice.evisa.iq"
  "visa-iq-evisa": { ...base, portal: "evisa.iq", alsoOn: ["www.evisa.iq", "eservice.evisa.iq"], portalUrl: "https://evisa.iq/", account: "individual",
    source: "https://mofa.gov.iq/manila/?p=3181" },
  // "Visas can be applied online at www.evisa.gov.zw" (the Department of Immigration's own site)
  "visa-zw-visa": { ...base, portal: "www.evisa.gov.zw", alsoOn: ["evisa.gov.zw"], portalUrl: "https://www.evisa.gov.zw/", account: "unknown",
    source: "https://www.zimimmigration.gov.zw/" },
  // "Fill up and submit the Online Visa Application Form ... Print the completed form": the form is printed and taken
  // to the mission, so the portal's last step is the applicant's printout, not a submission to the government.
  "visa-bd-visa": { ...base, portal: "visa.gov.bd", alsoOn: ["www.visa.gov.bd"], portalUrl: "https://visa.gov.bd/", account: "unknown",
    source: "https://visa.gov.bd/" },
  // "Tramitar el formulario de solicitud de visa en línea ... en: https://tramitesmre.cancilleria.gov.co/..." (the
  // foreign ministry's own page); the applicant then pays for the study of the application on the same system
  // the form's own markup reloads a CAPTCHA and posts validarReCaptcha (read 2026-12-04): a person passes it
  "visa-co-v-tourism": { ...base, captcha: true, portal: "tramitesmre.cancilleria.gov.co", portalUrl: "https://tramitesmre.cancilleria.gov.co/tramites/enlinea/solicitarVisa.xhtml", account: "unknown",
    source: "https://cancilleria.gov.co/node/18628" },
  // "Create an account then fill the visa application form ... Pay ... Download your e-visa PDF" (the Ministry of
  // Interior's own portal)
  "visa-ss-evisa": { ...base, ...played, portal: "evisa.gov.ss", alsoOn: ["www.evisa.gov.ss"], portalUrl: "https://evisa.gov.ss/", account: "individual",
    source: "https://evisa.gov.ss/" },
  // the Immigration Division's site links its eVisa login on immigration.sig.gov.sb
  "visa-sb-visitor": { ...base, portal: "immigration.sig.gov.sb", portalUrl: "https://immigration.sig.gov.sb/evisa/account/login", account: "individual",
    source: "https://immigration.gov.sb/visiting/" },
  // "Formulaire en ligne ... Paiement des frais ... Certificat" (the Commissariat's own visa page)
  "visa-bi-entry-visa": { ...base, portal: "migration.gov.bi", alsoOn: ["www.migration.gov.bi"], portalUrl: "https://migration.gov.bi/Apply/step1/2", account: "unknown",
    source: "https://migration.gov.bi/Services" },
  // the government's services portal (ttconnect.gov.tt) links "T&T eVisa Application" on the Ministry's own site
  // the ministry's old address now redirects to homelandsecurity.gov.tt (read 2026-12-04, scripts/visa-live.mjs)
  "visa-tt-evisa": { ...base, portal: "homelandsecurity.gov.tt", alsoOn: ["www.homelandsecurity.gov.tt", "nationalsecurity.gov.tt", "www.nationalsecurity.gov.tt"], portalUrl: "https://homelandsecurity.gov.tt/divisions/immigrationdivision/evisa-online/", account: "unknown",
    source: "https://ttconnect.gov.tt/visa-student-permit" },
  // the Immigration Department's own visa page links "Electronic Visa Process" to evisa.immigration.gov.ag
  // read in a browser 2026-12-04: this government address forwards to abevisa.com, a host no government page names.
  // The worker opens only the government's host, so until a page names abevisa.com the applicant submits it there.
  "visa-ag-evisa": { ...base, portal: "evisa.immigration.gov.ag", portalUrl: "https://evisa.immigration.gov.ag/agEvisa-app/", account: "unknown",
    source: "https://immigration.gov.ag/visa-services/" },
  // the Ministry of Home Affairs' own eVisa portal
  // a CAPTCHA showed in its sign-in markup on one read of three (2026-12-04): treated as there, so a person passes it
  "visa-sz-evisa": { ...base, captcha: true, portal: "evisa.gov.sz", alsoOn: ["www.evisa.gov.sz"], portalUrl: "https://evisa.gov.sz/", account: "individual",
    source: "https://evisa.gov.sz/" },
  // the Liberia Immigration Service's own portal: account, form, card payment (USD 102.5), then a QR approval
  "visa-lr-voa": { ...base, ...played, portal: "visaonarrival.lis.gov.lr", portalUrl: "https://visaonarrival.lis.gov.lr/", account: "individual",
    source: "https://visaonarrival.lis.gov.lr/" },
  // Benin's e-Visa, run and hosted by its Ministry of the Interior (legal notice); no account: email and passport, then 3-D Secure card or mobile money
  // reCAPTCHA v3 on its apply and status buttons (data-callback onSubmitCaptcha, read 2026-12-04): a person passes it
  "visa-bj-evisa": { ...base, ...played, captcha: true, portal: "evisa.bj", portalUrl: "https://evisa.bj/", noLogin: true,
    source: "https://evisa.bj/legal-notice" },
  // Guyana's Immigration Support Services (Ministry of Home Affairs): account, then the form with scanned documents
  "visa-gy-visitor-visa": { ...base, portal: "eservices.iss.gov.gy", portalUrl: "https://eservices.iss.gov.gy/", account: "individual",
    source: "https://eservices.iss.gov.gy/visitor-visa" },
  // Chad's e-Visa, run and hosted by its foreign ministry's immigration directorate (legal notice); the only way to a visa since May 2026
  "visa-td-evisa": { ...base, ...played, portal: "www.evisa.td", portalUrl: "https://www.evisa.td/", account: "individual",
    source: "https://www.evisa.td/legal-notice" },
  // Moldova's foreign ministry e-Visa: no account (an application is resumed by file number and email), a CAPTCHA on its forms
  "visa-md-evisa": { ...base, captcha: true, portal: "www.evisa.gov.md", portalUrl: "https://www.evisa.gov.md/", noLogin: true,
    source: "https://www.evisa.gov.md/" },
  // Burkina Faso's visa site, © Ministry of Security / National Police; the application itself is a script-built app
  "visa-bf-short-stay": { ...base, portal: "applicant.visaburkina.bf", portalUrl: "https://applicant.visaburkina.bf/", account: "individual",
    source: "https://www.visaburkina.bf/contacts/" },
};
