// The world researcher (logic.ts says what a run is). tick() calls it six times an hour with the monitor key
// (migration 20261223150000_world_facts); each call takes the country and topic looked at longest ago, or never,
// reads its government's pages, and keeps what holds up in world_facts, which the plans and Odelia read.
//   POST {}                     the next one due, and the one after it when that is done
//   POST {cc, topic}            this one now (topic optional: the one of that country's looked at longest ago)
//   POST {..., wait: true}      answer when it is done, not when it has started
//   POST {..., wait: true, dry: true}   keep nothing, and hand back what each model said; tune: {extract, review} adds
//                               words to either reading's instructions, {fast: true} has the small model do the first
//   POST {check: {session, to, from}}   a trip someone paid Odelia to check (visa_check_start, migration 20261224060000):
//                               that country's visit rules read for that one passport, and what holds up put on the order.
//                               keep: true (visa_read_ask, migration 20261224070000): a trip somebody on /visas is
//                               waiting for, put where the page finds it. With wait: true and neither it keeps nothing
//                               and answers with what it found
// WORLD_DAILY_USD (default 10) is the most it spends on models in a day; past it, nothing runs until midnight UTC. A first
// look at every country (1,688 of them) costs at most about $110 in all, so about eleven days at that; after it, only pages that
// changed and topics 60 days old ask a model.
// WORLD_RESEARCH=off stops it. No workspace, no customer and no person is in any of it: only public pages.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";
import { costOf, type Usage } from "../_shared/ai_cost.ts";
import { ANTHROPIC_MODELS, callModel } from "../_shared/llm.ts";
import { Reader } from "../_shared/web/open.ts";
import { serverNet } from "../browse/net.ts";
import { AGAIN, ASK, heldTo, isTopic, research, visitLens, type Fact, type IO, type Report, type Topic } from "./logic.ts";
import { MOST_FACTS, pageOf, type Way } from "../../../src/visas/checked.ts";
import { PASSPORT_AS } from "../../../src/visas/need.ts";
import { LISTS, nationals, UNDER } from "./nationals.ts";
import VISAS from "../../../site/data/visas.json" with { type: "json" };
import HOSTS from "./hosts.json" with { type: "json" };
import LATE from "./late.json" with { type: "json" };
import STARTS from "./starts.json" with { type: "json" };

const env = (k: string) => Deno.env.get(k);
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
const cap = () => { const v = Number(env("WORLD_DAILY_USD") ?? "10"); return Number.isFinite(v) && v >= 0 ? Math.min(v, 20) : 10; };
const NAMES = new Intl.DisplayNames(["en"], { type: "region" });
/** Longer PDFs are left out here: a statute takes more of the function's processor time than a run may use. */
const PDF_MAX = 1_600_000;
/** What one look may take apart, in bytes of web pages and pages of PDFs: more, and Supabase stops the call at two seconds
 *  of processor time with nothing saved (South Africa's registry sends 1.3 MB a page). */
const PAGE_MAX = 1_500_000, PAGES_MAX = 4_500_000, PDF_PAGES_MAX = 40;

/** Where a country's reading starts: its registry's and its visa office's pages, and for some a topic's own office. */
const starts = STARTS as Record<string, Partial<Record<Topic | "visa", string[]>>>;
/** The sites a person listed as this country's own government's, where the name doesn't say so. */
const knownOf = (cc: string) => new Set([...Object.values(starts[cc] ?? {}).flat().map((u) => new URL(u).hostname.toLowerCase().replace(/^www\./, "")), ...((HOSTS as Record<string, string[]>)[cc] ?? [])]);

/** For a dry run only: more words for either reading, or the small model as the first, to compare before anything is
 *  deployed. Nothing a dry run writes is kept. */
