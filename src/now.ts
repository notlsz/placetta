import type { OrbState } from "thinking-orbs";
import { B, type Bi } from "./bi";
import type { Step } from "./core";
import type { Job } from "./jobs";
import type { Task } from "./model";
import { taskVerb } from "./tasks";

/* What Odelia is doing right now, for Home's first line (src/HomeNow.tsx). Grok Bot shows a Bot's state on its avatar
   (idle, working, waiting, blocked, done) and its current action on hover; Muse's avatar types while it works; Dots
   lists recent activity (docs/COMPARE-ALL.md, the dashboard score of Dec 3). Odelia's version says which of four states
   she is in and names the thing, from the workspace's own records, so it is true with the tab closed all day:

     working   a run open in this tab, a watch or task she keeps going, a job she is on
     you       she has stopped for the owner's yes, a document or an answer
     agency    it is filed and the agency (or Placetta's team) has it
     idle      nothing open

   Pure: Home hands it the lists it already has. Nothing here invents a status; an empty workspace is idle. */
export type NowState = "working" | "you" | "agency" | "idle";
export type NowItem = {
  key: string; state: NowState;
  /** what she wears for it (src/tasks.ts): only while working */
  task?: OrbState;
  /** the thing itself: "Finishing the employer registration" */
  line: Bi;
  /** one more fact: the step she is on, how often, when the agency answers */
  detail?: Bi;
  /** when it last moved, for "5 min ago" */
  at?: string;
  /** where a tap goes */
  app?: string; job?: string;
};
export type Now = { state: NowState; head: NowItem | null; items: NowItem[]; working: NowItem[] };

export const NOW_WORD: Record<NowState, Bi> = {
  working: B("Working", "处理中"),
  you: B("Waiting on you", "等您处理"),
  agency: B("With the agency", "机构审核中"),
  idle: B("Ready", "待命"),
};

export type NowInput = {
  busy: boolean; live: Step | null;
  /** what she keeps going in the background (ws.running) */
  tasks: Task[];
  /** jobs split across stores, not finished */
  chiefs: Job[];
  /** jobs she is on, and jobs waiting on an agency or Placetta's team */
  jobs: Job[];
  /** filed and not decided: the name, and the date the answer is expected, already written for the reader */
  agency: { id: string; name: Bi; by?: Bi }[];
  /** what needs the owner: how many, and the first one's headline */
  needs: { n: number; first?: Bi };
  queued: number;
};

const stepOf = (j: Job): Bi | undefined => {
  const n = j.steps.length, d = j.steps.filter(s => s.done).length, cur = j.steps.find(s => !s.done);
  if (!n || !cur) return undefined;
  const k = Math.min(n, d + 1);
  return B(`Step ${k} of ${n}: ${cur.title.en}`, `第 ${k}/${n} 步：${cur.title.zh}`);
};

export function odeliaNow(x: NowInput): Now {
  const working: NowItem[] = [], agency: NowItem[] = [], rest: NowItem[] = [];
  if (x.busy && x.live) working.push({ key: "live", state: "working", task: x.live.state, line: x.live.label, detail: taskVerb(x.live.state), at: x.live.at, job: x.live.job });
  for (const j of x.jobs) {
    // a job waiting on the agency or the team is not hers to move
    if (j.status === "waiting") { agency.push({ key: "j:" + j.id, state: "agency", line: j.title, detail: j.waiting, at: j.updated, job: j.id }); continue; }
    working.push({ key: "j:" + j.id, state: "working", task: "working", line: j.title, detail: stepOf(j), at: j.updated, job: j.id });
  }
  for (const j of x.chiefs) {
    const n = j.steps.length, d = j.steps.filter(s => s.done).length;
    working.push({ key: "j:" + j.id, state: "working", task: "weaving", line: j.title, detail: n ? B(`${d} of ${n} stores done`, `${n} 家门店已完成 ${d} 家`) : undefined, at: j.updated, job: j.id });
  }
  for (const r of x.tasks) working.push({ key: "t:" + r.id, state: "working", task: r.state, line: r.label, detail: r.detail });
  for (const a of x.agency) agency.push({ key: "a:" + a.id, state: "agency", line: a.name, detail: a.by, app: a.id });
  if (x.queued > 0) rest.push({ key: "queued", state: "working", task: "breathing", line: B(`${x.queued} waiting in line`, `${x.queued} 项排队中`), detail: B("Next when she finishes", "当前任务完成后开始") });
  const you: NowItem[] = x.needs.n > 0 && x.needs.first
    ? [{ key: "you", state: "you", line: x.needs.first, detail: x.needs.n > 1 ? B(`and ${x.needs.n - 1} more`, `另有 ${x.needs.n - 1} 项`) : undefined }] : [];
  // what she is doing comes first; then what she has stopped for; then what is out of her hands
  const items = [...working, ...you, ...agency, ...rest];
  const head = working[0] ?? you[0] ?? agency[0] ?? null;
  return { state: head ? head.state : "idle", head, items, working };
}
