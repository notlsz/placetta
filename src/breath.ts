/* Heavy work in pieces, on the server. An instance of a function gets 2 seconds of processor time and is told shortly
   before they run out, but it can only hear that when the event loop turns: a form opened, filled, saved and read back
   in one go would be cut off in the middle instead (agent-run, "beforeunload"; docs/LESSONS.md, 2026-12-24). So heavy
   work takes a breath between its steps, and once the instance is leaving it stops at the next one: what is left of its
   time is for handing the run to a fresh instance. In a browser there's nothing to hear, and a page in the background
   would wait a second at every turn, so it goes on at once. */

const server = typeof document === "undefined";
type Hold = { waiting: { go: () => void; end: (e: Error) => void }[]; stopped: () => void };
let hold: Hold | null = null;

/** Lets the event loop turn between two heavy steps. While breath is held, the work waits here. */
export function breath(): Promise<void> {
  if (!server) return Promise.resolve();
  const h = hold;
  if (!h) return new Promise((r) => setTimeout(r, 0));
  h.stopped();
  return new Promise((go, end) => { h.waiting.push({ go, end }); });
}

/** Holds heavy work at its next breath. `stopped` resolves when some work has stopped there; goOn lets it go on (it ends
 *  here after all), end ends it (its run was handed on: whatever it would still do is the next instance's). */
export function holdBreath(): { stopped: Promise<void>; goOn(): void; end(): void } {
  let heard: () => void = () => undefined;
  const stopped = new Promise<void>((r) => { heard = r; }), h: Hold = { waiting: [], stopped: heard };
  hold = h;
  const free = () => { if (hold === h) hold = null; return h.waiting.splice(0); };
  return { stopped, goOn() { for (const w of free()) w.go(); }, end() { for (const w of free()) w.end(new Error("This instance has handed its work on.")); } };
}

let used = 0, last = 0, room = Infinity, whenFull: () => void = () => undefined;
/** The server's word on it (agent-run): how many milliseconds of heavy work one instance has room for, and what to do
 *  when the next piece wouldn't fit in what is left: its runs leave for a fresh instance before it starts. */
export function heavyRoom(ms: number, full: () => void): void { room = ms; whenFull = full; }
/** Heavy work with no waiting in it, so the time it takes here is processor time. A piece like the last one is expected to
 *  take less the second time (the code is warm): 0.65 to 0.75 of the first, on the forms measured. */
export async function heavy<T>(work: () => Promise<T>): Promise<T> {
  if (used && used + last * 0.7 > room) { whenFull(); await breath(); }
  const t = performance.now();
  try { return await work(); } finally { last = performance.now() - t; used += last; }
}
