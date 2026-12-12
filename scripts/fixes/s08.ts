/* Fixed bugs whose rule lives in src/live.ts or src/serverRun.ts, each as a property: the rule the fix made, checked on
   generated inputs. The agent's tools run through makeTools and whole runs through runRounds with a scripted model:
   no model, no network, no PDF. Catalog: docs/FIXES-TESTS.md. */
import { forAll, int, pick, digits, words, junk, N, type R } from "./prop";
import { makeTools, type Made, type X } from "../../src/live";
import { runRounds, startState, type Send } from "../../src/serverRun";
import { isBlank, normalizeState } from "../../src/core";
import { FORMS, formById, formsFor, segmentOf } from "../../src/forms/registry";
import { PLAYBOOKS } from "../../src/filingPlaybooks";
import { dealsInFood } from "../../src/plan/preview";
import { emptyBook } from "../../src/memory";
import { same, type Application, type Field, type Store, type Workspace } from "../../src/model";

type Lang = "en" | "zh";
type Res = Record<string, any>;
const LANGS = ["en", "zh"] as const;
const shuffle = <T,>(r: R, xs: readonly T[]): T[] => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cased = (r: R, s: string) => pick(r, [s, s.toLowerCase(), s.toUpperCase()]);
/** A letter of a script other than Latin (Chinese, kana, hangul, Cyrillic): a US agency's form can't print it. */
const OTHER_SCRIPT = /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u;
/** A day n days from today on this machine's clock, as the tools read it. */
const day = (n: number) => { const t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), 12) + n * 864e5).toISOString().slice(0, 10); };
/** Month and year ends, leap days and ordinary days in the next few years (counted from this year, so they stay ahead). */
const edgeDate = (r: R) => { const y0 = new Date().getUTCFullYear(), y = int(r, y0 + 1, y0 + 4), m = int(r, 1, 12), last = new Date(Date.UTC(y, m, 0)).getUTCDate(); return `${y}-${String(m).padStart(2, "0")}-${String(pick(r, [1, last, last, int(r, 1, last)])).padStart(2, "0")}`; };

// places the library covers, several with more than one form of a kind (Miami's city and county receipts, Seattle's
// state and city licenses, Los Angeles's two liquor steps, Denver's state and city sales tax)
const PLACES: [string, string, string][] = [["Austin", "TX", "78701"], ["Houston", "TX", "77002"], ["Dallas", "TX", "75201"], ["Plano", "TX", "75074"], ["Miami", "FL", "33130"],
  ["Miami Beach", "FL", "33139"], ["Orlando", "FL", "32801"], ["Tampa", "FL", "33602"], ["Seattle", "WA", "98101"], ["Las Vegas", "NV", "89101"], ["Los Angeles", "CA", "90012"],
  ["San Jose", "CA", "95113"], ["Irvine", "CA", "92604"], ["Denver", "CO", "80202"], ["Boston", "MA", "02108"], ["Flushing", "NY", "11354"], ["Brooklyn", "NY", "11201"],
  ["Chicago", "IL", "60602"], ["Phoenix", "AZ", "85004"], ["Atlanta", "GA", "30303"], ["Philadelphia", "PA", "19107"], ["Portland", "OR", "97204"], ["Honolulu", "HI", "96813"],
  ["Nashville", "TN", "37203"], ["Springfield", "IL", "62701"]];
const MULTI = ["Miami", "Miami Beach", "Orlando", "Tampa", "Seattle", "Las Vegas", "Los Angeles", "Denver"];
const STREETS = ["Main St", "Congress Ave", "Market St", "Oak Ave", "Roosevelt Ave", "Colorado Blvd", "Biscayne Blvd", "Pike St", "Fremont St", "Larimer St"];
const street = (r: R) => `${int(r, 1, 9999)} ${pick(r, STREETS)}`;
const place = (r: R, multi = 0.5) => { if (r() >= multi) return pick(r, PLACES); const m = pick(r, MULTI); return PLACES.find(p => p[0] === m)!; };
const STORE_NAMES: [string, string][] = [["Main St", "主街店"], ["Downtown", "市中心店"], ["Airport", "机场店"], ["Flagship", "旗舰店"], ["East Side", "东区店"], ["Mall", "商场店"]];

const base = (o: Partial<Workspace> = {}, biz = "Moonleaf Tea"): Workspace => ({ ...normalizeState(biz, {}), stores: [], ...o }) as Workspace;
const mkStore = (id: string, name: [string, string], address: string, o: Partial<Store> = {}): Store =>
  ({ id, name: { en: name[0], zh: name[1] }, address, stage: "opening", rules: [], logs: [], certs: [], apps: [], ...o }) as Store;
const fact = (label: string, value: string) => ({ id: "f-" + label.toLowerCase().replace(/[^a-z]+/g, "-"), group: "business" as const, label: same(label), value: same(value), source: same("You told me") });
const app = (id: string, o: Partial<Application> = {}): Application =>
  ({ id, name: same(id), agency: same("Agency"), level: "city", status: "draft", fees: [], est: same("about 2 weeks"), source: { label: "x.gov", url: "https://x.gov" }, fields: [], checklist: [], ...o }) as Application;
const line = (id: string, label: string, value = ""): Field => ({ id, label: same(label), value, from: same("From Context") }) as Field;

/** The agent's tools over one workspace, with no model, no network and no PDF (the form loader finds nothing). */
const kit = (w0: Workspace, lang: Lang = "en", more: Record<string, unknown> = {}) => {
  let w = w0;
  const made: Made = { apps: new Set(), approvals: [], memory: [], skills: [], files: [], lastToolAt: 0 };
  const x = { model: {} as X["model"], files: new Map(), signal: new AbortController().signal, forms: { load: async () => null }, ...more } as X;
  const tools = makeTools(() => w, p => { w = p(w); }, () => undefined, made, lang, () => 0, false, x);
  const call = async (n: string, i: Record<string, unknown>): Promise<Res> => {
    const t = tools.find(t => t.name === n);
    if (!t) throw new Error(`no tool ${n}`);
    return (await t.execute(i as never)) as Res;
  };
  return { call, get: () => w, set: (n: Workspace) => { w = n; }, made };
};

/** A whole run with a scripted model: each call that offers tools takes the next turn of the script (an empty end_turn
 *  once it runs out); any other call (a reviewer, a summary) gets "{}". */
