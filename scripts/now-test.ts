/* Home's live first line (src/now.ts, src/HomeNow.tsx): the state Odelia is in and the thing she is on, from the
   workspace's own records. Run inside npm run test:home, which renders Home the way people see it. */
import { odeliaNow, NOW_WORD, type NowInput } from "../src/now";
import { SAMPLE_WS } from "../src/sample";
import type { Workspace } from "../src/model";
import type { Lang } from "../src/i18n";
import type { Job } from "../src/jobs";

const count1 = (h: string, re: RegExp) => (h.match(re) ?? []).length;
type Ok = (cond: unknown, m: string, detail?: unknown) => void;
const B = (en: string, zh = en) => ({ en, zh });
const none: NowInput = { busy: false, live: null, tasks: [], chiefs: [], jobs: [], agency: [], needs: { n: 0 }, queued: 0 };
const job = (id: string, status: Job["status"], done: number, of: number, extra: Partial<Job> = {}): Job => ({
  id, title: B("Job " + id), status, started: "2026-12-01T10:00:00Z", updated: "2026-12-02T10:00:00Z",
  steps: Array.from({ length: of }, (_, i) => ({ title: B("step " + (i + 1)), done: i < done })), ...extra });

export function nowTests(ok: Ok, render: (ws: Workspace, lang: Lang) => string) {
  // nothing open is idle: no status is ever made up
  const idle = odeliaNow(none);
  ok(idle.state === "idle" && idle.head === null && idle.items.length === 0, "now: an empty workspace is idle, with nothing to show");
  ok(odeliaNow({ ...none, busy: true }).state === "idle" && odeliaNow({ ...none, live: { state: "searching", label: B("x") } }).state === "idle", "now: busy without a step, or a stale step without a run, is not working");

  // what she is doing comes before what she has stopped for, which comes before what is out of her hands
  const all = odeliaNow({ ...none, busy: true, live: { state: "searching", label: B("Reading the fee page"), job: "j1" }, tasks: [{ id: "t1", state: "shaping", label: B("Finishing the registration"), detail: B("Ready today") }],
    jobs: [job("j1", "running", 1, 4), job("j2", "waiting", 2, 3, { on: "agency", waiting: B("The county has it") })], chiefs: [job("c1", "running", 1, 2)],
    agency: [{ id: "a1", name: B("Health permit"), by: B("Decision expected Dec 14") }], needs: { n: 3, first: B("Approve the text") }, queued: 2 });
  ok(all.state === "working" && all.head?.key === "live" && all.head.task === "searching", "now: a run open in this tab leads, dressed for its step");
  ok(all.items.map(i => i.state).join(",") === "working,working,working,working,you,agency,agency,working", "now: working, then waiting on you, then with the agency, then what is in line", all.items.map(i => i.key + ":" + i.state));
  ok(all.working.every(i => i.state === "working" && i.task) && all.working.length === 4, "now: every working item has an outfit; only those take turns on the line");
  ok(all.items.find(i => i.key === "j:j1")?.detail?.en === "Step 2 of 4: step 2", "now: a job says the step it is on", all.items.find(i => i.key === "j:j1")?.detail);
  ok(all.items.find(i => i.key === "j:j2")?.state === "agency" && all.items.find(i => i.key === "j:j2")?.detail?.en === "The county has it", "now: a job waiting on the agency is with the agency, not hers");
  ok(all.items.find(i => i.key === "you")?.detail?.en === "and 2 more" && odeliaNow({ ...none, needs: { n: 1, first: B("Approve") } }).items[0].detail === undefined, "now: waiting on you names the first thing and counts the rest");
  ok(new Set(all.items.map(i => i.key)).size === all.items.length, "now: no item twice");

  // the head falls through the states in order
  ok(odeliaNow({ ...none, needs: { n: 2, first: B("Approve") }, agency: [{ id: "a", name: B("Permit") }] }).state === "you", "now: nothing running and something for the owner is waiting on you");
  ok(odeliaNow({ ...none, agency: [{ id: "a", name: B("Permit") }] }).state === "agency", "now: only filed applications is with the agency");
  ok(odeliaNow({ ...none, queued: 3 }).state === "idle" && odeliaNow({ ...none, queued: 3 }).items.length === 1, "now: a queue alone is listed but is not work in hand");
  // a finished job has no step to name, and no step count past its length
  ok(odeliaNow({ ...none, jobs: [job("d", "running", 3, 3)] }).items[0].detail === undefined && odeliaNow({ ...none, jobs: [job("e", "running", 0, 0)] }).items[0].detail === undefined, "now: no step is named when none is left");
  for (const s of ["working", "you", "agency", "idle"] as const) ok(NOW_WORD[s].en && NOW_WORD[s].zh && !/[·•]/.test(NOW_WORD[s].en + NOW_WORD[s].zh), `now: "${NOW_WORD[s].en}" has both languages and no dot`);

  // as people see it
  for (const lang of ["en", "zh"] as Lang[]) {
    const h = render(SAMPLE_WS, lang);
    ok(h.includes("hm-now s-working") && h.includes("hm-now-b") && h.includes(NOW_WORD.working[lang]) && !h.includes("hm-odelia"), `${lang}: the sample's first line says she is working, and the old line below is gone`);
    ok(/hm-now-b[^>]*aria-expanded="false"/.test(h) && !h.includes("hm-now-pop"), `${lang}: the list is closed until asked for`);
    // one headline a screen (Dec 3): the greeting comes before the one step, what she is on comes after it, and the
    // step carries a single filled button
    const hi = h.indexOf('class="dk-hi"'), step = h.indexOf('class="dk-ready"'), on = h.indexOf("hm-now s-");
    ok(hi > 0 && hi < step && step < on, `${lang}: greeting, then the one step, then what she is on`, [hi, step, on]);
    ok((h.match(/class="pill ink/g) ?? []).length === 1, `${lang}: one filled button on Home`, (h.match(/class="pill ink/g) ?? []).length);
    const stopped = render({ ...SAMPLE_WS, running: [], jobs: [], apps: SAMPLE_WS.apps.map(a => (a.status === "review" || a.status === "filing" ? { ...a, status: "ready" } : a)) as Workspace["apps"] }, lang);
    ok(stopped.includes("hm-now s-you") && stopped.includes(NOW_WORD.you[lang]) && /cloud-svg ask/.test(stopped), `${lang}: with nothing running and approvals open, she is waiting on you and looks up`);
    const quiet = render({ ...SAMPLE_WS, running: [], jobs: [], approvals: [], apps: SAMPLE_WS.apps.map(a => ({ ...a, status: "approved", checklist: a.checklist.map(c => ({ ...c, state: "have" })) })) as Workspace["apps"] }, lang);
    ok(!quiet.includes("hm-now-b") && quiet.includes('class="dk-hi"') && count1(quiet, /data-app="/g) === SAMPLE_WS.apps.length, `${lang}: with nothing open the first line is only the greeting, and no line says she is on something`);
  }
}
