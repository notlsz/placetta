// Types for agent.js (the agent's core, bundled from src/ by scripts/build-agent.mjs). Kept by hand: the shapes the
// function relies on. The source of truth is src/core.ts, src/live.ts and src/serverRun.ts.
export type Bi = { en: string; zh: string };
/** A step, or a moment of the replay (src/core.ts Step, src/replay.ts): when, which bot, which job, and what happened. */
export type Step = { state: string; label: Bi; tool?: string; at?: string; bot?: string; job?: string; kind?: string; [k: string]: unknown };
export type Reply = { text: Bi[]; approvals?: string[]; apps?: string[]; files?: string[]; sources?: { title: string; url: string }[]; forms?: FilledNote[]; [k: string]: unknown };
export type Audit = { id: string; at: string; actor: "you" | "agent" | "agency" | "team" | "placetta"; action: Bi; object: Bi; detail?: Bi };
export type Workspace = { audit: Audit[]; meta?: { city?: string; region?: string; what?: string; entity?: string }; [k: string]: unknown };
export type Turn = { role: "user" | "assistant"; content: string };
export type RunState = { messages: { role: string; content: unknown }[]; rounds: number; plainSms?: boolean; spent?: number; events?: number[]; toolCalls?: number; toolErrors?: number; trace?: unknown[]; half?: { turn: { type: string }[]; done: Record<string, unknown>; ending?: boolean }; [k: string]: unknown };
export type Block = { type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown>; citations?: { url?: string; title?: string }[] };
/** What a model call is for; the server routes each role to its own model (../_shared/llm.ts). */
export type Role = "plan" | "review" | "extract" | "translate" | "draft" | "short" | "watch" | "deep" | "appeal";
export type Send = (body: Record<string, unknown>, deep: boolean, role?: Role, onText?: (text: string) => void) => Promise<{ content: Block[]; stop_reason: string }>;
export type Services = {
  filings(): { app_id: string; status: string; confirmation_number: string | null; submitted_at: string | null; updated_at: string; note: string | null; payment_url: string | null; agent_state?: string | null; channel?: string | null; agent_log?: { en: string; zh: string; kind: string }[];
    receipt_path?: string | null; decided_at?: string | null; customer_paid_at?: string | null }[];
  connected(): string[];
  integration<T>(action: string, body: Record<string, unknown>): Promise<T>;
  saveFile(file: File, appId?: string): Promise<{ path: string }>;
  readFile(path: string): Promise<Blob>;
  me?: string;
  setting?(key: string, value: string): string;
  network?(keys: string[]): Promise<Lesson[]>;
  leads?(keys: string[]): Promise<Lesson[]>;
  /** Connected apps' tools (src/mcp.ts McpTool), from integrations mcp_tools. */
  mcpTools?(): Promise<Record<string, unknown>[]>;
  /** Store bots (split_job): start one run per store job; which started now and which wait their turn. */
  split?(o: { parent: string; children: { job: string; store: string; title: Bi; prompt: string }[] }): Promise<{ started: string[]; queued: string[] }>;
  /** An agency's PDF by its file name, for filling it on the server (src/forms/fill.ts); null to use the bundle's own. */
  formPdf?(file: string): Promise<Uint8Array | null>;
  /** An agency's own PDF of an official form by its link (src/live.ts get_official_form); government hosts only. */
  officialPdf?(url: string): Promise<Uint8Array | null>;
  /** An agency's form Placetta has no box map for, by the forms function (../forms/room.ts): the labels an earlier copy
   *  was read with, the form worked out from its template, and what a finished copy teaches. null when unreachable. */
  formRoom?(action: "words" | "work_out" | "learn", o: Record<string, unknown>): Promise<Record<string, unknown> | null>;
  licensePages?(file: string): Promise<PageShard | null>;
  /** Team review: the workspace's comments, for read_comments (src/live.ts AgentComment). */
  comments?(item?: { kind: "app" | "doc" | "job"; id: string }): Promise<{ id: string; item: { kind: "app" | "doc" | "job"; id: string }; by: string; hq: boolean; text: string; at: string; resolved: boolean }[]>;
  /** A Placetta specialist (src/escalate.ts, ask_specialist): opens a review for the team; when they answer by. */
  specialist?(o: { app: string; title: Bi; note: string; reason: string; job?: string }): Promise<{ due_at: string; open?: boolean }>;
  /** A tutorial video the person sent (src/live.ts study_tutorial): a YouTube link, or a stored recording's path in this
   *  workspace, watched by Gemini (../_shared/video.ts). available false, with why, when it can't be watched. */
  /** The open web (src/webTools.ts read_web, use_browser): the browse function. */
  browse?(body: Record<string, unknown>): Promise<Record<string, unknown>>;
  /** What a country's own government says (src/world/facts.ts). */
  world?(cc: string): Promise<{ cc: string; topic: string; say_en: string; say_zh: string; quote: string; url: string; agency_en: string; agency_zh: string; read_at: string }[]>;
  watchVideo?(o: { url?: string; path?: string; mime?: string; focus: string }): Promise<{ available: boolean; text?: string; why?: string }>;
  /** The stores' own days of sales (run_days) and the weather over one, for tomorrow_at_store (src/run/own.ts). */
  days?(): Promise<{ store_id: string; day: string; kind: "sales" | "door"; n: number; unit: "guests" | "orders" | "sales"; hours: number[] | null; items: Record<string, number>; source: string; cur?: string | null }[]>;
  sky?(address: string): Promise<{ ahead: Record<string, { hi: number; rain: number; cloud?: number }>; behind: Record<string, { hi: number; rain: number }>; from?: string[] } | null>;
  /** Odelia Network: the businesses connected with this one (src/live.ts OdeliaPeer). */
  peers?(): Promise<{ link_id: string; name: string; since: string; sharing: boolean; plan: { stores: unknown[] } | null; plan_at: string | null;
    asked: { body: string; status: string; reply: string; at: string }[]; asks_in: { body: string; status: string; reply: string; at: string }[] }[]>;
};
/** What a store's bot came back with, for the run that split the work. */
export type ChildResult = { job: string; store: string; status: string; reply: string };
export declare function normalizeState(name: string, s: Record<string, unknown>): Workspace;
/** A filing as the filings table has it (src/finish.ts FilingRow), newest first by approval. */
export type FilingRow = { app_id: string; status: string; confirmation_number?: string | null; receipt_path?: string | null; submitted_at?: string | null; decided_at?: string | null; channel?: string | null; note?: string | null; payment_url?: string | null; customer_paid_at?: string | null };
/** Each application's latest filing onto it, as the record the proof loop reads; the same workspace when nothing changed. */
export declare function stampFilings(w: Workspace, rows: FilingRow[]): Workspace;
/** Renewals for what the agencies approved, every open job against its proof, and the report on each job just done;
 *  the same workspace when nothing changed. */