type Tune = { extract?: string; review?: string; fast?: boolean };
function io(tune: Tune = {}): IO {
  const net = serverNet(fetch, PDF_PAGES_MAX), pdf = net.pdf;
  return {
    now: () => Date.now(),
    reader: () => new Reader({ ...net, ...(pdf ? { pdf: (b: Uint8Array) => b.length > PDF_MAX ? Promise.resolve(null) : pdf(b) } : {}) }, { perSite: 3, ms: 14_000, page: PAGE_MAX, bytes: PAGES_MAX }),
    async held(cc, topic) {
      const { data, error } = await admin.from("world_facts").select("id, quote, url, say_en").eq("cc", cc).eq("topic", topic).is("gone_at", null).order("read_at", { ascending: false }).limit(12);
      if (error) throw new Error(`world_facts: ${error.message}`);
      return data ?? [];
    },
    async ask(system, user, tool, role) {
      // Sonnet does both, the second time knowing nothing of the first: Haiku picked until 2026-12-23, and what it quoted by
      // halves or added from elsewhere on the page was refused, so most looks went on to pay for a search
      const fast = tune.fast === true && role === "extract", model = fast ? env("AGENT_MODEL_FAST") ?? ANTHROPIC_MODELS.fast : env("AGENT_MODEL") ?? ANTHROPIC_MODELS.plan;
      const r = await callModel(env, { payload: { model, max_tokens: role === "extract" ? 6000 : 7000, system: [system, tune[role]].filter(Boolean).join("\n\n"), tools: [tool], tool_choice: { type: "tool", name: tool.name }, messages: [{ role: "user", content: user }],
        // the last reader before a sentence about the law is shown thinks about each one
        ...(fast ? {} : { output_config: { effort: role === "extract" ? "low" : "medium" } }) },
        role: fast ? "extract" : "short", research: false, beta: null, publicOnly: true }, model, null, fetch);
      if (!r.ok || !r.data) { console.error("research: model", r.model, r.status); return null; }
      const input = ((r.data.content ?? []) as { type: string; name?: string; input?: unknown }[]).find((b) => b.type === "tool_use" && b.name === tool.name)?.input;
      return { input, usd: costOf(r.model, r.data.usage as Usage | undefined) };
    },
    async search(prompt) {
      const model = env("AGENT_MODEL_FAST") ?? ANTHROPIC_MODELS.fast;
      const tools = { search: { type: "web_search_20250305", name: "web_search", max_uses: 3 }, fetch: {}, pageTools: [] };
      const r = await callModel(env, { payload: { model, max_tokens: 1200, tools: [tools.search], messages: [{ role: "user", content: prompt }] }, role: "watch", research: true, beta: null, publicOnly: true }, model, tools, fetch);
      if (!r.ok || !r.data) { console.error("research: search", r.model, r.status); return null; }
      const blocks = (r.data.content ?? []) as { type: string; text?: string; content?: unknown }[], text = blocks.filter((b) => b.type === "text").map((b) => b.text ?? "").join("\n");
      // every page the search showed it, not only the ones it chose to name
      const found = blocks.filter((b) => b.type === "web_search_tool_result" && Array.isArray(b.content)).flatMap((b) => (b.content as { url?: unknown }[]).map((x) => x?.url).filter((u): u is string => typeof u === "string"));
      return { text, found, usd: costOf(r.model, r.data.usage as Usage | undefined) };
    },
    async cited(prompt) {
      const model = env("AGENT_MODEL_FAST") ?? ANTHROPIC_MODELS.fast, tools = { search: { type: "web_search_20250305", name: "web_search", max_uses: 4 }, fetch: {}, pageTools: [] };
      const r = await callModel(env, { payload: { model, max_tokens: 1800, tools: [tools.search], messages: [{ role: "user", content: prompt }] }, role: "watch", research: true, beta: null, publicOnly: true }, model, tools, fetch);
      if (!r.ok || !r.data) { console.error("research: cited", r.model, r.status); return null; }
      // the passage itself, as the search engine has it, and its page: never the model's own sentence about it
      const passages = ((r.data.content ?? []) as { type: string; citations?: { url?: unknown; title?: unknown; cited_text?: unknown }[] | null }[]).flatMap((b) => b.type === "text" ? b.citations ?? [] : [])
        .flatMap((c) => typeof c.url === "string" && typeof c.cited_text === "string" ? [{ url: c.url, title: String(c.title ?? ""), text: c.cited_text }] : []);
      return { passages: passages.filter((p, i) => passages.findIndex((o) => o.text === p.text) === i).slice(0, 26), usd: costOf(r.model, r.data.usage as Usage | undefined) };
    },
    async save({ seen, gone, facts }) {
      const now = new Date().toISOString();
      if (seen.length) await admin.from("world_facts").update({ read_at: now }).in("id", seen);
      if (gone.length) await admin.from("world_facts").update({ gone_at: now }).in("id", gone);
      if (!facts.length) return 0;
      const { data, error } = await admin.from("world_facts").upsert(facts.map((f: Fact) => ({ ...f, read_at: now, gone_at: null })), { onConflict: "cc,topic,url,quote" }).select("id");
      if (error) { console.error("research: save", error.message); return 0; }
      return data?.length ?? 0;
    },
  };
}

