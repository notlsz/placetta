/* The app asks for three of the website's own scripts by itself, /hant.js, /locale.js and /snow.js, and for five pictures of the line
   outside a store (src/line/draw.ts). The host's edge and every browser keep those for a day, and the app's page is never kept, so the page says what each one holds today (scripts/
   fast-site.mjs writes it on the boot script, data-site) and the app asks for it by that: a changed one is a new address
   the next time the app is opened (docs/LESSONS.md, 2026-12-27, "the fix was live and nobody had it"). */

/** The address to ask one of the website's scripts by. */
export function siteFile(path: string): string {
  try { const v = (JSON.parse(document.querySelector<HTMLElement>("script[data-site]")?.dataset.site ?? "{}") as Record<string, string>)[path]; return v ? `${path}?v=${v}` : path; }
  catch { return path; }
}
