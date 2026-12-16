import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { commitEl, factsForModel, judge, judgeRun, MAX_RUN, pageForModel, readAction, readActions, readPage, secretEl, staysOnPage, type Action, type Page } from "./policy.ts";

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
