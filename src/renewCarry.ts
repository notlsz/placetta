import { B, type Bi } from "./bi";
import { isBlank } from "./core";
import { DECLARES } from "./forms/esign";
import { formById, type OfficialForm } from "./forms/registry";
import type { Application, CheckItem, Doc, Field, Workspace } from "./model";

/* ------------------------------------------------------------------ *
 * A renewal carries last time's answers (src/start.ts startRenewals, Odelia's prepare_application with renewal true,
 * the store check's fixes in src/storeAgent.ts): the owner answered each line once, the agency approved it, and only
 * what can have changed is looked at again. Four kinds of line don't come over as they were:
 *   the form's own "New or Renewal" choice    the renewal choice (until 2026-12-09 "New" was carried over)
 *   a figure, fee, date or declaration        left open: it belongs to the filing it was made for
 *   how many people work there                carried, marked for the owner to confirm
 *   what the records hold now                 the business's facts and the store record as they are today; a line a
 *                                             person typed that disagrees with them is kept and marked to confirm
 * Pure, with no model: nothing is guessed and nothing is filed here.
 * ------------------------------------------------------------------ */

/** The licence's own name, without the ": renewal" an earlier round added. */
const baseName = (n: Bi): Bi => B(n.en.replace(/(: renewal)+$/i, ""), n.zh.replace(/(：续期)+$/, ""));
export const renewalName = (n: Bi): Bi => { const b = baseName(n); return /\brenew/i.test(b.en) ? b : B(`${b.en}: renewal`, `${b.zh}：续期`); };
const fromLast = (a: Application): Bi => { const n = baseName(a.name); return B(`From your last ${n.en}`, `来自上一次的${n.zh}`); };

// figures for a period, what is paid with this filing, dates of this filing, when something else expires, and what the
// signer declares: true of the filing they were made for, so never carried
const ONE_TIME = [
  /\bgross\b.*\b(receipts?|sales|income|payroll|volume)\b|\b(gross|annual|monthly|projected|estimated|taxable)\b.*\b(receipts|sales|income|revenue|payroll|volume)\b|\breceipts for \d{4}|(?<!department of )\brevenue\b|\bpayroll expense\b|\bamounts (received|paid)\b|\btotal assets\b|\bmeals served\b/i,
  /\bfees?\b(?! (exemption|waiver))|\bexpedite\b|\btax due\b|\btotal due\b|\bamount of\b|^total \$|\bpayment\b(?! (processor|card))|\bcredit card\b/i,
  /\bdate of (application|filing|signature)\b|\bdate signed\b|\btoday'?s date\b|\beffective (on|date)\b|\bpermit start date\b|\bcompletion date\b|^(start|finish) date$|\bcalendar year\b|\bfiscal year\b|\btax year\b|\btakes effect\b|\btransaction date\b|\bdate range\b|\bsignature\b|[,;]\s*(and )?date\b|(?<!formation) and date$/i,
  // what is true only as of the day it's signed: "within the past year", "a VALID certificate", "First Year Free"
  /\bwithin the (last|past)\b|\bvalid\b|\bfirst year\b(?!.*\bformed)|(过去|最近).{0,4}年内/i,
  /\bexpir(es?|ation|y)\b/i,
  /^(i|we) (understand|agree|certify|declare|attest|authorize)\b|^(agree|certify|declare|attest)\b/i,
  // Chinese as Odelia or the owner may write it, Simplified or Traditional (a Hong Kong owner's 牌照費用, 簽署日期, 營業額)
  /[营營]业?[业業]?额|[营營][业業](额|額|收入)|[总總]收入|毛收入|工[资資][总總][额額]|[费費]用|付款|[应應][缴繳]|申[请請]日期|[签簽]署日期|[签簽][名字]|到期|有效期至|生效日期|本人([声聲]明|[证證]明|同意)|支票金[额額]|[预預]估.{0,4}[纳納]?[税稅]|首[个個]年度/,
  // what a check or money order carries, a tax estimated for a period, a tax return's first-year box, a line that is only "Date"
  /\bcheck enclosed\b|\bamount enclosed\b|\bmoney order\b|\btax liability\b|\binitial year\b|^dated?:?$/i,
  // Spanish, French, German, Japanese and Korean: a filing's date, its signature, a fee, a period's figures, an expiry, a declaration
  /\bfecha de (la )?(solicitud|firma|presentaci[oó]n|pago|vencimiento)\b|\bfirma del?\b|\bfirma de la\b|\btarifas?\b|\bcuotas?\b|\bpagos?\b|\bingresos\b|\bventas (brutas|anuales|totales|mensuales)\b|\bvencimiento\b|^(declaro|certifico|juro)\b|\bdate de (la )?(demande|signature|d[ée]p[oô]t)\b|\bfrais\b|\bredevance\b|\bpaiement\b|\bchiffre d'affaires\b|\bexpiration\b|^je (certifie|d[ée]clare|soussign)|\bdatum der (unterschrift|antragstellung)\b|\bunterschrift\b|geb[üu]hr|zahlung|\bums[äa]tze?\b|g[üu]ltig bis|ablaufdatum|^ich (versichere|erkl[äa]re|best[äa]tige)\b/i,
  /申請日|記入日|署名|手数料|支払|売上|有効期限|신청일|작성일|서명|수수료|납부|매출|유효기간|만료/,
];
const HEADCOUNT = /\b(number of|how many|average number of|total)\b.*\b(employees|staff|workers|people you employ)\b|\bemployee count\b|^employees in total\b|([员員]工|[雇僱][员員]|[从從][业業]人[员員])(人)?[数數]|\bn[uú]mero de (empleados|trabajadores)\b|\bnombre d.(employ[ée]s|salari[ée]s)\b|\banzahl der (mitarbeiter|besch[äa]ftigten)\b|従業員数|(직원|종업원) ?수/i;
const bare = (label: string) => label.replace(/^line [\w.()-]+:\s*/i, "").trim();
const said = (l: Bi) => [bare(l.en), bare(l.zh)];
/** A line that belongs to one filing: a figure, a fee, a date or a declaration. "None" under one is still an answer. */
export const oneTime = (l: Bi) => said(l).some(x => ONE_TIME.some(re => re.test(x)));
const headcount = (l: Bi) => said(l).some(x => HEADCOUNT.test(x));

