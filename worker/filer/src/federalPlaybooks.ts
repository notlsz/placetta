// Playbooks for federal agencies whose published guides walk every screen. FDA's food facility registration is first
// (2026-12-29): the filing Placetta sells, with a renewal window that closes on December 31 of every even year.
//
// The FDA account belongs to the facility's owner, operator or agent in charge, so it runs like a visa portal
// (Playbook.applicant): they sign in themselves in the live view, and the inspection statement (Section 11) and the
// certification with the submitter's name (Section 12) are theirs to tick and type (`declares`). Odelia fills Sections 1 to 10
// from the approved values, the review page is compared with them, and she presses Submit after that. The PIN FDA shows
// with the registration number is never asked for, typed or put in a log.
//
// Written from FDA's own guides, read 2026-12-29 and quoted below, never walked on the live site past its login (that needs
// a real facility's account), so it isn't verified: the first filing is watched by the team and its steps recorded.
// test/mocks/www.access.fda.gov.html is a copy of the pages the guide documents.
import type { Playbook } from "./playbooks.ts";

const GUIDE = "https://www.fda.gov/media/166887/download";
const RENEW = "https://www.fda.gov/food/online-registration-food-facilities/food-facility-registration-user-guide-biennial-registration-renewal";
const NEXT = "button:Next";
const ONLY = "Only what was approved; a line nobody approved is asked, never guessed.";

export const FEDERAL_PLAYBOOKS: Playbook[] = [
  {
    host: "www.access.fda.gov",
    name: "FDA Industry Systems, Food Facility Registration Module (Form FDA 3537)",
    guides: [GUIDE, RENEW, "https://www.fda.gov/food/online-registration-food-facilities/fda-industry-systems-user-guide-create-new-account"],
    read: "2026-12-29", verified: null, applicant: true,
    declares: ["Inspection Statement", "Certification Statement"],
    final: [{ page: "Registration Review", button: "Submit" }],
    pay: [],
    receipt: ["Registration Successful"],
    confirm: "Registration Number:?\\s*(\\d{8,14})",
    forms: {
      "fda-ffr": {
        start: "https://www.access.fda.gov/",
        guides: [GUIDE, RENEW],
        steps: [
          { page: "FDA Industry Systems", do: "sign_in", note: "The owner's own FDA account: they sign in themselves. With no account yet, \"Create New Account\" is theirs too: its last step has them confirm \"I understand\" the federal false-statements law." },
          { page: "Account Management Home Page", do: "open", selector: "link:Food Facility Registration Module", note: "Open the Food Facility Registration Module. A device establishment, prior notice or low-acid canned food module is another filing." },
          { page: "Food Facility Registration Module", do: "open", selector: "link:Register a Food Facility", note: "A first registration: \"Register a Food Facility\". A renewal: \"Biennial Registration Renewal\", then the approved registration number's link; there \"Only sections with an \"Edit\" button can be updated\", Section 10 is visited, and the review page is next." },
          { page: "Broker Identification", do: "choose", selector: NEXT, note: "Asked on a first registration only: whether the facility makes, processes, packs or holds food; whether they are a broker, distributor, importer or filer; whether they take physical possession of the goods. Answer from the approved activity, or ask." },
          { page: "Type of Registration", do: "choose", selector: NEXT, note: "Section 1. Domestic Registration or Foreign Registration as approved; the two Yes or No questions (a missed renewal deadline, a new owner) as approved." },
          { page: "Facility Name / Address Information", do: "fill", selector: NEXT, note: `Section 2. Facility Name / Address Information, both e-mail boxes alike, and the UFI (FDA accepts the DUNS number). Never "UFI Temporarily Unavailable" unless approved. ${ONLY}` },
          { page: "Preferred Mailing Address Information", do: "fill", selector: NEXT, note: "Section 3. leave it empty when nothing different was approved." },
          { page: "Parent Company Name/Address Information", do: "fill", selector: NEXT, note: "Section 4. \"None of the Above\" with no parent company approved." },
          { page: "Facility Emergency Contact Information", do: "fill", selector: NEXT, note: "Section 5. the approved contact. A foreign facility may use its U.S. agent." },
          { page: "Trade Names", do: "fill", selector: NEXT, note: "Section 6. each approved alternate trade name, or none." },
          { page: "United States Agent", do: "fill", selector: NEXT, note: "Section 7. a foreign facility only. The agent confirms by e-mail before FDA issues the number." },
          { page: "Seasonal Facility Dates of Operation", do: "fill", selector: NEXT, note: "Section 8. only for an approved seasonal facility." },
          { page: "General Product Categories", do: "choose", selector: NEXT, note: "Section 9. human food, animal food or both as approved, then in 9a (or 9b) every approved category and, beside each, the activity approved for it." },
          { page: "Owner, Operator, or Agent in Charge Information", do: "fill", selector: NEXT, note: "Section 10. the approved person or company, or \"same as\" the section the approved values match." },
          { page: "Inspection Statement", do: "agree", selector: NEXT, note: "Section 11. the check box that FDA may inspect the facility is the owner's to tick." },
          { page: "Certification Statement", do: "agree", selector: NEXT, note: "Section 12. the check box, the \"Name of the Submitter\" and \"A. Owner, Operator or Agent in Charge\" or \"B. Individual Authorized to Submit the Registration\" are the person's." },
          { page: "Registration Review", do: "review", selector: "button:Submit", note: "The worker compares every section with the approved values first; \"Edit\" goes back to one section. Then Submit." },
          { page: "Registration Successful", do: "receipt", note: "Note the Registration Number and the Registration Expiration Date. The PIN beside them is the owner's: never repeat it." },
        ],
      },
    },
    probes: [{ url: RENEW, expect: ["Biennial Registration Renewal", "Section 10"], seen: "2026-12-29" }],
  },
];
