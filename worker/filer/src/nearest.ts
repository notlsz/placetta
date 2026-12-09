// A starting outline for a portal Placetta has no steps for. Copied from PolySkill (github.com/simonucl/PolySkill,
// MIT): a skill is written once for a kind of task and specialised per site, so a site never seen starts from the
// closest one already done instead of from nothing; and from SkillWeaver (OSU, MIT), where skills learned on one site
// lifted agents on others. docs/SELF-IMPROVEMENT.md, gap 4.
//
// What it is: the closest form Placetta has a playbook for, by kind of filing (a business tax registration, a food
// permit, an LLC, a visa...) and then by the words its steps share with this filing's approved lines. What the model
// gets is that form's order of steps in plain words: which pages, in what order, where the fee and the review page
// usually come. Never its selectors, its host or its confirmation pattern, and nothing is replayed: the steps belong to
// another site. The model still reads the page in front of it, and every guard in run.ts applies as on any unguided run.
// When nothing shares the kind, there is no outline: a wrong outline is worse than none. Pure.
import type { FormSteps, Playbook } from "./playbooks.ts";

/** Kinds of filing, each with the words that name it in a form's id, title or name. The first kind found wins, so the
 *  narrower ones come first (a "sales tax certificate" is not a business tax certificate, a "business tax" is not a generic "tax"; a "food" permit is not a generic "permit"). */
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

export type Want = { official: string; title?: string; form?: string; labels: string[]; host: string };
export type Analog = { host: string; name: string; official: string; kind: string; score: number; form: FormSteps };

/** The closest form with steps, of the same kind as this filing, on another portal. null when no form shares its kind. */
export function nearestForm(want: Want, playbooks: Playbook[]): Analog | null {
  const kind = kindOf(want.official, want.title, want.form);
  if (!kind) return null;
  const mine = words([want.title, want.form, ...want.labels].filter(Boolean).join(" "));
  let best: Analog | null = null;
  for (const p of playbooks) {
    if (p.host === want.host) continue;                       // its own portal's steps are the playbook itself, not an analog
    for (const [official, form] of Object.entries(p.forms)) {
      if (official === want.official) continue;
      if (kindOf(official, p.name) !== kind) continue;
      const theirs = words(form.steps.map((s) => s.note).join(" "));
      // half for being the same kind, the rest for the words the steps share with this filing's lines
      const score = 0.5 + 0.5 * overlap(mine, theirs) + (p.verified ? 0.05 : 0);
      if (!best || score > best.score) best = { host: p.host, name: p.name, official, kind, score: Math.round(score * 1000) / 1000, form };
    }
  }
  return best;
}

/** What each kind of step asks, in words that hold on any portal. The analog's own notes name its city, its buttons and
 *  its fee, which are wrong anywhere else, so only the order of these goes to the model. */
const DOES: Record<FormSteps["steps"][number]["do"], string> = {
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
  const order: string[] = [];
  for (const s of a.form.steps) if (order.at(-1) !== s.do) order.push(s.do);   // "fill, fill, fill" is one stretch of filling
  return [
    `Placetta has no steps for this portal yet. Other ${a.kind} filings it has steps for usually go in this order. It is an outline of what such filings ask, never this site's steps: this site's pages, buttons and wording win, skip what isn't here, and call need_person when unsure.`,
    ...order.map((d, i) => `${i + 1}. ${DOES[d as keyof typeof DOES]}`),
  ];
}