/** The choice a form offers for a renewal, where one line asks "new or renewal" ("New" / "Renewal", "New applicant" /
 *  "Renewal applicant"): only a line that offers both, so "Urban Renewal" among site conditions isn't one. */
const renewChoice = (options?: string[]) => (options && options.length <= 8 && options.some(o => /^(apply for a )?new\b/i.test(o)) ? options.find(o => /^renew(al)?\b/i.test(o)) : undefined);
/** The library shows this form is how a renewal is made: it asks "new or renewal", is named for it, or the agency says
 *  a renewal goes on a new copy of it, or on the same form every time (DECLARES, src/forms/esign.ts). Most forms are the
 *  first application only, and the agency renews another way. */
export function takesRenewal(form: OfficialForm | undefined): boolean {
  return !!form && (form.fields.some(f => renewChoice(f.options)) || /\brenew/i.test(`${form.title.en} ${form.form}`) || /\bon a new\b/i.test(form.renews?.en ?? "") || (Object.prototype.hasOwnProperty.call(DECLARES, form.id) && !!DECLARES[form.id].renews));
}

const STORE = /^From (Stores|Square|Toast|Clover|Shopify|Google\b.*)$/i;
const source = (f?: Bi) => (!f ? "" : STORE.test(f.en) ? "store" : f.en);

// "None" or "N/A" in the words the owner wrote it in: about the business, not this filing's amount or day
const NONE = /^(none|n\.?\/?a\.?|not applicable|by hand|无|無|没有|沒有|不适用|不適用|ningun[oa]|ning[uú]n|no aplica|aucune?|sans objet|keine?|nicht zutreffend|なし|該当なし|없음|해당 없음)\.?$/i;

export type Carried = { fields: Field[]; carried: number; open: Bi[]; confirm: Bi[]; /** the store's own lines, for when the store record has nothing newer */ store: Map<string, Field> };
/** Last time's answers onto the renewal's lines. `lines`: the new application's lines with what the records fill today
 *  (or the old ones, when nothing was filled yet); `fixed`: the lines just given, which stand. Lines are matched by id
 *  on the same form, and by their exact words, when only one line has them, on another. */