export declare function finishWork(w: Workspace, now?: string): Workspace;
/** A row of the documents table, and the workspace with every stored file laid over its Documents (src/storedDocs.ts). */
export type StoredRow = { id: string; app_id: string | null; filing_id: string | null; name: string; path: string; size: number; source: string; created_at: string; kind?: string | null };
export declare const STORED_COLS: string;
export declare function withStored(w: Workspace, rows: StoredRow[]): Workspace;
export declare function stripState(w: Workspace): Record<string, unknown>;
export declare function startState(history: Turn[], prompt: string): RunState;
export declare function runRounds(o: {
  state: RunState; ws: () => Workspace; apply: (p: (w: Workspace) => Workspace) => void; step: (s: Step) => void; draft?: (text: string) => void;
  send: Send; lang: "en" | "zh"; deep: boolean; account: boolean; svc?: Services; files?: Map<string, File>; signal: AbortSignal; until: number; tired?: () => boolean; savable?: (state: RunState) => void;
  round?: (state: RunState) => Promise<void>;
  research?: boolean; maxRounds?: number; maxTokens?: number;
  channel?: Channel;
  /** Who asked from outside the app (their number or address), shown on a change card for a business fact. */
  sender?: string;
  /** The main loop's role: plan (default), short for a text, call or chat bot, watch for background checks. */
  role?: Role;
  /** Whose memory the run reads: the person who asked. */
  me?: string;
  /** The run's id: the jobs it works link to it, for their replay. */
  runId?: string;
  /** A store's bot: the store's job and the store it works. */
  child?: { job: string; store: string };
  /** The stores' bots this run started: how many are still open, and what each came back with. */
  family?: { pending(): Promise<number>; results(): Promise<ChildResult[]> };
  /** Business rules (src/businessRules.ts): a message a rule asks to deliver, through the business's own channels. */
  notify?: (n: Notice) => void;
  /** Who the run acts for (src/security/policy.ts): the person and their role now, or the system. */
  actor?: Actor;
  /** The workspace's id: a tool call naming another workspace or its files is refused. */
  workspaceId?: string;
  /** Each tool call: actor, role, a hash of the input and the decision. */
  log?: (e: ToolLog) => void;
  /** The optional model check for untrusted text in the grey zone. */
  classify?: (text: string) => Promise<boolean>;
  /** Agent memory (src/odeliaMemory/context.ts RunMemory). */
  memory?: RunMemory;
  /** How tools are offered (src/serverRun.ts): by intent unless "stable" (every own group every time); false, all. */
  toolLoading?: boolean | "intent" | "stable";
}): Promise<{ reply: Reply } | { paused: RunState } | { waiting: RunState; reply?: Reply }>;