type Turn = { content: Record<string, unknown>[]; stop_reason: string };
let tu = 0;
const use = (name: string, input: Record<string, unknown>) => ({ type: "tool_use", id: "toolu_" + ++tu, name, input });
const said = (text: string): Turn => ({ content: [{ type: "text", text }], stop_reason: "end_turn" });
const quiet = (stop = "end_turn"): Turn => ({ content: [], stop_reason: stop });
async function run(w0: Workspace, script: Turn[], o: { lang?: Lang; channel?: string; prompt?: string } = {}) {
  let w = w0, i = 0, calls = 0;
  const send: Send = (async (body: { tools?: unknown }) => {
    if (!body.tools) return { content: [{ type: "text", text: "{}" }], stop_reason: "end_turn" };
    calls++;
    return script[i++] ?? quiet();
  }) as unknown as Send;
  const svc = { me: "u1", filings: () => [], connected: () => [] };
  const out = await runRounds({ state: startState([], o.prompt ?? "Get my permits moving"), ws: () => w, apply: (p: (w: Workspace) => Workspace) => { w = p(w); }, step: () => {}, send,
    lang: o.lang ?? "en", deep: false, account: true, svc, signal: new AbortController().signal, until: Date.now() + 60000, research: false, channel: o.channel, instant: false } as never) as Res;
  const reply = out.reply ?? {};
  return { text: String(reply.text?.[0]?.en ?? ""), reply, calls, w: () => w };
}
const DONE = /^\s*(Done\.|完成了。)\s*($|\n)/;
const SORRY = /I stopped before writing a reply|我没写完回复就停下了/;

// 2026-10-12 0fce7836d: a form with no lines showed "0 of 0"
{
  const LINELESS = FORMS.filter(f => !f.fields.length);
  const NAMES = ["Mobile food vending permit", "Sidewalk cafe permit", "Temporary event permit", "Fire alarm permit", "流动摊贩许可证", "招牌许可", "Grease trap permit"];
  await forAll("prepare_application: an application from a form with no listed lines, or from no form at all, starts with lines to fill", r => {
    const [city, st, zip] = place(r);
    return { lang: pick(r, LANGS), stores: int(r, 0, 1), address: `${street(r)}, ${city}, ${st} ${zip}`, form: r() < 0.6 ? pick(r, LINELESS).id : null,
      name: r() < 0.8 ? pick(r, NAMES) : words(r, int(r, 1, 5)), agency: pick(r, ["City of Springfield", "County Health Department", "州务卿", words(r, 3)]), level: pick(r, ["city", "county", "state", "federal", "", junk(r)]),
      facts: r() < 0.5 ? [fact("Legal business name", pick(r, ["Moonleaf Tea LLC", "月叶茶有限公司", junk(r)])), fact("Owner", pick(r, ["Mei Chen", "", junk(r)]))] : [] };
  }, async c => {
    const k = kit(base({ stores: c.stores ? [mkStore("s1", STORE_NAMES[0], c.address)] : [], facts: c.facts }), c.lang);
    const res = await k.call("prepare_application", c.form ? { official_form_id: c.form } : { name: c.name, agency: c.agency, level: c.level });
    const a = k.get().apps.find(x => x.id === res.application_id);
    if (!a) return `no application came back: ${JSON.stringify(res).slice(0, 200)}`;
    if ((a as { yours?: unknown }).yours) return true;   // a certificate or insurance the owner gets: nothing to fill, by design
    return a.fields.length > 0 || `the ${a.name.en} (${a.official ?? "no form"}) has no lines at all: its card reads 0 of 0`;
  }, Math.ceil(N / 2));
}

// 2026-10-12 0fce7836d: an owner's answer didn't carry to the other applications
{
  const CORE: [string, string, (r: R) => string][] = [
    ["core-legal-name", "Legal business name", r => pick(r, ["Moonleaf Tea LLC", "Golden Ox Inc.", "月叶茶有限公司"])],
    ["core-entity", "Entity type and state formed", r => pick(r, ["LLC, Texas", "Corporation, Delaware", "有限责任公司，纽约州"])],
    ["core-ein", "Federal tax ID (EIN)", r => `${digits(r, 2)}-${digits(r, 7)}`],
    ["core-owner", "Owner or responsible person", r => pick(r, ["Mei Chen", "Ana Ruiz", "陈美", "O'Brien-Smith, Pat"])],
    ["core-phone", "Business phone", r => pick(r, [`(512) 555-01${digits(r, 2)}`, `+1 212 555 ${digits(r, 4)}`, `415.555.${digits(r, 4)}`])],
    ["core-email", "Contact email", r => pick(r, ["mei@moonleaf.example", "OWNER@GOLDENOX.EXAMPLE", "a.ruiz+permits@example.com"])],
  ];
  const STATUSES = ["draft", "needs", "ready", "todo", "waiting", "filing", "review", "approved"] as const;
  await forAll("fill_fields: an owner, phone, email, EIN, entity or legal name filled on one application fills that empty line on every other open one, never a filed one, and Context", r => {
    const which = int(r, 0, CORE.length - 1), [id, label, val] = CORE[which];
    const apps = Array.from({ length: int(r, 2, 6) }, (_, n) => ({
      id: `a${n}`, status: n === 0 ? pick(r, ["draft", "needs", "todo", "ready", "waiting"]) : pick(r, STATUSES),
      lines: CORE.filter(() => r() < 0.7).map(([cid, cl, cv]) => ({ cid, cl, v: r() < 0.5 ? pick(r, ["", " "]) : cv(r) })),
      extra: Array.from({ length: int(r, 0, 3) }, (_, k) => ({ cid: `x${k}`, cl: pick(r, ["Square footage", "Seats", "Hours", "营业时间"]), v: pick(r, ["", "1200", junk(r)]) })),
    }));
    return { lang: pick(r, LANGS), id, label: r() < 0.2 ? id : cased(r, label), value: val(r), apps };
  }, async c => {
    const apps = c.apps.map(a => app(a.id, { status: a.status as Application["status"], fields: [...a.lines, ...a.extra].map(l => line(l.cid, l.cl, l.v)) }));
    const k = kit(base({ apps }), c.lang);
    await k.call("fill_fields", { application_id: "a0", fields: [{ label: c.label, value: c.value }] });
    const w = k.get();
    const mine = w.apps.find(a => a.id === "a0")!.fields.find(f => f.id === c.id || f.label.en.toLowerCase() === c.label.toLowerCase());
    if (mine?.value !== c.value) return `the line filled on a0 reads ${JSON.stringify(mine?.value)}`;
    for (const before of apps.slice(1)) {
      const now = w.apps.find(a => a.id === before.id)!;
      for (const f of before.fields) {
        const g = now.fields.find(x => x.id === f.id);
        const want = ["filing", "review", "approved"].includes(before.status) || f.id !== c.id || !isBlank(f.value) ? f.value : c.value;
        if (g?.value !== want) return `${before.id} (${before.status}) line ${f.id} reads ${JSON.stringify(g?.value)}, expected ${JSON.stringify(want)}`;
      }
    }
    return w.facts.some(f => f.value.en === c.value) || `Context has no fact with ${JSON.stringify(c.value)}`;
  }, Math.ceil(N * 2 / 3));
}

