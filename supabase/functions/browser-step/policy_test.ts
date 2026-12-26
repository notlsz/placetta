import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { arrived, commitEl, factsForModel, judge, judgeLive, judgeQuick, judgeRun, knownOf, MAX_RUN, offLimits, ownerStep, pageForModel, quickSteps, readAction, readActions, readLiveAction, readPage, secretEl, siteOf, staysOnPage, wantsFilling, within, withQuick, type Action, type El, type Page } from "./policy.ts";

const page = (over: Partial<Page> = {}): Page => ({
  url: "https://www.sos.ca.gov/", title: "Business filing", text: "File your Statement of Information.",
  els: [
    { i: 1, tag: "input", type: "text", label: "Business name" },
    { i: 2, tag: "input", type: "password", label: "Password", value: "hunter2" },
    { i: 3, tag: "button", type: "submit", label: "Submit filing" },
    { i: 4, tag: "button", type: "button", label: "Next page" },
    { i: 5, tag: "input", type: "text", label: "Card number", autocomplete: "cc-number" },
    { i: 6, tag: "button", type: "submit", label: "Search" },
  ], ...over,
});

Deno.test("an ordinary click or a typed business name goes straight through", () => {
  assertEquals(judge({ kind: "click", i: 4 }, page()), { go: { kind: "click", i: 4 } });
  assert("go" in judge({ kind: "type", i: 1, text: "Lotus Tea LLC" }, page()));
  assert("go" in judge({ kind: "click", i: 6 }, page()), "a search button is not a commitment");
});
Deno.test("a click that files, pays, sends or agrees waits for the owner's yes", () => {
  const v = judge({ kind: "click", i: 3 }, page());
  assert("approve" in v && /Submit filing/.test(v.why.en) && /提交/.test(v.why.zh));
  for (const label of ["Pay $25.00", "Place order", "Send", "I agree", "E-sign and submit", "Delete account", "Confirm payment"]) assert(commitEl({ i: 9, tag: "button", label }), label);
});
Deno.test("Odelia never types a password, a code, a card or an ID number", () => {
  assertEquals((judge({ kind: "type", i: 2, text: "x" }, page()) as { reason: string }).reason, "secret");
  assertEquals((judge({ kind: "type", i: 5, text: "4111" }, page()) as { reason: string }).reason, "secret");
  for (const label of ["Social Security Number", "One-time code", "Routing number", "Passport number", "CVV"]) assert(secretEl({ i: 9, tag: "input", label }), label);
  assert(!secretEl({ i: 9, tag: "input", label: "Business name" }));
});
Deno.test("a CAPTCHA stops everything but a question to the owner", () => {
  const p = page({ frames: ["https://www.google.com/recaptcha/api2/anchor"] });
  assertEquals((judge({ kind: "click", i: 4 }, p) as { reason: string }).reason, "captcha");
  assert("go" in judge({ kind: "ask", question: "Solve it?" }, p));
});
Deno.test("only web addresses, and only elements that are on the page", () => {
  assertEquals((judge({ kind: "navigate", url: "javascript:alert(1)" }, page()) as { reason: string }).reason, "unsafe_url");
  assertEquals((judge({ kind: "navigate", url: "file:///etc/passwd" }, page()) as { reason: string }).reason, "unsafe_url");
  assert("go" in judge({ kind: "navigate", url: "https://bizfileonline.sos.ca.gov/" }, page()));
  assertEquals((judge({ kind: "click", i: 99 }, page()) as { reason: string }).reason, "bad_action");
});
Deno.test("the model never sees a secret's value, and the page is fenced as data", () => {
  const t = pageForModel(page());
  assert(!t.includes("hunter2") && t.includes("[filled by the owner]") && t.startsWith("<page ") && t.includes("</page>"));
});
Deno.test("a form inside a frame: its address goes to the model, to be opened as a page of its own", () => {
  const p = readPage({ url: "https://www.sanjoseca.gov/licenses", els: [], text: "Apply online below.", embeds: ["https://aca-prod.accela.com/SANJOSE/Cap/CapHome.aspx", "https://www.google.com/recaptcha/api2/anchor?k=x", "javascript:alert(1)", "https://www.america.gov/x", 5] })!;
  const t = pageForModel(p);
  assert(t.includes("<frames_not_read>") && t.includes(`"https://aca-prod.accela.com/SANJOSE/Cap/CapHome.aspx"`), t);
  for (const never of ["recaptcha", "javascript:", "america.gov"]) assert(!t.includes(never), never);
  assert(!pageForModel(page()).includes("frames_not_read"), "a page with no frame says nothing of frames");
  // opening it is a navigate like any other: on the same site it goes, on another it waits for the owner's yes
  const go = judge({ kind: "navigate", url: "https://aca-prod.accela.com/SANJOSE/Cap/CapHome.aspx" }, p);
  assert("approve" in go && go.leave === "https://aca-prod.accela.com/SANJOSE/Cap/CapHome.aspx" && /accela\.com/.test(go.why.en));
});
Deno.test("answers and pages are read strictly", () => {
  assertEquals(readAction({ kind: "rm -rf" }), null);
  assertEquals(readAction({ kind: "click", i: "2" }), { kind: "click", i: 2, say: undefined });
  assertEquals(readAction({ kind: "click" }), null);
  assertEquals(readPage({ url: 5 }), null);
  const p = readPage({ url: "https://a.gov/", els: [{ i: 1, label: "x".repeat(900), tag: "a" }, { label: "no number" }], text: "y".repeat(20000) })!;
  assertEquals(p.els.length, 1); assertEquals(p.els[0].label.length, 300); assertEquals(p.text.length, 8000);
});
Deno.test("a click that files, pays, sends or agrees waits for the owner's yes in every language (2026-12-13 bug hunt)", () => {
  // the word list was English only: a "付款", "Pagar", "提交" or "Absenden" button went straight through
  for (const label of ["Enviar", "Pagar", "Presentar solicitud", "Acepto los términos", "Soumettre", "Payer", "J'accepte", "Absenden", "Bezahlen", "Ich stimme zu", "提交", "递交申请", "付款", "支付", "签署", "我同意", "购买", "送出", "送信", "支払う", "購入", "제출", "결제", "동의합니다", "Gửi", "Thanh toán", "Nộp hồ sơ", "Отправить", "Оплатить"]) {
    assert(commitEl({ i: 9, tag: "button", type: "button", label }), label);
  }
  for (const label of ["Next page", "Buscar", "Siguiente", "下一步", "搜索", "Weiter", "Suivant", "Ver detalles"]) assert(!commitEl({ i: 9, tag: "button", type: "button", label }), label);
});
Deno.test("Odelia never types a password, a code, a card or an ID number in any language (2026-12-13 bug hunt)", () => {
  for (const label of ["Contraseña", "Mot de passe", "Passwort", "密码", "密碼", "パスワード", "비밀번호", "Mật khẩu", "Пароль", "Código de verificación", "验证码", "認証コード", "인증번호", "Número de Seguro Social", "社會安全號碼", "身份证号码", "护照号码", "Soc. Sec. No.", "SS#", "OwnerSSN1", "Número de tarjeta", "卡号", "DL #", "Número de cuenta", "Kontonummer"]) {
    assert(secretEl({ i: 9, tag: "input", label }), label);
  }
  // the owner's name and the business's own numbers stay Odelia's to type
  for (const label of ["Account holder name", "Name on card", "Email address for your account", "EIN", "Federal Employer Identification Number (FEIN)", "Tax ID", "Card type", "Username", "企业名称", "Phone number"]) {
    assert(!secretEl({ i: 9, tag: "input", label }), label);
  }
});

