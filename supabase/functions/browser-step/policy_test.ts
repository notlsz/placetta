import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { chromeOff, commitEl, judge, logRow, mapForModel, pageForModel, readAction, readBoxes, readFields, readPage, readPairs, secretEl, type Page } from "./policy.ts";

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

// Saudade (2026-12-16): the map never carries a value, never maps a secret box, and the owner's off switch holds
Deno.test("a map is read strictly: boxes sent, fields approved, no secret box, one field a box", () => {
  const boxes = readBoxes([{ k: "input:text:bizname", label: "Name of business" }, { k: "input:text:ssn", label: "Owner SSN" }, { k: "input:tel:phone", label: "Phone" }, { nope: 1 }]);
  assertEquals(boxes.map((b) => b.k), ["input:text:bizname", "input:text:ssn", "input:tel:phone"]);
  const fields = readFields(["Business name", "Business phone", "Business name", 7, ""]);
  assertEquals(fields, ["Business name", "Business phone"]);
  const pairs = readPairs({ pairs: [
    { k: "input:text:bizname", field: "Business name" }, { k: "input:text:bizname", field: "Business phone" },
    { k: "input:text:ssn", field: "Business name" }, { k: "input:tel:phone", field: "Owner's SSN" }, { k: "made:up", field: "Business phone" },
    { k: "input:tel:phone", field: "Business phone" },
  ] }, boxes, fields);
  assertEquals(pairs, [{ k: "input:text:bizname", field: "Business name" }, { k: "input:tel:phone", field: "Business phone" }]);
});
Deno.test("what the model reads for a map: labels and field names, fenced, no secret box", () => {
  const boxes = readBoxes([{ k: "a", label: "Business name", hint: "as registered" }, { k: "b", label: "Password", type: "password" }, { k: "c", label: "Card number" }]);
  const t = mapForModel("https://example.gov/form", "Renewal", boxes, ["Business name"]);
  assert(t.includes('"a": "Business name"') && t.includes("<approved_fields>") && t.includes('"Business name"'));
  assert(!t.includes('"b"') && !t.includes('"c"'), "no secret box goes to the model");
});
Deno.test("the owner's off switch: everywhere, or on one site and its subdomains", () => {
  assert(chromeOff({ chromeOff: true }, "https://a.gov/")?.en.includes("off for this workspace"));
  assert(chromeOff({ chromeSites: ["ca.gov"] }, "https://bizfileonline.sos.ca.gov/x")?.en.includes("bizfileonline.sos.ca.gov"));
  assertEquals(chromeOff({ chromeSites: ["ca.gov"] }, "https://notca.gov.example.com/"), null);
  assertEquals(chromeOff(null, "https://a.gov/"), null);
});
Deno.test("an audit line says what was done and where, never a value", () => {
  const r = logRow("fill", "https://www.sos.ca.gov/forms?x=1", ["Business name", "Business phone"], 2, 3.14159, 0);
  assertEquals(r.action.en, "Odelia filled 2 boxes in Chrome");
  assertEquals(r.object.en, "www.sos.ca.gov");
  assertEquals(r.detail, { host: "www.sos.ca.gov", fields: ["Business name", "Business phone"], boxes: 2, ms: 3.1, model_calls: 0 });
  assert(/您批准/.test(logRow("submit", "https://a.gov/", [], 0, 0, 0).action.zh));
});
