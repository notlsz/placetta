/* The app's files from the version that is live now, kept in the build that replaces it (docs/LESSONS.md, 2026-12-24).

   Vite names the app's files by their content, so the page of one version names files the next one doesn't hold. After a
   push that page is still about: open in a visitor's tab, or handed out for a minute or two by the parts of the host that
   turn to the new version last. Without its files it can't start, or breaks at the next part it asks for. Cloudflare's own
   advice (Workers, "Version skew") is to put the last version's files in the new one, and this does.

   It reads the live page and follows every file it leads to that this build doesn't hold: the code and styles first, the
   nearest to the page before the farther, then the pictures. The host takes 20,000 files and the site is near that, so it
   keeps as many as fit. One version back and no more: a file kept last time is named by no page now, so it isn't kept
   again. The deploy never waits long for this and never fails by it: whatever goes wrong, the build is as it was before. */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** One of the app's own files, as Vite names it in a page, a script or a sheet: words, a dash, eight letters of its content;
 *  right after a quote, a bracket, "./" or "assets/", which a government's own "https://…/fee-schedule.pdf" never is. */
const NAMED = /(?<=["'`(]|\.\/|assets\/)[\w.-]*\w-[\w-]{8}\.(?:m?js|css|wasm|woff2?|ttf|otf|webp|avif|png|jpe?g|gif|svg|mp3|onnx)\b/g;
const CODE = /\.(?:m?js|css)$/;

/** @param {{ dir: string, live: string, room: number, get?: typeof fetch, ms?: number, wide?: number }} o
 *  @returns {Promise<{ kept: number, left: number, missed: number, why: string }>} */
export async function keepLast({ dir, live, room, get = fetch, ms = 60_000, wide = 8 }) {
  const until = Date.now() + ms, seen = new Set(), out = { kept: 0, left: 0, missed: 0, why: "" };
  // a page in a file's place (a fallback, a challenge, an error) is not the file
  const read = async (path, page = false) => {
    const wait = Math.min(15_000, until - Date.now()); if (wait <= 0) throw new Error("out of time");
    const r = await get(live + path, { signal: AbortSignal.timeout(wait) }), html = /text\/html/.test(r.headers.get("content-type") ?? "");
    if (!r.ok || html !== page) { await r.body?.cancel(); return null; }
    return Buffer.from(await r.arrayBuffer());
  };
  const names = (text) => [...new Set(text.match(NAMED) ?? [])].filter((n) => !seen.has(n) && !existsSync(join(dir, n)));
  /** The files, a few at a time; what each code file names in turn. */
  const take = async (list) => {
    const next = [], todo = list.filter((n) => !seen.has(n) && seen.add(n));
    await Promise.all(Array.from({ length: wide }, async () => {
      for (let n; (n = todo.shift());) {
        if (out.kept >= room) { out.left++; continue; }
        out.kept++;                                          // its place is taken before the wait, so no two take the last one
        const bytes = await read("/app/assets/" + n).catch(() => null);
        if (!bytes) { out.kept--; out.missed++; continue; }
        writeFileSync(join(dir, n), bytes);
        if (CODE.test(n)) next.push(...names(bytes.toString("utf8")));
      }
    }));
    return next;
  };
  try {
    const page = await read("/app/", true);
    if (!page) { out.why = "the live page didn't answer"; return out; }
    mkdirSync(dir, { recursive: true });
    const rest = [];
    for (let level = names(page.toString("utf8")); level.length;) { const code = level.filter((n) => CODE.test(n)); rest.push(...level.filter((n) => !CODE.test(n))); level = await take(code); }
    await take([...new Set(rest)]);
  } catch (e) { out.why = String(e?.message ?? e).slice(0, 120); }
  return out;
}
