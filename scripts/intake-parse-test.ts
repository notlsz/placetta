/* Sign-up's paste and drop reading (src/intakeParse.ts): what an owner pastes or drops fills the last screen of
   onboarding. Run from scripts/home-next-test.ts (npm run test:home). */
import { readLabeled, readPasted } from "../src/intakeParse";

type Ok = (cond: unknown, m: string, detail?: unknown) => void;

export function intakeParseTests(ok: Ok) {
  console.log("\n# Sign-up: reading a paste or a dropped document");
  const sig = readPasted("Mei Chen | Owner\nLucky Leaf Tea LLC\n1 N First St, San Jose, CA 95113\n(408) 555-0142\nluckyleaftea.com");
  ok(sig.owner?.value === "Mei Chen" && sig.legal?.value === "Lucky Leaf Tea LLC" && sig.address?.value === "1 N First St, San Jose, CA 95113" && sig.website?.value === "luckyleaftea.com" && sig.phone?.value === "(408) 555-0142",
    "an email signature: the owner, the company, the address, the website and the phone", sig);
  const cp575 = readPasted("Department of the Treasury\nInternal Revenue Service\nWe assigned you an Employer Identification Number (EIN) 88-1234471\nMOONLEAF TEA LLC\nMEI LIN SOLE MBR\n100 N FIRST ST\nSAN JOSE, CA 95113");
  ok(cp575.ein?.value === "88-1234471" && /MOONLEAF TEA LLC/.test(cp575.legal?.value ?? "") && /assigned you/.test(cp575.ein?.quote ?? ""), "an IRS EIN letter: the EIN with its words, and the company", cp575);
  const arts = readPasted("ARTICLES OF ORGANIZATION\n1. Name of the limited liability company: Golden Pot Hot Pot LLC\n2. Street address: 4521 Campus Dr, Irvine, CA 92612\nOrganizer: Jason Wu");
  ok(arts.legal?.value === "Golden Pot Hot Pot LLC" && arts.address?.value === "4521 Campus Dr, Irvine, CA 92612" && arts.owner?.value === "Jason Wu", "articles of organization: name, address and organizer", arts);
  const url = readPasted("https://www.goldenpot.com/menu");
  ok(url.website?.value === "goldenpot.com" && !url.legal && !url.owner, "a website address: the website only", url);
  ok(!readPasted("hello there").legal && !readPasted("Thanks, see you soon").owner, "plain words read as nothing");

  console.log("\n# Business facts: a line that names what it holds, in English or Chinese (2026-12-03)");
  const zh = readPasted("快哉客户介绍\n公司名称：晴川茶业有限公司\n法定代表人： 陈美\n地址：加州洛杉矶市春街 123 号\n联系电话：(213) 555-0142\n邮箱地址: mei@qingchuantea.com\n官网：https://www.qingchuantea.com/\n税号：12-3456789\n我们的门店地址在市中心，欢迎光临。");
  ok(zh.legal?.value === "晴川茶业有限公司" && zh.owner?.value === "陈美" && zh.address?.value === "加州洛杉矶市春街 123 号" && zh.phone?.value === "(213) 555-0142" && zh.email?.value === "mei@qingchuantea.com" && zh.website?.value === "qingchuantea.com" && zh.ein?.value === "12-3456789",
    "a Chinese introduction of the business: name, representative, address, phone, email, website and tax number, each by its label", zh);
  ok(zh.legal?.quote === "公司名称：晴川茶业有限公司" && zh.address?.quote === "地址：加州洛杉矶市春街 123 号", "each carries the line it came from");
  const pdf = readLabeled("Legal name   Qingchuan Tea LLC\nEIN  123456789\n1. Website: www.Qingchuantea.com/\n地址\u3000\u3000上海市徐汇区漕溪北路 88 号");
  ok(pdf.legal?.value === "Qingchuan Tea LLC" && pdf.ein?.value === "12-3456789" && pdf.website?.value === "qingchuantea.com" && pdf.address?.value === "上海市徐汇区漕溪北路 88 号",
    "a PDF's label and value set apart by spaces (or a full-width space), a numbered line, an EIN with no dash", pdf);
  const bad = readLabeled("Phone: call us any time\nOwner: 12345 Main\nEIN: pending\nEmail: ask at the counter\nWebsite: coming soon\n地址：无");
  ok(!bad.phone && !bad.owner && !bad.ein && !bad.email && !bad.website && !bad.address, "a label with a value that can't be one is left alone", bad);
  const mix = readPasted("Mei Chen | Owner\nLucky Leaf Tea LLC\n1 N First St, San Jose, CA 95113\nLegal name: Lucky Leaf Tea Holdings, Inc.");
  ok(mix.legal?.value === "Lucky Leaf Tea Holdings, Inc." && mix.owner?.value === "Mei Chen", "what a line says of itself wins over what was guessed from the shape of the words", mix);
  ok(!readLabeled("我们的门店地址在市中心，欢迎光临。\nTell me more about the address\nOwners love it").address && !readLabeled("电话里说过了").phone, "a label inside a sentence is not a label");
}
