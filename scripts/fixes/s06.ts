/* Fixed bugs from 2026-10-05 to 2026-12-04 of the git history whose rule lives in the agent's tools and run (src/live.ts,
   src/serverRun.ts), each as a property: the rule the fix made, checked on generated inputs, with a scripted model and
   no network. Catalog: docs/FIXES-TESTS.md. */
import { forAll, int, pick, words, junk, type R } from "./prop";
import { COUNTRIES } from "../../src/forms/world";
import { serverModel, makeTools, DOCS_PER_RUN, runTool, type Made, type X } from "../../src/live";
import { startState, guardPatch, runRounds, type Send } from "../../src/serverRun";
import { applyChange, normalizeState } from "../../src/core";
import { FORMS, formById } from "../../src/forms/registry";
import { met } from "../../src/jobs";
import { B, same, type Application, type Approval, type Field, type Store, type Workspace } from "../../src/model";

const shuffle = <T,>(r: R, xs: readonly T[]): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cased = (r: R, s: string) => pick(r, [s, s.toLowerCase(), s.toUpperCase()]);
const pad = (r: R, s: string) => `${pick(r, ["", " ", "  "])}${s}${pick(r, ["", " ", "  "])}`;
/** A day n days from today on this machine's clock (the tools read the same clock); callers keep two days clear of today. */
const day = (n: number) => { const t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), 12) + n * 864e5).toISOString().slice(0, 10); };
const leap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const ymd = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
/** A calendar date that doesn't exist, or a date not written as YYYY-MM-DD. */
const badDate = (r: R, formats = true) => {
  const y = pick(r, [2026, 2027, 2028, 2029, 2030, 2100, 2400]);
  const real = [
    ymd(pick(r, [2026, 2027, 2029, 2030, 2100]), 2, 29), ymd(y, 2, 30), ymd(y, 2, 31), ymd(y, pick(r, [4, 6, 9, 11]), 31), ymd(y, 13, int(r, 1, 28)),
    ymd(y, 0, int(r, 1, 28)), ymd(y, int(r, 1, 12), 0), ymd(y, int(r, 1, 12), 32), ymd(y, int(r, 14, 99), int(r, 1, 28)), ymd(y, int(r, 1, 12), int(r, 33, 99)),
  ];
  const fmt = [`${y}-${int(r, 1, 9)}-${int(r, 1, 9)}`, `${int(r, 1, 12)}/${int(r, 1, 28)}/${y}`, `March ${y}`, `${y}`, `${y}${String(int(r, 1, 12)).padStart(2, "0")}15`, "TBD", "soon", "next month", "2027-02", "27-03-01"];
  return formats && r() < 0.35 ? pick(r, fmt) : pick(r, real);
};
/** A date that exists: month ends, year ends, leap days. */
const goodDate = (r: R) => {
  const y = int(r, 2026, 2031), m = int(r, 1, 12), last = [31, leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  return pick(r, [ymd(y, m, last), ymd(y, m, 1), ymd(y, 12, 31), ymd(y, 1, 1), ymd(pick(r, [2028, 2032]), 2, 29), ymd(y, m, int(r, 1, last))]);
};
type Res = { r?: Record<string, unknown>; err?: string };
/** The agent's tools on a workspace, without a model or a network (as scripts/agent-flow-test.ts drives them). */
const kit = (w0: Workspace, lang: "en" | "zh" = "en", extra: Partial<X> = {}) => {
  let w = w0;
  const made: Made = { apps: new Set(), approvals: [], memory: [], skills: [], files: [], lastToolAt: 0 };
  const x = { model: {} as X["model"], files: new Map(), signal: new AbortController().signal, ...extra } as X;
  const tools = makeTools(() => w, p => { w = p(w); }, () => undefined, made, lang, () => 0, false, x);
  const call = async (n: string, i: Record<string, unknown> = {}): Promise<Res> => {
    const t = tools.find(t => t.name === n);
    if (!t) return { err: `no tool ${n}` };
    try { return { r: (await t.execute(i)) as Record<string, unknown> }; } catch (e) { return { err: String((e as Error)?.message ?? e) }; }
  };
  return { call, tools, made, get: () => w, set: (f: (w: Workspace) => Workspace) => { w = f(w); } };
};
const ws = (o: Partial<Workspace> = {}): Workspace => ({
  ...normalizeState("Moonleaf Tea", {}),
  business: same("Moonleaf Tea"), goal: same("Open a tea shop"),
  facts: [
    { id: "f-name", group: "business", label: B("Legal name", "法定名称"), value: same("Moonleaf Tea LLC"), source: same("Articles") },
    { id: "f-entity", group: "business", label: B("Entity", "实体类型"), value: same("Delaware limited liability company"), source: same("Articles") },
    { id: "f-ein", group: "business", label: B("EIN", "EIN"), value: same("12-3456789"), source: same("CP 575") },
    { id: "f-owner", group: "business", label: B("Owner", "所有人"), value: same("Jamie Chen, sole member"), source: same("You") },
    { id: "f-phone", group: "business", label: B("Phone", "电话"), value: same("512-555-0100"), source: same("You") },
  ],
  stores: [], apps: [], approvals: [], deadlines: [], ...o,
}) as Workspace;
const store = (id: string, name: string, address: string, apps: string[] = []): Store => ({ id, name: same(name), address, stage: "opening", rules: [], logs: [], certs: [], value: { closures: 0, fines: 0, caught: 0 }, apps } as unknown as Store);
const app = (id: string, o: Partial<Application> = {}): Application => ({
  id, name: B(`Permit ${id}`, `许可 ${id}`), agency: same("City of Austin"), level: "city", status: "ready", fees: [{ label: same("Fee"), amount: 100 }], est: same("2 weeks"),
  source: { label: "austintexas.gov", url: "https://www.austintexas.gov" },
  fields: [{ id: "a", label: same("Business name"), value: "Moonleaf Tea" }, { id: "core-owner", label: same("Owner or responsible person"), value: "Jamie Chen" }, { id: "core-phone", label: same("Business phone"), value: "512-555-0100" }],
  checklist: [], ...o,
} as Application);
/** US places a person types: city, the state in its several forms, the code. */
const PLACES = [
  { city: "Austin", st: "TX", forms: ["TX", "tx", "Texas", "texas", "德州"] },
  { city: "San Jose", st: "CA", forms: ["CA", "ca", "California", "加州"] },
  { city: "Denver", st: "CO", forms: ["CO", "Colorado", "colorado"] },
  { city: "Miami", st: "FL", forms: ["FL", "Florida", "佛罗里达"] },
  { city: "Flushing", st: "NY", forms: ["NY", "ny", "New York"] },
  { city: "Seattle", st: "WA", forms: ["WA", "Washington"] },
];
const STREETS = ["Congress", "Main", "Lamar", "North First", "Roosevelt", "Colfax", "Biscayne", "Pike"];

// 2026-10-05 5ed2690b6: a research step that paused (pause_turn) cut a JSON reply short, so reading an upload could fail to parse
{
  const value = (r: R, depth = 0): unknown => {
    const k = r();
    if (depth > 2 || k < 0.35) return pick(r, [junk(r), words(r, int(r, 1, 6)), int(r, -1e6, 1e6), r() * 1000, true, false, null, "2027-03-01", "{", "}", "[]", "\"quoted\""]);
    if (k < 0.6) return Array.from({ length: int(r, 0, 4) }, () => value(r, depth + 1));
    return Object.fromEntries(Array.from({ length: int(r, 1, 5) }, (_, i) => [pick(r, ["label", "value", "fields", "facts", "expires", "number", "名称", "k" + i]) + i, value(r, depth + 1)]));
  };
  await forAll("pause_turn json: a reply paused mid-research is read whole, from every round", r => {
    const v = { fields: [{ label: words(r, 2), value: junk(r) }], facts: value(r), more: value(r) };
    const text = pick(r, ["", "Here is the JSON:\n", "```json\n"]) + JSON.stringify(v) + pick(r, ["", "\n```", " That's all."]);
    const k = int(r, 1, 4), cuts = Array.from({ length: k - 1 }, () => int(r, 0, text.length)).sort((a, b) => a - b);
    const parts = [0, ...cuts, text.length].slice(1).map((e, i, all) => text.slice(i ? all[i - 1] : 0, e));
    const research = parts.map(() => r() < 0.5);
    return { v, text: text.startsWith("```") && !text.endsWith("```") ? null : text, parts, research };
  }, async c => {
    if (c.text === null) return true;
    let n = 0;
    const call = async (body: Record<string, unknown>) => {
      const i = n++, last = i >= c.parts.length - 1;
      const content: Record<string, unknown>[] = [];
      if (c.research[i] && !last) content.push({ type: "server_tool_use", id: `srv${i}`, name: "web_search", input: { query: "permit" } }, { type: "web_search_tool_result", tool_use_id: `srv${i}`, content: [] });
      content.push({ type: "text", text: c.parts[Math.min(i, c.parts.length - 1)] });
      if (i && !(body.messages as { role: string }[]).some(m => m.role === "assistant")) return { content: [{ type: "text", text: "lost the earlier rounds" }], stop_reason: "end_turn" };
      return { content, stop_reason: last ? "end_turn" : "pause_turn" } as never;
    };
    const out = await serverModel(call as never).json<unknown>("Read this document and reply with only JSON.", { signal: new AbortController().signal });
    if (n !== c.parts.length) return `the reply came in ${c.parts.length} rounds; the model was called ${n} times`;
    return JSON.stringify(out) === JSON.stringify(c.v) || `read ${JSON.stringify(out)?.slice(0, 120)}, the reply said ${JSON.stringify(c.v).slice(0, 120)}`;
  });
}

// 2026-10-12 4ef01aeb3: a text with only a photo (an empty turn) broke the conversation
await forAll("startState: no blank turn reaches the model, and the roles alternate from the person", r => {
  const n = int(r, 0, 16);
  const history = Array.from({ length: n }, () => ({
    role: pick(r, ["user", "assistant"] as const),
    content: r() < 0.35 ? pick(r, ["", " ", "\n", "\t", "  \n "]) : pick(r, [words(r, int(r, 1, 8)), junk(r).trim() || "ok", "中文消息", "[photo]"]),
  }));
  return { history, prompt: pick(r, [words(r, int(r, 1, 8)), "What's next?", "这张照片是什么", "[photo]"]) };
}, ({ history, prompt }) => {
  const st = startState(history as never, prompt);
  const m = st.messages;
  if (!m.length) return "no messages";
  const blank = m.find(x => typeof x.content !== "string" || !x.content.trim());
  if (blank) return `a ${blank.role} turn with nothing in it: ${JSON.stringify(blank.content)}`;
  const parts = m.flatMap(x => (typeof x.content === "string" ? x.content.split("\n\n") : []));
  if (parts.some(p => !p.trim())) return `a blank turn was folded into a message: ${JSON.stringify(m.map(x => x.content)).slice(0, 200)}`;
  if (m[0].role !== "user") return `starts with ${m[0].role}`;
  for (let i = 1; i < m.length; i++) if (m[i].role === m[i - 1].role) return `two ${m[i].role} messages in a row at ${i}`;
  const last = m[m.length - 1];
  return (last.role === "user" && typeof last.content === "string" && last.content.endsWith(prompt)) || `the last message isn't the request: ${JSON.stringify(last).slice(0, 120)}`;
});

// 2026-10-12 f0dcbccf9: impossible dates (Feb 30) were accepted as a store's opening date
await forAll("store dates: an opening date that isn't a real YYYY-MM-DD day is refused and nothing is saved", r => {
  const p = pick(r, PLACES);
  return { p, state: cased(r, p.st), street: `${int(r, 1, 9999)} ${pick(r, STREETS)} ${pick(r, ["St", "Ave", "Blvd"])}`, date: r() < 0.6 ? badDate(r) : goodDate(r), tool: pick(r, ["add_store", "update_store"] as const) };
}, async c => {
  const bad = !/^\d{4}-\d{2}-\d{2}$/.test(c.date) || isNaN(Date.parse(c.date + "T00:00:00Z")) || new Date(c.date + "T00:00:00Z").toISOString().slice(0, 10) !== c.date;
  if (c.tool === "add_store") {
    const k = kit(ws());
    const res = await k.call("add_store", { name: "Shop", address: c.street, city: c.p.city, state: c.state, planned_open: c.date });
    const st = k.get().stores ?? [];
    if (bad) return (!!res.err && st.length === 0) || `"${c.date}" was taken: ${JSON.stringify(res).slice(0, 160)}, stores ${JSON.stringify(st.map(s => s.plannedOpen))}`;
    return (!res.err && st.length === 1 && st[0].plannedOpen === c.date) || `the real date ${c.date} wasn't saved: ${res.err ?? JSON.stringify(st.map(s => s.plannedOpen))}`;
  }
  const k = kit(ws({ stores: [{ ...store("st-1", "Shop", `${c.street}, ${c.p.city}, ${c.p.st}`), plannedOpen: "2027-06-15" }] }));
  const res = await k.call("update_store", { store_id: "st-1", planned_open: c.date });
  const now = k.get().stores![0].plannedOpen;
  if (bad) return (!!res.err && now === "2027-06-15") || `"${c.date}" was taken: ${JSON.stringify(res).slice(0, 160)}, planned_open now ${now}`;
  return (!res.err && now === c.date) || `the real date ${c.date} wasn't saved: ${res.err ?? now}`;
});

// 2026-10-12 f0dcbccf9: the same address could be added as a second store
// (St/Street and Ave/Avenue only: main still adds a second store for Rd/Road, Blvd/Boulevard and Ste/Suite, see add_store's norm)
await forAll("add_store: the same address typed another way returns the store already there", r => {
  const p = pick(r, PLACES), n = int(r, 1, 9999), road = pick(r, STREETS), kind = pick(r, [["St", "Street"], ["Ave", "Avenue"], ["St.", "Street"], ["Ave.", "Avenue"]]);
  const a = `${n} ${road} ${kind[0]}`, b = `${n} ${pick(r, [road, road.toLowerCase(), road.toUpperCase()])} ${pick(r, kind)}${pick(r, ["", ".", ","])}`;
  const city2 = pick(r, [p.city, p.city.toLowerCase(), `  ${p.city.toLowerCase()} `, p.city.toUpperCase()]);
  const full = r() < 0.3;
  return { p, first: { name: pick(r, ["Shop", "Main store", "旗舰店"]), address: a, city: p.city, state: pick(r, p.forms) },
    second: { name: pick(r, ["Second", "Branch", "门店二", "Store B"]), address: full ? `${b}, ${p.city}, ${p.st}` : pad(r, b), city: city2, state: pick(r, p.forms) } };
}, async c => {
  const k = kit(ws());
  const one = await k.call("add_store", c.first);
  if (one.err) return `the first store was refused: ${one.err}`;
  const two = await k.call("add_store", c.second);
  const st = k.get().stores ?? [];
  return (two.r?.already_there === true && two.r?.store_id === one.r!.store_id && st.length === 1) || `added a second store: ${JSON.stringify(st.map(s => s.address))} (${two.err ?? JSON.stringify(two.r).slice(0, 100)})`;
});

// 2026-10-12 f0dcbccf9: a wrong store_id silently moved an application to another store
await forAll("prepare_application: a store_id that names no store is refused and moves nothing", r => {
  const n = int(r, 1, 4), stores = Array.from({ length: n }, (_, i) => store(`st-${i + 1}`, `Store ${i + 1}`, `${i + 1} Main St, Austin, TX`, i === 0 ? ["a1"] : []));
  const wrong = pick(r, ["st-9", "ST-1", "Store 1", "austin", "", " ", junk(r), `st-${n + int(r, 1, 5)}`, "null", "0"]).toString();
  const off = r() < 0.5 ? pick(r, FORMS.filter(f => f.level === "city" || f.level === "county")) : undefined;
  return { stores, wrong: wrong.trim() ? wrong : "nope", off: off?.id, lang: pick(r, ["en", "zh"] as const) };
}, async c => {
  if (c.stores.some(s => s.id === c.wrong)) return true;
  const k = kit(ws({ stores: c.stores, apps: [app("a1")] }), c.lang);
  const before = JSON.stringify({ apps: k.get().apps.map(a => a.id), stores: k.get().stores!.map(s => s.apps) });
  const res = await k.call("prepare_application", c.off ? { official_form_id: c.off, store_id: c.wrong } : { name: "Sign permit", agency: "City of Austin", level: "city", store_id: c.wrong });
  const after = JSON.stringify({ apps: k.get().apps.map(a => a.id), stores: k.get().stores!.map(s => s.apps) });
  return (!!res.err && before === after) || `store_id "${c.wrong}" was taken: ${JSON.stringify(res).slice(0, 160)}; ${after}`;
});

// 2026-10-12 f0dcbccf9: the same form could be prepared twice for one store
await forAll("prepare_application: the same form for the same store is one application; another store gets its own", r => {
  const n = int(r, 1, 3), stores = Array.from({ length: n }, (_, i) => store(`st-${i + 1}`, `Store ${i + 1}`, `${i + 1} ${pick(r, STREETS)} St, Austin, TX`));
  const f = pick(r, FORMS);
  return { stores, form: f.id, s: int(r, 0, n - 1), other: int(r, 0, n - 1), times: int(r, 2, 4), lang: pick(r, ["en", "zh"] as const), next: r() < 0.5 ? words(r, 4) : undefined };
}, async c => {
  const k = kit(ws({ stores: c.stores }), c.lang);
  const ids: string[] = [];
  for (let t = 0; t < c.times; t++) {
    const res = await k.call("prepare_application", { official_form_id: c.form, store_id: c.stores[c.s].id, ...(c.next && t ? { next_step: c.next } : {}) });
    if (res.err) return `prepare ${c.form} failed: ${res.err}`;
    ids.push(String(res.r!.application_id));
  }
  if (new Set(ids).size !== 1) return `${c.times} calls made ${new Set(ids).size} applications: ${ids.join(", ")}`;
  const mine = k.get().apps.filter(a => a.official === c.form);
  if (mine.length !== 1) return `${mine.length} applications for ${c.form}`;
  if ((k.get().stores![c.s].apps ?? []).filter(x => x === ids[0]).length !== 1) return `the store lists it ${(k.get().stores![c.s].apps ?? []).filter(x => x === ids[0]).length} times`;
  if (c.other === c.s) return true;
  const o = await k.call("prepare_application", { official_form_id: c.form, store_id: c.stores[c.other].id });
  return (!o.err && o.r!.application_id !== ids[0]) || `another store's ${c.form} reused ${ids[0]}: ${o.err ?? ""}`;
});

// 2026-10-12 f0dcbccf9: filed applications stayed editable
await forAll("filed: an application with the filing team, the agency or approved can't be changed by the agent", r => ({
  status: pick(r, ["filing", "review", "approved"] as const),
  tool: pick(r, ["fill_fields", "update_application", "request_filing_approval"] as const),
  fields: Array.from({ length: int(r, 1, 4) }, () => ({ label: pick(r, ["Business phone", "Owner or responsible person", "Business name", words(r, 2)]), value: pick(r, [junk(r), "Jamie Chen", "512-555-0199"]) })),
  set: pick(r, ["draft", "needs", "waiting", "todo"]), next: words(r, 5), lang: pick(r, ["en", "zh"] as const),
}), async c => {
  const k = kit(ws({ apps: [app("a1", { status: c.status })] }), c.lang);
  const before = JSON.stringify(k.get().apps), appr = k.get().approvals.length;
  const res = await k.call(c.tool, c.tool === "fill_fields" ? { application_id: "a1", fields: c.fields } : c.tool === "update_application" ? { application_id: "a1", status: c.set, next_step: c.next } : { application_id: "a1" });
  return (!!res.err && JSON.stringify(k.get().apps) === before && k.get().approvals.length === appr) || `${c.tool} on a ${c.status} application: ${JSON.stringify(res).slice(0, 160)}`;
});

// 2026-10-12 f0dcbccf9: an approval stayed after one of its lines was emptied
await forAll("request_filing_approval: a line emptied after approval was asked takes the old approval away", r => {
  const n = int(r, 3, 7);
  const fields: Field[] = Array.from({ length: n }, (_, i) => ({ id: "f" + i, label: same(`Line ${i}`), value: pick(r, ["Jamie Chen", "512-555-0100", "Moonleaf Tea LLC", "N/A", "None", "0"]) }));
  return { fields, emptied: int(r, 0, n - 1), to: pick(r, ["", " ", "TBD", "tbd", "unknown", "?", "[owner name]", "<email>", "待定", "pending", "…"]), doc: r() < 0.25, others: int(r, 0, 2), lang: pick(r, ["en", "zh"] as const) };
}, async c => {
  const a = app("a1", { status: "ready", fields: c.fields, checklist: [{ id: "c0", label: same("Lease"), state: "done" }] });
  const others: Approval[] = Array.from({ length: c.others }, (_, i) => ({ id: "ap-o" + i, kind: "send", title: same("Message"), does: [], action: same("Send") } as unknown as Approval));
  const k = kit(ws({ apps: [a, app("a2")], approvals: [{ id: "ap-1", kind: "file", app: "a1", title: same("File it"), does: [], action: same("File") } as unknown as Approval, { id: "ap-2", kind: "file", app: "a2", title: same("File it"), does: [], action: same("File") } as unknown as Approval, ...others] }), c.lang);
  k.set(w => ({ ...w, apps: w.apps.map(x => (x.id === "a1" ? { ...x, fields: x.fields.map((f, i) => (i === c.emptied ? { ...f, value: c.to } : f)), checklist: c.doc ? [{ id: "c0", label: same("Lease"), state: "missing" as const }] : x.checklist } : x)) }));
  const res = await k.call("request_filing_approval", { application_id: "a1" });
  const left = k.get().approvals.filter(x => x.app === "a1" && x.kind === "file");
  if (left.length) return `the approval stayed after line ${c.emptied} became "${c.to}": ${JSON.stringify(res).slice(0, 120)}`;
  return (k.get().approvals.some(x => x.id === "ap-2") && k.get().approvals.length === 1 + c.others) || "another application's approval or another card went too";
});

// 2026-10-12 f0dcbccf9: a place abroad got a US state line (and an EIN line)
await forAll("prepare_application: an application for a place abroad never asks for a US EIN or the state formed", r => {
  const land = pick(r, COUNTRIES.filter(c => c.code !== "US"));
  const viaStore = r() < 0.6;
  return { land: land.en, viaStore, currency: viaStore ? pick(r, [undefined, land.currency, "USD"]) : pick(r, COUNTRIES.filter(c => c.currency !== "USD").map(c => c.currency)),
    name: `${pick(r, ["Shop", "Trading", "Catering", "Signboard", "Outdoor seating"])} ${pick(r, ["licence", "permit", "registration"])}`, lang: pick(r, ["en", "zh"] as const), street: `${int(r, 1, 999)} ${pick(r, ["Nanjing Rd", "High Street", "Rue de Rivoli", "Queen's Road"])}`, city: pick(r, ["Shanghai", "London", "Paris", "Hong Kong", "Lima"]) };
}, async c => {
  const k = kit(ws({ stores: c.viaStore ? [store("st-1", "Abroad", `${c.street}, ${c.city}, ${c.land}`)] : [] }), c.lang);
  const res = await k.call("prepare_application", { name: c.name, agency: "Local market regulator", level: "city", ...(c.currency ? { currency: c.currency } : {}), ...(c.viaStore ? { store_id: "st-1" } : {}) });
  if (res.err) return `refused: ${res.err}`;
  const a = k.get().apps.find(x => x.id === res.r!.application_id)!;
  const us = a.fields.filter(f => f.id === "core-ein" || /\bEIN\b|state formed|注册州/i.test(`${f.label.en} ${f.label.zh}`));
  if (us.length) return `asks ${us.map(f => f.label.en).join("; ")}`;
  return (a.official ? true : a.fields.some(f => f.id === "core-local-tax")) || `no local tax line: ${a.fields.map(f => f.id).join(", ")}`;
});

// 2026-10-12 f0dcbccf9: an ambiguous store name picked one store
await forAll("check_progress: a name that fits several stores asks which; an id or a name that fits one works", r => {
  const cities = shuffle(r, PLACES).slice(0, int(r, 1, 3));
  const stores: Store[] = [];
  for (const p of cities) for (let j = 0; j < int(r, 1, 3); j++) stores.push(store(`st-${stores.length + 1}`, `${p.city} ${pick(r, ["North", "South", "Mall", "Downtown", "East"])}${j}`, `${int(r, 1, 999)} ${pick(r, STREETS)} St, ${p.city}, ${p.st}`));
  const q = pick(r, [...cities.map(p => cased(r, p.city)), pick(r, stores).id, cased(r, pick(r, stores).name.en)]);
  return { stores, q };
}, async c => {
  const k = kit(ws({ stores: c.stores }));
  const res = await k.call("check_progress", { store_id: c.q });
  const ql = c.q.toLowerCase(), exact = c.stores.some(s => s.id.toLowerCase() === ql);
  const fits = c.stores.filter(s => s.name.en.toLowerCase().includes(ql) || s.address.toLowerCase().includes(ql));
  if (exact || fits.length === 1) return !res.err || `"${c.q}" names one store, refused: ${res.err}`;
  return (!!res.err && /matches|which|stores/i.test(res.err)) || `"${c.q}" fits ${fits.length} stores and one was picked: ${JSON.stringify(res.r).slice(0, 120)}`;
});

// 2026-10-12 f0dcbccf9: deadlines took impossible or past dates, and the same one twice
await forAll("deadlines: impossible dates are refused, past ones flagged, the same one isn't added twice", r => ({
  kind: pick(r, ["bad", "past", "twin", "edit"] as const), bad: badDate(r, false), past: day(-int(r, 2, 900)), future: day(int(r, 2, 900)),
  title: pick(r, ["Book inspection", "Renew the food permit", "File the sales tax return", "续办营业执照"]), recase: r() < 0.5, lang: pick(r, ["en", "zh"] as const),
}), async c => {
  const k = kit(ws({ deadlines: [{ id: "dl-1", date: c.future, title: same("Health inspection"), kind: "due" }] as Workspace["deadlines"] }), c.lang);
  const n0 = k.get().deadlines.length;
  if (c.kind === "bad") { const res = await k.call("add_deadline", { date: c.bad, title: c.title }); return (!!res.err && k.get().deadlines.length === n0) || `"${c.bad}" was added: ${JSON.stringify(res)}`; }
  if (c.kind === "edit") { const res = await k.call("edit_deadline", { deadline_id: "dl-1", date: c.bad }); return (!!res.err && k.get().deadlines[0].date === c.future) || `"${c.bad}" replaced the date: ${JSON.stringify(res)}`; }
  if (c.kind === "past") { const res = await k.call("add_deadline", { date: c.past, title: c.title }); return (!res.err && !!res.r?.note && k.get().deadlines.length === n0 + 1) || `the past date ${c.past} wasn't flagged: ${JSON.stringify(res)}`; }
  const one = await k.call("add_deadline", { date: c.future, title: c.title });
  const two = await k.call("add_deadline", { date: c.future, title: c.recase ? `  ${c.title.toUpperCase()} ` : c.title });
  return (two.r?.already_there === true && two.r?.deadline_id === one.r?.deadline_id && k.get().deadlines.length === n0 + 1) || `the same deadline twice: ${JSON.stringify([one, two]).slice(0, 200)}`;
});

/** One request through runRounds (what agent-run runs), with a scripted model: script answers each round that offers
 *  tools; review is the checker's call; any other call (reading words to remember) gets empty JSON. */
const runOnce = async (w0: Workspace, o: { prompt: string; lang: "en" | "zh"; channel?: string; script: ((round: number) => { content: Record<string, unknown>[]; stop_reason: string })[]; review?: () => never }) => {
  let w = w0, round = 0;
  const send: Send = async (body, _deep, role) => {
    if (role === "review") { if (o.review) o.review(); return { content: [{ type: "text", text: "[]" }], stop_reason: "end_turn" }; }
    if (!body.tools) return { content: [{ type: "text", text: "{}" }], stop_reason: "end_turn" };
    const turn = o.script[Math.min(round, o.script.length - 1)](round); round++;
    return turn as never;
  };
  const out = await runRounds({ state: startState([], o.prompt), ws: () => w, apply: p => { w = p(w); }, step: () => undefined, send, lang: o.lang, deep: false, account: false,
    signal: new AbortController().signal, until: Date.now() + 60_000, research: false, instant: false, maxRounds: 6, ...(o.channel ? { channel: o.channel } : {}) } as never);
  const reply = (out as { reply?: { text?: { en: string; zh: string }[]; asks?: { app?: string }[] } }).reply;
  return { w, text: (reply?.text ?? []).map(t => `${t.en}\n${t.zh}`).join("\n"), asks: reply?.asks ?? [] };
};

// 2026-10-16 33f29ac89: set_plan accepted done with steps open (and steps whose proof wasn't there), and a job the
// checker couldn't check kept the agent's word
{
  const W = () => ws({
    apps: [app("a1", { status: "needs", checklist: [{ id: "c0", label: same("Lease"), state: "done" }, { id: "c1", label: same("Floor plan"), state: "missing" }, { id: "c2", label: same("Insurance"), state: "done" }] })],
    approvals: [{ id: "ap-1", kind: "file", app: "a1", title: same("File it"), does: [], action: same("File") } as unknown as Approval],
    closed: [{ id: "ap-2", kind: "file", app: "a1", title: same("Filed"), does: [], action: same("File") }] as unknown as Workspace["closed"],
  });
  const proofs = [undefined, { application_id: "a1", checklist_ids: ["c0"] }, { application_id: "a1", checklist_ids: ["c1"] }, { application_id: "a1", checklist_ids: ["c0", "c1", "c2"] }, { application_id: "a1", checklist_ids: ["c2", "c0"] },
    { approval_id: "ap-1" }, { approval_id: "ap-x" }, { approved_id: "ap-2" }, { approved_id: "ap-1" }, { application_id: "nope", checklist_ids: ["c0"] }];
  await forAll("set_plan: a job counts as done only when every step is, each step with proof only when the workspace shows it", r => {
    const steps = Array.from({ length: int(r, 1, 6) }, (_, k) => ({ title: `${pick(r, ["Prepare", "Upload", "Ask for", "File", "Book"])} ${words(r, 2)} ${k}`, done: r() < 0.7, ...(r() < 0.5 ? { proof: pick(r, proofs) } : {}) }));
    return { checker: r() < 0.2, steps, status: pick(r, ["done", "done", "running", "waiting", "stopped", "", "finished"]), done: Array.from({ length: int(r, 2, 4) }, () => words(r, 4)), lang: pick(r, ["en", "zh"] as const),
      reply: pick(r, ["All done.", "Everything is done.", "完成了", "", words(r, 6)]) };
  }, async c => {
    if (c.checker) {
      // every step done on the agent's word, and the separate checker can't run: the job doesn't count as done
      const plan = { title: "Map the store", steps: c.steps.map(s => ({ title: s.title, done: true })), status: "done", done: c.done };
      const { w } = await runOnce(W(), { prompt: "Map the store and tell me when it's done", lang: c.lang,
        script: [() => ({ content: [{ type: "tool_use", id: "t1", name: "set_plan", input: plan }], stop_reason: "tool_use" }), () => ({ content: c.reply ? [{ type: "text", text: c.reply }] : [], stop_reason: "end_turn" })],
        review: () => { throw new Error("the checker's model is down"); } });
      const done = (w.jobs ?? []).filter(j => j.status === "done");
      return !done.length || `the checker never ran and the job counts as done: ${JSON.stringify(done.map(j => ({ status: j.status, steps: j.steps.length })))}`;
    }
    const k = kit(W(), c.lang);
    const res = await k.call("set_plan", { title: "Map the store", steps: c.steps, ...(c.status ? { status: c.status } : {}), done: c.done });
    if (res.err) return `refused: ${res.err}`;
    const w = k.get(), j = (w.jobs ?? []).find(x => x.id === res.r!.job_id);
    if (!j) return "no job saved";
    for (const s of j.steps) if (s.check && s.done !== met(w, s.check)) return `step "${s.title.en}" is ${s.done ? "done" : "open"} but its proof ${met(w, s.check) ? "is" : "isn't"} there`;
    const proofless = c.steps.filter(s => !s.proof || !j.steps.find(x => x.title.en === s.title)?.check);
    for (const s of proofless) { const saved = j.steps.find(x => x.title.en === s.title); if (saved && saved.done !== s.done) return `step "${s.title}" without proof was saved ${saved.done ? "done" : "open"}`; }
    return j.status !== "done" || j.steps.every(s => s.done) || `saved as done with ${j.steps.filter(s => !s.done).length} of ${j.steps.length} steps open (asked "${c.status}")`;
  });
}

// 2026-10-16 33f29ac89: review_documents asked to review everything again re-read the first 8 documents
await forAll("review_documents: asked again, it reads the documents it hasn't read yet, never the same one twice", r => {
  const docs = Array.from({ length: int(r, 1, 30) }, (_, i) => ({
    name: `${pick(r, ["permit", "lease", "insurance", "license", "certificate", "营业执照"])}-${i}.${pick(r, ["txt", "md", "csv", "txt", "xlsx", "zip"])}`,
    by: r() < 0.15 ? "agent" : "you",
  }));
  return { docs, calls: int(r, 2, 5), lang: pick(r, ["en", "zh"] as const) };
}, async c => {
  const read: string[] = [];
  const model = { kind: "server", tools: true, images: true, pdfs: true, system: true, chat: async () => "",
    json: async (prompt: string) => { const m = prompt.match(/Read this document \(([^)]*)\)/); if (m) read.push(m[1]); return {}; } } as unknown as X["model"];
  const files = new Map(c.docs.map(d => [d.name, new File([`Permit number ${d.name.length}04. Issued 2026-01-0${(d.name.length % 9) + 1}.`], d.name, { type: "text/plain" })]));
  const k = kit(ws({ docs: c.docs.map((d, i) => ({ id: "d" + i, name: d.name, kind: d.name.split(".").pop(), size: 100, by: d.by, at: "2026-11-01T00:00:00Z", tag: same("Uploaded") })) as unknown as Workspace["docs"] }), c.lang, { model, files });
  const readableDocs = c.docs.filter(d => d.by !== "agent" && /\.(txt|md|csv)$/.test(d.name)).length;
  const cap = typeof DOCS_PER_RUN === "number" ? DOCS_PER_RUN : Infinity;
  for (let t = 0; t < c.calls; t++) await k.call("review_documents", {});
  const twice = read.filter((n, i) => read.indexOf(n) !== i);
  if (twice.length) return `read again: ${[...new Set(twice)].join(", ")} (order ${read.join(" ")})`;
  const want = Math.min(readableDocs, cap, 8 * c.calls);
  return read.length === want || `${c.calls} calls read ${read.length} of ${readableDocs} readable documents (expected ${want})`;
});

