// npm run test:rfp: the proposal room's arithmetic (src/rfp/kit.ts). What a request asks for is found on the page it names,
// no sentence that obliges somebody drops in silence, and nothing a draft says about Placetta stands without a source.
import { claims, clean, covered, docxPages, duties, factsIn, gap, loose, weigh, needs, pageOfQuote, requestNumbers, sentences, slices, words, xlsxPages } from "../src/rfp/kit";
import { proposalDocx } from "../src/rfp/word";
import { xlsx } from "../src/xlsx";
import { strFromU8, unzipSync } from "fflate";
let bad = 0; const ok = (c: unknown, name: string, got?: unknown) => { console.log(`${c ? "ok  " : "FAIL"} ${name}`); if (!c) { bad++; if (got !== undefined) console.log("     ", JSON.stringify(got).slice(0, 600)); } };

const pages = ["CITY OF EXAMPLE\nRequest for Proposals 26-01\nTable of contents ............ 2", "2.1 The Proposer shall provide three (3) refer-\nences from the last five years, each with a\nphone number. Proposals must not exceed 20 pages.\n• Offerors must be licensed in the State.\n• The City will pay within 30 days.", "Late proposals will be rejected. The City “may” cancel."];
ok(pageOfQuote(pages, "shall provide three (3) references from the last five years", 2) === 2, "a quote broken over lines and a hyphen is found on its page");
ok(pageOfQuote(pages, "The City may cancel", 2) === 3, "and on the right page when the wrong one was named");
ok(pageOfQuote(pages, "shall provide a certificate of insurance", 2) === 0, "words that are on no page are found nowhere");
const s2 = sentences(pages[1]); ok(s2.some(s => s.startsWith("2.1 The Proposer shall provide three (3) references")) && s2.includes("Proposals must not exceed 20 pages."), "a page's sentences, joined and split", s2);
const d = duties(pages[1]); ok(d.length === 3 && !d.some(x => /pay within/.test(x)), "the sentences that oblige somebody", d);
ok(covered(d[0], ["provide three (3) references"]) && !covered(d[0], ["not exceed 20 pages"]), "a noted sentence is covered, another isn't");
ok(slices([{ letter: "A", pages: Array.from({ length: 20 }, () => "x".repeat(3000)) }, { letter: "B", pages: ["", "y".repeat(50)] }]).map(s => `${s.letter}${s.from}-${s.to}`).join(" ") === "A1-6 A7-12 A13-18 A19-20 B1-2", "whole pages, a few at a time, never two files in one reading");

const facts = new Map([[1, "Placetta charges $149 for each new license, when the agency approves it."], [2, "Placetta Inc. runs placetta.com."]]), req = requestNumbers(pages);
const L = (b: string, p: string[] = []) => loose(b, facts, req, p).map(x => x.why);
ok(!L("We charge $149 for each new license [F1].").length, "a figure its fact holds stands");
ok(L("We charge $99 for each new license [F1].").length === 1, "a figure its fact doesn't hold doesn't");
ok(L("We have served over 400 clients.").length === 1 && L("Our clients trust us.").length === 1 && L("We are SOC 2 certified.").length === 1 && L("Our team has decades of experience.").length === 1, "a past, a client, a certificate or a standing with no fact doesn't");
ok(L("We are headquartered in Palo Alto [F9].").length === 1, "nor one that cites a fact that isn't there");
ok(!L("We keep the proposal inside 20 pages and give 3 references.").length, "a figure the request itself gives may be said back");
ok(L("We answer within 2 days.").length === 1 && !L("We answer within 2 days.", ["We answer within 2 days."]).length, "a promise's figure is let through once it is listed as a promise");
ok(!L("[[NEED: how many of the 400 clients may be named]]").length, "a gap's own words claim nothing");
ok(!L("### 4. Schedule\n| Week 1 | Kickoff |\n|---|---|\n1. We meet the City in week 1.").length, "headings, table rules and counted weeks claim nothing", L("### 4. Schedule\n| Week 1 | Kickoff |\n|---|---|\n1. We meet the City in week 1."));
// the first real drafts lost their schedules to this rule (2026-12-29): a plan, a date, a layout or an honest lack is no claim
for (const x of ["| 1 | State business registration | Amount on the agency's page | State agency |", "| Week 1, by March 19 | Kickoff: project lead | Plan and list of business types to cover first |", "The RFP gives no signing date, so March 15 is our assumption, after the interviews in the week of February 22.",
  "| Test the list | Our reviewer with City staff | 20 sample businesses before launch | Each list beside the staff's own |", "Both sit outside the 12-page limit, as Section 5 of the RFP allows.", "| Attachment B: Certification of Non-Collusion and Debarment | Signed by the person authorized to bind Placetta |", "| 3.7 | WCAG 2.1 Level AA testing and fixes |",
  "We have no past clients to name for this work.", "Placetta has no SOC 2 report today.", "We propose controls that follow NIST 800-53 Moderate.", "| Severity 1 | Work stopped | We would answer within 30 minutes |"]) ok(!L(x).length, `left standing: ${x.slice(0, 60)}`, L(x).join("; "));
