// Undo by text (src/textUndo.ts): an owner's "undo", "撤销" or "undo the seller's permit" from their verified number
// takes a held send back with the Undo button's own step, for an owner only; with nothing held it goes to Odelia. The
// routing (odelia-sms and _shared/text_undo.ts: the carriers' STOP and CANCEL first, the database's undo, a stranger never) is tested in
// supabase/functions/odelia-sms/index_test.ts. Run from scripts/agent-test.ts.
import { forText, textUndo, type HeldRow, type TextUndoIO } from "../src/textUndo";
import { textUndoSaid } from "../src/voiceUndo";
import { takenBack, dropApproval, setApp } from "../src/core";
import { textApprove, type TextApproveIO } from "../src/textApprove";
import { card, seller, ws } from "./autopilot-test";
import { B } from "../src/bi";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
type Eq = (a: unknown, b: unknown, m: string) => void;

const row = (id: string, en: string, zh: string, at: string, workspace_id = "ws-1"): HeldRow =>
  ({ id, workspace_id, app_id: "app-" + id, title: B(en, zh), approved_at: at, send_after: null });
const SELLER = row("f-seller", "File the seller's permit", "提交销售许可证", "2026-12-16T12:00:00Z");
const SIGN = row("f-sign", "File the sign permit", "提交招牌许可", "2026-12-16T12:05:00Z");

/** A stand-in for agent-run's io: the held rows, who may undo which, and what the database says. */
function io(rows: HeldRow[], o: { owner?: string[]; tooLate?: string[] } = {}) {
  let held = [...rows];
  const undone: string[] = [];
  const x: TextUndoIO = {
    held: async () => held,
    undo: async r => {
      if (!(o.owner ?? ["ws-1"]).includes(r.workspace_id)) return "owner";
      if (o.tooLate?.includes(r.id)) return "gone";
      undone.push(r.id); held = held.filter(h => h.id !== r.id);
      return "back";
    },
  };
  return { x, undone };
}