// 2026-10-12 0fce7836d: check_progress named stores wrongly
await forAll("check_progress: each application is named with the store that holds it (whole business with several stores), and one store's view holds only its own", r => {
  const ns = int(r, 1, 5), names = shuffle(r, STORE_NAMES).slice(0, ns);
  const stores = names.map((n, k) => ({ id: `s${k + 1}`, name: n, address: `${street(r)}, ${pick(r, PLACES).slice(0, 2).join(", ")}` }));
  const apps = Array.from({ length: int(r, 0, 8) }, (_, k) => ({ id: `a${k}`, store: r() < 0.7 ? pick(r, stores).id : null, status: pick(r, ["draft", "needs", "ready", "filing", "review", "approved", "todo", "waiting"]) }));
  const approvals = apps.filter(() => r() < 0.4).map((a, k) => ({ id: `ap${k}`, app: a.id }));
  const deadlines = apps.filter(() => r() < 0.5).map((a, k) => ({ id: `d${k}`, app: a.id, date: day(int(r, -20, 29)), kind: pick(r, ["due", "renewal", "hearing"]) }));
  return { lang: pick(r, LANGS), stores, apps, approvals, deadlines, query: r() < 0.5 ? null : cased(r, pick(r, stores).id) };
}, async c => {
  const stores = c.stores.map(s => mkStore(s.id, s.name, s.address, { apps: c.apps.filter(a => a.store === s.id).map(a => a.id) }));
  const w = base({ stores, apps: c.apps.map(a => app(a.id, { status: a.status as Application["status"] })),
    approvals: c.approvals.map(a => ({ id: a.id, kind: "file", app: a.app, title: same("File " + a.app) })) as Workspace["approvals"],
    deadlines: c.deadlines.map(d => ({ id: d.id, app: d.app, date: d.date, kind: d.kind, title: same("Due " + d.app) })) as Workspace["deadlines"] });
  const res = await kit(w, c.lang).call("check_progress", c.query ? { store_id: c.query } : {});
  const holder = (id: string) => stores.find(s => (s.apps ?? []).includes(id));
  const one = c.query ? stores.find(s => s.id === c.query!.toLowerCase())! : null;
  const listed = (res.applications ?? []) as Res[];
  for (const a of listed) {
    const want = holder(a.id)?.name[c.lang] ?? (stores.length > 1 ? "whole business" : undefined);
    if (a.store !== want) return `${a.id} is named with store ${JSON.stringify(a.store)}, expected ${JSON.stringify(want)}`;
  }
  const ids = listed.map(a => a.id).sort().join(","), wantIds = c.apps.filter(a => !one || a.store === one.id).map(a => a.id).sort().join(",");
  if (ids !== wantIds) return `${one ? `store ${one.id}` : "the business"} lists applications [${ids}], expected [${wantIds}]`;
  if (one) {
    const mine = new Set(one.apps ?? []);
    const aps = ((res.approvals_waiting ?? []) as Res[]).map(a => a.id).sort().join(","), wantAps = c.approvals.filter(a => mine.has(a.app)).map(a => a.id).sort().join(",");
    if (aps !== wantAps) return `store ${one.id} lists approvals [${aps}], expected [${wantAps}]`;
    const stray = [...(res.overdue ?? []), ...(res.next_30_days ?? [])].find((d: Res) => !mine.has(c.deadlines.find(x => x.id === d.id)?.app ?? ""));
    if (stray) return `store ${one.id} lists deadline ${stray.id} of another store`;
  }
  return true;
}, Math.ceil(N * 2 / 3));

// 2026-10-16 dc57a7c56: remote channels could remove deadlines and other records
{
  const CHANNELS = ["sms", "voice", "email", "slack", "lark", "wechat", "teams", "telegram"];
  await forAll("remote runs: a run from a text, call, email or chat app never removes a deadline, and leaves stores, routines, skills and memory as they were", r => {
    const stores = Array.from({ length: int(r, 1, 3) }, (_, k) => ({ id: `s${k + 1}`, name: STORE_NAMES[k], address: `${street(r)}, ${pick(r, PLACES).slice(0, 2).join(", ")}`, open: r() < 0.5 ? edgeDate(r) : undefined }));
    const deadlines = Array.from({ length: int(r, 1, 4) }, (_, k) => ({ id: `dl${k}`, date: edgeDate(r), title: pick(r, ["Renew sign permit", "Health inspection", "续期营业执照", words(r, 3)]) }));
    const routines = Array.from({ length: int(r, 0, 2) }, (_, k) => ({ id: `rt${k}`, title: pick(r, ["Weekly check", "每周检查", words(r, 2)]) }));
    const pool = [
      ...deadlines.map(d => ["edit_deadline", { deadline_id: d.id, remove: true }] as const),
      ...stores.flatMap(s => [["update_store", { store_id: s.id, ...(r() < 0.7 ? { name: pick(r, ["Renamed", "新名字", junk(r)]) } : {}), ...(r() < 0.6 ? { planned_open: edgeDate(r) } : {}), ...(r() < 0.3 ? { stage: pick(r, ["open", "opening"]) } : {}), ...(r() < 0.3 ? { address: `${street(r)}, Austin, TX` } : {}) }] as const, ["remove_store", { store_id: s.id }] as const]),
      ["schedule_routine", { title: pick(r, ["Daily look", "每日查看"]), instructions: "Look at the inbox", every: pick(r, ["daily", "weekly", "monthly"]) }] as const,
      ...routines.map(t => ["cancel_routine", { routine_id: t.id }] as const),
      ["skill_save", { kind: "workflow", name: pick(r, ["Open a shop", "开店流程"]), description: "How we open", steps: "1. Do it\n2. Check it", done: ["Store open", "Permits in hand"] }] as const,
      ["memory_save", { kind: "you", file: "Profile", fact: pick(r, ["Likes tea", "喜欢喝茶", words(r, 4)]), they_asked: true }] as const,
    ];
    const asks = shuffle(r, pool).slice(0, int(r, 1, 6));
    return { channel: pick(r, CHANNELS), lang: pick(r, LANGS), stores, deadlines, routines, turns: r() < 0.5 ? [asks] : [asks.slice(0, 2), asks.slice(2)].filter(x => x.length) };
  }, async c => {
    const w0 = base({ stores: c.stores.map(s => mkStore(s.id, s.name, s.address, { plannedOpen: s.open })),
      deadlines: c.deadlines.map(d => ({ id: d.id, date: d.date, title: same(d.title), kind: "due" })) as Workspace["deadlines"],
      routines: c.routines.map(t => ({ id: t.id, title: same(t.title), prompt: "Check permits", every: "weekly", day: 1, from: "2026-11-01", created: "2026-11-01T00:00:00Z" })) as Workspace["routines"],
      skills: [], memories: { u1: emptyBook() } } as Partial<Workspace>);
    const script: Turn[] = [...c.turns.map(t => ({ content: t.map(([n, i]) => use(n, i as Record<string, unknown>)), stop_reason: "tool_use" })), said(c.lang === "zh" ? "好了。" : "Done that.")];
    const out = await run(w0, script, { channel: c.channel, lang: c.lang, prompt: "Clean things up" });
    const w = out.w();
    const gone = w0.deadlines.filter(d => !w.deadlines.some(x => x.id === d.id));
    if (gone.length) return `deadline ${gone[0].id} was removed from ${c.channel}`;
    for (const s of w0.stores ?? []) {
      const now = (w.stores ?? []).find(x => x.id === s.id);
      if (!now) return `store ${s.id} was removed from ${c.channel}`;
      if (JSON.stringify([now.name, now.address, now.plannedOpen, now.stage]) !== JSON.stringify([s.name, s.address, s.plannedOpen, s.stage])) return `store ${s.id} was changed from ${c.channel}: ${JSON.stringify([now.name.en, now.address, now.plannedOpen, now.stage])}`;
    }
    if (JSON.stringify(w.routines ?? []) !== JSON.stringify(w0.routines ?? [])) return `the routines changed from ${c.channel}`;
    if (JSON.stringify(w.skills ?? []) !== JSON.stringify(w0.skills ?? [])) return `a skill was saved from ${c.channel}`;
    return JSON.stringify(w.memories) === JSON.stringify(w0.memories) || `memory changed from ${c.channel}`;
  }, Math.ceil(N / 4));
}

