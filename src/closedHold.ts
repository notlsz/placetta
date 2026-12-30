/* No renewal for a store its app says closed (docs/AUTONOMY.md item 115, 2026-12-27). A store a connected app marks
   closed (Store.closedApp, src/placesClosed.ts) waits on the owner's Still open or Remove it. Until then its renewals
   are held: the monitor starts no renewal job for it (renewalJobs), the 61 to 90 day head start doesn't prepare one
   (src/initiative.ts), and every place that says what happens next (the renewal alerts, the runway) says why it waits,
   so Odelia never prepares or files for a shop that's gone. Still open takes the mark off, and the renewal is in play
   again from that moment: Start it on the runway, or the monitor's next round. Nothing else changes: the store, its
   permits and its deadlines stay as they are, and a renewal already filed or approved is left alone.

   The same mark holds a closed store's staff clocks and inspections (item 147, 2026-12-29): its staff aren't reminded
   of a certificate (the morning, src/initiative.ts; the row says why, src/staffClock.ts clockLine), the team gets no
   task to book its inspection and the owner isn't asked how one went (monitor/inspections.ts), and an inspection's
   reminder says it's held instead of offering a mock inspection (monitor deadlineUpdates). Still open takes them up
   again with the renewals.

   Pure and import-free: the monitor (Deno) and the app both read it. */

type Words = { en: string; zh: string };
type StoreLike = { id?: unknown; apps?: unknown; closedApp?: unknown };

const sourceOf = (s: StoreLike | undefined): string | undefined => {
  const c = s?.closedApp as { source?: unknown } | undefined;
  return c && typeof c.source === "string" && c.source.trim() ? c.source.trim().slice(0, 40) : undefined;
};

/** The app that marks closed the store a renewal belongs to, or undefined when nothing holds it. `store`: the store
 *  whose permit it is; `app`: the application a Deadline renews, which belongs to the store whose apps hold it. */
export function heldBy(stores: unknown, o: { store?: unknown; app?: unknown }): string | undefined {
  const list = (Array.isArray(stores) ? stores : []) as StoreLike[];
  if (typeof o.store === "string") return sourceOf(list.find(s => s?.id === o.store));
  if (typeof o.app === "string" && o.app) return sourceOf(list.find(s => Array.isArray(s?.apps) && (s.apps as unknown[]).includes(o.app)));
  return undefined;
}

/** What a held renewal says, wherever it shows. */
export const heldWords = (source: string): Words => ({
  en: `${source} says this location closed, so Odelia holds the renewal. If it's still open, say so on the store's page and Odelia takes the renewal back up.`,
  zh: `${source} 显示此门店已关闭，Odelia 暂缓续办。如果仍在营业，请在门店页面点“仍在营业”，Odelia 会继续续办。`,
});

/** What a held staff certificate reminder says, on the person's row. */
export const staffHeldWords = (source: string): Words => ({
  en: `${source} says this location closed, so Odelia holds the reminders`,
  zh: `${source} 显示此门店已关闭，Odelia 暂停提醒`,
});

/** What a held inspection says, in its date's reminder. */
export const inspectionHeldWords = (source: string): Words => ({
  en: `${source} says this location closed, so Odelia holds the inspection's booking and prep. If it's still open, say so on the store's page and Odelia takes them back up.`,
  zh: `${source} 显示此门店已关闭，Odelia 暂缓检查的预约和准备。如果仍在营业，请在门店页面点“仍在营业”，Odelia 会继续。`,
});
