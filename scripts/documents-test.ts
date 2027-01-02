/* npm run test:documents: the files Placetta makes itself, held to what a person opening them expects.

   - The PDF engine (src/pdfDoc.ts): real text, links, Chinese from the site's own font slices, pages that turn.
   - The license report as a PDF (src/reportPdf.ts) and as a workbook (src/xlsx.ts, src/report.ts reportSheets).
   - The Autopilot signing record as a PDF (src/signingPdf.ts), and that the sentence the app shows beside the box is
     the sentence the database keeps on the record (migration 20261203090000_signing_records.sql). */

import fs from "node:fs";
import { unzipSync, strFromU8 } from "fflate";
import { PDFDocument } from "pdf-lib";
import { SAMPLE } from "../src/model";
import type { Workspace } from "../src/model";
import { buildReport, reportFigures, reportLede, reportName, reportSheets } from "../src/report";
import { reportPdf } from "../src/reportPdf";
import { Paper, PdfFontsUnavailable } from "../src/pdfDoc";
import { colName, dateSerial, xlsx } from "../src/xlsx";
import { recordPdf } from "../src/signingPdf";
import { recordSections, recordText, type SigningRecord } from "../src/signingRecord";
import { AUTOPILOT_AUTHORIZES, AUTOPILOT_STATEMENT } from "../src/autopilot";
import { storageName } from "../src/storageKey";
import { KINDS, MAX_BYTES, baseName, cleanName, extOf, readAsk, refusal, typeFor } from "../src/upload";

let failed = 0, passed = 0;
const eq = (a: unknown, b: unknown, what: string) => ok(JSON.stringify(a) === JSON.stringify(b), what, a);
const ok = (cond: unknown, what: string, got?: unknown) => { if (cond) passed++; else { failed++; console.error("  FAIL " + what, got === undefined ? "" : JSON.stringify(got)?.slice(0, 400)); } };
const section = (s: string) => console.log("\n" + s);
const files = async (n: string) => new Uint8Array(fs.readFileSync("site/fonts/pdf/" + n));
const OUT = process.env.DOC_OUT;   // set it to keep the files and look at them
const keep = (name: string, bytes: Uint8Array) => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(`${OUT}/${name}`, bytes); } };
/** The text a reader could select: every string a page's content stream shows, decoded through pdf.js. */
async function pdfText(bytes: Uint8Array): Promise<{ text: string; pages: number; links: string[] }> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({ data: bytes.slice(), useSystemFonts: false, disableFontFace: true, verbosity: 0 }).promise;
  let text = ""; const links: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    text += (await page.getTextContent()).items.map(x => ("str" in x ? x.str : "")).join(" ") + "\n";
    for (const a of await page.getAnnotations()) if (a.url) links.push(a.url);
  }
  return { text: text.replace(/\s+/g, " "), pages: doc.numPages, links };
}
const squash = (s: string) => s.replace(/\s+/g, "");
const TODAY = "2026-12-03";
const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

/* ------------------------------- the engine ------------------------------- */
section("PDF engine");
{
  const ZH = "快哉填写并在您批准后提交，机构费用由您直接支付。未经您批准，不会提交、付款或发送任何内容。";
  const p = await Paper.open({ title: "T", text: "Hello 你好 圣何塞市 執照 Tōkyō → done 第行" + ZH, files });
  const lines = p.lines("The quick brown fox jumps over the lazy dog and keeps running until the line has to turn", 10, 120);
  ok(lines.length > 2 && lines.every(l => l.w <= 120.01), "Latin text wraps inside its width", lines.map(l => l.w));
  const zh = p.lines(ZH, 10, 100);
  ok(zh.length > 2 && zh.every(l => l.w <= 110), "Chinese wraps character by character", zh.map(l => l.w));
  ok(zh.every(l => !/^[，。、；：！？]/.test(l.segs[0]?.t ?? "")), "a line never starts with closing punctuation", zh.map(l => l.segs[0]?.t));
  const long = p.lines("ab12".repeat(40), 9, 150);
  ok(long.length > 1 && long.every(l => l.w <= 150.01), "a word wider than the line (a seal, a URL) is split", long.length);
  ok(p.lines("one  two", 10, 500)[0].segs.map(s => s.t).join("") === "one two", "runs of spaces collapse");
  ok(p.width("你好", 10) > 15 && p.width("→", 10) > 0 && p.width("ō", 10) > 0, "Chinese, an arrow and a macron all have a font");
  p.text("Open the agency's page", { x: 56, y: 100, w: 300, size: 10, link: "https://www.irs.gov/ein" });
  p.text("javascript", { x: 56, y: 120, w: 300, size: 10, link: "javascript:alert(1)" });
  for (let i = 0; i < 80; i++) { p.need(20); p.text(`Row ${i} 第 ${i} 行`, { x: 56, y: p.y, w: 300, size: 10 }); p.y += 20; }
  const bytes = await p.save((pp, n, of) => pp.text(`${n} / ${of}`, { x: 56, y: pp.H - 40, w: 500, size: 8, align: "right" }));
  const t = await pdfText(bytes);
  ok(t.pages >= 3 && p.pageCount === t.pages, "the page turns when the text reaches the bottom", t.pages);
  ok(t.text.includes("Row 79") && squash(t.text).includes("第79行") && t.text.includes(`1 / ${t.pages}`), "every row is there as text, Chinese too, with page numbers");
  ok(t.links.length === 1 && t.links[0] === "https://www.irs.gov/ein", "a link opens its https address, and nothing else is ever a link", t.links);
  let threw: unknown = null;
  // a character whose slice nothing above has loaded
  try { await Paper.open({ title: "T", text: "齉龘", files: async n => { if (n !== "index.json") throw new Error("offline"); return files(n); } }); } catch (e) { threw = e; }
  ok(threw instanceof PdfFontsUnavailable, "when the Chinese font can't be fetched it says so, never a page with holes", String(threw));
  const plain = await Paper.open({ title: "T", text: "Only English here", files: async () => { throw new Error("should not fetch"); } });
  ok((await plain.save()).length > 500, "an English document fetches no font at all");
}

