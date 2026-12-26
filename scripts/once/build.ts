/* What "Type it once" (src/site/desk.ts) loads, packed when the guides are built (npm run guides, scripts/build-guides.mts):
   one file a form, with its pages as pictures, its boxes, its map and its lines, and one with the words, the cities and
   the kinds of business. Everything is the product's own: the map that fills a customer's PDF (src/forms/maps), the plain
   words its lines are asked in (src/plain.ts), and what the kind of business settles (src/plan/prefill.ts). */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { toHant } from "../hant.mjs";
import { MAPS } from "../../src/forms/maps/index.ts";
import { pdfFile, placedLines, signSpotOf } from "../../src/forms/fill.ts";
import { askLine, sayLabel } from "../../src/plain.ts";
import { NOT_ASKED } from "../../src/once/lines.ts";
import { fixedFor, NO_BOX, planForms, takenAt, type PlanForm } from "./plan-forms.ts";
import { sheetOf } from "./sheet.ts";
import { HINTS, TIPS, WORDS } from "./words.mjs";
import { DEST } from "../../supabase/functions/file/destinations.ts";

type Page = { of: string; n: number; on: number[]; p: object[]; b: object[] };
export function buildOnce(dir = "site/guides/plan"): number {
  const out = `${dir}/forms`, { places, kinds, forms, sheets } = planForms(dir); rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
  const han = (s: string) => toHant(s) as string, three = (en: string, zh: string) => { const h = han(zh); return h === zh ? [en, zh] : [en, zh, h]; };
  const hint = (id: string, line: string) => { const h = (HINTS as Record<string, { en: string; zh: string }>)[`${id}.${line}`]; return h ? { h: three(h.en, h.zh) } : {}; };
  /** What a form says of itself when it's opened on its own (/plan?form=ca-llc-1): the plan's own row for it, how it's filed in the library's whole sentence ("Owners with an SSN or
   *  ITIN apply online..."), and the place it's taken. */
  const alone = ({ form, cities, row: r }: PlanForm) => { const online = /online|portal/i.test(r[6].m?.[0] ?? "");
    return { n: { t: three(r[0], r[1]), a: three(r[2], r[3]), m: three(form.how.en, form.how.zh), c: three(r[4], r[5]), u: online ? r[6].u : r[6].w ?? r[6].u, ...(online ? { on: 1 } : {}) }, at: takenAt(form, places[cities[0]]) }; };
  /** Where a signed paper is sent: the inbox, the fax number and the address the paid side sends it to, each read on the agency's own page and dated there
   *  (supabase/functions/file/destinations.ts). Not where only its owner may bring it: the form's own sentence says how. */
  const sent = (id: string) => { const d = DEST[id], tip = (TIPS as Record<string, { en: string; zh: string }>)[id]; if (!d || d.owner) return {};
    const to = { ...(d.email ? { e: d.email } : {}), ...(d.fax ? { f: d.fax.us.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, "($1) $2-$3") } : {}), ...(d.mail ? { m: [d.mail.name, d.mail.line1, d.mail.line2, `${d.mail.city}, ${d.mail.state} ${d.mail.zip}`].filter(Boolean).join(", ") } : {}), ...(tip ? { t: three(tip.en, tip.zh) } : {}) };
    return Object.keys(to).length ? { d: to } : {}; };
  for (const [id, of] of forms) { const { form, cities, kinds: ks } = of;
    const g = JSON.parse(readFileSync(`scripts/once/pages/${id}.json`, "utf8")) as Page, placed = placedLines(id), map = MAPS[id], where = cities.map((c) => `${places[c].city}, ${places[c].st}`).slice(0, 2);
    const pic = (n: number) => (g.on.includes(n) ? { g: readFileSync(`scripts/once/pages/${id}-${n + 1}.webp`).toString("base64") } : {});
    const l = form.fields.filter((f) => placed.has(f.id)).map((f) => { const a = askLine(id, f.id), v = /^cover\b/i.test(f.line ?? "") ? { v: 1 } : {}; return a ? { i: f.id, ...v, q: three(a.q.en, a.q.zh), as: a.as, ...(a.hint?.en ? { h: three(a.hint.en, a.hint.zh) } : {}), ...(a.picks ? { p: a.picks.map((x) => [x.v, ...three(x.l.en, x.l.zh)]) } : {}) } : { i: f.id, ...v, q: three(f.label.en, f.label.zh), as: "hand", ...hint(id, f.id) }; });
    const u = form.fields.flatMap((f) => { const whose = placed.has(f.id) ? "" : NO_BOX[`${id}.${f.id}`], a = askLine(id, f.id); return whose ? [[whose, ...(a ? three(a.q.en, a.q.zh) : three(f.label.en, f.label.zh))]] : []; });
    const k = Object.fromEntries(ks.map((s) => [s, Object.fromEntries(Object.entries(fixedFor(form, kinds[s], where)).filter(([x]) => placed.has(x)))]));
    writeFileSync(`${out}/${id}.json`, JSON.stringify({ i: id, ...(form.year ? { yr: form.year } : {}), ...alone(of), ...sent(id), t: form.title.en, f: `/app/forms/${pdfFile(id)!.replace(/^pdf\//, "")}`, ...(form.fill ? { c: form.fill } : { m: { form: id, boxes: map.boxes, ...(map.fixed ? { fixed: map.fixed } : {}), ...(map.blank ? { blank: map.blank } : {}) } }), p: g.p.map((p, n) => ({ ...p, ...pic(n) })), b: g.b, l, k, ...(u.length ? { u } : {}), ...(signSpotOf(id) ? { s: signSpotOf(id) } : {}) }));
  }
  // and the filings made on an agency's own site: a sheet of ours each, in one file, because a plan has one or two
  const sites = Object.fromEntries([...sheets].map(([id, of]) => { const { form, cities, kinds: ks } = of;
    const fields = form.fields.filter((f) => !NOT_ASKED.has(`${id}.${f.id}`)), where = cities.map((c) => `${places[c].city}, ${places[c].st}`).slice(0, 2), here = new Set(fields.map((f) => f.id));
    const l = fields.map((f) => { const a = askLine(id, f.id); return a ? { i: f.id, q: three(a.q.en, a.q.zh), as: a.as, ...(a.hint?.en ? { h: three(a.hint.en, a.hint.zh) } : {}), ...(a.picks ? { p: a.picks.map((x) => [x.v, ...three(x.l.en, x.l.zh)]) } : {}) } : { i: f.id, q: three(f.label.en, f.label.zh), as: "hand" }; });
    const { p, o, boxes } = sheetOf(form.title.en, form.agency.en, new URL(form.url).host.replace(/^www\./, ""), fields.map((f) => ({ id: f.id, ask: sayLabel(f.label.en).q.replace(/:?\s*'.*$/, "").replace(/,? if applicable$/i, "") })));   // on the sheet it's in the site's own words, to be found by there
    return [id, { i: id, ...alone(of), t: form.title.en, f: "", m: { form: id, boxes }, p, b: [], l, k: Object.fromEntries(ks.map((s) => [s, Object.fromEntries(Object.entries(fixedFor(form, kinds[s], where)).filter(([x]) => here.has(x)))])), o }];
  }));
  writeFileSync(`${out}/sites.json`, JSON.stringify(sites));
  // a kind's name as the plan's own list has it, in the reader's language (kinds[k].name is how a form has it, in English)
  const says = Object.fromEntries((JSON.parse(readFileSync(`${dir}/index.json`, "utf8")) as { kinds: [string, string, string][] }).kinds.map(([k, en, zh]) => [k, [en.charAt(0).toUpperCase() + en.slice(1), zh] as [string, string]]));
  const deep = (x: unknown): unknown => (typeof x === "string" ? han(x) : Array.isArray(x) ? x.map(deep) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v)])) : x);
  writeFileSync(`${out}/index.json`, JSON.stringify({ w: { en: WORDS.en, zh: WORDS.zh, hant: deep(WORDS.zh) }, o: [...forms.keys()], q: [...sheets.keys()], places, kinds: Object.fromEntries(Object.entries(kinds).map(([k, v]) => [k, { ...v, s: three(...says[k]) }])) }));
  return forms.size + 2;
}
