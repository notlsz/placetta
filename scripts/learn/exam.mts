// The held-back exam: official forms the rehearsal fleet found that no map, rule or learned word came from (one filing in
// four, held() in worker/filer/src/rehearse.ts), each box marked by two readers who worked apart. A box they marked
// differently is left out of the score. What she would write alone, and what she would put to the owner as one yes, is
// compared with the marks; nothing about any one form is ever printed, so whoever changes the readers can't write to the
// exam. docs/REHEARSALS.md has the rules.
//   npm run learn:exam               the score, and a failure when it is under the floor (docs/eval-exam.json); in test:new-forms
//   npm run learn:exam -- --write    raises the floor to today's score; a floor never goes down by itself
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import learned from "../../src/forms/learned.json";
import { readsOf, type Said } from "../../src/forms/boxReader";
import { draftForm, type OnFile } from "../../src/forms/draft";
import { CONCEPTS, NONE, type BoxSeen, type Concept, type Model } from "../../src/forms/meaning";

type Form = { id: string; boxes: BoxSeen[]; key: (string | null)[]; said: unknown[] };
const forms = JSON.parse(gunzipSync(readFileSync("scripts/learn/exam.json.gz")).toString()) as Form[];
// a business with an answer to every question another form asks, so a box left empty is one she couldn't read
const VALUE: Record<string, string> = { name: "Jordan Lee Rivera", address: "845 Clay St, San Francisco, CA 94108-1234", phone: "(415) 555-0134", email: "hello@lotustea.example", date: "2026-02-05", number: "36", code: "12-3456789", text: "Tea house", state: "CA", url: "https://lotustea.example" };
const file = new Map(Object.entries(CONCEPTS).map(([c, k]) => [c as Concept, { concept: c as Concept, value: c === "naics" ? "722515" : VALUE[k.kind], from: { en: "Your business profile", zh: "您的企业资料" } } satisfies OnFile]));
const plain = (x: string) => x.replace(/\|date$/, "|").replace(/\|middle$/, "|mi");
const right = (r: { concept: Concept | null; pick: string; either?: Concept }, key: string) =>
  key.startsWith("bizname|") ? r.concept === "legal_name" || r.concept === "dba" : [r.concept, r.either].some(c => !!c && plain(`${c}|${r.pick}`) === plain(key));

export function sit(three: boolean) {
  const s = { answerable: 0, alone: 0, alone_right: 0, one_yes: 0, one_yes_right: 0 };
  for (const f of forms) {
    const said = new Map<string, Said>();
    if (three) f.said.forEach((a, k) => { for (const [w, r] of readsOf(a, f.boxes.slice(k * 150, k * 150 + 150))) said.set(w, r); });
    const d = draftForm(f.boxes, file, learned as unknown as Model, "en", undefined, three ? said : null);
    f.boxes.forEach((b, i) => {
      const key = f.key[i], o = d.boxes[i]; if (b.kind !== "box" || key === null) return;
      if (key !== NONE) s.answerable++;
      if (!o.value || (o.tier !== "sure" && o.tier !== "confirm")) return;
      const ok = right(d.readings.get(b.name)!, key);
      if (o.tier === "sure") { s.alone++; if (ok) s.alone_right++; } else { s.one_yes++; if (ok) s.one_yes_right++; }
    });
  }
  const pct = (a: number, b: number) => (b ? Math.round((1000 * a) / b) / 10 : 0);
  return { ...s, alone_right_pct: pct(s.alone_right, s.alone), alone_covers_pct: pct(s.alone_right, s.answerable), with_one_yes_covers_pct: pct(s.alone_right + s.one_yes_right, s.answerable) };
}

const now = { forms: forms.length, two_readers: sit(false), three_readers: sit(true) }, FLOOR = "docs/eval-exam.json";
const says = (n: string, s: ReturnType<typeof sit>) => `${n}: writes ${s.alone} of ${s.answerable} answerable boxes alone, ${s.alone_right} right (${s.alone_right_pct}%), covering ${s.alone_covers_pct}%; with the owner's one yes ${s.with_one_yes_covers_pct}%`;
console.log(`${forms.length} official forms kept back. ${says("Two readers", now.two_readers)}. ${says("Three readers", now.three_readers)}.`);
const floor = existsSync(FLOOR) ? JSON.parse(readFileSync(FLOOR, "utf8")) as typeof now & Record<string, unknown> : null;
const fails: string[] = [];
if (floor) for (const k of ["two_readers", "three_readers"] as const) for (const m of ["alone_right_pct", "alone_covers_pct", "with_one_yes_covers_pct"] as const)
  if (now[k][m] < floor[k][m] - 0.5) fails.push(`${k} ${m} fell from ${floor[k][m]} to ${now[k][m]}`);
if (now.three_readers.alone_right_pct < 95) fails.push(`what she writes alone is right ${now.three_readers.alone_right_pct}% of the time, under 95`);
if (fails.length) { console.error(`FAIL the held-back exam: ${fails.join("; ")}. A change to how she reads forms ships only when this holds.`); process.exit(1); }
if (process.argv.includes("--write")) writeFileSync(FLOOR, JSON.stringify({ built: new Date().toISOString().slice(0, 10), about: "npm run learn:exam: official forms no map, rule or learned word came from. The third reader's answers were given by a stand-in for the production model (docs/REHEARSALS.md).", ...now }, null, 1) + "\n");
