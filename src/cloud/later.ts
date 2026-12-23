/** A part of the app that isn't there any more, because a new version went live while the sign-in screen was open: load
 *  the new version, once a minute at most. Only for what opens before a workspace does, when nothing can be lost. */
const orReload = <T,>(load: () => Promise<T>) => (): Promise<T> => load().catch((e: unknown) => {
  const at = "placetta-reloaded";
  try { if (Date.now() - Number(sessionStorage.getItem(at) ?? 0) < 60_000) throw e; sessionStorage.setItem(at, String(Date.now())); } catch { throw e; }
  if (navigator.onLine === false) throw e;
  location.reload();
  return new Promise<T>(() => undefined);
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