export function carryForward(old: Application, lines: Field[], o: { official?: string; fixed?: Set<string> } = {}): Carried {
  const form = o.official ? formById(o.official) : undefined, same = old.official === o.official;
  const key = (l: Bi) => bare(l.en).toLowerCase();
  const was = (f: Field) => {
    if (same) { const x = old.fields.find(y => y.id === f.id); if (x) return x; }
    const k = key(f.label), hits = old.fields.filter(y => key(y.label) === k);
    return hits.length === 1 && lines.filter(y => key(y.label) === k).length === 1 ? hits[0] : undefined;
  };
  const from = fromLast(old), open: Bi[] = [], confirm: Bi[] = [], store = new Map<string, Field>();
  let carried = 0;
  const fields = lines.map((f): Field => {
    if (o.fixed?.has(f.id)) return f;
    const renewal = renewChoice(form?.fields.find(x => x.id === f.id)?.options);
    if (renewal) return { id: f.id, label: f.label, value: renewal, from: B("This is a renewal", "本次为续期") };
    const x = was(f), v = x && !isBlank(x.value) ? x.value : "";
    if (!x || !v) return f;
    // "None" or "N/A" was about the business, not the amount or the day, so it holds
    if (oneTime(f.label) && !NONE.test(v.trim())) { if (isBlank(f.value)) open.push(f.label); return f; }
    const last: Field = { id: f.id, label: f.label, value: v, from };
    if (!isBlank(f.value)) {
      if (f.value.trim() === v.trim() || source(x.from) === source(f.from)) return f;   // the same, or the same record as it is today
      confirm.push(f.label); carried++;
      return { ...last, confirm: true };
    }
    if (source(x.from) === "store") { store.set(f.id, last); return f; }
    carried++;
    if (headcount(f.label) || x.confirm) { confirm.push(f.label); return { ...last, confirm: true }; }
    return last;
  });
  return { fields, carried, open, confirm, store };
}

// a document that goes out of date, or was made for that one filing: asked for again
const DATED = /insur|bond\b|inspect|\btest|report|letter|statement|photo|payment|\bfee\b|affidavit|notari|licen[cs]e|permit|certificate|expir|current|recent|保[险險]|[检檢][查验驗]|[报報]告|[证證]明|[声聲]明|付款|照片|[许許]可|[执執]照|[证證][书書]|牌照|\bseguro\b|p[oó]liza|inspecci|informe|certificad|licencia|permiso|fianza|declaraci|assurance|attestation|certificat|\bpermis\b|rapport|versicherung|bescheinigung|genehmigung|zertifikat|nachweis|gutachten|保険|検査|証明|許可|免許|報告書|보험|검사|증명|허가|면허|보고서/i;
/** The documents from last time that still hold (a lease, a floor plan, a menu), where the file is still kept: the new
 *  checklist's row takes it, matched by its exact words. Anything dated stays missing. */
export function carryDocs(old: Application, checklist: CheckItem[], docs: Doc[]): CheckItem[] {
  return checklist.map(c => {
    if (c.state !== "missing" || c.dep || DATED.test(c.label.en) || DATED.test(c.label.zh)) return c;
    const x = old.checklist.find(y => y.state === "done" && !!y.doc && y.label.en.toLowerCase() === c.label.en.toLowerCase() && docs.some(d => d.id === y.doc));
    return x ? { ...c, state: "done", doc: x.doc } : c;
  });
}

/** The licence a renewal is of: the one named, or the latest approved one on the same form (or, off the library, of the
 *  same name) that nothing has renewed yet, among `mine` (the store's own applications, or the business's). */
export function renewing(w: Workspace, o: { id?: string; official?: string; name?: string; mine: (id: string) => boolean }): Application | undefined {
  const held = (a: Application) => a.status === "approved" || a.filed?.status === "accepted";
  const replaced = new Set(w.apps.filter(a => a.renewalOf && held(a)).map(a => a.renewalOf));
  const latest = (id: string): Application | undefined => { let a = w.apps.find(x => x.id === id); for (let n = 0; a && n < 50; n++) { const next: Application | undefined = w.apps.find(x => x.renewalOf === a!.id && held(x)); if (!next) break; a = next; } return a; };
  if (o.id) { const a = latest(o.id); return a && held(a) && !a.yours ? a : undefined; }
  const n = (o.name ?? "").toLowerCase().replace(/:?\s*renewal$/, "").trim();
  return [...w.apps].reverse().find(a => held(a) && !a.yours && !replaced.has(a.id) && o.mine(a.id) && (o.official ? a.official === o.official : !!n && baseName(a.name).en.toLowerCase() === n));
}
/** Its renewal, when one was already started and not yet decided: it is picked up, never made twice. */
export const openRenewal = (w: Workspace, id: string) => w.apps.find(a => a.renewalOf === id && a.status !== "approved" && a.filed?.status !== "accepted");

/** What a person sees under the renewal's name: what is the same, and what is left to look at. */
export function renewalNext(c: Pick<Carried, "open" | "confirm">): Bi {
  const n = c.open.length + c.confirm.length;
  return n ? B(`Last time's answers are in. ${n} ${n === 1 ? "line is" : "lines are"} left to check.`, `已填入上次的答案，还有 ${n} 项需要核对。`) : B("Last time's answers are in.", "已填入上次的答案。");
}