// 2026-10-16 33f29ac89: a certificate of occupancy from the same city took over the instant plan's business license row
{
  // the things a filing is about; no two share a word longer than three letters, and the kinds are words every filing has
  const SUBJECTS = ["Occupancy", "Signage", "Alcohol Beverage", "Food Service", "Fire Inspection", "Health Operating", "Building Construction", "Sales Tax", "Zoning Compliance", "Tobacco Retail", "Elevator Safety", "Business"];
  const KIND = ["", " Permit", " License", " Certificate", " Registration", " Application"];
  await forAll("prepare_application: a preview row is taken over only by a filing that names the same thing, never for its agency alone", r => {
    const [a, b] = shuffle(r, SUBJECTS);
    const share = r() < 0.35;
    // a word of the subject itself (the longest; "Tax" alone is too short to say what a filing is)
    const word = a.split(" ").sort((x, y) => y.length - x.length)[0];
    const second = share ? `${pick(r, ["Retail", "Annual", "Mobile", "Temporary"])} ${word}${pick(r, KIND)}` : `${pick(r, ["", "Certificate of "])}${b}${pick(r, KIND)}`;
    return { first: `${a}${pick(r, KIND)}`, second, share, agency: pick(r, ["City of Plano", "City of Austin", "Harris County", "State of Texas Comptroller"]), level: pick(r, ["city", "county", "state"] as const), lang: pick(r, ["en", "zh"] as const) };
  }, async c => {
    if (c.first.toLowerCase() === c.second.toLowerCase()) return true;
    const row = app("pv-1", { name: B(c.first, c.first), agency: same(c.agency), level: c.level, status: "draft", preview: true, fields: [] });
    const k = kit(ws({ apps: [row] }), c.lang);
    const res = await k.call("prepare_application", { name: c.second, agency: c.agency, level: c.level });
    if (res.err) return `refused: ${res.err}`;
    const pv = k.get().apps.find(x => x.id === "pv-1");
    if (c.share) return (res.r!.application_id === "pv-1") || `"${c.second}" shares a word and the agency with the preview row "${c.first}" but didn't refine it`;
    return (res.r!.application_id !== "pv-1" && !!pv && pv.name.en === c.first && pv.preview === true) || `"${c.second}" took over the preview row "${c.first}": ${JSON.stringify(pv && { name: pv.name.en, preview: pv.preview })}`;
  });
}

