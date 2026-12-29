// What a traveler is written to about their visa order after the first email and the application (order.ts visaEmails,
// src/visas/prepare.ts preparedText): the reminders and the refund. Each carries the way to the order's own page, where
// one press settles it, and none asks for a passport number. Words only; sweep.ts sends them. Tested in tell_test.ts.
import { arrivalCard } from "../../../src/visas/arrival.ts";
import { checkedOf } from "../../../src/visas/checked.ts";
import { tripAt } from "./order.ts";

export type About = { session: string; ref: string; to: string; from: string; lang: string; cents?: number; reason?: string | null; checked?: unknown };
export type Letter = { subject: string; text: string };
export type Remind = "nudge" | "settle" | "send" | "decision" | "before";
const usd = (c = 0) => `$${(c / 100).toLocaleString("en-US", { minimumFractionDigits: c % 100 ? 2 : 0 })}`;
const sign = (zh: boolean) => (zh ? "\n\n直接回复本邮件即可联系我们。\n\n快哉" : "\n\nReply to this email to reach us.\n\nPlacetta");

/** Why the fee went back, in the traveler's words. The page (site/visas-thanks.js WHY) says the same. */
export const WHY: Record<string, [string, string]> = {
  unneeded: ["Odelia read that government's own rule, and your passport has no visa to apply for before a short visit. If you're going to work or study, ask its embassy first.", "Odelia 查阅了该国政府的官方规定：持你的护照短期前往，出行前无需申请签证。如果是去工作或学习，请先咨询该国使馆。"],
  unconfirmed: ["Odelia couldn't confirm the rule for your passport on the government's own pages in time, so you shouldn't pay for it. Please ask that country's embassy before you book anything.", "Odelia 未能在约定日期前从政府官方页面确认针对你护照的规定，因此不收取费用。预订前请先咨询该国使馆。"],
  unprepared: ["Odelia couldn't prepare the application by the day we promised.", "Odelia 未能在约定日期前备好申请。"],
  duplicate: ["You paid for this trip twice, so this one goes back. Your other order carries on as it was.", "你为同一行程付了两次款，这一笔已退回。另一笔订单照常办理。"],
  purpose: ["Odelia couldn't confirm that this visa covers why you're going.", "Odelia 无法确认此签证是否涵盖你的出行目的。"],
  team: ["", ""],
};

export function reminder(kind: Remind, o: About, place: string, site: string): Letter {
  const zh = o.lang === "zh", url = tripAt(o.session, site), card = arrivalCard(o.to, o.from);
  const t: Record<Remind, [Letter, Letter]> = {
    nudge: [{ subject: `One step left: your ${place} visa order ${o.ref}`, text: `Your order ${o.ref} is paid. All that's left is your trip, about a minute, and Odelia prepares the application the moment you send it:\n\n${url}\n\nWe never ask for your passport number. If you don't need it any more, reply to this email.\n\nPlacetta` },
      { subject: `还差一步：你的${place}签证订单 ${o.ref}`, text: `你的订单 ${o.ref} 已付款。只差行程信息，大约一分钟，Odelia 收到后立即准备申请：\n\n${url}\n\n我们从不索要护照号码。如不再需要，回复此邮件即可。\n\n快哉` }],
    settle: [{ subject: `One thing to settle: your ${place} visa order ${o.ref}`, text: `Odelia has your answers, and one thing has to be settled before you apply. Your order's page says what it is, and one press there settles it:\n\n${url}${sign(false)}` },
      { subject: `有一处需要你确认：你的${place}签证订单 ${o.ref}`, text: `Odelia 已收到你的信息，申请前还有一处需要确认。订单页面写明了是什么，在那里点一下即可：\n\n${url}${sign(true)}` }],
    send: [{ subject: `Have you sent your ${place} visa application? (${o.ref})`, text: `Odelia has your ${place} application ready, and the government only starts once you send it:\n\n${url}\n\nIf you've sent it already, open the same page and press "I've sent it". Odelia then stops reminding you to send it.${sign(false)}` },
      { subject: `你的${place}签证申请提交了吗？（${o.ref}）`, text: `Odelia 已备好你的${place}签证申请，提交之后政府才会开始审理：\n\n${url}\n\n如果已经提交，请打开同一页面，点“我已提交”，之后就不会再提醒你提交。${sign(true)}` }],
    decision: [{ subject: `Any news on your ${place} visa? (${o.ref})`, text: `The government sends its decision to you, not to us, so look in your inbox and its spam folder for it. When it's there, tell Odelia with one press and she shows you what comes next:\n\n${url}${sign(false)}` },
      { subject: `你的${place}签证有结果了吗？（${o.ref}）`, text: `审批结果由政府直接发给你，不会发给我们，请查看你的邮箱和垃圾邮件。收到后点一下告诉 Odelia，她会告诉你接下来做什么：\n\n${url}${sign(true)}` }],
    before: [{ subject: `Before you fly to ${place} (${o.ref})`, text: `You're nearly there. Check that the name, passport number and dates on your visa match your passport, and keep a copy on your phone and one on paper.${card ? `\n\n${card.say.en}\n${card.url}` : ""}\n\nYour order's page has it all:\n\n${url}\n\nHave a good trip.${sign(false)}` },
      { subject: `前往${place}之前（${o.ref}）`, text: `就快出发了。请核对签证上的姓名、护照号码和日期与护照一致，手机里存一份，再打印一份。${card ? `\n\n${card.say.zh}\n${card.url}` : ""}\n\n订单页面上有全部信息：\n\n${url}\n\n旅途愉快。${sign(true)}` }],
  };
  return t[kind][zh ? 1 : 0];
}

export function refundEmail(o: About, place: string): Letter {
  const zh = o.lang === "zh", card = o.reason === "unneeded" ? arrivalCard(o.to, o.from) : null;
  // no visa needed: the government's sentence with its page, and the form it still asks of everyone, since they are going
  const said = o.reason === "unneeded" ? (checkedOf(o.checked)?.facts ?? []).filter((x) => x.answers).slice(0, 2).map((x) => `${zh ? x.say_zh : x.say_en} ${x.url}`) : [];
  const why = [(WHY[o.reason ?? "team"] ?? WHY.team)[zh ? 1 : 0], ...said, ...(card ? [`${zh ? card.say.zh : card.say.en} ${card.url}`] : [])].filter(Boolean).join("\n\n");
  return zh
    ? { subject: `已退款：你的${place}签证订单 ${o.ref}`, text: `订单 ${o.ref} 的 ${usd(o.cents)} 已全额退回你付款时使用的银行卡或钱包，银行通常需要 5 到 10 个工作日入账。${why ? `\n\n${why}` : ""}${sign(true)}` }
    : { subject: `Refunded: your ${place} visa order ${o.ref}`, text: `The full ${usd(o.cents)} for order ${o.ref} is on its way back to the card or wallet you paid with. Banks usually take 5 to 10 business days to show it.${why ? `\n\n${why}` : ""}${sign(false)}` };
}
