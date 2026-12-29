/* The licenses as things (src/obs.ts, src/Ob.tsx): each form Placetta holds has one that says what it is, with a name that
   fits under it. Part of npm run test:home. */
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { FORMS } from "../src/forms/registry";
import { brief, briefs, byWords, OBS, obOf } from "../src/obs";
import { Ob } from "../src/Ob";
import { B } from "../src/bi";
import type { Workspace } from "../src/model";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
/** `webp`: the packed picture's bytes. */
export function obTests(ok: Ok, render: (el: ReturnType<typeof createElement>) => string, webp: Buffer, sample: Workspace) {
  console.log("\nThe licenses as things");
  // the picture: seven to a row, 160 dots each, in the list's order (scripts/art/emoji/pack.py app)
  const kind = webp.toString("latin1", 12, 16), wide = kind === "VP8X" ? webp.readUIntLE(24, 3) + 1 : 0, high = kind === "VP8X" ? webp.readUIntLE(27, 3) + 1 : 0;
  ok(OBS.length === 49 && new Set(OBS).size === 49 && wide === 1120 && high === 1120 && webp.length < 330_000, "49 things in one picture of seven by seven, under 330 KB", { n: OBS.length, wide, high, bytes: webp.length });
  const at = (k: (typeof OBS)[number]) => { const m = /--c:\s*(\d+);\s*--r:\s*(\d+)/.exec(render(createElement(Ob, { k }))); return m ? +m[2] * 7 + +m[1] : -1; };
  ok(OBS.every((k, i) => at(k) === i), "each is drawn from its own place in it", OBS.filter((k, i) => at(k) !== i));
  const forms = [...new Map(FORMS.map(f => [f.title.en, f])).values()], app = (f: (typeof FORMS)[number]) => ({ name: f.title, agency: f.agency });
  const plain = forms.filter(f => obOf(app(f)) === "clipboard");
  ok(forms.length > 1200 && plain.length <= 12, `${forms.length} forms, and all but ${plain.length} have a thing that says what they are`, plain.map(f => f.title.en));
  const names = forms.map(f => ({ f, x: brief(app(f)) }));
  const odd = names.filter(({ x }) => !x.en.trim() || !x.zh.trim() || /[()]/.test(x.en) || /\s(of|and|or|the|an?|for|to|in|with|at)$/i.test(x.en) || /^[a-z]/.test(x.en));
  ok(!odd.length, "no name under a thing is empty, cut in the middle of what it says, or carries a form's number", odd.slice(0, 8).map(({ f, x }) => `${x.en} <= ${f.title.en}`));
  const say = (en: string, agency = "") => brief({ name: B(en, en), agency: B(agency, agency) }).en, thing = (en: string) => obOf({ name: B(en, en) });
  const want: [string, string, string, string?][] = [["Application for Employer Identification Number (EIN)", "EIN", "badge"], ["Seller's permit", "Seller's permit", "register"], ["Food handler cards for staff", "Food handler cards", "cloche"],
    ["Certified food protection manager", "Food safety manager", "cloche"], ["Building permit for the tenant improvement", "Building permit", "hardhat"], ["Food facility plan check", "Plan check", "kitchen"], ["Registration Form for Commercial Employers", "Employer payroll tax", "clock"],
    ["City of Irvine business license", "Business license", "frame", "City of Irvine Business License Section"], ["San Francisco Business Registration Certificate", "Business Registration", "frame"], ["Chicago retail food establishment license", "Retail food establishment license", "noodles", "City of Chicago Department of Business Affairs and Consumer Protection"],
    ["Alcohol license from the local licensing authority", "Alcohol license", "wine", "Alcohol Beverages Control Commission"], ["Sign permit for the new awning", "Sign permit", "shopsign"], ["H-1B visa, United States", "H-1B visa", "passport"], ["Trade registration (Gewerbeanmeldung)", "Trade registration", "binder"], ["Terrace permit, Ville de Paris", "Terrace permit", "coffee"]];
  const off = want.filter(([en, name, ob, agency]) => say(en, agency) !== name || thing(en) !== ob);
  ok(!off.length, "the ones a shop meets first are called what people call them, each with its own thing", off.map(([en, name, ob, agency]) => `${en}: ${say(en, agency)} (${name}), ${thing(en)} (${ob})`));
  const lines = (s: string) => byWords(s).split("\u200b");
  ok(lines("食品从业人员卡").join("|") === "食品|从业|人员卡" && lines("圣何塞招牌许可").join("|") === "圣何塞|招牌|许可" && byWords("H-1B visa") === "H-1B visa" && names.every(({ x }) => byWords(x.zh).replace(/\u200b/g, "") === x.zh), "a Chinese name breaks between its words, and nothing of it is changed", [lines("食品从业人员卡"), lines("圣何塞招牌许可")]);
  const row = briefs(sample.apps, sample.stores), seen = [...row.values()].map(x => x.en);
  ok(row.size === sample.apps.length && new Set(seen).size === seen.length && seen.includes("Sign permit, San Jose") && seen.includes("Sign permit, Flushing"), "two stores' sign permits say which store, and no two names in a row are the same", seen);
  // contrast() lifts what is clear as well, and Safari's engine drew each thing not done yet on a pale square (2026-12-27)
  const css = readFileSync("src/ob.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, ""), clay = [...css.matchAll(/\.ob\.clay\s*\{([^}]*)\}/g)].map(m => m[1]);
  ok(clay.length === 2 && clay.every(c => /grayscale\(1\)/.test(c)) && !/\bcontrast\(|\binvert\(|drop-shadow\(/.test(css), "a thing not done yet is in clay by filters that leave what is clear alone", clay);
  // a shop takes its colours from the ground up as its licenses come in
  const part = (p?: number) => render(createElement(Ob, { k: "store", part: p })), cut = (h: string) => Number(/clip-path:\s*inset\(([\d.]+)%/.exec(h)?.[1] ?? NaN);
  ok(cut(part(0)) === 100 && cut(part(.25)) > cut(part(.5)) && cut(part(.5)) > cut(part(.9)) && !/clip-path/.test(part(1)) && !/clip-path/.test(part()) && /clay/.test(part(.5)), "nothing approved, unpainted; half approved, half painted; all approved, whole", [0, .25, .5, .9, 1].map(p => cut(part(p))));
}
