// Playbooks for the online visa portals (src/forms/visaPortals.ts, supabase/functions/file/dest/visas.ts), written like
// the US ones from each portal's own published steps, read 2026-12-04 and cited below. Placetta hasn't walked these
// portals past their start pages (that needs an applicant's real details), so none is verified: the worker refuses an
// unverified playbook unless FILER_ALLOW_UNVERIFIED=1, the first filing on each is watched by the team, and its real
// steps are recorded as a skill. test/mocks/<host>.html is a copy of the pages each guide documents.
//
// What stays the applicant's on every one, whatever the model does (guards.ts): the passport number (Placetta never
// types one: the page is handed back), every declaration or terms box (never ticked by the model), any CAPTCHA (a
// person passes it, captcha.ts), the confirmation link sent to the applicant's own email, and the fee.
import type { Playbook } from "./playbooks.ts";

const READ = "2026-12-04";
const FILL = "Fill each line from the approved values; the passport number is the applicant's: hand the page back for it.";
const DECLARE = "The declaration that the details are true is the applicant's: never ticked by the model, the page is handed back.";

export const VISA_PLAYBOOKS: Playbook[] = [
  {
    host: "visaonarrival.lis.gov.lr",
    name: "Liberia Visa on Arrival portal (Liberia Immigration Service)",
    guides: ["https://visaonarrival.lis.gov.lr/"],
    read: READ, verified: null, applicant: true,
    // the guide doesn't name the sending button: any forward button on the review page sends it
    final: [{ page: "Review your application" }],
    pay: ["Payment"],
    receipt: ["Application submitted"],
    forms: {
      "visa-lr-voa": {
        start: "https://visaonarrival.lis.gov.lr/",
        steps: [
          { page: "Sign in", do: "sign_in", note: "\"STEP 1 Create an account\": name, surname and email, confirmed by email; then sign in with the saved login." },
          { page: "Visa on Arrival application", do: "fill", note: `"STEP 3 Complete your application": "Fill out the required details in the Visa on Arrival application form." ${FILL}` },
          { page: "Documents", do: "upload", note: "\"STEP 2 Prepare your documents\": the passport scan and photo (and a flight ticket, optional), each up to 2 MB." },
          { page: "Review your application", do: "review", note: `The worker compares the page with the approved values first. ${DECLARE}` },
          { page: "Payment", do: "pay", note: "\"STEP 4 Pay the Visa on Arrival fee\": USD 102.5, non-refundable. The person pays." },
          { page: "Application submitted", do: "receipt", note: "The approval comes by email as a PDF with a QR code, valid for entry within three months." },
        ],
      },
    },
    probes: [{ url: "https://visaonarrival.lis.gov.lr/", expect: ["STEP 1 Create an account", "STEP 3 Complete your application", "STEP 4 Pay the Visa on Arrival fee"], seen: READ }],
  },
  {
    host: "evisa.bj",
    name: "Benin e-Visa (Ministry of the Interior)",
    guides: ["https://evisa.bj/comment-ca-marche"],
    read: READ, verified: null, applicant: true,
    // "vous pourrez passer au paiement en cliquant sur le bouton « CONFIRMER ET PAYER »"
    final: [{ page: "Récapitulatif", button: "Confirmer et payer" }],
    pay: ["Paiement"],
    receipt: ["Demande enregistrée"],
    forms: {
      "visa-bj-evisa": {
        start: "https://evisa.bj/",
        steps: [
          { page: "Demander un e-Visa", do: "fill", selector: "button:Envoyer", note: "\"Étape 1: Faites votre demande\": the email (twice), the passport number and its expiry date, then ENVOYER. The passport number is the applicant's: hand the page back. A reCAPTCHA runs on this button: a person passes it." },
          { page: "Poursuivre ma demande", do: "open", selector: "link:Poursuivre ma demande", note: "The link \"POURSUIVRE MA DEMANDE\" arrives in the applicant's email: they open it, or forward it to the filing inbox if they agreed to." },
          { page: "Données personnelles", do: "fill", selector: "button:Suivant", note: `The form is four parts: personal, e-Visa, travel, passport ("SUIVANT" to the next). ${FILL}` },
          { page: "Données du e-Visa", do: "choose", selector: "button:Suivant", note: "The e-Visa type and length (30 days single, 30 days multiple, 90 days multiple), as approved." },
          { page: "Données du voyage", do: "fill", selector: "button:Suivant", note: FILL },
          { page: "Données du passeport", do: "fill", selector: "button:Suivant", note: FILL },
          { page: "Récapitulatif", do: "review", selector: "button:Confirmer et payer", note: `"Veuillez-vous assurer que vous avez entré les bonnes informations avant paiement." The worker compares the page first. ${DECLARE}` },
          { page: "Paiement", do: "pay", note: "3-D Secure card or mobile money on the payment platform: the person pays (EUR 50 for 30 days single entry)." },
          { page: "Demande enregistrée", do: "receipt", note: "\"vous recevrez un mail vous précisant le numéro de votre demande\": keep the number." },
        ],
      },
    },
    probes: [{ url: "https://evisa.bj/comment-ca-marche", expect: ["Étape 1: Faites votre demande", "POURSUIVRE MA DEMANDE", "CONFIRMER ET PAYER"], seen: READ }],
  },
  {
    host: "evisa.gov.mz",
    name: "Mozambique eVisa and eTA (National Immigration Service)",
    guides: ["https://evisa.gov.mz/"],
    read: READ, verified: null, applicant: true,
    final: [{ page: "Review" }],
    pay: ["Pay the Fee"],
    receipt: ["Application received"],
    forms: {
      "visa-mz-evisa": {
        start: "https://evisa.gov.mz/",
        steps: [
          { page: "Apply Online", do: "fill", note: `"Fill out the application on our platform. Provide your details and upload necessary documents. If you have dual nationality, use the passport you will travel with." ${FILL}` },
          { page: "Documents", do: "upload", note: "The passport page and photo." },
          { page: "Review", do: "review", note: `The worker compares the page first. ${DECLARE}` },
          { page: "Pay the Fee", do: "pay", note: "\"Securely pay the fees.\" The person pays." },
          { page: "Application received", do: "receipt", note: "\"Check your email for the preliminary eVisa/ eTA. If approved, download the PDF, print it\"." },
        ],
      },
    },
    probes: [{ url: "https://evisa.gov.mz/", expect: ["Apply Online", "Pay the Fee", "Download & Print"], seen: READ }],
  },
  {
    host: "www.evisa.gov.mw",
    name: "Malawi e-Visa portal",
    guides: ["https://www.evisa.gov.mw/"],
    read: READ, verified: null, applicant: true,
    final: [{ page: "Review" }],
    pay: ["Payment"],
    receipt: ["Application submitted"],
    forms: {
      "visa-mw-evisa": {
        start: "https://www.evisa.gov.mw/",
        steps: [
          { page: "Login", do: "sign_in", note: "\"If you are a new User, then create an account on the Official Malawi e-Visa Portal. You need to login to the e-Visa Portal to complete the online e-Visa application form.\"" },
          { page: "Apply for e-Visa", do: "fill", note: `"the travelers information as per the data page of your passport, travel details, photograph, and other related documents". ${FILL}` },
          { page: "Documents", do: "upload", note: "The photograph and the documents the visa type asks for." },
          { page: "Review", do: "review", note: `The worker compares the page first. ${DECLARE}` },
          { page: "Payment", do: "pay", note: "\"Proceed with payment\": the visa fee and the convenience fee by card. The person pays." },
          { page: "Application submitted", do: "receipt", note: "Wait for processing, then download the visa." },
        ],
      },
    },
    probes: [{ url: "https://www.evisa.gov.mw/", expect: ["Apply for e-Visa", "Proceed with payment"], seen: READ }],
  },
  {
    host: "evisa.gov.ss",
    name: "South Sudan e-Visa (Ministry of Interior)",
    guides: ["https://evisa.gov.ss/"],
    read: READ, verified: null, applicant: true,
    final: [{ page: "Review" }],
    pay: ["Pay Online"],
    receipt: ["Application submitted"],
    forms: {
      "visa-ss-evisa": {
        start: "https://evisa.gov.ss/",
        steps: [
          { page: "Sign in", do: "sign_in", note: "\"Create an account then fill the visa application form.\" Sign in with the saved login." },
          { page: "Visa application", do: "fill", note: FILL },
          { page: "Review", do: "review", note: `The worker compares the page first. ${DECLARE}` },
          { page: "Pay Online", do: "pay", note: "\"Pay for your visa application fees using a credit/debit card.\" The person pays." },
          { page: "Application submitted", do: "receipt", note: "\"Download your e-visa\" once approved." },
        ],
      },
    },
    probes: [{ url: "https://evisa.gov.ss/", expect: ["Create an account then fill the visa application form", "Pay Online", "Get your visa"], seen: READ }],
  },
  {
    host: "www.evisa.td",
    name: "Chad e-Visa (Directorate of Immigration)",
    guides: ["https://www.evisa.td/"],
    read: READ, verified: null, applicant: true,
    final: [{ page: "Récapitulatif" }],
    pay: ["Paiement"],
    receipt: ["Suivi de la demande"],
    forms: {
      "visa-td-evisa": {
        start: "https://www.evisa.td/",
        steps: [
          { page: "Initier la demande", do: "fill", note: "\"Etape 1 Initier la demande\": the email and the passport number. The passport number is the applicant's: hand the page back." },
          { page: "Remplir le formulaire", do: "fill", note: `"Etape 2 Remplir le formulaire". ${FILL}` },
          { page: "Récapitulatif", do: "review", note: `The worker compares the page first. ${DECLARE}` },
          { page: "Paiement", do: "pay", note: "\"Etape 3 Procéder au paiement\": not refundable. The person pays." },
          { page: "Suivi de la demande", do: "receipt", note: "\"Etape 4 Faire le suivi de votre demande\": keep the application number." },
        ],
      },
    },
    probes: [{ url: "https://www.evisa.td/", expect: ["Initier la demande", "Remplir le formulaire", "Procéder au paiement"], seen: READ }],
  },
];
