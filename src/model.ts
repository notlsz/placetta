import type { Budget, Purchase, SpendPolicy } from "./spend.ts";
import type { Filed, Job, Routine } from "./jobs";
import type { Controls, HeldCall } from "./autonomy";
import type { UndoPoint } from "./rewind";
import type { RunLog } from "./replay";
import type { Step } from "./core";
import type { OrbState } from "thinking-orbs";
import { ago, inDays } from "./time";

/* The workspace the agent keeps for one business: every application with its checklist, filled form,
   fees and source; the documents behind them; deadlines; the approval queue; an audit trail of every
   action; and the facts the agent has committed to memory. Everything here is sample data. */

import { B, same, type Bi } from "./bi";
export { B, same, type Bi };

import type { AgencyNotice } from "./value";
import type { Entity } from "./entity";
export type Level = "federal" | "state" | "county" | "city";
/** approved: issued. review: filed, the agency is reviewing. ready: complete, waiting for your approval.
 *  filing: approved by you, with Placetta's filing team. needs: needs a document or answer from you. draft: Placetta is preparing it. waiting: blocked by another application. todo: not started. */
export type Status = "approved" | "review" | "filing" | "ready" | "needs" | "draft" | "waiting" | "todo";
export type Actor = "agent" | "you" | "agency" | "team";

export type Field = { id: string; label: Bi; value: string; from?: Bi; quote?: string;   // quote: the document's own words the value came from
  /** Odelia's best estimate for a line nobody gave her (square footage, hours, customers a day): the card goes up with
   *  it marked, and it can't be approved until the person confirms or changes it (Harvey's and Legora's drafts) */
  confirm?: boolean };
export type Fee = { label: Bi; amount: number; tbd?: boolean; expedite?: boolean };   // tbd: the agency sets it (by size, risk or sales); amount is 0 or a floor. expedite: the agency's own fee for the expedite the owner chose (src/expedite.ts), passed through at cost
/** ISO currency of an application's fees; USD when absent. */
export type Currency = string;
export type CheckItem = {
  id: string;
  label: Bi;
  state: "done" | "missing" | "auto";   // auto: Placetta prepares it
  doc?: string;                          // document id once it's in
  note?: Bi;
  extracted?: [Bi, string, string?][];   // what the agent read out of the upload, with the words it read it from
  dep?: string;                          // comes from another application, not an upload
  /** One employee's own credential (a food handler card): the day they were hired (YYYY-MM-DD) and the library row
   *  whose proved sentence sets how many days they have (src/staffClock.ts). */
  hired?: string;
  clock?: string;
  /** How Odelia reaches that employee when no saved contact is them: the email their point of sale keeps (src/staffRoster.ts). */
  reach?: { email: string; from: string };
};

export type Application = {
  id: string;
  name: Bi;
  agency: Bi;
  level: Level;
  status: Status;
  next?: Bi;
  critical?: boolean;        // on the chain that sets the opening date
  fees: Fee[];
  currency?: Currency;
  feeNote?: Bi;
  est: Bi;                   // how long the agency usually takes
  // quote: the sentence on that page that states the requirement (under 25 words, in English as the agency wrote it),
  // checked: the day it was read (YYYY-MM-DD)
  // quoteEn: the quote in English, when the agency wrote it in another language (the quote stays as written)
  source: { label: string; url: string; quote?: string; checked?: string; quoteEn?: string };
  specialist?: Bi;           // only a local notary, lawyer or gestor may file it: Placetta prepares it and hands it over
  form?: Bi;                 // the form Placetta fills
  pdf?: string;              // the agency's own PDF of it, for a license from outside the forms library (src/licenses/pages.ts)
  fields: Field[];
  checklist: CheckItem[];
  receipt?: string;          // document id
  renews?: Bi;
  official?: string;         // the official form in the library (src/forms/registry.ts) this application is
  plain?: Bi;                // what this is, in one line a person would say (from the registry's plain field)
  when?: Bi;                 // in an importer's plan, the milestone it must be done by: the first shipment, the first sale, or this store's opening
  // not a filing Placetta makes for the business: a certificate staff earn themselves (a food handler card, the food
  // safety manager's exam) or insurance bought from an insurer (workers' compensation). Kept in the plan as the owner's
  // step, never put up for filing approval, never billed as a license (src/forms/registry.ts selfStep)
  yours?: "certificate" | "insurance";
  preview?: boolean;         // listed from Placetta's registry at sign-up (src/plan/preview.ts), before Odelia verified it with the agency
  // Odelia doesn't claim this step: no current quote from an official page says it's required here (none on record, the
  // last re-read is too old, the page no longer says it, or two sources disagree), so the row names who to ask instead
  abstain?: boolean;
  /** What the row says comes from the country's own government pages (src/world/facts.ts), not from a form Placetta
   *  holds: `plain` is their sentences in our words, `source` the page opened at the first of them. */
  told?: true;
  // what an official page says differs for this kind of business here (a milk tea shop, a coffee shop, a bakery), each
  // with the page's own words and the day they were last seen there (src/forms/kinds.ts)
  notes?: { id: string; title: Bi; text: Bi; source: { label: string; url: string; quote: string; checked: string } }[];
  versions?: FormVersion[];  // the agency's own form, filled, each time its answers changed (src/forms/versions.ts); newest last
  filed?: Filed;             // its latest filing as the filings table has it (src/finish.ts stampFilings): the proof a job waits on
  expedite?: string;         // the agency's expedite option the owner chose (src/forms/expedite.ts expediteOptions id); absent: standard
  renewalOf?: string;        // the application this one renews (src/start.ts startRenewals): last time's answers carried over
  // a copied store's place of assembly permit that is in its plan only because the original's words said this many
  // seats ("120-seat restaurant"), before the location's own count was given (src/plan/seatsStep.ts wordsUndone)
  seatsWords?: number;
};

/** A line that changed between two filled copies of a form. */
export type LineChange = { id: string; label: Bi; was: string; now: string };
/** What reading a filled copy back found wrong on one line (src/forms/readback.ts), in words for the person. */
export type ReadProblem = { id: string; label: Bi; kind: "missing" | "wrong" | "overflow" | "characters" | "secret"; note: Bi };
/** One filled copy of the agency's own form: version n, the answers it was filled from (by line id; never an SSN or
 *  ITIN, which are written by hand), the lines that changed since the version before, what reading it back found,
 *  and where it's kept (a Documents entry, and its storage path in an account). */
export type FormVersion = {
  n: number;
  at: string;
  hash: string;                        // of the answers: tells whether the application changed since
  answers: Record<string, string>;
  changed: LineChange[];
  read: { ok: boolean; checked: number; problems: ReadProblem[] };
  doc?: string;
  path?: string;
  size?: number;
  why?: Bi;                            // what changed it: Odelia, your edit, your signup, a document, a business fact
};

export type DocKind = "pdf" | "xlsx" | "jpg" | "docx" | "csv" | "ics" | "zip";
export type Doc = { id: string; name: string; kind: DocKind; size: number; by: Actor; at: string; app?: string; tag: Bi; path?: string;   // path: stored file in the account
  store?: string };   // store: the store it is for, by the premises address printed on it (src/storeDocs.ts printedStore; docs/AUTONOMY.md item 130)

export type Deadline = { id: string; date: string; kind: "due" | "renewal" | "estimate" | "milestone"; title: Bi; agency?: Bi; app?: string; ask?: Bi; prompt?: Bi };
export type Nudge = { id: string; tone: "warn" | "info"; text: Bi; ask: Bi; prompt: Bi; sample?: boolean };

export type ApprovalKind = "file" | "send" | "upload" | "pay" | "change";
export type Approval = {
  id: string;
  kind: ApprovalKind;
  app?: string;
  title: Bi;
  agency?: Bi;
  does: Bi[];               // exactly what Placetta will do, in order
  data?: Field[];           // for messages; filings show the application's own fields
  files?: string[];         // send: the stored files that go with the message, by document id (src/sendFiles.ts)
  action: Bi;
  url?: string;             // pay: the agency's payment link
  fee?: number;             // pay: the amount the agency asks for
  filing?: string;          // pay: the filing it belongs to
  purchase?: string;        // pay: the purchase Odelia asked to make (Spending), approved here
  change?: Change;          // change: what the agent will change once you confirm
  at?: string;              // when it was put in front of you (how long it has waited)
  /* Owner controls (src/autonomy.ts, src/businessRules.ts) */
  auto?: { rule: string; label: Bi };      // send: goes out under an owner's Always allow rule (a message only; never a filing, payment or fee)
  second?: { by: string[]; rule: string }; // a business rule wants two different owners to approve it; by: who has
  /* Autopilot (src/autopilot.ts): a filing that passed every automated check, filed under the owner's standing
     authorization without a tap (filing: the filings row once it's in); or, for one that didn't, why it waits. */
  autopilot?: { grant: string; at: string; sign: "none" | "adopted" | "tap" | "wet" | "unknown"; filing?: string };
  autopilotWhy?: Bi[];
  /* A filing's card is for one set of answers (src/forms/versions.ts): the answers' hash and the filled form's version
     it was put up with. When the answers change after it's put up, it's taken back (withdrawn, kept in closed so the
     chat can say why) and a fresh card with the new version goes up; a card whose answers changed can't be filed. */
  hash?: string;
  version?: number;
  /** by "you": the owner set it aside (src/core.ts setAside), so there is no new version to point to */
  withdrawn?: { at: string; why: Bi; next?: string; by?: "you" };
  /** the rejection risk the owner saw when they approved it, and their "send it anyway" on a High (src/risk.ts) */
  risk?: import("./risk").RiskFlags;
};
/** A change to something that already exists, which the agent only makes after you confirm it. */
export type Change =
  | { op: "move_store"; store: string; name?: string; address?: string; city: string; state: string; /** a move outside the US: the country, and state is "" */ country?: { en: string; zh: string }; /** the new place's ZIP, kept on the address */ zip?: string; /** a move abroad: the whole address as the owner gave it, ending in the country's English name, so its postal code and province are kept (docs/AUTONOMY.md item 108) */ line?: string; /** asked for from outside the app: only an owner confirms it */ via?: string; planned_open?: string }
  | { op: "remove_store"; store: string }
  | { op: "remove_app"; app: string; reason?: string }
  | { op: "set_budgets"; budgets: Budget[] }
  /** A business fact (legal name, EIN, address, owners) asked for from outside the app: an owner confirms it in the app
   *  before it fills any form. was: the value it had when asked. via: the channel it came by (email, sms, voice, slack,
   *  lark). from: who sent it (their number or address). store: one store's phone or hours when there are several; that
   *  store changes and the business's own fact doesn't (src/storeContact.ts confirmFact). */
  | { op: "set_fact"; label: Bi; value: string; group: FactGroup; was?: string; via: string; from?: string; store?: string }
  /** A new name for the business (or a new goal) asked for from outside the app, confirmed the same way. */
  | { op: "rename_business"; name?: string; goal?: string; was: Bi; wasGoal?: Bi; via: string; from?: string }
  /** A connected app's tool that changes something (src/mcp.ts): it runs once, on Placetta's server, after an owner
   *  approves. call: the server's id for it; args: exactly what it runs with. */
  | { op: "mcp_call"; call: string; server: string; tool: string; title: string; args: Record<string, unknown> }
  /* Owner controls (src/autonomy.ts): changes held under Ask me first, run once an owner approves; a plan written under
     Plan first, which an owner approves before Odelia starts it. */
  | { op: "held"; calls: HeldCall[] }
  | { op: "plan"; job: string }
  /** Replicate a store (src/replicate.ts): open a new location like `source` in each place, on one approval. */
  | { op: "replicate"; source: string; targets: { place: string; address?: string; sqft?: string; opening?: string; seats?: string; phone?: string; hours?: string }[] }
  /** A store's status page (src/trust.ts), got ready by Odelia (share_status_link): the app makes the link when an owner
   *  approves, since only an owner shares (the database's own rule). show: what the page shows (src/trust.ts TrustShow). */
  | { op: "share_status"; store: string; label: string; days: number; show: { name: boolean; address: boolean; agency: boolean; expiry: boolean; verified: boolean; numbers: boolean; docs: boolean } }
  /** Every store's status shared with a brand's headquarters (Settings, Headquarters), got ready by Odelia. */
  | { op: "share_hq"; email: string; brand?: string }
  /** An ask to a connected business's Odelia (src/OdeliaNetwork.tsx), drafted by Odelia (ask_connected_odelia): it goes
   *  when someone here approves it, and only an owner there answers. link: the connection's id; to: their name. */
  | { op: "odelia_ask"; link: string; to: string; body: string };