// Agent memory (src/odeliaMemory/)
export type MemSettings = { enabled: boolean; suggest: boolean; allowLast4: boolean; cap: number; referenceMemories?: boolean; referenceChats?: boolean };
export type AgentMemory = { settings: MemSettings; items: Record<string, unknown>[]; briefs: Record<string, unknown>[]; conflicts: Record<string, unknown>[] };
export type PastRun = { id: string; prompt: string; reply?: string; at: string };
export type RunMemory = { memory: AgentMemory; me?: string; temporary?: boolean; past?: (q: string) => Promise<PastRun[]> | PastRun[]; names?: Record<string, string>; processors?: Record<string, unknown> | false };
/** What a run left for memory, in its state (RunState.mem). */
export type RunMemoryOut = { suggested: unknown[]; remembered: unknown[]; forget: string[]; proposals: unknown[]; flushed: string[]; command?: "remember" | "forget"; note?: string };
/** The prompt cache over a run (RunState.cache). */
export type CacheStats = { calls: number; hits: number; input: number; read: number; write: number; output: number; prefix?: string; prefixChanged?: number };
export type MemoryRow = Record<string, unknown> & { id: string };
export type MemoryDb = {
  settings(): Promise<{ enabled: boolean; suggest: boolean; allow_last4: boolean; cap: number } | null>;
  person?(userId: string): Promise<{ reference_memories: boolean; reference_chats: boolean } | null>;
  items(): Promise<MemoryRow[]>;
  briefs(): Promise<Record<string, unknown>[]>;
  proposals(): Promise<Record<string, unknown>[]>;
  conflicts(): Promise<Record<string, unknown>[]>;
  insert(rows: MemoryRow[]): Promise<void>;
  touch(id: string, seen: number, lastSeen: string): Promise<void>;
  remove(ids: string[]): Promise<void>;
  close(id: string, validTo: string, supersededBy: string): Promise<void>;
  propose(rows: Record<string, unknown>[]): Promise<void>;
  conflict(rows: Record<string, unknown>[]): Promise<void>;
};
export declare const MEMORY_COLS: string;
export declare const MEMORY_COLS_V2: string;
/** Who a run's answer reaches: the asker's role, and whether it goes to a thread other people read. */
export type Audience = { role?: string; shared?: boolean };
export declare function loadMemory(db: MemoryDb, me?: string, a?: Audience): Promise<AgentMemory>;
export declare function saveRun(db: MemoryDb, o: { ws: string; memory: AgentMemory; out: RunMemoryOut; w: Workspace; now: string;
  run: { id: string; prompt: string; channel?: string | null; created_by?: string | null; no_memory?: boolean; store?: string | null };
  reply: string; messages: { role: string; content: unknown }[]; role?: string; ask?: (prompt: string) => Promise<string> }): Promise<Record<string, number>>;
/** What a business rule asks the server to tell someone (src/businessRules.ts). */
export type Notice = { rule: string; key: string; via: "email" | "text" | "slack" | "lark" | "wechat"; to?: string; text: Bi };
export type Channel = "app" | "sms" | "voice" | "email" | "slack" | "lark" | "wechat" | "teams" | "telegram";
export declare function channelHint(channel: Channel | undefined, plainSms?: boolean): string;