async function run(cc: string, topic: Topic, id: number, ask: boolean, dry = false, tune: Tune = {}) {
  // a run the platform stopped (processor time) had no chance to say so: it is marked here, and its topic waits two weeks
  // instead of dying again tomorrow
  const { data: stopped } = await admin.from("world_runs").update({ outcome: "stopped", note: "stopped by the platform before it ended" }).eq("outcome", "started").lt("at", new Date(Date.now() - 15 * 60_000).toISOString()).select("cc, topic");
  for (const x of stopped ?? []) await admin.from("world_jobs").update({ outcome: "stopped", next_at: new Date(Date.now() + 14 * 864e5).toISOString() }).eq("cc", x.cc).eq("topic", x.topic).eq("outcome", "started");
  const s = starts[cc] ?? {}, urls = [...new Set([...(s[topic] ?? []), ...(s[ASK[topic].start] ?? [])])].slice(0, 5);
  let country = cc; try { country = NAMES.of(cc) ?? cc; } catch { /* a code Intl doesn't know keeps its letters */ }
  let rep: Report, broke = false;
  // a dry run keeps nothing and hands back what each model said, for whoever is tuning the words they are given
  const trace: unknown[] = [], it = io(dry ? tune : {});
  if (dry) { const real = it.ask; it.ask = async (a, b, tool, role) => { const r = await real(a, b, tool, role); trace.push({ [tool.name]: r?.input ?? null }); return r; }; const find = it.search; it.search = async (p) => { const r = await find(p); trace.push({ search: r?.text ?? null, found: r?.found ?? [] }); return r; }; it.save = ({ facts }) => { trace.push({ facts }); return Promise.resolve(facts.length); }; }
  try { rep = await research(it, { cc, country, topic, starts: urls, known: knownOf(cc), ask }); }
  catch (e) { broke = true; console.error("research", cc, topic, String(e).slice(0, 300)); rep = { cc, topic, outcome: "failed", held: 0, gone: 0, unread: 0, read: 0, lines: 0, picked: 0, kept: 0, usd: 0, ms: 0, searched: false, asked: false, refused: [], note: String(e).slice(0, 200) }; }
  // the run was opened at what one usually costs (world_next): one that broke keeps that, since what it spent isn't known
  const { usd, refused: _no, ...rest } = rep;
  const { error } = await admin.from("world_runs").update({ outcome: rest.outcome, held: rest.held, gone: rest.gone, unread: rest.unread, read: rest.read, lines: rest.lines, picked: rest.picked, kept: rest.kept, ms: rest.ms, searched: rest.searched, note: rest.note ?? null, ...(broke ? {} : { usd }) }).eq("id", id);
  if (error) console.error("research: run", error.message);
  if (dry) return { ...rep, trace };
  await admin.from("world_jobs").update({ last_at: new Date().toISOString(), outcome: rep.outcome, next_at: new Date(Date.now() + (AGAIN[rep.outcome] ?? 1) * 864e5).toISOString(), ...(rep.asked ? { asked_at: new Date().toISOString() } : {}) }).eq("cc", cc).eq("topic", topic);
  return rep;
}