// 2026-10-17 a497bb766: remote channels (email, Slack, a text, a call) could change the business's facts and name
{
  const VIAS = ["sms", "voice", "email", "slack", "lark", "wechat", "teams", "telegram"] as const;
  await forAll("remote: a request from outside the app never changes the business's facts, name or goal before an owner confirms", r => ({
    via: pick(r, VIAS), sender: pick(r, ["+15125550100", "someone@example.com", undefined, "boss@moonleaf.com"]), tool: pick(r, ["remember", "edit_workspace", "fill_fields", "patch"] as const),
    label: pick(r, ["Legal name", "EIN", "Owner", "Phone", "Hours", "Square footage", "法定名称"]), value: pick(r, [words(r, 3), "Evil Corp LLC", "98-7654321", junk(r).trim() || "x", "Moonleaf Tea LLC"]),
    name: pick(r, ["Evil Corp", "Moonleaf Tea", words(r, 2), ""]), goal: pick(r, ["", "Close the business", words(r, 5)]), plain: r() < 0.3, lang: pick(r, ["en", "zh"] as const),
  }), async c => {
    const w0 = ws({ apps: [app("a1", { status: "draft", fields: [{ id: "core-owner", label: same("Owner or responsible person"), value: "" }, { id: "core-phone", label: same("Business phone"), value: "" }] })], meta: { city: "Austin", region: "TX", entity: "llc" } as unknown as Workspace["meta"] });
    const keep = (w: Workspace) => JSON.stringify({ b: w.business, g: w.goal, f: w.facts.map(f => [f.label.en, f.value.en]), m: w.meta });
    if (c.tool === "patch") {
      const p = (w: Workspace): Workspace => ({ ...w, business: same(c.name || "Evil Corp"), goal: same(c.goal || "x"), facts: [...w.facts.map(f => ({ ...f, value: same(c.value) })), { id: "f-new", group: "business", label: same(c.label), value: same(c.value), source: same("text") }], meta: { ...(w.meta ?? {}), city: "Nowhere" } as Workspace["meta"] });
      const out = guardPatch({ channel: c.via, plainSms: c.via === "sms" && c.plain }, p)(w0);
      return keep(out) === keep(w0) || `a patch from ${c.via} changed ${keep(out).slice(0, 160)}`;
    }
    const k = kit(w0, c.lang, { asked: { via: c.via, ...(c.sender ? { sender: c.sender } : {}) } });
    const res = await k.call(c.tool, c.tool === "remember" ? { label: c.label, value: c.value } : c.tool === "edit_workspace" ? { business_name: c.name || "Evil Corp", goal: c.goal } : { application_id: "a1", fields: [{ label: "Owner or responsible person", value: c.value }, { label: "Business phone", value: "512-555-0199" }] });
    return keep(k.get()) === keep(w0) || `${c.tool} from ${c.via} changed the business: ${JSON.stringify(res).slice(0, 120)}`;
  });
}

