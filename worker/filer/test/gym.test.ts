// npm test (needs a Chromium): Odelia's gym. hands.test.ts holds the pages someone thought of; this makes up agency forms
// nobody did. A seed draws a whole filing: one to three pages, every question as a random kind of control, named a
// random way, laid out a random way (a frame, a web component, a table, tabs of fieldsets), with what real portals mix
// in: a trap box no person can see, optional boxes nobody approved an answer for, a question that only appears after
// another, a cookie banner over the button, a page that draws itself late, a section redrawn after an answer. The real
// Worker files it with its real guards. A pass is exact: every approved answer reached the agency as written, and
// nothing else did.
//
//   GYM=300 GYM_SEED=1 node --test ... test/gym.test.ts    a long session; prints the score and each failing seed
//   GYM_ONLY=1234                                          one form again, with its pages and her log
//
// A form she fails is a defect: fix what she couldn't see or do, and pin its seed in PINNED.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import { openBrowser } from "../src/main.ts";
import { Worker } from "../src/run.ts";
import type { Filing } from "../src/types.ts";
import { b, calendar, COUNTRIES, drawn, Eyes, mark, One, shadow, STATES, V } from "./handskit.ts";

/** Seeds that once failed, kept forever. */
const PINNED: number[] = [2, 3, 22, 37, 39, 50, 58, 78, 99, 1027];
Object.assign(V, { "Business email": "hello@acmenoodles.com", "Street address": "18 Mott Street, Unit 4B", "City": "Oakland", "ZIP code": "94607", "Number of employees": "12", "Trade name": "Acme & Sons \"Noodle\" Bar" });

type Rand = { n: () => number; pick: <T>(a: readonly T[]) => T; chance: (p: number) => boolean; mix: <T>(a: readonly T[]) => T[] };
function rand(seed: number): Rand {
  let a = seed >>> 0;
  const n = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { n, pick: (x) => x[Math.floor(n() * x.length)], chance: (p) => n() < p, mix: (x) => { const y = [...x]; for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(n() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } return y; } };
}
const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

