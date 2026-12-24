// Entry point: node --experimental-strip-types src/main.ts
// The browser (browsers.ts): BROWSER_PROVIDER=local (the default: Chromium in the container, CHROMIUM_PATH for a custom
// binary; with Browserbase's two keys set, the hosts whose bot protection refuses a cloud server's address open there,
// env.ts BLOCKS_DATACENTER plus FILER_BROWSERBASE_HOSTS), steel or browserbase (every run remote, no Chromium here).
//
// Sleep and wake (Render's free plan): the worker beats while it's up. Asleep, the server wakes it with POST /wake
// (wake.ts); it drains the queue and idles, and the plan puts it to sleep again after 15 minutes with no request. While
// a run is open it asks for its own /healthz every few minutes, so the plan doesn't put it to sleep mid-filing.
import { DEST } from "../../../supabase/functions/file/destinations.ts";
import { accountOf } from "../../../supabase/functions/file/accounts.ts";
import { defaultDeps, launcher, opener, type OpenOpts } from "./browsers.ts";
import { checkEnv, missingLines } from "./env.ts";
import { signerFrom } from "./signed.ts";
import { LiveViews, ancestorsOf } from "./live.ts";
import { FilerLabeler, FilerModel } from "./model.ts";
import { Router, usableSeats } from "./llm.ts";
import { PLAYBOOKS, playbookFor } from "./playbooks.ts";
import { nearestForm, type Outline } from "./nearest.ts";
import type { Lexicon } from "./mold.ts";
import { checkAll, findingsOf, probeDue, probesOf } from "./probe.ts";
import { ParkLot, type Route, Worker, type Session } from "./run.ts";
import { dbKey, SupabaseStore } from "./store.ts";
import { assertNotRoot } from "./sandbox.ts";
import { startServer, type Health } from "./server.ts";
import { KeyLock } from "./heal.ts";
import { cardsOn } from "./card.ts";
import { Waker } from "./wake.ts";
import { Web } from "./web.ts";
import { hostIs } from "../../../supabase/functions/_shared/public_host.ts";
import { lookup } from "node:dns/promises";
import { FilerStatusModel, runStatusCheck, sessionPage, type StatusModel, type StatusStore } from "./status.ts";

/** The destination's tenant path, other hosts and start page, from destinations.ts like its host. */
export const routeOf = (id: string): Route | null => {
  const d = DEST[id];
  return d?.portal ? { tenant: d.tenant, alsoOn: d.alsoOn, start: d.portalUrl, noLogin: d.noLogin, account: accountOf(d) } : null;
};

/** The agency's way without a CAPTCHA for this form (email, fax or mail), from the same destination, for the owner's
 *  question when its site shows one mid-run (captcha.ts). */
export const altOf = (id: string): "email" | "fax" | "mail" | null => {
  const d = DEST[id];
  return d?.email ? "email" : d?.fax ? "fax" : d?.mail ? "mail" : null;
};

/** A new browser session for one run, never reused (browsers.ts): a new Steel or Browserbase session (no saved profile
 *  or context, so it starts empty), or a new local Chromium process with a new, empty browser context (Playwright gives
 *  it a throwaway profile folder and deletes it on close). The worker checks it's empty (assertFresh) and closes it
 *  when the run ends. */
export function openBrowser(host = ""): Promise<Session> {
  return opener(defaultDeps(process.env))(host);
}

/** Runs with a browser open right now: while there are any, the worker keeps its own plan awake (keepAwake). */
export function counted(open: (host?: string, o?: OpenOpts) => Promise<Session>, n: { open: number }) {
  return async (host?: string, o?: OpenOpts): Promise<Session> => {
    const s = await open(host, o);
    n.open++;
    let closed = false;
    return { ...s, close: async () => { if (!closed) { closed = true; n.open--; } await s.close(); } };
  };
}

