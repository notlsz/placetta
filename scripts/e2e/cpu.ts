// What one job costs the server, in processor time, on Supabase's own runtime at production's own limits. Supabase gives an
// instance of a function 2 seconds of it, warns it at nine tenths ("beforeunload") and then stops it in the middle of
// whatever it is doing: Washington's, Las Vegas's and Texas's jobs died that way in production, and nothing measured it
// (docs/LESSONS.md, 2026-12-24). The real database, the real agent-run in an instance of its own for every request (as a
// cold one is), and a scripted model that answers at once. It fails when a job doesn't end done, or when one that has to
// fit in one instance needed two (a warning in CI), or when one that crosses instances did something twice on the way.
// Usage: npm run test:cpu [-- --only nv-tax,wa-bls] [--hard ms] [--pieces] [--passes] [--pace] [--profile dir --agent file]
//   --hard    the most an instance gets here, instead of production's 2,000 ms at this machine's speed
//   --pieces  the longest stretches in which the runtime can't get a word in (src/breath.ts), and when they came
//   --passes  each time an instance passes its run on
//   --pace    the model writes at Claude's speed instead of at once
//   --profile V8's profile of every instance, into dir; --agent: another build of agent.js (one with its names left in)
import { ROOT, signJwt, startStack, userJwt } from "./infra.ts";
const arg = (k: string) => { const i = Deno.args.indexOf("--" + k); return i < 0 ? "" : Deno.args[i + 1]; };
const SERVICE_KEY = await signJwt({ role: "service_role" }), ANON_KEY = await signJwt({ role: "anon" }), APP = "https://app.placetta.test", PROXY = "http://127.0.0.1:24395/";
const ENV: Record<string, string> = { SUPABASE_URL: "http://127.0.0.1:24321", SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY, SUPABASE_ANON_KEY: ANON_KEY, ANTHROPIC_API_KEY: "sk-ant-e2e", APP_ORIGINS: APP, OAUTH_STATE_SECRET: "e2e-oauth-state-secret-0123456789abcdef", SEND_HOLD_MINUTES: "0" };
for (const [k, v] of Object.entries(ENV)) Deno.env.set(k, v);
const real = globalThis.fetch.bind(globalThis);
const stubs = await import("./stubs.ts"); stubs.patchFetch((u) => u.hostname === "127.0.0.1");
const gw = await import("./gateway.ts");
const on = (k: string) => Deno.args.includes("--" + k);
if (on("pace")) Object.assign(stubs.pace, { ms: 45, words: 3, letters: 14 });   // about 80 tokens a second
/** Supabase's own runtime, the version production answers with ("served_by" in the function's log), from its image on
 *  ghcr.io: kept in node_modules/.cache, or the binary given with --runtime. */
const VERSION = "v1.79.1";
async function runtimeBin(): Promise<string> {
  if (arg("runtime")) return arg("runtime");
  const dir = `${ROOT}/node_modules/.cache/placetta-e2e/edge-runtime-${VERSION}`, bin = `${dir}/edge-runtime`;
  if (await Deno.stat(bin).then(() => true, () => false)) return bin;
  const get = async (u: string, h: Record<string, string> = {}) => { const r = await real(u, { headers: h }); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r; }, B = "https://ghcr.io/v2/supabase/edge-runtime/";
  const { token } = await (await get("https://ghcr.io/token?scope=repository:supabase/edge-runtime:pull")).json();
  const H = { Authorization: `Bearer ${token}`, Accept: "application/vnd.oci.image.index.v1+json,application/vnd.docker.distribution.manifest.list.v2+json,application/vnd.docker.distribution.manifest.v2+json,application/vnd.oci.image.manifest.v1+json" };
  let m = await (await get(`${B}manifests/${VERSION}`, H)).json(); const arch = Deno.build.arch === "aarch64" ? "arm64" : "amd64";
  if (m.manifests) m = await (await get(`${B}manifests/${m.manifests.find((x: { platform: { architecture: string } }) => x.platform.architecture === arch).digest}`, H)).json();
  await Deno.mkdir(dir, { recursive: true });
  for (const l of m.layers as { size: number; digest: string }[]) if (l.size > 30e6 && l.size < 120e6) {   // the binary's layer, not its debug symbols
    const f = `${dir}/l.tgz`; await Deno.writeFile(f, new Uint8Array(await (await get(`${B}blobs/${l.digest}`, H)).arrayBuffer()));
    await new Deno.Command("tar", { args: ["-xzf", f, "-C", dir, "--strip-components=3", "usr/local/bin/edge-runtime"], stdout: "null", stderr: "null" }).output(); await Deno.remove(f);
    if (await Deno.stat(bin).then(() => true, () => false)) break;
  }
  await Deno.chmod(bin, 0o755); return bin;
}
type Inst = { used: number; reason: string; ms: number };
const instances: Inst[] = [], born = new Map<string, number>();
/** The yardstick: how much processor time one fixed job takes on this machine, by the same runtime and the same meter as the
 *  function's. It is a job's own kind of work: a library read and compiled, a long form drawn, written, read, filled and
 *  written again. Until 2026-12-24 it was a loop of patterns and code timed by the test's own Deno, which GitHub's machine
 *  ran 2.4 times as fast as this one while it started the function only a fifth faster: every job failed there, on limits
 *  half the size of production's, and the deploy waited (docs/LESSONS.md). */
