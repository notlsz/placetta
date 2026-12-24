// "Stop" while Odelia works (src/voiceStop.ts): what counts as a stop of the job in hand, what she says once it is
// stopped, and that the live conversation's stop_task stops the chat's run through the Stop button's own call. Run from
// scripts/agent-test.ts.
import { readFileSync } from "node:fs";
import { B } from "../src/bi";
import { saidApprove } from "../src/voiceApprove";
import { saidUndo } from "../src/voiceUndo";
import { saidStop, stoppedSaid } from "../src/voiceStop";
import { answerTool } from "../src/voice/realtime";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
type Eq = (a: unknown, b: unknown, m: string) => void;

export async function voiceStopTests(ok: Ok, eq: Eq) {
  console.log("\n# Stop while she works: what counts");
  for (const s of ["stop", "Stop!", "Stop.", "stop it", "stop that", "Stop now", "stop right now", "Odelia, stop", "Odelia stop", "please stop", "no, stop!", "stop stop", "Stop, stop!", "stop working", "stop what you're doing", "Stop what you’re doing.", "halt", "abort", "cancel", "Cancel that", "cancel it", "cancel the job", "never mind", "Nevermind", "forget it", "that's enough", "停", "停！", "停下", "停下来", "停止", "停一下", "先停", "快停下", "请停止", "請停止", "停住", "打住", "算了", "别做了", "別做了", "不用做了", "唔好做", "取消", "停停停", "Odelia，停下", "停，停！"])
    ok(saidStop(s), `"${s}" stops the job in hand`);
  // 2026-12-16 bug hunt: Traditional and Cantonese ones queued behind the job (a fold that missed 來 and 夠, and no 喇 or 唔該)
  for (const s of ["停下來", "請停下來", "停下來吧", "Odelia，停下來", "唔好做喇", "停低喇", "停手喇", "唔該停低", "唔好搞喇", "唔使做喇", "夠了", "够了", "停一停", "先停一停", "不要再做了", "別再做了", "別再弄喇", "Stop doing it", "stop working on it"])
    ok(saidStop(s), `"${s}" stops the job in hand`);
  for (const s of ["", "wait", "hold on", "不要停下來", "別再停", "够不够", "唔使停", "不要再做那个许可证", "夠用嗎", "undo", "undo that", "don't stop", "don't cancel", "stop?", "can you stop?", "how do I stop a filing", "stop the liquor license", "stop by the county office", "cancel my subscription", "cancel the inspection tomorrow", "never mind the hours, do the permit", "stop the run and file the permit", "approve", "批准", "撤销", "等等", "不要停", "别停", "停车许可证", "取消订阅", "取消明天的检查", "停业登记", "算一下费用", "stop ".repeat(12)])
    ok(!saidStop(s), `"${s}" is not a stop of the job`);
  for (const s of ["stop", "cancel", "停下", "算了"]) ok(!saidApprove(s), `"${s}" is never an approval`);
  // a held send's undo comes first in the chat (App.tsx ask): "stop" there only counts right after an approval aloud
  ok(!!saidUndo("stop") && saidStop("stop"), "\"stop\" is both: an undo only right after an approval aloud, else a stop of the job");

  console.log("\n# Stop while she works: what she says");
  const steps = [B("Reading Placetta's forms library for San Jose", "查阅快哉表格库中圣何塞的资料"), B("Comparing with your workspace", "与您的工作区比对")];
  const w = stoppedSaid({ steps, left: [] });
  eq(w.en, "Stopped after 2 steps. The last: Comparing with your workspace. Ask again whenever you want it picked back up.", "how far it got and the step it was on");
  eq(w.zh, "已停止，共进行了 2 步。最后一步：与您的工作区比对。需要继续时，再告诉我即可。", "the same in Chinese");
  eq(stoppedSaid({ steps: steps.slice(0, 1), left: [] }).en.split(".")[0], "Stopped after 1 step", "one step is a step");
  eq(stoppedSaid({ steps: [], left: [] }).en, "Stopped before the first step. Ask again whenever you want it picked back up.", "stopped before anything ran");
  const held = stoppedSaid({ steps, left: [B("File the seller's permit.", "提交销售许可证。")] });
  ok(held.en.includes("doesn't take back what's still set to go: File the seller's permit. Tap Undo in Updates for that."), "a send still counting down is named, and how to take it back", held.en);
  ok(held.zh.includes("仍将按时发出的内容：提交销售许可证。如需撤回，请在“动态”中点“撤销”。"), "the same in Chinese", held.zh);
  const many = stoppedSaid({ steps, left: ["a", "b", "c", "d", "e"].map(x => B(`File ${x}`, `提交${x}`)) });
  ok(many.en.includes("File a; File b; File c; and 2 more. Tap Undo in Updates for those."), "five held are three named and the count", many.en);
  for (const x of [w, held, many]) ok(!/[—–•·]/.test(x.en + x.zh), "no dashes or dots between items");

  console.log("\n# Stop while she works: the live conversation's stop_task");
  const calls: { name: string; args: Record<string, unknown> }[] = [];
  const call = async (name: string, args: Record<string, unknown>) => { calls.push({ name, args }); return { ok: true, result: "Recorded." }; };
  let stops = 0, asked = "";
  const r1 = JSON.parse(await answerTool({ name: "stop_task", args: {} }, { mode: "talk", call, ask: t => { asked = t; }, stop: () => { stops++; return w.en; } }));
  eq(stops, 1, "stop_task presses the chat's stop once");
  ok(r1.ok && String(r1.result).includes(w.en), "and the brain is given what she says of where it stands", r1);
  await new Promise(res => setTimeout(res, 0));
  eq(calls.map(c => [c.name, c.args.stopped]), [["stop_task", true]], "the server only records that it stopped");
  eq(asked, "", "and nothing is asked of Odelia in the chat");
  const r2 = JSON.parse(await answerTool({ name: "stop_task", args: {} }, { mode: "talk", call, ask: () => undefined, stop: () => null }));
  ok(!r2.ok && /Nothing is running/.test(r2.result), "with nothing running it says so, and claims no stop", r2);
  stops = 0;
  const r3 = JSON.parse(await answerTool({ name: "stop_task", args: {} }, { mode: "rehearse", call, ask: () => undefined, stop: () => { stops++; return "x"; } }));
  ok(stops === 0 && /Rehearsal/.test(r3.result), "a rehearsal stops nothing");

  console.log("\n# Stop while she works: wired to the Stop button's own call");
  const app = readFileSync("src/App.tsx", "utf8");
  ok(/if \(saidStop\(q\) && stopChatRef\.current\(\)\) return;/.test(app), "the chat's ask stops the job before anything can queue it");
  const askBody = app.slice(app.indexOf("const ask = useCallback("), app.indexOf("const voiceRef = useRef"));
  ok(askBody.indexOf("saidStop(q)") > askBody.indexOf("undoRef.current(u, q)") && askBody.indexOf("saidStop(q)") < askBody.indexOf("setQueued("), "after an undo aloud, before the queue and the run beside it");
  const body = app.slice(app.indexOf("stopChatRef.current = () =>"), app.indexOf("/* Undo by voice"));
  ok(/if \(!busyRef\.current \|\| !abort\.current \|\| abort\.current\.signal\.aborted\) return null;/.test(body) && /abort\.current\.abort\(\);/.test(body), "it stops only a run that is going, through the same abort as the button");
  ok(!/approve\(|undoHold|takeBack|sendFilingNow|startRun/.test(body), "and stopping can't approve, undo or start anything");
  ok(/const w = stoppedWords\.current;[^]*?reply: \{ text: \[w \?\? B\("Stopped\.", "已停止。"\)\] \}/.test(app), "the stopped turn says where it stands, the button's still says Stopped.");
  // a DOMException's own numeric code (AbortError's is 20) once made every stop in the browser "I couldn't reach the agent"
  ok(/const code = \(err as Error\)\?\.name === "AbortError" \? "cancelled" : typeof own === "string" \? own : "upstream_error";/.test(app), "an AbortError is read as a stop before any code it carries");
  const talk = readFileSync("src/Talk.tsx", "utf8");
  ok(/stop: \(\) => stopSaid\(\)\?\.\[zh \? "zh" : "en"\] \?\? null/.test(talk), "the Talk sheet hands stop_task the chat's stop");
  const server = readFileSync("supabase/functions/voice/index.ts", "utf8");
  ok(/name: "stop_task"/.test(server) && /call stop_task/.test(server), "the talk brain has stop_task and is told when to call it");
  ok(/if \(name === "stop_task"\) \{[^}]*note\([^]*?return json\(200, \{ ok: true, result: "Recorded\." \}\);/.test(server), "the server only records it");
}
