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


/* A tap whose job starts with a question is asked at once (2026-12-09, the founder: "As soon as user sends or finishes
   odelia is already done or almost within 1 seconds"). In production "Copy one of our stores to new places. Ask me
   which store and where." took 7.5 s: a model round only to call ask_owner with what the tap already says it needs.
   The same fields show the moment it's tapped, and the answers go to Odelia with the job (the chat's history carries
   the tap's words and her question), so nothing about the work changes. Only these words, exactly as the tap sends them. */
export type Asked = { say: { en: string; zh: string }; asks: { id: string; label: string; kind: "text" | "choice"; options?: string[]; hint?: string }[] };
const STARTS: ToolKey[] = ["plan", "copy", "share", "hq"];
export function firstAsk(text: string, stores: { name: { en: string; zh: string } }[], zh: boolean): Asked | null {
  const k = STARTS.find(x => askFor(x, stores, zh) === text.trim());
  if (!k) return null;
  const many = stores.length > 1, names = stores.map(s => (zh ? s.name.zh : s.name.en)).filter(Boolean);
  const which = many ? [names.length <= 8 ? { id: "q1", label: zh ? "哪家门店" : "Which store", kind: "choice" as const, options: names } : { id: "q1", label: zh ? "哪家门店" : "Which store", kind: "text" as const, hint: names.slice(0, 3).join(", ") }] : [];
  switch (k) {
    case "plan": return { say: { en: "Which addresses? I'll give you every license, fee and file-by date for each.", zh: "开在哪些地址？我会列出每家店的执照、规费和提交日期。" },
      asks: [{ id: "q1", label: zh ? "新门店地址" : "The new stores' addresses", kind: "text", hint: zh ? "每行一个：街道、城市、州" : "One a line: street, city, state" }] };
    case "copy": return { say: many ? { en: "Which store, and where to? I'll map what each new place needs from it.", zh: "复制哪家店，开到哪里？我会据此梳理每个新地点需要办的事项。" } : { en: "Where to? I'll map what each new place needs from it.", zh: "开到哪里？我会据此梳理每个新地点需要办的事项。" },
      asks: [...which, { id: many ? "q2" : "q1", label: zh ? "开到哪里" : "Where to", kind: "text", hint: zh ? "城市，或完整地址" : "Cities, or full addresses" }] };
    case "share": return { say: many ? { en: "Which store, and who is it for? I'll get the link ready to show them.", zh: "哪家门店，给谁看？我会准备好链接。" } : { en: "Who is it for? I'll get the link ready to show them.", zh: "给谁看？我会准备好链接。" },
      asks: [...which, { id: many ? "q2" : "q1", label: zh ? "给谁看" : "Who it's for", kind: "text", hint: zh ? "例如：房东、保险公司" : "e.g. our landlord, our insurer" }] };
    case "hq": return { say: { en: "What's headquarters' email? I'll share the stores' status with them.", zh: "总部的邮箱是什么？我会把门店状态共享给他们。" },
      asks: [{ id: "q1", label: zh ? "总部邮箱" : "Headquarters' email", kind: "text", hint: "name@company.com" }] };
    default: return null;
  }
}
