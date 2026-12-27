// What earlier copies of a form taught and what a new one teaches (./room.ts), as Odelia's server asks for it: the built
// reader (./newform.js), with the database's four functions played by a table in memory. The merge itself is tested in
// supabase/tests/form_molds.sql, and three businesses filing one form end to end in scripts/agent-test.ts (templates).
import { assert, assertEquals } from "jsr:@std/assert@1";
import * as reader from "./newform.js";
import { room } from "./room.ts";

const FP = "a".repeat(64), WS = "11111111-1111-4111-8111-111111111111";
const box = (where: string, tip: string, y: number) => ({ label: tip, kind: "box", where, tip, page: 1, at: [40, y, 190, y + 18] });
const spots = [box("n", "Legal name of the business", 700), box("e", "Federal employer identification number", 660), box("p", "Number of parking spaces", 620), box("s", "Signature of applicant", 580)];
const facts = [["Legal business name", "Sunrise Noodle LLC"], ["EIN", "12-3456789"]].map(([l, v], i) => ({ id: "f" + i, group: "business", label: { en: l, zh: l }, value: { en: v, zh: v }, source: { en: "You told me", zh: "" } }));
const calls: [string, Record<string, unknown>][] = [];
const table = (found: unknown) => (fn: string, args: Record<string, unknown>) => { calls.push([fn, args]); return Promise.resolve({ data: fn === "form_mold_find" ? found : fn === "form_mold_learn" ? 1 : [], error: null }); };

Deno.test("a finished copy teaches what each box is for, never what is in it, and names nobody", async () => {
  calls.length = 0;
  const out = await room({ action: "learn", workspace: WS, fp: FP, name: "Food permit", official: true, app: "a1", spots, labels: {}, heads: {}, values: { n: "Sunrise Noodle LLC", e: "12-3456789", p: "14" }, facts, apps: [] }, table(null), reader) as Record<string, unknown>;
  assertEquals(out, { held: true, boxes: 2, asks: 1 });
  const [fn, args] = calls[0], sent = JSON.stringify((args as { p_copy: unknown }).p_copy);
  assertEquals(fn, "form_mold_hold");
  assert(!/Sunrise|3456789|"14"/.test(sent) && !sent.includes(WS), "no answer and no workspace leaves with the lesson");
  const boxes = (args as { p_copy: { boxes: Record<string, Record<string, unknown>> } }).p_copy.boxes;
  assertEquals([boxes.n.m, boxes.e.m, boxes.p.q, boxes.s.e], [["legal_name|"], ["ein|"], true, 1]);
});
Deno.test("the owner's yes keeps it at once", async () => {
  calls.length = 0;
  assertEquals(await room({ action: "learn", confirmed: true, workspace: WS, fp: FP, name: "Food permit", app: "a1", spots, labels: {}, heads: {}, values: { n: "Sunrise Noodle LLC" }, facts, apps: [] }, table(null), reader), { learned: true, copies: 1, boxes: 1, asks: 0 });
  assertEquals(calls[0][0], "form_mold_learn");
});
Deno.test("the next business starts from the template, and an unreachable one never stops the form", async () => {
  const mold = { same: { name: "Food permit", copies: 2, boxes: { n: { by: ["x", "y"], l: "Legal name of the business", m: ["legal_name|"] }, e: { by: ["x", "y"], l: "Line 7", m: ["ein|"] }, p: { by: ["x", "y"], q: true, l: "Number of parking spaces" }, s: { by: ["x", "y"], e: 2 } } }, near: [] };
  const code = spots.map((x) => (x.where === "e" ? { ...x, tip: undefined, label: "f1_7", where: "e" } : x));
  const words = await room({ action: "words", workspace: WS, fp: FP }, table(mold), reader) as { copies: number; labels: Record<string, string> };
  assertEquals([words.copies, words.labels.e], [2, "Line 7"]);
  const out = await room({ action: "work_out", workspace: WS, fp: FP, names: ["n", "e", "p", "s"], spots: code, labels: {}, heads: {}, facts, apps: [], lang: "en" }, table(mold), reader) as { write_now: { box: string; value: string }[]; template: { copies: number } };
  assertEquals(Object.fromEntries(out.write_now.map((b) => [b.box, b.value])), { n: "Sunrise Noodle LLC", e: "12-3456789" });
  assertEquals(out.template.copies, 2);
  const down = await room({ action: "work_out", workspace: WS, fp: FP, names: [], spots, labels: {}, heads: {}, facts, apps: [], lang: "en" }, () => Promise.reject(new Error("down")), reader) as { reading: { boxes: number } };
  assertEquals(down.reading.boxes, 4);
  assertEquals(await room({ action: "learn", workspace: "not-a-workspace", fp: FP, spots, values: { n: "x" } }, table(null), reader), null);
});
