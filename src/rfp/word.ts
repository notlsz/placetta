import { strToU8, zipSync } from "fflate";
import { clean, NEED } from "./kit.ts";

/* The proposal as a Word file: what most buyers ask for, and what a person can finish in. Real headings (so Word's own
   contents list works), real lists and tables, a footer with page numbers, and every gap lit in yellow. Letter paper, one inch
   margins, 11 point: what a request asks for most often. */

type Part = { heading: string; body: string };
export type Out = { title: string; buyer: string; number: string; parts: Part[]; checklist?: { n: number; say: string; where: string; part: string; answered: string }[] };

const esc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const run = (t: string, o: { b?: boolean; need?: boolean } = {}) => (t ? `<w:r>${o.b || o.need ? `<w:rPr>${o.b ? "<w:b/>" : ""}${o.need ? `<w:highlight w:val="yellow"/>` : ""}</w:rPr>` : ""}<w:t xml:space="preserve">${esc(t)}</w:t></w:r>` : "");
/** A line's runs: bold where it says so, gaps lit. */
function runs(line: string, bold = false): string {
  let out = "", at = 0; const plain = (s: string) => s.split(/(\*\*[^*]+\*\*)/).map(x => (/^\*\*[^*]+\*\*$/.test(x) ? run(x.slice(2, -2), { b: true }) : run(x.replace(/\*\*/g, ""), { b: bold }))).join("");
  for (const m of line.matchAll(NEED)) { out += plain(line.slice(at, m.index)) + run(`[To fill in: ${m[1].replace(/\s+/g, " ").trim()}]`, { need: true, b: bold }); at = m.index + m[0].length; }
  return out + plain(line.slice(at));
}
const p = (inner: string, style = "", pr = "") => `<w:p>${style || pr ? `<w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ""}${pr}</w:pPr>` : ""}${inner}</w:p>`;
const W = 9360;
/** Each column as wide as its words ask, none under a tenth of the page: a column of dates beside one of sentences. */
function fit(rows: string[][], n: number): number[] {
  const plain = (c = "") => c.replace(NEED, (_, x) => x).replace(/\*\*/g, ""), ask = Array.from({ length: n }, (_, c) => { const l = rows.map(r => plain(r[c])), long = Math.max(...l.flatMap(x => x.split(/\s+/).map(y => y.length))); return Math.max(Math.sqrt(l.reduce((m, x) => m + x.length, 0) / l.length) * 3, long * 1.15, 6); }), all = ask.reduce((m, x) => m + x, 0);
  const w = ask.map(x => Math.max(W / 10, W * x / all)), sum = w.reduce((m, x) => m + x, 0); return w.map(x => Math.floor(x * W / sum));
}
function table(rows: string[][], widths?: number[]): string {
  const n = Math.max(...rows.map(r => r.length)), w = widths ?? fit(rows, n), side = (k: string) => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="C9CED6"/>`;
  return `<w:tbl><w:tblPr><w:tblW w:w="${W}" w:type="dxa"/><w:tblBorders>${["top", "left", "bottom", "right", "insideH", "insideV"].map(side).join("")}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="70" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${w.map(x => `<w:gridCol w:w="${x}"/>`).join("")}</w:tblGrid>${rows.map((r, i) => `<w:tr><w:trPr><w:cantSplit/>${i ? "" : "<w:tblHeader/>"}</w:trPr>${Array.from({ length: n }, (_, c) => `<w:tc><w:tcPr><w:tcW w:w="${w[c]}" w:type="dxa"/>${i ? "" : `<w:shd w:val="clear" w:color="auto" w:fill="F1F4F8"/>`}</w:tcPr>${p(runs(r[c] ?? "", !i), "Cell")}</w:tc>`).join("")}</w:tr>`).join("")}</w:tbl>${p("", "", `<w:spacing w:after="60"/>`)}`;
}
const cells = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map(c => c.trim());

/** Markdown as the writer writes it (paragraphs, ### headings, - and 1. lists, | tables |, **bold**) as Word's own parts.
 *  nums: each numbered list its own count. */
function body(md: string, nums: { n: number }): string {
  const out: string[] = [], lines = clean(md).split("\n"); let para: string[] = [], num = 0;
  const flush = () => { if (para.length) out.push(p(runs(para.join(" ")))); para = []; };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], t = l.trim();
    if (!/^\d+[.)]\s/.test(t) && t) num = 0;
    if (!t) { flush(); continue; }
    if (/^\|/.test(t)) { flush(); const rows: string[][] = []; for (; i < lines.length && /^\s*\|/.test(lines[i]); i++) if (!/^\s*\|[\s:|-]+\|?\s*$/.test(lines[i])) rows.push(cells(lines[i])); i--; if (rows.length) out.push(table(rows)); continue; }
    const h = /^(#{1,6})\s+(.*)$/.exec(t); if (h) { flush(); out.push(p(runs(h[2].replace(/\*\*/g, "")), h[1].length > 3 ? "Heading3" : "Heading2")); continue; }
    const li = /^[-*•]\s+(.*)$/.exec(t); if (li) { flush(); out.push(p(runs(li[1]), "Listed", `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>`)); continue; }
    const n = /^\d+[.)]\s+(.*)$/.exec(t); if (n) { flush(); if (!num) num = ++nums.n; out.push(p(runs(n[1]), "Listed", `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${num}"/></w:numPr>`)); continue; }
    // a line of its own stays one, as on the page: an address, a date, a name to sign
    flush(); para.push(t); flush();
  }
  flush();
  return out.join("");
}

