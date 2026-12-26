// npm run test:answers: every line of every form that a new business's answers fill, on a list somebody read
// (scripts/answers-lines.json: the form and its line, the label it answers, and the answer that goes there). A pattern
// that starts filling another line, or fills one with something else, stops here until the line has been read beside its
// form and the list written again: WRITE=1 npm run test:answers. Until 2026-12-24 nobody had read them all, and the
// store's address was going on a grease trap's "location" and the owner's name on a second organizer's.
import { readFileSync, writeFileSync } from "node:fs";
import { FORMS } from "../src/forms/registry";
import { fromForm } from "../src/plan/preview";
import { prefill } from "../src/plan/prefill";

const FILE = "scripts/answers-lines.json", TODAY = "2026-12-24", CITY: Record<string, [string, string]> = { NY: ["Flushing", "11354"], TX: ["Houston", "77036"], FL: ["Miami", "33130"], IL: ["Chicago", "60616"], CA: ["Los Angeles", "90012"] };
// a form listed under its city's own letters: the city it is, in its state (until 2026-12-25 "SF" was given as a state here, and the list held "100 Main St, San Francisco, CA 94103, San Francisco, SF")
const TOWN: Record<string, [string, string, string]> = { SF: ["San Francisco", "94103", "CA"], SJ: ["San Jose", "95112", "CA"], JC: ["Jersey City", "07302", "NJ"] };
const now: Record<string, string> = {};
for (const f of FORMS) {
  const st = TOWN[f.where]?.[2] ?? (/^[A-Z]{2}$/.test(f.where) && f.where !== "US" ? f.where : "CA"), [city, zip] = TOWN[f.where] ?? CITY[st] ?? ["Springfield", "62701"], a = fromForm(f, TODAY);
  if (!a.fields.length) continue;
  // the company with a name on its sign and without one, an LLC and a corporation, a shop that serves and a factory
  for (const what of ["Milk tea shop", "Packaging factory", "AI startup (C-corp)"]) for (const legal of ["Legal Name LLC", "Legal Name Inc."]) for (const brand of ["", "Sign Name"])
    for (const x of prefill([{ ...a, fields: a.fields.map(y => ({ ...y })) }], { what, where: `${city}, ${st}`, legal, owner: "Owner Name", address: `100 Main St, ${city}, ${st} ${zip}`, brand, email: "owner@signname.com", today: TODAY }).apps[0].fields) {
      const v = String(x.value ?? "").trim(); if (!v || v === "By hand") continue;
      const said = v.replaceAll(city, "City").replace(zip, "ZIP").replace(`, ${st} `, ", ST ").replaceAll(" LLC", "").replaceAll(" Inc.", "").replace(/[A-Z][a-z]+(-Dade)? County/, "The County"), k = `${f.id}.${x.id}`, had = now[k];
      const label = x.label.en.replace(/^(Line [\w.-]+|[^:]{1,40}): /, "");
      if (!had) now[k] = `${label} = ${said}`; else if (!had.endsWith(`= ${said}`) && !had.includes(` | ${said}`) && !had.includes(`= ${said} | `)) now[k] = `${had} | ${said}`;
    }
}
const text = JSON.stringify(Object.fromEntries(Object.entries(now).sort(([a], [b]) => (a < b ? -1 : 1))), null, 1) + "\n";
if (!!process.env.WRITE) { writeFileSync(FILE, text); console.log(`${Object.keys(now).length} lines written to ${FILE}: read what changed (git diff ${FILE}) beside each form before you commit it`); process.exit(0); }
const read = JSON.parse(readFileSync(FILE, "utf8")) as Record<string, string>, bad: string[] = [];
for (const k of new Set([...Object.keys(read), ...Object.keys(now)])) if (read[k] !== now[k]) bad.push(!read[k] ? `${k} is filled and nobody has read it: ${now[k]}` : !now[k] ? `${k} isn't filled any more: ${read[k]}` : `${k} says something else\n       was ${read[k]}\n       now ${now[k]}`);
// and whatever the list says, never these
for (const [k, v] of Object.entries(now)) {
  const [label, said] = [v.slice(0, v.lastIndexOf(" = ")).toLowerCase(), v.slice(v.lastIndexOf(" = ") + 3)];
  if (/Owner Name/.test(said) && /address|street|company name|phone|\bdate\b|(organizer|signer|owner|officer|member) (2|3|4|5)\b|#[2-9]/.test(label)) bad.push(`${k}: the owner's name on "${label}"`);
  if (/100 Main St/.test(said) && /\?$|how many|number of (?!physical)|square f|parcel number of|agent|attorney|previous|former/.test(label)) bad.push(`${k}: the store's address on "${label}"`);
  if (/Legal Name|Sign Name/.test(said) && /previous|former|contractor|agent|insurer/.test(label)) bad.push(`${k}: the business's name on "${label}"`);
}
if (bad.length) { console.log(bad.slice(0, 40).map(x => "FAIL " + x).join("\n")); console.log(`${bad.length} of ${Object.keys(now).length} lines to read. When each is right on its form: WRITE=1 npm run test:answers`); process.exit(1); }
console.log(`ok   ${Object.keys(now).length} lines on ${new Set(Object.keys(now).map(k => k.slice(0, k.lastIndexOf(".")))).size} forms, each read beside its form and filled as read`);
