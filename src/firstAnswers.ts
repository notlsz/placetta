/* The three answers that fill a new business's forms (the company's legal name, or the one it will have, its owner, the store's address), asked
   beside the form they go on (src/Desk.tsx): which are still missing, what each would write, and the workspace once
   they're given. The same code as sign-up (src/plan/prefill.ts), so an answer typed after paying fills exactly what the
   same answer typed before it would have: every line of every form in the plan it settles, the first application up for
   approval, and the steps that form a company gone when there already is one. No model is called. Pure. */
import { B, same, type Bi } from "./bi";
import { audit, calledByLine, isBlank } from "./core";
import { BY_HAND } from "./guard";
import type { Application, Fact, Workspace } from "./model";
import { doesFor } from "./approvalRoute";
import { FROM_SIGNER, FROM_SIGNUP, parseAddress, prefill, putUp } from "./plan/prefill";
import { previewPlan, type PreviewPlan } from "./plan/preview";
import { cityRules, lineName, PLANNED, planRecord, slug, stateNamed } from "./plan/start";
import { placeOf, townOf, unsureOf } from "./plan/town";
import { zhPlace } from "./plan/line";
import { formById, formsEntity } from "./forms/registry";
import { printable } from "./forms/printable";
import { OTHER_SCRIPT } from "./validate";

/** planned: the name of a company that isn't formed yet, asked in place of its legal name once they say so. */
export type AnswerKey = "legal" | "planned" | "owner" | "address";
export type Answers = { legal?: string; planned?: string; owner?: string; address?: string; notFormed?: boolean };
export const ANSWER_KEYS: readonly AnswerKey[] = ["legal", "planned", "owner", "address"];
/** An answer that reads like a real one on every form, for counting what the question would write before it's asked. */
const STAND_IN = (ws: Workspace): Record<AnswerKey, string> => ({ legal: "Lucky Leaf Tea LLC", planned: "Lucky Leaf Tea LLC", owner: "Mei Chen", address: `100 Main St, ${ws.firstPlan?.where ?? ""}` });

const fact = (ws: Workspace, id: string) => ws.facts.find(f => f.id === id);
/** What this workspace already knows of the three. */
export function known(ws: Workspace): Answers {
  const st = (ws.stores ?? [])[0], where = ws.firstPlan?.where ?? "";
  const addr = st?.address && parseAddress(st.address, where)?.street ? st.address : "";
  return { legal: fact(ws, "f-name")?.value.en || undefined, notFormed: !!fact(ws, "f-formed") || undefined, planned: fact(ws, "f-planned")?.value.en || undefined, owner: fact(ws, "f-owner")?.value.en || undefined, address: addr || undefined };
}

const SENT = new Set<string>(["filing", "review", "approved"]), OURS = new Set([FROM_SIGNUP.en, FROM_SIGNER.en]);

export type Gain = { lines: number; forms: number; apps: Record<string, number> };
/** The lines `after` has written that `before` hadn't, and on how many forms: not the ones left to write by hand. */
export function gain(before: readonly Application[], after: readonly Application[]): Gain {
  const on = (f: { value: string }) => !isBlank(f.value) && !BY_HAND.test(f.value), was = new Map(before.map(a => [a.id, new Set(a.fields.filter(on).map(f => f.id))])), apps: Record<string, number> = {};
  let lines = 0;
  for (const a of after) {
    const had = was.get(a.id) ?? new Set<string>(), n = a.fields.filter(f => on(f) && !had.has(f.id)).length;
    if (n) { apps[a.id] = n; lines += n; }
  }
  return { lines, forms: Object.keys(apps).length, apps };
}

