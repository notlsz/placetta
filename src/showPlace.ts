/* Odelia takes the person to a place in the app and points at it (src/appPlaces.ts, the show_in_app tool): the page
   or Settings section opens, what she means is scrolled to the middle of the screen and ringed for a few seconds, and
   when they want to change it, its form opens (Change password, not the new password: that they type). Nothing is
   typed, pressed to submit, or turned off for them. */

import { placeById } from "./appPlaces";
import { openSettings } from "./Settings";
import type { View } from "./ctx";

/** The element once it's on the page and showing, or null after `ms`. */
const until = (sel: string, ms: number) => new Promise<HTMLElement | null>(done => {
  const t0 = performance.now();
  const look = () => {
    const el = document.querySelector<HTMLElement>(sel);
    if (el && el.getClientRects().length) return done(el);
    if (performance.now() - t0 > ms) return done(null);
    requestAnimationFrame(look);
  };
  look();
});

export async function showPlace(show: { place: string; open?: boolean }, go: (v: View, sub?: string) => void): Promise<boolean> {
  const p = placeById(show.place);
  if (!p) return false;
  if (p.view === "settings" && p.sub) openSettings(go as (v: "settings") => void, p.sub);
  else go(p.view, p.sub);
  const sel = p.spot ? `[data-place="${p.spot}"]` : p.view === "settings" && p.sub ? `#set-${p.sub}` : "";
  if (!sel) return true;
  const el = await until(sel, 3000);
  if (!el) return false;
  // after Settings' own scroll to the section's top, so this one, to the middle, is the one that stays
  await new Promise(r => setTimeout(r, 140));
  const still = matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
  el.classList.remove("pl-spot"); void el.offsetWidth; el.classList.add("pl-spot");
  window.setTimeout(() => el.classList.remove("pl-spot"), 4600);
  if (show.open && p.opens) el.querySelector<HTMLButtonElement>("button:not([disabled])")?.click();
  return true;
}
