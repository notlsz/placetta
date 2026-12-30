import type { Lang } from "../i18n";
import { typedFrom, type Typed } from "../once/typed";

/* The website's "Get my plan" questionnaire hands its answers to the app on the same site (localStorage, never the URL),
   so sign-in and onboarding open already filled in, and the agent starts mapping licenses as soon as the workspace exists. */

const KEY = "placetta-handoff";
const AUTO = "placetta-autostart";
const DAYS = 3;

/** What the website saves (see site/index.html, submit()). */
type Saved = { v: 1; at: number; email?: string; company?: string; market?: string; near?: string; industry?: string; opening?: string; plang?: string; sell?: string; line?: string; forms?: unknown };

/** line: what they typed or picked there, whole ("Milk tea shop in Los Angeles"). It says more than the parts: until
 *  2026-12-23 only the city's name and "food" came over, so the app asked again and then refused the city for its state.
 *  near: the place the page is about ("Houston, TX" on Houston's guide), for an address that names no city of its own.
 *  typed: the answers they typed on the free plan's forms, there only when they pressed "Have Odelia file them" beside them. */
export type Handoff = { email: string; brand: string; place: string; near: string; sell: string; other: string; when: number; lang?: Lang; industry?: string; line: string; typed?: Typed };

const PLACES: Record<string, string> = { "San Francisco Bay Area": "San Francisco, CA", "Several markets": "" };
const SELL: Record<string, [string, string]> = { retail: ["Retail", ""], health: ["other", "Health and wellness"], fitness: ["other", "Fitness"] };
/** The website's opening choices to the app's WHEN chips (0 within 3 months, 1 in 3 to 6, 2 in 6 to 12, 4 not sure). */
const WHEN: Record<string, number> = { "3m": 0, "6m": 1, "12m": 2, "12m+": 4, unsure: 4 };

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

export function readHandoff(): Handoff | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
    if (!s || s.v !== 1 || typeof s.at !== "number" || Date.now() - s.at > DAYS * 864e5) return null;
    const market = clip(s.market, 200);
    // the guides send the onboarding chip itself ("Milk tea", "Retail"...); the questionnaire sends its industry
    const chip = clip(s.sell, 60);
    const [sell, other] = chip ? [chip, ""] : SELL[clip(s.industry, 20)] ?? ["", ""];
    const email = clip(s.email, 254);
    return {
      email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : "",
      brand: clip(s.company, 120),
      place: market in PLACES ? PLACES[market] : market, near: clip(s.near, 80),
      sell, other,
      when: WHEN[clip(s.opening, 10)] ?? -1,
      lang: s.plang === "zh" || s.plang === "en" ? s.plang : undefined,
      industry: clip(s.industry, 20) || undefined,
      line: clip(s.line, 160).replace(/\s+/g, " "),
      typed: typedFrom(s.forms) ?? undefined,
    };
  } catch { return null; }
}

/** Their store for the website's pay page (site/start.js reads this key): kept in this browser, never in the address.
 *  sell: what the app read their words as ("Milk tea" for a boba shop), so the pay page opens on that business's list. */
export function payFirst(line: string, sell = "") {
  try { const was = JSON.parse(localStorage.getItem("placetta-start") ?? "null") as object | null; localStorage.setItem("placetta-start", JSON.stringify({ ...was, v: 1, at: Date.now(), kind: "", city: "", typed: line.slice(0, 160), sell })); } catch { /* storage blocked: the pay page asks */ }
}

/** What the plan settled before an account (src/cloud/After.tsx, PlanFirst), kept with the rest so nobody is asked twice.
 *  Someone who came with nothing from the website (a link, or the app itself) has only these. */
export function keepHandoff(x: { sell: string; market: string; line: string }, lang: Lang) {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
    localStorage.setItem(KEY, JSON.stringify(s?.v === 1 ? { ...s, ...x } : { v: 1, at: Date.now(), email: "", company: "", near: "", plang: lang, ...x }));
  } catch { /* storage blocked */ }
}

/** The name they gave their store on its plan (src/road/Ahead.tsx): the account that opens on it has it already. */
export function keepBrand(company: string) {
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null; if (s?.v === 1) localStorage.setItem(KEY, JSON.stringify({ ...s, company: company.trim().slice(0, 120) })); } catch { /* storage blocked */ }
}

/** Once the workspace exists the answers are used up; the agent starts on the next screen. */
export function consumeHandoff() {
  try { localStorage.removeItem(KEY); sessionStorage.setItem(AUTO, "1"); } catch { /* storage blocked */ }
}

/** The licenses they looked up by name under their plan and asked Odelia to get (site/plan.js, src/site/any.ts): said once,
 *  in the first thing she is asked. */
export function takeWant(): string[] {
  try {
    const x = JSON.parse(localStorage.getItem("placetta-want") ?? "null") as { n?: unknown; by?: unknown }[] | null; localStorage.removeItem("placetta-want");
    return (Array.isArray(x) ? x : []).slice(0, 6).map(y => [clip(y?.n, 160), clip(y?.by, 80)]).filter(([n]) => n.length > 3).map(([n, by]) => (by ? `${n} (${by})` : n));
  } catch { return []; }
}

/** True once, right after a workspace was created from the website's answers. */
export function takeAutostart(): boolean {
  try { if (sessionStorage.getItem(AUTO) !== "1") return false; sessionStorage.removeItem(AUTO); return true; } catch { return false; }
}