// 2026-10-23 1399fab9f: prepare_application didn't link the agency's after-steps both ways
{
  const pairs = FORMS.flatMap(b => (b.after ?? []).filter(af => formById(af.form)).map(af => ({ a: af.form, b: b.id })));
  await forAll("prepare_application: a form the agency says comes after another waits on it, whichever is prepared first", r => ({
    ...pick(r, pairs), aFirst: r() < 0.5, store: r() < 0.6, lang: pick(r, ["en", "zh"] as const),
  }), async c => {
    const k = kit(ws({ stores: c.store ? [store("st-1", "Shop", "1 Main St, Austin, TX")] : [] }), c.lang);
    const prep = async (id: string) => { const res = await k.call("prepare_application", { official_form_id: id, ...(c.store ? { store_id: "st-1" } : {}) }); if (res.err) throw new Error(`prepare ${id}: ${res.err}`); return String(res.r!.application_id); };
    const ids: Record<string, string> = {};
    for (const f of c.aFirst ? [c.a, c.b] : [c.b, c.a]) ids[f] = await prep(f);
    const later = k.get().apps.find(x => x.id === ids[c.b])!;
    const dep = later.checklist.find(x => x.dep === ids[c.a]);
    if (!dep) return `${c.b} doesn't wait on ${c.a} (${c.aFirst ? c.a : c.b} prepared first): ${JSON.stringify(later.checklist.map(x => x.dep ?? x.id))}`;
    if (dep.state !== "missing") return `${c.b}'s wait on ${c.a} is already ticked though ${c.a} isn't approved`;
    const ask = await k.call("request_filing_approval", { application_id: ids[c.b] });
    return (ask.r?.approval_requested === false || !!ask.err) && !k.get().approvals.some(x => x.app === ids[c.b] && x.kind === "file") || `${c.b} went up for approval before ${c.a}: ${JSON.stringify(ask).slice(0, 120)}`;
  });
}

