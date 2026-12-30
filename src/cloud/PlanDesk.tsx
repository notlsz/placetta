import { useEffect, useMemo, useState } from "react";
import type { Lang } from "../i18n";
import type { Workspace } from "../model";
import { isBlank } from "../core";
import { BY_HAND } from "../guard";
import { gain, paperApp } from "../firstAnswers";
import { filledName } from "../plan/prefill";
import { Shelf, onDesk, valuesOn } from "../Desk";
import { SheetView } from "../SheetView";
import "../desk.css";

/* The plan, already being worked on (src/cloud/PlanBuild.tsx), before anyone has an account: the first application as its
   agency prints it, with what their one line settles written on it, and under it every form in the plan with what's
   written there. It is the desk they get after paying (src/Desk.tsx), on the same code, so what they see is what they
   buy: nothing here is a drawing of a form, and every number is counted from the plan. The store's name, typed on the
   picture beside it, goes on the forms as it goes over the door. */

const lines = (ws: Workspace) => { let n = 0, f = 0; for (const a of ws.apps) { const x = a.fields.filter(q => !isBlank(q.value) && !BY_HAND.test(q.value)).length; n += x; if (x) f++; } return { n, f }; };
export const deskFor = (ws: Workspace) => { const a = paperApp(ws); return a && onDesk(a) ? a : undefined; };

/** The first form in the plan. `was`: the plan before they named their store, so the line the name lands on is known. */
export function PlanPaper({ ws, was, lang }: { ws: Workspace; was: Workspace; lang: Lang }) {
  const zh = lang === "zh", a = deskFor(ws), before = a && was.apps.find(x => x.id === a.id), [near, setNear] = useState<string | null>(null);
  const hit = a?.fields.find(f => { const b = before?.fields.find(x => x.id === f.id)?.value ?? ""; return !isBlank(f.value) && !BY_HAND.test(f.value) && (isBlank(b) || BY_HAND.test(b)); }), key = hit ? hit.id + hit.value : "";
  // the camera goes to the name while it's being typed, and stands back after
  useEffect(() => { if (!hit) { setNear(null); return; } setNear(hit.id); const t = setTimeout(() => setNear(null), 2600); return () => clearTimeout(t); }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!a) return null;
  const n = a.fields.filter(f => !isBlank(f.value) && !BY_HAND.test(f.value)).length, name = filledName(a)[lang];
  return (
    <div className="pd-paper">
      <SheetView official={a.official!} values={valuesOn(a)} lang={lang} focus={near} how={near ? "close" : "wide"} label={zh ? `${a.name.zh}，机构原表格，已填 ${n}/${a.fields.length} 栏` : `${a.name.en}, the agency's own form, ${n} of ${a.fields.length} lines written`} />
      <p className="pd-cap"><b>{name.charAt(0).toUpperCase() + name.slice(1)}</b><span>{zh ? `已填 ${n}/${a.fields.length} 栏` : `${n} of ${a.fields.length} lines`}</span></p>
    </div>
  );
}

/** Every form in the plan, and how much of all of it is written from what they've said so far. */
export function PlanShelf({ ws, was, lang }: { ws: Workspace; was: Workspace; lang: Lang }) {
  const zh = lang === "zh", s = useMemo(() => lines(ws), [ws]), g = useMemo(() => (ws === was ? null : gain(was.apps, ws.apps)), [ws, was]), [busy, setBusy] = useState(false), key = g?.lines ? JSON.stringify(g.apps) + (ws.firstPlan?.what ?? "") : "";
  useEffect(() => { if (!key) return; setBusy(true); const t = setTimeout(() => setBusy(false), 2400); return () => clearTimeout(t); }, [key, ws]);
  if (!s.n) return null;
  return (
    <Shelf apps={ws.apps} lang={lang} at={deskFor(ws)?.id} reach={g?.apps} writing={busy}>
      {zh ? `Odelia 已写好 ${s.n} 栏，分布在 ${s.f} 份表格上。` : `Odelia has already written ${s.n} line${s.n === 1 ? "" : "s"} on ${s.f} form${s.f === 1 ? "" : "s"}.`}
    </Shelf>
  );
}