/** The workspace once these answers are in: pure and quick enough to run on every keystroke, and the same twice over. */
export function withAnswers(ws: Workspace, a: Answers): Workspace {
  const fp = ws.firstPlan;
  if (!fp) return ws;
  const had = known(ws), store = (ws.stores ?? [])[0];
  const notFormed = a.legal?.trim() ? false : a.notFormed ?? had.notFormed ?? false;
  const legal = notFormed ? "" : (a.legal ?? had.legal ?? "").trim(), planned = legal ? "" : (a.planned ?? had.planned ?? "").trim(), owner = (a.owner ?? had.owner ?? "").trim(), address = (a.address ?? had.address ?? "").trim();
  // a company that exists isn't formed again: the plan's own steps for forming one (and what follows from it, like a new
  // LLC's publication) go, and nothing waits on them any more, as when the name is given at sign-up. A step someone
  // already changed keeps what they made of it
  // and the plan goes with the address: a store in Alhambra takes Alhambra's licenses, whatever city the first line named
  // (src/plan/town.ts), as it does when the address is given at sign-up
  let apps = ws.apps, projected = store?.projectedOpen;
  const addr = parseAddress(address, fp.where), town = townOf(addr, fp), at0 = town ? { ...fp, where: town.where, zip: town.zip } : fp;
  let next: PreviewPlan | undefined;
  if ((legal && !had.legal) || town) {
    const plan = (entity: string, place: string) => previewPlan(fp.what, place, store?.plannedOpen, { entity, storeId: store?.id, ...fp.made, ...(entity && home ? { formedIn: home } : {}) }), home = fact(ws, "f-formed-in")?.value.en;
    const none = plan(had.legal ?? "", placeOf(fp)), some = next = plan(legal, placeOf(at0)), was = new Map(none.apps.map(x => [x.id, x])), now = new Map(some.apps.map(x => [x.id, x]));
    apps = apps.filter(x => !(was.has(x.id) && !now.has(x.id) && x.preview && !SENT.has(x.status))).map(x => {
      const p = was.get(x.id), q = now.get(x.id);
      return !p || !q || SENT.has(x.status) ? x : { ...x, ...Object.fromEntries((["checklist", "next", "critical", "notes"] as const).filter(k => JSON.stringify(x[k]) === JSON.stringify(p[k])).map(k => [k, q[k]])) };
    });
    // the new town's own steps, each where the plan has it; what someone added keeps its place at the end
    if (town) apps = [...some.apps.map(q => apps.find(x => x.id === q.id) ?? (was.has(q.id) ? undefined : q)).filter((x): x is Application => !!x), ...apps.filter(x => !now.has(x.id))];
    if (projected && projected === none.projectedOpen && some.projectedOpen) projected = some.projectedOpen;
  }
  // a line an earlier answer wrote is written again from the answers as they are now, so a corrected name is corrected on
  // every form; a line someone typed or read from a document is never touched, nor a form that has left for its agency
  const open = apps.filter(x => !SENT.has(x.status)).map(x => ({ ...x, fields: x.fields.map(f => (f.from && OURS.has(f.from.en) ? { ...f, value: "", from: undefined } : f)) }));
  const p = prefill(open, { what: fp.what, where: at0.where, legal, planned, owner, address, brand: brandOf(ws), open: store?.stage === "open", formedIn: fact(ws, "f-formed-in")?.value.en });
  const r = { ...p, apps: apps.map(x => p.apps.find(y => y.id === x.id) ?? x) };
  const ids = new Set(r.apps.map(x => x.id));
  // its card goes up once: not again beside the one that's up, after someone put it away, or for a form already sent
  // and the card of a form that left the plan leaves with it
  const up = ws.approvals.filter(x => !x.app || ids.has(x.app) || !ws.apps.some(y => y.id === x.app));
  const waiting = r.approvals.filter(x => ![...up, ...(ws.closed ?? [])].some(y => y.app === x.app)), won = waiting.length ? r.win?.app : undefined;
  // the approval's card and its filled form are one: without the card, the form keeps the lines it had
  const out = waiting.length || !r.win ? r.apps : r.apps.map(x => (x.id === r.win!.app ? { ...x, status: ws.apps.find(y => y.id === x.id)?.status ?? x.status, next: ws.apps.find(y => y.id === x.id)?.next } : x));
  const put = (list: Fact[], f: Fact) => (list.some(x => x.id === f.id) ? list.map(x => (x.id === f.id ? { ...x, value: f.value, source: f.source } : x)) : [...list, f]);
  let facts = ws.facts;
  if (legal && legal !== had.legal) facts = put(facts.filter(f => f.id !== "f-formed" && f.id !== "f-planned"), { id: "f-name", group: "business", label: B("Legal name", "法定名称"), value: same(legal), source: FROM_YOU });
  if (notFormed && !had.notFormed) facts = put(facts.filter(f => f.id !== "f-name"), { id: "f-formed", group: "business", label: B("Company formed", "公司是否已成立"), value: B("Not yet", "尚未成立"), source: FROM_YOU });
  if (planned && planned !== had.planned) facts = put(facts, { id: "f-planned", group: "business", label: PLANNED, value: same(planned), source: FROM_YOU });
  if (owner && owner !== had.owner) facts = put(facts, { id: "f-owner", group: "business", label: B("Owner", "所有人"), value: same(owner), source: FROM_YOU });
  const at = addr?.street ? `${addr.street}, ${addr.city}, ${addr.state}${addr.zip ? " " + addr.zip : ""}` : "";
  if (at && at !== had.address) facts = put(facts, { id: "f-addr", group: "location", label: B("Storefront", "门店"), value: same(at), source: FROM_YOU });
  const dates = ws.deadlines.filter(d => !d.app || ids.has(d.app) || !ws.apps.some(x => x.id === d.app)), city0 = (fp.where.split(",")[0] ?? "").trim(), zh = /[㐀-鿿]/.test(ws.business.en);
  return {
    ...ws, apps: out, facts, approvals: [...waiting, ...up], deadlines: town && next ? [...dates, ...next.deadlines.filter(d => d.app && ids.has(d.app) && !ws.apps.some(x => x.id === d.app))] : dates,
    // named after its line until it has a name of its own, and the line's city is the one that changed
    ...(town ? { locations: ws.locations.map((l, i) => (i ? l : { ...l, id: slug(town.city), name: same(town.city), county: same(stateNamed(town.state)) })),
      ...(calledByLine(ws) ? { business: same(lineName(fp.what, town.city, town.state, zh ? "zh" : "en")) } : {}) } : {}),
    stores: ws.stores?.map((s, i) => ({ ...s, ...(s.apps ? { apps: [...s.apps.filter(id => ids.has(id)), ...(i === 0 && town ? [...ids].filter(id => !ws.apps.some(x => x.id === id)) : [])] } : {}), ...(i === 0 && projected ? { projectedOpen: projected } : {}), ...(i === 0 && at ? { address: at, name: same(`${addr!.city}, ${addr!.street}`) } : {}), ...(i === 0 && town && next ? { rules: cityRules(next.places) } : {}) })),
    meta: { ...ws.meta, entity: legal || ws.meta?.entity, ...(town ? { city: town.city, region: stateNamed(town.state) } : {}) },
    firstPlan: { ...fp, ...(town && next ? { where: town.where, whereZh: zhPlace(town.where), zip: town.zip, ...(town.city !== city0 ? { moved: fp.moved ?? city0 } : {}), ...planRecord(next) } : {}), ...(addr?.street ? { unsure: town ? undefined : unsureOf(addr, fp) } : {}), filled: (fp.filled ?? 0) + gain(ws.apps, out).lines, ...(won ? { win: won } : {}) },
  };
}
const FROM_YOU: Bi = FROM_SIGNUP;
/** The name on the sign, when they gave one: sign-up names an unnamed workspace after its line ("Milk tea shop in San Jose"). */
function brandOf(ws: Workspace): string {
  const n = ws.business.en.trim(), fp = ws.firstPlan;
  if (!fp || !n) return "";
  const what = fp.what.toLowerCase(), city = (fp.where.split(",")[0] ?? "").trim().toLowerCase(), l = n.toLowerCase();
  return l.includes(what) || (city && l.endsWith(` in ${city}`)) || /[㐀-鿿]/.test(n) ? "" : n;
}