/* ------------------------------- the license report ------------------------------- */
section("License report: PDF");
const ws: Workspace = clone(SAMPLE);
const r = buildReport(ws, TODAY);
for (const lang of ["en", "zh", "both"] as const) {
  const bytes = await reportPdf(r, lang, files);
  keep(`report-${lang}.pdf`, bytes);
  const t = await pdfText(bytes), flat = squash(t.text);
  ok(bytes.length < 400_000, `${lang}: a small file`, bytes.length);
  const names = r.rows.map(x => (lang === "zh" ? x.name.zh || x.name.en : x.name.en));
  ok(names.every(n => flat.includes(squash(n))), `${lang}: every license is named`, names.filter(n => !flat.includes(squash(n))));
  if (lang === "both") ok(r.rows.every(x => !x.name.zh || flat.includes(squash(x.name.zh))), "both: and in Chinese beside the English");
  const withSrc = r.rows.filter(x => x.source?.url && /^https?:/.test(x.source.url));
  const href = (u: string) => { try { return new URL(u).href; } catch { return u; } };
  ok(withSrc.length > 0 && withSrc.every(x => t.links.map(href).includes(href(x.source!.url))), `${lang}: every official page is a link that opens`, withSrc.filter(x => !t.links.map(href).includes(href(x.source!.url))).map(x => x.source!.url));
  ok(new RegExp(`1 / ${t.pages}`).test(t.text) && t.pages >= 1, `${lang}: pages are numbered`, t.pages);
  ok(!/\bundefined\b|\bNaN\b|\[object/.test(t.text), `${lang}: nothing unformatted leaks onto the page`);
  ok(flat.includes(String(r.counts.total)) && flat.includes(squash(lang === "zh" ? "已批准" : "Approved")), `${lang}: the counts lead`);
  const meta = await PDFDocument.load(bytes);
  ok((meta.getTitle() ?? "").includes(lang === "zh" ? r.business.zh : r.business.en) && meta.getAuthor() === "Placetta", `${lang}: the file says what it is`, meta.getTitle());
}
{
  // a store with many licenses runs to more pages, and no row is cut in half (a row is drawn whole or on the next page)
  const big: Workspace = clone(SAMPLE);
  big.apps = Array.from({ length: 9 }, (_, i) => big.apps.map(a => ({ ...a, id: `${a.id}-${i}`, name: { en: `${a.name.en} ${i + 1}`, zh: `${a.name.zh} ${i + 1}` } }))).flat();
  for (const s of big.stores ?? []) s.apps = [];
  const rb = buildReport(big, TODAY), t = await pdfText(await reportPdf(rb, "en", files));
  ok(t.pages >= 4 && rb.rows.every(x => squash(t.text).includes(squash(x.name.en))), "a long report turns pages and keeps every row", { pages: t.pages, rows: rb.rows.length });
  const none: Workspace = { ...clone(SAMPLE), apps: [], deadlines: [], stores: [] };
  const t0 = await pdfText(await reportPdf(buildReport(none, TODAY), "en", files));
  ok(t0.pages === 1 && /Nothing renews in the next 90 days/.test(t0.text), "an empty business still gets a clean page");
}

section("License report: a white sheet, the bare minimum on it. Nothing ruled, no license boxed, one progress bar");
{
  const css = fs.readFileSync("src/report.css", "utf8"), tsx = fs.readFileSync("src/LicenseReport.tsx", "utf8"), pdf = fs.readFileSync("src/reportPdf.ts", "utf8");
  ok(!/border(-top|-bottom|-block)?\s*:/.test(css) && !/<hr\b/.test(tsx), "the screen draws no rule and no <hr>: space does the dividing");
  const rule = (sel: string) => new RegExp(sel.replace(/[.]/g, "\\.") + " \\{([^}]*)\\}").exec(css)?.[1] ?? "";
  ok([".lr-sum", ".lr-row", ".lr-list", ".lr-lv"].every(k => rule(k) && !/background|box-shadow|border-radius/.test(rule(k))), "the summary, a section and a license have no panel and no card behind them", [".lr-sum", ".lr-row"].map(rule));
  ok(/className="lr-prog" role="img"/.test(tsx) && /\.lr-prog \{[^}]*height: 6px/.test(css) && /flexGrow: r\.counts\.approved/.test(tsx), "the one drawn thing is the progress bar: approved, filed and to do in proportion, read out to a screen reader");
  ok(!/p\.rule\(/.test(pdf) && !/fill: (CARD|PANEL)/.test(pdf) && /p\.bar\(bx, p\.y, bw, 5,/.test(pdf), "the PDF is the same paper: no rule, no box behind a license, the same bar");
  // Dec 17: the one solid block is the cover, on the screen and in the PDF, and both put a license on one line
  ok(/\.lr-paper \{[^}]*background: #FFFFFF/.test(css) && !/\.lr-cover \{[^}]*background/.test(css) && !/fill: COVER/.test(pdf), "the report is a white sheet, on the screen and in the PDF, with no block on it");
  ok(/grid-template-areas: "main chip fee"/.test(css) && /chip\(c\.chip\[0\], c\.chip\[1\], chipX,/.test(pdf), "a license is one line across on both: its words, its badge in a column of its own, the fee");
  ok(/reportFigures\(r\)/.test(tsx) && /reportFigures\(r\)/.test(pdf), "the screen and the PDF lead with the same four numbers, from one place");
  const figs = reportFigures(r), lede = reportLede(r);
  eq(figs.map(f => f.label.en), ["Approved", "Filed", "To do", "Agency fees to pay"], "approved, filed, to do, and the fees left");
  ok(figs.slice(0, 3).reduce((s, f) => s + Number(f.value), 0) === r.counts.total && /^\$[\d,]+(\.\d\d)?$/.test(figs[3].value), "the three counts add up to every license, and the fee is money", figs.map(f => f.value));
  ok(lede.every(x => x.en && x.zh && !x.en.includes(figs[3].value)) && lede.some(x => /renew/i.test(x.en)), "the sentence under them says only what they don't: fees an agency hasn't set, and what renews", lede.map(x => x.en));
}

section("License report: spreadsheet");
{
  ok(colName(0) === "A" && colName(25) === "Z" && colName(26) === "AA" && colName(51) === "AZ" && colName(52) === "BA", "column letters");
  ok(dateSerial("1900-03-01") === 61 && dateSerial("2026-12-03") === 46359 && dateSerial("nope") === null, "dates are spreadsheet dates", dateSerial("2026-12-03"));
  for (const lang of ["en", "zh", "both"] as const) {
    const sheets = reportSheets(r, lang), bytes = xlsx(sheets, { title: "Report", created: "2026-12-03T00:00:00Z" });
    keep(`report-${lang}.xlsx`, bytes);
    const z = unzipSync(bytes), has = (f: string) => f in z, read = (f: string) => strFromU8(z[f]);
    ok(bytes[0] === 0x50 && bytes[1] === 0x4b && ["[Content_Types].xml", "_rels/.rels", "xl/workbook.xml", "xl/_rels/workbook.xml.rels", "xl/styles.xml", "xl/worksheets/sheet1.xml", "xl/worksheets/sheet2.xml", "xl/worksheets/sheet3.xml"].every(has),
      `${lang}: a real .xlsx with its three sheets`, Object.keys(z));
    const wb = read("xl/workbook.xml"), s2 = read("xl/worksheets/sheet2.xml");
    ok((wb.match(/<sheet /g) ?? []).length === 3 && wb.includes(lang === "zh" ? 'name="概要"' : 'name="Summary'), `${lang}: the sheets are named`, wb.slice(0, 300));
    ok((s2.match(/<row /g) ?? []).length === r.rows.length + 1, `${lang}: one row a license under the header`, (s2.match(/<row /g) ?? []).length);
    ok(s2.includes('<pane ySplit="1"') && s2.includes("<autoFilter"), `${lang}: the header stays put and every column filters`);
    const paid = r.rows.find(x => x.feeKnown > 0)!;
    ok(new RegExp(`s="3"><v>${paid.feeKnown}</v>`).test(s2), `${lang}: a fee is a number that adds up, not text`, paid.feeKnown);
    ok(/s="4"><v>4\d{4}<\/v>/.test(s2) || !r.rows.some(x => x.nextRenewal || x.expires || x.approved?.on || x.source?.checked), `${lang}: a date is a date`);
    const rels = has("xl/worksheets/_rels/sheet2.xml.rels") ? read("xl/worksheets/_rels/sheet2.xml.rels") : "";
    const src = r.rows.find(x => x.source?.url)!;
    ok(rels.includes(`Target="${src.source!.url.replace(/&/g, "&amp;")}"`) && rels.includes('TargetMode="External"') && s2.includes("<hyperlinks>"), `${lang}: the official page is a link`);
    for (const f of Object.keys(z).filter(k => /\.(xml|rels)$/.test(k))) {
      const x = read(f);
      // well formed enough for Excel: every tag closes, no bare ampersand or control character
      const open = (x.match(/<[A-Za-z][^>]*[^/]>|<[A-Za-z]>/g) ?? []).filter(t => !t.startsWith("<?")).length, close = (x.match(/<\/[^>]+>/g) ?? []).length;
      ok(open === close && !/&(?!amp;|lt;|gt;|quot;|#)/.test(x) && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x), `${lang}: ${f} is well formed`, { open, close });
    }
    if (lang !== "en") ok(s2.includes(r.rows[0].name.zh), `${lang}: Chinese is in it`);
  }
  const odd = xlsx([{ name: "A/B: [x]*?", cols: [{ title: "T & <t>", width: 10 }], rows: [["a & b <c> \"d\" \u0001", { v: "x", link: "javascript:alert(1)" }, { v: "=1+1" }, null, undefined, ""]] }, { name: "a/b: [x]*?", cols: [], rows: [] }]);
  const zo = unzipSync(odd), wbo = strFromU8(zo["xl/workbook.xml"]), so = strFromU8(zo["xl/worksheets/sheet1.xml"]);
  ok(/name="A B   x[^"]*"/.test(wbo) && (wbo.match(/name="/g) ?? []).length === 2 && new Set(wbo.match(/name="[^"]*"/g)!.map(s => s.toLowerCase())).size === 2, "sheet names are made legal and unique", wbo);
  ok(so.includes("a &amp; b &lt;c&gt; &quot;d&quot; ") && !so.includes("\u0001") && !("xl/worksheets/_rels/sheet1.xml.rels" in zo), "text is escaped, and only an https address becomes a link");
  ok(so.includes('t="inlineStr"><is><t xml:space="preserve">=1+1</t>'), "a cell that starts with = is text, never a formula");
  ok(reportName(r, "xlsx").endsWith(`-licenses-${TODAY}.xlsx`) && reportName(r, "pdf").endsWith(".pdf"), "the file names say what, whose and when", reportName(r, "xlsx"));
}

/* ------------------------------- the signing record ------------------------------- */
section("Signing record");
{
  const sql = fs.readFileSync("supabase/migrations/20261203090000_signing_records.sql", "utf8").replace(/''/g, "'");
  ok(sql.includes(`'${AUTOPILOT_STATEMENT.en}'`) && sql.includes(`'${AUTOPILOT_STATEMENT.zh}'`), "the sentence beside the box is the sentence the database keeps, in both languages");
  ok(sql.includes(`'${AUTOPILOT_AUTHORIZES.en}'`) && sql.includes(`'${AUTOPILOT_AUTHORIZES.zh}'`), "and so is what the sheet says they authorize");
  const sheet = fs.readFileSync("src/AutopilotSettings.tsx", "utf8");
  ok(sheet.includes("{b(AUTOPILOT_STATEMENT)}") && sheet.includes("{b(AUTOPILOT_AUTHORIZES)}") && !sheet.includes("I've read and agree"), "the sheet shows those words from the one place they're written");
  const s: SigningRecord = { id: "7d0b1c1e-52aa-4c1b-9d55-3f2a8a1b77c1", kind: "autopilot_signed", workspace_id: "w", business: "Moonleaf Tea 月叶茶", grant_id: "g", user_id: "u", email: "mei@moonleaf.com",
    email_verified_at: "2026-11-20T18:02:11.000000Z", signer_name: "Mei Lin 林美", signer_title: "Managing Member", at: "2026-12-03T05:01:30.123456Z", ip: "198.51.100.7", user_agent: "Mozilla/5.0 (Macintosh) Chrome/131",
    document: "Placetta Filing Authorization, Autopilot section (placetta.com/authorization#autopilot)", version: "2026-10-29", statement: AUTOPILOT_STATEMENT.en, prev_seal: "9f".repeat(32), seal: "ab12".repeat(16),
    account: { role: "owner", signed_in_by: [{ method: "otp" }], last_sign_in_at: "2026-12-03T04:40:00.000000Z" },
    terms: { authorization: AUTOPILOT_AUTHORIZES.en, scope: { stores: ["s1"], agencies: ["City of San José"], forms: ["sj-sign"] }, cap_per_filing: 500, cap_monthly: 2000, expires_at: "2027-12-03T05:01:30.000000Z" },
    signature: { kind: "typed", sha256: "cd".repeat(32) },
    client: { lang: "en", opened_at: "2026-12-03T04:58:02.000Z", box_ticked_at: "2026-12-03T05:01:10.000Z", pressed_at: "2026-12-03T05:01:29.800Z", pressed_by_person: true, box_changes: 1, button: "Sign and turn on", stores: ["Moonleaf Tea, San José"], filings: ["Sign permit"] } };
  const all: SigningRecord[] = [s, { ...s, id: "r2", kind: "receipt_sent", at: "2026-12-03T05:01:33.000000Z", terms: { delivered: true }, client: {} },
    { ...s, id: "r3", kind: "autopilot_revoked", email: "jun@moonleaf.com", signer_name: null, at: "2026-12-20T17:11:03.000000Z", ip: "203.0.113.9", terms: { why: "revoked in Settings" }, client: {} }];
  const check = { found: true, intact: true, chained: true };
  const sec = recordSections(all, check, false), get = (k: string) => sec.flatMap(x => x.rows).find(x => x.k.en === k)?.v ?? "";
  ok(get("Name") === "Mei Lin 林美, Managing Member" && get("Account email").startsWith("mei@moonleaf.com (verified Nov 20, 2026") && get("Role in the business") === "Owner" && get("IP address") === "198.51.100.7", "who signed, on which verified account, as an owner, from where");
  ok(get("Signed in with") === "a one-time code sent to their email" && get("Signed at") === "Dec 3, 2026, 05:01:30 UTC", "how they were signed in, and the database's time in UTC", get("Signed at"));
  ok(get("The box they ticked") === AUTOPILOT_STATEMENT.en && get("Version") === "2026-10-29" && get("Agency fee caps") === "$500 a filing, $2,000 a month", "what they agreed to and the caps");
  ok(get("Stores") === "Moonleaf Tea, San José" && get("Agencies") === "City of San José", "the names they saw, or the scope's own when the screen sent none");
  ok(get("Ticked the box").startsWith("Dec 3, 2026, 05:01:10") && get('Pressed "Sign and turn on"').endsWith("by a person (not a script)"), "each step with its time, and that a person pressed Sign");
  ok(get("Copy emailed to").startsWith("mei@moonleaf.com") && get("Turned off").startsWith("jun@moonleaf.com") && get("Turned off").includes("203.0.113.9"), "what followed: the emailed copy, and who turned it off");
  ok(get("Seal (SHA-256)") === s.seal && get("Checked just now").startsWith("The record matches its seal"), "the seal, checked");
  ok(recordSections(all, { found: true, intact: false, chained: true }, false).flatMap(x => x.rows).some(x => x.v.startsWith("The record does not match its seal")), "a record that no longer matches its seal says so");
  ok(recordText(all, check, true).includes("封印") && recordText(all, check, false).includes(s.seal), "the same record as plain text, when a PDF can't be made");
  for (const zh of [false, true]) {
    const bytes = await recordPdf(all, check, zh, files);
    keep(`signing-record-${zh ? "zh" : "en"}.pdf`, bytes);
    const t = await pdfText(bytes), flat = squash(t.text);
    ok(flat.includes(s.seal) && flat.includes(s.id) && flat.includes(squash("Mei Lin 林美")) && flat.includes("198.51.100.7") && flat.includes(squash(AUTOPILOT_STATEMENT.en)), `${zh ? "zh" : "en"}: the PDF carries the signer, the IP, the sentence, the record and its seal`);
    ok(flat.includes(zh ? "签署记录" : "Signingrecord") && new RegExp(`1 / ${t.pages}`).test(t.text), `${zh ? "zh" : "en"}: titled and numbered`);
  }
}

/* Uploads (2026-12-03): a file named in Chinese could not be uploaded to Documents ("Invalid key"), and a Chinese
   PDF dropped on Business facts was read as having no words. Two causes, each held here. */
section("uploads: a file's name never reaches the storage key as anything but ASCII");
{
  const { storageName } = await import("../src/storageKey");
  // Supabase Storage's own rule for a key (storage-api, isValidKey): ASCII word characters and these marks only
  const supabaseTakes = (k: string) => /^(\w|\/|!|-|\.|\*|'|\(|\)| |&|\$|@|=|;|:|\+|,|\?)*$/.test(k) && !/[^\x00-\x7f]/.test(k);
  const names = ["Placetta-客户介绍-v101.pdf", "营业执照.pdf", "合同.pdf", "報告（最終版）.PDF", "résumé final.pdf", "Lease (signed) v2.pdf", "Form SS-4, filled, version 4.pdf", "😀.png", "ملف.pdf", "領収書　２０２６.jpeg",
    "noext", ".hidden", "", "   ", "a/b\\c.pdf", "../../etc/passwd", "x".repeat(400) + ".pdf", "файл.docx", "name.with.dots.tar.gz", "weird.ext!@#", "tab\tname\n.pdf"];
  const bad = names.filter(n => { const k = storageName(n); return !/^[A-Za-z0-9._-]+$/.test(k) || !supabaseTakes(`ws/uuid/${k}`) || !k.length || k.length > 100 || /^[._-]/.test(k) || k.includes(".."); });
  ok(!bad.length, "every name becomes a key the storage takes: ASCII letters, digits, dot, dash and underscore, 1 to 100 long", bad.map(n => [n, storageName(n)]));
  const k = storageName("Placetta-客户介绍-v101.pdf");
  ok(/^Placetta-.*v101.*\.pdf$/.test(k), "the name from the founder's phone keeps its ASCII and its extension", k);
  ok(storageName("lease.pdf") === "lease.pdf" && storageName("Form_SS-4.v2.PDF") === "Form_SS-4.v2.pdf", "a plain ASCII name is kept as it is, extension lowered");
  ok(storageName("营业执照.pdf") !== storageName("合同.pdf") && storageName("合同.pdf") === storageName("合同.pdf"), "two Chinese names are two keys, and the same name is the same key", [storageName("营业执照.pdf"), storageName("合同.pdf")]);
  ok(storageName("résumé.pdf").startsWith("resume") && storageName("报告.docx").endsWith(".docx") && storageName("😀.png").endsWith(".png"), "accents are folded, and the extension survives a name with no ASCII in it");
  // no upload anywhere builds its key with a rule of its own that lets Chinese through (the old safeName did, on purpose)
  const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === "node_modules" ? [] : walk(`${d}/${e.name}`)) : /\.(ts|tsx)$/.test(e.name) ? [`${d}/${e.name}`] : []);
  const uploaders = [...walk("src"), ...walk("supabase/functions")].filter(f => /\.storage\s*\.from\([^)]*\)\s*\.upload\(/.test(fs.readFileSync(f, "utf8")));
  const loose = uploaders.filter(f => /一-鿿|\\u3400-\\u9fff|\\p\{L\}|\\p\{Script/.test(fs.readFileSync(f, "utf8").split("\n").filter(l => /path\b|safeName|safeFileName|storageName/.test(l) && /replace\(/.test(l)).join("\n")));
  ok(uploaders.length >= 6 && !loose.length, "no file that uploads keeps non-ASCII characters in a key", loose);
  const api = fs.readFileSync("src/cloud/api.ts", "utf8");
  ok(!/throw err\("upload", up\.error\.message\)/.test(api) && /uploadFailed\(file\.name, up\.error\.message\)/.test(api), "a refused upload is told in plain words, never as the storage's raw answer with the key in it");
}
section("uploads: a Chinese PDF that names a standard character map is read");
{
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const bytes = new Uint8Array(fs.readFileSync("scripts/fixtures/cjk-standard-cmap.pdf")), root = "node_modules/pdfjs-dist/";
  const read = async (cmaps: boolean) => { const doc = await pdfjs.getDocument({ data: bytes.slice(), verbosity: 0, isEvalSupported: false, standardFontDataUrl: root + "standard_fonts/", ...(cmaps ? { cMapUrl: root + "cmaps/", cMapPacked: true } : {}) }).promise;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const c = await (await doc.getPage(1)).getTextContent(); return c.items.map((i: any) => i.str ?? "").join(" "); };
  const without = await read(false), withMaps = await read(true);
  ok(!/[一-鿿]/.test(without), "the fixture is the failing kind: without the maps pdf.js finds no Chinese in it", without);
  ok(withMaps.includes("快哉客户介绍") && withMaps.includes("加州洛杉矶") && withMaps.includes("EIN: 12-3456789"), "with the maps, its Chinese and its English are both read", withMaps);
  const render = fs.readFileSync("src/forms/render.ts", "utf8"), vite = fs.readFileSync("vite.config.ts", "utf8");
  // pdf.js 6 closes a document through its loading task; the document itself has no destroy(), and calling it threw
  const task = pdfjs.getDocument({ data: bytes.slice(), verbosity: 0 }), opened = await task.promise;
  ok(typeof (opened as { destroy?: unknown }).destroy !== "function" ? !/void doc\.destroy\(/.test(render) && (render.match(/task\.destroy\?\.\(\)/g) ?? []).length === 2 : true, "the reader closes a PDF the way this pdf.js closes one (never doc.destroy(), which it doesn't have)");
  await task.destroy();
  ok(/cMapUrl: BASE \+ "cmaps\/"/.test(render) && /cMapPacked: true/.test(render) && (render.match(/getDocument\(/g) ?? []).length >= 3 && (render.match(/getDocument\(\{ data: bytes\.slice\(\), \.\.\.OPEN \}\)/g) ?? []).length === (render.match(/getDocument\(/g) ?? []).length, "the app opens every PDF with the maps");
  ok(/\["wasm", "standard_fonts", "cmaps"\]/.test(vite) && /for \(const set of PACKS\) this\.emitFile\(\{ type: "asset", fileName: `pdfjs\/cmaps\/\$\{set\}\.maps`/.test(vite) && /BinaryDataFactory: Beside, useWorkerFetch: false/.test(render), "the build ships the maps next to the app, and the app takes them from there");
  // what ships is what a PDF may name (ISO 32000-2, table 116: 14 for GB1, 14 for CNS1, 20 for Japan1, 11 for Korea1), the 2004 pair and pdf.js's own four; and none of
  // them leans on one left at home (a map names the one it adds to after an 0xE1)
  const named = (/NAMED = new Set\("([^"]+)"/.exec(vite)?.[1] ?? "").split(" "), maps = fs.readdirSync(root + "cmaps").filter(f => f.endsWith(".bcmap")).map(f => f.slice(0, -6)), lost = named.filter(n => !maps.includes(n));
  const leans = named.filter(n => maps.includes(n)).flatMap(n => { const b = fs.readFileSync(`${root}cmaps/${n}.bcmap`, "latin1").slice(0, 200); return maps.filter(m => !named.includes(m) && b.includes(`\u00e1${String.fromCharCode(m.length)}${m}`)).map(m => `${n} on ${m}`); });
  // four files and not sixty-five (src/forms/charMaps.ts): what comes out of one is the map that went in, no map leans on one in another file, and the fixture is
  // read through them as the app reads it, for the price of one file, asked for once
  const { Beside, pack, packOf, PACKS, unpack } = await import("../src/forms/charMaps"), raw = (n: string) => new Uint8Array(fs.readFileSync(`${root}cmaps/${n}.bcmap`)), sets = new Map(PACKS.map(s => [s as string, pack(named.filter(n => packOf(n) === s).map(n => [n, raw(n)]))]));
  const same = named.every(n => { const a = unpack(sets.get(packOf(n))!, n), b = raw(n); return !!a && a.length === b.length && a.buffer.byteLength === b.length && a.every((x, i) => x === b[i]); });
  const across = named.flatMap(n => { const b = fs.readFileSync(`${root}cmaps/${n}.bcmap`, "latin1").slice(0, 200); return named.filter(m => packOf(m) !== packOf(n) && b.includes(`\u00e1${String.fromCharCode(m.length)}${m}`)).map(m => `${n} on ${m}`); });
  ok(same && !across.length && PACKS.every(s => named.some(n => packOf(n) === s)) && packOf("Adobe-Japan1-UCS2") === "japan1" && packOf("Adobe-Korea1-UCS2") === "korea1" && packOf("ETen-B5-H") === "cns1" && packOf("GBK-EUC-H") === "gb1", "each map comes out of its file as it went in, and leans on none in another", across);
  ok(unpack(sets.get("gb1")!, "Nobody-H") === null && unpack(new TextEncoder().encode("<!doctype html><title>a page where a file should be</title>"), "H") === null && unpack(new Uint8Array(0), "H") === null, "a map that isn't there, or a page sent in a file's place, is nothing, and never a crash");
  const asked: string[] = [], net = globalThis.fetch; let down = true;
  globalThis.fetch = (async (u: string) => { asked.push(String(u)); const set = /cmaps\/(\w+)\.maps$/.exec(String(u))?.[1]; if (set && down) { down = false; return new Response("", { status: 503 }); } return set && sets.has(set) ? new Response(sets.get(set)! as Uint8Array<ArrayBuffer>) : new Response(new Uint8Array(fs.readFileSync(root + String(u).replace("/app/pdfjs/", "")))); }) as typeof fetch;
  const through = async () => { const t = pdfjs.getDocument({ data: bytes.slice(), verbosity: 0, isEvalSupported: false, standardFontDataUrl: "/app/pdfjs/standard_fonts/", wasmUrl: "/app/pdfjs/wasm/", cMapUrl: "/app/pdfjs/cmaps/", cMapPacked: true, BinaryDataFactory: Beside, useWorkerFetch: false } as object), d = await t.promise;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const c = await (await d.getPage(1)).getTextContent(); await t.destroy(); return c.items.map((i: any) => i.str ?? "").join(" "); };
  const first = await through(), then = await through(), again = await through(); globalThis.fetch = net;
  ok(!/[一-鿿]/.test(first) && then === withMaps && again === withMaps && asked.filter(u => /cmaps\/gb1\.maps$/.test(u)).length === 2 && !asked.some(u => /cmaps\/(?!gb1\.maps$)/.test(u)), "the fixture read as the app reads it: through China's file alone, asked for again when it failed, and then kept", [then === withMaps, asked]);
  ok(named.length === 65 && new Set(named).size === 65 && !lost.length && !leans.length && ["UniGB-UCS2-H", "GBK-EUC-H", "ETen-B5-H", "90ms-RKSJ-H", "UniJIS-UTF16-H", "KSCms-UHC-H", "Adobe-GB1-UCS2", "Adobe-Japan1-UCS2"].every(n => named.includes(n)), "every map a PDF can name is shipped, and none of them leans on one that isn't", [named.length, lost, leans]);
  const pages = fs.readFileSync("src/pages.tsx", "utf8");
  ok(/if \(unread\.length\) upload\("", "", unread, "facts"\);/.test(pages) && !/Add it under Documents/.test(pages), "a file Business facts can't read goes to Documents itself, for its facts; the person is never told to take it there");
}

section("uploads: any file a person picks, in any language, and why one can't be kept");
{
  const pages = fs.readFileSync("src/pages.tsx", "utf8");
  // every script a file's name comes in: the key is plain, different names keep different keys, the extension stays
  const names = ["营业执照.pdf", "賃貸契約書.pdf", "사업자등록증.pdf", "عقد الإيجار.pdf", "Лицензия.pdf", "ใบอนุญาต.pdf", "लाइसेंस.pdf", "Άδεια.pdf", "רישיון.pdf", "Giấy phép.pdf", "🍵🧋.pdf", "Bail commercial (signé).pdf", "IMG 4471.HEIC"];
  const keys = names.map(storageName);
  ok(keys.every(k => /^[A-Za-z0-9._-]+$/.test(k) && k.length <= 100), "a name in any of thirteen scripts makes a plain key", keys);
  ok(new Set(keys).size === keys.length && keys.slice(0, 12).every(k => k.endsWith(".pdf")) && keys[12].endsWith(".heic"), "different names never share a key, and the extension is kept", keys);

  // the kinds the bucket takes: one list in the app, the same list in the database, as the last migration that sets the
  // documents bucket's list left it (videos joined on 2026-12-05, 20261205050000_documents_video.sql)
  const setsDocs = fs.readdirSync("supabase/migrations").filter(f => f.endsWith(".sql")).sort()
    .map(f => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).filter(t => /allowed_mime_types = array\[[\s\S]*?\]\s*where id = 'documents'/.test(t));
  const sql = setsDocs[setsDocs.length - 1] ?? "";
  const allowed = [...(/allowed_mime_types = array\[([\s\S]*?)\]\s*where id = 'documents'/.exec(sql)?.[1] ?? "").matchAll(/'([^']+)'/g)].map(m => m[1]).sort();
  eq([...new Set(Object.values(KINDS))].sort(), allowed, "the app's list of kinds is the bucket's list, type for type");
  ok(["video/webm", "video/mp4", "video/quicktime"].every(t => allowed.includes(t)) && typeFor("Screen recording 2026-12-05.webm", "") === "video/webm" && typeFor("IMG_2201.MOV", "") === "video/quicktime"
    && refusal({ name: "Screen recording 2026-12-05.webm", size: 30 * 1048576, type: "video/webm" }) === null && /50 MB/.test(refusal({ name: "long.mov", size: 80 * 1048576, type: "video/quicktime" })?.en ?? ""),
    "a screen recording or a phone video is kept, up to the same 50 MB (Playbooks, Teach Odelia)");
  ok(!["text/html", "image/svg+xml", "application/xhtml+xml"].some(t => allowed.includes(t)), "and nothing that can carry script is");
  ok(/file_size_limit = 52428800/.test(sql) && MAX_BYTES === 52428800, "and its size limit is the bucket's");
  eq([typeFor("lease.pdf", ""), typeFor("scan.JPG", "application/octet-stream"), typeFor("IMG_1.HEIC", ""), typeFor("notes", "text/plain; charset=utf-8"), typeFor("营业执照.pdf", "")],
    ["application/pdf", "image/jpeg", "image/heic", "text/plain", "application/pdf"], "a file the phone gave no type for is stored as what its extension says");
  eq([typeFor("backup.zip", "application/zip"), typeFor("mail.eml", "message/rfc822"), typeFor("page.html", "text/html"), typeFor("logo.svg", "image/svg+xml"), typeFor("noext", "")], [null, null, null, null, null], "a kind the bucket refuses is known before anything is sent");
  const no = (f: { name: string; size: number; type?: string }) => refusal(f);
  ok(no({ name: "a.pdf", size: 0, type: "application/pdf" })?.en.includes("empty") && no({ name: "a.pdf", size: 60 * 1048576, type: "application/pdf" })?.en.includes("57 MB") === false && /60 MB.*50 MB/.test(no({ name: "a.pdf", size: 60 * 1048576, type: "application/pdf" })?.en ?? "") && /doesn't keep this kind/.test(no({ name: "a.zip", size: 9, type: "application/zip" })?.en ?? ""),
    "an empty file, one over 50 MB and a kind Placetta doesn't keep each say so");
  ok(no({ name: "营业执照.pdf", size: 9, type: "" }) === null && no({ name: "IMG_1.HEIC", size: 4e6, type: "image/heic" }) === null, "a PDF with no type and an iPhone photo are kept");
  const all = [no({ name: "x.pdf", size: 0 }), no({ name: "x.pdf", size: 9e7 }), no({ name: "x.zip", size: 9 })];
  ok(all.every(r => r && r.zh && !r.en.includes("x.") && !/[—·]/.test(r.en + r.zh) && !/try again/i.test(r.en)), "each reason is in both languages, doesn't repeat the file's name (it stands on the file's card) and never says to try again", all);

  // one file that can't be sent never stops the others, and each has its own card
  const app = fs.readFileSync("src/App.tsx", "utf8"), send = app.slice(app.indexOf("const sendAll = useCallback"), app.indexOf("const upload = useCallback"));
  ok(/const one = async \(i: number\) => \{\s*const it = items\[i\];\s*try \{/.test(send) && /refusal\(it\.file\)/.test(send) && /await prepared\(it\.file\)/.test(send) && /state: "failed"/.test(send) && !/for \(const f of files\) \{ const row = await api\.uploadDoc/.test(app),
    "every file is sent inside its own try: a refusal marks that file's card and the rest go on");
  ok(/\[0, 1, 2\]\.map\(async \(\) => \{ while \(next < items\.length\) await one\(next\+\+\); \}\)/.test(send), "three go at a time");
  const docsPage = pages.slice(pages.indexOf("export function Documents()"), pages.indexOf("/* -------------------------------- deadlines"));
  ok(/going\.map\(s => <SendingCard/.test(docsPage) && /onDrop=\{e => \{ e\.preventDefault\(\); setOver\(false\); add\(Array\.from\(e\.dataTransfer\.files\)\); \}\}/.test(docsPage) && /addEventListener\("paste"/.test(docsPage), "Documents shows a file the moment it is picked, and takes a drop or a paste");
  ok(!/className="pill ink" disabled=\{busy\}/.test(docsPage), "Upload is never greyed out because Odelia is busy");

  // Odelia reads what was just added, without being asked
  const up = app.slice(app.indexOf("const upload = useCallback"), app.indexOf("const renameDoc = useCallback"));
  ok(/if \(reads\) ask\(readAsk\(can, why, lang\)\);/.test(up) && /!!modelRef\.current && !\(cloud && plan === "none"\)/.test(up), "a file added to Documents is handed to Odelia to read, where there is an Odelia to read it and a plan to run her");
  const a1 = readAsk(["营业执照.pdf"], undefined, "en"), a2 = readAsk(["a.pdf", "b.png"], "facts", "en"), a3 = readAsk(["营业执照.pdf"], "facts", "zh");
  ok(a1.includes('"营业执照.pdf"') && /number and expiry/.test(a1) && /renewal reminder/.test(a1) && /business fact/.test(a1), "she is asked what it is, its number and expiry, a reminder, and the facts it states", a1);
  ok(a2.includes('"a.pdf", "b.png"') && /differs from what's on file/.test(a2) && /Don't guess/.test(a2) && a3.includes("“文件”") && /不要猜/.test(a3), "for Business facts she is asked for the facts that differ, with their words, and not to guess", [a2, a3]);
  const live = fs.readFileSync("src/live.ts", "utf8");
  ok(/"facts": \[\{"label": string, "value": string, "quote": string\}\]/.test(live) && /o\.business_facts = arr\(o\.facts\)/.test(live) && /evidence\(f\.quote, r\.text\)/.test(live) && /keptOut\(label, value\)/.test(live), "and review_documents gives her the facts a document states, each with its own words, never an identity number");
}

section("documents: a file is renamed in any language, and only its name changes");
{
  const pages = fs.readFileSync("src/pages.tsx", "utf8");
  eq([cleanName("营业执照", "IMG_4471.PDF"), cleanName("عقد الإيجار.pdf", "a.pdf"), cleanName("賃貸契約書 2026 🍵.pdf", "a.pdf"), cleanName("  Bail \n commercial\t (signé)  ", "a.pdf"), cleanName("lease.png", "a.pdf"), cleanName("Заметки", "notes")],
    ["营业执照.pdf", "عقد الإيجار.pdf", "賃貸契約書 2026 🍵.pdf", "Bail commercial (signé).pdf", "lease.png.pdf", "Заметки"], "the same names the database test saves (supabase/tests/rename_document.sql), saved the same way");
  eq([cleanName("../other/lease", "a.pdf"), cleanName("a\\b", "a.pdf"), cleanName(" \n ", "a.pdf"), cleanName("长".repeat(201), "notes"), cleanName("长".repeat(197), "a.pdf")], [null, null, null, null, null], "a slash, an empty name and one over 200 characters are refused");
  ok(cleanName("长".repeat(196), "a.pdf")?.length === 200 && cleanName("🍵".repeat(200), "notes") !== null, "200 characters is counted the way a person counts them");
  eq([baseName("营业执照 2026.pdf"), baseName("notes"), extOf("A.PDF"), extOf("a.tar.gz"), extOf("no ext")], ["营业执照 2026", "notes", "pdf", "gz", ""], "the rename box shows the name without its extension");
  const sql = fs.readFileSync("supabase/migrations/20261203100000_rename_document.sql", "utf8");
  ok(/security definer set search_path = ''/.test(sql) && /public\.is_member\(d\.workspace_id\) or public\.is_staff\(\)/.test(sql) && /d\.source <> 'customer'/.test(sql) && /update public\.documents set name = n where id = p_id/.test(sql) && !/set (path|mime|size|source)/.test(sql),
    "the database's door changes the name and nothing else, for a member, on the business's own upload");
  ok(/revoke execute on function public\.rename_document\(uuid, text\) from public, anon;/.test(sql) && /insert into public\.audit_log/.test(sql), "nobody signed out can call it, and each rename leaves a line in the audit trail");
  const api = fs.readFileSync("src/cloud/api.ts", "utf8"), preview = fs.readFileSync("src/cloud/preview.ts", "utf8");
  ok(/rpc\("rename_document", \{ p_id: id, p_name: name \}\)/.test(api) && !/from\("documents"\)\.update/.test(api), "the app renames through that door only, never by changing the row itself");
  ok(/case "rename_document":/.test(preview) && /cleanName\(String\(body\.p_name/.test(preview), "the preview's stand-in applies the same rule");
  const card = pages.slice(pages.indexOf("function DocCard("), pages.indexOf("function SendingCard("));
  ok(/d\.by === "you" && !edit/.test(card) && /onBlur=\{\(\) => void save\(\)\}/.test(card) && /e\.key === "Escape"/.test(card) && /\.\{ext\}/.test(card), "only the business's own files show Rename; Enter or a tap elsewhere saves, Escape leaves it, the extension stands outside the box");
}

section("status pages: the sample's links work the way an account's do");
{
  const T = await import("../src/sampleTrust");
  const { SHOW_DEFAULT, trustSnapshot, tokenFromPath, trustPath } = await import("../src/trust");
  const store = (SAMPLE.stores ?? [])[0].id, snap = trustSnapshot(SAMPLE, store, TODAY)!;
  const made = await T.trustCreate("sample", store, "Landlord", { ...SHOW_DEFAULT, address: false, docs: true }, 30, snap, "tea-leaf-88");
  ok(/^sample-[a-z0-9-]+\.[A-Za-z0-9_-]+$/.test(made.token) && tokenFromPath(trustPath(made.token)) === made.token, "a new link is a status page's address, and the app reads it back whole", made.token);
  ok((await T.trustPage(made.token)).status === "locked" && (await T.trustPage(made.token, "wrong-one")).status === "locked", "its password is asked for first, and a wrong one opens nothing");
  const page = await T.trustPage(made.token, "tea-leaf-88");
  ok(page.status === "ok" && page.page.rows.length > 0 && !page.page.address && page.requests === true, "the right one shows the store with the owner's choices: no address, requests on", page.status);
  const carried = T.readSampleToken(made.token).carried!;
  ok(carried.d === 30 && carried.p === T.fingerprint("tea-leaf-88") && !/tea-leaf/.test(made.token) && !/tea-leaf/.test(atob(made.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))), "the link carries its choices and a fingerprint of the password, never the password");
  ok((await T.trustAsk(made.token, { name: "Dana", email: "d@x.example", org: "Westfield", note: "permit copy" }, "tea-leaf-88")).status === "ok" && (await T.trustRequests("sample")).some(r => r.name === "Dana" && r.status === "open"), "a viewer's request lands with the owner, open");
  const [l] = await T.trustList("sample");
  ok(l.views === 1 && l.locked === true && l.open_requests === 1 && !("pw" in l) && !("snapshot" in l), "the owner's list counts the open and the request, and holds no password", l);
  await T.trustUpdate(l.id, { ...SHOW_DEFAULT, numbers: true }); await T.trustPassword(l.id, "");
  const again = await T.trustPage(made.token);
  ok(again.status === "ok" && !!again.page.address, "a change to what shows, and taking the password off, show at once");
  await T.trustRevoke(l.id);
  ok((await T.trustPage(made.token)).status === "gone" && (await T.trustAsk(made.token, { name: "x", email: "x@x.example", org: "", note: "" })).status === "gone", "a revoked link opens nothing and takes no request");
  const old = T.sampleToken(store, { i: "0000", s: 127, d: 30, c: "2026-01-01" });
  ok((await T.trustPage(old)).status === "gone" && (await T.trustPage("sample")).status === "ok" && (await T.trustPage("sample-" + store)).status === "ok", "a link past its end is gone; the plain sample page still opens");
  const share = fs.readFileSync("src/TrustShare.tsx", "utf8");
  ok(!/doesn't make real links|不生成真实链接/.test(share) && /const T = cloud \? tapi : sampleTrust;/.test(share) && !/\{live &&/.test(share), "the sheet has no dead end in the sample: one set of calls, with an account or without");
}

/* ------------------------------- the answer sheet ------------------------------- */
// 2026-12-07 (the bug hunt, from 2026-12-03's "never a PDF with holes in it"): "Download your answers" was drawn by the
// ASCII-only writer in src/files.ts. Müller came out "Mller", a Chinese value as nothing, a £450 fee as "$450", every
// line past the first page was dropped without a word, and a real customer's answers said they were made-up sample data.
section("the answer sheet: every answer as written, in every script, on every page, the fee in its own currency");
{
  const { answerFee, answerSheetName, answerSheetPdf, answerSheetText } = await import("../src/answerSheet");
  const base = clone(SAMPLE.apps.find(a => a.fields.length) ?? SAMPLE.apps[0]);
  const values: [string, string][] = [["Owner's surname", "Müller-Lüdenscheidt"], ["Registered office", "Rua São João, 1200, São Paulo"], ["Director", "Paweł Wójcik"],
    ["Business name in Chinese", "阿拉上海小吃有限公司"], ["Trading name", "Café Noël"], ["Manager", "Āroha Ōtaki"], ["City", "Zürich"], ["Owner (Japanese)", "山田太郎"]].map(([k, v]) => [k, v.replace("ł", "l")] as [string, string]);
  const many: [string, string][] = Array.from({ length: 70 }, (_, i) => [`Line ${i + 1}`, `Answer number ${i + 1}`]);
  const a = { ...base, name: { en: "Déclaration d'activité", zh: "营业申报" }, currency: "GBP", fees: [{ label: { en: "Filing", zh: "申报" }, amount: 450 }],
    fields: [...values, ...many].map(([l, v], i) => ({ id: "f" + i, label: { en: l, zh: l }, value: v })) };
  const t = await pdfText(await answerSheetPdf(a, files));
  for (const [, v] of values) ok(squash(t.text).includes(squash(v)), `the answer "${v}" is in the PDF as written`, t.text.slice(0, 200));
  ok(squash(t.text).includes("Answernumber70") && t.pages > 1, "every line is there, on as many pages as it takes", t.pages);
  ok(t.text.includes("£450") && !/\$450/.test(t.text), "a fee in pounds says pounds", t.text.match(/Fee:[^.]*/)?.[0]);
  ok(!/made-up|sample workspace|SAMPLE/i.test(t.text), "a customer's answers aren't called sample data", t.text.match(/.{0,40}(made-up|sample).{0,40}/i)?.[0]);
  ok(t.links.some(u => u.replace(/\/$/, "") === a.source.url.replace(/\/$/, "")) || !/^https?:/.test(a.source.url), "the agency's page is a link", [a.source.url, t.links]);
  eq(answerFee({ ...a, currency: "EUR", fees: [{ label: a.fees[0].label, amount: 480 }] }), "€480", "a fee in euros says euros");
  eq(answerFee({ ...a, currency: undefined, fees: [{ label: a.fees[0].label, amount: 75 }] }), "$75", "a fee with no currency is in dollars");
  eq(answerFee({ ...a, fees: [{ label: a.fees[0].label, amount: 0, tbd: true }] }), "set by the agency", "a fee the agency sets says so");
  eq(answerSheetName(a), "declaration-d-activite-answers.pdf", "the file's name folds accents instead of dropping letters");
  eq(answerSheetName({ ...a, name: { en: "营业执照", zh: "营业执照" } }), "application-answers.pdf", "a name with no plain letters still makes a name");
  const long = { ...a, fields: [{ id: "x", label: { en: "Description of business", zh: "经营范围" }, value: "Retail tea and light food. ".repeat(260) + "END-OF-ANSWER" }] };
  const lt = await pdfText(await answerSheetPdf(long, files));
  ok(lt.pages > 1 && squash(lt.text).includes("END-OF-ANSWER"), "an answer longer than a page turns the page, and its end is there", lt.pages);
  const txt = answerSheetText(a);
  ok(values.every(([, v]) => txt.includes(v)) && txt.includes("£450"), "the text form, for when fonts can't be fetched, holds every answer as written");
  const why = async (f: () => Promise<unknown>) => { try { await f(); return ""; } catch (e) { return (e as Error).name; } };
  eq(await why(() => answerSheetPdf(a, async () => { throw new Error("offline"); })), "PdfFontsUnavailable", "without its fonts the PDF isn't made with holes: it says so, and the text form is sent");
  // no font Placetta embeds holds Ł, Ş, İ, ő, ș, č or ž (Helvetica's WinAnsi hasn't them, and Noto Sans SC's latin-ext
  // slice names them in its range without drawing them): such a sheet comes as text with every letter, never "ukasz"
  const pl = { ...a, fields: [{ id: "p", label: { en: "Director", zh: "董事" }, value: "Łukasz Wójcik, ul. Piotrkowska 12, Łódź" }, { id: "t", label: { en: "Manager", zh: "经理" }, value: "Şükrü Öztürk, İstanbul" }] };
  eq(await why(() => answerSheetPdf(pl, files)), "PdfFontsUnavailable", "a Polish or Turkish answer isn't drawn with its letters missing");
  const { applicationFile } = await import("../src/files");
  const pf = await applicationFile(pl), ptxt = await pf.blob.text();
  ok(pf.name.endsWith(".txt") && ptxt.includes("Łukasz Wójcik, ul. Piotrkowska 12, Łódź") && ptxt.includes("Şükrü Öztürk, İstanbul"), "it comes as text with every letter", [pf.name, ptxt.slice(0, 120)]);
  // the same hole in the other documents: a business in Łódź had its report say "ódź"
  const rep = buildReport(SAMPLE, TODAY);
  eq(await why(() => reportPdf({ ...rep, business: { en: "Łódź Tea Sp. z o.o.", zh: "Łódź Tea Sp. z o.o." } }, "en", files)), "PdfFontsUnavailable", "the license report of a business in Łódź falls back instead of printing \"ódź\"");
  eq(await why(() => Paper.open({ title: "T", text: "Ivan Petrov Иван Петров", files })), "PdfFontsUnavailable", "Cyrillic no font holds is a fallback, not a blank");
  eq(await why(() => Paper.open({ title: "T", text: "Tōkyō € 18 São Paulo 你好 \u200d", files })), "", "what the fonts hold (ō, €, Chinese) still makes a PDF, and a joiner is no hole");
  const app = fs.readFileSync("src/App.tsx", "utf8"), filesTs = fs.readFileSync("src/files.ts", "utf8");
  ok(/applicationFile\(a\)/.test(app) && !/applicationPdf\(/.test(app + filesTs), "the download uses the answer sheet, never the ASCII writer");
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
