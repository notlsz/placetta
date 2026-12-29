// The rehearsal fleet: Odelia's real worker on every filing's own official page, as far as it goes without sending,
// paying, signing in or making an account. The road test (road.ts) drives seven pages whose questions a person wrote
// down; this one is given only an address (scripts/rehearse-list.mts writes one line per filing in the library) and works
// the page out by the rules alone: she finds the form from the agency's page, puts each approved answer in the box the
// guards let it into, reads every box back, and goes on until the agency's own submit, a sign-in, or a page that only
// comes after the server takes an answer.
//
// Nothing can be sent: every request that isn't a plain read is refused inside the browser (road.ts readsOnly), the
// worker is in dry run, and a page the site's robots.txt closes, or that asks to prove a person is there, is left as it
// is and recorded with that reason. A rehearsal is counted only for what happened on the agency's real page that day.
//
// What it leaves behind is what she learns from: every box no rule could read, in the agency's own words. Filings kept
// back (held(): one in four, by a hash of the filing's id) give their score and nothing else, so what is built from the
// misses is always measured on filings nobody looked at.
//
//   CHROMIUM_PATH=... node --experimental-strip-types src/rehearse.ts --list list.json --out dir [--shard 1/16]
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Browser } from "playwright-core";
import { readingsFor } from "./derive.ts";
import { boxesOf, robotsAllows } from "./formbench.ts";
import { heldBy, isFinal, mustStop, type Control, type PageState } from "./guards.ts";
import type { Model, StepInput, ToolCall } from "./model.ts";
import { pageState } from "./page.ts";
import { launchLocal, readPublic, type Launch } from "./probe.ts";
import { Memory, readsOnly } from "./road.ts";
import { Worker, type Session } from "./run.ts";
import type { Filing, Payload } from "./types.ts";

export type Target = { id: string; url: string; hosts: string[]; title: string; country: string };
/** How far a rehearsal went, or the agency's reason it couldn't:
 *  whole     every page up to the agency's own submit button, every box answered or named as a question for the owner
 *  part      the form's first page or pages: the next one is only drawn once the agency's server takes the answers
 *  sign_in   the form is behind an account   captcha  a check that a person is there   robots  closed to robots
 *  paper     the page leads to a PDF (rehearsed by scripts/rehearse-paper.mts)
 *  info      the agency's page explains the filing and no form was found on it   refused  the site turned the reader away
 *  gone      the agency's own 404   error  it didn't open */
export type Reach = "whole" | "part" | "sign_in" | "captcha" | "robots" | "paper" | "info" | "refused" | "gone" | "error";
export type Miss = { label: string; type: string; hint?: string; options?: string[]; group?: string };
export type Rehearsal = { id: string; reach: Reach; day: string; url: string; boxes: number; filled: number; kept: number; asked: number; pages: number; wrote: string[]; misses: Miss[]; pdf?: string; exam?: (Miss & { put?: string })[]; end: string; ms: number };

/** One filing in four is kept back: scored, and its questions never written down. The hash is of the id alone, so the
 *  same filings stay kept back for good, whatever is added to the library. */
export const held = (id: string): boolean => createHash("sha256").update(`kept back: ${id}`).digest()[0] < 64;

