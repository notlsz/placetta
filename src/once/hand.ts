/* The answers somebody typed on the free plan's forms (src/site/desk.ts), taken into the account they open. "Type it once"
   ends with a button that hands the forms to Odelia: asked for the company's name again a minute later, it wouldn't have
   been once. They cross over only by that button, which says so beside it; until it's pressed the page says nothing typed
   leaves the device, and nothing does. In between they wait in this browser (src/cloud/handoff.ts). Pure. */
import { B, same, type Bi } from "../bi";
import { isBlank } from "../core";
import { readied } from "../firstAnswers";
import { formById, formsEntity } from "../forms/registry";
import type { Fact, Workspace } from "../model";
import { BY_HAND } from "../guard";
import { printable } from "../forms/printable";
import { einLine, FROM_SIGNUP, SECRET_LINE } from "../plan/prefill";
import { bare, Facts, MONTHS, stateName, stateOf, type Answers, type Ask } from "./facts";
import { linesFor, notFor, readsOf } from "./lines";
import type { Typed } from "./typed";
export { typedFrom, type Typed } from "./typed";

/** What belongs to the one store, and goes when they pay for another city's: its address and its space. */
const ITS: readonly Ask[] = ["street", "unit", "town", "zip", "space", "sqft", "seats", "open"];
const plain = (s: string) => s.toLowerCase().replace(/,.*$/, "").replace(/ city$/, "").trim();

/** What sign-up asks (src/plan/start.ts, FirstInput), answered already. */
export type Given = { brand?: string; legal?: string; notFormed?: boolean; planned?: string; formedIn?: string; corp?: boolean; owner?: string; address?: string; months?: number };
const FROM_PLAN: Bi = B("You typed it on your free plan", "您在免费计划里填写的"), BY_PLAN: Bi = B("From your free plan", "来自您的免费计划");

/** The account's first answers, and the rest of what they typed as the business's own facts, in the words the forms had. */
export function forAccount(t: Typed, city: string, st: string, now = new Date()): { given: Given; facts: Fact[] } {
  // the same town: Portland, Oregon, and Portland, Maine, are two
  const a: Answers = plain(t.city) === plain(city) && (!t.place || t.place.st === st) ? t.a : Object.fromEntries(Object.entries(t.a).filter(([k]) => !ITS.includes(k as Ask)));
  const f = new Facts(a, { slug: "", name: "", sells: "", food: false, prepares: false }, { city, st, state: stateName(st), county: "" }, ""), legal = f.get("legal"), town = f.city;
  const opens = /^\d{4}-\d{2}-\d{2}$/.test(a.open ?? "") ? new Date(`${a.open}T12:00:00`) : null, months = opens ? Math.round((opens.getTime() - now.getTime()) / 864e5 / 30.4) : 0;
  const given: Given = {
    ...(f.get("brand") ? { brand: f.get("brand") } : {}), ...(f.who ? { owner: f.who } : {}),
    ...(legal && f.made ? { legal, formedIn: f.home } : legal && !f.sole ? { planned: legal } : {}), ...(a.made === "no" ? { notFormed: true } : {}), ...(f.corp ? { corp: true } : {}),
    ...(f.street ? { address: f.at || `${f.street}, ${town}, ${st}` } : {}), ...(months > 0 ? { months } : {}),
  };
  const facts: Fact[] = [], put = (id: string, group: Fact["group"], label: Bi, value: string | Bi | "") => { if (value) facts.push({ id: `f-${id}`, group, label, value: typeof value === "string" ? same(value) : value, source: FROM_PLAN }); };
  put("phone", "business", B("Business phone", "企业电话"), f.phone); put("email", "business", B("Contact email", "联系邮箱"), f.email);
  if (f.made && a.type) put("entity", "business", B("Entity", "实体类型"), `${a.type}, ${stateName(f.home)}${f.since ? `, ${f.since}` : ""}`);
  if (f.made && (f.corp || f.part)) put("title", "business", B("Title of the person who signs", "签字人的职位"), f.title);
  if (f.llc && f.owners) put("members", "business", B("LLC members", "LLC 成员"), f.one ? B("Single member", "单一成员") : B(`${f.owners}${+f.owners > 3 ? " or more" : ""}`, `${f.owners} 位${+f.owners > 3 ? "以上" : ""}`));
  put("run", "business", B("Who runs the company", "由谁管理公司"), f.run(B("Its owners", "所有人自己"), B("A manager they hire", "聘请的经理")));
  put("abroad", "business", B("U.S. citizen or resident", "美国公民或税务居民"), a.abroad === "no" ? B("Yes", "是") : a.abroad === "yes" ? B("No", "不是") : "");
  put("agent", "business", B("Receives the company's legal papers", "代收法律文书的人"), f.agent);
  put("year", "business", B("Tax year ends in", "会计年度结束于"), a.year ? B(a.year, `${MONTHS.indexOf(a.year) + 1} 月`) : "");
  put("sqft", "location", B("Floor area", "面积"), f.sqft ? B(`${f.sqft} sq ft`, `${f.sqft} 平方英尺`) : ""); put("seats", "operations", B("Seats", "座位"), f.seats);
  put("space", "location", B("What was in the space before", "店面以前的用途"), f.room(B("Nothing like it", "不是这类店"), B("The same kind of place", "也是这类店"), B("The business they're buying", "正在接手的店")));
  put("first-day", "location", B("First day open", "开业日期"), f.open); put("hours", "operations", B("Hours", "营业时间"), f.daysHours);
  put("staff", "operations", B("Staff", "员工"), f.people ? B(`${f.people} in the first year`, `第一年 ${f.people} 人`) : ""); put("payday", "operations", B("First payday", "首次发薪日"), f.pay ?? "");
  put("lives", "business", B("Where the owner lives", "所有人的住址"), f.lives ?? "");
  return { given, facts };
}

