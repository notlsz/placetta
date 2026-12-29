import { useSyncExternalStore } from "react";

/* For work nobody is waiting for: filling the agencies' forms again after a workspace opens, say. It goes when the person's hands
   have been off the screen for a moment and the page has nothing else to do, so it never sits between a press and its answer
   (docs/LESSONS.md, 2026-12-27). Asked for by name, the same work goes at once. */
let last = 0, hushed = false, timer: ReturnType<typeof setTimeout> | undefined;
const HUSH = 30_000, told = new Set<() => void>();
const say = (h: boolean) => { hushed = h; for (const f of told) f(); };
const look = () => { const left = last + HUSH - performance.now(); if (left > 0) timer = setTimeout(look, left + 50); else { timer = undefined; say(true); } };
if (typeof addEventListener === "function" && typeof document !== "undefined") {
  for (const e of ["pointerdown", "pointermove", "touchmove", "keydown", "wheel", "scroll"]) addEventListener(e, () => { last = performance.now(); if (hushed) { say(false); look(); } }, { capture: true, passive: true });
}

const nap = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
/** Resolves once nothing has been touched for `still` milliseconds and the page is idle; after `most` it goes anyway. */
export async function quiet(still = 900, most = 20_000): Promise<void> {
  const from = performance.now();
  for (let left; (left = last + still - performance.now()) > 0 && performance.now() - from < most;) await nap(Math.min(left, 400) + 10);
  const idle = (globalThis as { requestIdleCallback?: (f: () => void, o: { timeout: number }) => void }).requestIdleCallback;
  await (idle ? new Promise<void>(r => idle(() => r(), { timeout: 2000 })) : nap(60));
}

const listen = (f: () => void) => { told.add(f); if (!timer && !hushed) look(); return () => { told.delete(f); if (!told.size) { clearTimeout(timer); timer = undefined; } }; };
/** Whether nobody has touched the page for half a minute: what is drawn frame by frame for company (Odelia's canvas, src/Bot.tsx)
 *  rests until the next move. */
export const useHush = (): boolean => useSyncExternalStore(listen, () => hushed, () => false);
