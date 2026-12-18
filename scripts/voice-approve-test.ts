// Approving by voice (src/voiceApprove.ts): what counts as "approve" said aloud, what Odelia reads back, and that only
// what could share one tap goes by voice. Run from scripts/agent-test.ts.
import { readFileSync } from "node:fs";
import { readbackOf, saidApprove, voicePick } from "../src/voiceApprove";
import { B, same } from "../src/bi";
import { oneTap } from "../src/today";
import type { Approval } from "../src/model";
import { card, seller as sellerOf, ws } from "./autopilot-test";
import type { Application } from "../src/model";

// complete and with nothing for the second look to flag (no registry form behind it asking for more lines)
const seller = (over: Partial<Application> = {}) => sellerOf({ official: undefined, ...over });

type Ok = (cond: unknown, m: string, detail?: unknown) => void;
type Eq = (a: unknown, b: unknown, m: string) => void;

const TODAY = "2026-10-27";

export function voiceApproveTests(ok: Ok, eq: Eq) {
  console.log("\n# Approving by voice: what counts as \"approve\"");
  for (const s of ["approve", "Approve.", "approve it", "Yes, approve it.", "OK approve", "Okay, go ahead and approve.", "Odelia, approve that.", "please approve", "I approve", "批准", "批准。", "批准吧", "好，批准", "可以批准", "确认批准", "批准啦", "唔該批准", "批準", "Approve"])
    eq(saidApprove(s), "one", `"${s}" is an approval`);
  for (const s of ["approve all", "Approve them all.", "approve both", "yes approve everything", "approve all of them please", "全部批准", "都批准吧", "全部批準", "一起批准"])
    eq(saidApprove(s), "all", `"${s}" approves everything ready`);
  for (const s of ["don't approve", "do not approve it", "not yet, don't approve", "no", "approve?", "should I approve it", "what does approve mean", "why approve", "approve it tomorrow", "wait, approve", "cancel", "不批准", "别批准", "先别批准", "批准吗", "为什么要批准", "唔批准", "未批准", "approve the health permit and email the landlord", "I'll approve it later", "disapprove", "", "renew my seller's permit"])
    eq(saidApprove(s), null, `"${s}" is not an approval`);
  eq(saidApprove("approve ".repeat(20)), null, "a long run of words is never one");

  console.log("\n# Approving by voice: the readback and which one");
  const one = ws([seller({ fees: [{ label: same("Fee"), amount: 25 }] })], null, [card(seller(), { does: [B("Fill CDTFA's registration online.", "在 CDTFA 网站在线填写登记。")] })]);
  const p1 = voicePick(one, TODAY, { account: true, filings: true }, "one");
  ok("go" in p1 && p1.go.length === 1 && p1.go[0] === "ap-seller", "one filing ready: \"approve\" approves it", p1);
  ok(/File the Seller's permit/.test(p1.readback.en) && /California Department of Tax and Fee Administration|CDTFA/.test(p1.readback.en) && /\$25/.test(p1.readback.en) && /Fill CDTFA's registration/.test(p1.readback.en), "and reads back what she'll file, its agency, its fee and her first step", p1.readback.en);
  ok(/提交/.test(p1.readback.zh) && /\$25/.test(p1.readback.zh) && !/[A-Za-z]{12,}/.test(p1.readback.zh.replace(/California Department of Tax and Fee Administration|CDTFA/g, "")), "in Chinese too", p1.readback.zh);
  ok(!/[•·—]/.test(p1.readback.en + p1.readback.zh), "with no bullets, dots or em dashes");
  // a fee read aloud is said in its own currency, never as dollars
  for (const [cur, sign] of [["HKD", "HK\\$"], ["CNY", "CN¥|¥"], ["GBP", "£"], ["EUR", "€"], ["JPY", "¥"]] as const) {
    const abroad = seller({ currency: cur, fees: [{ label: same("Fee"), amount: 1200 }] });
    const rb = readbackOf(ws([abroad]), card(abroad));
    ok(new RegExp(`(${sign})1,200`).test(rb.en) && !/(^|[^A-Z])\$1,200/.test(rb.en) && new RegExp(`(${sign})1,200`).test(rb.zh), `a ${cur} fee is read back in ${cur}, not dollars`, rb);
  }
  const payHk: Approval = { id: "payhk", kind: "pay", app: "seller", title: B("Pay the licence fee", "支付牌照费"), does: [], action: B("Pay", "付款"), fee: 5000 };
  const rbp = readbackOf(ws([seller({ currency: "HKD" })], null, [payHk]), payHk);
  ok(/HK\$5,000/.test(rbp.en), "a payment's fee in its application's currency too", rbp.en);
  const free = readbackOf(ws([seller()]), card(seller()));
  ok(!/fee is/i.test(free.en), "no fee line when the agency charges nothing", free.en);

  // more than one: "approve" alone doesn't guess
  const a = seller(), b2 = seller({ id: "seller2", name: B("Second seller's permit", "第二份销售许可证") });
  const two = ws([a, b2], null);
  const p2 = voicePick(two, TODAY, { account: true, filings: true }, "one");
  ok(!("go" in p2) && !("open" in p2) && /2 things are waiting/.test(p2.readback.en) && /approve all/.test(p2.readback.en), "two waiting: \"approve\" alone approves nothing and says to say \"approve all\"", p2.readback.en);
  const p3 = voicePick(two, TODAY, { account: true, filings: true }, "all");
  ok("go" in p3 && p3.go.length === 2 && /Approving 2/.test(p3.readback.en), "\"approve all\" approves both, each read back", p3);
  eq("go" in p3 ? [...p3.go].sort() : [], [...oneTap(two, TODAY, { account: true, filings: true }).ids].sort(), "exactly what Home's one tap would approve");
  const p4 = voicePick(two, TODAY, { account: true, filings: true, open: "ap-seller2" }, "one");
  ok("go" in p4 && p4.go.join() === "ap-seller2", "with a card open, \"approve\" means that card", p4);
  const p5 = voicePick(two, TODAY, { account: true, filings: true, held: id => id === "ap-seller" }, "one");
  ok("go" in p5 && p5.go.join() === "ap-seller2", "one already approved and in its undo window isn't waiting any more", p5);

  console.log("\n# Approving by voice: what still needs its card");
  const pay: Approval = { id: "pay1", kind: "pay", title: B("Pay the health permit fee", "支付卫生许可费"), does: [], action: B("Pay", "付款"), fee: 450, url: "https://example.gov/pay" };
  const pp = voicePick(ws([], null, [pay]), TODAY, { account: true, filings: true }, "one");
  ok("open" in pp && pp.open === "pay1" && /you pay it yourself/i.test(pp.readback.en) && /opened it/.test(pp.readback.en), "a payment is never approved by voice: its card opens, saying why", pp);
  const incomplete = seller({ fields: [{ id: "n", label: same("Business name"), value: "" }] });
  const pi = voicePick(ws([incomplete], null), TODAY, { account: true, filings: true }, "one");
  ok("open" in pi && /Not complete/.test(pi.readback.en), "a filing that isn't complete opens its card", pi);
  const pn = voicePick(ws([seller()], null), TODAY, { account: true, filings: false }, "one");
  ok("open" in pn && /monthly plan/.test(pn.readback.en), "a filing the plan doesn't cover opens its card", pn);
  const second = voicePick(ws([seller()], null, [card(seller(), { second: { by: [], rule: "r" } })]), TODAY, { account: true, filings: true }, "all");
  ok("open" in second && /two owners/.test(second.readback.en), "one a business rule gives to two owners opens its card, even for \"approve all\"", second);
  const mixed = voicePick(ws([seller()], null, [card(seller()), pay]), TODAY, { account: true, filings: true }, "all");
  ok("go" in mixed && mixed.go.join() === "ap-seller" && /1 more needs its card/.test(mixed.readback.en), "\"approve all\" leaves the payment on its card and says so", mixed);
  const none = voicePick(ws([], null, []), TODAY, { account: true, filings: true }, "one");
  ok(!("go" in none) && /Nothing is waiting/.test(none.readback.en), "nothing waiting: she says so");

  console.log("\n# Approving by voice: the button's own path");
  const app = readFileSync("src/App.tsx", "utf8");
  const body = app.slice(app.indexOf("voiceRef.current = (v: Said"), app.indexOf("/* ---- Owner controls"));
  ok(/batch\.now = Promise\.resolve\(approve\(id\)\)/.test(body) && !/fileOne|run\(\{ approve/.test(body), "a voice approval goes through approve(), the button's checks and undo window, never around them");
  ok(/if \(voice\) \{ const v = saidApprove\(q\)/.test(app), "only something said aloud is taken as an approval (typed text goes to Odelia)");
  const comp = readFileSync("src/Composer.tsx", "utf8");
  ok(/dictated\.current && \(saidApprove\(q\) \|\| saidUndo\(q\) \|\| undoByName\(q\)\)/.test(comp), "dictated into the box and sent, it's still spoken");
}
