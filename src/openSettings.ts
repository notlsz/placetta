import type { Pt } from "./pointerMoved";

/* Settings opened at one section, from anywhere in the app, without Settings itself: a fifth of the app's code is behind that
   door, and until 2026-12-27 everyone waited for it before their Home (docs/LESSONS.md). It comes once the first screen is quiet
   (src/App.tsx), or with the press. */
let target: string | null = null, app = "";
/** Whether Settings was just opened at a section, so a phone shows the section and not the list. */
export const settingsAt = { section: false };
export const takeTarget = () => { const t = target; target = null; if (t) settingsAt.section = true; return t; };
/** The app a request named ("Connect my Gmail"), for the connection page's search. */
export const takeApp = () => { const a = app; app = ""; return a; };

// a line that drops for a moment isn't a page that can't open: asked for three times before it's said to be broken
const again = <T,>(f: () => Promise<T>, n = 2): Promise<T> => f().catch((e: unknown) => (n ? new Promise(r => setTimeout(r, 1200)).then(() => again(f, n - 1)) : Promise.reject(e)));
export const loadSettings = () => again(() => import("./Settings"));

/** Opens Settings at one section (e.g. "hq", "security"), switching to its category. */
export function openSettings(go: (v: "settings") => void, section: string) {
  target = section;
  void loadSettings().catch(() => undefined);
  go("settings");
  window.dispatchEvent(new CustomEvent("placetta:settings", { detail: section }));
}
/** "Connect my Gmail": the connection page with that app already searched (Muse connects an app when you ask it to). */
export function openIntegrations(go: (v: "settings") => void, name: string) {
  app = name;
  openSettings(go, "integrations");
}

/* Where the pointer is, and where it was one move before, page-wide (this loads with the app, so it sees every move): a
   category opens only when the pointer itself moved onto it (src/pointerMoved.ts). */
export const pointer: { now: Pt | null; before: Pt | null } = { now: null, before: null };
if (typeof document !== "undefined") document.addEventListener("pointermove", e => { pointer.before = pointer.now; pointer.now = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });
