/* The app in 36 languages. English and Chinese are the app's own words; for the other 33, /locale.js (site/locale.js,
   shared with the website) translates what's on screen from the catalog of the screens' English and keeps translating
   whatever React draws next, text only, so React's own updates keep working. Settings > Language picks the language
   (src/Settings.tsx); the same choice carries between the website and the app (localStorage "placetta-speak"). */
import { siteFile } from "./siteFile";

type Locale = { set: (code: string) => void; current: () => string; active: () => string | null };
export const locale = (): Locale | undefined => (window as unknown as { PlacettaLocale?: Locale }).PlacettaLocale;

/** Loads /locale.js once. It reads the catalog and the translations only when a language beyond English and Chinese
 *  is picked. */
export function loadLocale() {
  if (typeof document === "undefined" || document.querySelector("script[data-locale]")) return;
  const s = document.createElement("script");
  s.src = siteFile("/locale.js"); s.defer = true; s.dataset.locale = "1";
  document.head.appendChild(s);
}

/** Picks a language for the screens: Chinese and English switch the app's own words; any other is translated over the
 *  English. Before /locale.js has loaded, the choice is saved and it applies it as it starts. */
export function pickLocale(code: string) {
  const l = locale();
  if (l) { l.set(code); return; }
  try { localStorage.setItem("placetta-speak", code); localStorage.setItem("placetta-lang", code.startsWith("zh") ? "zh" : "en"); } catch { /* storage off */ }
}
