// Undo by voice (src/voiceUndo.ts): what counts as "undo" said aloud, which held send it means, and that Odelia says
// something was taken back only when it was. Run from scripts/agent-test.ts.
import { readFileSync } from "node:fs";
import { B } from "../src/bi";
import { saidApprove } from "../src/voiceApprove";
import { saidUndo, undoAloud, undoApplies, undoPick, type HeldSend, type Took, type VoiceBatch } from "../src/voiceUndo";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
type Eq = (a: unknown, b: unknown, m: string) => void;

const held = (key: string, at: number, about = [key], where: HeldSend["where"] = "tab"): HeldSend => ({ key, where, title: B(`File the ${key}.`, `提交${key}。`), about, at });
const batchOf = (ids: string[], given: string[], over: boolean): VoiceBatch => ({ items: ids.map(id => ({ id, app: `app-${id}`, title: B(`File the ${id}`, `提交${id}`) })), stop: false, given, now: null, over });

export async function voiceUndoTests(ok: Ok, eq: Eq) {
  console.log("\n# Undo by voice: what counts as \"undo\"");
  const kind = (s: string) => { const u = saidUndo(s); return u ? `${u.firm ? "firm" : "soft"}${u.all ? " all" : ""}` : null; };
  for (const s of ["undo", "Undo.", "undo that", "No, undo it!", "Oh wait, undo that", "take it back", "Take that back please", "cancel that", "Cancel.", "don't send it", "Don’t send that.", "do not file it", "don't send it yet", "can you undo that?", "Could you take it back?", "unsend", "recall it", "撤销", "撤销。", "撤銷", "撤回", "撤回吧", "取消", "帮我撤销", "把它撤回来", "撤销刚才的", "别发了", "先别发", "不要提交", "别提交", "唔好發", "唔好send住", "取消发送", "別發", "幫我撤銷剛才那個", "把這個撤回來"])
    eq(kind(s), "firm", `"${s}" takes the last one back`);
  for (const s of ["undo all", "undo everything", "Take them all back", "cancel both", "stop everything", "don't send any of them", "全部撤销", "都撤回", "全部取消", "两个都撤销", "全部別發", "兩個都撤銷"])
    eq(kind(s), "firm all", `"${s}" takes all of them back`);
  for (const s of ["stop", "Stop!", "stop it", "stop stop", "wait", "no, wait", "hold on", "hold it", "停", "停下", "等等", "等一下", "等陣", "咪住", "慢着"])
    eq(kind(s), "soft", `"${s}" counts only for what was just approved aloud`);
  for (const s of ["undo?", "what does undo do?", "can I undo it?", "撤销吗", "能撤销吗？", "don't undo it", "don't stop", "don't cancel", "不要撤销", "别取消", "不取消", "no", "ok", "yes", "now", "approve", "批准", "stop by the county office", "wait for the inspection", "cancel my subscription", "undo the change to my hours", "don't send it to the landlord", "取消订阅", "取消明天的检查", "停车许可证", "等级评定", "how do I stop a filing", "stop the liquor license", ""])
    eq(kind(s), null, `"${s}" is not an undo`);
  for (const s of ["approve", "approve all", "批准", "全部批准", "yes, approve it"]) ok(!saidUndo(s) && saidApprove(s), `"${s}" is only ever an approval`);
  for (const s of ["undo", "stop", "don't send it", "撤销", "别发", "等一下"]) ok(!saidApprove(s), `"${s}" is never an approval`);
  eq(saidUndo("undo ".repeat(20)), null, "a long run of words is never one");
  // said in a hurry it comes twice; each part must be an undo on its own (LESSONS 2026-12-10 "undo said twice")
  for (const s of ["undo undo", "Undo. Undo.", "Undo! Undo that!", "cancel cancel", "Cancel, cancel!", "don't send it, don't send it", "Don't send! Don't send!", "Stop, undo!", "撤销撤销", "撤销，撤销", "撤銷撤銷", "别发别发", "别发，别发！", "撤回撤回", "唔好發唔好發", "undo undo undo undo"])
    eq(kind(s), "firm", `"${s}" said twice still takes the last one back`);
  for (const s of ["undo, undo all", "Undo all! Undo all!", "全部撤销，全部撤销"]) eq(kind(s), "firm all", `"${s}" takes all of them back`);
  for (const s of ["停停停", "wait wait", "Wait, wait!", "hold on, hold on"]) eq(kind(s), "soft", `"${s}" counts only for what was just approved aloud`);
  for (const s of ["don't stop, undo", "undo, don't undo", "approve, undo", "undo, approve", "Undo? Undo?", "stop by the county office, wait", "wait, I'll do it later", "不不不", "取消取消订阅", "cancel, cancel my subscription"])
    eq(kind(s), null, `"${s}" is not an undo`);

  console.log("\n# Undo by voice: which one it means");
  const one = { all: false, firm: true }, all = { all: true, firm: true }, stop = { all: false, firm: false };
  const old = held("autopilot", 10), a = held("a", 100, ["a"]), b2 = held("b", 101, ["filing-b", "app-b"], "server"), late = held("late", 200);
  const said = batchOf(["a", "b"], ["a", "b"], true);
  eq(undoPick(one, [old, a], null).map(h => h.key), ["a"], "the latest one");
  eq(undoPick(one, [old, a, b2], said).map(h => h.key), ["a", "b"], "a batch approved aloud together comes back together, a server filing found by its application");
  eq(undoPick(one, [old, a, b2, late], said).map(h => h.key), ["late"], "one approved by hand since is the latest");
  eq(undoPick(all, [old, a, b2, late], said).length, 4, "\"undo all\" is all of them");
  eq(undoPick(stop, [old, a, b2], said).map(h => h.key), ["a", "b"], "\"stop\" is only what was approved aloud");
  ok(!undoApplies(stop, [old], null) && !undoApplies(stop, [old], said), "a plain \"stop\" never touches a filing nobody just approved aloud");
  ok(undoApplies(stop, [a], said) && undoApplies(one, [old], null), "right after a spoken approval it does, and \"undo\" reaches any held send");
  ok(!undoApplies(one, [], null) && !undoApplies(one, [], said), "with nothing held, \"undo\" is an ordinary message to Odelia");
  ok(undoApplies(stop, [], batchOf(["a"], [], false)), "while she's still reading it back, \"stop\" counts before anything is held");

  console.log("\n# Undo by voice: taken back, then said");
  const run = async (u: typeof one, v: VoiceBatch | null, hs: HeldSend[], how: (h: HeldSend) => Took = () => "back") => {
    const undone: string[] = [];
    const text = await undoAloud(u, v, { held: async () => hs, undo: async h => { undone.push(h.key); return how(h); } });
    return { undone, text };
  };
  const r1 = await run(one, null, [old, a]);
  eq(r1.undone, ["a"], "only that one goes through Undo");
  ok(/^Taken back: File the a\. Nothing was sent\./.test(r1.text.en) && /Still set to go: File the autopilot\. Say "undo"/.test(r1.text.en), "she says what came back and what is still going", r1.text.en);
  ok(/^已撤回：提交a。没有发出任何内容/.test(r1.text.zh) && /仍将按时发出：提交autopilot/.test(r1.text.zh) && !/[•·—]/.test(r1.text.en + r1.text.zh), "in Chinese too, with no bullets, dots or em dashes", r1.text.zh);
  const r2 = await run(one, null, [a], () => "gone");
  ok(!/Taken back|Nothing was sent/.test(r2.text.en) && /Too late to take back: File the a\. It has already gone out/.test(r2.text.en) && /来不及撤回/.test(r2.text.zh), "one that went is never said to be back", r2.text.en);
  const r3 = await run(one, null, [a], () => "owner");
  ok(/Only an owner/.test(r3.text.en) && !/Taken back/.test(r3.text.en), "a member hears that only an owner can", r3.text.en);
  const r4 = await undoAloud(one, null, { held: async () => [a], undo: async () => { throw new Error("offline"); } });
  ok(/couldn't take back: File the a\. Tap Undo/.test(r4.en) && !/Taken back/.test(r4.en), "a failed call says so and where the button is", r4.en);
  const r5 = await run(one, said, []);
  eq([r5.undone, r5.text.en], [[], "Nothing is waiting to be sent."], "held a moment ago, not any more");

  // "stop" over the readback: nothing has been approved yet
  const v1 = batchOf(["a", "b"], [], false);
  const s1 = await run(stop, v1, [old]);
  ok(v1.stop && !s1.undone.length, "said over the readback, the batch stops and an older held send is left alone", s1.undone);
  ok(/^Stopped\. Not approved: File the a; File the b\. They're still waiting for you\./.test(s1.text.en) && /^已停下。未批准/.test(s1.text.zh), "and she says neither was approved", s1.text);
  // "stop" while the first of two is being approved: that one is waited for and undone, the second never starts
  let landed = false, finish = () => undefined as void;
  const v2 = batchOf(["a", "b"], ["a"], false);
  v2.now = new Promise<void>(res => { finish = () => { landed = true; res(); }; });
  const undone: string[] = [];
  const p = undoAloud(stop, v2, { held: async () => (landed ? [a] : []), undo: async h => { undone.push(h.key); return "back"; } });
  ok(v2.stop, "the rest of the batch stops at once, before anything is waited for");
  finish();
  const s2 = await p;
  eq(undone, ["a"], "the one on its way is waited for and taken back too");
  ok(/Taken back: File the a\. .*Not approved: File the b\./.test(s2.en), "both are told apart", s2.en);

  console.log("\n# Undo by voice: the button's own calls");
  const app = readFileSync("src/App.tsx", "utf8");
  const body = app.slice(app.indexOf("undoRef.current = (u, shown)"), app.indexOf("/* ---- Owner controls"));
  ok(/undoHold\(h\.key\)/.test(body) && /takeBackRef\.current\(h\.key, "undo"/.test(body) && /if \(!owner\) return "owner"/.test(body), "through undoHold and the file function's undo, an account's by an owner only");
  ok(!/approve\(|fileOne|sendHeld|sendFilingNow|requestFiling/.test(body), "and nothing in it can approve or send");
  ok(/if \(voice\) \{ const u = saidUndo\(q\); if \(u && undoRef/.test(app), "only something said aloud (typed text goes to Odelia)");
  const loop = app.slice(app.indexOf("voiceRef.current = (v: Said"), app.indexOf("undoRef.current = (u, shown)"));
  ok(/if \(batch\.stop\) break;/.test(loop) && /hearing\(\)/.test(loop), "a batch checks for a stop before each approval, and waits while someone is talking over the readback");
}
