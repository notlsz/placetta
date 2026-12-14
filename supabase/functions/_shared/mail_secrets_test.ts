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

Deno.test("a French security code, and a greeting in Chinese, Japanese, Korean or Portuguese, are read (2026-12-07)", () => {
  // "sécurité" ends in a letter outside ASCII, where a \b never holds
  assert(withheld("Code de sécurité", "Votre code de sécurité : 482913"));
  assert(withheld("Avis", "Votre code de sécurité est 482913. Il expire dans 10 minutes."));
  // the greeting is skipped and the line after it is the opening
  assert(isAuthMail("通知", "尊敬的用户：\n您的验证码是 482913"));
  assert(isAuthMail("お知らせ", "こんにちは、山田様\n認証コードは 482913 です"));
  assert(isAuthMail("안내", "안녕하세요 김민수님,\n인증번호는 482913 입니다"));
  assert(isAuthMail("Aviso", "Olá Maria,\nSeu código de verificação é 482913"));
  // a greeting line that already carries the code is the opening, in any language
  assert(isAuthMail("通知", "亲爱的用户，您的验证码为 482913"));
  assert(isAuthMail("Hello", "Hi Sam, your verification code is 482913"));
  // a greeting before an ordinary letter is still only a greeting
  assert(!isAuthMail("通知", "尊敬的用户：\n您的营业执照已续期，请登录查看。"));
  assert(!isAuthMail("Aviso", "Olá Maria,\nSua licença foi renovada."));
});

Deno.test("a code joined to its code word by \"is\" in French, Spanish, German, Italian, Portuguese or Korean is hidden (2026-12-07)", () => {
  for (const line of [
    "Votre code de vérification est 482913",
    "Tu código de verificación es 4829",
    "Su código de seguridad es: 482913",
    "Ihr Bestätigungscode lautet 482913",
    "Ihr Sicherheitscode ist 482913",
    "Il tuo codice di verifica è 482913",
    "Seu código de verificação é 482913",
    "인증번호는 482913 입니다",
  ]) {
    const hidden: string[] = [];
    const out = maskMailSecrets(line, hidden as never);
    assert(!/482913|4829/.test(out) && hidden.includes("code"), `${line} -> ${out}`);
  }
  // a forwarded letter loses the code in its postscript and keeps the rest
  const r = filterMailSecrets("Fwd: permis", "Bonjour,\nCi-joint le permis.\nPS le portail dit : votre code de vérification est 551177.");
  assert(!r.auth && !r.text.includes("551177") && r.text.includes("Ci-joint le permis"), r.text);
  // what an agency numbers is not a code
  assertEquals(maskMailSecrets("Ihr Aktenzeichen ist 482913"), "Ihr Aktenzeichen ist 482913");
  assertEquals(maskMailSecrets("Votre numéro de dossier est 482913"), "Votre numéro de dossier est 482913");
});

Deno.test("a code in a body that says so in another language is hidden, and a greeting in any script is passed over (bug hunt, Dec 7)", () => {
  // the code had to follow "is" or a colon: "Votre code de sécurité est 482910", "Ihr Sicherheitscode ist 482913" and
  // "인증번호는 482913입니다" reached Odelia whole under a subject that says nothing; "sécurité" and "こんにちは" sat
  // beside a \b, which never holds next to a letter outside ASCII
  for (const b of ["Votre code de sécurité est 482910.", "Votre code de vérification est 482913", "Ihr Bestätigungscode lautet 482913", "Ihr Sicherheitscode ist 482913", "Tu código de verificación es 482913", "Seu código de verificação é 482913", "Il tuo codice di verifica è 482913", "인증번호는 482913입니다", "Twój kod weryfikacyjny to 482913", "Ваш код подтверждения: 482913"]) {
    const r = filterMailSecrets("Hello", "Notice about your account.\n" + b);
    assert(!r.text.includes("482"), b);
  }
  assert(withheld("Placetta", "Code de sécurité : 482910"), "a body that opens with a French security code is a sign-in email");
  assert(withheld("お知らせ", "こんにちは、\n認証コードは482910です。"), "a Japanese greeting is passed over");
  assert(!withheld("Votre licence", "Bonjour,\nVotre numéro de licence est 4821937."), "a licence number in French stays");
  assertEquals(filterMailSecrets("Votre licence", "Votre numéro de licence est 4821937.").text, "Votre numéro de licence est 4821937.");
});