// 2026-10-22 2563faf5b: An approved filing was prepared again and a declined license came back in the plan
{
  const OFFICIAL = FORMS.filter(f => f.level === "city" || f.level === "county" || f.level === "state");
  await forAll("prepare_application: a filing already filed or approved for that store comes back as the record (unless it's a renewal), and one the owner declined isn't added back (unless they changed their mind)", r => {
    const stores = Array.from({ length: int(r, 1, 3) }, (_, k) => ({ id: `s${k + 1}`, name: STORE_NAMES[k], address: `${street(r)}, ${pick(r, PLACES).slice(0, 2).join(", ")}` }));
    const at = pick(r, stores).id, other = stores.find(s => s.id !== at)?.id;
    return { lang: pick(r, LANGS), stores, at, form: pick(r, OFFICIAL).id,
      filed: r() < 0.5 ? { status: pick(r, ["filing", "review", "approved"]), store: r() < 0.8 || !other ? at : other } : null,
      declined: r() < 0.5 ? { store: pick(r, [undefined, at, at, other]), reason: pick(r, [undefined, "We don't serve alcohol", "不做户外座位"]) } : null,
      renewal: r() < 0.3, changed: r() < 0.3 };
  }, async c => {
    const f = formById(c.form)!;
    const stores = c.stores.map(s => mkStore(s.id, s.name, s.address, { apps: c.filed?.store === s.id ? ["old"] : [] }));
    const w0 = base({ stores, apps: c.filed ? [app("old", { official: f.id, name: f.title, agency: f.agency, level: f.level, status: c.filed.status as Application["status"] })] : [],
      declined: c.declined ? [{ official: f.id, name: f.title, ...(c.declined.store ? { store: c.declined.store } : {}), ...(c.declined.reason ? { reason: same(c.declined.reason) } : {}), at: "2026-11-02T10:00:00.000Z" }] : [] } as Partial<Workspace>);
    const k = kit(w0, c.lang);
    const res = await k.call("prepare_application", { official_form_id: f.id, store_id: c.at, ...(c.renewal ? { renewal: true } : {}), ...(c.changed ? { owner_changed_mind: true } : {}) });
    const w = k.get(), added = w.apps.length - w0.apps.length;
    const blocks = c.declined && (!c.declined.store || c.declined.store === c.at) && !c.changed;
    const filedHere = c.filed && c.filed.store === c.at && !c.renewal;
    if (blocks) return (added === 0 && res.not_added === true) || `a license the owner declined${c.declined!.store ? ` for ${c.declined!.store}` : ""} was added back for ${c.at} (${JSON.stringify(res).slice(0, 120)})`;
    if (filedHere) return (added === 0 && res.application_id === "old") || `the ${c.filed!.status} filing for ${c.at} was prepared again as ${res.application_id}`;
    const id = String(res.application_id ?? "");
    return (added === 1 && id !== "old" && !!w.stores!.find(s => s.id === c.at)!.apps!.includes(id)) || `nothing stood in the way, yet no new application was added under ${c.at}: ${JSON.stringify(res).slice(0, 160)}`;
  }, Math.ceil(N * 5 / 6));
}

// 2026-10-22 d6176c633: Only one matching form was prepared per store (Miami's city and county receipts)
const PLAY = PLAYBOOKS.filter(p => p.id !== "entity_registration");
const shop = (r: R) => pick(r, [["Moonleaf Tea", "milk tea shop"], ["Golden Ox", "noodle restaurant"], ["Moonleaf Threads", "clothing retail store"], ["Bright Lane", "gift shop"]] as const);
const playCase = (r: R, maxStores = 4) => {
  const [biz, what] = shop(r);
  const stores = Array.from({ length: int(r, 1, maxStores) }, (_, k) => { const [city, st, zip] = place(r, 0.7); return { id: `s${k + 1}`, name: STORE_NAMES[k], address: `${street(r)}, ${city}, ${st} ${zip}` }; });
  return { lang: pick(r, LANGS), biz, what, stores, pb: pick(r, PLAY).id };
};
const playWs = (c: ReturnType<typeof playCase>) => base({ stores: c.stores.map(s => mkStore(s.id, s.name, s.address)), facts: [fact("What you sell", c.what)] }, c.biz);
await forAll("follow_playbook: every library form of that kind is prepared for each store it covers, not only the first", r => playCase(r), async c => {
  const pb = PLAYBOOKS.find(p => p.id === c.pb)!;
  const k = kit(playWs(c), c.lang);
  const res = await k.call("follow_playbook", { playbook: pb.id });
  const w = k.get(), what = `${c.biz}  ${c.what}`, segment = segmentOf(what);
  const chosen = pb.perStore ? c.stores : c.stores.slice(0, 1);
  for (const s of chosen) {
    const want = formsFor({ segment, where: s.address, needs: { food: dealsInFood(what, segment), employees: true, signage: true, buildout: true, alcohol: pb.id === "liquor" } }).filter(f => pb.match(f));
    const held = c.stores.length > 1 || pb.perStore ? new Set(w.stores!.find(x => x.id === s.id)!.apps ?? []) : new Set(w.apps.map(a => a.id));
    for (const f of want) {
      if (!w.apps.some(a => a.official === f.id && held.has(a.id))) return `${s.address}: ${f.id} wasn't prepared (the library has ${want.map(x => x.id).join(" + ")} for ${pb.id}; filings ${((res.filings ?? []) as Res[]).map(x => x.form).join(", ")})`;
    }
  }
  return true;
}, Math.ceil(N / 4));