/** Something that changed or is coming up, found by the daily monitor (or, in the sample, worked out from the deadlines). */
export type UpdateItem = { id: string; kind: "deadline" | "renewal" | "filing" | "payment" | "team" | "mail" | "purchase" | "mention"; title: Bi; body?: Bi; app?: string; at: string; read: boolean; prompt?: Bi;
  /** An email Odelia holds for its undo window (a Hands-off ask): its id, for Undo. */
  undo?: string;
  /** The monitor's own key for it (what it is about), so repeats fold (src/notice.ts). */
  key?: string;
  /** How many times the same words came, and when they first did. */
  times?: number; since?: string };

export type Audit = { id: string; at: string; actor: Actor; who?: Bi; action: Bi; object: Bi; detail?: Bi };
export type FactGroup = "business" | "location" | "operations" | "rules";
export type Fact = { id: string; group: FactGroup; label: Bi; value: Bi; source: Bi; locked?: boolean };
export type Task = { id: string; state: OrbState; label: Bi; detail?: Bi };
export type Connection = { id: string; name: Bi; level: Level | "vault"; state: "connected" | "missing"; detail: Bi };
export type Location = { id: string; name: Bi; county: Bi; state: "active" | "mapping" };

/* ----------------------------- stores (daily compliance) ----------------------------- */
// Vanta's shape for restaurants: every store inspection-ready every day, measured, with the three numbers that
// show the value: opened on time, stayed open, no fines.
export type LogKind = "temps" | "cleaning" | "pest";
export type DailyLog = { date: string; kind: LogKind; done: boolean; by?: string; reading?: string };
/** lang: the language this person reads, for the messages Odelia drafts to them (src/staff.ts). */
export type Cert = { id: string; person: string; kind: Bi; expires: string; lang?: "en" | "zh" | "es" };
export type MockCheck = { id: string; area: Bi; label: Bi; ok: boolean | null; doc?: string; note?: Bi; photo?: boolean };
/** An inspection being booked or tracked (src/inspections/booking.ts): how it is booked, the slots offered and the one
 *  approved, the booking application the portal worker files (for a portal), and the result. */
export type InspectionBooking = {
  id: string; store: string; inspection: string; where: string; name: Bi; agency: Bi; method: string;
  status: "proposed" | "awaiting_approval" | "with_team" | "requested" | "booked" | "passed" | "failed" | "reinspection" | "canceled";
  slots?: string[]; slot?: string; app?: string; permit?: string; confirmation?: string; deadline?: string; script?: string;
  /** The agency's inbox for a booking it takes by email: Odelia sends the request there as the business's agent
   *  (supabase/functions/_shared/carry.ts). */
  email?: string;
  /** The owner can't make the booked time: the times they'd take instead, sent to the agency by the morning's carry step. */
  reschedule?: { slots: string[]; why?: string; at: string };
  result?: { at: string; outcome: "passed" | "failed" | "reinspection"; corrections: string[]; next?: string };
  created: string; updated: string;
};
/** Someone official at the store: who, when, which papers they asked to see and how many photos were taken of what they left. */
export type Visit = { id: string; kind: import("./door/data").KindId; at: string; papers: import("./door/data").PaperId[]; photos: number };
export type StoreRule = "nyc_grades" | "nyc_fww";
export type Store = {
  id: string;
  name: Bi;
  address: string;
  /** The store's own phone and regular hours, as the business's apps keep them (src/connectorFacts.ts placeFills): what
   *  a form's phone and hours lines take for this store. */
  phone?: string;
  hours?: string;
  /** The app each came from (Square, Toast, Google Business Profile...), shown beside it on the store's page; none when
   *  the owner typed it there (src/storeContact.ts contactSet). */
  phoneFrom?: string;
  hoursFrom?: string;
  /** What a connected app says that differs from the phone or hours above (src/connectorFacts.ts placeFills, a "check"):
   *  shown under that line on the store's page with Use this and Keep, so the owner settles it in one tap there
   *  (src/storeContact.ts contactAnswer, docs/AUTONOMY.md item 79). Never put on the store's forms until they choose. */
  phoneApp?: { value: string; source: string };
  hoursApp?: { value: string; source: string };
  /** The street address a connected app writes differently for this same place, in the same town (a suite, a street's
   *  spelling, the city's name): shown under the address on the store's page with Use this and Keep (src/storeContact.ts
   *  addressAnswer, docs/AUTONOMY.md item 82). Use this never touches a filed or approved license: those are named as
   *  needing an amendment. */
  addressApp?: { value: string; source: string };
  /** A connected app marks this store's location closed (Square's INACTIVE, Shopify deactivated, Google's "permanently
   *  closed"), and the day it was read: shown on the store's page with Still open and Remove it, never acted on alone
   *  (src/placesClosed.ts, docs/AUTONOMY.md item 98). */
  closedApp?: { source: string; on: string };
  /** The app the store's address last came from, when the owner chose an app's (Use this). */
  addressFrom?: string;
  /** The app values the owner kept the record over ("phone:Square:7185550100"), so the same one isn't raised again. */
  contactKept?: string[];
  stage: "open" | "opening";
  /** The seats or people inside at once, for this store only (the owner's answer or its floor plan): what decides its
   *  place of assembly permit when the business has several stores (src/plan/seatsStep.ts). */
  seats?: number;
  /** A plan's count or size that differed from this store's and was put to the person ("seats:<doc>:<plan's>:<store's>"),
   *  so the same plan read again asks nothing while the store holds what it did (src/plan/seatsDoc.ts, item 122). */
  planAsked?: string[];
  /** The size of the space inside, in square feet, for this store only (the owner's answer, on its page or in the chat):
   *  what every open form's square footage line takes (src/plan/areaLines.ts). */
  sqft?: number;
  /** The app that lists live music for this store (Google Business Profile's "Live music", src/connectorFacts.ts
   *  placeFills): what puts the city's entertainment permit in its plan (src/plan/showsStep.ts). */
  liveMusic?: string;
  liquor?: boolean;              // holds (or is getting) a liquor license: what the Alcohol module counts (src/modules.ts)
  plannedOpen?: string;          // the date the brand planned to open
  openDay?: string;              // the day the owner picked to open on, once the permits are due in (src/road/days.ts): what the countdown counts to
  opened?: string;               // the date it opened
  projectedOpen?: string;        // for stores still opening: where the critical path lands now
  grade?: { letter: "A" | "B" | "C" | "P"; date: string };   // P: grade pending
  rules: StoreRule[];            // local regimes that apply (NYC letter grades, NYC Fair Workweek)
  logs: DailyLog[];              // the last two weeks of daily food-safety logs
  certs: Cert[];                 // staff certificates and their expiry
  schedule?: { postedThrough: string; changes: number; premiumOwed: number; source: Bi };
  mock?: { date: string; checks: MockCheck[] };
  value: { closures: number; fines: number; caught: number };   // fines paid; problems caught before an inspector did
  apps?: string[];               // applications that belong to this store
  /** permits on file for an open store; `official`, the library's form it was counted from, when Placetta wrote it
   *  (src/plan.ts permitsOnOpening), so an approval finds it by id (src/finish.ts carryPermitDates) */
  permits?: { name: Bi; expires: string; official?: string }[];
  ready?: Record<string, boolean>;               // the city's inspection checklists: "<inspection id>:<item id>" ticked when it's in place
  notices?: AgencyNotice[];                      // notices an agency sent this store, each with its document (src/value.ts)
  door?: import("./door/maker").Shop & { printed?: string };   // the sign by the register: who it calls, where each paper is, the day it was last printed (src/Door.tsx)
  visits?: Visit[];                              // who came and what they asked for, newest first, when the steps were run in the app
  /** Opened as a copy of another store (src/replicate.ts): the source, the company's applications it relies on by
   *  reference (never copies), and the square footage the owner gave. */
  replica?: { source: string; at: string; reused: string[]; sqft?: string };
};

/** A place or a movement in the business's supply chain, for the world map (src/WorldMap.tsx): who makes its goods, who
 *  buys them, and what is on the way. `place` and `to` are addresses as written; the map finds the point (src/geo/places.ts).
 *  A shipment's `progress` (0 to 1) is how far along its route the record says it is; with none, no ship is drawn. */
export type TradeItem = {
  id: string; kind: "supplier" | "customer" | "shipment";
  name: Bi; what?: Bi; place: string; to?: string; status?: Bi; eta?: string; ref?: string; progress?: number;
};

