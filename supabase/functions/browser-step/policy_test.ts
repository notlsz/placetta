import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { commitEl, judge, judgeLive, ownerStep, pageForModel, readAction, readLiveAction, readPage, secretEl, type El, type Page } from "./policy.ts";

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
