import type { Bi } from "../model";
import read from "./worldRead.json";
import places from "./worldPlaces.json";

/* What the world map draws that isn't the customer's own: United States embargoes and the wars a public tracker lists.
   Every entry is what a named public source says, read on the date beside it, and the map shows both. Nothing here is
   Placetta's judgment, and none of it is advice: a layer says what the source lists, the card links to it, and the date
   says how old the reading is.

   The lists are read, not kept by hand (2026-12-12; until then they were a copy made on 2026-12-03, and nine days later
   the tracker listed a war the map didn't). scripts/world-read.mjs reads OFAC's program page and the tracker's two war
   pages twice a day (.github/workflows/world-watch.yml) and writes exactly what they say into worldRead.json. What is
   ours is worldPlaces.json: where a war's marker stands, its Chinese name, the countries it is fought in, and which
   three OFAC programs are whole-country embargoes. A war is drawn only when the tracker lists it today and
   worldPlaces.json has a place for it; one the tracker drops stops being drawn with the next reading.

   Not here, on purpose: tariffs. The United States' country rates changed several times in 2025 and 2026 (the IEEPA
   rates, then a Section 122 rate from 2026-02-24, then new schedules in 2026-11) and no single official table was read
   in full on 2026-12-03, so the map draws none rather than a stale one. Live ships and containers aren't here either:
   they come from the workspace's own records (model.ts TradeItem), never from this file. */

export type Sourced = { source: string; url: string; read: string };
export type Embargo = { cc: string; program: Bi; name: string; url: string; updated: string };
export type Conflict = { id: string; name: Bi; type: Bi; status: Bi; worsening: boolean; url: string; lat: number; lng: number; ccs: string[]; lane?: string };

type Program = { name: string; url: string; updated: string };
type Listed = { name: string; url: string; types: string[]; status: string };
type Place = { id: string; zh: string; lat: number; lng: number; ccs: string[]; lane?: string };

const TYPE_ZH: Record<string, string> = { "Interstate War": "国家间战争", "Civil War": "内战", Terrorism: "恐怖主义", "Political Instability": "政治动荡", "Territorial Dispute": "领土争端", "Transnational Terrorism": "跨国恐怖主义", "Sectarian Conflict": "教派冲突", "Criminal Violence": "犯罪暴力" };
const STATUS_ZH: Record<string, string> = { Worsening: "恶化", Unchanging: "无变化", Improving: "好转" };
/** "Civil War", "Terrorism" as one phrase: "Civil war, terrorism". */
const phrase = (types: string[]): Bi => ({ en: types.map((t, i) => (i ? t.toLowerCase() : t[0] + t.slice(1).toLowerCase())).join(", "), zh: types.map(t => TYPE_ZH[t] ?? t).join("、") });

/** Compose the map's lists from a reading and the places. Exported so the tests can give it readings of their own. */
export function compose(r: { embargo: { read: string; programs: Program[] }; conflicts: { read: string; listed: Listed[] } }, p: { embargoes: { cc: string; program: string; en: string; zh: string }[]; conflicts: Record<string, Place> }) {
  const countries: Embargo[] = p.embargoes.flatMap(e => { const on = r.embargo.programs.find(x => x.name === e.program); return on ? [{ cc: e.cc, program: { en: e.en, zh: e.zh }, name: on.name, url: on.url, updated: on.updated }] : []; });
  const items: Conflict[] = r.conflicts.listed.flatMap(c => { const at = p.conflicts[c.name]; return at ? [{ id: at.id, name: { en: c.name, zh: at.zh }, type: phrase(c.types), status: { en: c.status, zh: STATUS_ZH[c.status] ?? c.status }, worsening: c.status === "Worsening", url: c.url, lat: at.lat, lng: at.lng, ccs: at.ccs, ...(at.lane ? { lane: at.lane } : {}) }] : []; });
  return { countries, items, pending: r.conflicts.listed.filter(c => !p.conflicts[c.name]).map(c => c.name) };
}
const made = compose(read, places as { embargoes: { cc: string; program: string; en: string; zh: string }[]; conflicts: Record<string, Place> });

export const EMBARGO: Sourced & { countries: Embargo[]; note: Bi } = {
  source: "OFAC, Sanctions Programs and Country Information", url: "https://ofac.treasury.gov/sanctions-programs-and-country-information", read: read.embargo.read,
  countries: made.countries,
  note: { en: "Comprehensive United States programs only. Regions of Ukraine under Russian control are also embargoed and aren't drawn. Many other countries have sanctions on named people and companies; check the party, not the map.",
    zh: "仅含美国的全面制裁。俄罗斯控制的乌克兰地区同样受禁运，图上未画出。许多其他国家存在针对特定个人和公司的制裁；请核查交易对象，而不是只看地图。" },
};

/* The Council on Foreign Relations' Global Conflict Tracker lists about thirty conflicts by type. Drawn here: the ones
   it types as an interstate war or a civil war, by its own name, types and status. The two it calls a "confrontation"
   (Taiwan, North Korea) are not fighting and are not on those pages. The marker stands about where the fighting is. */
export const CONFLICTS: Sourced & { items: Conflict[]; pending: string[] } = {
  source: "Council on Foreign Relations, Global Conflict Tracker", url: "https://www.cfr.org/global-conflict-tracker", read: read.conflicts.read,
  items: made.items, pending: made.pending,
};
