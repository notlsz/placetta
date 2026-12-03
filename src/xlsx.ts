import { strToU8, zipSync } from "fflate";

/* A small .xlsx writer: enough of the format for a report a person opens in Excel, Numbers or Google Sheets and gets a
   real spreadsheet (not a CSV that opens with every date as text): a bold header row that stays put when they scroll,
   a filter on every column, columns wide enough to read, amounts as numbers they can add up, dates as dates they can
   sort, and links that open. One file, several sheets, no macros, no dependencies beyond the zip. */

export type Cell = string | number | null | undefined | { v: string | number; link?: string; kind?: "money" | "date" | "wrap" | "bold" };
export type Sheet = { name: string; cols: { title: string; width: number }[]; rows: Cell[][]; /** no header row, no filter (a summary of label and value) */ plain?: boolean };

const esc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** A, B, ... Z, AA: the column's letters. */
export const colName = (i: number) => { let s = ""; for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
/** A calendar day as the number spreadsheets count dates in (days since Dec 30, 1899). */
export const dateSerial = (iso: string) => { const t = Date.parse(iso.slice(0, 10) + "T00:00:00Z"); return Number.isNaN(t) ? null : Math.round(t / 864e5) + 25569; };
/** A sheet's name as Excel allows it: 31 characters, none of \ / ? * [ ] : */
const sheetName = (s: string, used: Set<string>) => {
  let n = s.replace(/[\\/?*[\]:]/g, " ").trim().slice(0, 31) || "Sheet";
  for (let i = 2; used.has(n.toLowerCase()); i++) n = `${n.slice(0, 28)} ${i}`;
  used.add(n.toLowerCase());
  return n;
};

// cellXfs: 0 text, 1 header, 2 wrapped text, 3 money, 4 date, 5 link, 6 bold
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0.00"/><numFmt numFmtId="165" formatCode="mmm d, yyyy"/></numFmts>
<fonts count="3"><font><sz val="11"/><color rgb="FF0E1116"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FF0E1116"/><name val="Calibri"/></font><font><u/><sz val="11"/><color rgb="FF3B5F8E"/><name val="Calibri"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF5F7FA"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FFD5DAE1"/></bottom><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top"/></xf>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyAlignment="1"><alignment vertical="top" horizontal="left"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top"/></xf>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="top"/></xf></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

function sheetXml(s: Sheet): { xml: string; rels: string | null } {
  const links: { ref: string; url: string }[] = [];
  const cell = (c: Cell, r: number, i: number, style?: number): string => {
    const ref = colName(i) + r;
    if (c === null || c === undefined || c === "") return "";
    const o = typeof c === "object" ? c : { v: c };
    if (o.v === "" || o.v === null || o.v === undefined) return "";
    if (o.kind === "date" && typeof o.v === "string") { const n = dateSerial(o.v); return n === null ? cell(o.v, r, i) : `<c r="${ref}" s="4"><v>${n}</v></c>`; }
    if (typeof o.v === "number" && Number.isFinite(o.v)) return `<c r="${ref}" s="${o.kind === "money" ? 3 : style ?? 0}"><v>${o.v}</v></c>`;
    const text = String(o.v).slice(0, 32000);
    let st = style ?? (o.kind === "bold" ? 6 : o.kind === "wrap" || text.length > 60 ? 2 : 0);
    if (o.link && /^https?:\/\//i.test(o.link) && links.length < 60000) { links.push({ ref, url: o.link }); st = 5; }
    return `<c r="${ref}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${esc(text)}</t></is></c>`;
  };
  const head = s.plain ? "" : `<row r="1" ht="22" customHeight="1">${s.cols.map((c, i) => cell(c.title, 1, i, 1)).join("")}</row>`;
  const off = s.plain ? 1 : 2;
  const body = s.rows.map((row, r) => `<row r="${r + off}">${row.map((c, i) => cell(c, r + off, i)).join("")}</row>`).join("");
  const last = `${colName(Math.max(0, s.cols.length - 1))}${Math.max(1, s.rows.length + off - 1)}`;
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><dimension ref="A1:${last}"/>
<sheetViews><sheetView workbookViewId="0">${s.plain ? "" : `<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>`}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="16"/>
<cols>${s.cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${Math.max(4, Math.min(120, c.width))}" customWidth="1"/>`).join("")}</cols>
<sheetData>${head}${body}</sheetData>${s.plain || !s.rows.length ? "" : `<autoFilter ref="A1:${last}"/>`}${links.length ? `<hyperlinks>${links.map((l, i) => `<hyperlink ref="${l.ref}" r:id="rId${i + 1}"/>`).join("")}</hyperlinks>` : ""}</worksheet>`;
  const rels = links.length ? `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${links.map((l, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${esc(l.url)}" TargetMode="External"/>`).join("")}</Relationships>` : null;
  return { xml, rels };
}

/** The workbook as the bytes of an .xlsx file. */
export function xlsx(sheets: Sheet[], o: { title?: string; created?: string } = {}): Uint8Array {
  const used = new Set<string>(), names = sheets.map(s => sheetName(s.name, used));
  const files: Record<string, Uint8Array> = {};
  const put = (path: string, xml: string) => { files[path] = strToU8(xml); };
  put("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`);
  put("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`);
  const when = o.created ?? new Date().toISOString().slice(0, 19) + "Z";
  put("docProps/core.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc(o.title ?? names[0] ?? "")}</dc:title><dc:creator>Placetta</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${when}</dcterms:created></cp:coreProperties>`);
  put("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`);
  put("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  put("xl/styles.xml", STYLES);
  sheets.forEach((s, i) => {
    const { xml, rels } = sheetXml(s);
    put(`xl/worksheets/sheet${i + 1}.xml`, xml);
    if (rels) put(`xl/worksheets/_rels/sheet${i + 1}.xml.rels`, rels);
  });
  return zipSync(files, { level: 6 });
}
