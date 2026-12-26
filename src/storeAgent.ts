/* The store tools, done by Odelia (Dec 4, the founder: "make it so odelia can use the store tools herself without the
   customer needing to touch"). Each tool on Stores (src/StoreTools.tsx) has a tool of hers in src/live.ts that calls the
   same pure functions the screen calls; what's here is what the screen got from the person and she reads from the
   workspace instead:

     the city a store is in        from its address ("136-20 Roosevelt Ave, Flushing, NY 11354" is "Flushing, NY")
     what a store holds            an approved application for the registry row, or a permit on file with its date, and
                                   the renewal date on the calendar; an application being filed is "in progress"; with
                                   no record at all it's "not on file", never assumed held or missing
     where each place stands       the next thing that needs the owner in it, one line (src/standing.ts, nextIn)

   Pure functions: nothing here talks to a server. Tested in scripts/agent-test.ts ("the store tools, by Odelia"). */

import { B, type Bi } from "./bi";
import type { Application, Deadline, Store, Workspace } from "./model";
import { cityName, stateCode } from "./counties";
import { US_STATE } from "./geo/places";
import { DUE_SOON_DAYS, requiredFor, type Required } from "./plan/existing";
import { carryForward, openRenewal } from "./renewCarry";
import { fmtDay } from "./time";
import { sameName } from "./permitName";
import { STATE_WORD, nextIn, standing, storeState, type Place, type StoreState } from "./standing.ts";

/** "Flushing, NY" from a store's address; "" when the address has no city and state to read. */
export function cityOf(address: string): string {
  // a note after the address ("Main St, Flushing, NY (sample)") isn't part of it
  const parts = address.replace(/\s*\([^)]*\)\s*$/, "").split(",").map(x => x.trim()).filter(Boolean);
  if (parts.length < 2) return "";
  const st = stateCode(parts[parts.length - 1].replace(/\s*\d{5}(-\d{4})?$/, ""));
  const city = cityName(parts[parts.length - 2]);
  return st && city && !/\d/.test(city) ? `${city}, ${st}` : "";
}

const dayNum = (iso: string) => Math.floor(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / 86_400_000);
const between = (from: string, to: string) => dayNum(to) - dayNum(from);
const isDay = (s?: string) => !!s && /^\d{4}-\d{2}-\d{2}/.test(s);

export type HeldKind = "current" | "renews_soon" | "lapsed" | "in_progress" | "not_on_file" | "no_date";
export type Held = { key: string; name: Bi; agency: Bi; kind: HeldKind; date?: string; days?: number; app?: string; status?: string; source: { label: string; url: string }; whole: boolean;
  /** the registry says it renews (a registration that never lapses doesn't, whatever date sits beside it) */
  renews: boolean };
export type StoreCheck = { store: Store; city: string; read: boolean; items: Held[] };

/** One registry row against what the workspace holds for this store. */
function heldOf(ws: Workspace, s: Store, r: Required, today: string): Held {
  const base = { key: r.key, name: r.name, agency: r.agency, source: r.source, whole: r.whole, renews: r.every !== null };
  const mine = new Set(s.apps ?? []);
  const others = new Set((ws.stores ?? []).filter(o => o.id !== s.id).flatMap(o => o.apps ?? []));
  // the business's own row (an EIN) is held once, wherever it sits; a store's row is this store's, or no store's
  // a licence renewed since is the renewal's record, not the first one's
  const renewed = new Set(ws.apps.filter(a => a.renewalOf && a.status === "approved").map(a => a.renewalOf));
  const app = ws.apps.find((a: Application) => !renewed.has(a.id) && (a.official === r.key || a.id === r.key || a.id.endsWith("-" + r.key) || sameName(a.name.en, r.name.en))
    && (r.whole || mine.has(a.id) || !others.has(a.id)));
  const renewal = (id?: string) => ws.deadlines.find((d: Deadline) => d.kind === "renewal" && ((id && d.app === id) || sameName(d.title.en, r.name.en) && d.title.en.includes(s.name.en)))?.date;
  const permit = (s.permits ?? []).find(p => sameName(p.name.en, r.name.en));
  let date: string | undefined;
  if (app && app.status !== "approved") return { ...base, kind: "in_progress", app: app.id, status: app.status };
  if (app) date = renewal(app.id) ?? permit?.expires;
  else if (permit) date = permit.expires;
  else return { ...base, kind: "not_on_file" };
  if (r.every === null) return { ...base, kind: "current", app: app?.id, ...(isDay(date) ? { date } : {}) };
  if (!isDay(date)) return { ...base, kind: "no_date", app: app?.id };
  const days = between(today, date!);
  return { ...base, kind: days < 0 ? "lapsed" : days <= DUE_SOON_DAYS ? "renews_soon" : "current", date, days, app: app?.id };
}

