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

/* The weld (2026-12-06, the founder's "Raptor" pass). Raptor 3 lost its parts by welding what had been bolted: the last
   round of a filing run was a model call of about 5.5 seconds whose only job was to say what the tools had just done
   ("The EIN application is up for your approval"). The model now writes those words with the call itself, as
   then_say, and when every call in the round comes back with its filing up for the owner's approval, the run ends on
   them with no further model call. Anything less than that (a line still empty, a document missing, a refusal, an
   error, a call without then_say, a tool that isn't a filing's last step) and the words are dropped: the model reads
   the results and writes the reply, as before. Nothing about approval changes: the card is the owner's, as ever. */
export const THEN_SAY = {
  type: "string",
  description: "The reply to end on if this call puts the filing up for approval: one or two plain sentences, in the person's language, saying what is up for their approval and anything they still decide. When every call in this round puts its filing up, the run ends with these words and no further model call; otherwise they're dropped and you write the reply after reading the results. Leave it out when you'll have more to say.",
};

const WELDABLE = new Set(["prepare_application", "fill_fields", "request_filing_approval"]);

/** The words a round may end on: each call's then_say, in order, but only when every call in the round is a filing's
 *  last step, carried then_say, and came back with its approval requested. Otherwise null, and the run goes on. */
export function weldedReply(calls: { name: string; input: Record<string, unknown>; content: unknown; error: boolean }[]): string | null {
  if (!calls.length) return null;
  const said: string[] = [];
  for (const c of calls) {
    const words = typeof c.input.then_say === "string" ? c.input.then_say.trim() : "";
    if (!WELDABLE.has(c.name) || !words || c.error) return null;
    let out: unknown = c.content;
    if (typeof out === "string") { try { out = JSON.parse(out); } catch { return null; } }
    if (!out || typeof out !== "object" || Array.isArray(out)) return null;
    const o = out as Record<string, unknown>;
    // up, and nothing in the result the person should hear that words written before it couldn't know (a line the check
    // corrected, a warning worth mentioning)
    const up = (x: unknown) => {
      if (!x || typeof x !== "object" || Array.isArray(x)) return false;
      const r = x as Record<string, unknown>;
      return (r.approval_requested === true || typeof r.approval_id === "string") && r.approval_requested !== false && !r.fixed_lines && !r.worth_mentioning && !r.errors;
    };
    if (!(c.name === "request_filing_approval" ? up(o) : up(o.approval))) return null;
    if (!said.includes(words)) said.push(words);
  }
  return said.join("\n\n").slice(0, 2000);
}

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
