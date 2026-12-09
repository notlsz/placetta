/* npm run test:learned: the rules Odelia learned from her own evaluation (src/prompt/learned.ts) reach her
   instructions on the server's own path (runRounds, what agent-run runs), after them and never instead of them; with
   none, the instructions are byte for byte what rules() writes; and the optimizer's pull request rewrites only the
   LEARNED line, with any text kept exactly. */
import { readFileSync } from "node:fs";
import { runRounds, startState, type Send } from "../src/serverRun";
import { SAMPLE_WS } from "../src/sample";
import type { Workspace } from "../src/model";
import { LEARNED, learnedSource, tryLearned, withLearned } from "../src/prompt/learned";

let fails = 0;
const ok = (c: unknown, name: string, detail?: unknown) => { if (c) console.log("ok  ", name); else { fails++; console.log("FAIL", name, detail ?? ""); } };
const textOf = (system: unknown): string => typeof system === "string" ? system : Array.isArray(system) ? system.map((b: { text?: string }) => b?.text ?? "").join("\n") : "";

let breaks: number[] = [];
async function systemOnce(): Promise<string> {
  let w: Workspace = structuredClone(SAMPLE_WS);
  let seen = "";
  const send: Send = async (body) => {
    if (!seen) { seen = textOf((body as { system?: unknown }).system); breaks = (body as { cache_breaks?: number[] }).cache_breaks ?? []; }
    return { content: [{ type: "text", text: "Done." }], stop_reason: "end_turn" };
  };
  await runRounds({ state: startState([], "What's due this week?"), ws: () => w, apply: (p) => { w = p(w); }, step: () => undefined, send, lang: "en", deep: false, account: true,
    signal: new AbortController().signal, until: Date.now() + 30_000, research: false });
  return seen;
}

ok(LEARNED === "", "the repository ships with no learned rules until a person merges some");
const plain = await systemOnce();
ok(plain.length > 1000 && !plain.includes("Rules learned from Placetta's own evaluation"), "with none, the instructions carry no learned section");
ok(withLearned("You are Odelia.") === "You are Odelia.", "with none, withLearned changes nothing, byte for byte");
ok(withLearned("") === "", "no instructions (the public app's bundle): nothing is added");

const rule = "Name the agency and the form in your first line.";
tryLearned(rule);
const taught = await systemOnce();
tryLearned(null);
const at = taught.indexOf("Rules learned from Placetta's own evaluation");
ok(at > 0 && taught.indexOf(rule) > at, "a learned rule reaches the instructions on the server's path", taught.slice(Math.max(0, at - 50), at + 300));
ok(taught.indexOf("You are Odelia") >= 0 && taught.indexOf("You are Odelia") < at, "it comes after Odelia's own instructions, never before or instead of them");
ok(/the rules above win/.test(taught), "and it tells the model the rules above win where they differ");
const ws = taught.indexOf("\nWorkspace:\n");
ok(ws > 0 && taught.indexOf(rule) < ws, "the learned rules come before the workspace, never among its data", { rule: taught.indexOf(rule), ws });
ok(breaks.length > 0 && taught.slice(0, breaks[0]).includes(rule), "and inside the part the prompt cache keeps (the first cache break)", { breaks, at: taught.indexOf(rule) });
ok(withLearned("Rules.\n\nWorkspace:\n{}") === "Rules.\n\nWorkspace:\n{}", "with none, a prompt with a workspace is unchanged too");
tryLearned("Be brief.");
ok(withLearned("Rules.\n\nWorkspace:\n{\"a\":1}").endsWith("Be brief.\n\nWorkspace:\n{\"a\":1}"), "the block goes right before the workspace, which stays last");
ok(withLearned("Rules only.").endsWith("Be brief."), "a prompt with no workspace gets the block at its end");
tryLearned(null);
ok(!(await systemOnce()).includes(rule), "a trial ends when it's cleared: the next run is back to the live rules");

const file = readFileSync("src/prompt/learned.ts", "utf8");
const tricky = 'Quote "exact" words.\nUse `backticks` and ${braces} as plain text.';
const next = learnedSource(file, tricky);
const line = /^export const LEARNED: string = (.*);$/m.exec(next)?.[1] ?? "";
ok(JSON.parse(line) === tricky.trim(), "the optimizer's rewrite keeps any text exactly, quotes, backticks and ${} included", line);
ok(next.replace(/^export const LEARNED: string = .*;$/m, "") === file.replace(/^export const LEARNED: string = .*;$/m, ""), "and it changes nothing in the file but that one line");

console.log(fails ? `\n${fails} failed` : "\nall passed");
process.exit(fails ? 1 : 0);
