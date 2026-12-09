// A starting outline for a portal Placetta has no steps for. Copied from PolySkill (github.com/simonucl/PolySkill,
// MIT): a skill is written once for a kind of task and specialised per site, so a site never seen starts from the
// closest one already done instead of from nothing; and from SkillWeaver (OSU, MIT), where skills learned on one site
// lifted agents on others. docs/SELF-IMPROVEMENT.md, gap 4.
//
// Where the outlines come from: the playbooks written from agencies' published guides (playbooks.ts), and everything
// Odelia has learned on live portals since, which grows with every filing: the steps recorded from submitted runs
// (agent_skills, shared by every workspace) and the playbooks the team approved after a person taught them
// (portal_playbooks). The database hands the worker only their kinds of step (filer_outlines,
// 20261209130000_filer_outlines.sql), never a selector, a page's words or anyone's values.
//
// How the closest is picked: the same kind of filing (a business tax registration, a food permit, an LLC, a visa...)
// first; then the words its steps or name share with this filing's approved lines; then another form on the same
// portal, the same country, a reviewed outline, and one used more. What the model gets is that form's order of steps in
// words that hold anywhere ("sign in", "upload the approved files", "a review page: compare every line"), never the
// other site's pages or fee; nothing is replayed. The model still reads the page in front of it, and every guard in
// run.ts applies as on any unguided run. When nothing shares the kind, there is no outline: a wrong outline is worse
// than none. Pure.
import type { Playbook, Step } from "./playbooks.ts";

/** Kinds of filing, each with the words that name it in a form's id, title or name. The first kind found wins, so the
 *  narrower ones come first (a "sales tax certificate" is not a business tax certificate, a "business tax" is not a
 *  generic "tax"; a "food" permit is not a generic "permit"). */
export const KINDS: { kind: string; words: RegExp }[] = [
  { kind: "beneficial ownership", words: /\b(boir|beneficial owner)/i },
  { kind: "visa", words: /\b(visa|evisa|voa)\b|visa-/i },
  { kind: "llc or corporation", words: /\b(llc|corp|corporation|incorporat|formation|articles of organi[sz]ation|statement of information|sos)\b|-sos\b|-llc/i },
  { kind: "sales tax", words: /\b(sales tax|seller'?s permit|cdtfa|sales and use)\b|-cdtfa|(?<!business)-tax\b/i },
  { kind: "business tax", words: /\b(business tax|btr|business registration|business license tax|tax certificate|tax receipt)\b|business-tax|business-registration|-btr\b/i },
  { kind: "food permit", words: /\b(food|health permit|dph|restaurant|retail food|preopening|plan check)\b|-food|-dph-|plan-check/i },
  { kind: "sign permit", words: /\bsign\b|-sign\b/i },
  { kind: "zoning", words: /\b(zoning|use permit|planning)\b|-zoning/i },
  { kind: "inspection", words: /\b(inspection|building final|final inspection)\b|insp-|-final\b/i },
  { kind: "certificate of occupancy", words: /\b(certificate of occupancy|occupancy)\b|-co\b/i },
  { kind: "building permit", words: /\b(building|tenant improvement|plan review|construction)\b|-building|-ti\b|plan-review/i },
];

export function kindOf(...texts: (string | undefined)[]): string | null {
  const t = texts.filter(Boolean).join(" ");
  for (const k of KINDS) if (k.words.test(t)) return k.kind;
  return null;
}

const STOP = new Set("the a an and or of to for in on your you this that with by is are be as at from it its any each page form enter select choose click".split(" "));
export const words = (t: string): Set<string> => new Set(t.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)));

function overlap(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n / (a.size + b.size - n);
}

/** A host's country, when its name says one: the two-letter end of a country's own domain (evisa.gov.mz is mz), and
 *  .gov or .us for the United States. A portal on .com or .net says nothing. */
export function countryOf(host: string): string | null {
  const last = host.toLowerCase().split(".").at(-1) ?? "";
  if (last === "gov" || last === "us" || last === "mil") return "us";
  if (/^[a-z]{2}$/.test(last) && !["io", "ai", "co", "me", "tv", "cc", "ly", "fm"].includes(last)) return last;
  return null;
}

export type Do = Step["do"];
const DO_KINDS: Do[] = ["sign_in", "open", "choose", "fill", "upload", "agree", "review", "submit", "pay", "receipt"];

/** One form Odelia has steps for, as kinds of step: from a published guide, a taught playbook or a recorded run. */
export type Outline = { host: string; official: string; name: string; source: "guide" | "taught" | "recorded"; verified: boolean; uses: number; steps: Do[]; notes?: string };

/** The written guides as outlines (their notes help rank them; they never reach the model). */
export function outlinesOf(playbooks: Playbook[]): Outline[] {
  return playbooks.flatMap((p) => Object.entries(p.forms).map(([official, form]) => ({ host: p.host, official, name: p.name, source: "guide" as const,
    verified: !!p.verified, uses: 0, steps: form.steps.map((s) => s.do), notes: form.steps.map((s) => s.note).join(" ") })));
}

