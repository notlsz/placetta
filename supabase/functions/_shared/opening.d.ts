// Types for opening.js (bundled from src/smart.ts by scripts/build-agent.mjs). Kept by hand: what the monitor uses.
type Bi = { en: string; zh: string };
export type OpeningPath = {
  verdict: "on_track" | "tight" | "late" | "no_date" | "not_mapped" | "open";
  landing: string | null; slack: number | null;
  blocker?: { app: string; name: Bi; status: string; on: "you" | "odelia" | "team" | "agency" | "someone_else"; why: Bi };
  guessed: number;
  basis: { measured: number; published: number; guessed: number };
};
export declare function openingPath(s: Record<string, unknown>, w: Record<string, unknown>, today: string, ev?: { submitted?: Record<string, string>; stats?: { form: string; n: number; median_days: number; p90_days: number; rejected_pct: number }[] }): OpeningPath;
export declare function openingLine(p: OpeningPath): Bi | null;
/** The week's line for a business without the store plan (src/week.ts). */
export declare function weekSay(w: Record<string, unknown>, today: string): { title: Bi; body: Bi; week: string } | null;
export declare function normalizeState(name: string, s: Record<string, unknown>): Record<string, unknown> & { stores?: Record<string, unknown>[] };
export declare function publishedDays(takes?: Bi): number | null;
export type Routine = { id: string; title: Bi; prompt: string; every: "daily" | "weekly" | "monthly"; day?: number; from: string; paused?: boolean; last?: string; created: string };
export declare function runsOn(r: Routine, day: string): boolean;
/** A filing as the filings table has it (src/finish.ts FilingRow), newest first by approval. */
export type FilingRow = { app_id: string; status: string; confirmation_number?: string | null; receipt_path?: string | null; submitted_at?: string | null; decided_at?: string | null; channel?: string | null; note?: string | null; payment_url?: string | null; customer_paid_at?: string | null };
type Ws = Record<string, unknown>;
export declare function stampFilings<W extends Ws>(w: W, rows: FilingRow[]): W;
export declare function finishWork<W extends Ws>(w: W, now?: string): W;
/** Jobs Odelia stopped partway and picks back up on her own, with the prompt that carries on. */
export declare function resumable(w: Ws, now?: number, lang?: "en" | "zh"): { job: string; prompt: string; title: Bi }[];
export declare const MAX_RESUMES: number;
/** The morning digest's line about the approvals waiting, and how many share one tap. */
export declare function approvalsLine(w: Ws, today: string, o: { account: boolean; filings: boolean }): { title: Bi; body: Bi } | null;
/** What can be approved together (src/today.ts). */
export declare function oneTap(w: Ws, today: string, o: { account: boolean; filings: boolean }): { ids: string[]; solo: { id: string; why: Bi }[] };
/** What waits on the owner, told once and reminded rarely (src/notice.ts). */
export declare function noticeKey(keys: string[]): string;
export declare function reminderNo(first: string, today: string): number;
export declare function standingNotice(needs: { key: string; title: Bi }[], started: { title: Bi }[], today: string, o?: { first?: string | null; reminded?: number; oneTap?: number; news?: string[]; mixed?: boolean }): { dedupe: string; title: Bi; body: Bi & { keys?: string[] } } | null;
export declare function textedRows(updates: { body?: unknown; created_at: string }[], sent: { approval_id?: string | null; user_id?: string | null; sent_at?: string | null; note?: string | null }[]): { body?: unknown; created_at: string }[];
export declare function toldOf(rows: { body?: unknown; created_at: string }[], keys: string[], today: string, exact?: { first: string | null; reminded: number }): { first: string | null; reminded: number; news?: string[]; mixed?: boolean };
export declare function toldBefore(rows: { body?: Bi | null; created_at: string }[], titles: string[]): { first: string; last: string } | null;
export declare const REMIND_AFTER: number[];
export declare const REMIND_EVERY: number;
export declare function overdue(submittedAt: string | null | undefined, agencyDays: number | null, today: string): { waited: number; usual: number } | null;
/** Appeals (src/appeals): the playbook for a denied application at an address, and its deadline. */
export type AppealRule = { days: number | null; unit: "calendar" | "business" | "months"; from: "decision" | "day_after"; trigger: Bi; says: string; section: string; verified: { on: string; source: string } | null; roll?: boolean; holidays?: "core" | "TX" | "NY"; atLeast?: boolean; cutoff?: string; mail?: { days: number; says: string; section: string; verified: { on: string; source: string } | null }; check?: string[] };
export type AppealPlaybook = { id: string; name: Bi; body: Bi; tz: string; deadline: AppealRule; counsel: { advised: boolean; why: Bi }; sources: string[] };
export declare function appealFor(app: { name?: Bi; agency?: Bi }, address: string, said?: string): AppealPlaybook | null;
export declare function deadlineFor(rule: AppealRule, decided: string, tz: string, opts?: { served?: "mail" | "hand" | "email" | "unknown" }): { date: string; legal: string; days: number; unit: string; counted: string; verified: boolean; tz: string; rule: string; section: string; trigger: string; atLeast: boolean; cutoff?: string; mailed?: number } | null;
export declare function daysLeft(date: string, today: string): number;
export declare const NOT_A_LAW_FIRM: Bi;
/** Who handles each playbook (src/appeals TIERS): the route, why, the source's own words and the page. */
export declare const TIERS: Record<string, { route: "self_serve" | "self_serve_review" | "attorney"; why: Bi; says: string; source: string }>;
/** Odelia goes first (src/initiative.ts). */
export type Holder = "landlord" | "builder" | "insurer" | "staff" | "owner" | "odelia";
export type Contact = { name: string; role?: string; email?: string; phone?: string };
export type ChaseLog = Record<string, { n: number; last: string; to?: string; replied?: boolean }>;
export type Chase = { kind: "chase"; key: string; app: string; appName: Bi; item: string; label: Bi; holder: Holder; to: Contact; ask: number; since?: string; critical: boolean; title: Bi; due?: string; what?: Bi; whatEs?: string; lang?: "en" | "zh" | "es" };
export type RenewalPrep = { kind: "renewal"; key: string; deadline: string; app?: string; name: Bi; date: string; days: number; title: Bi };
/** A step whose earlier steps are done and whose answers are all in: carried on to the owner's approval, claimed per week. */
export type Unblocked = { kind: "unblocked"; key: string; app: string; name: Bi; after: Bi[]; date: string; title: Bi };
export type Move = Chase | RenewalPrep | Unblocked;
export type Need = { key: string; why: "signature" | "payment" | "approval" | "document" | "contact" | "no_answer" | "code" | "late"; title: Bi; app?: string };
export type Morning = { moves: Move[]; needs: Need[] };
export declare function morning(w: Ws, today: string, o: { contacts: Contact[]; chased?: ChaseLog; filings?: { app_id: string; status: string; agent_state?: string | null }[]; maxChases?: number; maxPreps?: number; maxNext?: number }): Morning;
export declare function morningUpdate(m: Morning, started?: Move[]): { title: Bi; body: Bi } | null;
export declare function contactsOf(books: unknown[]): Contact[];
export declare function chaseMail(c: Chase, business: string, token: string, lang?: "en" | "zh" | "es"): { subject: string; text: string };
export declare function newToken(rand?: () => number): string;
export declare function weekday(day: string): boolean;
export declare const MAX_ASKS: number;
export declare const REF_RE: RegExp;
/** The staff-credential lists the weekly team read may fill by itself (src/staffRoster.ts): empty under Ask me first or
 *  Plan first, without a staff list, or where Never rules cover them all. */