/** The answers the app writes again by itself when one is corrected (src/firstAnswers.ts): the lines they're on say "From your
 *  signup", as its own do, so a store that moves doesn't leave its old address on a form. */
const AGAIN = new Set<Ask>(["legal", "who", "brand", "street", "unit", "town", "zip"]);
/** Every line they settle, on every form of the account's plan, as the same form had it on the page: an answer, a form's own
 *  question they answered there, a usual answer they took, a line that isn't for them. A form with nothing left to say goes up for their yes, as when
 *  its last question is answered in the app. What the plan has written already stays. */
export function onForms(ws: Workspace, t: Typed, now = new Date()): Workspace {
  const { kind, place } = t; if (!kind || !place || plain(t.city) !== plain((ws.firstPlan?.where ?? "").split(",")[0]) || (/,\s*([A-Z]{2})$/.exec(ws.firstPlan?.where ?? "")?.[1] ?? place.st) !== place.st) return ws;
  const day = `${String(now.getMonth() + 1).padStart(2, "0")}/${String(now.getDate()).padStart(2, "0")}/${now.getFullYear()}`, f = new Facts(t.a, kind, place, day); let more = 0;
  let out: Workspace = { ...ws, apps: ws.apps.map(x => {
    const off = x.official ? formById(x.official) : undefined; if (!off || !x.fields.length || notFor(off.id, f)) return x;
    const got = linesFor(off.id, f, x.fields.map(y => y.id)), reads = readsOf(off.id, a => new Facts(a, kind, place, day));
    return { ...x, fields: x.fields.map(y => {
      if (!isBlank(y.value) || BY_HAND.test(y.value)) return y; const k = `${off.id}.${y.id}`, r = reads.get(y.id), s = stateOf(got[y.id]);
      // a company that isn't formed yet has its name on the paper that forms it, and on the others once it is (src/plan/prefill.ts)
      if (r?.has("legal") && !f.made && !f.sole && !formsEntity(off)) return y;
      // a line their answers rule out, like a second owner's, isn't asked again: it's "N/A", as sign-up writes one
      if (s === "none") { more++; return { ...y, value: "N/A", from: BY_PLAN }; }
      // a line with a Social Security number on it is the owner's pen's, whole, as everywhere in the app; no EIN is carried over
      const label = off.fields.find(q => q.id === y.id)?.label.en ?? y.label.en; if (SECRET_LINE.test(label)) return y;
      const v = printable((!einLine(label) && t.own[k]) || (s === "ink" ? got[y.id]! : s === "usual" && t.took.includes(k) ? bare(got[y.id]!) : "")); if (!v?.trim()) return y;
      more++; return { ...y, value: v, from: r && [...r].some(q => AGAIN.has(q)) ? FROM_SIGNUP : BY_PLAN };
    }) };
  }) };
  if (!more) return ws; for (const x of out.apps) if (x.official && x.fields.length) out = readied(out, x.id);
  return out.firstPlan ? { ...out, firstPlan: { ...out.firstPlan, filled: (out.firstPlan.filled ?? 0) + more } } : out;
}
