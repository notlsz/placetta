// Human checks (CAPTCHAs) around the world: which one is on the page, what it asks a person to do, where it is, and
// whether they've done it. Read only. Placetta never answers one, buys an answer, or hides that she's a program; what
// this file is for is everything else that makes them cost an owner nothing or a few seconds:
//
//   known        each family by the marks its own published widget leaves on a page, so she stops at the first look
//                instead of filling a page that can't be sent (a slider in China had no word "captcha" on it)
//   named        the person is told what to do in the words of that check ("Slide the piece into the gap")
//   framed       where it is, so a phone shows the puzzle and nothing else (page.ts puzzleBox, live.ts)
//   done         its own answer field or its own mark, so she carries on by herself the moment it's done
//   by itself    a widget that passes a visitor with nothing to do (Turnstile's own verdict, a proof of work the page
//                computes) is given a few seconds before anyone is called; nothing is touched
//
// The way around a check is another door the agency opens (its API, email, fax, mail: destinations.ts altOf), never the
// check itself. Shares of the web, read 2026-12-23: reCAPTCHA 49.4%, Turnstile 39.4%, GeeTest 7.7%, hCaptcha 1.9%,
// Arkose 1.5%, all others 0.1% (zyte.com/sowa/2026/barriers/captcha). Agencies differ: outside North America many draw
// their own picture of letters, which such counts leave out, so those are known by their words in each language.
// Tests: test/checks.test.ts, a page per family and per region in a real browser.

export type Ask = "tick" | "pictures" | "slide" | "hold" | "type" | "sum" | "wait";
export type Family = {
  id: string; name: string; where: "world" | "asia" | "europe" | "agencies"; ask: Ask;
  /** where its frame loads from: allowed inside the agency's page, never as the page (sandbox.ts) */
  hosts?: string[];
  /** its frame's address, when a host alone would say too much (google.com) */
  frame?: string;
  /** what it draws on the page */
  marks?: string;
  /** its answer field, filled once a person has done it, and marks it shows then */
  field?: string; ok?: string;
  /** can pass a visitor with nothing to do */
  itself?: boolean;
};