/** A location a connected app keeps that is no store in Placetta yet, as the app gives it (src/placesFound.ts). */
export type FoundPlace = { name: string; address: string; city: string; state?: string; country?: string; phone?: string; hours?: string; source: string };
export type Workspace = {
  trade?: TradeItem[];
  business: Bi;
  /** warnings the owner answered by approving the card they were on: a legal name or a fee kept (src/keptLines.ts) */
  kept?: string[];
  goal: Bi;
  locations: Location[];
  apps: Application[];
  docs: Doc[];
  deadlines: Deadline[];
  nudges: Nudge[];
  approvals: Approval[];
  closed: Approval[];       // answered approvals, so earlier messages can show them as done
  audit: Audit[];
  facts: Fact[];
  running: Task[];
  connections: Connection[];
  stores?: Store[];
  meta?: { mapped?: boolean; city?: string; region?: string; entity?: string; what?: string; /** location apps already read onto the stores once they connected (src/connectorFacts.ts placeFills) */ placesRead?: string[]; /** the day each location app was last read (gbp, square...), so it is read again a week on (src/placesOnConnect.ts placesDue) */ placesReadOn?: Record<string, string>; /** locations a connected app has that are no store yet, waiting on Stores (src/placesFound.ts) */ placesFound?: FoundPlace[]; /** the addresses the owner said aren't stores */ placesNot?: string[] };   // account workspaces only
  memories?: Record<string, MemoryBook>;   // each person's memory, by user id
  chats?: Record<string, ChatLine[]>;      // each person's past chats with the agent, by user id, for "search past chats"
  skills?: Skill[];                        // how Placetta gets things done here: learned as it works, or written by you
  shareLearning?: boolean;                 // add what this business's jobs teach to the network, anonymized (on unless turned off)
  improveOdelia?: boolean;                 // let Placetta use this workspace's conversations with Odelia to improve her (off unless turned on)
  run?: import("./run/own").Setup;         // the look of their stores and what they make ahead, for Run (src/run)
  skillsAuto?: boolean;                    // let Placetta create skills as it works (on unless turned off)
  spend?: { policy: SpendPolicy; purchases: Purchase[] };   // what Odelia may buy (outside an account; an account keeps it on the server)
  jobs?: Job[];                            // Odelia's jobs, each with the plan she keeps current (Work)
  routines?: Routine[];                    // jobs she repeats on a schedule
  feedback?: import("./feedback").Feedback[];   // what the people here told Odelia to improve, each checked and keyed (src/feedback.ts)
  runLog?: RunLog[];                       // the moments of runs that happened in the browser, for each job's replay (src/replay.ts)
  firstPlan?: FirstPlan;                   // the instant plan written at sign-up from the registry, before any model call
  entities?: Entity[];                     // the legal entities and the states each is registered in (src/entity.ts)
  /** Requests Odelia answered in this browser (the sample, or without the server's runs), timed as they happened: when
   *  asked, when her first words showed, when the answer was done. An account's server runs are timed in agent_runs. */
  runs?: { id: string; prompt: string; created_at: string; first_text_at?: string | null; done_at?: string | null; status?: string }[];
  /* Owner controls: how much Odelia does on her own, Always allow and Never rules, house rules and business rules
     (src/autonomy.ts; only an owner changes them, the database holds that line), and Undo for her last runs (src/rewind.ts). */
  controls?: Controls;
  undo?: UndoPoint[];
  /** Agent memory outside an account (the sample): its observations, briefs and settings (src/odeliaMemory/). An account
   *  keeps it in its own tables with row-level security (migration 20261022211905_agent_memory), never here. */
  agentMemory?: import("./odeliaMemory/types").AgentMemory;
  /** Inspections booked or being booked, and their results (src/inspections/booking.ts). */
  bookings?: InspectionBooking[];
  /** The sign by the register of a business with one place and no store of its own here yet (src/Door.tsx). */
  door?: Store["door"];
  visits?: Visit[];
  /** Denials being appealed, each from its guided questions to its outcome (src/appeals/flow.ts). */
  appeals?: import("./appeals/flow").AppealCase[];
  /** Licenses the owner said don't apply (an application removed with their confirmation, or "we don't serve
   *  alcohol"): never suggested again unless they change their mind (find_official_forms marks them, prepare_application
   *  refuses them). */
  declined?: { official?: string; name: Bi; store?: string; reason?: string; at: string }[];
  /** Plan review comments an agency sent back, each round to its resubmittal (src/corrections.ts). */
  corrections?: import("./corrections").CorrectionRound[];
  /** Customers Odelia found for the business, each with the page it came from, and what it turned into: contacted,
   *  replied, won and for how much (src/leadgen/leads.ts). Businesses and professionals only, never a private person. */
  leads?: import("./leadgen/leads").Lead[];
};
/** The plan a new workspace starts with: what and where the person typed, when, and how many permits the registry listed.
 *  filled: the form lines filled from the signup answers (src/plan/prefill.ts); win: the application put up for approval
 *  at sign-up, if one was; ms: from the signup press to the plan on Home, recorded once by Home. */
export type FirstPlan = { at: string; what: string; where: string; whereZh?: string; /** when only the ZIP says whose steps apply (src/plan/town.ts) */ zip?: string; /** the city the first line named, when the address was in another town and the plan went with it */ moved?: string; /** the town the address names, when it isn't known whether it licenses its own shops */ unsure?: string; /** what the plan was made with beside its line, so it can be made again for another town */ made?: import("./plan/preview").PreviewOptions; apps: number; opening?: string; projectedOpen?: string; filled?: number; win?: string; ms?: number;
  /** What's due every year once it runs (California's $800 LLC tax), by form: beside the permits, never one of them. */
  yearly?: string[];
  /** Beyond the permits (src/plan/also.ts): conditional filings, labels, workplace rules and what an agency decides, each
   *  line with its sources; `why` says whether the labels are because the business makes, imports or sells its products. */
  also?: AlsoLine[]; why?: "manufactures" | "imports" | "sells" };
export type AlsoLine = { id: string; group: "also" | "labels" | "workplace" | "decides"; line: Bi; verified: boolean; sources: { agency: Bi; url: string; quote?: string; read?: string }[] };
/** A skill: instructions Placetta follows for one kind of job. "auto" ones it wrote itself from a job it finished;
 *  "form" skills also carry where each line of an official form came from, so the next filing of it fills itself. */
export type SkillSource = "placetta" | "auto" | "you";
export type Skill = {
  id: string; name: Bi; description: Bi; body: string; source: SkillSource; on: boolean;
  kind: "form" | "place" | "workflow" | "custom" | "license" | "rule";
  place?: string;                          // license skills: where the licence applies, as she researched it
  sources?: { url: string; quote: string; read: string }[]; // license skills: the agency's own pages and their sentences
  mistake?: string;                        // rule skills: what went wrong, and why, in general terms
  applies?: string;                        // rule skills: "all", or the agency, form or licence it is about
  key?: string;                            // form:<official form id> or place:<city code>
  fills?: { line: string; from: string }[]; // form skills: each line and where its value came from (never the value)
  uses: number; created: string; updated: string; lastSteps?: number; firstSteps?: number;
  done?: string[];                          // what finished looks like for this kind of job (each job starts from it)
  files?: string[];                         // its toolbox: documents it made, reused instead of rebuilt
  interviewed?: boolean;                    // written from the owner's own answers about how they do it
  /** Learned from a tutorial the person sent (a link, or a file in Documents): its steps are the how; its facts are
   *  leads until the agency's own page says them. */
  taught?: { from: "tutorial"; url?: string; doc?: string; title?: string; at: string };
};
export type MemoryKind = "you" | "topic" | "area";
export type MemoryFile = { id: string; kind: MemoryKind; name: string; summary: string; lines: string[]; updated: string; sensitive?: boolean };
export type MemorySettings = { searchChats: boolean; generate: boolean; sensitive: boolean };
/** items: details the person mentioned once that Odelia acts on (src/recall.ts): how to reach them, their people,
 *  limits on the plan, dates that come back, vendors. Each keeps the sentence it came from. */
export type MemoryBook = { settings: MemorySettings; files: MemoryFile[]; items?: Recall[] };
export type RecallKind = "preference" | "person" | "constraint" | "date" | "vendor";
export type ReachBy = "text" | "email" | "call";
export type Recall = {
  id: string; kind: RecallKind;
  /** What Odelia remembers, one short line in both languages. */
  text: Bi;
  /** The person's own sentence it came from, exactly as they wrote it. */
  source: string;
  /** When they said it. */
  at: string;
  /** saved: Odelia uses it. suggested: it came from outside the app (a text, a call, an email, a chat) and waits for
   *  the person to confirm it in the app; until then it's never used. */
  status: "saved" | "suggested";
  /** The channel a suggestion came by (sms, voice, email, slack, lark, wechat). */
  via?: string;
  reach?: ReachBy; avoid?: ReachBy[];
  person?: { name: string; role?: string; email?: string; phone?: string };
  date?: string; notBefore?: boolean; repeats?: "yearly" | "monthly" | "weekly";
  vendor?: { name: string; what?: string };
  /** What acting on it changed in the workspace, so Forget can put it back: the deadline it added, and the stores whose
   *  planned opening it moved (with the date each had). */
  made?: { deadline?: string; stores?: { id: string; was?: string; to: string }[] };
};
export type ChatLine = { at: string; role: "you" | "agent"; text: string };

/* ------------------------------------------------------------------ */

const SJ = B("City of San Jose", "圣何塞市");
const PBCE = B("San Jose Planning, Building and Code Enforcement", "圣何塞市规划、建筑与执法局");
const DEH = B("Santa Clara County Environmental Health", "圣克拉拉县环境卫生局");
const SRC = {
  irs: { label: "irs.gov", url: "https://www.irs.gov" },
  cdtfa: { label: "cdtfa.ca.gov", url: "https://www.cdtfa.ca.gov" },
  edd: { label: "edd.ca.gov", url: "https://edd.ca.gov" },
  cdph: { label: "cdph.ca.gov", url: "https://www.cdph.ca.gov" },
  sos: { label: "sos.ca.gov", url: "https://www.sos.ca.gov" },
  scc: { label: "deh.santaclaracounty.gov", url: "https://deh.santaclaracounty.gov/food-and-retail/compliance-retail-food-operations/restaurant-grocery-store-or-other-fixed-food" },
  sj: { label: "sanjoseca.gov", url: "https://www.sanjoseca.gov" },
  fremont: { label: "fremont.gov", url: "https://www.fremont.gov" },
  acgov: { label: "acgov.org", url: "https://www.acgov.org" },
};
export { SRC };

const NAME = "Moonleaf Tea LLC";
const ADDR = "North First Street, San Jose, CA (sample)";
const F = (id: string, en: string, zh: string, value: string, from?: Bi): Field => ({ id, label: B(en, zh), value, from });
const fromCtx = B("From your business facts", "来自企业资料");
const fromLease = B("From your lease", "来自租约");
const fromPhotos = B("From storefront photos", "来自门店照片");
const fromYou = B("You told me", "您告诉我的");

/* Sample stores: one open in Queens (NYC rules apply), one opening in San Jose. All sample data. */
const days = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => inDays(from + i));
const LOG_MISSED = new Set([inDays(-9) + "pest", inDays(-4) + "cleaning"]);
/* The sample data below is built inside functions marked pure, so a bundle that never reads it (Odelia's server copy,
   scripts/build-agent.mjs, which has a 4 MB budget) drops it. The browser reads it and gets the same values. */
export const SAMPLE_STORES: Store[] = /* @__PURE__ */ (() => [
  {
    id: "flushing", name: B("Flushing, Main St", "法拉盛 Main St 店"), address: "Main St, Flushing, NY (sample)", stage: "open",
    plannedOpen: inDays(-131), opened: inDays(-131), grade: { letter: "A", date: inDays(-41) }, rules: ["nyc_grades", "nyc_fww"],
    logs: days(-13, -1).flatMap(d => (["temps", "cleaning", "pest"] as LogKind[]).map((k): DailyLog => ({ date: d, kind: k, done: !LOG_MISSED.has(d + k), by: k === "temps" ? "Wen" : "Marco", reading: k === "temps" ? "Walk-in 38°F, reach-in 36°F" : undefined })))
      .concat([{ date: inDays(0), kind: "temps", done: true, by: "Wen", reading: "Walk-in 37°F, reach-in 36°F" }, { date: inDays(0), kind: "cleaning", done: true, by: "Marco" }, { date: inDays(0), kind: "pest", done: false }]),
    certs: [
      { id: "c1", person: "Wen L.", kind: B("Food Protection Certificate", "食品保护证书"), expires: inDays(412), lang: "zh" },
      { id: "c2", person: "Marco D.", kind: B("Food Protection Certificate", "食品保护证书"), expires: inDays(19), lang: "es" },
      { id: "c3", person: "Ana P.", kind: B("Food Protection Certificate", "食品保护证书"), expires: inDays(233) },
    ],
    schedule: { postedThrough: inDays(15), changes: 1, premiumOwed: 0, source: B("Entered by you", "您录入的") },
    mock: { date: inDays(-6), checks: [
      { id: "m1", area: B("Temperature", "温度"), label: B("Cold food held at 41°F or below", "冷藏食品保持在 41°F 以下"), ok: true },
      { id: "m2", area: B("Temperature", "温度"), label: B("Thermometer in every fridge", "每台冰箱都有温度计"), ok: false },
      { id: "m3", area: B("Hygiene", "卫生"), label: B("Hand sink stocked and unblocked", "洗手池备品齐全且畅通"), ok: true },
      { id: "m4", area: B("Hygiene", "卫生"), label: B("Gloves or utensils for ready-to-eat food", "即食食品使用手套或器具"), ok: true },
      { id: "m5", area: B("Pests", "虫害"), label: B("No signs of pests; service log current", "无虫害迹象，防治记录最新"), ok: true },
      { id: "m6", area: B("Storage", "存放"), label: B("Food stored 6 inches off the floor", "食品离地 6 英寸存放"), ok: true },
      { id: "m7", area: B("People", "人员"), label: B("A certified supervisor on duty", "有持证主管在岗"), ok: true },
      { id: "m8", area: B("Posting", "张贴"), label: B("Letter grade and permit displayed", "字母评级和许可证已张贴"), ok: true },
    ] },
    value: { closures: 0, fines: 0, caught: 3 },
    apps: ["fl-sign"],
    permits: [
      { name: B("Food Service Establishment permit", "餐饮服务场所许可证"), expires: inDays(212) },
      { name: B("Certificate of Authority (sales tax)", "销售税授权证书"), expires: inDays(9999) },
      { name: B("Sidewalk sign approval", "人行道招牌批准"), expires: inDays(41) },
    ],
  },
  {
    id: "sanjose", name: B("San Jose, North First St", "圣何塞 North First St 店"), address: ADDR, stage: "opening",
    plannedOpen: inDays(162), rules: [], logs: [], certs: [
      { id: "c4", person: "Jun H.", kind: B("California Food Handler Card", "加州食品从业人员卡"), expires: inDays(1080) },
    ],
    value: { closures: 0, fines: 0, caught: 1 },
    apps: ["ein", "seller", "edd", "handler", "plancheck", "pto", "btc", "building", "sign", "fire"],
  },
])();

