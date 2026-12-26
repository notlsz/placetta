// Shared by the gyms (gym.test.ts, mold.test.ts): made-up agency forms from a number, the small site that serves one, the
// businesses that file it, and a filing carried out by the real Worker. Not a test itself.
import { createServer, type Server } from "node:http";
import { openBrowser } from "../src/main.ts";
import { Worker } from "../src/run.ts";
import type { Model } from "../src/model.ts";
import type { Lexicon } from "../src/mold.ts";
import type { Filing, Skill } from "../src/types.ts";
import { b, calendar, COUNTRIES, drawn, Eyes, mark, One, shadow, STATES, V } from "./handskit.ts";

Object.assign(V, { "Business email": "hello@acmenoodles.com", "Street address": "18 Mott Street, Unit 4B", "City": "Oakland", "ZIP code": "94607", "Number of employees": "12", "Trade name": "Acme & Sons \"Noodle\" Bar" });

export type Rand = { n: () => number; pick: <T>(a: readonly T[]) => T; chance: (p: number) => boolean; mix: <T>(a: readonly T[]) => T[] };
export function rand(seed: number): Rand {
  let a = seed >>> 0;
  const n = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { n, pick: (x) => x[Math.floor(n() * x.length)], chance: (p) => n() < p, mix: (x) => { const y = [...x]; for (let i = y.length - 1; i > 0; i--) { const j = Math.floor(n() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } return y; } };
}
export const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export type Q = { label: string; name: string; html: string; script: boolean; sent: Record<string, string>; what: string };
/** One question, as a random kind of control with a random kind of name. said: the words it asks it in, when the agency
 *  has reworded it. */
export function question(r: Rand, label: string, k: number, vals: Record<string, string> = V, said = label): Q {
  const name = `q${k}`, id = r.chance(0.5) ? `f${k}` : `ctl00_Main_${k}`, v = vals[label];
  const words = said + r.pick(["", "", ":", " *", " (required)"]);
  const q = (what: string, html: string, script = false, sent: Record<string, string> = { [name]: v }): Q => ({ label, name, html, script, sent, what });
  if (label === "Sells alcohol") {
    const kind = r.pick(["radio", "select", "drawn radio", "bare radio"]);
    if (kind === "select") return q(kind, `<p><label for="${id}">${words}</label><select id="${id}" name="${name}"><option value="">Select</option><option>Yes</option><option>No</option></select></p>`);
    if (kind === "drawn radio") return q(kind, `<div role="radiogroup" aria-label="${said}">${mark(`${said}: No`, `${name}n`, "radio")}${mark(`${said}: Yes`, `${name}y`, "radio")}</div>`, true, { [`${name}${v === "Yes" ? "y" : "n"}`]: "on" });
    if (kind === "bare radio") return q(kind, `<fieldset><legend>${words}</legend><input type="radio" id="${id}y" name="${name}" value="Yes"><label for="${id}y">Yes</label> <input type="radio" id="${id}n" name="${name}" value="No"><label for="${id}n">No</label></fieldset>`);
    return q(kind, `<fieldset><legend>${words}</legend><label><input type="radio" name="${name}" value="No"> No</label><label><input type="radio" name="${name}" value="Yes"> Yes</label></fieldset>`);
  }
  if (label === "Formation date") {
    const kind = r.pick(["text", "native date", "calendar"]);
    if (kind === "calendar") return q(kind, calendar, true, { formed: v });
    if (kind === "native date") return q(kind, `<p><label for="${id}">${words}</label><input type="date" id="${id}" name="${name}"></p>`, false, { [name]: `${v.slice(6)}-${v.slice(0, 2)}-${v.slice(3, 5)}` });
  }
  if (label === "Country of origin" || label === "State of formation") {
    const opts = label.startsWith("Country") ? COUNTRIES : STATES, kind = r.pick(["select", "drawn list", "late list", "search list", "datalist"]);
    if (kind === "select") return q(kind, `<p><label for="${id}">${words}</label><select id="${id}" name="${name}"><option value="">Choose</option>${opts.map((x) => `<option>${esc(x)}</option>`).join("")}</select></p>`);
    if (kind === "datalist") return q(kind, `<p><label for="${id}">${words}</label><input id="${id}" name="${name}" list="${id}l"><datalist id="${id}l">${opts.map((x) => `<option value="${esc(x)}">`).join("")}</datalist></p>`);
    return q(kind, drawn(said, name, opts, kind === "late list" ? { delay: 500, body: true } : kind === "search list" ? { search: true } : {}), true);
  }
  const type = label === "Business email" ? "email" : label === "Business phone" ? "tel" : "text";
  const tag = label === "Business activity" && r.chance(0.6) ? `textarea` : "input", at = `${tag === "input" ? ` type="${type}"` : ""} name="${name}"`, end = tag === "textarea" ? "></textarea>" : ">";
  const by = r.pick(["for", "wrap", "aria", "labelledby", "cell", "above", "placeholder", "described", "floating"]);
  const box = (more = "") => `<${tag}${at}${more}${end}`;
  return q(`${tag} named by ${by}`, {
    for: `<p><label for="${id}">${words}</label>${box(` id="${id}"`)}</p>`,
    wrap: `<p><label>${words} ${box()}</label></p>`,
    aria: `<p>${box(` aria-label="${said}"`)}</p>`,
    labelledby: `<p><span id="${id}s">${words}</span>${box(` aria-labelledby="${id}s"`)}</p>`,
    cell: `<table><tr><td>${words}</td><td>${box()}</td></tr></table>`,
    above: `<div class="row"><div>${words}</div><div>${box()}</div></div>`,
    placeholder: `<p>${box(` placeholder="${said}"`)}</p>`,
    described: `<p><label for="${id}">${words}</label>${box(` id="${id}" aria-describedby="${id}h"`)}<small id="${id}h">Exactly as it is on your tax papers.</small></p>`,
    floating: `<div style="position:relative">${box(` id="${id}" placeholder=" "`)}<label for="${id}" style="position:absolute;left:8px;top:2px;pointer-events:none">${words}</label></div>`,
  }[by]!);
}


/** One thing an agency changed on a form since Odelia last filed it. at: which question (from 0, wrapped). */
export type Drift = { kind: "reworded" | "rebuilt" | "renamed" | "added"; at: number; seed: number };
const REWORDED: Record<string, string> = { "Legal name": "Legal name of the business", "Owner name": "Name of owner", "Country of origin": "Origin country", "State of formation": "Formed in (state)", "Formation date": "Date formed",
  "Sells alcohol": "Will alcohol be sold", "Business phone": "Telephone of the business", "Business activity": "What the business does", "Business email": "E-mail", "Street address": "Address of the premises", "City": "City or town", "ZIP code": "Postal code", "Number of employees": "Employees", "Trade name": "Doing business as" };
/** What the business approved, for the words a changed form may ask it in (the stand-in model's reading). */
export const ALIASES = Object.fromEntries(Object.entries(REWORDED).map(([a, b]) => [b.toLowerCase(), a]));
function drifted(d: Drift, q: Q, k: number, count: number, vals: Record<string, string>): Q {
  if ((k - 1) !== d.at % count) return q;
  // the same question, asked in other words, or drawn as another kind of control, or under another name in the page's code
  for (let i = 0; i < 40; i++) {
    const n = question(rand(d.seed + i), q.label, d.kind === "renamed" ? k + 50 : k, vals, d.kind === "reworded" ? REWORDED[q.label] : q.label);
    if (n.script !== q.script || (d.kind === "rebuilt" && n.what === q.what)) continue;
    return { ...n, what: `${n.what} (${d.kind})` };
  }
  return q;
}

/** review: the agency's review page from what was sent to it; without one, a plain list by field name. */
export type Form = { pages: string[]; frames: Record<string, string>; want: Record<string, string>; labels: string[]; what: string[]; review?: (sent: Record<string, string>) => string };
/** A whole filing from one number. */
export function formOf(seed: number, o: { vals?: Record<string, string>; drift?: Drift } = {}): Form {
  const r = rand(seed), f: Form = { pages: [], frames: {}, want: {}, labels: [], what: [] }, vals = o.vals ?? V;
  const ask = r.mix(Object.keys(V)).slice(0, 2 + Math.floor(r.n() * 7)), count = 1 + Math.floor(r.n() * Math.min(3, ask.length));
  let k = 0;
  for (let p = 0; p < count; p++) {
    const qs = ask.filter((_, i) => i % count === p).map((l) => { const q = question(r, l, ++k, vals); return o.drift ? drifted(o.drift, q, k, ask.length, vals) : q; });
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


/** Other businesses that file the same forms: no two answers alike, so an answer carried from one to the next shows. */
export function business(n: number): Record<string, string> {
  const r = rand(7000 + n), two = (x: number) => String(x).padStart(2, "0"), who = r.pick(["Ana Luísa Ferreira", "José Núñez", "Mei Chen", "Oluwaseun Ade", "Priya Raman", "Tomás O'Neill", "Yuki Tanaka", "Zoë Martin"]);
  const word = r.pick(["Blue Heron", "Casa Mañana", "Dragon Well", "Golden Hour", "Kinfolk", "Lucky Panda", "North Pier", "Saffron & Salt"]), kind = r.pick(["Bakery", "Tea House", "Trading", "Kitchen", "Foods"]);
  return { "Legal name": `${word} ${kind} ${r.pick(["LLC", "Inc.", "Corp."])}`, "Owner name": who, "Country of origin": r.pick(COUNTRIES), "State of formation": r.pick(STATES), "Formation date": `${two(1 + Math.floor(r.n() * 12))}/${two(13 + Math.floor(r.n() * 15))}/${2015 + Math.floor(r.n() * 11)}`,
    "Sells alcohol": n % 2 ? "No" : "Yes", "Business phone": `(${200 + Math.floor(r.n() * 700)}) 555-0${100 + Math.floor(r.n() * 99)}`, "Business activity": r.pick(["Tea shop", "Bakery", "Food importer", "Grocery", "Furniture showroom"]),
    "Business email": `office@${word.toLowerCase().normalize("NFKD").replace(/[^a-z]/g, "")}.com`, "Street address": `${10 + Math.floor(r.n() * 9000)} ${r.pick(["Main Street", "Castro Street", "Geary Blvd", "El Camino Real"])}`, "City": r.pick(["San Jose", "Fremont", "Queens", "Houston", "Irvine"]),
    "ZIP code": String(10001 + Math.floor(r.n() * 89000)), "Number of employees": String(2 + Math.floor(r.n() * 90)), "Trade name": `${word} ${r.pick(["Express", "& Co.", "No. 8"])}` };
}

/** What Odelia has learned so far, kept between filings as the database keeps it (agent_skills, shared by every business). */
export class Shelf { skill: Skill | null = null; failed = 0; held: string[][] = []; }
export class Kept extends One {
  shelf: Shelf;
  constructor(f: Filing, shelf: Shelf) { super(f); this.shelf = shelf; }
  // through JSON, as the database gives it back
  override async skill() { return this.shelf.skill ? JSON.parse(JSON.stringify(this.shelf.skill)) as Skill : null; }
  override async saveSkill(s: Skill) { this.shelf.skill = JSON.parse(JSON.stringify(s)); }
  override async skillFailed() { this.shelf.failed++; return { disabled: false }; }
  async holdSkill(s: Skill, why: string[]) { this.shelf.held.push(why); this.shelf.skill = { ...s, enabled: false }; }
}

const servers: Server[] = [];
export const closeAll = () => { for (const s of servers.splice(0)) { s.closeAllConnections(); s.close(); } };
export type Filed = Awaited<ReturnType<typeof fileForm>>;
/** One business files one form. store: what Odelia has learned so far; model: the stand-in (Eyes, one control a step). */
export async function fileForm(f: Form, o: { vals?: Record<string, string>; id?: string; model?: Model; shelf?: Shelf; lexicon?: Lexicon; open?: typeof openBrowser; holdMs?: number; seen?: (store: { f: Filing }) => void } = {}) {
  const vals = o.vals ?? V; let typed: Record<string, string> = {}; const sent: Record<string, string>[] = [];
  const page = (x: string) => `<!doctype html><meta charset="utf-8"><title>Test agency</title><style>input,select,textarea{display:inline-block;min-width:160px}</style><body>${x}</body>`;
  const s = createServer((rq, rs) => {
    rs.setHeader("content-type", "text/html; charset=utf-8");
    let d = ""; rq.on("data", (x) => (d += x)); rq.on("end", () => {
      const m = /^\/(next|frame)\/(\w+)/.exec(rq.url ?? "");
      if (rq.url?.startsWith("/redraw/")) { setTimeout(() => rs.end("ok"), Math.min(3000, Number(rq.url.slice(8)) || 0)); return; }   // the server's own time to answer a postback
      if (rq.method === "POST" && rq.url === "/final") { sent.push(typed); rs.end(page("<h1>Received</h1><p>Confirmation number: OK-1</p>")); return; }
      if (m?.[1] === "frame") { rs.end(page(f.frames[m[2]] ?? "")); return; }
      if (rq.method === "POST" && m) {
        typed = { ...typed, ...Object.fromEntries(new URLSearchParams(d)) };
        const n = Number(m[2]);
        rs.end(page(f.pages[n] ?? `<h1>Review your application</h1>${f.review ? f.review(typed) : Object.entries(typed).map(([k, v]) => `<p>${k}: ${v === "on" ? (/^q\d+n$/.test(k) ? "No" : "Yes") : /^\d{4}-\d\d-\d\d$/.test(v) ? `${v.slice(5, 7)}/${v.slice(8)}/${v.slice(0, 4)}` : esc(v)}</p>`).join("")}<form method="post" action="/final"><button type="submit">Submit application</button></form>`)); return;
      }
      typed = {}; rs.end(page(f.pages[0]));
    });
  });
  servers.push(s); await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${(s.address() as { port: number }).port}/`;
  const filing = { id: o.id ?? "gym", workspace_id: "w", app_id: "llc", title: b("LLC"), status: "in_progress", channel: "portal", agent_state: "running", agent_log: [], handoff_url: null, submit_clicked_at: null, attempts: 1, confirmation_number: null,
    payload: { official: "test-llc", fields: f.labels.map((l) => ({ label: b(l), value: vals[l] })), attachments: [] } } as unknown as Filing;
  const store = o.shelf ? new Kept(filing, o.shelf) : new One(filing), model = o.model ?? new Eyes(vals, ALIASES), t = Date.now(); o.seen?.(store);
  const r = await new Worker({ store, model, open: o.open ?? openBrowser, portalOf: () => "127.0.0.1", startUrl: () => url, ...(o.lexicon ? { lexiconOf: () => o.lexicon! } : {}), dryRun: false, twoKey: 10, maxSteps: 60, maxMs: 90_000, holdMs: o.holdMs ?? 200, pollMs: 50 }).run(store.f)
    .catch((e) => ({ kind: "threw", reason: String(e?.message ?? e).slice(0, 200) }));
  s.closeAllConnections(); s.close();
  const got = sent[0] ?? null, norm = (x: string | undefined) => (x ?? "").replace(/\r\n/g, "\n");
  const wrong = got ? [...new Set([...Object.keys(f.want), ...Object.keys(got)])].filter((k) => norm(got[k]) !== norm(f.want[k])) : [];
  return { f, store, calls: model.calls, sent, wrong, ok: sent.length === 1 && !wrong.length, r: r as { kind?: string; reason?: string } | null, log: store.f.agent_log.map((e) => e.en), ms: Date.now() - t };
}
