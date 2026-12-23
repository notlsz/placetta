import { lazy, Suspense } from "react";

const Bot = lazy(() => import("../Bot").then(m => ({ default: m.GateBot })));
/** Odelia over the sign-in screens. Her drawing code is bigger than the form, so the form doesn't wait for it: her place
 *  is held (.gate-bot has its size) and she steps in. */
export function GateBot({ busy }: { busy?: boolean }) {
  return <Suspense fallback={null}><Bot busy={busy} /></Suspense>;
}
