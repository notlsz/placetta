// The team's hire dates from QuickBooks Online, read only, so the owner types no hire dates for a food handler card or
// an RBS certificate (src/staffRoster.ts). Square and Toast keep no hire date; QuickBooks' Employee does:
//   HiredDate  Date, optional: "Hire date of the employee."
//   ReleasedDate  Date, optional: "Release date of the employee."
//   Active  "If true, this entity is currently enabled for use by QuickBooks."
//   GET /v3/company/<realmID>/query?query=<selectStatement>
// (read 2026-12-06 on developer.intuit.com/app/developer/qbo/docs/api/accounting/all-entities/employee; the same
// fields are there with and without QuickBooks Payroll, under the accounting scope the connection already holds).
// A date that isn't a real calendar day is left out, never guessed. Free of the database and of Deno.env, so it's
// tested with recorded answers (books_test.ts).

export type BooksPerson = { id: string; name: string; email?: string; hired?: string; released?: string };

type QbEmployee = {
  Id?: unknown; DisplayName?: unknown; GivenName?: unknown; MiddleName?: unknown; FamilyName?: unknown; Active?: unknown;
  PrimaryEmailAddr?: { Address?: unknown }; HiredDate?: unknown; ReleasedDate?: unknown;
};

export const PAGE = 1000;
/** The query for one page of active employees, as QuickBooks' query endpoint takes it. */
export const employeeQuery = (start: number) => `select * from Employee where Active = true STARTPOSITION ${start} MAXRESULTS ${PAGE}`;

/** A QuickBooks Date as YYYY-MM-DD when it is a real calendar day: "2026-11-02", or the same day at midnight. */
export function qbDay(v: unknown): string | undefined {
  const m = String(v ?? "").match(/^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.0+)?(?:Z|[+-]\d{2}:\d{2})?)?$/);
  if (!m) return undefined;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = new Date(Date.UTC(y, mo - 1, d));
  return y >= 1950 && t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? `${m[1]}-${m[2]}-${m[3]}` : undefined;
}

const text = (v: unknown, max: number) => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";

/** The people on one page of QuickBooks' answer: everyone still working (Active, not released on or before today). */
export function booksPeople(page: { QueryResponse?: { Employee?: QbEmployee[] } }, today: string): BooksPerson[] {
  const out: BooksPerson[] = [];
  for (const e of page.QueryResponse?.Employee ?? []) {
    if (!e || e.Active === false) continue;
    const id = text(e.Id, 40), released = qbDay(e.ReleasedDate);
    if (!id || (released && released <= today)) continue;
    const name = text(e.DisplayName, 80) || [e.GivenName, e.MiddleName, e.FamilyName].map(v => text(v, 40)).filter(Boolean).join(" ");
    if (!name) continue;
    const email = text(e.PrimaryEmailAddr?.Address, 120).toLowerCase(), hired = qbDay(e.HiredDate);
    out.push({ id, name, ...(email ? { email } : {}), ...(hired ? { hired } : {}), ...(released ? { released } : {}) });
  }
  return out;
}

/** Every active employee, a page at a time (three pages at most: 3,000 people). */
export async function booksStaff(get: (url: string) => Promise<{ QueryResponse?: { Employee?: QbEmployee[] } }>, base: string, realm: string, today: string): Promise<BooksPerson[]> {
  const out: BooksPerson[] = [];
  for (let start = 1, n = 0; n < 3; n++, start += PAGE) {
    const page = await get(`${base}/v3/company/${realm}/query?query=${encodeURIComponent(employeeQuery(start))}`);
    out.push(...booksPeople(page, today));
    if ((page.QueryResponse?.Employee ?? []).length < PAGE) break;
  }
  return out;
}