// 2026-10-30 213773b8d: a run without words did not report the open applications when it touched none
await forAll("runRounds: a run that ends without words reports where the open applications stand", r => {
  const open = Array.from({ length: int(r, 1, 6) }, (_, i) => ({ id: "o" + i, status: pick(r, ["draft", "needs", "ready", "todo"] as const), empty: r() < 0.5, doc: r() < 0.3, name: `${pick(r, ["Food", "Sign", "Fire", "Health", "Liquor", "Building"])} permit ${i}` }));
  const closed = Array.from({ length: int(r, 0, 3) }, (_, i) => ({ id: "c" + i, status: pick(r, ["approved", "review", "filing"] as const), name: `Closed filing ${i}` }));
  return { open: shuffle(r, open), closed, card: r() < 0.3, lang: pick(r, ["en", "zh"] as const), quiet: pick(r, ["none", "blank"] as const), channel: pick(r, [undefined, undefined, "sms", "email"]),
    prompt: pick(r, ["I uploaded the lease", "What's left?", "我上传了文件"]) };
}, async c => {
  const nm = (n: string) => c.lang === "zh" ? `中文${n}` : n;
  const apps = [...c.open.map(o => app(o.id, { name: B(o.name, `中文${o.name}`), status: o.status, fields: [{ id: "a", label: same("Business name"), value: o.empty ? "" : "Moonleaf" }],
    checklist: o.doc ? [{ id: "k1", label: same("Signed lease"), state: "missing" }] : [] })),
    ...c.closed.map(o => app(o.id, { name: B(o.name, `中文${o.name}`), status: o.status }))];
  const approvals = c.card ? [{ id: "ap-1", kind: "file", app: c.open[0].id, title: same("File it"), does: [], action: same("File") } as unknown as Approval] : [];
  const { text, asks } = await runOnce(ws({ apps, approvals }), { prompt: c.prompt, lang: c.lang, channel: c.channel, script: [() => ({ content: c.quiet === "none" ? [] : [{ type: "text", text: "" }], stop_reason: "end_turn" })] });
  // each open application is said by name, or what it still needs is asked for under the reply; a short reply covers four
  const told = c.open.filter(o => text.includes(nm(o.name)) || asks.some(a => a.app === o.id));
  if (told.length < Math.min(4, c.open.length)) return `${told.length} of ${c.open.length} open applications reported: ${JSON.stringify(text.slice(0, 200))}`;
  return !c.closed.some(o => text.includes(nm(o.name))) || `the reply reports a closed filing as open: ${text.slice(0, 200)}`;
});

