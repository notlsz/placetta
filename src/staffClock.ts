import { B, type Bi } from "./bi";
import type { CheckItem } from "./model";
import { staffHeldWords } from "./closedHold";

/* ------------------------------------------------------------------ *
 * Staff credentials on each person's own clock. A food handler card or
 * an alcohol server certificate isn't due on the business's date but on
 * each employee's: so many days after that person was hired. A checklist
 * row for one person (the food handler cards' "C. Ortiz") carries their
 * hire date and the library row whose rule sets the clock, and this
 * module says when it's due.
 *
 * The number of days is never typed here: it's read out of the agency's
 * own sentence, the same one the library's fail-closed proof holds for
 * that row (src/forms/verify.ts, src/forms/beachhead.ts), and
 * scripts/initiative-test.ts fails if the two ever differ. A sentence
 * with no day count in it, a row with no rule, or a person with no hire
 * date gives no due date at all, and the row is handled the way it was
 * before (the owner is asked), never silenced on a guess.
 *
 * What the clock changes (src/initiative.ts): until a few days before
 * the due date nobody hears anything; then Odelia reminds the employee
 * (their own contact, in the owner's chosen way of sending: drafted for
 * approval, or Hands-off with its undo window); the owner hears only
 * about a card that is late, or a person Odelia can't reach.
 * ------------------------------------------------------------------ */