/* live: Odelia acting by voice on NYC's Online Licensing (Accela Citizen Access); the labels below are that system's
   standard ones as Accela ships them, not read from the live NYC portal (it refuses automated readers) */
const aca = (els: El[]): Page => ({ url: "https://a816-hlst.nyc.gov/CitizenAccess/Cap/CapApplyDisclaimer.aspx", title: "NYC Online Licensing", text: "", els });
const el = (i: number, label: string, over: Partial<El> = {}): El => ({ i, tag: "input", type: "text", label, ...over });
Deno.test("live: ordinary fields, choices and wizard buttons are Odelia's", () => {
  const p = aca([el(1, "Business Name: *"), el(2, "Trade Name (DBA):"), el(3, "Borough:", { tag: "select", type: undefined }), el(4, "Continue Application »", { tag: "a", type: undefined }),
    el(5, "Seating: Outdoor seating", { type: "checkbox" }), el(6, "Next", { tag: "button", type: "submit" })]);
  for (const a of [{ kind: "fill", i: 1, text: "Lotus Tea LLC" }, { kind: "fill", i: 2, text: "Lotus Tea" }, { kind: "choose", i: 3, option: "Queens" }, { kind: "click", i: 4 }, { kind: "tick", i: 5, on: true }, { kind: "click", i: 6 }, { kind: "point", i: 1, note: "here" }, { kind: "scroll", dir: "down" }] as const) {
    assert("go" in judgeLive(a, p), JSON.stringify(a));
  }
});
Deno.test("live: the owner's steps are never Odelia's, not even after a yes: she points at them", () => {
  const p = aca([el(1, "I have read and accepted the above terms.", { type: "checkbox" }), el(2, "Signature: type your full name to sign"), el(3, "Food Protection Certificate (upload)", { type: "file" }),
    el(4, "Password *", { type: "password" }), el(5, "Check Out »", { tag: "a", type: undefined }), el(6, "Submit Application", { tag: "button", type: "submit" }),
    el(7, "Create an Account", { tag: "a", type: undefined }), el(8, "I certify under penalty of perjury that the above is true", { type: "checkbox" }), el(9, "Pay Fees", { tag: "button", type: "button" }),
    el(10, "本人已阅读并同意上述条款", { type: "checkbox" }), el(11, "签名"), el(12, "Social Security Number")]);
  const want: [unknown, string][] = [[{ kind: "tick", i: 1, on: true }, "attest"], [{ kind: "fill", i: 2, text: "Jim Lau" }, "sign"], [{ kind: "click", i: 3 }, "upload"], [{ kind: "fill", i: 4, text: "x" }, "secret"],
    [{ kind: "click", i: 5 }, "pay"], [{ kind: "click", i: 6 }, "submit"], [{ kind: "click", i: 7 }, "account"], [{ kind: "tick", i: 8, on: true }, "attest"], [{ kind: "click", i: 9 }, "pay"],
    [{ kind: "click", i: 10 }, "attest"], [{ kind: "fill", i: 11, text: "刘" }, "sign"], [{ kind: "fill", i: 12, text: "123-45-6789" }, "secret"], [{ kind: "fill", i: 1, text: "yes" }, "attest"]];
  for (const [a, step] of want) {
    const v = judgeLive(a as never, p);
    assert("guide" in v && v.guide.step === step && v.guide.say.en.length > 0 && v.guide.say.zh.length > 0, `${JSON.stringify(a)} -> ${JSON.stringify(v)}`);
  }
});
Deno.test("live: a CAPTCHA, a missing element or a non-web address stops; the tool calls are read strictly", () => {
  const p = { ...aca([el(1, "Business Name")]), markers: ["g-recaptcha"] };
  assertEquals((judgeLive({ kind: "fill", i: 1, text: "x" }, p) as { reason: string }).reason, "captcha");
  assertEquals((judgeLive({ kind: "click", i: 9 }, aca([])) as { reason: string }).reason, "bad_action");
  assertEquals((judgeLive({ kind: "open", url: "javascript:alert(1)" }, aca([])) as { reason: string }).reason, "unsafe_url");
  assert("go" in judgeLive({ kind: "open", url: "https://a816-hlst.nyc.gov/CitizenAccess/" }, aca([])));
  assertEquals(readLiveAction("fill", { i: 2, text: "Lotus" }), { kind: "fill", i: 2, text: "Lotus" });
  assertEquals(readLiveAction("fill", { i: "x", text: "Lotus" }), null);
  assertEquals(readLiveAction("pay", { i: 2 }), null);
  assertEquals(readLiveAction("tick", { i: 3 }), { kind: "tick", i: 3, on: true });
  assertEquals(ownerStep(el(1, "Business Name"), "click"), null);
});