// The network (src/learning.ts)
export type Lesson = { id: string; kind: "place" | "agency" | "form" | "pitfall" | "fix"; key: string; text: Bi; source_url?: string | null; businesses: number; confirms: number; contradicts: number; wins: number; losses: number };
export type NewLesson = { kind: Lesson["kind"]; key: string; text: Bi; source_url?: string; official: boolean };
export type Evidence = { jobs: unknown[]; learned_here: unknown[]; applications: unknown[]; official_sources: unknown[]; answer: string };
export declare const DISTILL_SYSTEM: string;
export declare function distillPrompt(evidence: unknown, existing: Lesson[], keys: string[]): string;
export declare function parseDistill(text: string, o: { keys: string[]; existing: string[]; w?: Workspace; max?: number }): { confirm: string[]; contradict: string[]; fresh: NewLesson[] };
export declare function lessonKeys(w: Workspace): string[];
/** Each agency sentence a licence skill read today, as a registry proposal for the network (src/licenses/propose.ts). */
export declare function proposalsToday(w: Workspace): NewLesson[];
/** A proposal sent as the one already in the network with the same place, page and sentence, so a second business's read counts on it. */
export declare function asEarlierRead(n: NewLesson, earlier: Pick<Lesson, "key" | "text" | "source_url" | "businesses">[]): NewLesson;
/** The proposals a run's own page reads found no longer saying their sentence, by id (src/licenses/leadCheck.ts). */
export declare function goneIds(reads: { keys: string[]; page: string; page_said: string; gone: boolean }[], proposals: Pick<Lesson, "id" | "key" | "source_url" | "text">[]): string[];
export declare function lessonsBrief(ls: Lesson[], lang: "en" | "zh"): string;
/** Her own slips a later call fixed, as live lessons for their forms and tools (src/selfLearn.ts). */
export declare function fixLessons(fixes: unknown[]): NewLesson[];
/** Reinforcement: the fix lessons a run started from, won (their slip didn't recur) or lost (it did). */
export declare function lessonVerdicts(s: unknown, inPlay: { id: string; key: string; text: string }[]): { wins: string[]; losses: string[] };
export declare function runEvidence(w: Workspace, o: { started: string; reply: string; sources: { url: string; title?: string }[]; asked?: string }): Evidence;
export declare function worthLearning(ev: Evidence): boolean;
export declare function filingEvidence(f: { title?: Bi | null; agency?: Bi | null; status: string; note?: string | null; days?: number | null; form?: string | null }): unknown;
export declare function rank(ls: Lesson[]): Lesson[];
export declare function agencyKey(agency: string): string;

// Memory that acts (src/recall.ts)
export type Recall = { id: string; kind: "preference" | "person" | "constraint" | "date" | "vendor"; text: Bi; source: string; at: string; status: "saved" | "suggested"; via?: string; [k: string]: unknown };
export type MemoryBook = { settings: { searchChats: boolean; generate: boolean; sensitive: boolean }; files: unknown[]; items?: Recall[] };
export declare function recallFrom(said: string, o: { ask?: (prompt: string) => Promise<unknown>; today?: string; at?: string; prior?: string; via?: string; book?: MemoryBook }): Promise<Recall[]>;
export declare function keepRecall(me: string, items: Recall[], today?: string): (w: Workspace) => Workspace;
export declare function chipsOf(items: Recall[]): { id: string; text: Bi; suggested?: boolean }[];

// What Odelia did this month (src/monthly.ts)
export type MetricItem = { id: string; title: Bi; at?: string | null; date?: string; status?: string };
export type MonthMetrics = { month: string; plan_ms: number | null; plan_at: string | null; plan_apps: number | null; runs: { id: string; prompt: string; created_at: string; first_ms: number | null; done_ms: number | null }[];
  median_first_ms: number | null; median_done_ms: number | null; mapped: MetricItem[]; filled: MetricItem[]; waiting: MetricItem[]; submitted: MetricItem[]; approved: MetricItem[]; renewals: MetricItem[] };
export declare function monthMetrics(w: Workspace, o: { today: string; runs?: { id: string; prompt: string; created_at: string; first_text_at?: string | null; done_at?: string | null; status?: string }[]; filings?: { id: string; app_id: string; title: Bi; status: string; submitted_at: string | null; decided_at: string | null }[] }): MonthMetrics;