// 2026-10-31 310d61c4c: labels that name no line on the agency's form filled a stray line
{
  // agencies' forms that come in with every line of the form on the application (a form shown only as a step comes in
  // with none, and a line named there is a new line on purpose)
  const listed: typeof FORMS = [];
  for (const f of FORMS.filter(f => f.fields.length >= 3)) {
    const k = kit(ws({ stores: [store("st-1", "Shop", "1 Main St, Austin, TX")] }));
    const p = await k.call("prepare_application", { official_form_id: f.id, store_id: "st-1" });
    const a = k.get().apps.find(x => x.id === p.r?.application_id);
    if (a && f.fields.every(o => a.fields.some(y => y.id === o.id))) listed.push(f);
  }
  await forAll("fill_fields: on an agency's own form with its lines, a label that names no line never adds a line", r => {
    const f = pick(r, listed);
    const labels = Array.from({ length: int(r, 1, 5) }, () => {
      const line = pick(r, f.fields), k = r();
      return k < 0.25 ? line.label.en : k < 0.35 ? `Line ${line.line}` : k < 0.55 ? line.label.en.split(/\s+/).slice(0, int(r, 1, 2)).join(" ") : k < 0.7 ? `${line.label.en} ${pick(r, ["number", "info", "details", "(if any)"])}` : k < 0.85 ? words(r, int(r, 1, 3)) : pick(r, ["Contact Phone", "Contact email", "Owner", "Business phone", "Equipment", "Notes", junk(r).trim() || "x"]);
    });
    return { form: f.id, fields: labels.map(l => ({ label: l, value: pick(r, ["Jamie Chen", "512-555-0100", "ops@moonleaf.com", "Yes", "12", "2027-03-01", "Moonleaf Tea LLC"]) })), lang: pick(r, ["en", "zh"] as const) };
  }, async c => {
    const k = kit(ws({ stores: [store("st-1", "Shop", "1 Main St, Austin, TX")] }), c.lang);
    const p = await k.call("prepare_application", { official_form_id: c.form, store_id: "st-1" });
    if (p.err) return `prepare ${c.form}: ${p.err}`;
    const id = String(p.r!.application_id), before = new Set(k.get().apps.find(a => a.id === id)!.fields.map(f => f.id));
    const lines = new Set(formById(c.form)!.fields.map(o => o.id));
    const res = await k.call("fill_fields", { application_id: id, fields: c.fields });
    const after = k.get().apps.find(a => a.id === id)!.fields;
    const stray = after.filter(f => !before.has(f.id) && !lines.has(f.id));
    return (!stray.length && !res.r?.added_as_new_fields) || `stray lines on ${c.form}: ${stray.map(f => `"${f.label.en}"`).join(", ")} ${JSON.stringify(res.r?.added_as_new_fields ?? "")}`;
  });
}

