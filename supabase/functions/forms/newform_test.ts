// The forms function works out a form Placetta never mapped for Odelia's server (newform.js, built from
// src/forms/newForm.ts by npm run build:agent): the bundle loads, its learned model unpacks, and a form's boxes come back
// sorted into what she writes now, what she confirms and what she asks.
import { assert, assertEquals } from "jsr:@std/assert@1";
import { newFormDraft } from "./newform.js";

const box = (where: string, tip: string, y: number, x = 40) => ({ label: tip, kind: "box", where, tip, page: 1, at: [x, y, x + 150, y + 18] });
const spots = [
  box("LegalName", "Legal name of the business", 700),
  box("Mailing", "Mailing address", 660), box("City", "City", 660, 200), box("State", "State", 660, 360), box("Zip", "ZIP code", 660, 520),
  box("Sig", "Signature of applicant", 600),
];
const facts = [{ id: "f1", group: "business", label: { en: "Legal business name", zh: "" }, value: { en: "Sunrise Noodle LLC", zh: "" }, source: { en: "You", zh: "" } }];
const apps = [{ name: { en: "Texas sales tax permit", zh: "德州销售税许可" }, status: "approved", fields: [{ id: "mailing", label: { en: "Mailing address", zh: "" }, value: "PO Box 12, Austin, TX 78701" }] }];

Deno.test("a form never mapped: the legal name and the mailing address from earlier filings, the signature left alone", async () => {
  const out = await newFormDraft(spots, () => undefined, { facts, apps }, "en");
  const all = Object.fromEntries([...out.write_now, ...out.confirm_with_owner.map((b: { box: string; suggested?: string }) => ({ box: b.box, value: b.suggested }))].map((b: { box: string; value?: string }) => [b.box, b.value]));
  assertEquals(all.LegalName, "Sunrise Noodle LLC");
  assertEquals([all.Mailing, all.City, all.State, all.Zip], ["PO Box 12", "Austin", "TX", "78701"]);
  assert(!("Sig" in all), "a signature is never written");
  assert(out.left_blank_on_purpose.some((b: { box: string }) => b.box === "Sig"));
  assertEquals(out.reading.boxes, spots.length);
});