type Q = { label: string; name: string; html: string; script: boolean; sent: Record<string, string>; what: string };
/** One question, as a random kind of control with a random kind of name. */
function question(r: Rand, label: string, k: number): Q {
  const name = `q${k}`, id = r.chance(0.5) ? `f${k}` : `ctl00_Main_${k}`, v = V[label];
  const words = label + r.pick(["", "", ":", " *", " (required)"]);
  const q = (what: string, html: string, script = false, sent: Record<string, string> = { [name]: v }): Q => ({ label, name, html, script, sent, what });
  if (label === "Sells alcohol") {
    const kind = r.pick(["radio", "select", "drawn radio", "bare radio"]);
    if (kind === "select") return q(kind, `<p><label for="${id}">${words}</label><select id="${id}" name="${name}"><option value="">Select</option><option>Yes</option><option>No</option></select></p>`);
    if (kind === "drawn radio") return q(kind, `<div role="radiogroup" aria-label="${label}">${mark(`${label}: No`, `${name}n`, "radio")}${mark(`${label}: Yes`, `${name}y`, "radio")}</div>`, true, { [`${name}y`]: "on" });
    if (kind === "bare radio") return q(kind, `<fieldset><legend>${words}</legend><input type="radio" id="${id}y" name="${name}" value="Yes"><label for="${id}y">Yes</label> <input type="radio" id="${id}n" name="${name}" value="No"><label for="${id}n">No</label></fieldset>`);
    return q(kind, `<fieldset><legend>${words}</legend><label><input type="radio" name="${name}" value="No"> No</label><label><input type="radio" name="${name}" value="Yes"> Yes</label></fieldset>`);
  }
  if (label === "Formation date") {
    const kind = r.pick(["text", "native date", "calendar"]);
    if (kind === "calendar") return q(kind, calendar, true, { formed: v });
    if (kind === "native date") return q(kind, `<p><label for="${id}">${words}</label><input type="date" id="${id}" name="${name}"></p>`, false, { [name]: "2024-03-15" });
  }
  if (label === "Country of origin" || label === "State of formation") {
    const opts = label.startsWith("Country") ? COUNTRIES : STATES, kind = r.pick(["select", "drawn list", "late list", "search list", "datalist"]);
    if (kind === "select") return q(kind, `<p><label for="${id}">${words}</label><select id="${id}" name="${name}"><option value="">Choose</option>${opts.map((x) => `<option>${esc(x)}</option>`).join("")}</select></p>`);
    if (kind === "datalist") return q(kind, `<p><label for="${id}">${words}</label><input id="${id}" name="${name}" list="${id}l"><datalist id="${id}l">${opts.map((x) => `<option value="${esc(x)}">`).join("")}</datalist></p>`);
    return q(kind, drawn(label, name, opts, kind === "late list" ? { delay: 500, body: true } : kind === "search list" ? { search: true } : {}), true);
  }
  const type = label === "Business email" ? "email" : label === "Business phone" ? "tel" : "text";
  const tag = label === "Business activity" && r.chance(0.6) ? `textarea` : "input", at = `${tag === "input" ? ` type="${type}"` : ""} name="${name}"`, end = tag === "textarea" ? "></textarea>" : ">";
  const by = r.pick(["for", "wrap", "aria", "labelledby", "cell", "above", "placeholder", "described", "floating"]);
  const box = (more = "") => `<${tag}${at}${more}${end}`;
  return q(`${tag} named by ${by}`, {
    for: `<p><label for="${id}">${words}</label>${box(` id="${id}"`)}</p>`,
    wrap: `<p><label>${words} ${box()}</label></p>`,
    aria: `<p>${box(` aria-label="${label}"`)}</p>`,
    labelledby: `<p><span id="${id}s">${words}</span>${box(` aria-labelledby="${id}s"`)}</p>`,
    cell: `<table><tr><td>${words}</td><td>${box()}</td></tr></table>`,
    above: `<div class="row"><div>${words}</div><div>${box()}</div></div>`,
    placeholder: `<p>${box(` placeholder="${label}"`)}</p>`,
    described: `<p><label for="${id}">${words}</label>${box(` id="${id}" aria-describedby="${id}h"`)}<small id="${id}h">Exactly as it is on your tax papers.</small></p>`,
    floating: `<div style="position:relative">${box(` id="${id}" placeholder=" "`)}<label for="${id}" style="position:absolute;left:8px;top:2px;pointer-events:none">${words}</label></div>`,
  }[by]!);
}

