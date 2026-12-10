// deno test _shared/asks_test.ts: what an agency's letter asks for, and which stored paper answers it.
import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { answerAsks, asksIn, namesMore, type Profile, type ProfileDoc } from "./asks.ts";
import { score } from "../../../scripts/eval/agency-asks.ts";

const b = (en: string) => ({ en, zh: en });
const prof = (docs: Partial<ProfileDoc>[], x: Partial<Profile> = {}): Profile => ({ business: "Tea House LLC", facts: [], fields: [], docs: docs.map((d, i) => ({ id: `d${i}`, name: "x.pdf", path: `w/${i}`, ...d })), ...x });
const got = (ask: string, p: Profile, app = "a1") => { const r = answerAsks([ask], p, app).answers[0]; return r ? `${r.doc?.name ?? r.fact?.value}${r.check ? " (look)" : ""}` : null; };

Deno.test("a file is matched on whole words: never a coin laundry for a COI, a first invoice for the IRS, or a release for a lease", () => {
  for (const [ask, name] of [["COI", "Coin laundry.pdf"], ["IRS letter with the EIN", "First draft.pdf"], ["IRS letter with the EIN", "Reinspection.pdf"], ["Copy of the lease", "Release form.pdf"], ["Floor plan", "Business plan.pdf"],
    ["Fire suppression and hood report", "Neighborhood letter.pdf"], ["Sign permit drawings", "Design.pdf"], ["Workers' compensation insurance", "Insurance.pdf"], ["Site plan", "Floor plan.pdf"], ["Floor plan", "Floor plan comments.pdf"], ["Certificate of insurance", "Insurance invoice.pdf"]])
    assertEquals([ask, got(ask, prof([{ name }]))], [ask, null]);
  for (const [ask, name] of [["COI", "COI_2026.pdf"], ["Floor plan", "FloorPlan-A1.pdf"], ["ServSafe certificate", "ServSafe Chen.pdf"], ["Proof of workers' comp", "workers-comp.pdf"], ["A copy of your lease", "Lease_88Grand.pdf"]])
    assertEquals([ask, got(ask, prof([{ name }]))], [ask, name]);
});

Deno.test("one store's lease never answers for another's, the application's own comes first, and two that fit are looked at", () => {
  const stores = [["a1", "a2"], ["b1"]];
  assertEquals(got("the lease", prof([{ name: "Lease B.pdf", app: "b1" }], { stores })), null);
  assertEquals(got("the lease", prof([{ name: "Lease B.pdf", app: "b1" }, { name: "Lease A.pdf", app: "a2" }], { stores })), "Lease A.pdf");
  assertEquals(got("the lease", prof([{ name: "Lease A.pdf", app: "a2" }, { name: "Lease own.pdf", app: "a1" }], { stores })), "Lease own.pdf");
  assertEquals(got("the lease", prof([{ name: "Lease old.pdf", at: "2024-01-01" }, { name: "Lease new.pdf", at: "2026-01-01" }])), "Lease new.pdf (look)");
});

Deno.test("a scan is known by the checklist line it was uploaded for, and a person looks before it goes", () => {
  assertEquals(got("a copy of the lease", prof([{ name: "scan 004.pdf", item: b("Lease agreement") }])), "scan 004.pdf (look)");
});

Deno.test("a revised paper is one added since the application went in, never the one they sent back", () => {
  const submitted = "2026-09-01T00:00:00Z";
  assertEquals(got("a revised floor plan", prof([{ name: "Floor plan.pdf", at: "2026-08-01" }], { submitted })), null);
  assertEquals(got("a revised floor plan", prof([{ name: "Floor plan.pdf", at: "2026-08-01" }, { name: "Floor plan v2.pdf", at: "2026-09-20" }], { submitted })), "Floor plan v2.pdf (look)");
  assertEquals(got("a revised floor plan", prof([{ name: "Floor plan.pdf", at: "2026-08-01" }])), null);
});

