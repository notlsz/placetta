import { useEffect, useState } from "react";

/* Light, dark and Odelia's color, apart from the voice hooks (src/hooks.ts, which hands these on) so sign-in can read them alone. */
/* ------------------------------- appearance ------------------------------- */

export type Theme = "light" | "dark" | "system";
const THEME_KEY = "placetta-theme";
export const readTheme = (): Theme => { try { const v = localStorage.getItem(THEME_KEY); if (v === "light" || v === "dark" || v === "system") return v; } catch { /* storage blocked */ } return "light"; };
const systemDark = () => { try { return matchMedia("(prefers-color-scheme: dark)").matches; } catch { return false; } };
/** Put the theme on the page: Light, Dark, or whatever the device uses. */
export function applyTheme(t: Theme) {
  document.documentElement.dataset.theme = t === "system" ? (systemDark() ? "dark" : "light") : t;
  // the phone's status bar and Safari's toolbar take the page's own color (--bg), never a band of white over the dark page
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", document.documentElement.dataset.theme === "dark" ? "#0E1116" : "#FAF9F5");
  const a = readAccent(); if (a) applyAccent(a);
}
export function saveTheme(t: Theme) { try { localStorage.setItem(THEME_KEY, t); } catch { /* storage blocked */ } applyTheme(t); window.dispatchEvent(new Event("placetta-theme")); }
/** The appearance setting, kept in this browser and followed live when it's "system". */
export function useTheme(): [Theme, (t: Theme) => void] {
  const [theme, set] = useState<Theme>(readTheme);
  useEffect(() => { const on = () => set(readTheme()); window.addEventListener("placetta-theme", on); return () => window.removeEventListener("placetta-theme", on); }, []);
  useEffect(() => {
    applyTheme(theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage blocked */ }
    if (theme !== "system") return;
    let mq: MediaQueryList | null = null;
    try { mq = matchMedia("(prefers-color-scheme: dark)"); } catch { return; }
    const on = () => applyTheme("system");
    mq.addEventListener("change", on);
    return () => mq?.removeEventListener("change", on);
  }, [theme]);
  return [theme, set];
}

/* -------------------------------- accent color -------------------------------- */

const ACCENT_KEY = "placetta-accent";
export const ACCENTS = ["#4D73A3", "#2F7D6D", "#7A5AB8", "#C25B7A", "#C7772B", "#3A3F47"];
const hexOk = (v: string) => /^#[0-9a-f]{6}$/i.test(v);
const mix = (hex: string, to: number, t: number) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(x => Math.round(x + (to - x) * t)); return "#" + c.map(x => x.toString(16).padStart(2, "0")).join(""); };
export const readAccent = () => { try { const v = localStorage.getItem(ACCENT_KEY) ?? ""; return hexOk(v) ? v : ""; } catch { return ""; } };
/** Your own color for Odelia: her glow, her progress, the dot while she works and the focus ring; "" puts back
 *  Placetta blue. Until Dec 7 it colored every link, icon and badge too, and the app read as blue text on paper; now
 *  those are ink, the way Claude's and ChatGPT's apps spend their one color on the assistant alone (src/design.css). */
export function applyAccent(hex: string) {
  const r = document.documentElement.style;
  if (!hexOk(hex)) { for (const k of ["--blue", "--accent", "--accent-soft"]) r.removeProperty(k); try { localStorage.removeItem(ACCENT_KEY); } catch { /* storage blocked */ } return ""; }
  const dark = document.documentElement.dataset.theme === "dark";
  r.setProperty("--blue", dark ? mix(hex, 255, .25) : mix(hex, 255, .2));
  r.setProperty("--accent", dark ? mix(hex, 255, .4) : hex);
  r.setProperty("--accent-soft", dark ? mix(hex, 14, .78) : mix(hex, 255, .86));
  try { localStorage.setItem(ACCENT_KEY, hex); } catch { /* storage blocked */ }
  return hex;
}