const HAND_STEP = /^When you sign, you write/;
/** Once every line of an application is answered it goes up for its owner's yes, once; one that's up already says again
 *  what its owner still writes by hand. */
export function readied(ws: Workspace, id: string): Workspace {
  const a = ws.apps.find(x => x.id === id);
  if (!a || SENT.has(a.status)) return ws;
  const card = ws.approvals.find(x => x.app === id && x.kind === "file" && x.does.some(d => HAND_STEP.test(d.en)));
  if (card) return { ...ws, approvals: ws.approvals.map(x => (x !== card ? x : { ...x, does: x.does.flatMap(d => (HAND_STEP.test(d.en) ? doesFor(a).filter(n => HAND_STEP.test(n.en)) : [d])) })) };
  if ([...ws.approvals, ...(ws.closed ?? [])].some(x => x.app === id)) return ws;
  const up = putUp(ws, a);
  return up ? { ...ws, apps: ws.apps.map(x => (x.id === id ? up.app : x)), approvals: [up.approval, ...ws.approvals] } : ws;
}

/** What keeps an answer off a US form, said under its box; null when nothing does. One no form can take (`hard`) stays in
 *  the box. One that writes less than it could is asked about once, then taken as it is. */
export type Lack = { say: Bi; hard: boolean } | null;
export const letters = (v: string): Lack => (OTHER_SCRIPT.test(v) || printable(v) === undefined ? { hard: true, say: B("US forms take English letters only.", "美国政府表格只收英文字母，请用英文填写。") } : null);
export function lacks(ws: Workspace, key: AnswerKey, v: string): Lack {
  const l = letters(v);
  if (l || key !== "address") return l;
  const a = parseAddress(v, ws.firstPlan?.where ?? "");
  if (!a?.street) return { hard: true, say: B("Start with the street number, like 100 Main St.", "请从门牌号写起，例如 100 Main St。") };
  return a.zip ? null : { hard: false, say: B("Add the ZIP code and the city line is written too.", "加上邮编，城市那一栏也能一起填好。") };
}

