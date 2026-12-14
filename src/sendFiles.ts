import type { Approval, Doc, Workspace } from "./model";

/* ------------------------------------------------------------------ *
 * The files that go with a message Odelia drafted (draft_message,
 * attach): named on the card by document id, shown there to open before
 * it's approved, and sent with it from the owner's own mailbox. The
 * mailbox function takes five files and 15 MB (integrations mail_send),
 * so that is checked when it's drafted, not when they tap.
 * ------------------------------------------------------------------ */

/** The connected mailboxes a message goes out from (integrations MAIL_KINDS). */
export const SENDS_MAIL: string[] = ["gmail", "outlook_mail", "mailbox"];
export const MAX_SEND_FILES = 5, MAX_SEND_BYTES = 15 * 1024 * 1024;

/** The files Odelia named, as documents, or why they can't go. A name two files share means the newest. */
export function pickFiles(docs: Doc[], names: string[]): { files: Doc[] } | { error: string } {
  const want = [...new Set(names.map(n => n.trim()).filter(Boolean))], files: Doc[] = [];
  for (const n of want) {
    const hits = docs.filter(d => d.id === n || d.name === n || d.name.toLowerCase() === n.toLowerCase()).sort((a, b) => b.at.localeCompare(a.at));
    if (!hits.length) return { error: `No document "${n}" in Documents. Use the exact name from find_documents, or leave it out.` };
    const d = hits.find(x => x.path) ?? hits[0];
    if (!files.includes(d)) files.push(d);
  }
  if (files.length > MAX_SEND_FILES) return { error: `A message carries at most ${MAX_SEND_FILES} files. Send the rest in a second message.` };
  if (files.reduce((n, d) => n + (d.size || 0), 0) > MAX_SEND_BYTES) return { error: "Those files are over 15 MB together, more than a message carries. Split them over two messages." };
  return { files };
}

/** The card's files that are still in Documents, and how many were deleted since it was put up. */
export function cardFiles(a: Pick<Approval, "files">, w: Pick<Workspace, "docs">): { files: Doc[]; gone: number } {
  const files = (a.files ?? []).map(id => w.docs.find(d => d.id === id)).filter((d): d is Doc => !!d);
  return { files, gone: (a.files ?? []).length - files.length };
}