const low = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const words = (s: string) => new Set(low(s).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 3));
const site = (h: string) => { const p = h.toLowerCase().split("."); return (p.length > 2 && (p.at(-1)!.length === 2 && p.at(-2)!.length <= 4) ? p.slice(-3) : p.slice(-2)).join("."); };
/** A site's search, newsletter and language boxes: on every page of it, never the filing's own. */
const CHROME = /\b(search|keyword|newsletter|subscribe|translate|select language|language|site search|helpful|feedback|rate this|satisfied|find what you|what went wrong|improve this page|cookies?|buscar|recherche|cerca|suche|zoeken|pesquisa)\b|αναζητηση|検索|搜索|搜尋|검색/i;
export const formBoxes = (s: PageState): Control[] => boxesOf(s).filter((c) => !CHROME.test(low(`${c.label} ${c.name} ${c.id} ${c.hint ?? ""}`)) && !/captcha/i.test(`${c.name} ${c.id}`));
const APPLY = /\b(apply|application|register|registration|start|begin|online|form|permit|licen[cs]e|file|submit|new|solicit|inscri|registro|demande|formulaire|antrag|anmeldung|domanda|modulo|aanvra|ansok|soknad|hakemus|wniosek)\w*|αιτηση|申請|申请|登録|登記|登记|신청|등록/i;
const START = /\b(apply (now|online|here|for)|start (now|your|the|an?) ?(application|registration|online)?|online application|application form|registration form|download (the |an? )?(form|application)|file online|register (now|online|here)|e-?file|begin (the )?application|solicitar en linea|solicitud en linea|tramite en linea|iniciar (el )?tramite|formulario de solicitud|demande en ligne|formulaire de demande|telecharger le formulaire|online[- ]antrag|antragsformular|online beantragen|domanda online|modulo di domanda|presenta la domanda|aanvraagformulier|online aanvragen|ansok (online|har)|blankett|sok her|ansog|hakemuslomake|wniosek online|zloz wniosek)\b|网上申请|在线办理|網上申請|線上申請|申請書|申请表|申請表|온라인 신청|신청서/i;
const NOT_THERE = /\b(contact|privacy|accessib|sitemap|news|careers|jobs|facebook|twitter|instagram|youtube|linkedin|login|log in|sign in|help|faq|feedback|cookie|terms)\b/i;

/** The link on an agency's page most likely to be this filing's own form: it shares words with the filing's name and says
 *  apply, register or form, on a host the filing's destination names or the agency's own site. */