// 2026-10-22 d6176c633: Unknown fees showed as $0
await forAll("prepare_application: with no fee given the fee is to be confirmed, never $0; a fee given is shown as given", r => {
  const kind = pick(r, ["absent", "null", "empty", "number", "usd"] as const);
  return { lang: pick(r, LANGS), kind, amount: pick(r, [0, 0, int(r, 1, 50), int(r, 51, 5000), Math.round(r() * 1e6) / 100]),
    name: pick(r, ["Mobile food vending permit", "Sidewalk sign permit", "流动摊贩许可证", "Special event permit", words(r, int(r, 2, 5))]), agency: pick(r, ["City of Springfield", "市卫生局", words(r, 2)]), level: pick(r, ["city", "county", "state"]) };
}, async c => {
  const fee = c.kind === "absent" ? {} : c.kind === "null" ? { fee: null } : c.kind === "empty" ? { fee: "" } : c.kind === "number" ? { fee: c.amount } : { fee_usd: c.amount };
  const k = kit(base(), c.lang);
  const res = await k.call("prepare_application", { name: c.name, agency: c.agency, level: c.level, ...fee });
  const a = k.get().apps.find(x => x.id === res.application_id)!;
  const known = c.kind === "number" || c.kind === "usd";
  if (!known) return (a.fees.length > 0 && a.fees.every(f => f.tbd === true) && res.fee == null) || `no fee given, yet the card shows ${JSON.stringify(a.fees)} and the result fee ${JSON.stringify(res.fee)}`;
  return (a.fees.some(f => f.amount === c.amount) && a.fees.every(f => !f.tbd) && res.fee === c.amount) || `a fee of ${c.amount} shows as ${JSON.stringify(a.fees)} (result fee ${JSON.stringify(res.fee)})`;
}, Math.ceil(N * 2 / 3));

// 2026-10-22 d6176c633: add_store doubled the city in the address
await forAll("add_store: a street that already ends in its city and state code (or its country) is kept as typed; otherwise the city and state are added once", r => {
  const abroad = r() < 0.2;
  if (abroad) {
    const [city, country] = pick(r, [["Shanghai", "China"], ["London", "United Kingdom"], ["Toronto", "Canada"], ["Paris", "France"], ["Tokyo", "Japan"]] as const);
    const s = street(r);
    const full = r() < 0.5;
    return { abroad, city, region: country, typed: full ? `${s}, ${cased(r, city)}, ${country}` : s, full, input: { country } as Record<string, string> };
  }
  const [city, st, zip] = pick(r, PLACES), s = street(r);
  const full = r() < 0.5;
  const typed = full ? `${s}, ${cased(r, city)}, ${cased(r, st)}${r() < 0.6 ? " " + zip : ""}` : pick(r, [s, `${s} Suite ${int(r, 1, 900)}`, `${s}, Unit ${int(r, 1, 9)}`, ""]);
  return { abroad, city, region: st, typed, full, input: { state: pick(r, [st, st.toLowerCase()]) } as Record<string, string> };
}, async c => {
  const k = kit(base({ stores: [mkStore("x1", ["Other", "其他"], "1 Elsewhere Rd, Nowhere, KS")] }));
  const cityIn = pick(mulberryOf(c.typed), [c.city, c.city.toLowerCase(), ` ${c.city} `]);
  const res = await k.call("add_store", { name: "New store", address: c.typed, city: cityIn, ...c.input });
  const address = String(res.address ?? "");
  const n = (address.toLowerCase().match(new RegExp(`(^|[,\\s])${c.city.toLowerCase()}(?=[,\\s]|$)`, "g")) ?? []).length;
  if (n !== 1) return `the address ${JSON.stringify(address)} names ${c.city} ${n} times`;
  if (c.full && c.typed) return address === c.typed.trim() || `a full address was changed: ${JSON.stringify(c.typed)} became ${JSON.stringify(address)}`;
  return (address.startsWith(c.typed.trim()) && address.endsWith(c.region)) || `${JSON.stringify(c.typed)} became ${JSON.stringify(address)}, without its city and ${c.region} added once`;
}, Math.ceil(N * 5 / 6));

// 2026-10-22 f90d9873e: follow_playbook didn't return each approval's id or name the refused line and its fix
{
  /** A plausible answer for a line, by its words; bad gives a phone, EIN or ZIP that the check before approval refuses. */
  const answer = (label: string, address: string, bad: boolean): string => {
    const l = label.toLowerCase(), [, city = "Austin", stz = "TX 78701"] = address.split(", ");
    if (/ssn|social security|itin|driver|passport|bank account|routing/.test(l)) return "By hand";
    if (/e-?mail/.test(l)) return "mei@moonleaf.example";
    if (/phone|fax|\btel\b|mobile/.test(l)) return bad ? "555" : "(512) 555-0142";
    if (/\bein\b|fein|federal tax|employer identification/.test(l)) return bad ? "12345" : "12-3456789";
    if (/zip|postal/.test(l)) return bad ? "7870" : stz.split(" ")[1] ?? "78701";
    if (/date|when|start/.test(l)) return "2027-03-01";
    if (/legal (business )?name|business name|dba|trade name|company/.test(l)) return "Moonleaf Tea LLC";
    if (/entity/.test(l)) return "LLC, Texas";
    if (/address|street|location/.test(l)) return address;
    if (/\bcity\b/.test(l)) return city;
    if (/\bstate\b/.test(l)) return stz.split(" ")[0];
    if (/square f|sq\.? ?ft|area|number of|how many|seats|employees|count/.test(l)) return "12";
    if (/does there|activity|describe|business type|what /.test(l)) return "Sells milk tea";
    return "Mei Chen";
  };
  await forAll("follow_playbook: each filing put up for approval carries its approval id, and a refused one names its store, why and the line to fix", r => ({ ...playCase(r, 2), bad: r() < 0.4 }), async c => {
    const pb = PLAYBOOKS.find(p => p.id === c.pb)!;
    const k = kit(playWs(c), c.lang);
    await k.call("follow_playbook", { playbook: pb.id });
    // the person's answers and documents, all in: every line filled, every document there
    for (const a of k.get().apps) {
      const s = (k.get().stores ?? []).find(x => (x.apps ?? []).includes(a.id)) ?? k.get().stores![0];
      const off = a.official ? formById(a.official) : undefined;
      const blank = a.fields.filter(f => isBlank(f.value));
      if (blank.length) {
        try { await k.call("fill_fields", { application_id: a.id, fields: blank.map(f => ({ label: f.label.en, value: off?.fields.find(o => o.id === f.id)?.options?.[0] ?? answer(f.label.en, s.address, c.bad) })) }); } catch { /* a value refused stays for the next step */ }
      }
    }
    const w1 = k.get();
    k.set({ ...w1, apps: w1.apps.map(a => ({ ...a, fields: a.fields.map(f => (isBlank(f.value) ? { ...f, value: "Not applicable" } : f)), checklist: a.checklist.map(x => ({ ...x, state: "done" as const })) })) });
    const res = await k.call("follow_playbook", { playbook: pb.id });
    for (const f of (res.filings ?? []) as Res[]) {
      if (!f.application_id || f.empty || f.missing_documents) continue;
      const again = await k.call("request_filing_approval", { application_id: f.application_id });
      if (again.approval_id) { if (f.approval_id !== again.approval_id) return `${f.store}: ${f.form} went up as ${again.approval_id}, the playbook returned ${JSON.stringify(f.approval_id)}`; continue; }
      const detail = [again.errors, again.fix, again.empty_fields, again.missing_documents].filter(Array.isArray).flat().map(e => (typeof e === "string" ? e : JSON.stringify(e)));
      const said = ((res.fix_first ?? []) as string[]).find(p => p.startsWith(`${f.store}: `) && p.includes(String(again.why ?? "").slice(0, 300)) && (!detail.length || p.includes(detail[0].slice(0, 80))));
      if (!said) return `${f.store}: ${f.form} was refused (${String(again.why).slice(0, 80)}; ${detail[0]?.slice(0, 80) ?? "no detail"}), fix_first says ${JSON.stringify(res.fix_first ?? []).slice(0, 200)}`;
    }
    return true;
  }, Math.ceil(N / 5));
}