/** Should the worker ask for its own /healthz now so its plan doesn't sleep? Only with a run or a live view open, a
 *  public https address, and not more often than every 4 minutes (Render sleeps a free service after 15). */
export const keepAwakeDue = (o: { open: number; views: number; publicUrl: string | null; last: number; now: number; off?: boolean }) =>
  !o.off && !!o.publicUrl?.startsWith("https://") && (o.open > 0 || o.views > 0) && o.now - o.last >= 4 * 60_000;

export const settings = () => ({
  dryRun: process.env.FILER_DRY_RUN === "1", twoKey: Number(process.env.FILER_TWO_KEY ?? "10"),
  maxSteps: 80, maxMs: 15 * 60_000, holdMs: 20 * 60_000, pollMs: 5000,
  // the countdown before the final Submit, in her pill (run.ts beforeSubmit): Stop or Take control keeps it from going in
  submitGraceMs: Math.max(0, Math.min(30, Number(process.env.FILER_SUBMIT_GRACE_S ?? 5) || 0)) * 1000,
  // "Show Odelia how": the person has 30 minutes to file while Odelia watches (the run's limit is maxMs + holdMs + 5)
  teachMs: 30 * 60_000,
  // A playbook written from the agency's guide runs before anyone has watched it on the live site, and every run of an
  // unverified one stops at the agency's review page for the team's check, however many filings the agency has had
  // (run.ts beforeSubmit). FILER_ALLOW_UNVERIFIED=0 sends those filings to the team instead, as before.
  allowUnverified: process.env.FILER_ALLOW_UNVERIFIED !== "0",
  // Making the business's account (account.ts): how long to wait for the agency's verification email, and Odelia's
  // number the owner forwards a texted code to (the same ODELIA_NUMBER odelia-sms answers on), when there is one.
  accountMailMs: Math.min(30, Math.max(1, Number(process.env.FILER_ACCOUNT_MAIL_MINUTES ?? "10") || 10)) * 60_000,
  odeliaNumber: /^\+[1-9]\d{6,14}$/.test(process.env.ODELIA_NUMBER ?? "") ? process.env.ODELIA_NUMBER : undefined,
});

/** How many filings run side by side in this container (FILER_CONCURRENCY, 1 to 4, default 1). Each slot has its own
 *  store (its own run token) and opens its own browser per run; the slots share one lock so a workspace's runs on the
 *  same portal still go one at a time (heal.ts KeyLock). */
export const slots = (env: Record<string, string | undefined>) => Math.min(4, Math.max(1, Math.floor(Number(env.FILER_CONCURRENCY ?? "1")) || 1));

/** One queued portal status check (status.ts), when there is one and FILER_STATUS_CHECKS isn't 0. True when it ran. */
export async function statusOnce(store: StatusStore, open: (host?: string) => Promise<Session>, model: StatusModel | null = usableSeats((k) => process.env[k]).length ? new FilerStatusModel() : null): Promise<boolean> {
  if (process.env.FILER_STATUS_CHECKS === "0" || !model) return false;
  const j = await store.claimStatus();
  if (!j) return false;
  const route = j.official ? routeOf(j.official) : null;
  const how = await runStatusCheck(j, { store, model, open: async (host) => sessionPage(await open(host)), alsoOn: route?.alsoOn });
  console.log(`filer: status check ${j.job_id.slice(0, 8)} on ${j.host}: ${how}`);
  return true;
}

