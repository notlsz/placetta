/* Copying, and saying so only when it happened (LESSONS 2026-12-06 "the app said a link was copied when the phone
   refused the copy").

   Safari lets a click copy only when the write starts inside the click: a write that starts after a network wait is
   refused, so "Link copied" after `await fetch...; writeText(...)` was false on every iPhone. copyText starts the write
   at once and hands the browser the text when it's in (a ClipboardItem holding a promise, which Safari, Chrome and
   Firefox take); where that isn't there, it writes the text once it has it. It answers whether it copied, so the words
   on screen can say what happened. */

export async function copyText(text: string | Promise<string>): Promise<boolean> {
  const t = Promise.resolve(text);
  const cb = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
  if (!cb) return false;
  try {
    if (typeof ClipboardItem !== "undefined" && typeof cb.write === "function") {
      await cb.write([new ClipboardItem({ "text/plain": t.then(s => new Blob([s], { type: "text/plain" })) })]);
      return true;
    }
  } catch { /* the plain write below, once the text is in */ }
  try { await cb.writeText(await t); return true; } catch { return false; }
}