const nameOf = (cc: string) => { try { return NAMES.of(cc === "MAC" ? "MO" : cc) ?? cc; } catch { return cc; } };
type Lib = { places: { code: string; routes: { url: string; portal?: string }[] }[]; need: { gov: Record<string, string[]>; eta: Record<string, string[]> } };
/** A foreign ministry whose site doesn't say it is a government's, for a traveler's question only (hosts.json leaves the
 *  countries out where Placetta helps nobody open a business). */
const MINISTRY: Record<string, string[]> = { RU: ["mid.ru", "kdmid.ru"] };
/** The pages the visa library already reads for a country (site/data/visas.json): where one passport's question starts. */
const libraryPages = (cc: string, from: string): string[] => { const v = VISAS as unknown as Lib, p = v.places.find((x) => x.code === cc), g = v.need.gov[`${from}>${cc}`] ?? v.need.gov[`*>${cc}`];
  return [...new Set([...(g ? [g[2]] : []), ...(p?.routes ?? []).flatMap((r) => [r.url, r.portal ?? ""]), v.need.eta[cc]?.[1] ?? ""])].filter((u) => /^https:/.test(u)); };
/** A paid trip, read for its passport (src/visas/checked.ts). The daily cap is the schedule's own; a paid order isn't held
 *  back by it, and the database starts one at most three times. */