export const VERSION = "2026-11-05";
/** The commit this container was built from, as Render gives it: what deploy-filer.yml waits to see. */
export const COMMIT = /^[0-9a-f]{40}$/.test(process.env.RENDER_GIT_COMMIT ?? "") ? process.env.RENDER_GIT_COMMIT!.slice(0, 9) : null;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.env.FILER_ENABLED === "0") { console.log("FILER_ENABLED is 0; the portal worker is off."); process.exit(0); }
  assertNotRoot();
  const env = checkEnv(process.env);
  for (const w of env.warnings) console.warn("filer:", w);
  const signer = signerFrom(process.env, env.publicUrl);
  const live = new LiveViews(env.publicUrl, Date.now, ancestorsOf(process.env.FILER_APP_ORIGINS));
  const health: Health = { env, started: new Date().toISOString(), version: VERSION, commit: COMMIT, playbooks: PLAYBOOKS.length, probes: probesOf().length,
    lastHeartbeat: null, lastHeartbeatError: null, lastClaim: null, lastProbe: null, probeDrift: null, running: 0 };
  // A wake (POST /wake) cuts the slots' idle wait short and beats at once, so the app sees the worker live within seconds.
  let nudges: (() => void)[] = [];
  const nap = (ms: number) => new Promise<void>((r) => { const t = setTimeout(go, ms); function go() { clearTimeout(t); nudges = nudges.filter((x) => x !== go); r(); } nudges.push(go); });
  let onWake = () => { for (const go of [...nudges]) go(); };
  const waker = new Waker((process.env.FILER_SECRET ?? "").trim(), () => onWake());
  // her own browser for the chat (web.ts), once the worker has its keys
  let web: Web | null = null;
  startServer(Number(process.env.PORT ?? "10000"), () => health, live, waker, signer, { web: () => web, secret: (process.env.FILER_SECRET ?? "").trim() });
  if (!env.ok) {
    // Fail safe: no key, no filing. The server stays up so /healthz says what's missing, and Render's health check fails.
    for (const l of missingLines(env)) console.error("filer:", l);
    console.error("filer: not taking any filing until these are set in Render, placetta-filer, Environment.");
    for (;;) await sleep(60_000);
  }
  const store0 = new SupabaseStore(process.env.SUPABASE_URL!, dbKey(process.env));
  const beat = async () => {
    try {
      await store0.heartbeat({ version: VERSION, commit: COMMIT, browser: env.browser, live_view: live.on || env.remote || env.browser === "browserbase", slots: slots(process.env),
        playbooks: PLAYBOOKS.length, running: health.running, nightly_check: health.lastProbe, nightly_drift: health.probeDrift,
        // whether every filing stops at the agency's final submit, so the team can see from the database that a dry run is on
        dry_run: process.env.FILER_DRY_RUN === "1", two_key: Number(process.env.FILER_TWO_KEY ?? "10") });
      health.lastHeartbeat = new Date().toISOString(); health.lastHeartbeatError = null;
    } catch (e) { health.lastHeartbeatError = e instanceof Error ? e.message.slice(0, 200) : "error"; console.error("filer: heartbeat", health.lastHeartbeatError); }
  };
  // The heartbeat, every minute: the app shows online filing as live, and filings queue for it, only while it beats.
  void (async () => { for (;;) { await beat(); await sleep(60_000); } })();
  onWake = () => { for (const go of [...nudges]) go(); void beat(); };
  // While a run or a live view is open, keep the plan awake (a sleeping plan would stop the browser mid-filing).
  const runs = { open: 0 };
  let lastPing = 0;
  void (async () => {
    for (;;) {
      await sleep(30_000);
      if (keepAwakeDue({ open: runs.open, views: live.open_count, publicUrl: env.publicUrl, last: lastPing, now: Date.now(), off: process.env.FILER_KEEP_AWAKE === "0" })) {
        lastPing = Date.now();
        await fetch(`${env.publicUrl}/healthz`, { signal: AbortSignal.timeout(10_000) }).then((r) => r.body?.cancel(), () => undefined);
      }
    }
  })();
  // The nightly re-check of every playbook against the agencies' public pages (probe.ts), at FILER_PROBE_HOUR UTC. With
  // a remote browser it's off unless FILER_PROBE=1 (it would spend the provider's minutes; a sleeping plan skips it anyway).
  const hour = Math.min(23, Math.max(0, Number(process.env.FILER_PROBE_HOUR ?? "10") || 0));
  const probeOn = process.env.FILER_PROBE === "1" || (process.env.FILER_PROBE !== "0" && !env.remote);
  const launch = launcher(defaultDeps(process.env));
  void (async () => {
    for (;;) {
      if (probeOn && probeDue(new Date(), health.lastProbe?.slice(0, 10) ?? null, hour)) {
        try {
          const drift = await checkAll(launch);
          health.probeDrift = drift.length;
          if (drift.length) await store0.probeReport(findingsOf(drift));
          console.log(`filer: nightly check of ${health.probes} public pages, ${drift.length} drifted`);
        } catch (e) { console.error("filer: nightly check", e instanceof Error ? e.message : e); }
        health.lastProbe = new Date().toISOString();
      }
      await sleep(15 * 60_000);
    }
  })();
  // What Odelia has filed or been taught on live portals, for the outlines a portal with no steps starts from
  // (nearest.ts): read again every 15 minutes, and the last good read is kept when the database can't be reached.
  let library = { at: 0, list: [] as Outline[] };
  const learned = async () => {
    if (Date.now() - library.at > 15 * 60_000) {
      const list = await store0.outlines().catch((e) => { console.error("filer: outlines", e instanceof Error ? e.message : e); return null; });
      library = { at: Date.now(), list: list ?? library.list };
    }
    return library.list;
  };
  // The words confirmed filings proved mean an approved line, for a page nobody has filed (mold.ts sight): read the same way.
  // Without them (a database older than the function) she still fills the boxes asked in an approved line's own words.
  let words: { at: number; map: Lexicon } = { at: 0, map: new Map() };
  const lexicon = async () => {
    if (Date.now() - words.at > 15 * 60_000) {
      const map = await store0.lexicon().catch((e) => { console.error("filer: lexicon", e instanceof Error ? e.message : e); return null; });
      words = { at: Date.now(), map: map ?? words.map };
    }
    return words.map;
  };
  const lock = new KeyLock();
  // a run waiting on a person parks its browser here and frees its slot for the next filing (run.ts ParkLot)
  const park = new ParkLot(4, (p) => live.close(p.liveToken));
  const open = counted(opener(defaultDeps(process.env)), runs);
  // pages the chat asks for: a browser that keeps no recording where one is set up (browsers.ts). FILER_WEB=0 turns it off
  if (process.env.FILER_WEB !== "0") web = new Web({ open: () => open("", { unrecorded: true }), live, local: !env.remote, max: Math.min(6, Math.max(1, Number(process.env.FILER_WEB_PAGES ?? "2") || 2)),
    guard: (host) => hostIs(host, async (h) => (await lookup(h, { all: true })).map((a) => a.address)), log: (l) => console.warn("filer:", l) });
  const loop = async () => {
    const store = new SupabaseStore(process.env.SUPABASE_URL!, dbKey(process.env, () => undefined));
    // one router per slot: its filing steps and teach mode's labels share the order and which seats are sitting out
    const router = new Router();
    const w = new Worker({ signer, store, model: new FilerModel(router), open, portalOf: (id) => DEST[id]?.portal ?? null,
      routeOf, altOf, playbookOf: playbookFor, analogOf: async (w) => nearestForm(w, PLAYBOOKS, await learned()), lexiconOf: lexicon, lock, park, labeler: new FilerLabeler(router).label, live, cards: cardsOn(process.env), ...settings() });
    for (;;) {
      try {
        health.running++;
        const busy = await w.once().finally(() => { health.running--; });
        if (busy) health.lastClaim = new Date().toISOString();
        // nothing to file: a portal status check, if one is queued (status.ts); filings always go first
        else if (!(await statusOnce(store, open))) await nap(5000);
      }
      catch (e) { console.error("worker:", e instanceof Error ? e.message : e); await sleep(5000); }
    }
  };
  await Promise.all(Array.from({ length: slots(process.env) }, loop));
}