// The agencies' own forms (src/forms/fill.ts, readback.ts, versions.ts)
export type Field = { id: string; label: Bi; value: string; from?: Bi; quote?: string };
export type LoadPdf = (file: string) => Promise<Uint8Array | null>;
export type Wrote = { kind: "text" | "check" | "radio" | "choice" | "draw"; id: string | null; ok?: boolean; name?: string; v?: string; at?: { page: number; x: number; y: number; w?: number; size?: number } };
export type Filled = { pdf: Uint8Array; wrote: Wrote[]; values: Record<string, string>; skipped: string[] };
export type ReadBack = { ok: boolean; checked: number; issues: { id: string; kind: "missing" | "wrong" | "overflow" | "characters" | "secret"; want: string; got?: string }[] };
/** A filled form a reply hands back (src/core.ts FilledNote). */
export type FilledNote = { app: string; form: string; title: Bi; version: number; changed: number; filled: number; doc?: string; path?: string; ok: boolean; problem?: Bi; link?: string };
export declare const appPdf: LoadPdf;
export declare function pdfFile(formId: string): string | null;
export declare function fillForm(formId: string, fields: Field[], load?: LoadPdf): Promise<Filled | null>;
export declare function readBack(formId: string, f: Filled): Promise<ReadBack>;
export declare function answersHash(a: { fields: Field[] }): string;

// Autopilot (src/autopilotFile.ts): cards a run marked, filed under the owner's standing authorization
export type AutofileRow = { grant: string; app_id: string; title: Bi; agency: Bi; portal_url: string | null; fee: number; payload: Record<string, unknown>; store: string; form: string };
export type AutofileIO = {
  loadPdf: LoadPdf;
  signature(grant: string): Promise<string | null>;
  upload(appId: string, name: string, bytes: Uint8Array): Promise<string>;
  file(row: AutofileRow): Promise<string>;
  start(filingId: string): Promise<void>;
};
export declare function autofileAll(w: Workspace, io: AutofileIO, now: string): Promise<{ patches: ((w: Workspace) => Workspace)[]; filed: string[]; kept: { app: string; why: Bi }[] }>;

// Approving a filing by text (src/textApprove.ts)
export type TextFileRow = { app_id: string; approval: string; title: Bi; agency: Bi; portal_url: string | null; fee: number; payload: Record<string, unknown> };
export type TextFileResult = { result: "filed"; id: string } | { result: "waiting" } | { result: "refused"; why: string };
export type TextApproveIO = {
  loadPdf: LoadPdf;
  upload(appId: string, name: string, bytes: Uint8Array): Promise<string>;
  file(row: TextFileRow): Promise<TextFileResult>;
  start(filingId: string): Promise<void>;
};
export declare const NOT_BY_TEXT: Bi;
export declare function textApprovable(a: unknown): boolean;
export declare function textApprove(w: Workspace, apId: string, io: TextApproveIO, o: { by: string; now: string; lang?: "en" | "zh" }): Promise<{ patch: (w: Workspace) => Workspace; say: Bi; filed?: string; waiting?: boolean }>;

// Odelia's shield (src/security)
export type Actor = { id: string | null; role: "owner" | "admin" | "member" | "viewer" | "staff" | "system" };
export type ToolLog = { at: string; run?: string; tool: string; scope: string | null; actor: string | null; role: Actor["role"]; input_hash: string; decision: "allow" | "deny" | "error"; code?: string; reason?: string };
export declare const CLASSIFIER_SYSTEM: string;
export declare function classifierPrompt(text: string): string;
export declare function parseClassifier(answer: string): boolean;

// The online grader (src/qa/grade.ts): plain checks on a sampled share of finished runs, for the staff triage queue
export type QaFinding = { kind: string; severity: "high" | "medium" | "low"; source: string; subject: string; repro: string; fix: string };
export declare function sampled(runId: string, rate: number): boolean;
export declare function gradeRun(o: { runId: string; reply: string; calls: { name: string; ok: boolean }[]; ws: Workspace; apps: string[]; today: string }): QaFinding[];
export declare const GRADER_SAMPLE_RATE: number;
// Law watch (src/lawWatch.ts): the weekly check's finding as a candidate for the Placetta team's queue
export type LawCandidate = { origin: "register" | "sweep" | "odelia"; workspace_id?: string | null; jurisdiction: string; forms: string[]; source_url: string | null; source_label: string | null; title: string; excerpt: string | null; published: string | null; dedupe: string };
export declare function fromWatch(workspaceId: string, runId: string, said: string, where: string): LawCandidate | null;
/** The instant lane (src/instantLane.ts): the library's own answer to a lookup question, or the workspace's own
 *  standing ("what's left", "when do we open") when ws is given, or null for the model. */
