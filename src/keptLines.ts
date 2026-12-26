/* A warning answered once stays answered (docs/AUTONOMY.md item 110). When the owner approves a filing's card that
   carries one of the line check's warnings only they can judge, a legal name that isn't the one on file or a fee that
   isn't the one the agency publishes, the approval is their answer: they kept it. The answer is kept with the business
   (Workspace.kept), so the next card with the same line asks nothing and Autopilot (src/autopilot.ts ownersCall) reads
   the answer instead of holding the next filing on it. What is kept is the pair: this name over this legal name on
   file, this fee for this form over this published fee (src/smart.ts nameKeptKey, feeKeptKey). A new legal name, another
   name on the form or a new published fee is another question. An address kept on the form is item 87's
   (src/storeContact.ts lineAnswer). Pure. */
import { B } from "./bi";
import { audit } from "./core";
import type { Approval, Workspace } from "./model";
import { preflight } from "./smart";

/** The kinds an approval answers. A passed date, an EIN not issued yet or a second copy of a filed form is answered on
 *  the form itself, never by keeping it. */
export const KEPT_KINDS = ["name", "fee"] as const;
const MAX = 60;

/** What the owner kept by approving this card themselves: its name and fee warnings, each once, with a line in the audit
 *  trail. The same workspace when there is none, or for any card but a filing's. */
export function keepAnswered(w: Workspace, ap: Approval, today: string): Workspace {
  if (ap.kind !== "file" || !ap.app || ap.autopilot) return w;
  const app = w.apps.find(a => a.id === ap.app);
  if (!app) return w;
  const got = preflight(w, ap, today).warnings.filter(c => c.key && (KEPT_KINDS as readonly string[]).includes(c.kind ?? ""));
  const keys = [...new Set(got.map(c => c.key!))].filter(k => !(w.kept ?? []).includes(k));
  if (!keys.length) return w;
  let out: Workspace = { ...w, kept: [...(w.kept ?? []), ...keys].slice(-MAX) };
  for (const c of got.filter((c, i, all) => keys.includes(c.key!) && all.findIndex(x => x.key === c.key) === i)) {
    const v = c.kind === "name" ? app.fields.find(f => f.id === c.field)?.value ?? "" : "";
    out = c.kind === "name"
      ? audit("you", B("Kept the name on the form", "保留表格上的名称"), app.name, B(`${v}; ${c.note.en}`, `${v}；${c.note.zh}`))(out)
      : audit("you", B("Kept the fee on the form", "保留表格上的费用"), app.name, c.note)(out);
  }
  return out;
}

