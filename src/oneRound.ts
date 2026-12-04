/* One round, not three (2026-12-04). In production a filing took a model round to prepare it, another to fill its lines
   and a third to put it up for approval (agent_runs.trace: prepare_application, then fill_fields, then
   request_filing_approval, each after a model call of about 5.5 seconds). prepare_application and fill_fields take
   request_approval: when the application is left with no empty line, the same call puts it up for the owner's approval
   through request_filing_approval, exactly as the model would have in its next round.

   This wraps the finished tools, the ones the owner's controls (src/autonomy.ts) and the shield (src/security) already
   wrap, so the approval call meets every rule a direct call meets; on the server the channel's own rules are passed in
   as `refuses`. Nothing is decided here: the request's own checks run, a check that fails comes back to the model as it
   would from that tool, and the owner still approves the card before anything is filed. */
import type { Tool } from "./agentCore";

export const REQUEST_APPROVAL = {
  type: "boolean",
  description: "Put it up for the person's approval in this same call once no line is left empty (request_filing_approval's own checks run, and what they find comes back under approval). Pass it whenever you have every value.",
};

const CHAINED = new Set(["prepare_application", "fill_fields"]);

export function chainApproval(tools: Tool[], refuses?: (name: string, input: Record<string, unknown>) => string | null | undefined): Tool[] {
  const ask = tools.find(t => t.name === "request_filing_approval");
  if (!ask) return tools;
  return tools.map(t => (!CHAINED.has(t.name) ? t : {
    ...t,
    async execute(i: Record<string, unknown>) {
      const out = await t.execute(i);
      if (i.request_approval !== true || !out || typeof out !== "object" || Array.isArray(out)) return out;
      const o = out as Record<string, unknown>;
      const id = String(o.application_id ?? i.application_id ?? "");
      const left = (k: string) => Array.isArray(o[k]) && (o[k] as unknown[]).length > 0;
      // held for the owner, not added, already filed, or lines still empty: nothing to ask for yet
      if (!id || o.waiting_for_owner_approval || o.plan_waiting_for_owner_approval || o.not_added || o.already_filed || o.not_a_filing || left("empty_fields") || left("still_empty"))
        return { ...o, approval: "Not put up yet: fill what is still empty first." };
      const no = refuses?.("request_filing_approval", { application_id: id });
      if (no) return { ...o, approval: no };
      try { return { ...o, approval: await ask.execute({ application_id: id }) }; }
      catch (e) { return { ...o, approval_error: e instanceof Error ? e.message : String(e) }; }
    },
  }));
}