export declare function instantLane(text: string, o?: { home?: string; today?: string; files?: number; ws?: unknown }): { text: { en: string; zh: string }; sources: unknown[]; forms: string[]; kind: "about" | "lookup" | "status" } | null;
/** A seller's fill-in-the-blank template (src/sellerTemplates.ts): the reply to a request for one or to a filled copy,
 *  written in code, or null for the model. */
export declare function templateLane(text: string, facts?: unknown[], today?: string): { text: { en: string; zh: string }; texts: { en: string; zh: string }[]; sources: unknown[] } | null;
/** New hires with nobody asking (src/staffRoster.ts): the lists the weekly team read may fill, and the read onto them. */
export declare function teamLists(w: Workspace): string[];
/** The week's location read with nobody in the app (src/placesOnConnect.ts, item 113): onto the workspace, with the agent's
 *  new timeline lines and one quiet Update, or none. */
export declare function placesWeek(w: Workspace, places: unknown[], kinds: string[], at: string, closed?: unknown[]): { ws: Workspace; audit: { id: string; at: string; actor: string; action: { en: string; zh: string }; object: { en: string; zh: string }; detail?: { en: string; zh: string } }[]; update: { title: { en: string; zh: string }; body: { en: string; zh: string } } | null };
export declare function teamOnto(w: Workspace, read: { source: string; people: { id: string; name: string; email?: string; jobs?: string[] }[]; books?: { name: string; email?: string; hired?: string }[] }): { ws: Workspace; changes: { app: string; added: string[]; reached: string[]; dated: string[]; undated: string[] }[]; update: { title: { en: string; zh: string }; body: { en: string; zh: string } } | null };
/** Loads the open places database from the site (src/geo/gazetteer.ts); false when it can't be fetched in time. */
export declare function preloadGazetteer(url?: string, ms?: number): Promise<boolean>;
export declare function holdBreath(): { stopped: Promise<void>; goOn(): void; end(): void };
export declare function heavyRoom(ms: number, full: () => void): void;
/** What the owner hears when a renewal she started by herself ends, and which of a run's cards still wait (src/renewalNews.ts). */
export declare function renewalNews(w: Workspace, key: string, expires: string, today: string, o: { title: Bi; said: Bi; cards?: string[] }): { stage: "waiting" | "filed" | "preparing" | "none"; title: Bi; body: Bi };
export declare function renewalStuck(title: Bi, expires: string, tries: number): { title: Bi; body: Bi } | null;
export declare function renewalTries(title: Bi, expires: string): { titles: string[]; since: string };
export declare const TEXT_CARDS: number;
export declare function announcedByText(up: string[], sent: { emails: number; mailed: boolean; texters: number; texts: number }): { keys: string[]; n: number } | null;
export declare function announced(up: string[], sent: { emails: number; mailed: boolean; texted: number }): string[];
export declare function stillWaiting(w: Workspace | undefined, ids: string[] | undefined): string[];
export declare function jobCarries(jobs: unknown, run: string): boolean;
/** The renewal a run works: its own claim, or the claim of the renewal whose job it picked back up (src/renewalNews.ts). */
export type Claim = { routine_id?: string | null; day?: string | null; run_id?: string | null };
export declare function renewalClaim(run: string, claims: Claim[], jobs: unknown): { key: string; expires: string } | null;
export declare function resumedJob(claims: Claim[], run: string): string | null;
export declare function earlierRuns(jobs: unknown, job: string | null, run: string): string[];
export declare const RENEWAL_TRIES: number;
/** One state's or country's licenses as its government lists them (src/licenses/pages.ts). */
export type PageShard = { shard: string; read: string; base?: string; agencies: string[]; places: string[]; rows: [string, number, number, string, ...(string | undefined)[]][] };
