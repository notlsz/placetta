/* Odelia takes the person to a place in the app and points at it (src/appPlaces.ts, the show_in_app tool), pressing the
   buttons a person would press (Dec 7, the founder: "you can see the different buttons it pressed to get there"). Her
   cursor comes from where they asked her (src/presence.ts): it presses the menu's link (on a phone, the menu first),
   then the page's tab or Settings' category, rests on what she means and rings it with her name on the ring's corner,
   and when they want to change it, presses its button (Change password, not the new password: that they type). Each
   button she pressed keeps a faint ring for a moment, so the way there can be read after she's gone.

   Nothing is typed, submitted or turned off for them. The first move of theirs (a tap, a key, a scroll) and she lets
   go. Where a button she'd press isn't on the screen (a page with no link in the menu, a menu that won't open), she
   goes there directly, as she did before. */

import { placeById, type Place } from "./appPlaces";
import { loadSettings, openSettings } from "./openSettings";
import { SETTINGS_CATS } from "./settingsSections";
import { hrefOf, readRoute, routed } from "./route";
import { stillMotion, walk, type Walk } from "./presence";
import type { View } from "./ctx";

/** The element once it's on the page and showing, or null after `ms`. */
const until = (find: () => HTMLElement | null, ms: number) => new Promise<HTMLElement | null>(done => {
  const t0 = performance.now();
  const look = () => {
    const el = find();
    if (el) return done(el);
    if (performance.now() - t0 > ms) return done(null);
    requestAnimationFrame(look);
  };
  look();
});
const pause = (ms: number) => new Promise(r => setTimeout(r, stillMotion() ? Math.min(ms, 60) : ms));

/** On the screen now: laid out, not hidden, inside the window (a phone's closed menu sits off its left edge). */
function onScreen(el: Element | null): el is HTMLElement {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2 || r.right <= 0 || r.bottom <= 0 || r.left >= window.innerWidth || r.top >= window.innerHeight) return false;
  const s = getComputedStyle(el);
  return s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05;
}
const quoted = (v: string) => `"${v.replace(/["\\]/g, "\\$&")}"`;
/** A link on the screen that goes to href, in scope (the menu, the tab bar, a page's tabs). */
const linkTo = (href: string, scope = "") => [...document.querySelectorAll<HTMLElement>(`${scope} a[href=${quoted(href)}]`)].find(onScreen) ?? null;
/** Is this page the one showing? */
const showing = (v: View) => (routed ? readRoute().view === v : !!document.querySelector(`:is(.side, .tabbar) a[href=${quoted(hrefOf(v))}][aria-current="page"]`));

/** The menu's link to a page: the sidebar's or the tab bar's; on a phone whose menu is shut, she opens it first. */
async function menuLink(w: Walk, v: View): Promise<HTMLElement | null> {
  const href = hrefOf(v);
  const now = linkTo(href, ":is(.side, .tabbar)");
  if (now) return now;
  const menu = [...document.querySelectorAll<HTMLElement>('.top button[aria-label="Menu"], button[aria-label="Menu"]')].find(onScreen);
  if (!menu) return null;
  await w.press(menu);
  return until(() => linkTo(href, ".side"), 900);
}

/** Straight there, as before her cursor: the page (or Settings' section) opened by its address. */
function jump(p: Place, go: (v: View, sub?: string) => void) {
  if (p.view === "settings" && p.sub) openSettings(go as (v: "settings") => void, p.sub);
  else go(p.view, p.sub);
}

export async function showPlace(show: { place: string; open?: boolean }, go: (v: View, sub?: string) => void): Promise<boolean> {
  const p = placeById(show.place);
  if (!p) return false;
  // she comes from where they asked her
  const w = walk(document.querySelector<HTMLElement>(".composer textarea, .here, .composer"));
  try {
    const settings = p.view === "settings";
    let last: HTMLElement | null = null;
    // 1. the page, by the menu's link
    if (!showing(p.view)) {
      const link = w.live ? await menuLink(w, p.view) : null;
      if (link) { await w.press(link); last = link; } else jump(p, go);
      await until(() => (showing(p.view) ? document.body : null), 1500);
      await pause(160);
    }
    // 2. the page's tab, or Settings' category (Settings is code of its own: what she points at is there once that has come)
    if (settings) await loadSettings().catch(() => undefined);
    if (settings && p.sub) {
      const cat = SETTINGS_CATS.find(c => c.id === p.sub || c.items.includes(p.sub!))?.id;
      const tab = cat ? await until(() => linkTo(hrefOf("settings", cat), ".set-nav"), 1200) : null;
      // a category already showing is left as it is; on a phone, whose Settings opens on the list, it is pressed into
      const there = tab?.getAttribute("aria-current") === "page" && onScreen(document.querySelector(".page.settings .set-col"));
      if (!there) {
        if (tab && w.live) { await w.press(tab); last = tab; await pause(140); }
        else openSettings(go as (v: "settings") => void, p.sub);
      }
    } else if (p.sub) {
      const tab = await until(() => linkTo(hrefOf(p.view, p.sub), ".ptabs"), 1200);
      if (tab && tab.getAttribute("aria-current") !== "page" && w.live) { await w.press(tab); await pause(140); }
      else if (!tab) go(p.view, p.sub);
      last = tab ?? last;
    }
    // 3. what she means: brought to the middle of the screen, her frame and her name around it
    const sel = p.spot ? `[data-place=${quoted(p.spot)}]` : settings && p.sub ? `#set-${CSS.escape(p.sub)}` : "";
    // a page with nothing in particular to point at: the link she pressed, if it still shows, else the page's title
    const spot = sel ? await until(() => [...document.querySelectorAll<HTMLElement>(sel)].find(el => el.getClientRects().length > 0) ?? null, 3000)
      : onScreen(last) ? last : [...document.querySelectorAll<HTMLElement>(".content .ph h1, .content h1")].find(onScreen) ?? null;
    if (!spot) { w.end(0); return !sel; }
    spot.scrollIntoView({ block: "center", behavior: stillMotion() ? "auto" : "smooth" });
    await w.glide(spot);
    w.frame(spot, { glow: true, ms: 5600 });
    // 4. its form opened when they want to change it (opening changes nothing)
    const btn = show.open && p.opens ? [...spot.querySelectorAll<HTMLButtonElement>("button:not([disabled])")].find(onScreen) ?? null : null;
    if (btn) { await pause(380); await w.press(btn); w.end(1200); }
    // else her cursor steps aside once her frame is drawn: her name stays on it, the words under it stay readable
    else w.end(700);
    return true;
  } catch {
    // anything unexpected: straight there, as before
    w.end(0);
    jump(p, go);
    return true;
  }
}