for (const x of ["We answered 98% of forms right last year.", "| Accuracy on typed forms | 98.7% |", "Extraction accuracy is 98.7 percent on typed forms.", "Placetta is SOC 2 compliant.", "We meet ISO 27001.", "Our clients include three cities.", "Our fixed price is $48,000 for the first year.", "We will charge $48,000 for the first year.", "We built the permit portal for Reno.", "We have worked in this field since 2016."]) ok(L(x).length === 1, `caught: ${x}`);
ok(loose("| City of Reno | 2024 | 45,000 residents |", facts, req, [], true).length === 1 && !loose("| City of Reno | 2024 | 45,000 residents |", facts, req).length, "among references, a row with figures nobody gave is a made-up one");
ok(weigh("We will train staff for 9 hours. We file permits [F2].", facts, req).ahead.length === 1 && !weigh("We file permits [F2].", facts, req).ahead.length, "a figure we offer is put on the list to accept");
const b1 = "We file permits [F2]. We have served 400 clients. We start on time.", g1 = gap(b1, loose(b1, facts, req));
ok(/We file permits \[F2\]\. \[\[NEED: proof for this, or cut it: “We have served 400 clients\.”\]\] We start on time\./.test(g1) && !loose(g1, facts, req).length, "what has no source becomes a gap, and the rest stays as written", g1);
const t1 = "| Client | Year |\n|---|---|\n| We served Acme, our client | 1999 |", g2 = gap(t1, loose(t1, facts, req)); ok(/\[\[NEED: proof for this row/.test(g2) && !loose(g2, facts, req).length, "a table's row too", g2);
ok(needs(g1).length === 1 && factsIn("x [F1, F2] y [F3]").join() === "1,2,3" && clean("We file [F2]. Yes [F1, F2].") === "We file. Yes.", "the marks are read, and gone from what the buyer sees");
ok(words("We file permits [F2]. [[NEED: a thing we lack]] Yes.") === 4, "words count what the buyer reads");
ok(claims("One [F1]. Two. [[NEED: a. B c.]] Three.").length === 4, "a gap is never cut in two", claims("One [F1]. Two. [[NEED: a. B c.]] Three."));

const doc = proposalDocx({ title: "Permit services & more", buyer: "City of Example", number: "26-01", parts: [{ heading: "Approach", body: "We **file** <permits> [F2].\n\n### Steps\n- One\n- Two\n\n1. First\n2. Second\n\n| Week | What |\n|---|---|\n| 1 | Kickoff |\n\n[[NEED: two references]]" }], checklist: [{ n: 1, say: "Give references", where: "A p. 2", part: "Approach", answered: "partly" }] });
const z = unzipSync(doc), x = strFromU8(z["word/document.xml"]);
ok(Object.keys(z).includes("[Content_Types].xml") && x.includes("&lt;permits&gt;") && !x.includes("[F2]") && !x.includes("**") && /w:highlight w:val="yellow"/.test(x) && x.includes("two references"), "the Word file: marks gone, gaps lit", x.slice(0, 300));
ok((x.match(/<w:tbl>/g) ?? []).length === 2 && /w:numId w:val="1"/.test(x) && /w:pStyle w:val="Heading2"/.test(x), "with real tables, lists and headings");
const back = docxPages(doc, unzipSync); ok(back.join("\n").includes("Permit services & more") && back.join("\n").includes("1 | Kickoff"), "and a Word request is read back into words", back[0]?.slice(0, 200));
ok(xlsxPages(xlsx([{ name: "Prices", cols: [{ title: "Item", width: 20 }, { title: "Price", width: 10 }], rows: [["Visa", 12]] }]), unzipSync)[0] === "Sheet: Prices\nItem | Price\nVisa | 12", "a price sheet too", xlsxPages(xlsx([{ name: "Prices", cols: [{ title: "Item", width: 20 }], rows: [["Visa"]] }]), unzipSync));
console.log(bad ? `${bad} failed` : "all passed"); process.exit(bad ? 1 : 0);