export function leadsTo(s: PageState, t: Target, seen: Set<string>): string | null {
  const want = words(t.title), here = site(new URL(s.url).hostname);
  let best: { url: string; n: number } | null = null;
  for (const l of s.links) {
    let u: URL; try { u = new URL(l.href, s.url); } catch { continue; }
    if (!/^https?:$/.test(u.protocol) || NOT_THERE.test(l.text)) continue;
    u.hash = ""; if (seen.has(u.href)) continue;
    const ours = t.hosts.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`));
    if (!ours && site(u.hostname) !== here) continue;
    const said = words(l.text), shared = [...want].filter((w) => said.has(w)).length;
    const n = shared * 2 + (APPLY.test(low(l.text)) ? 2 : 0) + (ours && u.hostname !== new URL(s.url).hostname ? 3 : 0) + (/\.pdf($|\?)/i.test(u.href) ? 0 : 0.5);
    // "Apply online", "Download the application form": said on the filing's own page, they are its own without repeating its name
    const plain = START.test(low(l.text)) ? 2 : 0;
    if (shared + plain + (ours && u.hostname !== new URL(s.url).hostname ? 1 : 0) < 1 || n + plain < 4) continue;
    if (!best || n + plain > best.n) best = { url: u.href, n: n + plain };
  }
  return best?.url ?? null;
}

/** The one approved answer the rules put in a box, or null: none fits, or more than one does and she would have to ask. */
export function answerFor(p: Payload, c: Control, page: Control[], url: string): { value: string; field: string } | null {
  const r = readingsFor(p, c, page, url);
  return r.length && new Set(r.map((x) => low(x.value))).size === 1 ? r[0] : null;
}
const choice = (c: Control) => c.type === "radio" || c.type === "checkbox";
const has = (c: Control, v: string) => choice(c) ? !!c.checked : low(heldBy(c)).trim() === low(v).trim();

/** Stands where the model stands, and knows only the rules: each box one approved answer fits, then the page's own next. */
class Rules implements Model {
  calls = 0; p: Payload; tried = new Map<string, number>(); boxes = new Map<string, Control>(); wrote = new Map<string, { want: string; field: string; ok: boolean }>(); pages = new Set<string>(); sends = false; stop = "";
  constructor(p: Payload) { this.p = p; }
  look(s: PageState) {
    const all = formBoxes(s), at = `${s.url.split("#")[0]}|${s.headings[0] ?? ""}`;
    if (all.length) this.pages.add(at);
    for (const c of all) {
      const k = `${at} ${choice(c) && c.group ? c.group : c.selector}`;
      this.boxes.set(k, c);
      const w = this.wrote.get(`${at} ${c.selector}`); if (w) w.ok = has(c, w.want);
    }
    // the agency's own send button: what is here is all this page asks
    if (all.length > 1 && s.buttons.some((b) => isFinal(b.text))) this.sends = true;
  }
  async next(i: StepInput): Promise<ToolCall> {
    this.calls++;
    const s = i.state, all = formBoxes(s), at = `${s.url.split("#")[0]}|${s.headings[0] ?? ""}`;
    const go = (k: string, n = 2) => { const t = (this.tried.get(k) ?? 0) + 1; this.tried.set(k, t); return t <= n; };
    this.look(s);
    for (const c of all) {
      if (choice(c) || c.off) continue;
      const a = answerFor(this.p, c, all, s.url), k = `${at} ${c.selector}`;
      if (!a || has(c, a.value) || !go(k)) continue;
      this.wrote.set(k, { want: a.value, field: a.field, ok: false });
      return c.type === "select" || c.tag === "select" ? { name: "select", input: { selector: c.selector, option: a.value } } : { name: "fill", input: { selector: c.selector, value: a.value } };
    }
    const on = s.buttons.find((b) => !b.off && /^(continue|next( step| page)?|weiter|suivant|siguiente|avanti|seguinte|volgende|næste|neste|nästa|seuraava|dalej|επόμενο|次へ|下一步|다음)$/i.test(b.text.trim()) && go(`${at} ${b.text}`, 1));
    if (on && all.length) return { name: "click", input: { selector: on.selector } };
    if (!all.length && go(`wait ${at}`, 2)) return { name: "wait", input: { ms: 1500 } };
    return { name: "need_person", input: { question: "Rehearsal: nothing more to fill here.", question_zh: "演练到此为止。" } };
  }
}

const bi = (s: string) => ({ en: s, zh: s });
const DENIED = /just a moment|challenge validation|establishing a secure connection|has been blocked|could not be satisfied|security (check|verification)|bot (detection|protection)|unusual traffic|access denied|request (was )?(rejected|blocked)|forbidden|you have been blocked|not authorized to view|error 40[13]|attention required/i;
const DOWN = /^\s*(503|502|service (temporarily )?unavailable|bad gateway|gateway time-?out|under maintenance|scheduled maintenance)/i;
/** A page that only looks things up (a licence search, an address finder): its boxes are nobody's application. */
const LOOKUP = /^(search|find|look ?up|go|clear|reset|advanced search|submit search|suche|suchen|buscar|chercher|rechercher|cerca|sok|sög|søg|zoeken|szukaj|limpiar|cancel)\b|^(查询|搜索|搜尋|検索|검색)/i;
export const looksUp = (s: PageState): boolean => { const b = s.buttons.map((x) => x.text.trim()).filter(Boolean); return /\b(look ?up|search|find a)\b/i.test(`${s.title} ${s.headings[0] ?? ""}`) || (b.length > 0 && b.some((x) => LOOKUP.test(x)) && !b.some((x) => isFinal(x) || /\b(next|continue|apply|start|save|weiter|suivant|siguiente|avanti)\b/i.test(x))); };
const GONE = /\b(404|page not found|page (can(no|')t|could not) be found|no longer (exists|available)|página no encontrada|page introuvable|seite nicht gefunden)\b/i;

/** From the filing's page to its form, three links at most, read only. */
async function findForm(browser: Browser, t: Target): Promise<{ at: string; s: PageState | null; reach?: Reach; end: string; pdf?: string }> {
  const seen = new Set<string>(); let url = t.url, end = "";
  let info: PageState | null = null;
  for (let hop = 0; hop < 4; hop++) {
    seen.add(url);
    if (/\.pdf($|\?)/i.test(url)) return { at: url, s: null, reach: "paper", end: "the agency's own PDF", pdf: url };
    const u = new URL(url), txt = await robots(u);
    if (!robotsAllows(txt, u.pathname + u.search)) return { at: url, s: null, reach: "robots", end: `${u.hostname}'s robots.txt closes this page` };
    let s: PageState;
    try { s = await readPublic(browser, url, [u.hostname, site(u.hostname), ...t.hosts], 1500); }
    catch (e) { const m = e instanceof Error ? e.message.split("\n")[0].slice(0, 140) : "error"; if (/download/i.test(m)) return { at: url, s: null, reach: "paper", end: "the address downloads a file", pdf: url }; if (info) break; return { at: url, s: null, reach: "error", end: m }; }
    const head = `${s.title} ${s.headings[0] ?? ""}`;
    if (DENIED.test(head) || (s.text.length < 600 && DENIED.test(s.text))) return info ? { at: info.url, s: info, reach: "info", end: `its form's site turned the reader away (${u.hostname})` } : { at: url, s, reach: "refused", end: head.slice(0, 120) };
    if (DOWN.test(head)) return info ? { at: info.url, s: info, reach: "info", end: `its form's site was down (${u.hostname})` } : { at: url, s, reach: "error", end: `the site was down: ${head.slice(0, 80)}` };
    if (GONE.test(head)) { if (info) break; return { at: url, s, reach: "gone", end: head.slice(0, 120) }; }
    const stop = mustStop(s);
    if (stop?.reason === "captcha") return { at: s.url, s, reach: "captcha", end: `a check that a person is there (${u.hostname})` };
    if (s.controls.some((c) => c.type === "password") || stop?.reason === "account" || stop?.reason === "identity") return { at: s.url, s, reach: "sign_in", end: `behind an account on ${new URL(s.url).hostname}` };
    if (formBoxes(s).length >= 3 && !looksUp(s)) return { at: url, s, end: "" };
    info ??= s; end = s.title.slice(0, 120);
    const to = leadsTo(s, t, seen);
    if (!to) break;
    url = to;
  }
  return { at: info?.url ?? url, s: info, reach: "info", end };
}
const ROBOTS = new Map<string, Promise<string>>();
const robots = (u: URL) => { const k = u.origin; if (!ROBOTS.has(k)) ROBOTS.set(k, fetch(new URL("/robots.txt", u), { signal: AbortSignal.timeout(12_000) }).then((r) => (r.ok ? r.text() : ""), () => "")); return ROBOTS.get(k)!; };