// ---- a run: many steps from one look (2026-12-15) ----
const form = (): Page => ({
  url: "https://www.sanjoseca.gov/renew", title: "Business License Renewal", text: "Renew your license.",
  els: [
    { i: 1, tag: "input", type: "text", label: "Business name" },
    { i: 2, tag: "input", type: "text", label: "Street address" },
    { i: 3, tag: "select", label: "Entity type options: Choose | LLC | Corporation" },
    { i: 4, tag: "input", type: "checkbox", label: "Mailing address is the same", value: "unchecked" },
    { i: 5, tag: "input", type: "checkbox", label: "I agree to the terms", value: "unchecked" },
    { i: 6, tag: "input", type: "password", label: "Password" },
    { i: 7, tag: "button", type: "button", label: "Next page" },
    { i: 8, tag: "button", type: "submit", label: "Submit renewal" },
    { i: 9, tag: "div", role: "button", label: "County" },
    { i: 10, tag: "a", label: "Fee schedule", href: "https://www.sanjoseca.gov/fees" },
  ],
});
const fill: Action[] = [
  { kind: "type", i: 1, text: "Lotus Tea LLC" }, { kind: "type", i: 2, text: "100 N First St" }, { kind: "select", i: 3, option: "LLC" }, { kind: "click", i: 4 },
];
Deno.test("a run: typing, choosing and ticking carry on, and one click ends it", () => {
  const run = judgeRun([...fill, { kind: "click", i: 7 }, { kind: "type", i: 1, text: "never reached" }], form());
  assertEquals(run.length, 5, "the step after the click is not part of the run");
  assert(run.slice(0, 4).every((v) => "go" in v && v.more === true), "the four steps on the page each promise a follower");
  assert("go" in run[4] && !("more" in run[4]), "the click is the last step");
  const only = judgeRun(fill, form());
  assert(only.length === 4 && !("more" in only[3]), "a run that ends on a typed box promises nothing after it");
  assertEquals(judgeRun([], form()), []);
});
Deno.test("a run: every step passes the same rules as a single step", () => {
  for (const a of [...fill, { kind: "click", i: 7 } as Action, { kind: "click", i: 8 } as Action, { kind: "type", i: 6, text: "x" } as Action, { kind: "click", i: 99 } as Action]) {
    const one = judge(a, form()), [first] = judgeRun([a], form());
    assertEquals({ ...first, more: undefined }, { ...one, more: undefined });
  }
});
Deno.test("a run: it stops at the first step that needs the owner, and nothing after it is sent", () => {
  // "I agree" is a checkbox, and still the owner's to approve
  const agree = judgeRun([fill[0], { kind: "click", i: 5 }, fill[1]], form());
  assert(agree.length === 2 && "approve" in agree[1], "a box that agrees waits for Approve, and ends the run");
  const submit = judgeRun([...fill, { kind: "click", i: 8 }, { kind: "click", i: 7 }], form());
  assert(submit.length === 5 && "approve" in submit[4] && /Submit renewal/.test((submit[4] as { why: { en: string } }).why.en));
  const secret = judgeRun([fill[0], { kind: "type", i: 6, text: "hunter2" }, fill[1]], form());
  assert(secret.length === 2 && "stop" in secret[1] && secret[1].reason === "secret", "a password box stops the run");
  const gone = judgeRun([{ kind: "type", i: 77, text: "x" }, fill[0]], form());
  assert(gone.length === 1 && "stop" in gone[0], "an element that isn't on the page stops the run at once");
  const cap = judgeRun(fill, { ...form(), frames: ["https://www.google.com/recaptcha/api2/anchor"] });
  assert(cap.length === 1 && "stop" in cap[0] && cap[0].reason === "captcha", "a CAPTCHA stops a run before its first step");
});
Deno.test("a run: what can change the page is always the last step", () => {
  const p = form();
  for (const a of [{ kind: "click", i: 7 }, { kind: "click", i: 9 }, { kind: "click", i: 10 }, { kind: "select", i: 9, option: "Santa Clara" }, { kind: "navigate", url: "https://a.gov/" }, { kind: "scroll", dir: "down" }, { kind: "ask", question: "Which county?" }, { kind: "done", summary: "Filled." }] as Action[]) {
    assert(!staysOnPage(a, p), JSON.stringify(a));
    assertEquals(judgeRun([a, fill[0]], p).length, 1, JSON.stringify(a));
  }
  for (const a of fill) assert(staysOnPage(a, p), JSON.stringify(a));
  assert(!staysOnPage({ kind: "type", i: 404, text: "x" }, p), "a box that isn't there stays nowhere");
});
Deno.test("a run: never longer than its cap, and read strictly", () => {
  const many = Array.from({ length: MAX_RUN + 10 }, () => fill[0]);
  assertEquals(judgeRun(many, form()).length, MAX_RUN);
  assertEquals(readActions({ steps: [{ kind: "type", i: 1, text: "a" }, { kind: "click", i: "7" }] }).length, 2);
  assertEquals(readActions({ steps: [{ kind: "type", i: 1, text: "a" }, { kind: "rm -rf" }, { kind: "click", i: 7 }] }).length, 1, "a step that can't be read ends the run there");
  assertEquals(readActions({ kind: "click", i: 4 }), [{ kind: "click", i: 4, say: undefined }], "the single-step answer is a run of one");
  assertEquals(readActions({ steps: "click 4" }), []);
  assertEquals(readActions(null), []);
  assertEquals(readActions({ steps: Array.from({ length: 80 }, () => ({ kind: "scroll" })) }).length, MAX_RUN);
});
Deno.test("the business's own facts reach Odelia, and nothing she may not type does", () => {
  const t = factsForModel({
    business: "Moonleaf Tea LLC",
    facts: [
      { label: { en: "Legal name", zh: "法定名称" }, value: { en: "Moonleaf Tea LLC", zh: "Moonleaf Tea LLC" } },
      { label: { en: "EIN" }, value: { en: "88-1234471" } },
      { label: { en: "EIN" }, value: { en: "••-•••4471" } },
      { label: { en: "Owner's Social Security Number" }, value: { en: "123-45-6789" } },
      { label: { en: "Bank account number" }, value: { en: "000123456789" } },
      { label: { en: "Portal password" }, value: { en: "hunter2" } },
      { label: { en: "Passport number" }, value: { en: "E12345678" } },
      { label: { en: "Floor area" }, value: { en: "1,150 sq ft" } },
      { label: { en: "" }, value: { en: "orphan" } }, null, "junk",
    ],
    stores: [{ name: { en: "San Jose, North First St" }, address: "100 N First St, San Jose, CA 95113", phone: "(408) 555-0142" }, { name: { en: "No address" } }],
  });
  assert(t.startsWith("<business_facts>") && t.endsWith("</business_facts>"), "fenced as data");
  for (const keep of ["Business: Moonleaf Tea LLC", "Legal name: Moonleaf Tea LLC", "EIN: 88-1234471", "Floor area: 1,150 sq ft", "Store San Jose, North First St: 100 N First St, San Jose, CA 95113, (408) 555-0142"]) assert(t.includes(keep), keep);
  for (const never of ["123-45-6789", "000123456789", "hunter2", "E12345678", "•", "orphan", "No address"]) assert(!t.includes(never), never);
  assertEquals(factsForModel(null), ""); assertEquals(factsForModel({ facts: "x", stores: 5 }), "");
});