// 2026-10-22 f90d9873e: A state or federal filing was put under the only store
{
  const ALL = FORMS.filter(f => ["city", "county", "state", "federal"].includes(f.level));
  await forAll("prepare_application: with one store, a city or county form goes under it and a state or federal one stays the business's, unless the store is named", r => {
    const [city, st, zip] = pick(r, PLACES);
    return { lang: pick(r, LANGS), form: pick(r, ALL).id, address: `${street(r)}, ${city}, ${st} ${zip}`, named: r() < 0.25 };
  }, async c => {
    const f = formById(c.form)!;
    const k = kit(base({ stores: [mkStore("s1", STORE_NAMES[0], c.address)] }), c.lang);
    const res = await k.call("prepare_application", { official_form_id: f.id, ...(c.named ? { store_id: "s1" } : {}) });
    const under = (k.get().stores![0].apps ?? []).includes(String(res.application_id));
    const want = c.named || f.level === "city" || f.level === "county";
    return under === want || `the ${f.level} form ${f.id} ${under ? "was put under" : "wasn't put under"} the only store${c.named ? " though it was named" : ""}`;
  }, Math.ceil(N * 2 / 3));
}

// 2026-10-22 f90d9873e: Playbook field labels didn't follow the workspace language
await forAll("follow_playbook: each filing's agency time and renewal read in the workspace's language when the library has it", r => playCase(r, 3), async c => {
  const res = await kit(playWs(c), c.lang).call("follow_playbook", { playbook: c.pb });
  for (const f of (res.filings ?? []) as Res[]) {
    if (!f.form) continue;
    const off = formById(f.form)!;
    const time = off.takes?.[c.lang as Lang] ?? off.takes?.en ?? null, renews = off.renews?.[c.lang as Lang] ?? off.renews?.en ?? null;
    if (f.agency_time !== time) return `${f.form} in ${c.lang}: agency_time ${JSON.stringify(f.agency_time)}, the library has ${JSON.stringify(time)}`;
    if (f.renews !== renews) return `${f.form} in ${c.lang}: renews ${JSON.stringify(f.renews)}, the library has ${JSON.stringify(renews)}`;
  }
  return true;
}, Math.ceil(N / 4));

// 2026-10-22 f90d9873e: fill_fields flagged Chinese on a US form only at approval, not when written
{
  const LINED = FORMS.filter(f => f.fields.some(o => !o.options?.length && `${o.line}: ${o.label.en}`.length < 150));
  const VALUES = (r: R) => pick(r, ["Mei Chen", "陈美", "Moonleaf Tea (月叶茶)", "月叶茶有限公司", "Café Olé", "한국어 가게", "ｶﾀｶﾅ", "１２３ Main St", "豈", "㐀", words(r, 3), junk(r), digits(r, 5)]);
  await forAll("fill_fields: on a US agency's form, the lines written in Chinese, Korean or any script other than the Latin alphabet are named when they're filled, exactly those; never on a form abroad", r => {
    const f = pick(r, LINED), lines = shuffle(r, f.fields.filter(o => !o.options?.length && `${o.line}: ${o.label.en}`.length < 150)).slice(0, int(r, 1, 4));
    return { lang: pick(r, LANGS), form: f.id, fills: lines.map(o => ({ label: r() < 0.5 ? o.label.en : `${o.line}: ${o.label.en}`, value: VALUES(r) })) };
  }, async c => {
    const f = formById(c.form)!, us = !f.currency || f.currency === "USD";
    const k = kit(base(), c.lang);
    const p = await k.call("prepare_application", { official_form_id: f.id });
    const res = await k.call("fill_fields", { application_id: p.application_id, fields: c.fills });
    if (res.filled === 0) return true;   // nothing was written (every line refused): there is nothing to flag yet
    const got = ((res.not_in_english ?? []) as { en: string }[]).map(x => x.en).join(" | ");
    // since 2026-12-10 (a44184732) any script that isn't the Latin alphabet is kept off a US form, kana and the rest too
    const want = us ? c.fills.filter(x => OTHER_SCRIPT.test(x.value.trim())).map(x => x.label.trim()).join(" | ") : "";
    return got === want || `${f.id} (${f.currency ?? "USD"}): flagged [${got}], expected [${want}]`;
  }, Math.ceil(N * 5 / 6));
}

// 2026-10-30 008f410c4: a run without words did not answer from the record
{
  const NAMES = ["Mobile food vending permit", "Sidewalk sign permit", "Temporary event permit", "Fire alarm permit", "Grease trap permit", "流动摊贩许可证", "户外座位许可"];
  await forAll("silent runs: a run that never writes a word answers from the record of the applications it touched, never Done or an apology alone", r => ({
    lang: pick(r, LANGS), channel: pick(r, [undefined, "app", "email", "sms", "slack", "telegram"]),
    names: shuffle(r, NAMES).slice(0, int(r, 1, 4)), level: pick(r, ["city", "county", "state"]), filled: r() < 0.4,
  }), async c => {
    const prep = c.names.map(n => use("prepare_application", { name: n, agency: "City of Springfield", level: c.level, ...(c.filled ? { fields: [{ label: "Legal business name", value: "Moonleaf Tea LLC" }] } : {}) }));
    const out = await run(base(), [{ content: prep, stop_reason: "tool_use" }, quiet(), quiet()], { lang: c.lang, channel: c.channel });
    if (!out.text.trim() || DONE.test(out.text) || SORRY.test(out.text)) return `the reply was ${JSON.stringify(out.text.slice(0, 120))}`;
    const inApp = !c.channel || c.channel === "app";
    const missing = c.names.filter(n => !out.text.includes(n) && !(inApp && out.reply.asks?.length));
    return !missing.length || `the reply ${JSON.stringify(out.text.slice(0, 160))} says nothing of ${missing.join(", ")}`;
  }, Math.ceil(N / 5));
}