Deno.test("an agency's lookup, receipt and notice pages stay links, and a letter with no secret comes back as written", () => {
  for (const l of ["https://search.dca.ca.gov/verify?licenseNumber=12345", "https://portal.sf.gov/permits/confirmation/2026-001234", "https://abc.ca.gov/licensing/invite/hearing-notice-2026"]) {
    assertEquals(authLink(l), null, l);
  }
  assertEquals(authLink("https://example.gov/invite/accept?c=998877"), "signin");
  assertEquals(authLink("https://example.gov/verify-email/9f8e7d6c5b4a"), "signin");
  for (const b of ["می‌خواهیم مجوز شما را تمدید کنیم", "Family 👨‍👩‍👧 day", "𝟱𝟬% off the renewal fee", "رقم الترخيص ٤٥٦٧٨٩"]) assertEquals(maskMailSecrets(b), b);
});

Deno.test("a code in the other languages Placetta speaks is hidden, and its sign-in email withheld", () => {
  // until 2026-12-10 each of these reached Odelia whole: the code words were read in nine languages only
  for (const [s, b] of [
    ["Mã xác minh của bạn", "Mã xác minh của bạn là 482913. Mã có hiệu lực trong 10 phút."],
    ["รหัสยืนยันของคุณ", "รหัสยืนยันของคุณคือ 482913"],
    ["رمز التحقق الخاص بك", "رمز التحقق الخاص بك هو 482913"],
    ["Код підтвердження", "Ваш код підтвердження: 482913"],
    ["Код подтверждения", "Ваш код подтверждения: 482913"],
    ["Doğrulama kodunuz", "Doğrulama kodunuz: 482913"],
    ["Kode verifikasi Anda", "Kode verifikasi Anda adalah 482913"],
    ["आपका सत्यापन कोड", "आपका सत्यापन कोड 482913 है"],
    ["Uw verificatiecode", "Uw verificatiecode is 482913"],
    ["Ο κωδικός επαλήθευσης", "Ο κωδικός επαλήθευσής σας είναι 482913"],
    ["קוד האימות שלך", "קוד האימות שלך הוא 482913"],
    ["کد تأیید شما", "کد تأیید شما: 482913"],
    ["Din verifieringskod", "Din verifieringskod är 482913"],
    ["認証番号のお知らせ", "認証番号：482913"],
    ["Hello", "Mã xác nhận của bạn: 482913"],
    ["Hi", "Ваш одноразовый пароль: 482913"],
  ]) {
    const r = filterMailSecrets(s, b);
    assert(r.auth, `${s}: ${b}`);
    assert(!/482913/.test(r.subject + r.text), `${s}: ${b}`);
  }
  // the code beside "your code" in a letter about something else
  for (const t of ["P.S. mã xác minh 482913", "另外 驗證代碼 482913", "Mã OTP của bạn là 482913", "Tu código es 482913", "Votre code est 482913", "Ihr Code lautet 482913", "Twój kod: 482913", "PS: your code is 482913"]) {
    assert(!maskMailSecrets(t).includes("482913"), t);
  }
});

Deno.test("an agency's numbers in those languages stay as written", () => {
  for (const [s, b] of [
    ["Giấy phép kinh doanh", "Mã số thuế của bạn là 0312345678. Hồ sơ đã được duyệt."],
    ["Mã hồ sơ", "Mã hồ sơ của bạn là HS-2026-0012."],
    ["ใบอนุญาต", "เลขที่ใบอนุญาตของคุณคือ 1234567"],
    ["رخصة", "رقم الرخصة الخاص بك هو 482913"],
    ["Vergunning", "Uw vergunningnummer is 2026-4482."],
    ["Ruhsat", "Ruhsat numaranız: 482913"],
    ["Izin usaha", "Nomor izin Anda adalah 9120004821"],
    ["Your permit", "Your permit number is 2026-004812. Your code is 1003.2 of the building code."],
    ["NAICS", "Your NAICS code is 722513."],
    ["Licencia", "Su número de licencia es 482913."],
  ]) {
    const r = filterMailSecrets(s, b);
    assert(!r.auth && r.text === b, `${s}: ${b}`);
  }
});