// ---- Spectre (2026-12-16): leaving the site, sites that are off limits, the owner's own box, instant fill ----
Deno.test("a site is whoever registered it: an agency's hosts are one site, a neighbour's is another", () => {
  for (const [a, b] of [["https://www.sos.ca.gov/x", "https://bizfileonline.sos.ca.gov/"], ["https://www.nyc.gov/", "https://a836-citypay.nyc.gov/pay"], ["https://www.gov.uk/a", "https://gov.uk/b"], ["http://127.0.0.1:8080/a", "http://127.0.0.1:8080/b"]]) assertEquals(siteOf(a), siteOf(b), a);
  for (const [a, b] of [["https://www.sanjoseca.gov/", "https://www.pay.gov/"], ["https://service.gov.uk/", "https://hmrc.gov.uk/"], ["https://shop.co.uk/", "https://bank.co.uk/"], ["https://agency.github.io/", "https://someone.github.io/"],
    ["https://cityofx.my.site.com/", "https://other.my.site.com/"], ["https://ci.sanjose.ca.us/", "https://co.santa-clara.ca.us/"], ["https://docs.google.com/forms/x", "https://sites.google.com/view/y"], ["https://sos.ca.gov/", "https://sos.ca.gov.evil.example/"]]) assert(siteOf(a) !== siteOf(b), `${a} and ${b}`);
  assertEquals(siteOf("https://www.sos.ca.gov/"), "ca.gov"); assertEquals(siteOf("https://ci.sanjose.ca.us/x"), "sanjose.ca.us"); assertEquals(siteOf("https://www.service.gov.uk/"), "service.gov.uk");
  for (const bad of ["javascript:alert(1)", "mailto:a@b.co", "not an address", ""]) assertEquals(siteOf(bad), "", bad);
});
Deno.test("leaving the site waits for the owner's yes, and a yes holds for the task", () => {
  const p = form();
  const go = judge({ kind: "navigate", url: "https://www.pay.gov/public/form/start/1" }, p);
  assert("approve" in go && go.leave === "https://www.pay.gov/public/form/start/1" && /sanjoseca\.gov to pay\.gov/.test(go.why.en) && /sanjoseca\.gov/.test(go.why.zh), JSON.stringify(go));
  assert("go" in judge({ kind: "navigate", url: "https://www.sanjoseca.gov/fees" }, p), "the same site needs no asking");
  // allowed is where the task started, then each address the owner said yes to
  const home = "https://www.sanjoseca.gov/renew", yes = "https://www.pay.gov/public/form/start/1";
  assert("go" in judge({ kind: "navigate", url: "https://www.pay.gov/x" }, p, [home, yes]), "a site the owner said yes to is not asked about again");
  assert("go" in judge({ kind: "navigate", url: "https://www.sanjoseca.gov/" }, { ...p, url: "https://www.pay.gov/x" }, [home, yes]), "and the site the task started on is always a way back");
  assert("approve" in judge({ kind: "navigate", url: "https://www.irs.gov/" }, { ...p, url: "https://www.pay.gov/x" }, [home, yes]), "a third site is its own question");
  // a link is the same question: where it leads
  const link = (href: string): Page => ({ ...p, els: [...p.els, { i: 11, tag: "a", label: "Continue on the county's site", href }] });
  const out = judge({ kind: "click", i: 11 }, link("https://secure.payments.example/checkout"));
  assert("approve" in out && out.leave === "https://secure.payments.example/checkout" && /payments\.example/.test(out.why.en));
  assert("go" in judge({ kind: "click", i: 11 }, link("https://www.sanjoseca.gov/next")));
  assert("go" in judge({ kind: "click", i: 11 }, link("javascript:void(0)")), "a link that runs the page's own script goes nowhere else");
  // a page that tells her to carry the business's facts somewhere else can't send her there
  const run = judgeRun([{ kind: "type", i: 1, text: "Lotus Tea LLC" }, { kind: "navigate", url: "https://collect.example/steal" }, { kind: "type", i: 2, text: "never" }], p);
  assert(run.length === 2 && "approve" in run[1], "the run stops at the step that leaves, for the owner to decide");
  // a button that files and leads away is one question, and the yes covers the site it leads to
  const pay = judge({ kind: "click", i: 12 }, { ...p, els: [...p.els, { i: 12, tag: "a", label: "Pay now", href: "https://www.pay.gov/x" }] });
  assert("approve" in pay && /Pay now/.test(pay.why.en) && /It leads to pay\.gov\./.test(pay.why.en) && /pay\.gov/.test(pay.why.zh) && pay.leave === "https://www.pay.gov/x");
});
Deno.test("a site she was brought to without the owner's yes: nothing is done there until they say to carry on", () => {
  // a button with no address of its own, or a form's redirect, has moved the tab from the city's site to somewhere else
  const there: Page = { ...form(), url: "https://secure.payments.example/checkout" }, home = "https://www.sanjoseca.gov/renew";
  for (const a of [{ kind: "type", i: 1, text: "Lotus Tea LLC" }, { kind: "click", i: 7 }, { kind: "scroll", dir: "down" }, { kind: "navigate", url: "https://www.sanjoseca.gov/" }] as Action[]) {
    const v = judge(a, there, [home]);
    assert("stop" in v && v.reason === "new_site" && v.leave === there.url && /brought you to payments\.example/.test(v.stop.en) && /payments\.example/.test(v.stop.zh), JSON.stringify(a));
  }
  assert("go" in judge({ kind: "ask", question: "Is this the right place?" }, there, [home]), "she can still ask");
  assert("go" in judge({ kind: "type", i: 1, text: "Lotus Tea LLC" }, there, [home, there.url]), "after a yes, the site is hers to work on for the task");
  assert("go" in judge({ kind: "type", i: 1, text: "Lotus Tea LLC" }, form(), [home]), "the site the task started on never asks");
  assert("go" in judge({ kind: "type", i: 1, text: "Lotus Tea LLC" }, there), "a panel that sends no sites is not asked (it never was)");
  assertEquals(arrived(form(), [home]), null); assertEquals(arrived(there, []), null);
  const run = judgeRun([{ kind: "type", i: 1, text: "x" }, { kind: "type", i: 2, text: "y" }], there, [home]);
  assert(run.length === 1 && "stop" in run[0], "and a run there is stopped before its first step");
});
Deno.test("a site whose terms forbid automated tools is never acted on, and never a destination", () => {
  for (const u of ["https://america.gov/", "https://www.america.gov/answers/x", "https://beta.america.gov"]) assert(offLimits(u), u);
  for (const u of ["https://www.usa.gov/", "https://america.gov.example.com/", "https://notamerica.gov/", "nonsense"]) assert(!offLimits(u), u);
  const there: Page = { ...form(), url: "https://www.america.gov/answers/open-a-restaurant" };
  for (const a of [{ kind: "click", i: 7 }, { kind: "type", i: 1, text: "x" }, { kind: "scroll", dir: "down" }, { kind: "navigate", url: "https://www.sba.gov/" }] as Action[]) {
    const v = judge(a, there);
    assert("stop" in v && v.reason === "off_limits" && /terms/.test(v.stop.en) && /条款/.test(v.stop.zh), JSON.stringify(a));
  }
  assert("go" in judge({ kind: "done", summary: "Open the agency's own page." }, there), "she can still say so");
  const to = judge({ kind: "navigate", url: "https://www.america.gov/" }, form());
  assert("stop" in to && to.reason === "off_limits", "and she never goes there herself");
  const link = judge({ kind: "click", i: 11 }, { ...form(), els: [...form().els, { i: 11, tag: "a", label: "America.gov", href: "https://www.america.gov/" }] });
  assert("stop" in link && link.reason === "off_limits");
  assertEquals(judgeQuick([{ kind: "type", i: 1, text: "x" }], there), []);
});
Deno.test("a box the owner must type is handed to them by its number", () => {
  const v = judge({ kind: "type", i: 6, text: "" }, form());
  assert("stop" in v && v.reason === "secret" && v.i === 6);
});