/** A row of filer_outlines as an outline. A taught playbook gives its kinds of step as written; a recorded run gives
 *  its actions, read as kinds: the login boxes are signing in, the card's lines are the fee, a box ticked where the page
 *  asks to agree or declare is the declaration, a pressed send is the submit, and every other click only moves between
 *  pages. A recorded run always ended at the agency's confirmation. Anything else in a row is dropped. */
export function outlineOfRow(r: { host?: unknown; official?: unknown; name?: unknown; source?: unknown; verified?: unknown; uses?: unknown; steps?: unknown }): Outline | null {
  const host = typeof r.host === "string" ? r.host.toLowerCase() : "", official = typeof r.official === "string" ? r.official : "";
  if (!/^[a-z0-9.-]{3,253}$/.test(host) || !official || official.length > 120) return null;
  const raw = Array.isArray(r.steps) ? r.steps.slice(0, 400) : [];
  let steps: Do[];
  if (r.source === "taught") steps = raw.filter((s): s is Do => typeof s === "string" && (DO_KINDS as string[]).includes(s));
  else if (r.source === "recorded") {
    steps = [];
    for (const s of raw as { a?: unknown; login?: unknown; card?: unknown; submit?: unknown; agree?: unknown }[]) {
      if (!s || typeof s !== "object") continue;
      const d: Do | null = s.login ? "sign_in" : s.card ? "pay" : s.a === "fill" ? "fill" : s.a === "select" ? "choose" : s.a === "upload" ? "upload"
        : s.a === "check" ? (s.agree ? "agree" : "choose") : s.a === "click" && s.submit ? "submit" : null;
      if (d) steps.push(d);
    }
    if (steps.length) steps.push("receipt");
  } else return null;
  if (!steps.length) return null;
  return { host, official, name: typeof r.name === "string" ? r.name.slice(0, 300) : official, source: r.source, verified: r.verified === true,
    uses: typeof r.uses === "number" && Number.isFinite(r.uses) ? Math.max(0, Math.floor(r.uses)) : 0, steps };
}

export type Want = { official: string; title?: string; form?: string; labels: string[]; host: string };
export type Analog = { host: string; name: string; official: string; kind: string; score: number; source: Outline["source"]; steps: Do[] };

/** The closest form with steps, of the same kind as this filing. null when no form shares its kind. library: the
 *  outlines learned on live portals (filer_outlines), added to the written guides. */
export function nearestForm(want: Want, playbooks: Playbook[], library: Outline[] = []): Analog | null {
  const kind = kindOf(want.official, want.title, want.form);
  if (!kind) return null;
  const mine = words([want.title, want.form, ...want.labels].filter(Boolean).join(" "));
  const host = want.host.toLowerCase(), country = countryOf(host);
  let best: Analog | null = null;
  for (const o of [...outlinesOf(playbooks), ...library]) {
    if (o.host === host && o.official === want.official) continue;   // the form's own steps are its playbook or skill, not an analog
    if (kindOf(o.official, o.name) !== kind) continue;
    // a recorded run is named "<form> on <host>": the host's own words say nothing about the form
    const theirs = words(`${o.name} ${o.notes ?? ""}`);
    for (const w of words(o.host.replace(/\./g, " "))) theirs.delete(w);
    const score = 0.5 + 0.35 * overlap(mine, theirs)
      + (o.host === host ? 0.4 : 0)                                   // another form on the same portal (above any word match): its sign-in, menus and review are this site's
      + (country && countryOf(o.host) === country ? 0.06 : 0)         // the same country's way of asking
      + (o.verified ? 0.03 : 0) + 0.04 * Math.min(o.uses, 20) / 20;  // reviewed, and proven by use
    if (!best || score > best.score) best = { host: o.host, name: o.name, official: o.official, kind, score: Math.round(score * 1000) / 1000, source: o.source, steps: o.steps };
  }
  return best;
}

/** What each kind of step asks, in words that hold on any portal. The analog's own notes name its city, its buttons and
 *  its fee, which are wrong anywhere else, so only the order of these goes to the model. */
const DOES: Record<Do, string> = {
  sign_in: "sign in, or make the business's account",
  open: "open the right application from the portal's menu",
  choose: "choose the kind of application or business type",
  fill: "fill the application's lines from the approved values",
  upload: "upload the approved files the page asks for",
  agree: "a declaration or terms page (the guards decide who ticks it)",
  review: "a review or summary page: compare every line with the approved values before going on",
  submit: "submit",
  pay: "the agency's fee page (it goes to the person, or to Placetta's card with fee authority)",
  receipt: "the confirmation: keep the agency's number and receipt",
};

/** What the model reads: the analog's order of steps, as kinds of step, with nothing taken from the other site. */
export function analogLines(a: Analog): string[] {
  const order: Do[] = [];
  for (const d of a.steps) if (order.at(-1) !== d) order.push(d);   // "fill, fill, fill" is one stretch of filling
  return [
    `Placetta has no steps for this form on this portal yet. Other ${a.kind} filings it has steps for usually go in this order. It is an outline of what such filings ask, never this site's steps: this site's pages, buttons and wording win, skip what isn't here, and call need_person when unsure.`,
    ...order.map((d, i) => `${i + 1}. ${DOES[d]}`),
  ];
}