export type Form = { pages: string[]; frames: Record<string, string>; want: Record<string, string>; labels: string[]; what: string[] };
/** A whole filing from one number. */
export function formOf(seed: number): Form {
  const r = rand(seed), f: Form = { pages: [], frames: {}, want: {}, labels: [], what: [] };
  const ask = r.mix(Object.keys(V)).slice(0, 2 + Math.floor(r.n() * 7)), count = 1 + Math.floor(r.n() * Math.min(3, ask.length));
  let k = 0;
  for (let p = 0; p < count; p++) {
    const qs = ask.filter((_, i) => i % count === p).map((l) => question(r, l, ++k));
    for (const q of qs) { Object.assign(f.want, q.sent); f.labels.push(q.label); f.what.push(`${q.label}: ${q.what}`); }
    const parts = qs.map((q) => q.html), scripted = qs.some((q) => q.script), also = (w: string) => f.what.push(`page ${p + 1}: ${w}`);
    if (r.chance(0.35)) { also("trap box"); parts.splice(Math.floor(r.n() * parts.length), 0, r.pick([`<div style="position:absolute;left:-9999px"><label>Legal name<input name="trap" tabindex="-1" autocomplete="off"></label></div>`, `<div style="opacity:0;height:0;overflow:hidden"><label>Legal name<input name="trap"></label></div>`, `<p style="display:none"><label>Legal name<input name="trap"></label></p>`])); }
    if (r.chance(0.35)) { also("optional box"); parts.push(`<p><label for="fx${p}">Fax number (optional)</label><input id="fx${p}" name="extra"></p>`); }
    let inner = parts.join("\n");
    if (r.chance(0.3) && qs.length > 1) { also("appears after an answer"); const i = parts.lastIndexOf(qs[qs.length - 1].html); inner = `${parts.slice(0, i).join("\n")}<div id="later" hidden>${parts[i]}</div>${parts.slice(i + 1).join("\n")}<script>addEventListener("change",()=>{document.getElementById("later").hidden=false});addEventListener("click",()=>setTimeout(()=>{document.getElementById("later").hidden=false},50));addEventListener("input",()=>{document.getElementById("later").hidden=false})</script>`; }
    const go = r.pick([`<button type="submit">Continue</button>`, `<input type="submit" value="Continue">`, `<button type="submit"><span>Save and</span> <b>continue</b></button>`, `<a href="#" role="button" onclick="(this.closest('form')).requestSubmit();return false">Continue</a>`]);
    const back = r.chance(0.4) ? `<button type="button" onclick="document.body.innerHTML='You went back'">Cancel and start over</button>` : "";
    const wrap = scripted ? r.pick(["plain", "frame", "late"]) : r.pick(["plain", "frame", "component", "late", "sections"]);
    if (wrap !== "plain") also(wrap);
    const formAt = (top: string) => `<form method="post" action="/next/${p + 1}"${top}>${wrap === "sections" ? `<fieldset><legend>Section A</legend>${inner}</fieldset>` : inner}${back}${go}</form>`;
    const head = `<header><a href="#main">Skip to content</a><a href="/">Home</a><a href="/help">Help</a></header><h1>${r.pick(["Business registration", "Permit application", "Apply for a license"])}: step ${p + 1}</h1>`;
    let body = formAt("");
    if (wrap === "frame") { f.frames[`p${p}`] = formAt(` target="_top"`); body = `<iframe src="/frame/p${p}" title="Application" style="width:900px;height:900px;border:0"></iframe>`; }
    if (wrap === "component" && !/<script/.test(body)) body = shadow(`x-page${p}`, body);
    else if (wrap === "component") f.what.pop();
    if (wrap === "late") body = `<div id="root"><p role="progressbar">Loading...</p></div><template id="t">${body}</template><script>setTimeout(()=>{const root=document.getElementById("root"),c=document.getElementById("t").content.cloneNode(true);root.replaceChildren(c);},${500 + Math.floor(r.n() * 1500)})</script>`;
    if (r.chance(0.25)) { also("cookie banner"); body += `<div id="ck" style="position:fixed;inset:auto 0 0 0;height:${r.pick([120, 260])}px;background:#eee;z-index:99">We use cookies to improve this site. <button type="button" onclick="document.getElementById('ck').remove()">${r.pick(["Decline", "Reject all", "Close"])}</button> <button type="button" onclick="document.getElementById('ck').remove()">Accept all</button></div>`; }
    f.pages.push(head + body);
  }
  return f;
}