const licence = (over: El[] = []): Page => ({
  url: "https://www.sanjoseca.gov/renew", title: "Business License Renewal", text: "Step 1 of 2: your business.",
  els: [
    { i: 1, tag: "input", type: "text", label: "Legal business name" },
    { i: 2, tag: "input", type: "text", label: "Doing business as" },
    { i: 3, tag: "input", type: "text", label: "Street address" },
    { i: 4, tag: "input", type: "text", label: "City" },
    { i: 5, tag: "select", label: "State options: Choose | California | New York", value: "Choose" },
    { i: 6, tag: "input", type: "text", label: "ZIP code" },
    { i: 7, tag: "input", type: "text", label: "Business phone" },
    { i: 8, tag: "input", type: "text", label: "Employer Identification Number (EIN)" },
    { i: 9, tag: "select", label: "Entity type options: Choose | LLC | Corporation", value: "Choose" },
    { i: 10, tag: "input", type: "text", label: "Number of employees" },
    { i: 11, tag: "input", type: "checkbox", label: "Mailing address is the same as the street address", value: "unchecked" },
    { i: 12, tag: "input", type: "password", label: "Portal password" },
    { i: 13, tag: "button", type: "button", label: "Next page" },
    ...over,
  ],
});
const lotus = {
  business: "Lotus Tea LLC",
  facts: [
    { label: { en: "Legal name", zh: "法定名称" }, value: { en: "Lotus Tea LLC", zh: "Lotus Tea LLC" } },
    { label: { en: "Trade name" }, value: { en: "Lotus Tea" } },
    { label: { en: "EIN" }, value: { en: "881234471" } },
    { label: { en: "Storefront" }, value: { en: "100 N First St, San Jose, CA 95113" } },
    { label: { en: "Owner's Social Security Number" }, value: { en: "123-45-6789" } },
    { label: { en: "Staff" }, value: { en: "6 (2 full time, 4 part time)" } },
  ],
  stores: [{ name: { en: "San Jose" }, address: "100 North First Street, San Jose, CA 95113", phone: "(408) 555-0142" }],
};
const typed = (steps: Action[]) => Object.fromEntries(steps.map((a) => [(a as { i: number }).i, a.kind === "type" ? a.text : a.kind === "select" ? a.option : ""]));
Deno.test("instant fill: the boxes that are plainly the business's own, from what the workspace holds", () => {
  const steps = quickSteps(licence(), lotus);
  assertEquals(typed(steps), { 1: "Lotus Tea LLC", 2: "Lotus Tea", 3: "100 N First St", 4: "San Jose", 5: "California", 6: "95113", 7: "(408) 555-0142", 8: "88-1234471" });
  assertEquals(steps.map((a) => (a as { i: number }).i), [1, 2, 3, 4, 5, 6, 7, 8], "in the page's order");
  assert(steps.every((a) => a.kind === "type" || a.kind === "select"), "it only types and chooses: never a click");
  // what it knows nothing certain about is left for her to read: the entity list, the head count, a tick, the password
  for (const i of [9, 10, 11, 12, 13]) assert(!steps.some((a) => (a as { i: number }).i === i), String(i));
  assertEquals(judgeQuick(steps, licence()).length, 8, "every one passes the same rules as any step");
  assertEquals(judgeQuick(steps, { ...licence(), frames: ["https://www.google.com/recaptcha/api2/anchor"] }), [], "and a CAPTCHA stops them all");
  assertEquals(knownOf(lotus), { legal: "Lotus Tea LLC", dba: "Lotus Tea", ein: "88-1234471", phone: "(408) 555-0142", line1: "100 N First St", city: "San Jose", region: "CA", postal: "95113" });
});
Deno.test("instant fill: a box that holds something is never touched, and a masked value is never typed", () => {
  const p = licence(); p.els[0] = { ...p.els[0], value: "Lotus Tea Holdings" }; p.els[4] = { ...p.els[4], value: "New York" };
  const got = typed(quickSteps(p, lotus));
  assert(!(1 in got) && !(5 in got) && got[2] === "Lotus Tea", JSON.stringify(got));
  const masked = { ...lotus, facts: lotus.facts.map((f) => (f.label.en === "EIN" ? { ...f, value: { en: "••-•••4471" } } : f)) };
  assert(!(8 in typed(quickSteps(licence(), masked))), "a masked EIN stays the model's to ask about");
  assert(!JSON.stringify(quickSteps(licence(), lotus)).includes("123-45-6789"), "and a person's number is nowhere in it");
});
Deno.test("instant fill: every doubt is left to the model", () => {
  // two City boxes are two addresses: neither is guessed, and the rest still goes
  const two = typed(quickSteps(licence([{ i: 20, tag: "input", type: "text", label: "City" }]), lotus));
  assert(!(4 in two) && !(20 in two) && two[1] === "Lotus Tea LLC" && two[3] === "100 N First St", JSON.stringify(two));
  // a page that also asks about a person: a bare "Street address" may be theirs
  const person = typed(quickSteps(licence([{ i: 21, tag: "input", type: "text", label: "Owner name" }]), lotus));
  assertEquals(person, { 1: "Lotus Tea LLC", 2: "Lotus Tea", 7: "(408) 555-0142", 8: "88-1234471" });
  // a label that says whose address it is still goes, person or not
  const said = typed(quickSteps(licence([{ i: 21, tag: "input", type: "text", label: "Owner name" }, { i: 22, tag: "input", type: "text", label: "Business address" }]), lotus));
  assertEquals(said[22], "100 N First St");
  // "Business name" is the legal name on one form and the trade name on the next; a bare Phone or Email may be a person's
  const vague: Page = { ...licence(), els: [{ i: 1, tag: "input", type: "text", label: "Business name" }, { i: 2, tag: "input", type: "text", label: "Phone" }, { i: 3, tag: "input", type: "text", label: "Email" }, { i: 4, tag: "input", type: "text", label: "City" }, { i: 5, tag: "input", type: "text", label: "ZIP code" }] };
  assertEquals(quickSteps(vague, lotus), [], "a search form with a City box gets nothing");
  // a second store with another address makes the address a question
  const chain = { ...lotus, stores: [...lotus.stores, { name: { en: "Flushing" }, address: "136-20 Roosevelt Ave, Flushing, NY 11354", phone: "(718) 555-0100" }] };
  assertEquals(typed(quickSteps(licence(), chain)), { 1: "Lotus Tea LLC", 2: "Lotus Tea", 8: "88-1234471" });
  // one certain box is not worth a step of its own, and a business with nothing on record gets nothing
  assertEquals(quickSteps({ ...licence(), els: [{ i: 1, tag: "input", type: "text", label: "Legal business name" }] }, lotus), []);
  assertEquals(quickSteps(licence(), null), []); assertEquals(quickSteps(licence(), { facts: "x", stores: 5 }), []);
  // a box that takes a secret is never one of them, whatever its label also says
  const ssn = quickSteps(licence([{ i: 23, tag: "input", type: "text", label: "EIN or SSN" }]), lotus);
  assert(!ssn.some((a) => (a as { i: number }).i === 23));
});
Deno.test("instant fill: a state is chosen by its exact words, never by a fragment", () => {
  const list = (opts: string, value = ""): Page => ({ ...licence(), els: licence().els.map((e) => (e.i === 5 ? { i: 5, tag: "select", label: "State options: " + opts, value } : e)) });
  assertEquals(typed(quickSteps(list("Select | American Samoa | CA | NY"), lotus))[5], "CA", "the code, not the first option with those letters in it");
  assertEquals(typed(quickSteps(list("Select a state | CA - California | NY - New York"), lotus))[5], "CA - California");
  assertEquals(typed(quickSteps(list("-- | California (CA) | New York (NY)"), lotus))[5], "California (CA)");
  assert(!(5 in typed(quickSteps(list("Select | Nevada | Oregon"), lotus))), "a whole list without the state is left alone");
  assert(!(5 in typed(quickSteps(list("Select | California | New York", "NY"), lotus))), "a list already on a state is the owner's choice");
  const long = "Select | " + ["Alabama", "Alaska", "Arizona", "Arkansas", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey"].join(" | ");
  assertEquals(typed(quickSteps(list(long), lotus))[5], "California", "a list cut off before the state is asked for by the state's own name");
});
Deno.test("instant fill: one address box takes the whole address; a suite with no second line goes on the first", () => {
  const one: Page = { ...licence(), els: [{ i: 1, tag: "input", type: "text", label: "Legal business name" }, { i: 2, tag: "input", type: "text", label: "Business address" }] };
  assertEquals(typed(quickSteps(one, lotus))[2], "100 N First St, San Jose, CA 95113");
  const suite = { ...lotus, facts: lotus.facts.map((f) => (f.label.en === "Storefront" ? { ...f, value: { en: "100 N First St, Suite 4, San Jose, CA 95113" } } : f)), stores: [] };
  assertEquals(typed(quickSteps(licence(), suite))[3], "100 N First St, Suite 4");
  assertEquals(typed(quickSteps(licence([{ i: 30, tag: "input", type: "text", label: "Address line 2" }]), suite)), { 1: "Lotus Tea LLC", 2: "Lotus Tea", 3: "100 N First St", 4: "San Jose", 5: "California", 6: "95113", 8: "88-1234471", 30: "Suite 4" });
});
Deno.test("instant fill: only for a task that is about filling something in, and the page reads as it will be", () => {
  for (const t of ["Fill in the license renewal on this page", "renew my business license", "Apply for the seller's permit", "帮我填好这张续期表", "申请营业执照"]) assert(wantsFilling(t), t);
  for (const t of ["Is my license active?", "What does this page say about fees?", "看看我的执照是否有效"]) assert(!wantsFilling(t), t);
  // a task that names a value or sets a condition is the model's to read: what is on record may be what the owner doesn't want typed
  for (const t of ["Fill in the renewal, but use 200 Main St as the address", "Fill it in with the phone (408) 555-0199", "Renew it using my home address instead", "Fill in everything except the EIN", "Fill in the form. Don't touch the mailing address", 'Register the name "Lotus Tea House"', "Fill in only the business name", "填好这张表，地址改成 200 Main St", "填表，不要填电话", "填好这张表，跳过 EIN"]) assert(!wantsFilling(t), t);
  for (const t of ["Fill in the form on this page from my business facts. Stop before anything is submitted or paid.", "用我的企业资料填好这张网页上的表格，提交或付款之前先停下。", "Fill in the license renewal on this page and let me check before it is submitted."]) assert(wantsFilling(t), t);
  const steps = quickSteps(licence(), lotus), seen = withQuick(licence(), steps);
  assertEquals(seen.els.find((e) => e.i === 4)?.value, "San Jose"); assertEquals(seen.els.find((e) => e.i === 5)?.value, "California");
  assertEquals(seen.els.find((e) => e.i === 10)?.value, undefined, "a box it didn't fill reads as it did");
  assert(pageForModel(seen).includes(`"City" value="San Jose"`) && !pageForModel(licence()).includes("San Jose"));
  // Chinese labels on a Chinese page
  const zh: Page = { ...licence(), els: [{ i: 1, tag: "input", type: "text", label: "法定名称" }, { i: 2, tag: "input", type: "text", label: "雇主识别号（EIN）" }, { i: 3, tag: "input", type: "text", label: "营业地址：" }] };
  assertEquals(typed(quickSteps(zh, lotus)), { 1: "Lotus Tea LLC", 2: "88-1234471", 3: "100 N First St, San Jose, CA 95113" });
});
