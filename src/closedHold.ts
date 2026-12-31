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
   reminder says it's held instead of offering a mock inspection (monitor deadlineUpdates; a date saved with no
   application is read through its booking, inspectionHeldBy, item 149). Still open takes them up
   again with the renewals.

   A renewal already prepared and up for approval when the mark lands is held too (item 153, 2026-12-31): the card can't
   be approved, filed by a text's yes, Approve all or Autopilot (fileable, src/forms/versions.ts), and no card goes up
   for it (request_filing_approval), until the owner's Still open. Only a renewal is held: a form that closes, surrenders
   or transfers the license renews nothing, and still files.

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

type AppLike = { id?: unknown; renewalOf?: unknown };

/** The app that marks closed the store a renewal application is for (item 153, 2026-12-31): the store whose apps hold
 *  it (startRenewals files it there), else the store of the license it renews, followed back through earlier renewals.
 *  Undefined for an application that renews nothing, so a surrender or a first filing is never held here. */
export function renewalHeldBy(stores: unknown, apps: unknown, app: unknown): string | undefined {
  if (typeof app !== "string" || !app) return undefined;
  const list = (Array.isArray(apps) ? apps : []) as AppLike[];
  let a = list.find(x => x?.id === app);
  if (!a || typeof a.renewalOf !== "string" || !a.renewalOf) return undefined;
  for (let n = 0; a && n < 20; n++) {
    const by = heldBy(stores, { app: a.id });
    if (by) return by;
    const up: unknown = a.renewalOf;
    a = typeof up === "string" && up ? list.find(x => x?.id === up) : undefined;
  }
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

/** The app that marks closed the store an inspection booking's request is for (item 148, 2026-12-30): `app` is the
 *  booking's request application (book-<store>-<inspection>, made by inspection_booking book). A booking started in the
 *  chat, or a card already up when the app marked the store closed, goes neither up for approval nor to the filer. */
export function bookingHeldBy(stores: unknown, bookings: unknown, app: unknown): string | undefined {
  if (typeof app !== "string" || !app) return undefined;
  const b = (Array.isArray(bookings) ? bookings : []).find(x => (x as { app?: unknown })?.app === app) as { store?: unknown } | undefined;
  return b && typeof b.store === "string" ? heldBy(stores, { store: b.store }) : undefined;
}

/** The app that marks closed the store an inspection's date is at (item 149, 2026-12-30). The date (insp-<booking>-<day>,
 *  saved by inspection_booking confirm or result) names its application when the booking had one; a booking by phone,
 *  email or the team has none, nor does an older one, so the booking it came from is read for its store. */
export function inspectionHeldBy(stores: unknown, bookings: unknown, d: { id?: unknown; date?: unknown; app?: unknown }): string | undefined {
  const byApp = heldBy(stores, { app: d.app });
  if (byApp || typeof d.id !== "string" || !d.id.startsWith("insp-")) return byApp;
  const b = (Array.isArray(bookings) ? bookings : []).find(x => {
    const o = x as { id?: unknown; deadline?: unknown } | null;
    return !!o && typeof o.id === "string" && (o.deadline === d.id || d.id === `insp-${o.id}-${String(d.date)}`);
  }) as { store?: unknown } | undefined;
  return b && typeof b.store === "string" ? heldBy(stores, { store: b.store }) : undefined;
}

/** What a held renewal's card says: in the chat, on its approval sheet (item 153). */
export const renewalCardHeldWords = (source: string): Words => ({
  en: `${source} says this location closed, so Odelia holds the renewal and nothing goes to the agency. If it's still open, say so on the store's page and the renewal can be approved again.`,
  zh: `${source} 显示此门店已关闭，Odelia 暂缓续办，不会向机构提交。如果仍在营业，请在门店页面点“仍在营业”，续办即可重新批准。`,
});

/** What a held booking says: in the chat, on its approval card. */
export const bookingHeldWords = (source: string): Words => ({
  en: `${source} says this location closed, so Odelia holds the inspection's booking and nothing goes to the agency. If it's still open, say so on the store's page and Odelia books it.`,
  zh: `${source} 显示此门店已关闭，Odelia 暂缓预约检查，不会向机构提交。如果仍在营业，请在门店页面点“仍在营业”，Odelia 会继续预约。`,
});