export declare function teamLists(w: Record<string, unknown>): string[];
/** The location apps a workspace's week read is due for (src/placesOnConnect.ts placesDue, item 113). */
export declare function placesDue(w: Record<string, unknown>, connected: string[], today?: string): string[];
/** Whether the read may change anything with nobody in the app: not under Ask me first or Plan first. */
export declare function placesUnattended(w: Record<string, unknown>): boolean;
export declare const PLACE_APPS: readonly string[];
/** Loads the open places database from the site (src/geo/gazetteer.ts); false when it can't be fetched in time. */
export declare function preloadGazetteer(url?: string, ms?: number): Promise<boolean>;
/** Sentinel (src/sentinel.ts): every application, filled form, filing and permit checked again. */
export type SentinelFinding = { id: string; item: { kind: "app" | "store"; id: string }; stage: "before" | "filled" | "pending" | "done" | "store"; severity: "error" | "warn"; kind: string; title: Bi; note: Bi; field?: string; fix?: Bi; holds: boolean };
export declare function review(w: Ws, today: string): SentinelFinding[];
export declare function sweepPlan(wsId: string, found: SentinelFinding[], open: { finding_id: string }[], at: string): {
  rows: { workspace_id: string; finding_id: string; item_kind: "app" | "store"; item_id: string; stage: string; severity: "error" | "warn"; kind: string; title: Bi; note: Bi; fix: Bi | null; holds: boolean; last_seen: string }[];
  cleared: string[];
  notify: { workspace_id: string; kind: "agent"; title: Bi; body: Bi; app_id: string | null; dedupe: string }[];
};
