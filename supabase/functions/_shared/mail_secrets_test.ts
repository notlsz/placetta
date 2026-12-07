// deno test -A supabase/functions/_shared/mail_secrets_test.ts
// One-time codes, reset links and sign-in links never reach Odelia; what an agency writes does.
import { deepStrictEqual as assertEquals, ok as assert } from "node:assert";
import { authLink, CODE_MARK, filterMailSecrets, isAuthMail, LINK_MARK, maskMailSecrets, RESET_MARK, WITHHELD_AUTH } from "./mail_secrets.ts";

const withheld = (subject: string, body: string) => filterMailSecrets(subject, body).auth;

Deno.test("a sign-in email is withheld whole, in each language", () => {
  for (const [s, b] of [
    ["Your Amazon sign-in code", "Your one-time password is 482913."],
    ["Security code", "Use 739204 to verify your email."],
    ["Hi", "Your verification code is 482913. It expires in 10 minutes."],
    ["【快哉】", "您的验证码为：482913，5分钟内有效。"],
    ["重設密碼", "請點擊連結重設密碼"],
    ["Reset your password", "Click below."],
    ["Tu código de verificación", "Tu código de verificación es 4829"],
    ["Code de vérification", "Votre code de vérification est 482913"],
    ["Ihr Bestätigungscode", "Ihr Bestätigungscode lautet 482913"],
    ["認証コード", "認証コードは 482913 です"],
    ["인증번호 안내", "인증번호는 482913 입니다"],
    ["Redefinir sua senha", "Clique para redefinir sua senha"],
    ["Codice di verifica", "Il tuo codice di verifica è 482913"],
  ]) assert(withheld(s, b), `${s}: ${b}`);
  const r = filterMailSecrets("Your sign-in code", "482913", { lang: "zh" });
  assertEquals(r.text, WITHHELD_AUTH.zh);
});

Deno.test("an ordinary letter loses only the secret", () => {
  const r = filterMailSecrets("Fwd: lease for unit 4", "Dear tenant,\nAttached is the lease for unit 4.\nThe building portal sent verification code: 551177 to me by mistake.");
  assert(!r.auth);
  assert(r.text.includes("Attached is the lease for unit 4"));
  assert(!r.text.includes("551177") && r.text.includes(CODE_MARK));
  assertEquals(r.hidden, ["code"]);
  const l = maskMailSecrets("Use this to log in: https://portal.example.com/login?token=Zx81kQ9pL2mN7vB4cX6sD3fG1hJ5.");
  assertEquals(l, `Use this to log in: ${LINK_MARK}.`);
  assertEquals(maskMailSecrets("https://x.example.com/password/reset?t=Zx81kQ9pL2mN7vB4cX6sD3fG1hJ5"), RESET_MARK);
});

Deno.test("what an agency writes stays: confirmation numbers, permits, ZIPs, fees, building code, its own links", () => {
  for (const [s, b] of [
    ["Permit approved", "Your permit SR-20391 was approved. Confirmation number: 8829104. Inspection on 12/14."],
    ["Application received", "Confirmation code: ABC12345. Fee $250 due by 2026-12-20. Questions: (408) 555-0142."],
    ["Building code update", "The code is clear: section 1003.2 applies. Meet at 2:30. ZIP 94016."],
    ["Newsletter", "Read https://www.sccgov.org/sites/deh/Pages/permits.aspx. To change your password, visit Settings."],
    ["Order shipped", "Your order 112-4492011-778 shipped. 94016 is your zip code on file."],
    ["Inspection", "https://www.sanjoseca.gov/your-government/departments/planning-building-code-enforcement?id=2291"],
    ["Código postal", "Su código postal es 28013"],
  ]) {
    const r = filterMailSecrets(s, b);
    assertEquals(r.text, b, s);
    assertEquals(r.hidden, [], s);
  }
});

Deno.test("a sign-in or reset link is told from an ordinary one", () => {
  assertEquals(authLink("https://accounts.example.com/reset?token=Zx81kQ9pL2mN7vB4cX6sD3fG1hJ5"), "reset");
  assertEquals(authLink("https://app.example.com/auth/v1/verify?token=9f8e7d6c5b4a39281706f5e4d3c2b1a0&type=magiclink"), "signin");
  assertEquals(authLink("https://x.example.com/__/auth/action?mode=resetPassword&oobCode=AbC123xyz"), "reset");
  assertEquals(authLink("https://login.example.org/continue#access_token=eyJhbGciOiJIUzI1NiJ9abc123def456"), "signin");
  assertEquals(authLink("https://example.com/magic/9f8e7d6c5b4a39281706f5e4d3c2b1a0e1f2"), "signin");
  assertEquals(authLink("https://www.irs.gov/businesses/small-businesses-self-employed/apply-for-an-employer-identification-number-ein-online"), null);
  assertEquals(authLink("https://www.sanjoseca.gov/home/showpublisheddocument/12345/638000000000000000"), null);
  assertEquals(authLink("https://example.com/news?page=2"), null);
});

Deno.test("a body counts as a sign-in email only when it leads with one", () => {
  assert(isAuthMail("Hello", "Hi Jimmy,\nYour verification code is 551177.\nThanks"));
  assert(!isAuthMail("Lease", "Here's the lease. PS the portal says: verification code: 551177."));
  assert(!isAuthMail("Update", "Reminder: you can reset your password any time in Settings."));
});