export const FAMILIES: Family[] = [
  { id: "recaptcha", name: "reCAPTCHA", where: "world", ask: "pictures", hosts: ["google.com", "gstatic.com", "recaptcha.net"], frame: "recaptcha/(api2|enterprise)|recaptcha", marks: ".g-recaptcha", field: "[name^='g-recaptcha-response']" },
  { id: "turnstile", name: "Turnstile", where: "world", ask: "tick", hosts: ["challenges.cloudflare.com"], frame: "challenges\\.cloudflare\\.com|turnstile", marks: ".cf-turnstile", field: "[name='cf-turnstile-response']", itself: true },
  { id: "hcaptcha", name: "hCaptcha", where: "world", ask: "pictures", hosts: ["hcaptcha.com"], frame: "hcaptcha", marks: ".h-captcha", field: "[name='h-captcha-response']" },
  { id: "arkose", name: "Arkose FunCaptcha", where: "world", ask: "pictures", hosts: ["arkoselabs.com", "funcaptcha.com"], frame: "arkoselabs|funcaptcha", marks: "#FunCaptcha, #funcaptcha", field: "[name='fc-token'], [name='verification-token']" },
  { id: "awswaf", name: "AWS WAF", where: "world", ask: "pictures", hosts: ["awswaf.com"], frame: "awswaf\\.com", marks: "awswaf-captcha, #amzn-captcha-verify-button, .amzn-captcha-modal" },
  { id: "datadome", name: "DataDome", where: "world", ask: "slide", hosts: ["captcha-delivery.com"], frame: "captcha-delivery\\.com" },
  { id: "human", name: "HUMAN", where: "world", ask: "hold", hosts: ["px-cdn.net", "px-cloud.net", "perimeterx.net", "hsprotect.net"], frame: "px-(cdn|cloud)\\.net|perimeterx\\.net|hsprotect\\.net", marks: "#px-captcha, .px-captcha-container, #px-captcha-wrapper, #px-captcha-modal" },
  { id: "mtcaptcha", name: "MTCaptcha", where: "world", ask: "type", hosts: ["mtcaptcha.com"], frame: "mtcaptcha", marks: ".mtcaptcha, #mtcaptcha", field: "[name='mtcaptcha-verifiedtoken']" },
  { id: "geetest", name: "GeeTest", where: "asia", ask: "slide", hosts: ["geetest.com", "geevisit.com"], frame: "geetest\\.com|geevisit\\.com", marks: ".geetest_holder, .geetest_captcha, .geetest_panel, .geetest_box, .geetest_btn, .geetest_radar_btn, .geetest_btn_click, .geetest_wind", field: "[name='geetest_validate']", ok: ".geetest_success_radar_tip, .geetest_lock_success, .geetest_radar_success" },
  { id: "tencent", name: "Tencent Captcha", where: "asia", ask: "slide", hosts: ["captcha.qq.com", "captcha.gtimg.com", "captcha.qcloud.com"], frame: "captcha\\.(qq|gtimg|qcloud)\\.com", marks: "[id^='tcaptcha'], #TencentCaptcha" },
  { id: "aliyun", name: "Alibaba Cloud Captcha", where: "asia", ask: "slide", hosts: ["cf.aliyun.com", "captcha-open.aliyuncs.com", "alicaptcha.com"], frame: "cf\\.aliyun\\.com|aliyunCaptcha|captcha-open\\.aliyuncs", marks: "[id^='nc_'][id$='_wrapper'], .nc-container, .nc_wrapper, #nocaptcha, [id^='aliyunCaptcha']", ok: ".nc_wrapper .btn_ok, .nc-container .btn_ok" },
  { id: "yidun", name: "NetEase Yidun", where: "asia", ask: "slide", hosts: ["dun.163.com", "dun.163yun.com", "dun.126.net"], frame: "dun\\.(163|126)", marks: ".yidun, .yidun_panel, .yidun_popup, .yidun_modal", field: "[name='NECaptchaValidate']", ok: ".yidun--success" },
  { id: "slider-asia", name: "a slide puzzle", where: "asia", ask: "slide", hosts: ["dingxiang-inc.com", "fengkongcloud.cn", "vaptcha.com"], frame: "dingxiang-inc|fengkongcloud|vaptcha", marks: "[class*='dx_captcha'], [id^='dx_captcha'], [class*='shumei_captcha'], .vaptcha-container, .verifybox .verify-bar-area, .verify-img-panel, .verify-move-block, .captcha_verify_container, #captcha-verify-image, .slider-captcha, .sliderContainer" },
  { id: "yandex", name: "Yandex SmartCaptcha", where: "europe", ask: "tick", hosts: ["smartcaptcha.yandexcloud.net", "smartcaptcha.cloud.yandex.ru", "captcha-api.yandex.ru"], frame: "smartcaptcha\\.|captcha-api\\.yandex", marks: ".smart-captcha, .CheckboxCaptcha, .AdvancedCaptcha", field: "[name='smart-token']" },
  { id: "friendly", name: "Friendly Captcha", where: "europe", ask: "wait", hosts: ["friendlycaptcha.com", "friendlycaptcha.eu", "frcapi.com"], frame: "friendlycaptcha|frcapi", marks: ".frc-captcha", field: "[name='frc-captcha-solution'], [name='frc-captcha-response']", itself: true },
  { id: "altcha", name: "ALTCHA", where: "europe", ask: "tick", marks: "altcha-widget", field: "[name='altcha']", itself: true },
  { id: "captchafox", name: "CaptchaFox", where: "europe", ask: "slide", hosts: ["captchafox.com"], frame: "captchafox", marks: ".captchafox", field: "[name='cf-captcha-response']" },
  { id: "prosopo", name: "Procaptcha", where: "europe", ask: "tick", hosts: ["prosopo.io"], frame: "prosopo", marks: ".procaptcha", field: "[name='procaptcha-response']" },
  { id: "keycaptcha", name: "KeyCAPTCHA", where: "world", ask: "slide", hosts: ["keycaptcha.com"], frame: "keycaptcha", marks: "#div_for_keycaptcha" },
  { id: "lemin", name: "Lemin", where: "world", ask: "slide", hosts: ["leminnow.com"], frame: "leminnow", marks: "#lemin-cropped-captcha" },
  { id: "incapsula", name: "Imperva", where: "world", ask: "pictures", frame: "_Incapsula_Resource" },
  // the agency's own picture of letters: BotDetect and Telerik's on .NET, Kaptcha and the like on Java, PHP's, and one made by hand
  { id: "image", name: "letters in a picture", where: "agencies", ask: "type",
    marks: ".BDC_CaptchaDiv, .BDC_CaptchaImageDiv, .RadCaptcha, " + ["captcha", "kaptcha", "validatecode", "validcode", "verifycode", "verify_code", "checkcode", "check_code", "securimage", "randcode", "randomcode", "randimage", "imgcode", "imagecode", "authimg", "authcode", "yzm", "vcode", "seccode", "type=rca"]
      .map((w) => `img[src*='${w}' i]`).join(", ") + ", img[id*='captcha' i], img[alt*='captcha' i], img[alt*='验证码'], img[alt*='驗證碼'], canvas[id*='captcha' i], canvas[class*='captcha' i]" },
];