const FONT = `<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/>`;
const style = (id: string, name: string, ppr: string, rpr: string, based = "Normal") => `<w:style w:type="paragraph"${id === "Normal" ? ` w:default="1"` : ""} w:styleId="${id}"><w:name w:val="${name}"/>${id === "Normal" ? "" : `<w:basedOn w:val="${based}"/><w:next w:val="Normal"/>`}<w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
const HEAD = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n`, NS = `xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"`;

/** The proposal's bytes. */
export function proposalDocx(o: Out): Uint8Array {
  const nums = { n: 1 }, main = [
    p(runs(o.title), "Title"), p(run([o.number, o.buyer ? `Prepared for ${o.buyer}` : ""].filter(Boolean).join(", ").replace(/^, /, "")), "Subtitle"), p(run("Placetta Inc."), "Subtitle"),
    ...o.parts.map((x, i) => p(runs(`${i + 1}. ${x.heading.replace(/^\d+(\.\d+)*[.)]?\s+/, "")}`), "Heading1") + body(x.body, nums)),
    ...(o.checklist?.length ? [p(run("Where each requirement is answered"), "Heading1") + table([["No.", "Requirement", "Request", "Our section"], ...o.checklist.map(c => [String(c.n), c.say, c.where, c.part])], [720, 5040, 1200, 2400])] : []),
  ].join("");
  const files: Record<string, string> = {
    "[Content_Types].xml": `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${[["document", "document.main"], ["styles", "styles"], ["numbering", "numbering"], ["footer1", "footer"]].map(([f, t]) => `<Override PartName="/word/${f}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${t}+xml"/>`).join("")}</Types>`,
    "_rels/.rels": `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    "word/_rels/document.xml.rels": `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${["styles", "numbering", "footer"].map((t, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${t}" Target="${t === "footer" ? "footer1" : t}.xml"/>`).join("")}</Relationships>`,
    "word/document.xml": `${HEAD}<w:document ${NS}><w:body>${main}<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    "word/footer1.xml": `${HEAD}<w:ftr ${NS}>${p(`${run(`${o.title.slice(0, 80)}    `)}<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`, "Footer")}</w:ftr>`,
    "word/styles.xml": `${HEAD}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr>${FONT}<w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault></w:docDefaults>${[
      style("Normal", "Normal", `<w:spacing w:after="140" w:line="264" w:lineRule="auto"/>`, ""),
      style("Title", "Title", `<w:spacing w:before="0" w:after="80"/>`, `<w:b/><w:sz w:val="40"/>`), style("Subtitle", "Subtitle", `<w:spacing w:after="60"/>`, `<w:color w:val="4A5160"/>`),
      style("Heading1", "heading 1", `<w:keepNext/><w:spacing w:before="360" w:after="120"/><w:outlineLvl w:val="0"/>`, `<w:b/><w:sz w:val="30"/>`), style("Heading2", "heading 2", `<w:keepNext/><w:spacing w:before="220" w:after="80"/><w:outlineLvl w:val="1"/>`, `<w:b/><w:sz w:val="24"/>`), style("Heading3", "heading 3", `<w:keepNext/><w:spacing w:before="160" w:after="60"/><w:outlineLvl w:val="2"/>`, `<w:b/>`),
      style("Listed", "List Paragraph", `<w:spacing w:after="60"/>`, ""), style("Cell", "Table Text", `<w:spacing w:after="0" w:line="240" w:lineRule="auto"/>`, `<w:sz w:val="20"/>`), style("Footer", "footer", `<w:spacing w:after="0"/>`, `<w:sz w:val="18"/><w:color w:val="4A5160"/>`)].join("")}</w:styles>`,
    "word/numbering.xml": `${HEAD}<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="540" w:hanging="270"/></w:pPr></w:lvl></w:abstractNum><w:abstractNum w:abstractNumId="1"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="540" w:hanging="360"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${Array.from({ length: Math.max(0, nums.n - 1) }, (_, i) => `<w:num w:numId="${i + 2}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`).join("")}</w:numbering>`,
  };
  return zipSync(Object.fromEntries(Object.entries(files).map(([k, v]) => [k, strToU8(v)])), { level: 6 });
}