export async function textUndoTests(ok: Ok, eq: Eq) {
  console.log("\n# Undo by text: the Undo button's step, from the owner's own number");

  // the words: firm undos and names; "wait" and "hold on" are an aloud thing (right after a spoken approval)
  for (const t of ["undo", "UNDO", "Undo it", "undo!", "don't send it", "do not send that", "cancel it", "undo all", "撤销", "撤銷", "撤回", "撤销撤销", "undo the seller's permit", "撤销销售许可证"]) ok(!!textUndoSaid(t), `"${t}" is an undo by text`);
  for (const t of ["wait", "hold on", "stop", "What's due this month?", "yes", "undo?", ""]) ok(!textUndoSaid(t), `"${t}" isn't an undo by text`);
  ok(textUndoSaid("undo all")?.all === true && textUndoSaid("undo the seller's permit")?.name === "seller's permit", "all, and a name, are read");

  // nothing held: not an undo now, so Odelia answers it
  { const { x, undone } = io([]); eq(await textUndo("undo", x), null, "nothing held: it goes to Odelia"); eq(undone, [], "nothing taken back"); }
  // "undo the change to my hours" names no send and no filing: Odelia's, even with something held
  { const { x, undone } = io([SELLER]); eq(await textUndo("undo the change to my hours", x), null, "a name that's no send and no filing: Odelia's"); eq(undone, [], "nothing taken back"); }
  { const { x, undone } = io([SELLER]); eq(await textUndo("wait", x), null, "a soft word is not an undo by text"); eq(undone, [], "nothing taken back"); }

  // one held: taken back, and said so
  { const { x, undone } = io([SELLER]); const s = await textUndo("undo", x);
    eq(undone, ["f-seller"], "one held: that one is taken back");
    ok(!!s && /^Taken back: File the seller's permit\. Nothing was sent\./.test(s.en) && /已撤回：提交销售许可证/.test(s.zh), "and said in plain words", s); }
  // two held: "undo" means the latest, and the other is named as still going, with the text's word for it
  { const { x, undone } = io([SELLER, SIGN]); const s = await textUndo("undo", x);
    eq(undone, ["f-sign"], "two held: the latest approved is taken back");
    ok(!!s && /Still set to go: File the seller's permit\. Reply "undo" to take it back too\./.test(s.en) && /回复“撤销”可一并撤回/.test(s.zh) && !/\bSay\b|说“/.test(s.en + s.zh), "the other is named, with Reply where a voice says Say", s); }
  { const { x, undone } = io([SELLER, SIGN]); await textUndo("undo all", x); eq(undone.sort(), ["f-seller", "f-sign"], "undo all: both"); }
  { const { x, undone } = io([SELLER, SIGN]); await textUndo("撤销全部", x); eq(undone.sort(), ["f-seller", "f-sign"], "撤销全部: both"); }
  // by its name
  { const { x, undone } = io([SELLER, SIGN]); const s = await textUndo("undo the seller's permit", x);
    eq(undone, ["f-seller"], "by its name: the one it fits, not the latest"); ok(!!s && /Still set to go: File the sign permit/.test(s.en), "the other is named", s); }
  { const { x, undone } = io([SELLER, SIGN]); await textUndo("撤销销售许可证", x); eq(undone, ["f-seller"], "by its Chinese name"); }
  { const { x, undone } = io([SELLER, SIGN]); const s = await textUndo("undo the permit", x);
    eq(undone, [], "two fit the name: nothing is guessed");
    ok(!!s && /^Which one\? 2 waiting fit "permit"/.test(s.en) && /Reply "undo" with more of its name/.test(s.en) && /请回复更完整的名称/.test(s.zh), "both are named and it asks", s); }
  { const { x, undone } = io([SELLER]); const s = await textUndo("undo the liquor license", x);
    eq(undone, [], "a filing's name that fits nothing held: nothing taken");
    ok(!!s && /Nothing waiting is called "liquor license"\. Still set to go: File the seller's permit/.test(s.en), "and what is still going is named", s); }

  // only an owner; and one that already went says so
  { const { x, undone } = io([row("f-other", "File the health permit", "提交卫生许可", "2026-12-16T12:00:00Z", "ws-2")]); const s = await textUndo("undo", x);
    eq(undone, [], "a member who isn't an owner of that workspace: nothing taken");
    ok(!!s && /Only an owner of this workspace can take back: File the health permit/.test(s.en), "and told why", s); }
  { const { x } = io([SELLER], { tooLate: ["f-seller"] }); const s = await textUndo("undo", x);
    ok(!!s && /Too late to take back: File the seller's permit\. It has already gone out\./.test(s.en), "the window closed: said as gone", s); }
  // a row with no title still reads as a sentence
  { const { x } = io([{ ...SELLER, title: undefined as unknown as typeof SELLER.title }]); const s = await textUndo("undo", x); ok(!!s && /Taken back: A filing\./.test(s.en), "a filing with no title is still named", s); }

  ok(forText(B('Say "undo all" to take them back too.', "说“全部撤销”可一并撤回。")).en === 'Reply "undo all" to take them back too.', "forText: Say becomes Reply");

  // the card is open again, as the app's Undo leaves it
  const w = ws([seller()], null);
  const filed = setApp("seller", { status: "filing" })(dropApproval("ap-seller")(w));
  ok(!filed.approvals.length && filed.closed.length === 1, "approved: the card closed");
  const back = takenBack("seller", "undo")(filed);
  ok(back.approvals[0]?.id === "ap-seller" && !back.closed.some(a => a.id === "ap-seller") && back.apps[0].status === "ready" && /Undone before it was sent/.test(back.apps[0].next?.en ?? ""), "taken back: the card is open again and the application ready", back.apps[0]);
  ok(takenBack("nope", "undo")(filed).approvals.length === 0, "an application with no closed card: nothing reopened");

  // the approval by text says how to take it back, in words the undo reads
  const tio: TextApproveIO = { loadPdf: async () => null, upload: async (_a, n) => `ws/${n}`, file: async () => ({ result: "filed", id: "f-9" }), start: async () => undefined };
  const done = await textApprove(ws([seller()], null, [card(seller())]), "ap-seller", tio, { by: "x", now: "2026-12-16T12:00:00.000Z" });
  ok(/Reply UNDO to take it back before it leaves\./.test(done.say.en) && /回复“撤销”即可撤回/.test(done.say.zh), "approved by text: it says to reply UNDO", done.say);
  ok(!!textUndoSaid("UNDO") && !!textUndoSaid("撤销"), "and UNDO and 撤销 are read as an undo by text");
}
