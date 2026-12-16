import { B, type Bi } from "./bi.ts";
import { textUndoSaid, undoAloud, undoApplies, type HeldSend, type Took } from "./voiceUndo.ts";

/* ------------------------------------------------------------------ *
 * Undo by text. An owner who approved (in the app, from the link in a
 * text, or with "YES 4821") replies "undo", "don't send it", "撤销",
 * or one by its name ("undo the seller's permit", "撤销销售许可证"),
 * from their own verified number, while the send waits out its undo
 * window. It is the Undo button's own step (the database's
 * undo_held_filing, under the row lock, so an undo and the send can
 * never both happen), with the same words as an undo said aloud
 * (src/voiceUndo.ts): the latest one, all of them, or the one its name
 * fits; two that fit are named and asked about, nothing is guessed.
 * Only an owner of the filing's workspace takes it back. It can only
 * ever stop a send: nothing here approves, files or changes anything
 * else. With nothing held, the words go to Odelia as a message.
 * Pure apart from what `io` does (supabase/functions/_shared/text_undo.ts).
 * ------------------------------------------------------------------ */

/** A filing waiting out its undo window (filings, agent_state "held"). */
export type HeldRow = { id: string; workspace_id: string; app_id: string; title: Bi; approved_at?: string | null; send_after?: string | null };
export type TextUndoIO = {
  /** What is held now in every workspace this person is on, read fresh. */
  held(): Promise<HeldRow[]>;
  /** Takes one back (undo_held_filing), or says why not: "owner" when this person isn't an owner of its workspace. */
  undo(row: HeldRow): Promise<Took>;
};

const when = (r: HeldRow) => Date.parse(r.approved_at ?? r.send_after ?? "") || 0;
export const heldOf = (rows: HeldRow[]): HeldSend[] =>
  rows.map(r => ({ key: r.id, where: "server" as const, title: r.title?.en ? r.title : B("A filing", "一份申请"), about: [r.app_id], at: when(r) }));

/** The words of an undo said aloud, as a text says them: "Reply" where a voice says "Say". */
export const forText = (b: Bi): Bi => B(
  b.en.replace(/\bSay "/g, "Reply \"").replace(/\bsay "/g, "reply \""),
  b.zh.replace(/请说出/g, "请回复").replace(/说“/g, "回复“"),
);

/** What to text back, or null when the text isn't an undo now (it goes to Odelia as a message). */
export async function textUndo(text: string, io: TextUndoIO): Promise<Bi | null> {
  const said = textUndoSaid(text);
  if (!said) return null;
  let rows = await io.held();
  if (!undoApplies(said, heldOf(rows), null)) return null;
  const words = await undoAloud(said, null, {
    held: async () => { rows = await io.held(); return heldOf(rows); },
    undo: async h => { const r = rows.find(x => x.id === h.key); return r ? io.undo(r) : "failed"; },
  });
  return forText(words);
}