// 2026-10-30 65d722635: twin labels on one form filled the wrong line
{
  const TWIN_FORMS = FORMS.filter(f => { const seen = new Map<string, number>(); for (const o of f.fields) { const k = `${o.line}: ${o.label.en}`.toLowerCase(); seen.set(k, (seen.get(k) ?? 0) + 1); } return [...seen].some(([k, n]) => n > 1 && !f.fields.some(o => `${o.line}: ${o.label.en}`.toLowerCase() === k && (o.options?.length || /ssn|social security|itin/i.test(o.label.en)))); });
  const VALS = ["Ann Lee", "Bo Chen", "Cy Diaz", "Di Wu", "Eve Park", "陈美", "(512) 555-0142", "Austin, TX 78701"];
  /** The rule the tool states: fills of one label take its lines in order, the empty ones first. */
  const expectFills = (values: string[], before: string[]) => {
    const now = [...before], took = new Set<number>();
    for (const v of values) { const k = now.findIndex((x, j) => !took.has(j) && isBlank(x)); const j = k >= 0 ? k : now.findIndex((_, j) => !took.has(j)); took.add(j); now[j] = v; }
    return now;
  };
  await forAll("fill_fields: lines with the same label take the fills in order, the empty ones first, one fill a line", r => {
    const official = r() < 0.5 && TWIN_FORMS.length > 0;
    const twins = int(r, 2, 4), pre = Array.from({ length: twins }, () => (r() < 0.3 ? pick(r, VALS) : ""));
    return { lang: pick(r, LANGS), official, form: official ? pick(r, TWIN_FORMS).id : "", seed: int(r, 0, 1e6), label: pick(r, ["Owner name", "Contact Phone / Contact email", "City/ST/ZIP", "负责人姓名"]),
      twins, pre, n: int(r, 1, twins), vals: shuffle(r, VALS), others: int(r, 0, 3), upper: r() < 0.3 };
  }, async c => {
    const k = kit(base(), c.lang);
    let id = "a1", label = c.label, idx: number[];
    if (c.official) {
      const p = await k.call("prepare_application", { official_form_id: c.form });
      id = String(p.application_id);
      const a = k.get().apps.find(x => x.id === id)!;
      const groups = new Map<string, number[]>();
      a.fields.forEach((f, j) => { const g = f.label.en.toLowerCase(); groups.set(g, [...(groups.get(g) ?? []), j]); });
      const off = formById(c.form)!;
      const ok = [...groups.values()].filter(js => js.length > 1 && js.every(j => { const o = off.fields.find(x => x.id === a.fields[j].id); return o && !o.options?.length && !/ssn|social security|itin/i.test(o.label.en); }));
      if (!ok.length) return true;   // the form's twins are choices or ID numbers here: not this rule's lines
      idx = ok[c.seed % ok.length];
      label = a.fields[idx[0]].label.en;
    } else {
      const fields: Field[] = [];
      for (let j = 0; j < c.twins + c.others; j++) fields.push(j < c.twins ? line(`t${j}`, c.label, c.pre[j]) : line(`o${j}`, `Other line ${j}`, ""));
      const order = shuffle(mulberryOf(String(c.seed)), fields);
      k.set(base({ apps: [app(id, { fields: order })] }));
      idx = order.map((f, j) => (f.id.startsWith("t") ? j : -1)).filter(j => j >= 0);
    }
    const before = k.get().apps.find(x => x.id === id)!.fields;
    const n = Math.min(c.n, idx.length), values = c.vals.slice(0, n);
    const res = await k.call("fill_fields", { application_id: id, fields: values.map(v => ({ label: c.upper ? label.toUpperCase() : label, value: v })) });
    if (res.address_not_filled || res.not_stored || res.not_a_choice) return true;   // another rule kept a value off the form
    const after = k.get().apps.find(x => x.id === id)!.fields;
    const want = expectFills(values, idx.map(j => before[j].value));
    const got = idx.map(j => after.find(f => f.id === before[j].id)?.value ?? "");
    return JSON.stringify(got) === JSON.stringify(want) || `${c.official ? c.form : "an application"}'s ${idx.length} "${label}" lines read ${JSON.stringify(got)} after filling ${JSON.stringify(values)}, expected ${JSON.stringify(want)}`;
  }, Math.ceil(N * 2 / 3));
}

// 2026-10-30 65d722635: clearing a line did not empty it
{
  const LINED = FORMS.filter(f => f.fields.filter(o => !o.options?.length).length >= 2);
  const STRAY = ["Zq stray note from the owner", "Extra contact kept by hand", "Xylo added line 7", "附加说明（手写）", "Owner's second cell phone kept by hand"];
  await forAll("fill_fields: clearing a line that isn't on the agency's form removes it; clearing one of the form's own lines empties it and keeps it", r => {
    const f = pick(r, LINED);
    return { lang: pick(r, LANGS), form: f.id, strays: shuffle(r, STRAY).slice(0, int(r, 1, 3)).map(l => ({ label: l, value: pick(r, ["", "x", "Mei Chen", "(512) 555-0142"]), clear: r() < 0.7 })),
      own: r() < 0.6 ? int(r, 0, 1e6) : null, blank: pick(r, ["", " ", "  "]), cased: r() < 0.3 };
  }, async c => {
    const k = kit(base(), c.lang);
    const p = await k.call("prepare_application", { official_form_id: c.form });
    const id = String(p.application_id), w = k.get(), off = formById(c.form)!;
    // one of the form's own lines (not a choice), filled before it's cleared
    const mine = w.apps.find(a => a.id === id)!.fields.filter(f => off.fields.some(o => o.id === f.id && !o.options?.length));
    const own = c.own != null && mine.length ? mine[c.own % mine.length] : undefined;
    k.set({ ...w, apps: w.apps.map(a => (a.id === id ? { ...a, fields: [...a.fields.map(f => (f.id === own?.id ? { ...f, value: "Moonleaf Tea LLC" } : f)), ...c.strays.map((s, j) => line(`stray-${j}`, s.label, s.value))] } : a)) });
    const clear = [...c.strays.filter(s => s.clear).map(s => ({ label: c.cased ? s.label.toUpperCase() : s.label, value: c.blank })), ...(own ? [{ label: own.label.en, value: c.blank }] : [])];
    if (!clear.length) return true;
    await k.call("fill_fields", { application_id: id, fields: clear });
    const after = k.get().apps.find(a => a.id === id)!.fields;
    for (const [j, s] of c.strays.entries()) {
      const f = after.find(x => x.id === `stray-${j}`);
      if (s.clear && f) return `the cleared line "${s.label}" (not on ${c.form}) is still there, reading ${JSON.stringify(f.value)}`;
      if (!s.clear && f?.value !== s.value) return `the line "${s.label}" nobody cleared changed to ${JSON.stringify(f?.value)}`;
    }
    if (own) { const f = after.find(x => x.id === own.id); if (!f) return `the form's own line "${own.label.en}" was removed when cleared`; if (!isBlank(f.value)) return `the form's own line "${own.label.en}" still reads ${JSON.stringify(f.value)} after clearing`; }
    return true;
  }, Math.ceil(N * 2 / 3));
}