/* The sample's replays (src/replay.ts): the moments of the runs behind its jobs, as the browser keeps them. The plan
   check went through two shifts; the inspection job was split across both stores, each worked by its own bot. */
const mo = (min: number, bot: string, job: string, s: Omit<Step, "state"> & { state?: Step["state"] }): Step => ({ state: "working", at: ago(min), bot, job, ...s });
const PLAN = "job-plan", READY = "job-ready", FL = "job-ready-fl", SJR = "job-ready-sj";
const planApp = B("Food facility plan check", "食品设施图纸审查");
export const SAMPLE_RUNS: RunLog[] = /* @__PURE__ */ (() => [
  { id: "local-plan-1", at: ago(60 * 26), bot: "odelia", job: PLAN, steps: [
    mo(60 * 26, "odelia", PLAN, { state: "searching", label: B("Reading your workspace", "读取您的工作区") }),
    mo(60 * 26 - 1, "odelia", PLAN, { state: "searching", kind: "tool", fn: "find_official_forms", label: B("Looked up the official forms", "查找官方表格"), in: B("milk tea shop, San Jose, CA", "奶茶店，加州圣何塞"), out: B("3 forms found", "找到 3 份表格"), ok: true }),
    mo(60 * 26 - 2, "odelia", PLAN, { state: "weaving", kind: "tool", fn: "set_plan", label: B("Updated the plan", "更新计划"), in: B("File the plan check with Santa Clara County, 6 steps", "向圣克拉拉县提交图纸审查，6 步"), out: B("0 of 6 steps done", "已完成 0/6 步"), ok: true, diff: { jobs: [B("File the plan check with Santa Clara County", "向圣克拉拉县提交图纸审查")] } }),
    mo(60 * 26 - 4, "odelia", PLAN, { state: "shaping", kind: "tool", fn: "fill_fields", label: B("Filled form lines", "填写表格"), in: B("Food facility plan check, 4 lines", "食品设施图纸审查，4 行"), out: B("4 lines filled", "已填写 4 行"), ok: true,
      diff: { fields: [{ app: planApp, label: B("Facility name", "设施名称"), value: "Moonleaf Tea" }, { app: planApp, label: B("Site address", "场地地址"), value: ADDR }, { app: planApp, label: B("Operation", "经营类型"), value: "Beverages made to order, prepackaged snacks. No cooking" }, { app: planApp, label: B("Floor area", "面积"), value: "1,150 sq ft" }] } }),
    mo(60 * 26 - 9, "odelia", PLAN, { state: "composing", kind: "tool", fn: "draft_document", label: B("Drafted a document", "起草文件"), in: B("Finish schedule, Food facility plan check", "装修材料表，食品设施图纸审查"), out: B("Done", "完成"), ok: true,
      diff: { docs: ["finish-schedule.xlsx"], items: [{ app: planApp, item: B("Finish schedule (floors, walls, ceilings)", "装修材料表（地面、墙面、天花）") }] } }),
    mo(60 * 26 - 10, "odelia", PLAN, { state: "weaving", kind: "tool", fn: "set_plan", label: B("Updated the plan", "更新计划"), in: B("File the plan check with Santa Clara County, 6 steps", "向圣克拉拉县提交图纸审查，6 步"), out: B("3 of 6 steps done", "已完成 3/6 步"), ok: true }),
    mo(60 * 20, "odelia", PLAN, { state: "shaping", kind: "tool", fn: "hand_off", label: B("Wrote notes for the next shift", "为下一班写备注"), in: B("File the plan check with Santa Clara County", "向圣克拉拉县提交图纸审查"), out: B("Done", "完成"), ok: true }),
    mo(60 * 20 - 1, "odelia", PLAN, { state: "shaping", kind: "shift", label: B("A fresh shift picked up the job (shift 2)", "新一班接手了这项工作（第 2 班）") }),
  ] },
  { id: "local-plan-2", at: ago(60 * 3 + 6), bot: "odelia", job: PLAN, steps: [
    mo(60 * 3 + 6, "odelia", PLAN, { state: "searching", kind: "tool", fn: "check_progress", label: B("Checked progress", "查看进度"), in: planApp, out: B("Waiting on the floor plan and the equipment list", "等待平面图和设备清单"), ok: true }),
    mo(60 * 3 + 5, "odelia", PLAN, { state: "composing", kind: "tool", fn: "request_filing_approval", label: B("Put a filing up for approval", "提交申报待您批准"), in: planApp, out: B("Not ready yet: documents still missing: Floor plan, to scale, and the equipment list", "还不能提交：尚缺平面图和设备清单"), ok: true }),
    mo(60 * 3 + 4, "odelia", PLAN, { state: "working", kind: "tool", fn: "update_application", label: B("Updated an application", "更新申请"), in: planApp, out: B("Done", "完成"), ok: true, diff: { approvals: [B("Add the floor plan and equipment list", "上传平面图和设备清单")] } }),
    mo(60 * 3 + 4, "odelia", PLAN, { state: "composing", kind: "approval", label: B("Put up for your approval: Add the floor plan and equipment list", "提交给您批准：上传平面图和设备清单") }),
    mo(60 * 3 + 1, "odelia", PLAN, { state: "weaving", label: B("A separate reviewer is checking the work", "独立检查正在核对工作") }),
    mo(60 * 3, "odelia", PLAN, { state: "weaving", kind: "check", ok: false, label: B("A separate reviewer checked it: 2 of 4 done", "独立检查：4 项中完成 2 项"), items: [
      { ok: true, text: B("Every line of the county's plan check form is filled", "县政府图纸审查表每一行都已填写"), why: B("All 18 lines have a value", "18 行均已填写") },
      { ok: true, text: B("The menu and operations narrative is in Documents", "菜单与运营说明已存入文件"), why: B("menu.pdf and finish-schedule.xlsx are attached", "已附 menu.pdf 与 finish-schedule.xlsx") },
      { ok: false, text: B("The floor plan and equipment list are attached", "已附平面图和设备清单"), why: B("Neither is in Documents yet", "文件中还没有这两份") },
      { ok: false, text: B("You approved the filing with the $1,385 fee", "您已批准申请及 $1,385 费用"), why: B("Not put up for approval yet", "尚未提交批准") },
    ] }),
    mo(60 * 3, "odelia", PLAN, { state: "composing", kind: "reply", label: B("The answer that went to you", "发给您的回复"), out: B("The plan check is filled and the narrative is in. It waits on your floor plan and equipment list; then it goes up for approval with the $1,385 fee.", "图纸审查已填好，说明也已存入。现在等您的平面图和设备清单，之后连同 $1,385 费用提交给您批准。") }),
  ] },
  { id: "local-ready", at: ago(95), bot: "odelia", job: READY, steps: [
    mo(95, "odelia", READY, { state: "searching", label: B("Reading your workspace", "读取您的工作区") }),
    mo(95, "odelia", READY, { state: "searching", kind: "tool", fn: "check_progress", label: B("Checked progress", "查看进度"), out: B("2 stores, 10 applications", "2 家门店，10 项申请"), ok: true }),
    mo(94, "odelia", READY, { state: "weaving", kind: "tool", fn: "split_job", label: B("Split the job across stores", "把工作分给各门店"), in: B("Get both stores ready for their next inspection, 2 stores", "让两家门店为下一次检查做好准备，2 家门店"), out: B("2 started, 0 waiting their turn", "2 个已开始，0 个排队"), ok: true,
      diff: { jobs: [B("Get both stores ready for their next inspection", "让两家门店为下一次检查做好准备"), B("Flushing, Main St: get ready for the next inspection", "法拉盛 Main St 店：为下一次检查做好准备"), B("San Jose, North First St: get ready for the pre‑opening inspection", "圣何塞 North First St 店：为开业前检查做好准备")] } }),
    mo(94, "odelia", READY, { state: "weaving", kind: "split", label: B("Split it across 2 stores: 2 started, 0 waiting their turn", "分给 2 家门店：2 家已开始，0 家排队") }),
    mo(93, "odelia", READY, { state: "breathing", label: B("Waiting for 2 store bots to finish", "等待 2 家门店的助手完成") }),
    mo(93, "odelia", READY, { state: "composing", kind: "reply", label: B("The answer that went to you", "发给您的回复"), out: B("Each store's bot is on it: Flushing for its next health inspection, San Jose for the pre‑opening inspection. One summary when both are back.", "每家门店的助手都在处理：法拉盛准备下一次卫生检查，圣何塞准备开业前检查。两家都完成后我会汇总。") }),
  ] },
  { id: "local-ready-fl", at: ago(94), bot: "flushing", job: FL, steps: [
    mo(94, "flushing", FL, { state: "searching", label: B("Reading your workspace", "读取您的工作区") }),
    mo(93, "flushing", FL, { state: "weaving", kind: "tool", fn: "set_plan", label: B("Updated the plan", "更新计划"), in: B("Flushing, Main St: get ready for the next inspection, 4 steps", "法拉盛 Main St 店：为下一次检查做好准备，4 步"), out: B("0 of 4 steps done", "已完成 0/4 步"), ok: true }),
    mo(91, "flushing", FL, { state: "searching", kind: "tool", fn: "inspection_guide", label: B("Read the inspection checklist", "查阅检查清单"), in: B("Flushing, Main St", "法拉盛 Main St 店"), out: B("24 items on the city's checklist; 1 fix: a thermometer for the reach-in", "市政府清单共 24 项；1 项整改：冷柜温度计"), ok: true }),
    mo(84, "flushing", FL, { state: "working", kind: "tool", fn: "add_deadline", label: B("Added a deadline", "添加截止日期"), in: B(`Renew Marco's food protection certificate, ${inDays(14)}`, `为 Marco 续期食品保护证书，${inDays(14)}`), out: B("Done", "完成"), ok: true,
      diff: { deadlines: [{ date: inDays(14), title: B("Renew Marco's food protection certificate", "为 Marco 续期食品保护证书") }] } }),
    mo(36, "flushing", FL, { state: "weaving", kind: "tool", fn: "set_plan", label: B("Updated the plan", "更新计划"), in: B("Flushing, Main St: get ready for the next inspection, 4 steps", "法拉盛 Main St 店：为下一次检查做好准备，4 步"), out: B("4 of 4 steps done", "已完成 4/4 步"), ok: true }),
    mo(32, "flushing", FL, { state: "weaving", label: B("A separate reviewer is checking the work", "独立检查正在核对工作") }),
    mo(31, "flushing", FL, { state: "weaving", kind: "check", ok: true, label: B("A separate reviewer checked it: all 2 done", "独立检查：2 项全部完成"), items: [
      { ok: true, text: B("Every item on the city's checklist is checked against the store", "市政府清单的每一项都已与门店核对"), why: B("24 items checked; 1 fix noted: a thermometer for the reach-in", "已核对 24 项，记下 1 项整改：冷柜温度计") },
      { ok: true, text: B("Marco's certificate renewal has a deadline before it expires", "Marco 的证书续期在到期前设有截止日期"), why: B("Deadline set 5 days before it expires", "截止日期设在到期前 5 天") },
    ] }),
    mo(31, "flushing", FL, { state: "composing", kind: "reply", label: B("The answer that went to you", "发给您的回复"), out: B("Flushing is ready: all 24 checklist items match but one, a thermometer for the reach-in, and Marco's renewal is on the calendar.", "法拉盛店已就绪：24 项清单中只差冷柜温度计 1 项，Marco 的续期已加入日历。") }),
  ] },
  { id: "local-ready-sj", at: ago(94), bot: "sanjose", job: SJR, steps: [
    mo(94, "sanjose", SJR, { state: "searching", label: B("Reading your workspace", "读取您的工作区") }),
    mo(93, "sanjose", SJR, { state: "weaving", kind: "tool", fn: "set_plan", label: B("Updated the plan", "更新计划"), in: B("San Jose, North First St: get ready for the pre-opening inspection, 4 steps", "圣何塞 North First St 店：为开业前检查做好准备，4 步"), out: B("0 of 4 steps done", "已完成 0/4 步"), ok: true }),
    mo(90, "sanjose", SJR, { state: "searching", kind: "tool", fn: "inspection_guide", label: B("Read the inspection checklist", "查阅检查清单"), in: B("San Jose, North First St", "圣何塞 North First St 店"), out: B("18 items on the county's pre-opening list", "县政府开业前清单共 18 项"), ok: true }),
    mo(70, "sanjose", SJR, { state: "searching", kind: "tool", fn: "check_progress", label: B("Checked progress", "查看进度"), in: B("San Jose, North First St", "圣何塞 North First St 店"), out: B("The plan check waits on the floor plan and equipment list", "图纸审查仍在等平面图和设备清单"), ok: true }),
    mo(40, "sanjose", SJR, { state: "searching", kind: "tool", fn: "find_files", label: B("Searched the drive", "搜索云盘"), in: B("\"contractor schedule\"", "“承包商进度表”"), out: B("Google Drive or Dropbox isn't connected. Ask the person to connect it in Settings, Integrations.", "未成功：Google Drive or Dropbox isn't connected. Ask the person to connect it in Settings, Integrations."), ok: false }),
    mo(12, "sanjose", SJR, { state: "weaving", kind: "tool", fn: "set_plan", label: B("Updated the plan", "更新计划"), in: B("San Jose, North First St: get ready for the pre-opening inspection, 4 steps", "圣何塞 North First St 店：为开业前检查做好准备，4 步"), out: B("2 of 4 steps done", "已完成 2/4 步"), ok: true }),
  ] },
])();

