// Whether a workspace pays (public.plan_paid: the store plan, a comp, or the team's own). How someone signed in (an
// email, Google, Microsoft, a phone number) never matters here: the answer belongs to the workspace, and only Stripe's
// or AWS's record changes it. A function that spends money without going through ai_gate, voice_gate or can_file_app
// asks this first; scripts/paid-doors-test.mjs fails when a new one doesn't.
import { refusal } from "./ai_gate.ts";

type Rpc = { rpc(fn: string, args: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message?: string } | null }> };

/** null when the workspace pays; otherwise the status, code and words to refuse with. A check that can't be made
 *  refuses too ("unavailable"), so an outage never opens the door. */
export async function unpaid(admin: unknown, ws: string): Promise<{ status: number; code: string; message: string } | null> {
  const { data, error } = await (admin as Rpc).rpc("plan_paid", { ws });
  if (!error && data === true) return null;
  if (error) console.error("plan_paid", error.message);
  const code = error ? "unavailable" : "plan_required";
  return { code, ...refusal(code) };
}
