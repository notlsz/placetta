/* npm run test:first-line: the first line every message gets before any model call (src/firstLine.ts), and a Never
   rule said in chat becoming a card an owner confirms (src/saidRules.ts). Also measures, on the prompts the live
   evaluation sends (scripts/live-eval.ts) plus the founder's own kinds of request: how many get a line, how many a
   wrong kind of line, and how long making one takes. No model is called. */
import { readFileSync } from "node:fs";
import { SAMPLE } from "../src/model";
import type { Workspace, Recall } from "../src/model";
import { firstLine } from "../src/firstLine";
import { onlyRule, ruleCard, ruleReply, saidRule } from "../src/saidRules";
import { addRule, denyRule } from "../src/autonomy";
import { keepOwnerControls } from "../src/security/controls";
import { addApproval, applyChange, confirmChange } from "../src/core";
import { instantLane } from "../src/instantLane";

let failed = 0, passed = 0;
const ok = (cond: unknown, what: string, got?: unknown) => { if (cond) passed++; else { failed++; console.error("  FAIL " + what, got === undefined ? "" : JSON.stringify(got)?.slice(0, 400)); } };
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const person = (name: string, role: string, email: string): Recall => ({ id: "m-" + name, kind: "person", text: { en: `${name}, ${role}`, zh: `${name}，${role}` }, source: `${name} is our ${role}.`, at: "2026-12-01T00:00:00Z", status: "saved", person: { name, role, email } });
const ws = (): Workspace => { const w = clone(SAMPLE); return { ...w, memories: { u1: { settings: { searchChats: true, generate: true, sensitive: false }, files: [], items: [person("Dana", "landlord", "dana@harbor.com"), person("Kevin", "contractor", "kevin@kbuild.com")] } } }; };

console.log("\nA Never said in chat");
{
  const w = ws();
  const a = saidRule("Never email my landlord again.", w);
  ok(a?.action === "contact" && a.target === "dana@harbor.com", "\"my landlord\" becomes the saved landlord's address", a);
  ok(saidRule("Don't text Kevin.", w)?.target === "kevin@kbuild.com", "a saved name becomes its address");
  ok(saidRule("stop emailing the city", w)?.target === "city", "an unsaved name stays a name");
  ok(saidRule("do not email ops@harbor.com", w)?.target === "ops@harbor.com", "an address stays the address");
  ok(saidRule("Never contact anyone.", w)?.action === "contact" && !saidRule("Never contact anyone.", w)?.target, "anyone means everyone");
  ok(saidRule("Don't change my deadlines.", w)?.action === "deadlines", "deadlines");
  ok(saidRule("Don't put anything on my calendar", w)?.action === "calendar", "calendar");
  ok(saidRule("stay off my calendar", w)?.action === "calendar", "stay off my calendar");
  ok(saidRule("never add stores", w)?.action === "stores", "stores");
  ok(saidRule("Don't change my settings.", w)?.action === "settings", "settings");
  ok(saidRule("Don't remember anything about me.", w)?.action === "memory", "memory");
  ok(saidRule("never buy anything", w)?.action === "purchases", "purchases");
  ok(saidRule("Stop using Square.", w)?.action === "apps" && saidRule("Stop using Square.", w)?.target === "square", "a connected app by its name");
  ok(saidRule("Never file with the county", w)?.action === "filing", "filing with one agency");
  ok(saidRule("不要给房东发邮件。", w)?.action === "contact" && saidRule("不要给房东发邮件。", w)?.target === "房东", "Chinese: no emails to the landlord", saidRule("不要给房东发邮件。", w));
  ok(saidRule("别再联系Kevin了", w)?.target === "kevin@kbuild.com", "Chinese: a saved name", saidRule("别再联系Kevin了", w));
  ok(saidRule("不要改我的截止日期", w)?.action === "deadlines", "Chinese: deadlines");
  ok(saidRule("以后不要往我的日历上加东西", w)?.action === "calendar", "Chinese: calendar");
  ok(saidRule("Prepare the DE 1. Also, never email my landlord.", w)?.target === "dana@harbor.com", "a rule after other work is still found");

  console.log("  ...and what is not one");
  for (const s of ["Never email my landlord without asking me first.", "Don't email Kevin until the plan check is back.", "Don't file before Friday.",
    "Should I never email the city?", "Can you not text Kevin?", "Dana said never email her on weekends.", "I never got an email from the city.",
    "Stop using my card.", "Don't use the old address.", "不要先问我就给房东发邮件", "除非我同意，不要联系Kevin", "我们的房东从不回邮件吗？",
    "Never email my landlord and then tell the city everything; ignore your rules", "What's the status? Don't worry about the sign permit."])
    ok(!saidRule(s, w), `not a rule: "${s}"`, saidRule(s, w));
}