/* The sample's past conversations, for Tasks' Resolved group (src/TasksPanel.tsx): questions the owner asked and what
   Odelia answered, each from the sample's own records (the certificate still in review, the plan check's two missing
   files and its $1,385 fee, the EIN the IRS issued). In both languages, so the sample reads right in either. */
export const SAMPLE_TALKS: { at: string; you: Bi; agent: Bi }[] = /* @__PURE__ */ (() => [
  { at: ago(60 * 24 * 7 - 20), you: B("Do we have our EIN yet?", "我们的 EIN 下来了吗？"),
    agent: B("Yes. The IRS issued it, and it's saved in your business facts with the IRS letter as its source.", "下来了。国税局已签发，已存入企业资料，来源是国税局的信函。") },
  { at: ago(60 * 24 * 3 + 50), you: B("What's still missing for the plan check?", "图纸审查还缺什么？"),
    agent: B("Two files: the floor plan and the equipment list. All 18 lines of the county's form are filled, and the menu and operations narrative is in Documents. Once the two files are in, I put it up for your approval with the $1,385 fee.",
      "还缺两份文件：平面图和设备清单。县政府表格的 18 行都已填好，菜单与运营说明也已存入文件。两份文件到齐后，我会连同 $1,385 费用提交给您批准。") },
  { at: ago(60 * 24 * 3 + 44), you: B("Can my contractor send them?", "可以让承包商发过来吗？"),
    agent: B("Yes. Ask them to email the files, or upload them yourself on the plan check. I attach them the moment they arrive.", "可以。请他们用邮件发送，或者您自己在图纸审查中上传。文件一到我就附上。") },
  { at: ago(60 * 26), you: B("Is the Business Tax Certificate approved yet?", "营业税证书批下来了吗？"),
    agent: B("Not yet. San Jose still shows it in review. I check every filing that's with an agency each Monday, and I'll tell you the day this one changes.", "还没有。圣何塞市仍显示审核中。我每周一检查在审的每项申请，这一项有变化的当天就告诉您。") },
])();

