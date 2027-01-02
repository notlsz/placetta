import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import "./appStyles";       // every component's own styles, in their order, whichever part of the app brings the component
import "./polish95.css";   // the 9.5 pass, after every component's own styles
import "./polish9.css";    // Home and Odelia's page: one scale, the two anchors, the live strip (after polish95)
import "./clean.css";      // the reduction pass: fewer rules and boxes, everything on one line (last)
import "./home-simple.css";  // the simple Home: one column, a greeting that answers (after clean)
import "./fine.css";         // the fine pass: ivory paper, a serif for titles, hairlines for slabs
import "./here.css";         // Odelia answering on the page you asked from (src/OdeliaHere.tsx)
import "./picker.css";       // every dropdown: Placetta's own picker (src/Picker.tsx)
import "./design.css";       // the design system: one color (Odelia's), ink links, her face only where she speaks
import "./presence.css";     // Odelia's cursor, her frame with her name on its corner, what she pressed (src/presence.ts)
import "./formsheet.css";    // the Application tab: the agency's form as one white sheet, no stripes (Dec 17)
import "./severity.css";     // three light tones, warning yellow, hazard orange, alert red (last: it decides)
import "./cloud/paywall.css";
import "./sheet.css";        // an agency's own page, written on (src/SheetView.tsx)
import "./desk.css";         // the desk: the work itself as the screen (src/Desk.tsx), over the passes above
import "./ob.css";           // our 3D objects: the licenses' and the menu's (src/Ob.tsx)
import "./brief.css";        // what Odelia's page opens on (src/OdeliaBrief.tsx)
import "./road/room.css";    // Home, in the store itself (src/road/HomeRoom.tsx)
import "./line/line.css";    // the line outside a store, as its owner sees it (src/line/OwnerLine.tsx)
import { Guard } from "./SafeBoundary";
import { cloudConfigured, preparePreview } from "./cloud/api";
import { CloudRoot } from "./cloud/Root";
import { applyTheme, readTheme } from "./theme";
import { tokenFromPath } from "./trustPath";
import { preloadGazetteer } from "./geo/gazetteer";

// the open places database (src/geo/gazetteer.ts, 356 KB gzipped): fetched once in the background, so a place typed
// later is read with every city and province in the world; until it arrives the lists typed by hand read it, as before
const idle = (globalThis as { requestIdleCallback?: (f: () => void) => void }).requestIdleCallback ?? ((f: () => void) => setTimeout(f, 200));
// after the first screen: nothing here is asked for while the app's own code is still on its way (docs/LESSONS.md, 2026-12-22).
// The page's "load" doesn't say that: it comes before the workspace's code does, and 435 KB of places and typefaces shared a
// phone's line with it (2026-12-27). What says it is something drawn
const drawn = (f: () => void) => {
  const root = document.getElementById("root"); if (!root || root.firstChild) return f();
  const m = new MutationObserver(() => { if (root.firstChild) { m.disconnect(); f(); } }); m.observe(root, { childList: true });
};
const afterLoad = (f: () => void) => { const go = () => drawn(() => idle(f)); if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true }); };
afterLoad(() => void preloadGazetteer(`${import.meta.env.BASE_URL ?? "/app/"}data/places-v2.json`).then(ok => {
  // and the index a slip of the finger is read against (src/geo/typos.ts), built while the page is idle, so a mistyped
  // city is read at once when it comes
  if (ok) idle(() => void import("./geo/typos").then(m => m.warmSlips()));
}));
// the Chinese fonts' sheets, the downloadable slices before the device's own faces (scripts/fonts.mjs): at once for someone
// who reads Chinese, after the first screen for everyone else (a Chinese name can stand in any workspace)
const zhSheets = () => { for (const href of ["/fonts/fonts-zh-web.css", "/fonts/fonts-zh.css"]) { if (document.querySelector(`link[href^="${href}"]`)) continue; const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); } };
let readsZh = false; try { readsZh = localStorage.getItem("placetta-lang") === "zh" || /^zh/i.test(navigator.language ?? ""); } catch { /* storage off */ }
if (readsZh) zhSheets(); else afterLoad(zhSheets);
import { proofTokenFromPath } from "./proofFacts";
import { app, withStyles } from "./cloud/later";
import { loadHant } from "./hant";
import { loadLocale } from "./locale";

// 繁體中文: /hant.js converts what's on screen when the reader picked 繁 (src/hant.tsx)
loadHant();
// the 33 other languages: /locale.js translates what's on screen when one is picked (src/locale.ts)
loadLocale();

// the page shows the one it's for; the others are never downloaded with it
const App = lazy(app);
const TrustPage = lazy(withStyles(() => import("./TrustPage").then(m => ({ default: m.TrustPage }))));
const ProofPage = lazy(withStyles(() => import("./Proof").then(m => ({ default: m.ProofPage }))));
// Signed in or not is decided by CloudRoot, which keeps the sign-in screens light; start light there so they never flash dark.
if (cloudConfigured) document.documentElement.dataset.theme = "light"; else applyTheme(readTheme());

// With the backend configured (VITE_SUPABASE_URL and VITE_SUPABASE_KEY), people sign in and work in their own
// workspace. Without it (the shareable preview), the app runs the sample workspace as a demo.
// The artifact preview (VITE_PREVIEW) runs the signed-in app against a stand-in backend in the browser.
// A shared status page (/app/trust/<token>) is public: no sign-in, no workspace, only the page (src/TrustPage.tsx).
const trustToken = tokenFromPath(location.pathname);
// A shared proof of one filing (/app/proof/<token>) is public the same way (src/Proof.tsx).
const proofToken = proofTokenFromPath(location.pathname);
// /app/sample: the sample workspace (the one the shareable preview runs), open to anyone with no sign-in, so the website's
// "See it working" is one click from the hero (Vanta's interactive demo, Stripe's test mode). It stays the sample for the
// rest of the tab's session, so moving between its pages and reloading keep it; a new tab opens the signed-in app.
const SAMPLE_KEY = "placetta-sample";
let sample = false;
try {
  if (/^\/app\/sample\/?$/.test(location.pathname)) { sessionStorage.setItem(SAMPLE_KEY, "1"); history.replaceState(null, "", "/app/" + location.search); }
  sample = sessionStorage.getItem(SAMPLE_KEY) === "1";
} catch { sample = /^\/app\/sample\/?$/.test(location.pathname); if (sample) history.replaceState(null, "", "/app/" + location.search); }
void preparePreview().then(() => createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Guard><Suspense fallback={null}>{trustToken ? <TrustPage token={trustToken} /> : proofToken ? <ProofPage token={proofToken} /> : cloudConfigured && !sample ? <CloudRoot /> : <App />}</Suspense></Guard>
  </StrictMode>,
));