/** What the business does, in its own words, for the registry: the goal it was set up with ("Open a milk tea shop in
 *  Flushing"), what it sells, and its name, which often says it too ("Golden Ox Tea"). The screen asks the owner to
 *  pick one; Odelia reads it here. "" when the workspace says nothing about it. */
export const whatOf = (ws: Workspace) => [ws.goal.en, ...ws.facts.filter(f => /what you sell|business type|line of business|industry|cuisine/i.test(f.label.en)).map(f => f.value.en), ws.business.en]
  .map(x => (x ?? "").trim()).filter(Boolean).join(". ");

/** Every store (or one) against what its city and line of business require, from the workspace's own records. */
export function checkWorkspace(ws: Workspace, today: string, storeId?: string): StoreCheck[] {
  const what = whatOf(ws);
  return (ws.stores ?? []).filter(s => !storeId || s.id === storeId).map(s => {
    const city = cityOf(s.address);
    const required = city ? requiredFor({ id: s.id, city, what, name: s.name.en }) : [];
    return { store: s, city, read: required.length > 0, items: required.map(r => heldOf(ws, s, r, today)) };
  });
}

/* Whether the person asked for what the check finds to be planned too, or only for the check. The model decided this alone
   until 2026-12-24, and once in four nights it added a renewal nobody asked for to "tell me only what needs me" (the
   production probe, docs/FLOW-RUNS.md). Words that ask for work, in the languages people write to her in; a bare yes is
   an answer to her own offer. Anything else is a check: what it found is said, and starting it is theirs to ask for. */
const FIX_WORDS = new RegExp([
  String.raw`\b(renew(?!s\b|al dates?\b|als? (is|are) due)\w*|fix\w*|add|start|begin|plan|handle|prepare|sort (it|them|this|that|these|those|everything) out|take care of|deal with|do (it|them|that|those|everything)|bring \S+( \S+)? (current|up to date))\b`,
  "续(期|上|办)|续展|補辦|补办|办理|辦理|修复|修復|解决|解決|安排|加入|添加|加上|搞定|弄好|准备好|準備好|(?<!需要我|要我|需要|要)[处處]理",
  String.raw`\b(renuev|renov|arregl|añad|agreg|enc[aá]rg|prep[aá]r|soluciona|adicion|cuid[ae]|corrig|résou|renouvel|ajout|occupe|prépar|erneuer|verlänger|hinzu|kümmer|vorbereit|beheb|rinnov|aggiung|occupat|sistem|gia hạn|thêm|xử lý|chuẩn bị)`,
  "更新して|追加|手配|準備して|対応して|갱신해|추가|처리해|준비해",
].join("|"), "iu");
const BARE_YES = /^\s*(yes|yep|yeah|sure|ok(ay)?|go ahead|please( do)?|do it|sounds good|s[ií]|oui|sim|ja|sì|vâng|好(的|呀|啊)?|行|可以|是的?|对|嗯|はい|お願いします|네|예)[\s,.!，。！]*(please|thanks|thank you|谢谢|謝謝)?[\s.!。！]*$/iu;
/** "Which permits renew this quarter?" asks; "can you renew them?" asks for it to be done. */
const QUESTION = /^\s*((which|what|when|where|how|who|why|is|are|do|does|did|has|have)\b|哪|什么|什麼|何时|何時|几时|有没有)[^.!。！]*[?？]\s*$/iu;
export const asksForFixes = (request: string): boolean => /^\s*\/(go|apply)\b/i.test(request) || BARE_YES.test(request) || (FIX_WORDS.test(request) && !QUESTION.test(request));

/** What the check found, planned: an expired license becomes a renewal application on its own store, and a renewal
 *  date that isn't on the calendar is added. Nothing is filed; asking twice adds nothing twice. */