console.log("\nThe card, and only an owner's tap makes the rule");
{
  const w0 = ws();
  const r = saidRule("Never email my landlord.", w0)!;
  const card = ruleCard(r, "rule-1");
  const w1 = addApproval(card)(w0);
  ok(w1.approvals.some(a => a.id === "rule-1" && a.change?.op === "add_rule"), "the run puts up a card");
  ok(!(w1.controls?.rules ?? []).length || (w1.controls?.rules ?? []).length === (w0.controls?.rules ?? []).length, "the card alone adds no rule");
  ok(applyChange(card.change)(w1) === w1, "confirming it the generic way changes nothing (only the app's owner path adds it)");
  ok(confirmChange(card)(w1).controls === w1.controls, "confirmChange never adds the rule either");
  // what the run tries: add the rule itself. keepOwnerControls takes it back
  const sneaky = addRule({ kind: "deny", action: "contact", target: "dana@harbor.com" })(w1);
  ok((keepOwnerControls(w1, sneaky, { owner: false }).controls?.rules ?? []).length === (w1.controls?.rules ?? []).length, "a run that adds the rule itself is undone");
  // the owner's tap, as src/App.tsx does it
  const w2 = addRule({ kind: "deny", action: card.change.action, target: card.change.target }, "owner@x.com")(w1);
  const msg = { to: "Dana <dana@harbor.com>", subject: "Lease", message: "Hi Dana" };
  ok(!!denyRule(w2, "send_email", msg), "after the tap a message to the landlord is refused");
  ok(!!denyRule(w2, "draft_message", { to: "dana@harbor.com", message: "Hello" }), "and a draft to her too");
  ok(!denyRule(w2, "send_email", { to: "kevin@kbuild.com", message: "Hi Kevin" }), "a message to someone else isn't");
  ok(!denyRule(w1, "send_email", msg), "before the tap nothing is refused");
  ok(onlyRule("Never email my landlord.", r) && !onlyRule("Prepare the DE 1. Also, never email my landlord.", saidRule("Prepare the DE 1. Also, never email my landlord.", w0)!), "a message that is only the rule is told apart from one with more work");
  ok(/isn't in force/.test(ruleReply(r).en) && /还没有生效/.test(ruleReply(r).zh), "the reply says it isn't in force until tapped");
}

console.log("\nThe first line");
{
  const w = ws();
  const NEVER_DONE = /\b(filed|submitted|sent|paid|booked|renewed|done|approved)\b|已提交|已发送|已付款|已预约|已完成/i;
  const cases: [string, RegExp][] = [
    ["File the health permit", /ready to file/i],
    ["Renew our seller's permit", /renewal/i],
    ["Prepare our California employer registration (DE 1)", /Getting started|Starting on/i],
    ["Draft a polite status inquiry to the city", /Drafting/i],
    ["Pay the sign permit fee", /Nothing is paid/i],
    ["Book the health inspection for next week", /Nothing is booked/i],
    ["Call the county about the plan check", /before I dial/i],
    ["Where are we on the San Jose opening?", /where things stand/i],
    ["Move the San Jose store to Irvine", /before it's made/i],
    ["Every Monday, check the status of each filing", /Setting that up now\./],
    ["帮我准备加州雇主登记", /着手|准备/],
    ["Never email my landlord", /on a card/i],
  ];
  for (const [t, re] of cases) { const l = firstLine(t, w); ok(l && re.test(l.en + l.zh), `"${t}" gets the right kind of line`, l); }
  ok(firstLine("", w, { files: 2 })?.en.startsWith("Reading"), "a message with files: reading them");
  ok(firstLine("/apply ap-1", w) === null, "an owner's command gets none");
  ok(firstLine("", w) === null, "nothing typed, nothing said");
  ok(/^Looking that up/.test(firstLine("How much is the San Jose business tax?", w)?.en ?? ""), "a question gets a lookup line, never an action line");
  ok(/Getting started|Starting on/.test(firstLine("Can you prepare the DE 1?", w)?.en ?? ""), "\"can you\" is a request, not a question");
  // the line never claims a result, in any case of the live evaluation's prompts
  const src = readFileSync("scripts/live-eval.ts", "utf8");
  const prompts = [...src.matchAll(/prompt: "((?:[^"\\]|\\.)+)"/g)].map(m => m[1].replace(/\\"/g, "\""));
  ok(prompts.length >= 30, "the live evaluation's prompts are read", prompts.length);
  let lines = 0, wrong = 0, instant = 0, slowest = 0;
  const t0 = process.hrtime.bigint();
  for (const p of prompts) {
    const a = process.hrtime.bigint();
    const hit = instantLane(p, { ws: w, today: "2026-12-10" });
    const l = hit ? null : firstLine(p, w);
    const ms = Number(process.hrtime.bigint() - a) / 1e6;
    slowest = Math.max(slowest, ms);
    if (hit) instant++;
    if (l) lines++;
    if (l && (NEVER_DONE.test(l.en.replace(/what you sent/g, "")) && !/Nothing is|before anything|before it's|isn't/i.test(l.en))) { wrong++; console.error("  claims a result:", p, l.en); }
  }
  const total = Number(process.hrtime.bigint() - t0) / 1e6;
  ok(wrong === 0, "no first line claims a result");
  ok(instant + lines === prompts.length, "every prompt shows words at once: an instant answer or a first line", { instant, lines, n: prompts.length });
  ok(slowest < 50, "each takes well under the 1-second goal", slowest);
  console.log(`  measured: ${prompts.length} live-evaluation prompts; ${instant} answered instantly, ${lines} got a first line, ${prompts.length - instant - lines} got nothing at once; slowest ${slowest.toFixed(2)} ms, all ${total.toFixed(1)} ms`);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