const RULER = `import { PDFDocument } from "./pdf-lib.js";
Deno.serve(async () => {
  const d = await PDFDocument.create(), f = d.getForm();
  for (let p = 0; p < 12; p++) { const page = d.addPage(); for (let i = 0; i < 24; i++) { page.drawText("Line " + p + "." + i + " of the form, as the agency words it", { x: 40, y: 760 - i * 30, size: 9 }); f.createTextField("p" + p + ".l" + i).addToPage(page, { x: 300, y: 752 - i * 30, width: 200, height: 18 }); } }
  const g = await PDFDocument.load(await d.save()), h = g.getForm();
  for (const x of h.getFields()) (x as unknown as { setText(t: string): void }).setText("The answer to " + x.getName());
  return new Response(String((await g.save()).length));
});
`;
/** What it takes on the machine the numbers were set on, and what production's 2,000 ms are there: the same jobs took 1.9
 *  times as long in production (its function logs, 2026-12-23) as on it. */
const YARD = 370, FULL = 2000 / 1.9;
let HARD = Number(arg("hard") || 0);
const work = await Deno.makeTempDir({ dir: await Deno.stat("/dev/shm").then(() => "/dev/shm", () => undefined), prefix: "cpu-" });
const bin = await runtimeBin().catch((e) => { console.log(`::warning::Nothing was measured: Supabase's runtime couldn't be fetched (${String((e as Error)?.message ?? e).slice(0, 200)}). A job's processor time is checked by nothing else (scripts/e2e/cpu.ts).`); Deno.exit(0); });
/** The function packaged as the deploy packages it: its own files and what they import, with no node_modules beside them.
 *  Its calls to other companies go to the stand-ins here; everything else is the function as it is. */