export type Clock = { id: string; quote: string; url: string; checked: string; what: Bi; es: string };
export const CLOCKS: Clock[] = [
  { id: "ca-food-handler", quote: "handler who is hired on or after June 1, 2011, shall obtain a food handler card within 30 days after the date of hire.",
    url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=HSC&sectionNum=113948", checked: "2026-10-24", what: B("food handler card", "食品处理员卡"), es: "tarjeta de manipulador de alimentos" },
  { id: "ca-abc-rbs", quote: "Alcohol servers and managers have 60 days from their date of employment to complete their RBS certification.",
    url: "https://www.abc.ca.gov/education/rbs/frequently-asked-questions", checked: "2026-12-06", what: B("RBS alcohol server certification", "RBS 酒类服务认证"), es: "certificación RBS para servir alcohol" },
  // Texas Food Establishment Rules §228.31, quoted on DSHS's own FAQ (read 2026-12-11; the library's proof, src/forms/proof.ts)
  { id: "tx-food-handler", quote: "all food employees shall successfully complete an accredited food handler training course, within 30 days of employment.",
    url: "https://www.dshs.texas.gov/food-handlers/faq.aspx", checked: "2026-12-11", what: B("food handler certificate", "食品从业人员证书"), es: "certificado de manipulador de alimentos" },
  // Illinois's Food Handling Regulation Enforcement Act, as IDPH's own page words it (read 2026-12-11; the library's proof)
  { id: "il-food-handler", quote: "Generally, employees should receive training within 30 days of hire and may be required to renew their training every three years.",
    url: "https://dph.illinois.gov/topics-services/food-safety/food-handler-training.html", checked: "2026-12-11", what: B("food handler training", "食品从业人员培训"), es: "capacitación de manipulador de alimentos" },
  // Washington's WAC 246-217-015(1), on the Legislature's own page (read 2026-12-11; the library's proof)
  { id: "wa-food-worker", quote: "All food service workers must obtain a food worker card within fourteen calendar days from the beginning of employment at a food service establishment",
    url: "https://app.leg.wa.gov/WAC/default.aspx?cite=246-217-015", checked: "2026-12-11", what: B("food worker card", "食品从业人员卡"), es: "tarjeta de manipulador de alimentos" },
  // Florida's food manager certification, as DBPR's own page words section 509.039, F.S. (read 2026-12-11 Eastern; the library's
  // proof). The statute says the same ("Managers have a period of 30 days after employment to pass the required test").
  // Managers only: src/staffRoster.ts needsCredential puts on this list just the crew whose job title says they manage.
  { id: "fl-food-manager", quote: "Florida law requires food managers to complete training and pass a certification exam within 30 days of employment.",
    url: "https://www2.myfloridalicense.com/hotels-restaurants/food-lodging/food-manager/", checked: "2026-12-11", what: B("food manager certification", "食品经理认证"), es: "certificación de gerente de alimentos" },
  // Oregon's Food Handler Program Rules (OAR 333-175), as OHA's own page words them (read 2026-12-12; the library's proof)
  { id: "or-food-handler", quote: "Food service workers are required to get a food handler card within 30 days of beginning work.",
    url: "https://www.oregon.gov/oha/ph/healthyenvironments/foodsafety/pages/cert.aspx", checked: "2026-12-12", what: B("food handler card", "食品处理员卡"), es: "tarjeta de manipulador de alimentos" },
  // Maricopa County's Environmental Health Code, Chapter VII, Regulation 2(a) (Rev 08/19/2026, read 2026-12-12; the library's proof).
  // The sentence's tail (the whole is 35 words): "The Person in Charge of a food establishment shall ensure Food Employee(s) are
  // trained on foodborne disease prevention in accordance with Chapter VIII, Section 2 of the [code], within 30 days ...".
  // The duty is the person in charge's; the card from Regulation 4 is the proof of it, so each person is reminded.
  { id: "mc-food-handler", quote: "Maricopa County Environmental Health Code, within 30 days of performing any Food Employee activity.",
    url: "https://www.maricopa.gov/DocumentCenter/View/5475/Chapter-7---Food-Employees-Certified-Food-Protection-Managers-PDF", checked: "2026-12-12", what: B("food handler card", "食品处理员卡"), es: "tarjeta de manipulador de alimentos" },
  // Utah Code 26B-7-413(2)(a) (effective 5/3/2023, read 2026-12-12; the library's proof). (2)(b) gives the permit itself
  // 30 days, but the permit needs the training certificate, and the training's 14 days come first: the clock is the earlier.
  // Restaurants only (the library row's segments), since the section binds food service establishments.
  { id: "ut-food-handler", quote: "completes an approved food handler training program within 14 days after the day on which the person begins employment that includes food handler services",
    url: "https://le.utah.gov/xcode/Title26B/Chapter7/C26B-7-S413_2023050320230503.html", checked: "2026-12-12", what: B("food handler permit", "食品处理员许可证"), es: "permiso de manipulador de alimentos" },
  // The 2026 Rules of the Albuquerque Food Service and Retail Ordinance, Part 16(B) (effective 2026-11-13, read 2026-12-12;
  // the library's proof). The count is written as a word and a figure, "thirty (30)": clockDays takes it only when both agree.
  { id: "abq-food-handler", quote: "Valid Food Handler Card within thirty (30) days of employment in a Food",
    url: "https://www.cabq.gov/environmentalhealth/documents/rules-of-the-fso-amendments_final_10-23-2026_unmarked.pdf", checked: "2026-12-12", what: B("food handler card", "食品处理员卡"), es: "tarjeta de manipulador de alimentos" },
];

/** Counts an agency writes out in words (Washington's rule says "fourteen calendar days"). */
const WORDS: Record<string, number> = { seven: 7, ten: 10, fourteen: 14, fifteen: 15, twenty: 20, thirty: 30, forty: 40, "forty-five": 45, sixty: 60, ninety: 90 };

/** Days the employee has, read from the clock's own sentence; null when the sentence doesn't state a count from hire. */
export function clockDays(id: string | undefined): number | null {
  const c = CLOCKS.find(x => x.id === id);
  return c ? daysIn(c.quote) : null;
}
/** The count from hire an agency's sentence states, or null. */
export function daysIn(quote: string): number | null {
  const m = quote.match(new RegExp(`\\b(\\d{1,3}|${Object.keys(WORDS).join("|")})(?: \\((\\d{1,3})\\))? (?:calendar )?days (?:after the date of hire|of (?:hire|employment)|from (?:their|the) date of (?:employment|hire)|from the beginning of employment|of beginning work|of performing any food employee activity|after the day on which the person begins employment)\\b`, "i"));
  if (!m) return null;
  const n = /^\d+$/.test(m[1]) ? Number(m[1]) : WORDS[m[1].toLowerCase()];
  // "thirty (30) days": the word and the figure must say the same, or the sentence gives no count (fail closed)
  return m[2] !== undefined && Number(m[2]) !== n ? null : n;
}
export const clockOf = (id: string | undefined) => CLOCKS.find(x => x.id === id);

/** Odelia starts reminding the employee this many days before their due date. */
export const REMIND_AHEAD = 10;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const dayNum = (iso: string) => Math.floor(Date.parse(iso.slice(0, 10) + "T00:00:00Z") / 864e5);
const isoOf = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);