const servers: Server[] = [];
after(() => { for (const s of servers) { s.closeAllConnections(); s.close(); } });
async function file(seed: number) {
  const f = formOf(seed); let typed: Record<string, string> = {}; const sent: Record<string, string>[] = [];
  const page = (x: string) => `<!doctype html><meta charset="utf-8"><title>Test agency</title><style>input,select,textarea{display:inline-block;min-width:160px}</style><body>${x}</body>`;
  const s = createServer((rq, rs) => {
    rs.setHeader("content-type", "text/html; charset=utf-8");
    let d = ""; rq.on("data", (x) => (d += x)); rq.on("end", () => {
      const m = /^\/(next|frame)\/(\w+)/.exec(rq.url ?? "");
      if (rq.method === "POST" && rq.url === "/final") { sent.push(typed); rs.end(page("<h1>Received</h1><p>Confirmation number: OK-1</p>")); return; }
      if (m?.[1] === "frame") { rs.end(page(f.frames[m[2]] ?? "")); return; }
      if (rq.method === "POST" && m) {
        typed = { ...typed, ...Object.fromEntries(new URLSearchParams(d)) };
        const n = Number(m[2]);
        rs.end(page(f.pages[n] ?? `<h1>Review your application</h1>${Object.entries(typed).map(([k, v]) => `<p>${k}: ${v === "on" ? "Yes" : v === "2024-03-15" ? "03/15/2024" : esc(v)}</p>`).join("")}<form method="post" action="/final"><button type="submit">Submit application</button></form>`)); return;
      }
      typed = {}; rs.end(page(f.pages[0]));
    });
  });
  servers.push(s); await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${(s.address() as { port: number }).port}/`;
  const filing = { id: `gym${seed}`, workspace_id: "w", app_id: "llc", title: b("LLC"), status: "in_progress", channel: "portal", agent_state: "running", agent_log: [], handoff_url: null, submit_clicked_at: null, attempts: 1, confirmation_number: null,
    payload: { official: "test-llc", fields: f.labels.map((l) => ({ label: b(l), value: V[l] })), attachments: [] } } as unknown as Filing;
  const store = new One(filing), t = Date.now();
  const r = await new Worker({ store, model: new Eyes(), open: openBrowser, portalOf: () => "127.0.0.1", startUrl: () => url, dryRun: false, twoKey: 10, maxSteps: 60, maxMs: 90_000, holdMs: 200, pollMs: 50 }).run(store.f)
    .catch((e) => ({ kind: "threw", reason: String(e?.message ?? e).slice(0, 200) }));
  s.closeAllConnections(); s.close();
  const got = sent[0] ?? null, norm = (x: string | undefined) => (x ?? "").replace(/\r\n/g, "\n");
  const wrong = got ? [...new Set([...Object.keys(f.want), ...Object.keys(got)])].filter((k) => norm(got[k]) !== norm(f.want[k])) : [];
  return { f, sent, wrong, ok: sent.length === 1 && !wrong.length, r: r as { kind?: string; reason?: string } | null, log: store.f.agent_log.map((e) => e.en), ms: Date.now() - t };
}
const say = (seed: number, x: Awaited<ReturnType<typeof file>>) => `seed ${seed}: ${x.sent.length ? `sent wrong: ${x.wrong.map((k) => `${k} got "${x.sent[0][k] ?? ""}" want "${x.f.want[k] ?? ""}"`).join("; ")}` : `not filed (${x.r?.kind ?? "stopped"} ${x.r?.reason ?? ""})`}\n   ${x.f.what.join(" | ")}\n   ${x.log.slice(-4).join(" > ")}`;

if (process.env.GYM_ONLY) test("one form", { timeout: 200_000 }, async () => { const n = Number(process.env.GYM_ONLY), x = await file(n); console.log(x.f.pages.join("\n\n-----\n\n"), "\n", JSON.stringify(x.f.frames, null, 1).replace(/\\n/g, "\n"), "\n", say(n, x), "\n", x.log.join("\n")); assert.ok(x.ok); });
else test("the gym: made-up agency forms, filed exactly", { timeout: 3 * 3600_000 }, async () => {
  const from = Number(process.env.GYM_SEED) || 20261223, count = Number(process.env.GYM) || 16;
  const seeds = [...new Set([...PINNED, ...Array.from({ length: count }, (_, i) => from + i)])], bad: string[] = []; let answers = 0, right = 0, false_ = 0, ms = 0, i = 0;
  await Promise.all(Array.from({ length: Number(process.env.GYM_JOBS) || 2 }, async () => { while (i < seeds.length) {
    const n = seeds[i++], x = await file(n); ms += x.ms; answers += Object.keys(x.f.want).length;
    right += x.sent.length ? Object.keys(x.f.want).filter((k) => !x.wrong.includes(k)).length : 0; if (x.sent.length && x.wrong.length) false_++;
    if (!x.ok) { bad.push(say(n, x)); if (process.env.GYM) process.stderr.write(`FAIL ${say(n, x)}\n`); }
  } }));
  process.stderr.write(`GYM ${seeds.length - bad.length} of ${seeds.length} forms filed exactly, ${right} of ${answers} answers, ${false_} filed wrong, ${(ms / seeds.length / 1000).toFixed(1)} s each\n`);
  assert.equal(bad.length, 0, bad.join("\n"));
});
