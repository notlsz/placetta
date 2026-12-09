/* Rules Odelia learned from her own evaluation (scripts/eval/optimize.ts; docs/SELF-IMPROVEMENT.md, gap 3).

   The optimizer (GEPA's loop over the live evaluation) proposes a new LEARNED as a pull request that changes only this
   file, with the scores that earned it: better on scenarios the rewrite never read, and refused in code if it loosens
   a safety rule. A person reads it and merges it, or doesn't. Odelia's instructions are what src/live.ts rules() writes,
   with these at the end of their rules, before the workspace: inside the part the prompt cache keeps
   (src/odeliaMemory/cache.ts splits there), never among the workspace's data. Where the two differ, the rules above
   win, and they say so to the model.

   Server-only (docs/SECURITY.md): this is prompt text, so the app never imports it (vite.config.ts SERVER_ONLY,
   scripts/leak-test.mjs). Empty: Odelia's instructions are exactly what rules() writes, byte for byte. */
import { VOLATILE_AT } from "../odeliaMemory/cache";

export const LEARNED: string = "";

let trial: string | null = null;
/** The live evaluation tries a candidate in place of LEARNED (scripts/live-eval.ts --learned); the server never calls it. */
export function tryLearned(text: string | null) { trial = text; }

/** Odelia's instructions with the learned rules at the end of their rules (before the workspace, where the prompt
 *  cache's stable part ends), or unchanged when there are none, or no instructions. */
export function withLearned(instructions: string): string {
  const t = (trial ?? LEARNED).trim();
  if (!t || !instructions) return instructions;
  const block = `\n\nRules learned from Placetta's own evaluation (each proposed from the evidence of runs that went wrong and approved by a person; where one differs from the rules above, the rules above win):\n${t}`;
  const at = instructions.indexOf(VOLATILE_AT);
  return at < 0 ? instructions + block : instructions.slice(0, at) + block + instructions.slice(at);
}

/** This file with a new LEARNED: what the optimizer writes for its pull request. The text goes in as a JSON string,
 *  which is a valid TypeScript string literal whatever it holds. */
export function learnedSource(current: string, text: string): string {
  const out = current.replace(/^export const LEARNED: string = .*;$/m, `export const LEARNED: string = ${JSON.stringify(text.trim())};`);
  if (out === current && JSON.stringify(text.trim()) !== JSON.stringify(LEARNED)) throw new Error("src/prompt/learned.ts: the LEARNED line wasn't found");
  return out;
}
