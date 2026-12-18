import { B, type Bi } from "./bi.ts";

/* A filing stopped or undone before anything left (the Undo or Stop on its row, "undo" said aloud or texted): its card
 * is open again as it was before the approval, and the application is ready to approve again. Its own file, with no
 * imports but bi.ts, so the texting function (supabase/functions/_shared/text_undo.ts) applies the very same change to
 * the stored workspace without carrying the agent's core. */

type Card = { id: string; kind?: string; app?: string };
type App = { id: string; status?: string; next?: Bi };
type Shape = { apps: App[]; approvals: Card[]; closed: Card[] };

export const takenBack = (appId: string, how: "undo" | "stop") => <W extends Shape>(x: W): W => {
  const back = [...x.closed].reverse().find(a => a.kind === "file" && a.app === appId);
  const next = how === "undo" ? B("Undone before it was sent. Approve again when you're ready", "已在发送前撤销，准备好后可再次批准") : B("Stopped before it was sent. Approve again when you're ready", "已在发送前停止，准备好后可再次批准");
  const w2 = { ...x, apps: x.apps.map(a => (a.id === appId ? { ...a, status: "ready", next } : a)) };
  return back ? { ...w2, approvals: [back, ...w2.approvals.filter(a => a.id !== back.id)], closed: w2.closed.filter(a => a.id !== back.id) } : w2;
};
