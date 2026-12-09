import { useMemo } from "react";
import { useApp } from "./ctx";
import type { Application } from "./model";
import { reviewApp, type Finding } from "./sentinel";
import { daysFromNow } from "./time";
import { I } from "./ui";
import "./trust.css";

/* Sentinel on one application (src/sentinel.ts): what a second check found at the stage it's at, each with one thing
   for Odelia to do, or a plain line that it was checked and nothing is wrong. The approval card holds a filing on an
   error that holds; this is where the person sees it before then. */

const STAGE: Record<Finding["stage"], [string, string]> = {
  before: ["Before filing", "提交前"], filled: ["Filled form", "已填表格"], pending: ["With the agency", "机构处理中"], done: ["Approved", "已批准"], store: ["Store permit", "门店许可"],
};

export function SentinelApp({ a }: { a: Application }) {
  const { b, lang, ask, busy, ws } = useApp();
  const zh = lang === "zh";
  const found = useMemo(() => reviewApp(ws, a.id, daysFromNow(0)), [ws, a.id]);
  if (a.preview || a.abstain || a.yours) return null;
  if (!found.length) return <p className="sn-ok" data-sentinel="ok"><I.check />{zh ? "Sentinel 已核对，没有发现问题" : "Checked by Sentinel: nothing to fix"}</p>;
  const errors = found.filter(x => x.severity === "error").length, warns = found.length - errors;
  return (
    <section className="sn-app" data-sentinel="found" aria-live="polite">
      <h3>{zh ? `Sentinel 发现：${[errors && `${errors} 项需要更正`, warns && `${warns} 项请留意`].filter(Boolean).join("，")}`
        : `Sentinel found ${[errors && `${errors} to fix`, warns && `${warns} to look at`].filter(Boolean).join(" and ")}`}</h3>
      <ul className="ck-list">
        {found.map(f => (
          <li key={f.id} className={"ck " + (f.severity === "error" ? "fail" : "warn")}>
            <span className="ck-tx">
              <span className="ck-tag">{STAGE[f.stage][zh ? 1 : 0]}{f.holds ? (zh ? "，提交前须更正" : ", holds the filing") : ""}</span>
              <small>{b(f.note)}</small>
            </span>
            {f.fix && <button type="button" className="pill quiet sm" disabled={busy} onClick={() => ask(b(f.fix!))}>{zh ? "交给 Odelia" : "Fix with Odelia"}</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}
