/** A part of the app that isn't there: a new version went live while this screen was open, and the old part is gone; or it went
 *  live seconds ago, and the new part hasn't reached the server nearest this person yet (docs/LESSONS.md, 2026-12-24).
 *  Loading the page again settles the first at once and the second within seconds, so it is loaded again at once, then after
 *  3, 6 and 12 seconds, with the screen still saying it is opening, and only then said to be broken. Counted over two
 *  minutes. Only for what opens before a workspace does, when nothing can be lost. */
const WAITS = [0, 3000, 6000, 12000];
let going = false;   // several parts ask at once, and one missing file fails them all: it's one loading again, not one each
const orReload = <T,>(load: () => Promise<T>) => (): Promise<T> => load().catch((e: unknown) => {
  const at = "placetta-reloaded", never = new Promise<T>(() => undefined); if (going) return never; let n = 0, since = Date.now();
  try {
    const [times, from] = (sessionStorage.getItem(at) ?? "").split(",").map(Number);
    if (times > 0 && Date.now() - from < 120_000) { n = times; since = from; }
    if (n >= WAITS.length || navigator.onLine === false) throw e;
    sessionStorage.setItem(at, `${n + 1},${since}`);
  } catch { throw e; }
  going = true; setTimeout(() => location.reload(), WAITS[n]); return never;
});
/** The app's whole stylesheet. The page arrives with sign-in's own rules inside it and only names this sheet
 *  (scripts/fast-site.mjs appShell), so it never shares the line with the form's code: it's asked for with the first part
 *  that needs it, and no screen past sign-in draws before it's here. In development the styles are already on the page. */
let sheet: Promise<void> | null = null;
export const styled = (): Promise<void> => sheet ??= new Promise(done => {
  const l = document.querySelector<HTMLLinkElement>("link[data-app-css]");
  if (!l) return done();
  l.addEventListener("load", () => done(), { once: true }); l.addEventListener("error", () => done(), { once: true });
  l.rel = "stylesheet";
});
/** Load a part of the app, with the styles it needs. */
export const withStyles = <T,>(load: () => Promise<T>) => (): Promise<T> => Promise.all([load(), styled()]).then(([m]) => m);

/** What comes between sign-in and the workspace (src/cloud/After.tsx), and the workspace (src/App.tsx). */
export const later = orReload(withStyles(() => import("./After")));
export const app = orReload(withStyles(() => import("../App")));
/** The same two, fetched while somebody types their email: they may fail in silence. The page in use is never opened again
 *  for a part nobody has asked for yet (it took the half-typed password with it); asked for, `later` and `app` see to it. */
export const ahead = (): Promise<void> => withStyles(() => import("./After"))().then(() => import("../App")).then(() => undefined, () => undefined);
/** A franchisor's and a partner's own home: a part each, for the few who have one. */
export const hq = orReload(withStyles(() => import("../Headquarters")));
export const partners = orReload(withStyles(() => import("../Partner")));
/** The proposal room (/app/rfp), for the Placetta team alone: its code comes only once the database has said who may open it. */
export const rfpRoom = orReload(withStyles(() => import("../rfp/Room")));
