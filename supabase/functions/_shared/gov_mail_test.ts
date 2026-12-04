// deno test supabase/functions/_shared/gov_mail_test.ts
import { assert, assertEquals } from "jsr:@std/assert@1";
import { agencyList, docKind, docLinks, fileName, fileType, gmailQuery, isGovernment, nextWindow, senderDomain, sniffOk } from "./gov_mail.ts";

Deno.test("a government's sender: its own name space, or an agency domain the destinations name; never a look-alike", () => {
  for (const d of ["irs.gov", "sos.ca.gov", "bizfileonline.sos.ca.gov", "corp.delaware.gov", "wyo.gov", "cr.gov.hk", "ird.gov.hk", "dsedt.gov.mo", "amr.sz.gov.cn",
    "scjgj.sh.gov.cn", "companieshouse.gov.uk", "sat.gob.mx", "nta.go.jp", "cra-arc.gc.ca", "impots.gouv.fr", "acra.gov.sg", "sos.state.ny.us", "bund.de"]) {
    assert(isGovernment(d), d);
  }
  for (const d of ["gov.hk.example.com", "irs-gov.com", "govdocs.net", "mygov.co", "sunbiz.org", "registeredagent.com", "ab.us", "go.ai", "x.go.ai"]) assert(!isGovernment(d), d);
  // Florida's Division of Corporations writes from sunbiz.org: a government's because its destination names it
  assert(isGovernment("sunbiz.org", ["sunbiz.org"]));
  assert(isGovernment("efile.sunbiz.org", ["sunbiz.org"]));
  assert(!isGovernment("notsunbiz.org", ["sunbiz.org"]));
  assertEquals(senderDomain('"CA Secretary of State" <noreply@sos.ca.gov>'), "sos.ca.gov");
  assertEquals(agencyList(["www.sunbiz.org", "aca-prod.accela.com", "govdelivery.com", "sos.ca.gov"]), ["sunbiz.org", "sos.ca.gov"]);
});

Deno.test("what a government's file is: from its name, then the subject, then the text, in the agencies' languages", () => {
  assertEquals(docKind("Certificate of Formation.pdf", ""), "formation");
  assertEquals(docKind("filed.pdf", "Articles of Organization filed: ACME LLC"), "formation");
  assertEquals(docKind("CP575.pdf", ""), "ein");
  assertEquals(docKind("scan.pdf", "Your seller's permit"), "tax");
  assertEquals(docKind("营业执照.pdf", ""), "formation");
  assertEquals(docKind("NNC1.pdf", ""), "formation");
  assertEquals(docKind("公司註冊證明書.pdf", ""), "formation");
  assertEquals(docKind("x.pdf", "Notice of deficiency: Articles of Organization"), "notice", "a notice about the articles is a notice");
  assertEquals(docKind("x.pdf", "Statement of Information due"), "report");
  assertEquals(docKind("receipt-123.pdf", ""), "receipt");
  assertEquals(docKind("x.pdf", "Hello"), "other");
});

Deno.test("only documents are saved: the bucket's types, named the way they are, real files, no logos", () => {
  assertEquals(fileType("cert.pdf", "application/pdf", 90_000), "application/pdf");
  assertEquals(fileType("cert.pdf", "application/octet-stream", 90_000), "application/pdf", "a generic type is read from the name");
  assertEquals(fileType("cert.exe", "application/octet-stream", 90_000), null);
  assertEquals(fileType("cert.html", "text/html", 9000), null);
  assertEquals(fileType("logo.png", "image/png", 4000), null, "a logo");
  assertEquals(fileType("scan.png", "image/png", 400_000), "image/png");
  assertEquals(fileType("invite.ics", "text/calendar", 2000), null);
  assertEquals(fileType("smime.p7s", "application/pkcs7-signature", 3000), null);
  assertEquals(fileType("cert.pdf", "image/png", 90_000), null, "a type that disagrees with the name");
  assertEquals(fileType("big.pdf", "application/pdf", 40 * 1024 * 1024), null);
  assert(sniffOk("application/pdf", new TextEncoder().encode("%PDF-1.7\n")));
  assert(!sniffOk("application/pdf", new TextEncoder().encode("<html>")));
  assertEquals(fileName("attachment.pdf", "formation", "2026-12-04", "application/pdf"), "Formation papers 2026-12-04.pdf");
  assertEquals(fileName("ACME LLC - Certificate.pdf", "formation", "2026-12-04", "application/pdf"), "ACME LLC - Certificate.pdf");
});

Deno.test("links followed: https, a government host, a document path; never anywhere else", () => {
  const text = `Download: https://bizfileonline.sos.ca.gov/api/report/GetImageByNum/123 and https://evil.example.com/cert.pdf
    and http://sos.ca.gov/x.pdf and https://user:pw@sos.ca.gov/x.pdf and https://www.sos.ca.gov/about and https://efile.sunbiz.org/doc/abc.pdf.`;
  assertEquals(docLinks(text, null, ["sunbiz.org"]), ["https://bizfileonline.sos.ca.gov/api/report/GetImageByNum/123", "https://efile.sunbiz.org/doc/abc.pdf"]);
  assertEquals(docLinks("", `<a href="https://cr.gov.hk/download?doc=1&amp;t=2">x</a>`), ["https://cr.gov.hk/download?doc=1&t=2"]);
});

Deno.test("the sweep reads two years back, a window at a time, and Gmail is asked only for government senders", () => {
  const now = Date.parse("2026-12-04T12:00:00Z");
  const w = nextWindow("2026-11-01T00:00:00Z", now);
  assertEquals(new Date(w.to).toISOString(), "2026-11-16T00:00:00.000Z");
  assert(!w.done);
  assert(nextWindow("2026-11-25T00:00:00Z", now).done);
  const q = gmailQuery(Date.parse("2026-11-01T00:00:00Z"), Date.parse("2026-11-16T00:00:00Z"), ["sunbiz.org"]);
  assert(q.startsWith(`after:${Date.parse("2026-11-01T00:00:00Z") / 1000} before:${Date.parse("2026-11-16T00:00:00Z") / 1000} {from:.gov `), q);
  assert(q.includes("from:sunbiz.org}"));
});
