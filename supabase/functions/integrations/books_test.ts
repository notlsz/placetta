// Run: deno test -A supabase/functions/integrations/books_test.ts
// The team's hire dates from QuickBooks Online's Employee, against answers shaped like its documented response.
import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { booksPeople, booksStaff, employeeQuery, PAGE, qbDay } from "./books.ts";

const today = "2026-12-06";

Deno.test("QuickBooks dates: a real calendar day, or nothing", () => {
  assertEquals(qbDay("2026-11-02"), "2026-11-02");
  assertEquals(qbDay("2026-11-02T00:00:00-08:00"), "2026-11-02");
  assertEquals(qbDay("2026-02-30"), undefined);
  assertEquals(qbDay("11/02/2026"), undefined);
  assertEquals(qbDay("2026-11-02T15:30:00Z"), undefined, "a time that could fall on another day is not a hire date");
  assertEquals(qbDay(""), undefined);
  assertEquals(qbDay(20261102), undefined);
});

Deno.test("QuickBooks employees: name, email and hire date of everyone still working", () => {
  const people = booksPeople({ QueryResponse: { Employee: [
    { Id: "55", DisplayName: "Emily Platt", GivenName: "Emily", FamilyName: "Platt", Active: true, HiredDate: "2026-11-20", PrimaryEmailAddr: { Address: "Emily@Example.com" } },
    { Id: "56", GivenName: "Diego", FamilyName: "Ruiz", Active: true, HiredDate: "2026-02-30" },
    { Id: "57", DisplayName: "Gone Already", Active: true, HiredDate: "2024-01-01", ReleasedDate: "2026-10-01" },
    { Id: "58", DisplayName: "Leaving Soon", Active: true, HiredDate: "2025-01-01", ReleasedDate: "2026-12-31" },
    { Id: "59", DisplayName: "Inactive", Active: false, HiredDate: "2025-01-01" },
    { Id: "", DisplayName: "No Id" },
  ] } }, today);
  assertEquals(people, [
    { id: "55", name: "Emily Platt", email: "emily@example.com", hired: "2026-11-20" },
    { id: "56", name: "Diego Ruiz" },
    { id: "58", name: "Leaving Soon", hired: "2025-01-01", released: "2026-12-31" },
  ]);
});

Deno.test("QuickBooks employees: the documented query, paged until a short page", async () => {
  const urls: string[] = [];
  const full = Array.from({ length: PAGE }, (_, i) => ({ Id: String(i + 1), DisplayName: `Person ${i + 1}`, Active: true }));
  const out = await booksStaff(async (u) => { urls.push(u); return { QueryResponse: { Employee: urls.length === 1 ? full : [{ Id: "x", DisplayName: "Last One", Active: true, HiredDate: "2026-12-01" }] } }; }, "https://quickbooks.api.intuit.com", "123", today);
  assertEquals(urls.length, 2);
  assert(urls[0].startsWith("https://quickbooks.api.intuit.com/v3/company/123/query?query="));
  assertEquals(decodeURIComponent(urls[0].split("query=")[1]), employeeQuery(1));
  assertEquals(decodeURIComponent(urls[1].split("query=")[1]), employeeQuery(PAGE + 1));
  assertEquals(out.length, PAGE + 1);
  assertEquals(out.at(-1), { id: "x", name: "Last One", hired: "2026-12-01" });
});