await Deno.mkdir(`${work}/repo/supabase`, { recursive: true }); await Deno.mkdir(`${work}/repo/site`, { recursive: true });
for (const [from, to] of [["supabase/functions", "supabase/"], ["src", ""], ["site/data", "site/"]]) await new Deno.Command("cp", { args: ["-r", `${ROOT}/${from}`, `${work}/repo/${to}`] }).output();
if (arg("agent")) await Deno.copyFile(arg("agent"), `${work}/repo/supabase/functions/agent-run/agent.js`);   // another build of the agent (one with its names left in, for a profile)
await Deno.writeTextFile(`${work}/repo/supabase/functions/agent-run/out.ts`, `const real = globalThis.fetch.bind(globalThis);
globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => { const u = new URL(input instanceof Request ? input.url : String(input)); if (u.hostname === "127.0.0.1") return real(input as RequestInfo, init);
  const h = new Headers(init?.headers ?? (input instanceof Request ? input.headers : {})); h.set("x-to", u.href); h.set("x-method", init?.method ?? "GET"); return real("${PROXY}", { method: "POST", headers: h, body: init?.body ?? "", signal: init?.signal }); }) as typeof fetch;
`);
// --pieces: the longest stretches with no turn of the event loop in them, when the runtime can't warn an instance (index.ts, "beforeunload")
if (on("pieces")) await Deno.writeTextFile(`${work}/repo/supabase/functions/agent-run/pieces.ts`, `const from = performance.now(), P: number[][] = []; let last = from;
const tick = () => { const now = performance.now(); if (now - last > 12) P.push([Math.round(now - last), Math.round(last - from)]); last = now; if (now - from < 9000) setTimeout(tick, 2); else console.log("PIECES " + JSON.stringify(P.sort((a, b) => b[0] - a[0]).slice(0, 14))); };
setTimeout(tick, 2); (globalThis as any).EdgeRuntime.waitUntil(new Promise((r) => setTimeout(r, 9500)));
`);
await Deno.writeTextFile(`${work}/repo/supabase/functions/agent-run/metered.ts`, `import "./out.ts";\n${on("pieces") ? `import "./pieces.ts";\n` : ""}import { handle } from "./index.ts";\nDeno.serve(handle);\n`);
await Deno.mkdir(`${work}/repo/supabase/functions/ruler`, { recursive: true });
await Deno.copyFile(`${ROOT}/node_modules/pdf-lib/dist/pdf-lib.esm.min.js`, `${work}/repo/supabase/functions/ruler/pdf-lib.js`);
await Deno.writeTextFile(`${work}/repo/supabase/functions/ruler/index.ts`, `// @ts-nocheck\n${RULER}`);
for (const [entry, out] of [["agent-run/metered.ts", "agent-run"], ["ruler/index.ts", "ruler"]]) {
  const r = await new Deno.Command(bin, { cwd: `${work}/repo`, args: ["bundle", "--entrypoint", `supabase/functions/${entry}`, "--output", `${work}/${out}.eszip`], env: { DENO_DIR: `${work}/deno`, DENO_TLS_CA_STORE: "system" }, stdout: "piped", stderr: "piped" }).output();
  if (!r.success) throw new Error("packaging failed: " + new TextDecoder().decode(r.stderr).slice(-800));
}
await Deno.mkdir(`${work}/main`); await Deno.mkdir(`${work}/events`);
// the platform's part: an instance per request (as a cold one is), with the limits Supabase documents
await Deno.writeTextFile(`${work}/main/index.ts`, `const z = await Deno.readFile("${work}/agent-run.eszip"), y = await Deno.readFile("${work}/ruler.eszip"), envVars = Object.entries(Deno.env.toObject());
Deno.serve(async (req) => { const ruler = req.headers.has("x-ruler"), w = await (globalThis as any).EdgeRuntime.userWorkers.create({ servicePath: ruler ? "ruler" : "agent-run", memoryLimitMb: 256, workerTimeoutMs: ${Number(arg("clock") || (on("pace") ? 60_000 : 9_000))}, noModuleCache: false, envVars: [...envVars, ["ODELIA_HEAVY_MS", req.headers.get("x-room")]], forceCreate: true, cpuTimeSoftLimitMs: Number(req.headers.get("x-limit")) / 2, cpuTimeHardLimitMs: Number(req.headers.get("x-limit")), maybeEszip: ruler ? y : z, maybeEntrypoint: "file:///src/supabase/functions/" + (ruler ? "ruler/index.ts" : "agent-run/metered.ts") }); return await w.fetch(req); });`);
await Deno.writeTextFile(`${work}/events/index.ts`, `const m = new (globalThis as any).EventManager();
for await (const d of m) if (d) { const k = d.event_type ?? Object.keys(d.event ?? {})[0], e = d.event?.[k] ?? d.event; console.log("@@" + JSON.stringify({ k, id: d.metadata?.execution_id, cpu: e?.cpu_time_used, reason: e?.reason, boot: e?.boot_time, msg: e?.msg ?? e?.exception })); }`);
const er = new Deno.Command(bin, { args: ["start", "--ip", "127.0.0.1", "-p", "24601", "--main-service", `${work}/main`, "--event-worker", `${work}/events`, "--policy", "per_worker", ...(arg("profile") ? ["--inspect-wait=127.0.0.1:9400"] : [])], env: { ...ENV, DENO_DIR: `${work}/deno`, DENO_TLS_CA_STORE: "system" }, stdout: "piped", stderr: "piped" }).spawn();
let alive = 0;
/** The runtime's own events (events/index.ts above), out of its output: instances started and ended, and what the function said. */
const read = async (out: ReadableStream<Uint8Array>) => {
  let b = "";
  for await (const x of out.pipeThrough(new TextDecoderStream())) {
    b += x; const ls = b.split("\n"); b = ls.pop()!;
    for (const l of ls) {
      if (Deno.env.get("E2E_VERBOSE")) console.log("  runtime", l.slice(0, 300));
      const i = l.indexOf("@@{"); if (i < 0) continue;
      const e = JSON.parse(l.slice(i + 2)), msg = String(e.msg ?? "").trim();
      if (e.k === "Boot") { alive++; born.set(e.id, Date.now()); }
      else if (e.k === "Shutdown") { alive--; instances.push({ used: e.cpu, reason: e.reason, ms: Date.now() - (born.get(e.id) ?? Date.now()) }); }
      else if (msg.startsWith("PIECES ")) console.log("     pieces of", JSON.parse(msg.slice(7)).map(([ms, at]: number[]) => `${ms} ms at ${at}`).join(", "));
      else if (on("passes") && /run passed on|run given up|hand over/.test(msg)) console.log("     " + msg.replace(/ [0-9a-f-]{36}/, "").slice(0, 160));
    }
  }
};
read(er.stdout).catch(() => undefined); read(er.stderr).catch(() => undefined);
/** V8's own profiler over the runtime's inspector (--profile dir), from an instance's first line until its run is done. */
const seen = new Set<string>(); let profiling: (() => Promise<void>) | null = null;
async function profileNext(name: string) {
  let t: { id: string; webSocketDebuggerUrl: string } | undefined;
  for (let i = 0; i < 200 && !t; i++) { t = (await real("http://127.0.0.1:9400/json/list").then((r) => r.json()).catch(() => []) as { id: string; webSocketDebuggerUrl: string }[]).find((x) => !seen.has(x.id)); if (!t) await new Promise((r) => setTimeout(r, 25)); }
  if (!t) return; seen.add(t.id); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; }); let id = 0; const wait = new Map<number, (x: unknown) => void>(); ws.onmessage = (e) => { const m = JSON.parse(e.data); wait.get(m.id)?.(m.result); };
  const send = (method: string, params = {}) => new Promise<unknown>((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await send("Profiler.enable"); await send("Profiler.setSamplingInterval", { interval: 250 }); await send("Profiler.start"); await send("Runtime.runIfWaitingForDebugger");
  profiling = async () => { profiling = null; const r = await send("Profiler.stop") as { profile: unknown }; await Deno.mkdir(arg("profile"), { recursive: true }); await Deno.writeTextFile(`${arg("profile")}/${name}.cpuprofile`, JSON.stringify(r.profile)); ws.close(); };
}
let label = "", limit = 20_000, room = 0.45;
/** The gateway's requests to agent-run go to the runtime. */
async function instance(req: Request): Promise<Response> {
  if (arg("profile")) profileNext(label || "run").catch((e) => console.error("profile", String(e)));
  const r = await real(`http://127.0.0.1:24601/agent-run`, { method: req.method, headers: { ...Object.fromEntries(req.headers), "x-limit": String(limit), "x-room": String(Math.round(HARD * room)) }, body: await req.text() }); const h = new Headers(r.headers); for (const k of ["content-encoding", "content-length", "transfer-encoding"]) h.delete(k); return new Response(await r.arrayBuffer(), { status: r.status, headers: h });
}
gw.handlers.set("agent-run", instance);
// none of these businesses has connected an app, so there is nothing to ask that function for (docs/LESSONS.md, 2026-12-24)
let asides = 0; gw.handlers.set("integrations", async (r) => { asides++; await r.body?.cancel(); return Response.json({ tools: [] }); });
const proxy = Deno.serve({ port: 24395, hostname: "127.0.0.1", onListen() {} }, async (r) => {
  const to = r.headers.get("x-to") ?? "", m = r.headers.get("x-method") ?? r.method, h = new Headers(r.headers); for (const k of ["x-to", "x-method", "host", "content-length"]) h.delete(k);
  try { return await fetch(to, { method: m, headers: h, ...(m === "GET" || m === "HEAD" ? {} : { body: await r.text() }) }); } catch (e) { console.error("blocked", to.slice(0, 120), String(e).slice(0, 100)); return new Response("", { status: 599 }); }
});
export type Turn = (typeof stubs.scripts)[number]["turns"][number];
const stack = await startStack(() => undefined), sql = stack.sql;
await gw.loadFunctions(["forms"]).catch(() => undefined);
const gateway = gw.startGateway(sql, stack.restPort);
const { CASES, answersOf, promptOf } = await import("../probe/cases.ts");
const TITLE: Record<string, string> = { "tx-foreign-llc": "Texas registration of our out-of-state LLC (Form 304)", "wa-bls": "Washington business license application", "lv-food": "Southern Nevada Health District food establishment permit", "hou-food": "Houston food dealer's permit" };
/** One application at a time, one of each size: Texas's form 304 (0.7 MB), Washington's (1.1 MB), Las Vegas's (1.4 MB) and
 *  Nevada's (4.3 MB). Each has to fit in one instance but Nevada's, which may take two. */
const HEAVY = "nv-tax";
/** What a new customer asks first: everything a shop needs to open, which fills every one of its forms in one run, more
 *  than one instance can (Houston's and Seattle's ended "The agent stopped responding"). No model writes it:
 *  src/openingScript.ts. */
const AT: Record<string, string> = { lv: "3400 S Jones Blvd, Las Vegas, NV 89146", nyc: "136-20 Roosevelt Ave, Flushing, NY 11354", hou: "9889 Bellaire Blvd, Houston, TX 77036", sea: "500 5th Ave S, Seattle, WA 98104", bos: "70 Beach St, Boston, MA 02111", la: "1559 Echo Park Ave, Los Angeles, CA 90026",
  sf: "2400 Mission St, San Francisco, CA 94110", den: "1500 Wynkoop St, Denver, CO 80202", phx: "668 N 44th St, Phoenix, AZ 85008", mia: "100 NE 2nd Ave, Miami, FL 33132", chi: "2133 S China Pl, Chicago, IL 60616", atl: "3330 Piedmont Rd NE, Atlanta, GA 30305", pdx: "1200 NW Davis St, Portland, OR 97209", phl: "1000 Race St, Philadelphia, PA 19107" };
const OPENING: Record<string, string> = Object.fromEntries(Object.entries(AT).map(([k, a]) => ["opening-" + k, `We're opening a milk tea shop at ${a}, planned opening 2027-04-01. Add the store, map every permit, prepare each one and add the dates.`]));
/** The same from a model that asks for several applications in one round, as its instructions tell it to. */
const TOGETHER: Record<string, { at: string; forms: string[] }> = { "together-hou": { at: AT.hou, forms: ["irs-ss4", "tx-ap201", "hou-food-dealer", "tx-304"] } };
/** room: how much of an instance it gives to forms (ODELIA_HEAVY_MS); crosses: it can't be done in one, so it only ends
 *  done if an instance that leaves hands on what it did and the next does the rest. The last gives no thought to room, so
 *  its instances are warned in the middle of a form. (Always a whole instance: a smaller one is stopped sooner after its
 *  warning than production's is, 2026-12-24.) */
type Run = { id: string; room?: number; crosses?: string };
const RUNS: Run[] = arg("only") ? arg("only").split(",").map((id) => ({ id })) : [{ id: "tx-foreign-llc" }, { id: "wa-bls" }, { id: "lv-food" }, { id: HEAVY },
  { id: "opening-hou", crosses: "between forms" }, { id: "opening-sea", crosses: "between forms" }, { id: "together-hou", room: 0.1, crosses: "between tools" }, { id: "opening-hou", room: 9, crosses: "in a form" }];
const J = (s: string) => { try { return JSON.parse(s); } catch { return {}; } };
let failed = 0, asked = 0, first = 0;
/** Everything this started, stopped and removed: also when it is cut off or a job can't start. */
async function done(code: number) {
  try { er.kill("SIGKILL"); } catch { /* gone */ }
  await Deno.remove(work, { recursive: true }).catch(() => undefined);
  await Promise.race([stack.stop().catch(() => undefined), new Promise((r) => setTimeout(r, 8000))]);
  Deno.exit(code);
}
for (const sig of ["SIGTERM", "SIGINT"] as const) Deno.addSignalListener(sig, () => { done(1); });
addEventListener("unhandledrejection", (e) => { e.preventDefault(); console.error("stopped:", String((e.reason as Error)?.stack ?? e.reason).slice(0, 600)); done(1); });
/** When the model first hears of a request: everything before it is the person waiting for nothing. */
const heard = () => { first ||= performance.now() - asked; return true; };
const idle = async (n: number) => { for (let i = 0; i < 300 && (alive > 0 || instances.length < n); i++) await new Promise((x) => setTimeout(x, 200)); };
/** The limits an instance gets here: production's, at the speed this machine has right now (the best of a few yardsticks). */
async function measure(n: number) {
  const was = instances.length;
  for (let k = 1; k <= n; k++) { const r = await real("http://127.0.0.1:24601/", { headers: { "x-ruler": "1", "x-limit": "20000", "x-room": "0" } }); if (!r.ok) throw new Error(`the yardstick: ${r.status} ${(await r.text()).slice(0, 300)}`); await r.body?.cancel(); await idle(was + k); }
  const here = Math.min(...instances.splice(was).map((x) => x.used)); if (!arg("hard")) HARD = Math.round(FULL * here / YARD * (Deno.env.get("CI") ? 1.1 : 1));   // the yardstick is good to about a tenth
  console.log(`${"the yardstick".padEnd(16)} ${here} ms of CPU (${YARD} where the numbers were set): an instance here gets ${HARD} ms${arg("hard") ? "" : ", production's 2,000"}, and is warned at nine tenths of it`);
}
await measure(3);
{ // an instance that only starts: loads the function and turns the request away
  await fetch(`${gw.GATEWAY}/functions/v1/agent-run`, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` }, body: "{}" }).then((r) => r.body?.cancel());
  await idle(1);
  console.log(`${"starting".padEnd(16)} ${"".padEnd(8)} ${instances.map((x) => x.used + " ms of CPU").join(" | ")}`);
}
/** One job in a business of its own: what the owner asks, then their answers. */
async function job(c: (typeof CASES)[number], how: Run, tries = 1): Promise<void> {
  limit = HARD; room = how.room ?? 0.45;
  const id = crypto.randomUUID(), email = `${c.id}.${id.slice(0, 8)}@probe.example`, jwt = await userJwt({ id, email }), ws = crypto.randomUUID();
  await sql`insert into auth.users (id, aud, role, email, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data) values (${id}, 'authenticated', 'authenticated', ${email}, now(), now(), now(), ${sql.json({ provider: "email", providers: ["email"] })}, '{}')`;
  await sql`insert into auth.identities (user_id, provider) values (${id}, 'email')`.catch(() => undefined);
  await sql`insert into public.age_confirmations (user_id, method) values (${id}, 'attest') on conflict (user_id) do nothing`;
  await sql`insert into public.workspaces (id, name, authorized_at, authorized_by, created_by, synthetic, state) values (${ws}, ${c.business}, now(), ${id}, ${id}, true, '{}')`;
  await sql`insert into public.workspace_members (workspace_id, user_id, role) values (${ws}, ${id}, 'owner')`;
  await sql`insert into public.billing (workspace_id, comped) values (${ws}, true) on conflict (workspace_id) do update set comped = true`;
  const together = TOGETHER[how.id], opening = together ? "We're opening a new shop in Houston. Add the store, get its four applications ready and put them up for approval, all together please." : OPENING[how.id];
  const title = TITLE[c.id] ?? c.form, ask = opening ?? promptOf(c, title), more = answersOf(c);
  // the model's part, as the production model does this job: the store and the form, what the owner said onto its lines,
  // up for approval; then, with the owner's answers, the rest of the lines and approval again
  const last = (x: { results: { name: string; content: string }[] }, tool: string) => J(x.results.filter((r) => r.name === tool).at(-1)?.content ?? "{}");
  /** A plausible answer for a line, from its label and its choices when it has them. */
  const guess = (label: string, choices?: string[]) => {
    const l = label.toLowerCase(); if (choices?.length) return choices.find((x) => /^no\b|not |none|other/i.test(x)) ?? choices[0];
    if (/agent/.test(l) && /address/.test(l)) return "5000 Westheimer Rd, Houston, TX 77056";
    if (/date|began|when|expire|effect/.test(l) && !/up to date/.test(l)) return /jurisdiction/.test(l) ? "Delaware, 2026-10-01" : /effect/.test(l) ? "When filed" : "2026-12-15";
    if (/phone|tel\b|fax/.test(l)) return "(917) 555-0142"; if (/e-?mail/.test(l)) return "owner@probe-test.example"; if (/zip/.test(l)) return "77056";
    if (/address|street|location/.test(l)) return c.address; if (/employer identification|\bein\b|fein/.test(l)) return "88-1112223"; if (/governing|owner|officer|member/.test(l)) return "Mei Chen, 2150 Lemoine Ave, Apt 4B, Fort Lee, NJ 07024";
    if (/name of the entity|legal name|business name/.test(l)) return `${c.business} LLC`; if (/name|signer|signature|contact|agent/.test(l)) return "Mei Chen"; if (/purpose|describe|type of/.test(l)) return "Retail tea shop";
    if (/how many|count|number of|seats|square|employees|sq/.test(l)) return "4"; if (/amount|sales|income|wages|value/.test(l)) return "35000"; return "None";
  };
  let app = "", open: { label: string; choices?: string[] }[] = [];
  const fix = (r: { not_a_choice?: { label: string; choices: string[] }[]; problems?: unknown; missing?: unknown }) => (r.not_a_choice ?? []).map((x) => ({ label: x.label, value: guess(x.label, x.choices) }));
  const all = (x: { results: { name: string; content: string }[] }, tool: string) => x.results.filter((r) => r.name === tool).map((r) => J(r.content));
  if (together) stubs.scripts.unshift({ name: how.id, match: (p) => p.includes("all together please") && heard(), turns: [
    { tool: "add_store", input: { name: c.business, address: together.at, stage: "opening" } },
    { tools: (x) => together.forms.map((f) => ({ tool: "prepare_application", input: { official_form_id: f, store_id: last(x, "add_store").store_id } })) },
    { tools: (x) => all(x, "prepare_application").map((r) => ({ tool: "fill_fields", input: { application_id: r.application_id, fields: (r.empty_fields ?? []).map((l: string) => ({ label: l, value: guess(l) })) } })) },
    { tools: (x) => all(x, "prepare_application").map((r, i) => ({ tool: "fill_fields", input: { application_id: r.application_id, fields: fix(all(x, "fill_fields")[i] as never) } })) },
    { tools: (x) => all(x, "prepare_application").map((r) => ({ tool: "request_filing_approval", input: { application_id: r.application_id } })) },
    { text: (x) => (on("passes") ? console.log("     " + all(x, "request_filing_approval").map((r) => JSON.stringify(r).slice(0, 170)).join("\n     ")) : 0, "They're ready.") }] });
  // each round asks what the round before answered, as the model does; what it can't fix it leaves
  stubs.scripts.unshift(
    { name: c.id + "-1", match: (p) => p.includes("Please prepare the") && p.includes(c.business) && heard(), turns: [
      { tool: "add_store", input: { name: c.business, address: c.address, stage: "opening" }, say: "Adding the store and finding the agency's form." },
      { tool: "prepare_application", input: (x) => ({ official_form_id: c.form, store_id: last(x, "add_store").store_id }) },
      { tool: "fill_fields", input: (x) => { const r = last(x, "prepare_application") as { application_id?: string; empty_fields?: string[] }; app = String(r.application_id ?? ""); open = (r.empty_fields ?? []).map((l) => ({ label: l })); return { application_id: app, fields: open.slice(0, Math.ceil(open.length / 2)).map((f) => ({ label: f.label, value: guess(f.label) })) }; } },
      { tool: "fill_fields", input: (x) => { const f = fix(last(x, "fill_fields") as never); return { application_id: app, fields: f.length ? f : [{ label: open[0]?.label ?? "x", value: guess(open[0]?.label ?? "x") }] }; } },
      { tool: "request_filing_approval", input: () => ({ application_id: app }) },
      { text: "It's prepared. A few lines need you: your mailing address, your phone and when you open." }] },
    { name: c.id + "-2", match: (p) => p.includes("Here's everything else you might need") && heard(), turns: [
      { tool: "fill_fields", input: () => ({ application_id: app, fields: open.map((f) => ({ label: f.label, value: guess(f.label) })) }) },
      { tool: "fill_fields", input: (x) => { const f = fix(last(x, "fill_fields") as never); return { application_id: app, fields: f.length ? f : [{ label: open[0]?.label ?? "x", value: guess(open[0]?.label ?? "x") }] }; } },
      { tool: "request_filing_approval", input: () => ({ application_id: app }) },
      { tool: "fill_fields", input: () => ({ application_id: app, fields: [{ label: open.at(-1)?.label ?? "x", value: guess(open.at(-1)?.label ?? "x") }] }) },
      { tool: "request_filing_approval", input: () => ({ application_id: app }) },
      { text: "Every line is filled and it's up for your approval." }] });
  const start = async (prompt: string, history: unknown[] = []) => {
    label = `${c.id}-${history.length ? "answers" : "asks"}`; const n = instances.length; asked = performance.now(); first = 0; asides = 0; const r = await fetch(`${gw.GATEWAY}/functions/v1/agent-run`, { method: "POST", headers: { "Content-Type": "application/json", apikey: ANON_KEY, Authorization: `Bearer ${jwt}` }, body: JSON.stringify({ action: "start", workspace_id: ws, prompt, text: prompt, lang: "en", mode: "chat", history }) });
    const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j)); const run = j.run_id ?? j.id ?? j.run?.id; let row: Record<string, unknown> = {};
    for (let i = 0; i < 160; i++) { [row] = await sql`select status, error, attempts, tool_calls, tool_errors, jsonb_array_length(coalesce(steps, '[]')) steps from public.agent_runs where id = ${run}`; if (["done", "failed", "canceled"].includes(String(row.status))) break; await new Promise((x) => setTimeout(x, 150)); }
    if (arg("profile")) { await new Promise((x) => setTimeout(x, 1500)); await (profiling as (() => Promise<void>) | null)?.(); }
    for (let i = 0; i < 300 && alive > 0; i++) await new Promise((x) => setTimeout(x, 200));   // an idle one is dropped at half its clock, and says then what it used
    const [w] = await sql`select state from public.workspaces where id = ${ws}`, apps = ((w.state as { apps?: { name: { en: string }; versions?: { n: number }[] }[] }).apps ?? []);
    if (on("passes")) console.log("     " + apps.map((x) => `${x.name.en}${x.versions?.length ? ` (filled ${x.versions.length})` : ""}`).join("; "));
    return { row, used: instances.slice(n), first: Math.round(first), apps, filled: apps.filter((x) => x.versions?.length).length, asides };
  };
  const one = await start(ask);
  const two = opening ? null : await start(more, [{ role: "user", content: ask }, { role: "assistant", content: "It's prepared. A few lines need you." }]);
  const turns = [["asks", one], ["answers", two]].filter((x): x is [string, typeof one] => !!x[1]), crossed = turns.some(([, r]) => r.used.length > 1);
  // done, in as many instances as it may take, with nothing done twice: one of each application, each form filled once
  const once = (r: typeof one) => new Set(r.apps.map((x) => x.name.en)).size === r.apps.length && (!opening || r.apps.every((x) => (x.versions?.length ?? 0) < 2));
  // a run that filled nothing measured nothing (a stand-in without its files once made the old code look the faster)
  const sound = (r: typeof one) => r.row.status === "done" && r.filled > 0 && !r.asides && once(r);
  // ...and in as many instances as it should take. On GitHub's shared machines that is a warning, never a failure: a job that
  // took one more is a second slower for the person, while a failure here holds every deploy
  const ok = (r: typeof one) => sound(r) && (how.crosses ? crossed : how.id === HEAVY || !!opening || r.used.length === 1);
  for (const [k, r] of turns) {
    console.log(`${ok(r) ? "ok" : "XX"}   ${(how.id + (how.crosses ? `, ${how.crosses}` : "")).padEnd(28)} ${k.padEnd(8)} ${String(r.row.status).padEnd(7)} ${r.used.map((x) => `${x.used} ms${/CPU/.test(x.reason) ? " (stopped at the limit)" : ""}`).join(", handed on, ")}; ${r.first ? `the model first asked after ${r.first} ms` : "no model"}, ${r.filled} form${r.filled === 1 ? "" : "s"} filled${once(r) ? "" : "; something was done twice"}${r.asides ? "; it asked the integrations function, with nothing connected" : ""}${r.row.error ? "; " + r.row.error : ""}`);
  }
  if (turns.every(([, r]) => ok(r))) return;
  // (the same work costs a tenth more or less from one time to the next: what is too much is too much three times)
  if (tries < 3) { console.log(`     again (${tries} of 3)`); await measure(2); return await job(c, how, tries + 1); }
  if (Deno.env.get("CI") && turns.every(([, r]) => sound(r))) { console.log(`::warning::${how.id} ended done, but in ${turns.map(([k, r]) => `${r.used.length} instance${r.used.length === 1 ? "" : "s"} (${k})`).join(", ")}, not as many as it should take: npm run test:cpu on a quiet machine`); return; }
  failed++;
}
for (const r of RUNS) { const c = OPENING[r.id] || TOGETHER[r.id] ? CASES[0] : CASES.find((x) => x.id === r.id); if (!c) throw new Error(`no job called ${r.id}: scripts/probe/cases.ts has ${CASES.map((x) => x.id).join(", ")}`); await job(c, r); }
// a stand-in asked for something it doesn't have: what was measured isn't what production does
const missing = [...new Set([...stubs.stubErrors, ...gw.fnErrors])];
if (missing.length) { failed++; console.log("XX   the stand-ins:", missing.slice(0, 5).join(" | ").slice(0, 700)); }
console.log(failed ? `${failed} thing${failed === 1 ? "" : "s"} to look at: npm run test:cpu -- --only <job> --pieces --passes shows where, --profile <dir> what on` : "every job ends done inside the limits an instance has in production");
await done(failed ? 1 : 0);