export const SAMPLE: Workspace = /* @__PURE__ */ (() => ({
  business: B("Moonleaf Tea", "Moonleaf Tea 奶茶"),
  goal: B("Open by March 2027", "2027 年 3 月开业"),
  locations: [
    { id: "sj", name: B("San Jose", "圣何塞"), county: B("Santa Clara County", "圣克拉拉县"), state: "active" },
    { id: "flushing", name: B("Flushing", "法拉盛"), county: B("Queens County", "皇后县"), state: "active" },
  ],
  apps: [
    {
      id: "ein", name: B("Employer Identification Number", "雇主识别号码（EIN）"), agency: B("IRS", "美国国税局"), level: "federal", status: "approved",
      next: B("Issued. On file in Documents", "已签发，存于文件中"), fees: [{ label: B("Application", "申请"), amount: 0 }], est: B("Issued right away online", "网上申请即时签发"),
      source: SRC.irs, form: B("Online EIN application", "EIN 网上申请"), receipt: "d-ein",
      fields: [F("name", "Legal name", "法定名称", NAME, fromCtx), F("type", "Entity type", "实体类型", "Limited liability company", fromCtx), F("reason", "Reason for applying", "申请原因", "Started a new business", fromYou)],
      checklist: [{ id: "art", label: B("Articles of organization", "公司章程（组织章程）"), state: "done", doc: "d-art" }],
    },
    {
      id: "seller", name: B("Seller's permit", "销售许可证"), agency: B("California Department of Tax and Fee Administration", "加州税费管理局"), level: "state", status: "approved",
      next: B("Issued. First sales tax return later this year", "已签发，年内需提交首次销售税申报"), fees: [{ label: B("Permit", "许可证"), amount: 0 }], est: B("Usually 1 to 3 business days online", "网上申请通常 1 至 3 个工作日"),
      source: SRC.cdtfa, form: B("Online seller's permit registration", "销售许可证网上登记"), receipt: "d-seller",
      fields: [F("name", "Business name", "企业名称", NAME, fromCtx), F("addr", "Business address", "营业地址", ADDR, fromLease), F("sells", "What you sell", "销售内容", "Milk tea, fruit tea, packaged snacks", fromCtx)],
      checklist: [{ id: "ein", label: B("EIN", "EIN"), state: "done", doc: "d-ein" }, { id: "lease", label: B("Lease", "租约"), state: "done", doc: "d-lease" }],
    },
    {
      id: "edd", name: B("Employer payroll tax registration", "雇主工资税登记"), agency: B("California Employment Development Department", "加州就业发展局"), level: "state", status: "draft",
      next: B("Odelia is finishing it. No fee", "Odelia 正在完成填写，无需费用"), fees: [{ label: B("Registration", "登记"), amount: 0 }], est: B("Employer account number in about 2 weeks", "约 2 周内获得雇主账号"),
      source: SRC.edd, form: B("Commercial employer registration (e-Services for Business)", "商业雇主登记（企业在线服务）"),
      fields: [
        F("name", "Business legal name", "企业法定名称", NAME, fromCtx), F("fein", "Federal EIN", "联邦 EIN", "••-•••4471", fromCtx),
        F("type", "Ownership type", "所有权类型", "Limited liability company", fromCtx), F("naics", "Industry (NAICS)", "行业（NAICS）", "722515 Snack and nonalcoholic beverage bars", B("Placetta matched your menu", "快哉根据菜单匹配")),
        F("staff", "Employees", "员工人数", "6", fromYou), F("wages", "First date wages paid", "首次发薪日", inDays(27), fromYou),
      ],
      checklist: [
        { id: "ein", label: B("EIN", "EIN"), state: "done", doc: "d-ein" },
        { id: "payroll", label: B("First payroll date", "首次发薪日"), state: "done", note: fromYou },
        { id: "form", label: B("Registration form", "登记表"), state: "auto", note: B("Placetta is filling it", "快哉正在填写") },
      ],
    },
    {
      id: "handler", name: B("Food handler cards (6 staff)", "食品从业人员卡（6 名员工）"), agency: B("California Retail Food Code", "加州零售食品法规"), level: "state", status: "needs",
      next: B("2 of 6 cards in", "6 张中已收到 2 张"), fees: [{ label: B("Course and exam, 6 × $15 (typical)", "课程与考试，6 × $15（常见价格）"), amount: 90 }], est: B("About 2 hours per person. Due within 30 days of hire", "每人约 2 小时，入职 30 天内须取得"),
      source: SRC.cdph,
      fields: [F("staff", "Staff who handle food", "接触食品的员工", "6", fromYou)],
      checklist: [
        { id: "s1", label: B("A. Lin", "A. Lin"), state: "done", doc: "d-fh1" },
        { id: "s2", label: B("B. Kim", "B. Kim"), state: "done", doc: "d-fh2" },
        { id: "s3", label: B("C. Ortiz", "C. Ortiz"), state: "missing", hired: inDays(-33), clock: "ca-food-handler" },
        { id: "s4", label: B("D. Nguyen", "D. Nguyen"), state: "missing", hired: inDays(-24), clock: "ca-food-handler" },
        { id: "s5", label: B("E. Chen", "E. Chen"), state: "missing", hired: inDays(-12), clock: "ca-food-handler" },
        { id: "s6", label: B("F. Patel", "F. Patel"), state: "missing", clock: "ca-food-handler" },
      ],
    },
    {
      id: "plancheck", name: B("Food facility plan check", "食品设施图纸审查"), agency: DEH, level: "county", status: "needs", critical: true,
      next: B("Needs your floor plan and equipment list", "需要您的平面图和设备清单"), fees: [{ label: B("Plan review, beverage facility", "图纸审查，饮品类设施"), amount: 1385 }], feeNote: B("Sample estimate. Placetta confirms the fee before you pay.", "示例估算。付款前快哉会核实费用。"),
      est: B("15 to 20 business days after a complete submission", "材料齐全后 15 至 20 个工作日"), source: SRC.scc, form: B("Food facility plan check application", "食品设施图纸审查申请"),
      fields: [
        F("name", "Facility name", "设施名称", "Moonleaf Tea", fromCtx), F("addr", "Site address", "场地地址", ADDR, fromLease),
        F("type", "Operation", "经营类型", "Beverages made to order, prepackaged snacks. No cooking", fromCtx), F("area", "Floor area", "面积", "1,150 sq ft", fromLease),
        F("seats", "Seats", "座位", "", B("Waiting for the floor plan", "等待平面图")), F("sinks", "Hand sinks", "洗手池", "", B("Waiting for the floor plan", "等待平面图")),
        F("heater", "Water heater", "热水器", "", B("Waiting for the equipment list", "等待设备清单")),
      ],
      checklist: [
        { id: "lease", label: B("Lease", "租约"), state: "done", doc: "d-lease" },
        { id: "menu", label: B("Menu", "菜单"), state: "done", doc: "d-menu" },
        { id: "fp", label: B("Floor plan, to scale", "按比例绘制的平面图"), state: "missing" },
        { id: "eq", label: B("Equipment list with spec sheets", "设备清单及规格表"), state: "missing" },
        { id: "finish", label: B("Finish schedule (floors, walls, ceilings)", "装修材料表（地面、墙面、天花）"), state: "auto", doc: "d-finish", note: B("Drafted by Placetta from your photos", "快哉根据照片起草") },
      ],
    },
    {
      id: "pto", name: B("Health permit to operate", "食品经营卫生许可"), agency: DEH, level: "county", status: "waiting", critical: true,
      next: B("Issued at the final inspection", "最终检查通过后签发"), fees: [{ label: B("Annual permit, beverage facility", "年度许可，饮品类设施"), amount: 919 }], feeNote: B("Sample estimate.", "示例估算。"),
      est: B("Issued on the day of the final inspection", "最终检查当天签发"), source: SRC.scc, renews: B("Every year", "每年"),
      fields: [], checklist: [{ id: "plan", label: B("Approved plan check", "已批准的图纸审查"), state: "missing", dep: "plancheck" }],
    },
    {
      id: "btc", name: B("Business Tax Certificate", "营业税证书"), agency: B("San Jose Finance Department", "圣何塞市财政局"), level: "city", status: "review",
      next: B("Filed with the city. Waiting on its decision", "已向市政府提交，等待审批结果"), fees: [{ label: B("Business tax, 6 employees", "营业税，6 名员工"), amount: 243 }], feeNote: B("Paid. Sample amount.", "已支付。示例金额。"),
      est: B("Usually 1 to 2 weeks", "通常 1 至 2 周"), source: SRC.sj, form: B("Business tax registration", "营业税登记"), receipt: "d-btc", renews: B("Every year", "每年"),
      fields: [F("name", "Business name", "企业名称", NAME, fromCtx), F("addr", "Business address", "营业地址", ADDR, fromLease), F("staff", "Employees", "员工人数", "6", fromYou), F("start", "Start date in San Jose", "在圣何塞开始营业日期", "March 2027", fromYou)],
      checklist: [{ id: "ein", label: B("EIN", "EIN"), state: "done", doc: "d-ein" }, { id: "seller", label: B("Seller's permit", "销售许可证"), state: "done", doc: "d-seller" }],
    },
    {
      id: "building", name: B("Building permit for the build-out", "店面装修建筑许可"), agency: PBCE, level: "city", status: "waiting", critical: true,
      next: B("Starts once the county approves the plans", "县政府批准图纸后开始"), fees: [{ label: B("Plan review and permit, based on valuation", "按工程估值计算的审图与许可费"), amount: 2800 }], feeNote: B("Sample estimate. Depends on the construction value.", "示例估算，取决于工程造价。"),
      est: B("4 to 8 weeks of plan review", "审图 4 至 8 周"), source: SRC.sj, form: B("Tenant improvement permit", "租户装修许可"),
      fields: [F("addr", "Site address", "场地地址", ADDR, fromLease), F("scope", "Scope", "工程范围", "Tenant improvement for a beverage shop", fromCtx)],
      checklist: [
        { id: "plan", label: B("Approved county plan check", "县政府批准的图纸审查"), state: "missing", dep: "plancheck" },
        { id: "coi", label: B("Contractor license and insurance certificate", "承包商执照及保险证明"), state: "missing" },
        { id: "dwg", label: B("Construction drawings", "施工图"), state: "missing", note: B("From your architect", "由您的建筑师提供") },
      ],
    },
    {
      id: "sign", name: B("Sign permit", "招牌许可"), agency: PBCE, level: "city", status: "ready",
      next: B("Ready to file. Waiting for your approval", "可以提交，等待您批准"), fees: [{ label: B("Sign permit", "招牌许可"), amount: 386 }, { label: B("Processing", "手续费"), amount: 24 }], feeNote: B("Sample amounts.", "示例金额。"),
      est: B("About 2 to 3 weeks", "约 2 至 3 周"), source: SRC.sj, form: B("Sign permit application", "招牌许可申请"),
      fields: [
        F("app", "Applicant", "申请人", NAME, fromCtx), F("addr", "Site address", "场地地址", ADDR, fromLease),
        F("type", "Sign type", "招牌类型", "Wall sign, internally lit", fromPhotos), F("size", "Size", "尺寸", "8 ft × 2 ft (16 sq ft)", fromPhotos),
        F("text", "Sign text", "招牌文字", "MOONLEAF TEA", fromPhotos), F("light", "Lighting", "照明", "LED, internal", fromPhotos),
        F("owner", "Property owner consent", "业主同意书", "Attached", B("From the landlord's letter", "来自房东同意函")), { ...F("value", "Sign value", "招牌价值", "$3,200", B("Odelia's estimate: what a lit 16 sq ft wall sign costs in San Jose", "Odelia 估填：圣何塞 16 平方英尺灯箱招牌的一般造价")), confirm: true },
      ],
      checklist: [
        { id: "photos", label: B("Storefront photos", "门店照片"), state: "done", doc: "d-photo" },
        { id: "dwg", label: B("Sign drawing with dimensions", "带尺寸的招牌图纸"), state: "auto", doc: "d-signdwg", note: B("Drawn by Placetta from the photos", "快哉根据照片绘制") },
        { id: "consent", label: B("Landlord consent letter", "房东同意函"), state: "done", doc: "d-consent" },
      ],
    },
    {
      id: "fire", name: B("Fire inspection", "消防检查"), agency: B("San Jose Fire Department", "圣何塞消防局"), level: "city", status: "todo", critical: true,
      next: B("Booked after the build-out", "装修完成后预约"), fees: [{ label: B("Inspection", "检查"), amount: 0 }], feeNote: B("Fee confirmed when booked.", "预约时确认费用。"),
      est: B("Usually booked within a week", "通常一周内可约"), source: SRC.sj, fields: [],
      checklist: [{ id: "building", label: B("Finished build-out", "装修完工"), state: "missing", dep: "building" }],
    },
    // a denial, so the sample shows what happens after a no: the permit drawer's appeal panel and the appeal deadline on
    // Deadlines (src/appeals, src/Drawer.tsx AppealPanel)
    {
      id: "fl-sign", name: B("Sign permit for the new awning", "新雨篷招牌许可"), agency: B("NYC Department of Buildings", "纽约市建筑局"), level: "city", status: "needs",
      next: B("Denied by the Department of Buildings. Appeal or fix and file again", "被纽约市建筑局驳回：上诉，或修改后重新提交"), fees: [{ label: B("Sign permit", "招牌许可"), amount: 0, tbd: true }],
      est: B("To be confirmed", "待确认"), official: "nyc-sign",
      source: { label: "nyc.gov", url: "https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page" },
      form: B("Sign permit (DOB NOW: Build)", "招牌许可（DOB NOW: Build）"), fields: [F("addr", "Site address", "场地地址", "Main St, Flushing, NY (sample)", fromLease)],
      checklist: [{ id: "dwg", label: B("Sign drawing with dimensions", "带尺寸的招牌图纸"), state: "done", doc: "d-fl-dwg" }],
      filed: { status: "rejected", submitted: inDays(-20), decided: inDays(-6), note: "The awning sign is larger than the sign rules allow for this district (sample)" },
    },
  ],
  docs: [
    { id: "d-signapp", name: "sign-permit-application.pdf", kind: "pdf", size: 342_000, by: "agent", at: ago(185), app: "sign", tag: B("Prepared", "已准备") },
    { id: "d-signdwg", name: "sign-drawing.pdf", kind: "pdf", size: 518_000, by: "agent", at: ago(190), app: "sign", tag: B("Prepared", "已准备") },
    { id: "d-fl-dwg", name: "awning-sign-drawing.pdf", kind: "pdf", size: 402_000, by: "agent", at: ago(20 * 1440), app: "fl-sign", tag: B("Prepared", "已准备") },
    { id: "d-btc", name: "business-tax-receipt.pdf", kind: "pdf", size: 84_000, by: "agent", at: ago(2 * 1440 + 40), app: "btc", tag: B("Receipt", "收据") },
    { id: "d-finish", name: "finish-schedule.xlsx", kind: "xlsx", size: 41_000, by: "agent", at: ago(3 * 1440), app: "plancheck", tag: B("Prepared", "已准备") },
    { id: "d-seller", name: "sellers-permit.pdf", kind: "pdf", size: 121_000, by: "agency", at: ago(1440 + 120), app: "seller", tag: B("Issued", "已签发") },
    { id: "d-ein", name: "ein-confirmation-cp575.pdf", kind: "pdf", size: 96_000, by: "agency", at: ago(7 * 1440), app: "ein", tag: B("Issued", "已签发") },
    { id: "d-fh2", name: "food-handler-card-b-kim.pdf", kind: "pdf", size: 88_000, by: "you", at: ago(5 * 1440), app: "handler", tag: B("Uploaded", "已上传") },
    { id: "d-fh1", name: "food-handler-card-a-lin.pdf", kind: "pdf", size: 91_000, by: "you", at: ago(5 * 1440 + 30), app: "handler", tag: B("Uploaded", "已上传") },
    { id: "d-consent", name: "landlord-consent-letter.pdf", kind: "pdf", size: 152_000, by: "you", at: ago(6 * 1440), app: "sign", tag: B("Uploaded", "已上传") },
    { id: "d-photo", name: "storefront-photos.zip", kind: "zip", size: 8_400_000, by: "you", at: ago(6 * 1440 + 10), tag: B("Uploaded", "已上传") },
    { id: "d-lease", name: "lease-agreement.pdf", kind: "pdf", size: 2_400_000, by: "you", at: ago(6 * 1440 + 20), tag: B("Uploaded", "已上传") },
    { id: "d-menu", name: "menu.pdf", kind: "pdf", size: 380_000, by: "you", at: ago(6 * 1440 + 25), tag: B("Uploaded", "已上传") },
    { id: "d-art", name: "articles-of-organization.pdf", kind: "pdf", size: 212_000, by: "you", at: ago(8 * 1440), tag: B("Uploaded", "已上传") },
  ],
  deadlines: [
    { id: "dl-fh", date: inDays(5), kind: "due", app: "handler", title: B("Food handler cards due for 4 staff", "4 名员工的食品从业人员卡到期"), agency: B("California Retail Food Code", "加州零售食品法规"), ask: B("Remind them", "提醒他们"), prompt: B("Remind staff about food handler cards", "提醒员工办理食品从业人员卡") },
    { id: "dl-btc", date: inDays(12), kind: "estimate", app: "btc", title: B("Business Tax Certificate decision expected", "营业税证书预计出结果"), agency: SJ },
    { id: "dl-marco", date: inDays(14), kind: "renewal", title: B("Renew Marco's food protection certificate", "为 Marco 续期食品保护证书"), agency: B("NYC Health Department", "纽约市卫生局") },
    { id: "dl-soi", date: inDays(21), kind: "due", title: B("LLC Statement of Information due ($20)", "有限责任公司信息声明到期（$20）"), agency: B("California Secretary of State", "加州州务卿"), ask: B("Prepare it", "准备申报"), prompt: B("Prepare the Statement of Information", "准备信息声明") },
    { id: "dl-wages", date: inDays(27), kind: "due", app: "edd", title: B("First payroll: employer registration must be filed first", "首次发薪：须先完成雇主登记"), agency: B("California EDD", "加州就业发展局"), ask: B("File what's ready", "提交已就绪的申请"), prompt: B("File everything that's ready", "把能提交的都提交") },
    { id: "dl-plan", date: inDays(38), kind: "estimate", app: "plancheck", title: B("Plan check decision, if it's filed this week", "如本周提交，图纸审查预计出结果"), agency: DEH },
    { id: "dl-btcr", date: inDays(363), kind: "renewal", app: "btc", title: B("Business Tax Certificate renewal", "营业税证书续期"), agency: SJ },
  ],
  // the sample's supply chain, made up like the rest of it, so the map shows what a business with one looks like
  trade: [
    { id: "t-tea", kind: "supplier", name: B("Wuyi Tea Co-op", "武夷茶叶合作社"), what: B("Oolong and black tea", "乌龙茶和红茶"), place: "Fuzhou, China (sample)" },
    { id: "t-pearl", kind: "supplier", name: B("Sun Pearl Foods", "日珠食品"), what: B("Tapioca pearls", "珍珠粉圆"), place: "Taichung, Taiwan (sample)" },
    { id: "t-cups", kind: "supplier", name: B("Dongguan Cup Works", "东莞杯业"), what: B("Cups, lids and straws", "杯子、杯盖和吸管"), place: "Dongguan, China (sample)" },
    { id: "t-ship1", kind: "shipment", name: B("Tea, 1 container", "茶叶，1 个集装箱"), place: "Xiamen, China (sample)", to: "Port of Oakland, CA (sample)", status: B("At sea", "海上运输中"), eta: inDays(9), ref: "MLTU 482913 0", progress: 0.62 },
    { id: "t-ship2", kind: "shipment", name: B("Cups and lids, 2 pallets", "杯子和杯盖，2 个托盘"), place: "Shenzhen, China (sample)", to: "New York, NY (sample)", status: B("Booked, leaves in 4 days", "已订舱，4 天后出发"), eta: inDays(31), progress: 0 },
  ],
  nudges: [
    { id: "n-soi", tone: "warn", text: B("Your LLC Statement of Information is due in 21 days. I can draft it from what I already know.", "您的有限责任公司信息声明将在 21 天后到期。我可以根据已有资料起草。"), ask: B("Draft it", "起草"), prompt: B("Prepare the Statement of Information", "准备信息声明") },
    { id: "n-rule", tone: "info", sample: true, text: B("Santa Clara County added a grease interceptor worksheet to food facility plan checks.", "圣克拉拉县在食品设施图纸审查中新增了隔油池计算表。"), ask: B("See what changed", "查看变化"), prompt: B("What changed in the county plan check?", "县里的图纸审查有什么变化？") },
  ],
  approvals: [
    {
      id: "a-sign", kind: "file", app: "sign", title: B("File the sign permit", "提交招牌许可"), agency: SJ, action: B("Approve & file", "批准并提交"),
      does: [B("Sign in to San Jose's permit portal with your saved account", "使用您保存的账户登录圣何塞许可证门户"), B("Submit the application below with its 3 attachments", "提交下方申请及 3 个附件"), B("Send you the city's payment link for the $445 fee; you pay the city directly", "把市政府 $445 费用的付款链接发给您，由您直接支付给市政府"), B("Save the receipt to Documents", "将收据保存到文件")],
    },
    {
      id: "a-docs", kind: "upload", app: "plancheck", title: B("Add the floor plan and equipment list", "上传平面图和设备清单"), agency: B("Santa Clara County", "圣克拉拉县"), action: B("Add files", "添加文件"),
      does: [B("The county plan check can't be filed without them, and it sets your opening date", "缺少这两份文件就无法提交县政府的图纸审查，而它决定了您的开业日期")],
    },
    {
      id: "a-staff", kind: "send", title: B("Text 4 staff about food handler cards", "短信提醒 4 名员工办理食品从业人员卡"), action: B("Approve & send", "批准发送"),
      does: [B("Send one text to each person below from your shop's number", "以门店号码给下方每人发送一条短信"), B("Collect their cards as they reply and add them to the checklist", "收到回复后收集证书并加入清单")],
      data: [
        F("to", "To", "收件人", "C. Ortiz, D. Nguyen, E. Chen, F. Patel"), F("from", "From", "发件人", "Moonleaf Tea, (408) •••-0192"),
        F("msg", "Message", "内容", "Hi, it's Moonleaf Tea. California requires a food handler card within 30 days of starting. The course takes about 2 hours: reply with a photo of your card when you're done. Thank you!"),
      ],
    },
  ],
  closed: [],
  audit: [
    { id: "x1", at: ago(12), actor: "agent", action: B("Checked status", "查看进度"), object: B("Business Tax Certificate", "营业税证书"), detail: B("sanjoseca.gov: still in review", "sanjoseca.gov：仍在审核中") },
    { id: "x2", at: ago(64), actor: "agent", action: B("Checked for rule changes", "检查法规变化"), object: B("San Jose and Santa Clara County", "圣何塞市与圣克拉拉县"), detail: B("1 change found: plan check worksheet (sample)", "发现 1 项变化：图纸审查计算表（示例）") },
    { id: "x3", at: ago(180), actor: "agent", action: B("Asked for approval", "请求批准"), object: B("Sign permit", "招牌许可"), detail: B("Fee $445", "费用 $445") },
    { id: "x4", at: ago(185), actor: "agent", action: B("Filled application", "填写申请"), object: B("Sign permit", "招牌许可"), detail: B("8 fields from storefront photos, lease and landlord letter", "根据门店照片、租约和房东函填写 8 项") },
    { id: "x5", at: ago(190), actor: "agent", action: B("Drew sign drawing", "绘制招牌图纸"), object: B("sign-drawing.pdf", "sign-drawing.pdf"), detail: B("From storefront photos", "根据门店照片") },
    { id: "x6", at: ago(1440 + 120), actor: "agency", who: B("CDTFA", "加州税费管理局"), action: B("Approved", "批准"), object: B("Seller's permit", "销售许可证") },
    { id: "x7", at: ago(2 * 1440 + 40), actor: "agent", action: B("Saved receipt", "保存收据"), object: B("business-tax-receipt.pdf", "business-tax-receipt.pdf") },
    { id: "x8", at: ago(2 * 1440 + 41), actor: "you", action: B("Paid the agency fee", "支付机构费用"), object: B("Business Tax Certificate", "营业税证书"), detail: B("On sanjoseca.gov, by the city's rate schedule plus the $4 state fee", "在 sanjoseca.gov 支付，按市税率表计算另加 4 美元州费用") },
    { id: "x9", at: ago(2 * 1440 + 42), actor: "agent", action: B("Submitted application", "提交申请"), object: B("Business Tax Certificate", "营业税证书"), detail: B("sanjoseca.gov", "sanjoseca.gov") },
    { id: "x10", at: ago(2 * 1440 + 45), actor: "you", action: B("Approved filing", "批准提交"), object: B("Business Tax Certificate", "营业税证书"), detail: B("Fee set by the city's rate schedule", "费用按市税率表计算") },
    { id: "x11", at: ago(5 * 1440), actor: "you", action: B("Uploaded", "上传"), object: B("food-handler-card-b-kim.pdf", "food-handler-card-b-kim.pdf") },
    { id: "x12", at: ago(6 * 1440 - 30), actor: "agent", action: B("Committed to memory", "存入记忆"), object: B("Business facts", "企业资料"), detail: B("Floor area 1,150 sq ft, lease term 5 years", "面积 1,150 平方英尺，租期 5 年") },
    { id: "x13", at: ago(6 * 1440 - 31), actor: "agent", action: B("Extracted data", "提取信息"), object: B("lease-agreement.pdf", "lease-agreement.pdf"), detail: B("Address, term, floor area, landlord", "地址、租期、面积、房东") },
    { id: "x14", at: ago(7 * 1440), actor: "agency", who: B("IRS", "美国国税局"), action: B("Issued", "签发"), object: B("Employer Identification Number", "雇主识别号码") },
    { id: "x15", at: ago(7 * 1440 + 5), actor: "you", action: B("Approved filing", "批准提交"), object: B("Employer Identification Number", "雇主识别号码") },
    { id: "x16", at: ago(8 * 1440), actor: "you", action: B("Created workspace", "创建工作区"), object: B("Moonleaf Tea, San Jose", "Moonleaf Tea，圣何塞") },
  ],
  facts: [
    { id: "f-name", group: "business", label: B("Legal name", "法定名称"), value: same(NAME), source: B("Articles of organization", "组织章程") },
    { id: "f-entity", group: "business", label: B("Entity", "实体类型"), value: B("California limited liability company", "加州有限责任公司"), source: B("Articles of organization", "组织章程") },
    { id: "f-ein", group: "business", label: B("EIN", "EIN"), value: same("••-•••4471"), source: B("IRS letter CP 575", "国税局 CP 575 函") },
    { id: "f-owner", group: "business", label: B("Owner", "所有人"), value: B("You, sole member", "您，唯一成员"), source: fromYou },
    { id: "f-addr", group: "location", label: B("Storefront", "门店"), value: same(ADDR), source: fromLease },
    { id: "f-area", group: "location", label: B("Floor area", "面积"), value: B("1,150 sq ft", "1,150 平方英尺"), source: fromLease },
    { id: "f-lease", group: "location", label: B("Lease", "租约"), value: B("5 years, starts Nov 1", "5 年，11 月 1 日起"), source: fromLease },
    { id: "f-open", group: "location", label: B("Target opening", "目标开业"), value: B("March 2027", "2027 年 3 月"), source: fromYou },
    { id: "f-sell", group: "operations", label: B("What you sell", "销售内容"), value: B("Milk tea, fruit tea, packaged snacks", "奶茶、果茶、预包装零食"), source: B("Menu", "菜单") },
    { id: "f-prep", group: "operations", label: B("Food prep", "食品制作"), value: B("Drinks made to order. No cooking", "饮品现做，不涉及烹饪"), source: B("Menu", "菜单") },
    { id: "f-staff", group: "operations", label: B("Staff", "员工"), value: B("6 (2 full time, 4 part time)", "6 人（2 名全职，4 名兼职）"), source: fromYou },
    { id: "f-sign", group: "operations", label: B("Signage", "招牌"), value: B("One lit wall sign, 8 × 2 ft", "一块发光墙面招牌，8 × 2 英尺"), source: fromPhotos },
    { id: "f-appr", group: "rules", label: B("Needs your approval", "需要您批准"), value: B("Every filing, payment and message", "每一次提交、付款和消息"), source: B("Always on", "始终开启"), locked: true },
    { id: "f-reach", group: "rules", label: B("Reach me by", "联系方式"), value: B("Email for updates, text for anything due this week", "更新用邮件，本周到期事项用短信"), source: fromYou },
  ],
  running: [
    { id: "r-btc", state: "searching", label: B("Watching San Jose for the Business Tax Certificate", "跟进圣何塞市营业税证书"), detail: B("Every 2 hours", "每 2 小时") },
    { id: "r-rules", state: "working", label: B("Watching rule changes in San Jose and Santa Clara County", "监测圣何塞市和圣克拉拉县的法规变化"), detail: B("Daily", "每天") },
    { id: "r-edd", state: "shaping", label: B("Finishing the employer registration", "完成雇主登记"), detail: B("Ready today", "今天可完成") },
  ],
  stores: SAMPLE_STORES,
  runLog: SAMPLE_RUNS,
  jobs: [
    // A request across both stores, split by Odelia into one job per store: Flushing's bot finished and passed the
    // reviewer; San Jose's bot is still at work. The job is done only when both parts are done and checked.
    { id: "job-ready", title: B("Get both stores ready for their next inspection", "让两家门店为下一次检查做好准备"), status: "running", children: ["job-ready-fl", "job-ready-sj"], started: ago(95), updated: ago(12), seat: 1, runs: ["local-ready"],
      steps: [
        { title: B("Flushing, Main St: done and checked", "法拉盛 Main St 店：完成并通过检查"), done: true, check: { jobs: ["job-ready-fl"] } },
        { title: B("San Jose, North First St: done and checked", "圣何塞 North First St 店：完成并通过检查"), done: false, check: { jobs: ["job-ready-sj"] } },
      ],
      done: [
        { text: B("Every store's part is done and checked by a separate reviewer", "每家门店的部分都已完成并通过独立检查"), ok: false, check: { jobs: ["job-ready-fl", "job-ready-sj"] } },
        { text: B("You got one summary covering every store", "您收到了涵盖每家门店的汇总") },
      ],
      checked: { at: ago(12), passed: 0, of: 2 } },
    { id: "job-ready-fl", parent: "job-ready", store: "flushing", title: B("Flushing, Main St: get ready for the next inspection", "法拉盛 Main St 店：为下一次检查做好准备"), status: "done", started: ago(94), updated: ago(31), seat: 1, runs: ["local-ready-fl"],
      steps: [
        { title: B("Walk the city's inspection checklist against the store", "对照市政府检查清单逐项核对门店"), done: true },
        { title: B("Note what last week's practice inspection found", "记下上周模拟检查发现的问题"), done: true },
        { title: B("Put Marco's certificate renewal on the calendar", "把 Marco 的证书续期加入日历"), done: true },
        { title: B("Hand the manager the list of fixes", "把整改清单交给店长"), done: true },
      ],
      done: [
        { text: B("Every item on the city's checklist is checked against the store", "市政府清单的每一项都已与门店核对"), ok: true, why: B("24 items checked; 1 fix noted: a thermometer for the reach-in", "已核对 24 项，记下 1 项整改：冷柜温度计") },
        { text: B("Marco's certificate renewal has a deadline before it expires", "Marco 的证书续期在到期前设有截止日期"), ok: true, why: B("Deadline set 5 days before it expires", "截止日期设在到期前 5 天") },
      ],
      checked: { at: ago(31), passed: 2, of: 2 } },
    { id: "job-ready-sj", parent: "job-ready", store: "sanjose", title: B("San Jose, North First St: get ready for the pre‑opening inspection", "圣何塞 North First St 店：为开业前检查做好准备"), status: "running", started: ago(94), updated: ago(12), seat: 1, runs: ["local-ready-sj"],
      steps: [
        { title: B("Read the county's pre-opening inspection guide", "阅读县政府开业前检查指南"), done: true },
        { title: B("Match it against the plan check and the build-out", "与图纸审查和装修进度逐项对照"), done: true },
        { title: B("List what the contractor still has to finish", "列出承包商尚需完成的事项"), done: false },
        { title: B("Book the inspection once the plan check is approved", "图纸审查获批后预约检查"), done: false },
      ],
      done: [
        { text: B("The county's pre-opening checklist is matched to the store", "县政府开业前检查清单已与门店逐项对照") },
        { text: B("The contractor's open items are listed with dates", "承包商未完成事项已列出并附日期") },
      ] },
    { id: "job-plan", title: B("File the plan check with Santa Clara County", "向圣克拉拉县提交图纸审查"), status: "waiting", apps: ["plancheck"], started: ago(60 * 26), updated: ago(60 * 3),
      steps: [
        { title: B("Find the county's plan check form", "找到县政府的图纸审查表"), done: true },
        { title: B("Fill it from your business facts", "根据企业信息填写"), done: true },
        { title: B("Write the menu and operations narrative", "撰写菜单与运营说明"), done: true },
        { title: B("Get the floor plan and equipment list", "取得平面图和设备清单"), done: false, check: { app: "plancheck", items: ["fp", "eq"] } },
        { title: B("Put it up for your approval with the $1,385 fee", "连同 $1,385 费用提交给您批准"), done: false, check: { app: "plancheck", items: ["fp", "eq"], approval: "a-plan" } },
        { title: B("File it with the county once you approve", "您批准后向县政府提交"), done: false, check: { closed: "a-plan" } },
      ],
      waiting: B("Your floor plan and equipment list. Upload them on the plan check, or ask your contractor to email them.", "您的平面图和设备清单。可在图纸审查中上传，或请承包商通过邮件发送。"),
      done: [
        { text: B("Every line of the county's plan check form is filled", "县政府图纸审查表每一行都已填写"), ok: true, why: B("All 18 lines have a value", "18 行均已填写") },
        { text: B("The menu and operations narrative is in Documents", "菜单与运营说明已存入文件"), ok: true, why: B("menu.pdf and finish-schedule.xlsx are attached", "已附 menu.pdf 与 finish-schedule.xlsx") },
        { text: B("The floor plan and equipment list are attached", "已附平面图和设备清单"), ok: false, why: B("Neither is in Documents yet", "文件中还没有这两份"), check: { app: "plancheck", items: ["fp", "eq"] } },
        { text: B("You approved the filing with the $1,385 fee", "您已批准申请及 $1,385 费用"), ok: false, why: B("Not put up for approval yet", "尚未提交批准"), check: { closed: "a-plan" } },
      ],
      checked: { at: ago(60 * 3), passed: 2, of: 4 }, files: ["d-finish", "d-menu"], seat: 2, runs: ["local-plan-1", "local-plan-2"],
      handoffs: [{ at: ago(60 * 20), seat: 1, note: "Filled all 18 lines of the county form from the business facts and wrote the operations narrative (finish-schedule.xlsx). Next: the floor plan and equipment list from the owner or the contractor, then put it up for approval with the $1,385 fee. Reuse menu.pdf; don't redraw the narrative." }] },
    { id: "job-cards", title: B("Get San Jose's staff their food handler cards", "为圣何塞门店员工办理食品从业人员卡"), status: "running", started: ago(45), updated: ago(6),
      steps: [
        { title: B("Check which staff still need a card", "核对还缺证的员工"), done: true },
        { title: B("Write the text with the approved course link", "写好附有认可课程链接的短信"), done: true },
        { title: B("Send it once you approve", "您批准后发送"), done: false, check: { closed: "a-staff" } },
        { title: B("Add each card to the store as it comes in", "收到后逐张加入门店"), done: false, check: { app: "handler", items: ["s3", "s4", "s5", "s6"] } },
      ],
      done: [
        { text: B("The 4 staff without a card were texted the approved course", "已向 4 名缺证员工发送认可课程短信"), check: { closed: "a-staff" } },
        { text: B("All 6 staff have a valid card on file", "6 名员工的有效证书均已存档"), check: { app: "handler", items: ["s1", "s2", "s3", "s4", "s5", "s6"] } },
      ] },
    { id: "job-map", title: B("Map every permit for the San Jose store", "梳理圣何塞门店的全部许可"), status: "done", started: ago(60 * 24 * 9), updated: ago(60 * 24 * 9 - 7),
      steps: [
        { title: B("Add the store", "添加门店"), done: true },
        { title: B("Find the official forms for San José and Santa Clara County", "找到圣何塞市和圣克拉拉县的官方表格"), done: true },
        { title: B("Prepare 10 applications", "准备 10 项申请"), done: true },
        { title: B("Fill each from your business facts", "根据企业信息逐项填写"), done: true },
        { title: B("Add the opening deadlines", "添加开业相关截止日期"), done: true },
      ],
      done: [
        { text: B("The store has every permit it needs listed", "门店所需许可已全部列出"), ok: true, why: B("10 applications on the store", "门店上有 10 项申请") },
        { text: B("Each application is filled from the business facts", "每项申请都已根据企业信息填写"), ok: true, why: B("No empty lines left that the facts answer", "企业信息能回答的行均已填写") },
        { text: B("Every opening deadline is on the calendar", "所有开业截止日期都已加入日历"), ok: true, why: B("6 deadlines added", "已添加 6 个截止日期") },
      ],
      checked: { at: ago(60 * 24 * 9 - 8), passed: 3, of: 3 } },
  ],
  routines: [
    { id: "rt-filings", title: B("Check every filing that's with an agency", "检查在审的每项申请"), prompt: "Check the status of every application that's with an agency on that agency's own lookup page. Say only what changed; if nothing did, reply exactly: No changes.", every: "weekly", day: 1, from: inDays(-30), last: inDays(-4), created: ago(60 * 24 * 30) },
    { id: "rt-certs", title: B("Staff certificates at Flushing", "法拉盛门店员工证书"), prompt: "Check every staff certificate at the Flushing store and draft a reminder text for each one that expires in the next 60 days.", every: "monthly", day: 1, from: inDays(-30), last: inDays(-15), created: ago(60 * 24 * 30) },
    // paused by the owner: Tasks lists it under Scheduled, Not running, with the day it last ran
    { id: "rt-hq", title: B("Send headquarters the monthly store report", "向总部发送每月门店报告"), prompt: "Write this month's status report for headquarters: each store's stage, what was filed, what is with an agency and what is due next month. Draft it for my approval; send nothing.", every: "monthly", day: 5, from: inDays(-70), paused: true, last: inDays(-41), created: ago(60 * 24 * 70) },
  ],
  connections: [
    { id: "c-irs", name: B("IRS", "美国国税局"), level: "federal", state: "connected", detail: B("EIN on file", "EIN 已存档") },
    { id: "c-cdtfa", name: B("CDTFA online services", "加州税费管理局在线服务"), level: "state", state: "connected", detail: B("Seller's permit account", "销售许可证账户") },
    { id: "c-edd", name: B("EDD e-Services for Business", "加州就业发展局企业在线服务"), level: "state", state: "connected", detail: B("For the employer registration", "用于雇主登记") },
    { id: "c-sos", name: B("California bizfile Online", "加州 bizfile 在线服务"), level: "state", state: "connected", detail: B("Statements of Information", "信息声明") },
    { id: "c-county", name: B("Santa Clara County Environmental Health", "圣克拉拉县环境卫生局"), level: "county", state: "connected", detail: B("Plan check and health permits", "图纸审查与卫生许可") },
    { id: "c-city", name: B("City of San Jose permits", "圣何塞市许可证服务"), level: "city", state: "connected", detail: B("Business tax, building and sign permits", "营业税、建筑与招牌许可") },
    { id: "c-fire", name: B("San Jose Fire Department", "圣何塞消防局"), level: "city", state: "missing", detail: B("Connect so Placetta can book the inspection", "连接后快哉即可预约检查") },
  ],
}))();

