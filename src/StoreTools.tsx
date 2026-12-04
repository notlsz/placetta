import { useApp } from "./ctx";
import { SetSheet } from "./SetUI";
import { I } from "./ui";

/* Store tools (Dec 4, the founder: "make ui for store tools and ux 100x better like anthropic and openai, focus one
   thing per action"). It was a menu of seven bare names, and each one opened differently: three as a panel pushed into
   the page, three as a side sheet, one as a dialog in the middle.

   Now, as the tools menus in Claude and ChatGPT do it: one list, each tool a verb that says what it does and one line
   that says what you get. And (the founder, later: "make it so odelia can use the store tools herself without the
   customer needing to touch") a tap hands the tool to Odelia, who does it with her own tools (src/live.ts: plan_stores,
   replicate_store, check_stores, store_checks, share_status_link, answer_questionnaire, value_report,
   share_with_headquarters) and asks only for what she can't know, like the addresses of stores not yet opened. Open, at
   the row's end, is the screen, for doing it yourself; it opens in the same sheet, with the way back to this list at
   its top and its one action at its bottom. */

import { askFor, type ToolKey } from "./storeAsk";
export type { ToolKey };
type Tool = { key: ToolKey; icon: keyof typeof I; name: [string, string]; line: [string, string] };

/** The tools that apply: with no store yet, only the two that start one. */
export function toolsFor(o: { stores: number; owner: boolean; account: boolean }): Tool[] {
  const all: (Tool & { needs?: "store" | "owner-account" })[] = [
    { key: "plan", icon: "store", name: ["Plan new stores", "规划新门店"], line: ["Paste addresses. Every license, fee and file-by date for each.", "粘贴地址，列出每家店的执照、规费和提交日期。"] },
    { key: "copy", icon: "copy", name: ["Copy a store to new places", "把一家门店复制到新地点"], line: ["What carries over and what's new, from a store that works.", "从运营良好的门店出发：哪些沿用，哪些新增。"], needs: "store" },
    { key: "check", icon: "find", name: ["Check stores you already run", "检查已开业的门店"], line: ["The gaps and the renewals at risk, from the registry.", "从登记记录找出缺口和临期续证。"] },
    { key: "checks", icon: "check", name: ["See every check", "查看全部检查"], line: ["What passes and what fails, store by store.", "每家门店哪些通过，哪些未通过。"], needs: "store" },
    { key: "share", icon: "shield", name: ["Share a status link", "共享状态链接"], line: ["Show a landlord or insurer your licenses are in order.", "向房东或保险公司证明执照齐全有效。"], needs: "store" },
    { key: "answer", icon: "message", name: ["Answer a questionnaire", "回答合规问卷"], line: ["Paste the questions. Answers come from your records.", "粘贴问题，按您的记录逐条作答。"], needs: "store" },
    { key: "report", icon: "spark", name: ["See what Placetta delivered", "查看快哉完成的工作"], line: ["Filings, renewals and hours saved, to share.", "申报、续期和节省的时间，可分享。"], needs: "store" },
    { key: "hq", icon: "hq", name: ["Share with headquarters", "与总部共享"], line: ["A live view of every store for your franchisor.", "让加盟总部实时查看每家门店。"], needs: "owner-account" },
  ];
  return all.filter(t => !t.needs || (t.needs === "store" ? o.stores > 0 : o.owner && o.account && o.stores > 0));
}

export function StoreTools({ onPick, onClose }: { onPick: (k: ToolKey) => void; onClose: () => void }) {
  const { lang, ws, cloud, ask } = useApp();
  const zh = lang === "zh";
  const tools = toolsFor({ stores: (ws.stores ?? []).length, owner: !cloud || !!cloud.owner, account: !!cloud });
  const hand = (k: ToolKey) => { onClose(); ask(askFor(k, ws.stores ?? [], zh)); };
  return (
    <SetSheet title={zh ? "门店工具" : "Store tools"} sub={zh ? "点一下，Odelia 替您完成。想自己操作，点“打开”。" : "Tap one and Odelia does it. Open one to do it yourself."} onClose={onClose} className="stl-body">
      <ul className="stl">
        {tools.map(t => {
          const Ic = I[t.icon];
          return (
            <li key={t.key} className="stl-li">
              <button type="button" className="stl-r" data-tool={t.key} onClick={() => hand(t.key)}>
                <span className="stl-ic" aria-hidden="true"><Ic /></span>
                <span className="stl-tx"><b>{zh ? t.name[1] : t.name[0]}</b><small>{zh ? t.line[1] : t.line[0]}</small></span>
              </button>
              <button type="button" className="lnk stl-own" data-open={t.key} onClick={() => onPick(t.key)} aria-label={zh ? `自己打开：${t.name[1]}` : `Open ${t.name[0]} to do it yourself`}>{zh ? "打开" : "Open"}</button>
            </li>
          );
        })}
      </ul>
    </SetSheet>
  );
}
