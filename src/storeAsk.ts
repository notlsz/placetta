/* What a tap in Store tools hands Odelia (src/StoreTools.tsx): each tool's job in the owner's words, with what she
   should ask for when she can't know it. Its own module, with no screen in it, so the sample's agent (src/agent.ts)
   and its test (scripts/demo-quality.ts) read the same words the button sends. */

export type ToolKey = "plan" | "copy" | "check" | "checks" | "share" | "answer" | "report" | "hq";

/** What a tap asks Odelia: the tool's job in the owner's words, with what she should ask for when she can't know it. */
export const ASK: Record<ToolKey, [string, string]> = {
  plan: ["Plan new stores for me. Ask me for the addresses, then give me every license, fee and file-by date for each.", "帮我规划新门店。先问我地址，然后列出每家店的执照、规费和提交日期。"],
  copy: ["Copy one of our stores to new places. Ask me which store and where.", "把我们的一家门店复制到新地点。先问我是哪家店、开到哪里。"],
  check: ["Check every store we run against what its city requires, and tell me only what needs me.", "按各城市的要求检查我们的每家门店，只告诉我需要我处理的事项。"],
  checks: ["Run every check on our stores and tell me what's failing.", "运行我们门店的全部检查，告诉我哪些未通过。"],
  share: ["Get a status link ready to show a landlord or an insurer our licenses are in order. Ask me which store and who it's for.", "准备一个状态链接，向房东或保险公司证明我们执照齐全。先问我是哪家店、给谁看。"],
  answer: ["Answer a compliance questionnaire from our records. I'll paste the questions.", "根据我们的记录回答一份合规问卷。我会粘贴问题。"],
  report: ["Show me what Placetta has delivered for us, store by store.", "告诉我快哉为我们完成了哪些工作，按门店列出。"],
  hq: ["Share our stores' status with our headquarters. Ask me for their email.", "与总部共享我们门店的状态。先问我总部的邮箱。"],
};

/** The job a tap hands her, for this workspace: with one store, she isn't asked which store. */
export function askFor(k: ToolKey, stores: { name: { en: string; zh: string } }[], zh: boolean): string {
  const one = stores.length === 1 ? stores[0].name : null;
  if (one && k === "copy") return zh ? `把我们的${one.zh}门店复制到新地点。先问我开到哪里。` : `Copy our ${one.en} store to new places. Ask me where.`;
  if (one && k === "share") return zh ? `为${one.zh}准备一个状态链接，向房东或保险公司证明我们执照齐全。先问我给谁看。` : `Get a status link ready for ${one.en} to show a landlord or an insurer our licenses are in order. Ask me who it's for.`;
  return zh ? ASK[k][1] : ASK[k][0];
}