const F = (id: string) => FAMILIES.find((f) => f.id === id)!;
/** Frames a check loads in: added to the hosts a run may open inside the agency's page (sandbox.ts). */
export const CHECK_HOSTS = [...new Set(FAMILIES.flatMap((f) => f.hosts ?? []))];
const frameRe = new Map(FAMILIES.filter((f) => f.frame).map((f) => [f.id, new RegExp(f.frame!, "i")]));
/** The family a frame's address belongs to. */
export const familyOfFrame = (src: string): Family | null => { for (const [id, re] of frameRe) if (re.test(src)) return F(id); return null; };

/** What a page hands the browser to look for: each family's marks, its answer fields and the marks it shows when done. */
export const LOOK = FAMILIES.map((f) => ({ id: f.id, marks: f.marks ?? "", frame: f.frame ?? "", field: f.field ?? "", ok: f.ok ?? "" }));
/** How a family's mark on a page is written in PageState.markers (page.ts). */
export const MARK = "placetta-check:";
export const familyOfMark = (m: string): Family | null => { const id = m.startsWith(MARK) ? m.slice(MARK.length).trim() : ""; return id ? F(id) ?? null : null; };

// ------------------------------------------------------------------ checks known by their words, in the agency's language

/** "I'm not a robot" and "verify you are human", as widgets and agencies write it in the languages Placetta files in. */
export const ROBOT = /i'?m not a robot|i am (not a robot|human)|(verify|confirm|prove) (that )?you('re| are) (a )?(human|not a (ro)?bot)|no soy un robot|não sou um rob[ôo]|je ne suis pas un robot|ich bin kein roboter|non sono un robot|ik ben geen robot|nie jestem robotem|jag är inte en robot|jeg er ikke en robot|en ole robotti|nejsem robot|nu sunt robot|nem vagyok robot|δεν είμαι ρομπότ|я не робот|я не (є )?робот|我不是(机器人|機器人)|(私は)?ロボットではありません|로봇이 아닙니다|لست برنامج روبوت|אני לא רובוט|मैं रोबोट नहीं|ฉันไม่ใช่(โปรแกรมอัตโนมัติ|หุ่นยนต์)|không phải (là )?(người máy|robot)|(saya )?bukan robot|robot değilim|hindi ako robot|mimi si roboti/i;
/** A slide, a press and hold, or a pick in order that says so and carries no known mark. */
const SLIDE = /(向右|按住|请?拖动|請?拖動|滑动|滑動)[^\n]{0,8}(滑块|滑塊|滑动|滑動|拼图|拼圖|验证|驗證)|slide (to|the [a-z ]{0,20}to) (verify|unlock|complete|fit)|drag the (slider|puzzle|piece)|slide right to|desli[zc][ae]r?[^\n]{0,24}(verificar|completar|puzzle|rompecabezas)|arraste[^\n]{0,24}(quebra-cabe[çc]a|verificar|pe[çc]a)|faites glisser[^\n]{0,24}(puzzle|v[ée]rifier|curseur)|schieben sie[^\n]{0,24}(puzzle|regler|best[äa]tigen)|スライド(して|させて)[^\n]{0,12}(認証|パズル|確認)|밀어서[^\n]{0,8}(인증|확인)|(передвиньте|сдвиньте)[^\n]{0,16}(ползунок|фрагмент|пазл)|kéo[^\n]{0,16}(mảnh ghép|thanh trượt)|geser[^\n]{0,16}(puzzle|verifikasi|potongan)|เลื่อน[^\n]{0,16}(ยืนยัน|จิ๊กซอว์)/i;
const HOLD = /press (and|&) hold[^\n]{0,40}(human|robot|bot|confirm|verify)|(human|robot)[^\n]{0,60}press (and|&) hold|长按[^\n]{0,8}(验证|驗證)|長按[^\n]{0,8}(驗證|验证)|mant[ée]n(ga)? pulsado[^\n]{0,40}(humano|robot)|appuyez et maintenez[^\n]{0,40}(humain|robot)/i;
const ORDER = /请?(依次|按顺序)点击|請?(依次|按順序)點擊|点击图中|點擊圖中|select all (images|squares) with|click (each|the) (image|picture|characters?)[^\n]{0,30}(in order|containing)/i;