export async function rehearse(t: Target, p: Payload, launch: Launch = launchLocal): Promise<Rehearsal> {
  const t0 = Date.now(), day = new Date().toISOString().slice(0, 10);
  const done = (reach: Reach, url: string, end: string, o: Partial<Rehearsal> = {}): Rehearsal => ({ id: t.id, reach, day, url, boxes: 0, filled: 0, kept: 0, asked: 0, pages: 0, wrote: [], misses: [], end: end.slice(0, 200), ms: Date.now() - t0, ...o });
  const b = await launch();
  const found = await findForm(b, t).finally(() => b.close().catch(() => undefined));
  if (found.reach) return done(found.reach, found.at, found.end, found.pdf ? { pdf: found.pdf } : {});
  const model = new Rules(p), hostname = new URL(found.at).hostname;
  const filing = { id: `rehearse-${t.id}`, workspace_id: "rehearse", app_id: t.id, title: bi(t.title), status: "in_progress", channel: "portal", agent_state: "running", agent_log: [], handoff_url: null, submit_clicked_at: null, attempts: 1,
    confirmation_number: null, payload: { ...p, official: `rehearse-${t.id}`, attachments: [] } } as unknown as Filing;
  const store = new Memory(filing);
  const open = async (): Promise<Session> => {
    const browser = await launch(), ctx = await browser.newContext({ acceptDownloads: false, serviceWorkers: "block", viewport: { width: 1280, height: 900 } }), page = await ctx.newPage();
    await readsOnly(page, () => undefined);
    return { browser, page, liveUrl: null, provider: "local", close: async () => { await pageState(page).then((s) => model.look(s), () => undefined); await browser.close().catch(() => undefined); } };
  };
  let end = "";
  try {
    const r = await new Worker({ store, model, open, portalOf: () => hostname, startUrl: () => found.at, dryRun: true, twoKey: 10, maxSteps: 60, maxMs: 90_000, holdMs: 100, pollMs: 50 }).run(filing) as { kind?: string; reason?: string } | null;
    end = r?.reason ?? r?.kind ?? store.f.agent_log.at(-1)?.en ?? "";
  } catch (e) { return done("error", found.at, e instanceof Error ? e.message.split("\n")[0] : "error"); }
  const wrote = [...model.wrote.values()], kept = wrote.filter((w) => w.ok).length, all = [...model.boxes.entries()];
  const missed = all.filter(([k]) => !model.wrote.has(k)).map(([, c]) => c), cut = (x: string, n: number) => x.replace(/\s+/g, " ").trim().slice(0, n);
  const said = (c: Control): Miss => ({ label: cut(c.label || c.name || c.id, 140), type: c.type, ...(c.hint ? { hint: cut(c.hint, 80) } : {}), ...(c.group ? { group: cut(c.group, 140) } : {}), ...(c.options ? { options: c.options.slice(0, 6).map((x) => cut(x, 60)) } : {}) });
  const o = { boxes: all.length, filled: wrote.length, kept, asked: missed.length, pages: model.pages.size, wrote: [...new Set(wrote.map((w) => w.field))],
    // a filing kept back leaves its boxes for whoever marks the exam, and no miss for whoever writes the rules
    ...(held(t.id) ? { misses: [], exam: all.slice(0, 40).map(([k, c]) => ({ ...said(c), ...(model.wrote.has(k) ? { put: model.wrote.get(k)!.want } : {}) })) } : { misses: missed.slice(0, 60).map(said) }) };
  return done(all.length ? model.sends ? "whole" : "part" : "error", found.at, end || "the end of what the page shows", o);
}