Deno.test("what only a person gives stays theirs, and an EIN or a sign permit isn't taken for one", () => {
  const p = prof([{ name: "Health permit.pdf" }, { name: "Lease.pdf" }, { name: "CP 575.pdf" }, { name: "Sign permit.pdf" }]);
  for (const ask of ["The application is not signed by the owner", "Sign and return the attached form", "Notarized affidavit", "Copy of the owner's driver's license", "a voided check", "Health permit application is missing a signature"]) assertEquals([ask, got(ask, p)], [ask, null]);
  assertEquals(got("a copy of the IRS letter showing your Employer Identification Number", p)?.replace(" (look)", ""), "CP 575.pdf");
  assertEquals(got("Sign permit", p), "Sign permit.pdf");
  // a fact never stands in for a paper, nor a one-word label for something else
  const f = prof([], { facts: [{ label: b("Owner"), value: b("Mei Lin") }, { label: b("Address"), value: b("88 Grand Ave") }] });
  for (const ask of ["a letter from the property owner", "a site plan showing the address of each exit"]) assertEquals([ask, got(ask, f)], [ask, null]);
});

Deno.test("a lead-in, a deadline, a thank-you and what already came in aren't asks; papers in one sentence are separate asks", () => {
  assertEquals(asksIn("Hello,\nPlease provide the following:\n1. Lease\n2. Menu\nPlease respond within 30 days or your application will be closed.\nCall me with any questions.\nThank you,\nJo"), ["Lease", "Menu"]);
  assertEquals(asksIn("We need a copy of your lease, a certificate of insurance and your menu.").length, 3);
  assertEquals(asksIn("We have received your lease, thank you. We still need the menu."), ["We still need the menu"]);
  assertEquals(asksIn("Menu ........ yes\nFloor plan ........ NO").length === 0 || asksIn("- Menu ........ yes\n- Floor plan ........ NO").join() === "Floor plan", true);
  assert(namesMore("Please send the lease. Our file shows no menu.", ["send the lease"]));
  assert(!namesMore("Please send the lease. We received your menu.", ["send the lease"]));
});

Deno.test("120 letters in the styles clerks write in: no wrong file, nothing left out, and the owner almost never asked for what's on file", async () => {
  const r = score(JSON.parse(await Deno.readTextFile(new URL("../../../scripts/eval/agency-letters.json", import.meta.url))));
  assertEquals([r.letters, r.wrong, r.dropped], [120, 0, 0], r.notes.join("\n"));
  // before 2026-12-10, of the 74 whose every ask was on file: 2 answered, 56 asked of the owner, 50 wrong files or lines
  assert(r.asked <= 4 && r.answered >= 34, JSON.stringify({ ...r, notes: undefined }));
});

Deno.test("another party's number or paper is never answered with the business's own, and a part of the place is looked at", () => {
  const p = prof([{ name: "Certificate of Insurance 2026.pdf" }, { name: "Seller's Permit.pdf" }], { facts: [{ label: b("Phone"), value: b("(408) 555-0142") }, { label: b("Seats"), value: b("32") },
    { label: b("Square footage"), value: b("1,450 sq ft") }, { label: b("Hours of operation"), value: b("8am to 9pm daily") }, { label: b("Number of employees"), value: b("9") }] });
  for (const ask of ["Please provide the property owner's phone number", "Phone number of your general contractor", "Landlord's contact number", "Emergency contact phone number", "the architect's phone number"])
    assertEquals([ask, got(ask, p)], [ask, null]);
  for (const ask of ["The contractor's certificate of insurance", "Certificate of insurance from your general contractor", "Copy of the landlord's insurance", "the previous tenant's seller's permit"])
    assertEquals([ask, got(ask, p)?.endsWith("(look)")], [ask, true]);
  for (const ask of ["Number of outdoor seats", "Square footage of the kitchen", "Hours of operation for the outdoor patio", "Number of employees per shift"]) assertEquals([ask, got(ask, p)?.endsWith("(look)")], [ask, true]);
  // the business's own still goes on its own
  for (const [ask, v] of [["Business phone number", "(408) 555-0142"], ["Number of seats", "32"], ["Certificate of insurance", "Certificate of Insurance 2026.pdf"], ["Hours of operation", "8am to 9pm daily"]]) assertEquals([ask, got(ask, p)], [ask, v]);
});
