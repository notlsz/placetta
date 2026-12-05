// Playbooks for the state formation portals (supabase/functions/file/dest/formation.ts), written like the US ones from
// each Secretary of State's own published step-by-step guide, read 2026-12-04 and quoted below. None has been walked on
// the live site (that needs a real customer's filing), so none is verified: the worker refuses an unverified playbook
// unless FILER_ALLOW_UNVERIFIED=1, the first filing on each is watched by the team, and its real steps are recorded as a
// skill. test/mocks/<host>.html is a copy of the pages each guide documents.
//
// A formation portal whose state publishes no step-by-step guide (Wyoming's instructions page lists what to have ready,
// not the screens) stays in TEACH_FIRST (test/playbooks.test.ts) until a supervised run records its steps.
import type { Playbook } from "./playbooks.ts";

const READ = "2026-12-04";
const MO = "https://www.sos.mo.gov/CMSImages/Business/BRSGuides/";
const MO_SIGN_IN = "\"In the lower left corner, the user will enter your login information. If you do not have an account, you will need to create one before moving forward.\" The account is the customer's (How to Create an Account: the confirmation link goes to their email).";
const MO_CART = "\"Once all required information is entered and the user chooses to add the filing to the shopping cart, there will be an option to “Payment”, \"Order Copies/Certificates\" or to “Add Another Filing”.\" Payment, then \"Credit Card or Electronic Check\": the person pays.";
const MO_RECEIPT = "\"Once completed, the user will be taken to the order summary where they can print/view the receipt.\" Save the receipt.";

export const FORMATION_PLAYBOOKS: Playbook[] = [
  {
    host: "bsd.sos.mo.gov",
    name: "Missouri Secretary of State Business Services online filing",
    guides: [`${MO}RegisteringaLLC.pdf`, `${MO}RegisteringaForProfit.pdf`, `${MO}CreatingAccount.pdf`],
    read: READ, verified: null,
    // "When finishing the process, you will choose to “Shopping Cart”": adding it to the cart is the send; the payment
    // page follows it
    final: [{ page: "Review", button: "Shopping Cart" }],
    pay: ["Shopping Cart", "Payment"],
    receipt: ["Order Summary"],
    forms: {
      "mo-llc-form": {
        start: "https://bsd.sos.mo.gov/",
        guides: [`${MO}RegisteringaLLC.pdf`],
        steps: [
          { page: "Log In", do: "sign_in", note: MO_SIGN_IN },
          { page: "Dashboard", do: "open", selector: "link:Create LLC", note: "\"On the top left of the screen are the LLC filings options ... Select to \"Create LLC\".\"" },
          { page: "Create LLC", do: "choose", selector: "button:Begin", note: "\"Confirm the correct type is shown in the drop down menu ... \"Limited Liability Company\". Then select domestic or foreign and \"Begin\"\": Domestic." },
          { page: "Duration and Management", do: "fill", note: "\"You must indicate how long the LLC will operate until it dissolves, is the LLC managed by members or managers and specify the purpose for which the LLC is organized.\" A series LLC only if the approved values say so (\"check the box “Series LLC”\", with the LLC 1A documents)." },
          { page: "Registered Agent", do: "fill", note: "\"Specify a registered agent\": the agent the approved values name, or ask the person." },
          { page: "Organizers", do: "fill", note: "\"LLCs may have a maximum of five organizers listed for online filing\"; six or more go on paper, so ask the person. Add each from the approved values, then \"save organizer\"." },
          { page: "Principal Office", do: "fill", note: "\"Complete the principal office address of the LLC. A PO Box may only be used in conjunction with a physical street address.\"" },
          { page: "Review", do: "review", selector: "button:Shopping Cart", note: "\"Review the filing and select the box to acknowledge that the information provided above is true and correct\"; \"Add a signor ... by checking the agreement box below the signor information\": only the approved signer, or ask the person. The worker compares the page with the approved values first." },
          { page: "Shopping Cart", do: "pay", note: MO_CART },
          { page: "Order Summary", do: "receipt", note: MO_RECEIPT },
        ],
      },
      "mo-corp-form": {
        start: "https://bsd.sos.mo.gov/",
        guides: [`${MO}RegisteringaForProfit.pdf`],
        steps: [
          { page: "Log In", do: "sign_in", note: MO_SIGN_IN },
          { page: "Dashboard", do: "open", selector: "link:Create a Business Entity", note: "\"On the top left of the screen is the \"Other Business Entities\" options ... Select to \"Create a Business Entity\".\"" },
          { page: "Create a Business Entity", do: "choose", selector: "button:Begin", note: "\"Select the type of entity you wish to create from the drop down menu ... Select Domestic of Foreign and \"begin\".\": the approved corporation type, Domestic." },
          { page: "Registration", do: "fill", note: "\"You will move through each step entering the required information\": each step from the approved values only; anything they don't hold, ask the person." },
          { page: "Review", do: "review", selector: "button:Shopping Cart", note: "\"When finishing the process, you will choose “Shopping Cart”. If any required information is missing, you will receive an error.\" The signer and acknowledgement boxes as in the LLC guide: only the approved signer. The worker compares the page first." },
          { page: "Shopping Cart", do: "pay", note: MO_CART },
          { page: "Order Summary", do: "receipt", note: MO_RECEIPT },
        ],
      },
    },
    probes: [{ url: "https://www.sos.mo.gov/bsd/onlinereferenceguides", expect: ["Step-By-Step PDF Guides", "How to Register a Limited Liability Company", "How to Register a For-Profit Corporation"], seen: READ }],
  },
];