export function planFixes(ws: Workspace, results: StoreCheck[]): { ws: Workspace; added: number; renewals: Bi[]; dates: Bi[] } {
  let n = ws, added = 0;
  const renewals: Bi[] = [], dates: Bi[] = [];
  for (const r of results) for (const h of r.items) {
    const id = `rn-${r.store.id}-${h.key}`.slice(0, 120);
    if (h.kind === "lapsed" && !n.apps.some(a => a.id === id) && !(h.app && openRenewal(n, h.app))) {
      const req = requiredFor({ id: r.store.id, city: r.city, what: whatOf(n) }).find(q => q.key === h.key);
      if (!req) continue;
      // the licence it renews, when it's on file: last time's answers come over (src/renewCarry.ts)
      const old = h.app ? n.apps.find(a => a.id === h.app) : undefined;
      const blank = req.app.fields.map(f => ({ ...f })), c = old ? carryForward(old, blank, { official: req.app.official }) : undefined;
      n = { ...n, apps: [...n.apps, { ...req.app, id, ...(old ? { renewalOf: old.id } : {}), status: "todo", preview: false, critical: true,
        next: B(`Renew: it expired on ${fmtDay(h.date!, "en", true)}`, `续期：已于${fmtDay(h.date!, "zh", true)}过期`), fields: c ? c.fields.map(f => (!f.value.trim() && c.store.get(f.id)) || f) : blank, checklist: req.app.checklist.map(c => ({ ...c })) }],
        stores: (n.stores ?? []).map(st => st.id === r.store.id ? { ...st, apps: [...(st.apps ?? []), id] } : st) };
      added++; renewals.push(h.name);
    }
    if ((h.kind === "renews_soon" || h.kind === "current") && h.renews && h.date && !n.deadlines.some(d => d.kind === "renewal" && d.date === h.date && (d.app === h.app || d.title.en.includes(h.name.en)))) {
      n = { ...n, deadlines: [...n.deadlines, { id: `${id}-${h.date}`.slice(0, 120), date: h.date, kind: "renewal", app: h.app, title: B(`${r.store.name.en}: renew the ${h.name.en}`, `${r.store.name.zh}：续期${h.name.zh}`), agency: h.agency }] };
      added++; dates.push(h.name);
    }
  }
  return { ws: n, added, renewals, dates };
}

export const HELD_WORDS: Record<HeldKind, Bi> = {
  current: B("current", "有效"),
  renews_soon: B(`renews within ${DUE_SOON_DAYS} days`, `${DUE_SOON_DAYS} 天内需续期`),
  lapsed: B("expired", "已过期"),
  in_progress: B("being filed", "办理中"),
  not_on_file: B("not on file", "未存档"),
  no_date: B("renews, date not on file", "需续期，日期未存档"),
};

/** Where the business stands, place by place, as Odelia reports it: each place's stores counted by state, and the one
 *  thing that needs the owner there. With place ("Texas", "Flushing", "China", "CN"), only that place: a country or a
 *  city the map shows, or a US state, which the map doesn't draw but an owner asks about ("how are we doing in
 *  Texas"). null when no store is in that place. */
export function standingReport(ws: Workspace, today: string, place?: string) {
  const row = (p: Place, level: string = p.level) => {
    const next = nextIn(ws, p, today);
    return {
      place: p.name.en, level, stores: p.stores.length,
      by_state: Object.fromEntries(Object.entries(p.n).filter(([, n]) => n).map(([k, n]) => [STATE_WORD[k as StoreState].en, n])),
      ...(next && next.state === "needs" ? { needs_you: next.line.en } : {}),
    };
  };
  const all = standing(ws, today);
  const q = (place ?? "").trim();
  if (!q) return all.map(p => row(p));
  const lc = q.toLowerCase();
  const hit = all.filter(p => p.level !== "world" && (p.name.en.toLowerCase() === lc || p.name.zh === q || (p.level === "country" && (p.cc ?? "").toLowerCase() === lc) || (p.level === "state" && (p.st ?? "").toLowerCase() === lc)));
  if (hit.length) return hit.map(p => row(p));
  const st = stateCode(q.replace(/,?\s*(usa?|united states)$/i, ""));
  const ids = st ? (ws.stores ?? []).filter(s => cityOf(s.address).endsWith(", " + st)).map(s => s.id) : [];
  if (!ids.length) return null;
  const n = { needs: 0, agency: 0, opening: 0, ready: 0 } as Record<StoreState, number>;
  for (const s of ws.stores ?? []) if (ids.includes(s.id)) n[storeState(s, ws, today)]++;
  return [row({ key: "s-US-" + st, level: "state", name: US_STATE[st] ?? B(st, st), cc: "US", st, stores: ids, n })];
}
/** The places where_we_stand can narrow to, for an error that names them. */
export const placeNames = (ws: Workspace, today: string) => standing(ws, today).filter(p => p.level !== "world").map(p => p.name.en);
/* (joined with "; " in errors: a place's name can hold a comma, "San Jose, CA") */