export const SUGGESTIONS: Bi[] = [
  B("File everything that's ready", "把能提交的都提交"),
  B("What's blocking opening?", "什么在拖慢开业？"),
  B("Add a second shop in Fremont", "在弗里蒙特开第二家店"),
];
/** With a live agent: tasks it does end to end. */
export const LIVE_SUGGESTIONS: Bi[] = [
  B("Where does everything stand, and what's next?", "现在各项进展如何，下一步是什么？"),
  B("Review my documents and set up renewal reminders", "审阅我的文件并设置续期提醒"),
  B("Draft the letter asking the landlord for consent", "起草请房东出具同意书的信"),
  B("Check my email for agency replies", "查看邮件中机构的回复"),
];

/* ------------------------- license matcher ------------------------- */

/** A row in Find licenses (src/plan/find.ts): id is the forms library's form (or the plan row's id); abstain, a row that
 *  claims nothing and names who to ask. */
export type LicenseHit = { id?: string; name: Bi; agency: Bi; level: Level; fee: Bi; est: Bi; source: { label: string; url: string; quote?: string; checked?: string }; have?: string; carry?: boolean; abstain?: boolean };


/* Dec 5: MATCH_SJ, MATCH_FREMONT and genericMatch were the sample's licence lists (a San José list that carried a
   Flushing sign permit, and one US template for every place on earth). Every surface now lists the forms library's
   rows for the place instead (src/plan/find.ts). */