/** The questions left to ask, in order: each one not answered yet that would write at least one line of this plan's
 *  forms, with what it would write. None on a plan whose forms Placetta doesn't fill. */
export function openQuestions(ws: Workspace): { key: AnswerKey; gain: Gain }[] {
  if (!ws.firstPlan) return [];
  const had = known(ws), s = STAND_IN(ws), out: { key: AnswerKey; gain: Gain }[] = [];
  let at = ws;
  for (const key of ANSWER_KEYS) {
    if (had[key] || (key === "legal" && had.notFormed) || (key === "planned" && !had.notFormed)) continue;
    const next = withAnswers(at, { [key]: s[key] }), g = gain(at.apps, next.apps);
    if (g.lines) out.push({ key, gain: g });
    at = next;
  }
  return out;
}
/** The application these answers finish, the one shown while they're asked: the papers that form the company when there
 *  isn't one yet; else the application that will go up for approval; else the one with the most to gain. */
export function paperApp(ws: Workspace): Application | undefined {
  const s = STAND_IN(ws), had = known(ws), all: Answers = { ...(had.notFormed ? { planned: had.planned ?? s.planned } : { legal: had.legal ?? s.legal }), owner: had.owner ?? s.owner, address: had.address ?? s.address };
  const papers = had.notFormed ? ws.apps.find(a => { const f = a.official ? formById(a.official) : undefined; return !!f && formsEntity(f) && a.fields.length > 0 && !SENT.has(a.status); }) : undefined;
  if (papers) return papers;
  const done = withAnswers(ws, all), win = done.firstPlan?.win && done.approvals.some(x => x.app === done.firstPlan!.win) ? done.firstPlan.win : undefined;
  if (win) return ws.apps.find(a => a.id === win);
  const g = gain(ws.apps, done.apps).apps, best = Object.keys(g).sort((x, y) => g[y] - g[x])[0];
  return ws.apps.find(a => a.id === best);
}
/** The line of one form an answer goes on first: where the form is opened while the question is asked. */
export function landsOn(ws: Workspace, app: string, key: AnswerKey): string | null {
  const before = ws.apps.find(a => a.id === app), after = withAnswers(ws, { [key]: STAND_IN(ws)[key] }).apps.find(a => a.id === app);
  return after?.fields.find(f => !isBlank(f.value) && !BY_HAND.test(f.value) && f.value !== before?.fields.find(x => x.id === f.id)?.value)?.id ?? null;
}
/** What the owner answered, for the activity record. */
export function answered(a: Answers, g: Gain): (w: Workspace) => Workspace {
  const what = a.notFormed ? B("The company isn't formed yet", "公司尚未成立") : same(a.legal ?? a.planned ?? a.owner ?? a.address ?? "");
  return w => audit("agent", B("Wrote your answer on every form that asks for it", "把您的回答写到了每一份需要它的表格上"), B(`${g.lines} line${g.lines === 1 ? "" : "s"} on ${g.forms} form${g.forms === 1 ? "" : "s"}`, `${g.forms} 份表格，${g.lines} 栏`), what)(w);
}
