/** A step in the app, for the website's own event log (site/track.js reads window.dataLayer, on placetta.com only; it
 *  sends nothing for a visitor with Global Privacy Control or Do Not Track). Names and plain values, never what was typed. */
export function track(event: string, data: Record<string, string | number | boolean> = {}): void {
  try { const w = window as unknown as { dataLayer?: unknown[] }; (w.dataLayer ??= []).push({ event, ...data }); } catch { /* never in the way */ }
}