async function checkTrip(to: string, from: string, session: string | null, keep: boolean, tune: Tune = {}) {
  const s = starts[to] ?? {}, it = io(tune), lib = libraryPages(to, from); let kept: Fact[] = [], rep: Report | null = null, way: Way | null = null;
  // Réunion's rule is on France's pages, and a Greenlander's passport is Danish
  const by = UNDER[to], held = PASSPORT_AS[from], country = nameOf(to) + (by ? ` (${nameOf(by[0])})` : ""), passport = held ? `${nameOf(held)}, held by someone from ${nameOf(from)}` : nameOf(from), people = nationals(held ?? from, nameOf(held ?? from));
  const known = new Set([...knownOf(to), ...(MINISTRY[to] ?? []), ...(by?.[1] ?? []), ...lib.map((u) => new URL(u).hostname.toLowerCase().replace(/^www\./, ""))]);
  // what is already held about visiting this country is read for this passport too: its pages are where to begin
  const { data: near } = await admin.from("world_facts").select("url").eq("cc", to).eq("topic", "visit").is("gone_at", null).limit(12);
  it.held = () => Promise.resolve([]);
  it.save = ({ facts }) => { kept = facts.slice(0, MOST_FACTS); return Promise.resolve(kept.length); };
  try { rep = await research(it, { cc: to, country, topic: "visit", known, ask: true, lens: visitLens(country, passport, people),
    starts: [...new Set([...(LISTS[to] ?? []), ...lib, ...(near ?? []).map((x) => String(x.url)), ...(s.visit ?? []), ...(s.visa ?? [])])].slice(0, 9) }); }
  catch (e) { console.error("research: check", to, from, String(e).slice(0, 300)); }
  // held against today's record: what is said of everyone and isn't so for this passport is no answer (scripts/visa-need.mjs)
  ({ facts: kept, way } = heldTo(kept, (LATE.late as Record<string, string>)[`${held ?? from}>${to}`], held ?? from, people, (x, why) => rep?.refused.push({ say: x.say_en, why })));
  const checked = { at: new Date().toISOString(), page: pageOf(kept), ...(way ? { way } : {}), facts: kept.map(({ kind, say_en, say_zh, quote, url, agency_en, agency_zh, answers, via }) => ({ kind, say_en, say_zh, quote, url, agency_en, agency_zh, ...(answers ? { answers } : {}), ...(via ? { via } : {}) })),
    ...(rep ? { usd: Math.round(rep.usd * 1000) / 1000, read: rep.read, note: rep.note ?? "" } : { note: "it broke" }),
    // only for whoever tries a trip by hand: what the second reading wouldn't sign
    ...(rep && !session && !keep ? { refused: rep.refused.slice(0, 12), ms: rep.ms } : {}) };
  if (session) { const { error } = await admin.rpc("visa_order_checked", { p_session: session, p_checked: checked }); if (error) console.error("research: visa_order_checked", error.message); }
  // for the next traveler on this passport too: a trip read for /visas, and one a paid order had read when it found something
  if (keep || (session && kept.length)) { const { error } = await admin.rpc("visa_read_done", { p_to: to, p_from: from, p_checked: checked }); if (error) console.error("research: visa_read_done", error.message); }
  return checked;
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json(405, { error: "Use POST." });
  const { data: ok } = await admin.rpc("monitor_key_ok", { p_key: req.headers.get("x-monitor-key") ?? "" });
  if (ok !== true) return json(401, { error: "Bad key." });
  if (env("WORLD_RESEARCH") === "off") return json(200, { idle: "off" });
  const body = await req.json().catch(() => ({})) as { cc?: unknown; topic?: unknown; wait?: unknown; dry?: unknown; last?: unknown; tune?: Record<string, unknown>; check?: { session?: unknown; to?: unknown; from?: unknown; keep?: unknown } };
  if (body.check) {
    const { to, from, session } = body.check, sid = typeof session === "string" && /^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(session) ? session : null;
    if (![to, from].every((x) => /^[A-Z]{2,3}$/.test(String(x ?? "")))) return json(400, { error: "Name the trip: to and from." });
    const going = checkTrip(String(to), String(from), sid, body.check.keep === true);
    if (body.wait === true) return json(200, await going);
    (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime?.waitUntil(going);
    return json(202, { started: "check" });
  }
  const cc = /^[A-Z]{2,3}$/.test(String(body.cc ?? "")) ? String(body.cc) : null, topic = isTopic(body.topic) ? body.topic : null;
  const { data, error } = await admin.rpc("world_next", { p_cap: cap(), p_cc: cc, p_topic: topic });
  if (error) { console.error("world_next", error.message); return json(500, { error: "Couldn't take the next one." }); }
  const job = (data as { cc: string; topic: string; run: number; ask: boolean }[] | null)?.[0];
  if (!job || !isTopic(job.topic)) return json(200, { idle: "nothing is due, or today's budget is spent" });
  const words = (k: string) => typeof body.tune?.[k] === "string" ? String(body.tune[k]).slice(0, 4000) : undefined;
  const work = run(job.cc, job.topic, job.run, job.ask !== false, body.dry === true, { extract: words("extract"), review: words("review"), fast: body.tune?.fast === true });
  if (body.wait === true) return json(200, await work);
  // the schedule's call takes a second one after its first, as a call of its own: each has its own processor time
  const next = () => cc || body.last === true ? undefined : fetch(`${env("SUPABASE_URL")}/functions/v1/research`, { method: "POST", headers: { "Content-Type": "application/json", "x-monitor-key": req.headers.get("x-monitor-key") ?? "" }, body: JSON.stringify({ last: true }), signal: AbortSignal.timeout(10_000) }).then((r) => r.body?.cancel()).catch(() => undefined);
  (globalThis as { EdgeRuntime?: { waitUntil(p: Promise<unknown>): void } }).EdgeRuntime?.waitUntil(work.then(next));
  return json(202, { started: job });
});
