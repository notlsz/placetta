/* Headquarters' stores as lights on a map: every store it has signed, once, and how far along it is (drawn by src/hq/night.ts, said by src/HqNight.tsx).

   A store is known three ways: headquarters brought it from placetta.com/franchise, or sent its franchisee an invite, or the franchisee joined and shares it. The
   same store goes through all three, so the later one takes the earlier one's place and keeps its name, and the light that was dark is the one that comes on. */
import type { HqRow } from "../hq";

/** out: its franchisee hasn't joined. in: joined, and not open. open: open. */
export type LampState = "out" | "in" | "open";
/** k: how much of what it takes is in hand, 0 to 1. have, of: the same in licenses; 0 of 0 until its plan is there. at: latitude, longitude, or nothing when nobody can tell. */
export type Lamp = { key: string; name: string; at: [number, number] | null; state: LampState; k: number; have: number; of: number; opens: string | null; late: boolean };
export type LampInvite = { label: string | null; used_at: string | null; workspace: string | null; revoked: boolean };

const plain = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
/** "Austin, TX 2" is the second store in Austin, TX. */
export const townOf = (label: string): string => plain(label).replace(/^(.*[^\d\s])\s+\d{1,3}$/, "$1");

export function lampsOf(o: { brought?: { label: string; place: string }[]; invites?: LampInvite[]; rows?: HqRow[]; where: (place: string) => [number, number] | null; zh?: boolean }): Lamp[] {
  const out: Lamp[] = [], said = new Set<string>(), joined = new Map<string, LampInvite[]>();
  const say = (label: string, l: Omit<Lamp, "key" | "name" | "at">, at = o.where(townOf(label))) => { const name = plain(label); if (!name || said.has(name)) return; said.add(name); out.push({ key: `l:${name}`, name, at, ...l }); };
  for (const i of o.invites ?? []) if (i.used_at && i.workspace) joined.set(i.workspace, [...(joined.get(i.workspace) ?? []), i]);
  for (const r of o.rows ?? []) {
    // a franchisee that came by an invite: its first store is the one that invite was for
    const by = joined.get(r.name) ?? [];
    for (const s of Array.isArray(r.stores) ? r.stores : []) {
      const label = plain(by.shift()?.label), own = plain(o.zh ? s.name.zh : s.name.en) || r.name, of = s.current + s.pending, open = s.stage === "open";
      const l = { state: open ? "open" as const : "in" as const, k: open ? 1 : of ? s.current / of : 0, have: s.current, of, opens: open ? null : s.projected_open ?? s.planned_open, late: s.overdue > 0 }, at = o.where(s.address) ?? o.where(label ? townOf(label) : own);
      if (label && !said.has(label)) say(label, l, at); else out.push({ key: `s:${s.id}`, name: own, at, ...l });
    }
  }
  const empty = { k: 0, have: 0, of: 0, opens: null, late: false };
  // joined, and its store isn't there yet
  for (const l of joined.values()) for (const i of l) say(plain(i.label) || plain(i.workspace), { state: "in", ...empty });
  for (const i of o.invites ?? []) if (!i.used_at && !i.revoked) say(plain(i.label), { state: "out", ...empty });
  for (const b of o.brought ?? []) say(b.label, { state: "out", ...empty }, o.where(b.place));
  return out;
}

export type Tally = { n: number; out: number; in: number; open: number; /** how much of everything, everywhere, is in hand */ k: number; /** the next to open, by its own plan */ next: Lamp | null };
export function tally(l: Lamp[]): Tally {
  const c = { out: 0, in: 0, open: 0 }; let k = 0, next: Lamp | null = null; for (const x of l) { c[x.state]++; k += x.k; if (x.state === "in" && x.opens && (!next || x.opens < next.opens!)) next = x; } return { n: l.length, ...c, k: l.length ? k / l.length : 0, next };
}

const RANK: Record<LampState, number> = { out: 0, in: 1, open: 2 };
/** What has come on since headquarters last looked. Nothing the first time, and nothing for a store it hadn't seen. */
export function news(l: Lamp[], seen: Record<string, LampState> | null): Lamp[] { return seen ? l.filter((x) => x.key in seen && RANK[x.state] > (RANK[seen[x.key]] ?? 9)) : []; }
export const seenOf = (l: Lamp[]): Record<string, LampState> => Object.fromEntries(l.slice(0, 600).map((x) => [x.key, x.state]));