/** A box for the letters or the sum in the agency's own picture. A code sent to a phone or a mailbox is another thing. */
const SENT = /\b(sms|text(ed)?|phone|mobile|e-?mail(ed)?|mailbox|authenticator|sent to)\b|短信|手机|手機|邮箱|郵箱|电子邮件|簡訊|메일|휴대|メール|携帯|correo|celular|t[ée]l[ée]phone|telefon|почт|телефон/i;
const TYPED = /\b(re-?|bot-?|k)?captcha\b|kaptcha|\b(enter|type|input) (the )?(characters|letters|numbers|digits|text|code|words?)[^\n]{0,30}\b(image|picture|above|below|shown|you see|box)\b|\b(characters|letters|text|code|digits) (shown |displayed )?in the (image|picture)\b|\b(security|image|verification|visual) code[^\n]{0,20}\b(image|picture|shown|above)\b|图(形|片)(验证)?码|圖(形|片)(驗證)?碼|验证码|驗證碼|校验码|校驗碼|附加码|認証コード|画像(認証|に表示)|(表示|記載)されている(文字|数字|英数字)|자동 ?(입력|등록) ?방지|보안 ?문자|c[óo]digo (de (la )?imagen|captcha)|(letras|caracteres|c[óo]digo)[^\n]{0,24}(imagen|imagem)|c[óo]digo de seguridad de la imagen|recopie[rz]?[^\n]{0,30}(image|code|caract[èe]res)|(caract[èe]res|code)[^\n]{0,20}(de l'image|affich[ée]s?)|(zeichen|code|buchstaben)[^\n]{0,24}(bild|abgebildet)|(caratteri|codice)[^\n]{0,20}(immagine|visualizzat)|(символы|код|цифры|буквы)[^\n]{0,14}(с|на) (картинк|изображени|рисунк)|(الرمز|الأحرف|الأرقام)[^\n]{0,20}(الصورة|الظاهرة|أعلاه)|رمز التحقق المرئي|(ตัวอักษร|รหัส|ตัวเลข)[^\n]{0,16}(ภาพ|รูป)|mã (captcha|bảo vệ|xác (nhận|thực))[^\n]{0,20}(hình|ảnh|bên)?|nhập (mã|ký tự)[^\n]{0,16}(hình|ảnh|bên)|kode (captcha|keamanan)[^\n]{0,16}(gambar|di atas)?|(güvenlik|doğrulama) kodu[^\n]{0,20}(resim|görsel|resimde)|resimdeki (karakter|kod)|przepisz[^\n]{0,20}(obrazka|kod)|opište[^\n]{0,16}(obrázku|kód)/iu;
const NAMED = /captcha|kaptcha|yzm|vcode|(valid(ate)?|verify|check|rand(om)?|img|image|sec|pic|graph|auth)_?-?code$/i;
const SUM = /^\D{0,40}\b\d{1,3}\s*(\+|-|−|–|×|x|\*|plus|minus|mal|加|减|減|乘)\s*\d{1,3}\s*(=|\?|=\s*\?|等于|等於|equals?|egal|ist|es igual)?\D{0,20}$/i;

type Box = { type: string; tag: string; label: string; hint?: string; name: string; id: string; autocomplete: string };
/** A box asking for what a picture shows ("type"), or for a sum only a person is meant to do ("sum"); null for any other. */
export function typedCheck(c: Box): "type" | "sum" | null {
  if (c.tag !== "input" || !/^(text|tel|number|search|)$/.test(c.type) || c.autocomplete === "one-time-code") return null;
  const said = `${c.label} ${c.hint ?? ""}`.normalize("NFKC").trim();
  if (SENT.test(said)) return null;
  if (TYPED.test(said)) return "type";
  if (SUM.test(c.label.normalize("NFKC").trim()) && /[=?？]|等于|等於|equals|what is|combien|cu[áa]nto|quanto|wieviel|wie viel|сколько|计算|計算/i.test(said)) return "sum";
  return (NAMED.test(c.name) || NAMED.test(c.id)) && !/date|zip|post|area|country|promo|coupon|discount|naics|sic|hs/i.test(`${c.name} ${c.id} ${said}`) ? "type" : null;
}

export type Check = { family: Family | null; ask: Ask; name: string };
/** The human check on this page, or null. frames and marks: as page.ts read them; invisible reCAPTCHA is left out by the
 *  caller (guards.ts). */
export function checkOn(s: { frames: string[]; markers: string[]; text: string; controls: Box[]; buttons?: { text: string }[] }): Check | null {
  const marked = s.markers.map(familyOfMark).filter((f): f is Family => !!f), framed = s.frames.map(familyOfFrame).filter((f): f is Family => !!f);
  // a vendor's check before the agency's own picture: it's the one that stops the page
  const f = [...framed, ...marked].sort((a, b) => Number(a.id === "image") - Number(b.id === "image"))[0];
  if (f && f.id !== "image") return { family: f, ask: f.ask, name: f.name };
  for (const c of s.controls) { const t = typedCheck(c); if (t) return { family: t === "type" ? F("image") : null, ask: t, name: t === "sum" ? "a sum" : F("image").name }; }
  if (f) return { family: f, ask: f.ask, name: f.name };
  const said = [s.text, ...(s.buttons ?? []).map((b) => b.text)].join("\n");
  if (HOLD.test(said)) return { family: null, ask: "hold", name: "a press and hold" };
  if (SLIDE.test(said)) return { family: null, ask: "slide", name: "a slide puzzle" };
  if (ORDER.test(said)) return { family: null, ask: "pictures", name: "a picture puzzle" };
  if (ROBOT.test(said)) return { family: null, ask: "tick", name: "a box to tick" };
  return null;
}

/** What the person does, in the words of the check in front of them. */
export const TODO: Record<Ask, { en: string; zh: string }> = {
  tick: { en: "tick the box that says you're a person", zh: "勾选“我不是机器人”" },
  pictures: { en: "pick the pictures it asks for", zh: "按提示点选图片" },
  slide: { en: "slide the piece into the gap", zh: "拖动滑块，把拼图移到缺口处" },
  hold: { en: "press and hold the button until it fills", zh: "长按按钮，直到进度条填满" },
  type: { en: "type the letters in the picture", zh: "输入图片中的字符" },
  sum: { en: "answer the small sum", zh: "填写算式的结果" },
  wait: { en: "wait for the check to finish, or press it once", zh: "等待验证完成，或点一下验证框" },
};
export const checkSay = (c: Check | null) => {
  const d = TODO[c?.ask ?? "tick"];
  return c ? { en: `The agency's site checks that you're a person. Open the live view and ${d.en}. Odelia carries on by herself.`, zh: `机构网站要确认是真人操作。请打开实时画面，${d.zh}。完成后 Odelia 会自动继续。` }
    : { en: "The agency's site is asking for a CAPTCHA. Open the live view and complete it, then tap \"I've done it\".", zh: "机构网站要求完成验证码。请打开实时画面完成后点击“我已完成”。" };
};