export function tally(rs: Rehearsal[]) {
  const by: Record<string, number> = {}; for (const r of rs) by[r.reach] = (by[r.reach] ?? 0) + 1;
  const on = rs.filter((r) => r.reach === "whole" || r.reach === "part"), sum = (x: Rehearsal[], k: "boxes" | "filled" | "kept" | "asked") => x.reduce((n, r) => n + r[k], 0);
  const half = (x: Rehearsal[]) => ({ filings: x.length, boxes: sum(x, "boxes"), filled: sum(x, "filled"), kept: sum(x, "kept"), asked: sum(x, "asked") });
  return { targets: rs.length, by, open: half(on.filter((r) => !held(r.id))), kept_back: half(on.filter((r) => held(r.id))) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  const dir = arg("--out") ?? "rehearse-out", [n, of] = (arg("--shard") ?? "1/1").split("/").map(Number);
  const { targets, people } = JSON.parse(readFileSync(arg("--list")!, "utf8")) as { targets: Target[]; people: Record<string, Payload> };
  // whole sites to one shard, so no agency is asked by two machines at once
  const mine = targets.filter((t) => createHash("sha256").update(site(new URL(t.url).hostname)).digest().readUInt32BE(0) % of === n - 1);
  const queues = new Map<string, Target[]>(); for (const t of mine) { const h = site(new URL(t.url).hostname); queues.set(h, [...(queues.get(h) ?? []), t]); }
  const line = [...queues.values()].sort((a, b) => b.length - a.length), out: Rehearsal[] = [], until = Date.now() + Number(arg("--minutes") ?? 35) * 60_000;
  await Promise.all(Array.from({ length: Number(arg("--jobs") ?? 4) }, async () => {
    for (let q = line.shift(); q; q = line.shift()) for (const t of q) {
      if (Date.now() > until) return;
      const r = await Promise.race([rehearse(t, people[t.country] ?? people.US), new Promise<Rehearsal>((ok) => setTimeout(() => ok({ id: t.id, reach: "error", day: new Date().toISOString().slice(0, 10), url: t.url, boxes: 0, filled: 0, kept: 0, asked: 0, pages: 0, wrote: [], misses: [], end: "took over three minutes", ms: 180_000 }), 180_000).unref())])
        .catch((e): Rehearsal => ({ id: t.id, reach: "error", day: new Date().toISOString().slice(0, 10), url: t.url, boxes: 0, filled: 0, kept: 0, asked: 0, pages: 0, wrote: [], misses: [], end: String(e).slice(0, 140), ms: 0 }));
      out.push(r); console.log(`${r.reach.padEnd(8)} ${r.id} ${r.kept}/${r.boxes} ${Math.round(r.ms / 1000)}s ${r.end.slice(0, 80)}`);
      await new Promise((ok) => setTimeout(ok, 800));
    }
  }));
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/rehearse-${n}.json`, JSON.stringify(out));
  console.log(JSON.stringify(tally(out), null, 1));
  process.exit(0);
}
