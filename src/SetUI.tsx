import type { ReactNode } from "react";
import { useApp } from "./ctx";
import { I, Sheet } from "./ui";
import "./settings.css";

/* Settings' side sheet: a long form (a bot's setup, an MCP server, house rules, a business rule, a password) opens
   here, on the app's drawer, instead of growing a box inside the page. The title and one muted line on top, the form
   below, its buttons at the bottom of the form (.sst-act), which stay in view while the form scrolls. */
/** back: a way back to where it was opened from (Store tools' list); foot: the sheet's one action, always in view at
 *  its bottom, so nothing has to be scrolled to before it can be done (Dec 4, the founder: one thing per action). */
export function SetSheet({ title, sub, onClose, children, className, back, foot }: { title: string; sub?: ReactNode; onClose: () => void; children: ReactNode; className?: string; back?: () => void; foot?: ReactNode }) {
  const { lang } = useApp();
  return (
    <Sheet label={title} onClose={onClose}>
      <div className="sst">
        <header className="sst-h">
          {back && <button type="button" className="sst-back" onClick={back} aria-label={lang === "zh" ? "返回门店工具" : "Back to store tools"}><I.chevL /></button>}
          <div className="sst-t"><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
          <button type="button" className="sst-x" onClick={onClose} aria-label={lang === "zh" ? "关闭" : "Close"}><I.x /></button>
        </header>
        <div className={"sst-body" + (className ? " " + className : "")}>{children}</div>
        {foot && <footer className="sst-foot">{foot}</footer>}
      </div>
    </Sheet>
  );
}