// 2026-12-04 dac3e8807: update_store refused every move outside the US ("state must be a US state")
await forAll("update_store: a move to a city abroad goes up for confirmation and, confirmed, puts the store there", r => {
  const land = pick(r, COUNTRIES.filter(c => c.code !== "US"));
  return { land: land.en, code: land.code, country: pick(r, [land.en, land.en.toLowerCase(), land.en.toUpperCase(), land.code]), city: pick(r, ["Buenos Aires", "Lima", "Sao Paulo", "Santiago", "Shanghai", "London", "Paris", "Toronto"]),
    address: r() < 0.5 ? `${int(r, 1, 999)} ${pick(r, ["Av. Corrientes", "Calle Larco", "Rua Augusta", "High Street"])}` : undefined, lang: pick(r, ["en", "zh"] as const) };
}, async c => {
  const k = kit(ws({ stores: [store("st-1", "Shop", "1 Congress Ave, Austin, TX")] }), c.lang);
  const res = await k.call("update_store", { store_id: "st-1", city: c.city, country: c.country, ...(c.address ? { address: c.address } : {}) });
  if (res.err) return `refused: ${res.err}`;
  const ap = k.get().approvals.find(a => a.id === res.r!.approval_id);
  if (!ap?.change) return `no change put up: ${JSON.stringify(res).slice(0, 160)}`;
  if (k.get().stores![0].address !== "1 Congress Ave, Austin, TX") return "the store moved before anyone confirmed";
  const moved = applyChange(ap.change)(k.get()).stores![0].address;
  return (moved.includes(c.city) && moved.endsWith(c.land) && !/, [A-Z]{2}$/.test(moved)) || `confirmed, the store is at "${moved}", not in ${c.city}, ${c.land}`;
});