export type StaffDue = { due: string; left: number; days: number; hired: string; clock: Clock; phase: "quiet" | "remind" | "late" };

/** When this person's credential is due and where it stands today; null without a hire date or a proved clock. */
export function staffDue(c: Pick<CheckItem, "hired" | "clock" | "state">, today: string): StaffDue | null {
  if (!c.hired || !DAY.test(c.hired) || isoOf(dayNum(c.hired)) !== c.hired) return null;   // a real calendar day (not Feb 30)
  const days = clockDays(c.clock), clock = clockOf(c.clock);
  if (days == null || !clock) return null;
  const due = isoOf(dayNum(c.hired) + days), left = dayNum(due) - dayNum(today);
  return { due, left, days, hired: c.hired, clock, phase: left < 0 ? "late" : left <= REMIND_AHEAD ? "remind" : "quiet" };
}

/** The saved contact who is this person: the same full name, or the same surname with the same first initial
 *  ("C. Ortiz" is "Carla Ortiz" when nobody else on the list could be). */
export function personContact<T extends { name: string }>(name: string, contacts: T[]): T | undefined {
  const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim();
  const n = norm(name);
  if (!n) return undefined;
  const exact = contacts.filter(c => norm(c.name) === n);
  if (exact.length) return exact[exact.length - 1];
  const parts = n.split(" ");
  if (parts.length < 2) return undefined;
  const first = parts[0], last = parts[parts.length - 1];
  const hits = contacts.filter(c => { const p = norm(c.name).split(" "); return p.length >= 2 && p[p.length - 1] === last && p[0][0] === first[0] && (first.length === 1 || p[0] === first); });
  return hits.length === 1 ? hits[0] : undefined;
}

const fmt = (iso: string, zh: boolean) => { const [y, m, d] = iso.split("-").map(Number); return zh ? `${m}月${d}日` : new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }); };
/** The line under a person's row: when it's due, and who is doing what about it. Null when the row has no proved clock
 *  or is already in. */
export function clockLine(c: Pick<CheckItem, "hired" | "clock" | "state">, today: string, held?: string): { say: Bi; late: boolean } | null {
  if (c.state !== "missing") return null;
  const d = staffDue(c, today);
  if (!d) return null;
  const due = B(fmt(d.due, false), fmt(d.due, true));
  // the store's app says it closed (src/closedHold.ts): nobody is reminded until the owner answers, and the row says so
  if (held) { const w = staffHeldWords(held); return { late: false, say: B(`Due ${due.en}, ${d.days} days after hire. ${w.en}`, `应于 ${due.zh} 前取得（入职后 ${d.days} 天）。${w.zh}`) }; }
  const from = B(fmt(addDays(d.due, -REMIND_AHEAD), false), fmt(addDays(d.due, -REMIND_AHEAD), true));
  if (d.phase === "late") return { late: true, say: B(`${-d.left} day${d.left === -1 ? "" : "s"} late: due ${due.en}, ${d.days} days after hire`, `已逾期 ${-d.left} 天：应于 ${due.zh} 前取得（入职后 ${d.days} 天）`) };
  if (d.phase === "remind") return { late: false, say: B(`Due ${due.en}, ${d.days} days after hire. Odelia is reminding them`, `应于 ${due.zh} 前取得（入职后 ${d.days} 天）。Odelia 正在提醒对方`) };
  return { late: false, say: B(`Due ${due.en}, ${d.days} days after hire. Odelia reminds them from ${from.en}`, `应于 ${due.zh} 前取得（入职后 ${d.days} 天）。Odelia 从 ${from.zh} 起提醒对方`) };
}
const addDays = (iso: string, n: number) => isoOf(dayNum(iso) + n);