// 2026-10-30 65d722635: the prepare_application checklist listed the completed application
{
  const SELF = ["The completed application", "Completed application form", "completed application", "A signed and completed application", "Filled-in form", "the filled-out application form", "Completed and signed application", "One completed application"];
  const REAL = ["Lease agreement", "Floor plan", "Certificate of occupancy", "Menu", "Completed application from the property owner", "Signed landlord consent", "Proof of insurance", "营业执照副本", "Completed application for the sign permit"];
  const SELFISH = /^\s*(the |a |one )?(completed|filled[- ]in|filled[- ]out|signed and completed|completed and signed) (application( form)?|form)\b(?!\s+(for|from)\s)/i;
  const WITH_SELF = FORMS.filter(f => (f.attach ?? []).some(a => SELFISH.test(a.en)));
  await forAll("prepare_application: the application itself is never one of its own checklist documents; the real documents stay", r => {
    const form = r() < 0.3 && WITH_SELF.length ? pick(r, WITH_SELF).id : r() < 0.3 ? pick(r, FORMS).id : null;
    return { lang: pick(r, LANGS), form, items: shuffle(r, [...shuffle(r, SELF).slice(0, int(r, 0, 3)), ...shuffle(r, REAL).slice(0, int(r, 0, 4))]).map(item => ({ item, have: r() < 0.3 })) };
  }, async c => {
    const k = kit(base(), c.lang);
    const res = await k.call("prepare_application", { ...(c.form ? { official_form_id: c.form } : { name: "Sidewalk cafe permit", agency: "City of Springfield", level: "city" }), checklist: c.items });
    const a = k.get().apps.find(x => x.id === res.application_id)!;
    const own = a.checklist.find(x => SELFISH.test(x.label.en));
    if (own) return `the checklist asks for "${own.label.en}"`;
    const lost = c.items.filter(x => !SELFISH.test(x.item) && !a.checklist.some(y => y.label.en.toLowerCase() === x.item.toLowerCase()));
    return !lost.length || `the real document "${lost[0].item}" was dropped`;
  }, Math.ceil(N * 2 / 3));
}

// 2026-10-30 65d722635: a silent run ended on no words
await forAll("silent runs: a run that ends with no words while its job has open steps is sent back once, and never says Done", r => {
  const zh = r() < 0.5;
  return { lang: (zh ? "zh" : "en") as Lang, channel: pick(r, [undefined, "app", "email", "sms"]), title: zh ? "开设商店" : pick(r, ["Map the store", "Open the Austin store", words(r, 3)]),
    steps: Array.from({ length: int(r, 2, 4) }, (_, k) => (zh ? `第${k + 1}步` : `Step ${k + 1}: ${words(r, 2)}`)), then: pick(r, ["quiet", "quiet", "words"]) };
}, async c => {
  const plan = use("set_plan", { title: c.title, steps: c.steps.map(title => ({ title })), done: [c.lang === "zh" ? "全部准备好" : "All forms prepared", c.lang === "zh" ? "等待批准" : "Approvals up"] });
  const out = await run(base(), [{ content: [plan], stop_reason: "tool_use" }, quiet(), c.then === "words" ? said(c.lang === "zh" ? "表格已准备好一半。" : "Half the forms are ready.") : quiet()], { lang: c.lang, channel: c.channel });
  if (out.calls < 3) return `the run stopped silent on an open job without being sent back (${out.calls} model calls)`;
  return (!DONE.test(out.text) && !!out.text.trim()) || `the reply over open work was ${JSON.stringify(out.text.slice(0, 120))}`;
}, Math.ceil(N / 5));

// 2026-10-30 b7e884840: a silent run said Done over nothing
await forAll("silent runs: a run with no job that ends without a word is sent back once, and never answers Done over nothing", r => ({
  lang: pick(r, LANGS), channel: pick(r, [undefined, "app", "email", "sms"]), look: r() < 0.5, then: pick(r, ["quiet", "quiet", "words"]),
}), async c => {
  const first: Turn[] = c.look ? [{ content: [use("check_progress", {})], stop_reason: "tool_use" }] : [];
  const out = await run(base(), [...first, quiet(), c.then === "words" ? said(c.lang === "zh" ? "目前没有申请。" : "Nothing is in progress yet.") : quiet()], { lang: c.lang, channel: c.channel });
  if (out.calls < first.length + 2) return `the silent run wasn't sent back (${out.calls} model calls)`;
  return !DONE.test(out.text) || `the reply was ${JSON.stringify(out.text.slice(0, 120))}`;
}, Math.ceil(N / 5));

// 2026-10-30 b7e884840: a form named by its number didn't link to the library's form
{
  const TOKEN = /\b[A-Z]{1,6}(?:-[A-Z0-9]{1,6}){1,3}\b/g;
  const NUMBERED = FORMS.flatMap(f => (f.form.toUpperCase().match(TOKEN) ?? []).filter(n => /\d/.test(n) && FORMS.filter(g => g.form.toUpperCase().includes(n)).length === 1).map(no => ({ id: f.id, no })));
  await forAll("prepare_application: a form named by its number, in any case and with or without \"Form\", is the library's form", r => {
    const { id, no } = pick(r, NUMBERED), written = `${pick(r, ["", "Form ", "form ", "FORM "])}${cased(r, no)}`;
    return { lang: pick(r, LANGS), id, no, where: pick(r, ["form", "name", "both"] as const), written, name: pick(r, ["Permit application", "Application", "许可申请", words(r, 3)]) };
  }, async c => {
    const k = kit(base(), c.lang);
    const input = c.where === "form" ? { name: c.name, agency: "The agency", form: c.written } : c.where === "name" ? { name: `${c.name} (${c.written})`, agency: "The agency" } : { name: `${c.written} ${c.name}`, agency: "The agency", form: c.written };
    const res = await k.call("prepare_application", input);
    const a = k.get().apps.find(x => x.id === res.application_id);
    return a?.official === c.id || `"${c.written}" (in ${c.where}) became ${a?.official ?? "a bare row"}, not the library's ${c.id}`;
  }, Math.ceil(N * 2 / 3));
}

// 2026-10-30 f05774c1a: a turn that spent its budget thinking got no second chance
await forAll("silent runs: a turn that ends on max_tokens without a word is sent back once, and the words that follow are the reply", r => ({
  lang: pick(r, LANGS), channel: pick(r, [undefined, "app", "email", "sms"]), empty: pick(r, ["none", "blank"]),
  words: pick(r, ["Here is where things stand.", "Two forms are ready for you.", "现在的进度如下。", `${words(r, 4)}.`]),
}), async c => {
  const thought: Turn = { content: c.empty === "none" ? [] : [{ type: "text", text: "" }], stop_reason: "max_tokens" };
  const out = await run(base(), [thought, said(c.words)], { lang: c.lang, channel: c.channel });
  if (out.calls < 2) return `the run ended on max_tokens without a second chance (${out.calls} model call)`;
  return out.text.includes(c.words) || `the reply was ${JSON.stringify(out.text.slice(0, 120))}, not the words that followed`;
}, Math.ceil(N / 5));

/** A seeded generator from a string, for choices inside a check that must replay with the case. */
function mulberryOf(s: string): R { let a = [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) | 0, 17); return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