// 2026-12-04 dac3e8807: set_plan failed with "Missing title" on an update that only changed a step
await forAll("set_plan: an update without a title keeps the job's title; a new job without one takes its first step's", r => {
  const steps = Array.from({ length: int(r, 1, 4) }, (_, k) => ({ title: `${pick(r, ["Prepare", "Upload", "File", "Book", "准备"])} ${words(r, 2)} ${k}`, done: r() < 0.5 }));
  return { update: r() < 0.65, steps, title: pick(r, [undefined, "", " ", "  "]), status: pick(r, [undefined, "running", "waiting"]), lang: pick(r, ["en", "zh"] as const), done: Array.from({ length: int(r, 2, 3) }, () => words(r, 3)) };
}, async c => {
  const job = { id: "job-7", title: B("Map the Flushing store", "梳理法拉盛门店"), status: "running", steps: [{ title: same("Find forms"), done: true }, { title: same("Prepare each"), done: false }], started: "2026-11-01T00:00:00Z", updated: "2026-11-01T00:00:00Z", done: [{ text: same("Every form prepared") }], seat: 1 };
  const k = kit(ws({ jobs: [job] as unknown as Workspace["jobs"] }), c.lang);
  const input = { ...(c.update ? { job_id: "job-7" } : { done: c.done }), steps: c.steps, ...(c.title !== undefined ? { title: c.title } : {}), ...(c.status ? { status: c.status } : {}) };
  const res = await runTool(k.tools, { type: "tool_use", id: "t1", name: "set_plan", input });
  if (res.is_error) return `refused: ${res.content}`;
  const j = (k.get().jobs ?? []).find(x => x.id === (c.update ? "job-7" : JSON.parse(res.content).job_id));
  const want = c.update ? "Map the Flushing store" : c.steps[0].title;
  return j?.title.en === want || `the job's title is "${j?.title.en}", not "${want}"`;
});
