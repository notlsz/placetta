// Post No Fines: starts a crew's list free, takes the $49 that keeps it and prints the wall ($29 for each restaurant after the first, and for places that don't
// serve food), opens the buyer's page, and sees to it that nobody who paid is left without its link.
// Stripe keeps the order, and the restaurant's answers ride along in its metadata. Two small tables keep who on the crew tapped and when, names scrambled (table.sql). index.ts plugs in the real services.
import { clean, news, TRADES, wall } from "./rules.js";
import { codeOf } from "./lock.js";

// deno-lint-ignore no-explicit-any
type Any = any;
export type Mail = { to: string; subject: string; text: string; html: string };
export type Deps = {
  now: () => number; page: string; files: string; ready: () => boolean; mailReady: () => boolean; mail: (m: Mail) => Promise<boolean>;
  stripe: { get: (path: string) => Promise<Any>; post: (path: string, p: Record<string, string>) => Promise<Any> };
  data: () => Promise<Any>; later: (p: Promise<unknown>) => void;
  db: { crew: (code: string) => Promise<Any>; open: (row: Any) => Promise<void>; people: (code: string) => Promise<Any[]>; add: (rows: Any[]) => Promise<Any[]>; change: (code: string, id: string, patch: Any) => Promise<Any>; clear: (before: string) => Promise<void>; flood: (after: string) => Promise<boolean> };
};
const KIND = "post_no_fines", PRICE = 4900, AGAIN = 2900, SESSION = /^cs_(live|test)_[A-Za-z0-9]{10,200}$/, FREE = /^pnf_[A-Za-z0-9]{26}$/, STAY = 60 * 864e5;      // a free list is erased after 60 days
export const END = Date.parse("2028-01-01T08:00:00Z");                      // the last minute of 2027 in California
export const PROOF = Date.parse("2031-01-01T08:00:00Z");                    // the law wants the crew's records kept three years: the list stays open that long
const CODE = ["en", "zh", "hant", "es", "vi", "ko"], DIR = ["", "zh/", "hant/", "es/", "vi/", "ko/"], LOCALE = ["en", "zh", "zh-TW", "es-419", "vi", "ko"], tongue = (l: unknown) => Math.min(5, Math.max(0, Math.trunc(Number(l)) || 0));
const ANY = { "Access-Control-Allow-Origin": "*" };                          // the pages call this straight from the browser, with no cookie: what opens a list is the secret inside the call
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...ANY } });
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]);
const say = (four: string[], l: number) => four[l] ?? four[0];
const day = (ms: number) => new Date(ms - 8 * 36e5).toISOString().slice(0, 10);

const T = {
  name: ["2027 crew notices and wall posters, {}", "2027 年员工通知和墙上海报，{}", "2027 年員工通知和牆上海報，{}", "Avisos para el personal y carteles de pared 2027, {}"], any: ["California", "加州", "加州", "California"],
  about: ["For {}: one link that gets the crew this year's notices and keeps your proof, plus {} notices as wall posters and small signs to print. New ones free through December 31, 2027.", "{}专用：一条链接把今年的通知发到每位员工手上并留好记录，另有 {} 张告示做成墙上海报和小告示，可直接打印。2027 年 12 月 31 日前免费更新。", "{}專用：一條連結把今年的通知發到每位員工手上並留好紀錄，另有 {} 張告示做成牆上海報和小告示，可直接列印。2027 年 12 月 31 日前免費更新。", "Para {}: un enlace que entrega al personal los avisos de este año y guarda su prueba, más {} avisos en carteles de pared y letreros para imprimir. Los nuevos, gratis hasta el 31 de diciembre de 2027."],
  yours: ["your restaurant", "您的店", "您的店", "su restaurante"],
  submit: ["Your crew's link and your posters open on the next screen. Full refund for 30 days: write to support@placetta.com. Post No Fines is a private company, not a government agency.", "付款后，下一页就是员工链接和您的海报。30 天内全额退款，写信到 support@placetta.com 即可。上墙是私营服务，不是政府机构。", "付款後，下一頁就是員工連結和您的海報。30 天內全額退款，寫信到 support@placetta.com 即可。上牆是私營服務，不是政府機構。", "El enlace para su personal y sus carteles se abren en la siguiente pantalla. Reembolso completo durante 30 días: escriba a support@placetta.com. Post No Fines es una empresa privada, no una agencia del gobierno."],
  first: ["Your crew's link and your 2027 posters are ready", "员工链接和 2027 年海报都准备好了", "員工連結和 2027 年海報都準備好了", "El enlace para su personal y sus carteles de 2027 están listos"],
  open: ["Both are on your page. Text the link to your crew first, it takes a minute. Then print the posters:", "都在您的页面上。先把链接发到员工群，一分钟就好，再去打印海报：", "都在您的頁面上。先把連結發到員工群組，一分鐘就好，再去列印海報：", "Los dos están en su página. Primero mande el enlace a su personal, toma un minuto. Después imprima los carteles:"],
  keep: ["Keep this email. The link works on any phone or computer. When one of your notices changes, we write to you here.", "请保留这封邮件。链接在任何手机或电脑上都能用。您的告示有变动时，我们会写信到这个邮箱。", "請保留這封郵件。連結在任何手機或電腦上都能用。您的告示有變動時，我們會寫信到這個信箱。", "Guarde este correo. El enlace funciona en cualquier teléfono o computadora. Cuando cambie uno de sus avisos, le escribimos aquí."],
  change1: ["New notice: {}", "新告示：{}", "新告示：{}", "Aviso nuevo: {}"], changeN: ["{} new notices for your restaurant", "您的店有 {} 张新告示", "您的店有 {} 張新告示", "{} avisos nuevos para su restaurante"],
  these: ["The agency put out a new version for your wall:", "墙上的告示有了新版：", "牆上的告示有了新版：", "Hay una nueva versión para su pared:"], again: ["Open your page and print just the new one. It's the right size to tape over the old one.", "打开您的页面，只打印新的这张，大小正好，贴在旧的上面即可。", "開啟您的頁面，只列印新的這張，大小正好，貼在舊的上面即可。", "Abra su página e imprima solo el nuevo. Tiene el tamaño justo para pegarlo encima del viejo."],
  crew: ["There's a new version for your crew:", "发给员工的通知有了新版：", "發給員工的通知有了新版：", "Hay una nueva versión para su personal:"], resend: ["Send your crew the same link again. It already shows the new one.", "把同一条链接再发一次给员工，打开就是新版。", "把同一條連結再發一次給員工，打開就是新版。", "Mande otra vez el mismo enlace a su personal. Ya muestra la nueva."],
  page: ["Your page:", "您的页面：", "您的頁面：", "Su página:"],
  none: ["Nobody has your notice yet. It's due February 1", "还没有员工收到通知，2 月 1 日截止", "還沒有員工收到通知，2 月 1 日截止", "Nadie tiene su aviso todavía. Vence el 1 de febrero"], left1: ["1 person hasn't tapped yet. It's due February 1", "还有 1 位员工没点收到，2 月 1 日截止", "還有 1 位員工沒點收到，2 月 1 日截止", "Falta 1 persona. Vence el 1 de febrero"], leftN: ["{} people haven't tapped yet. It's due February 1", "还有 {} 位员工没点收到，2 月 1 日截止", "還有 {} 位員工沒點收到，2 月 1 日截止", "Faltan {} personas. Vence el 1 de febrero"],
  nudge: ["Your page shows who, and has the message to send again:", "打开您的页面就能看到是谁，再发一次链接：", "開啟您的頁面就能看到是誰，再發一次連結：", "Su página muestra quién, y tiene el mensaje para mandarlo otra vez:"],
  found: ["Your Post No Fines page", "您的上墙页面", "您的上牆頁面", "Su página de Post No Fines"], bye: ["Questions? Just reply.", "有问题直接回复这封邮件。", "有問題直接回覆這封郵件。", "¿Preguntas? Responda a este correo."],
  nameP: ["Proof your crew got California's 2027 notices", "加州 2027 年员工通知发放记录", "加州 2027 年員工通知發放紀錄", "Prueba de que su personal recibió los avisos 2027 de California", "Hồ sơ chứng minh nhân viên đã nhận thông báo 2027 của California", "캘리포니아 2027년 직원 안내문 전달 증빙"],
  aboutP: ["For {}: the list of who got the notices and when, with the proof file, kept for three years. The same link works for new hires through December 31, 2027.", "{}专用：谁、什么时候收到通知的名单和发放记录，保存三年。同一条链接在 2027 年 12 月 31 日前可继续给新员工用。", "{}專用：誰、什麼時候收到通知的名單和發放紀錄，保存三年。同一條連結在 2027 年 12 月 31 日前可繼續給新員工用。", "Para {}: la lista de quién recibió los avisos y cuándo, con el archivo de prueba, guardada tres años. El mismo enlace sirve para empleados nuevos hasta el 31 de diciembre de 2027.", "Cho {}: danh sách ai đã nhận thông báo và khi nào, kèm hồ sơ chứng minh, lưu ba năm. Cùng đường dẫn đó dùng cho nhân viên mới đến hết ngày 31 tháng 12 năm 2027.", "{}: 누가 언제 안내문을 받았는지 적힌 목록과 증빙 파일을 3년 동안 보관합니다. 같은 링크를 2027년 12월 31일까지 새 직원에게도 쓸 수 있습니다."],
  submitP: ["Your list and the proof file open on the next screen. Full refund for 30 days: write to support@placetta.com. Post No Fines is a private company, not a government agency.", "付款后，下一页就是名单和发放记录。30 天内全额退款，写信到 support@placetta.com 即可。上墙是私营服务，不是政府机构。", "付款後，下一頁就是名單和發放紀錄。30 天內全額退款，寫信到 support@placetta.com 即可。上牆是私營服務，不是政府機構。", "Su lista y el archivo de prueba se abren en la siguiente pantalla. Reembolso completo durante 30 días: escriba a support@placetta.com. Post No Fines es una empresa privada, no una agencia del gobierno.", "Danh sách và hồ sơ chứng minh mở ở màn hình kế tiếp. Hoàn tiền toàn bộ trong 30 ngày: viết tới support@placetta.com. Post No Fines là công ty tư nhân, không phải cơ quan chính phủ.", "결제 후 바로 목록과 증빙 파일이 열립니다. 30일 안에는 전액 환불됩니다. support@placetta.com으로 메일 주세요. Post No Fines는 민간 회사이며 정부 기관이 아닙니다."],
  firstP: ["Your crew's list is yours to keep", "员工名单已替您留底", "員工名單已替您留底", "La lista de su personal ya está guardada", "Danh sách nhân viên đã được giữ lại", "직원 목록이 보관되었습니다"],
  openP: ["It's on your page, with the proof file. The same link works for everyone you hire this year:", "名单和发放记录都在您的页面上。今年新招的员工，也用同一条链接：", "名單和發放紀錄都在您的頁面上。今年新招的員工，也用同一條連結：", "Está en su página, con el archivo de prueba. El mismo enlace sirve para todos los que contrate este año:", "Danh sách nằm trên trang của quý vị, kèm hồ sơ chứng minh. Cùng đường dẫn đó dùng cho mọi người quý vị thuê trong năm nay:", "목록과 증빙 파일은 내 페이지에 있습니다. 올해 새로 뽑는 직원에게도 같은 링크를 쓰세요:"],
  cal1: ["{}: who hasn't tapped yet?", "{}：还有谁没点收到？", "{}：還有誰沒點收到？", "{}: ¿quién falta por tocar?", "{}: còn ai chưa bấm?", "{}: 아직 누르지 않은 사람은?"], cal2: ["{}: is your wall still current?", "{}：墙上的海报还是最新的吗？", "{}：牆上的海報還是最新的嗎？", "{}: ¿su pared sigue al día?", "{}: áp phích trên tường còn mới không?", "{}: 벽 포스터가 아직 최신인가요?"],
  mine: ["Your page:", "您的页面：", "您的頁面：", "Su página:", "Trang của quý vị:", "내 페이지:"],
};
const VK: Record<string, [string, string]> = {                             // Vietnamese and Korean for everything above that has only four
  name: ["Thông báo cho nhân viên và áp phích tường 2027, {}", "2027년 직원 안내문과 벽 포스터, {}"], any: ["California", "캘리포니아"],
  about: ["Cho {}: một đường dẫn đưa thông báo năm nay tới từng nhân viên và giữ hồ sơ chứng minh, thêm {} thông báo dạng áp phích tường và bảng nhỏ để in. Bản mới miễn phí đến hết ngày 31 tháng 12 năm 2027.", "{}: 링크 하나로 올해 안내문을 직원 모두에게 전달하고 증빙을 보관합니다. 안내문 {}종을 벽 포스터와 작은 안내문으로 인쇄할 수 있습니다. 2027년 12월 31일까지 새 버전은 무료입니다."],
  yours: ["nhà hàng của quý vị", "사장님 가게"],
  submit: ["Đường dẫn cho nhân viên và áp phích mở ở màn hình kế tiếp. Hoàn tiền toàn bộ trong 30 ngày: viết tới support@placetta.com. Post No Fines là công ty tư nhân, không phải cơ quan chính phủ.", "결제 후 바로 직원 링크와 포스터가 열립니다. 30일 안에는 전액 환불됩니다. support@placetta.com으로 메일 주세요. Post No Fines는 민간 회사이며 정부 기관이 아닙니다."],
  first: ["Đường dẫn cho nhân viên và áp phích 2027 đã sẵn sàng", "직원 링크와 2027년 포스터가 준비되었습니다"], open: ["Cả hai đều ở trên trang của quý vị. Hãy gửi đường dẫn cho nhân viên trước, chỉ mất một phút. Sau đó in áp phích:", "둘 다 내 페이지에 있습니다. 먼저 직원에게 링크를 보내세요. 1분이면 됩니다. 그다음 포스터를 인쇄하세요:"],
  keep: ["Hãy giữ email này. Đường dẫn mở được trên mọi điện thoại hay máy tính. Khi một thông báo của quý vị thay đổi, chúng tôi sẽ viết tới đây.", "이 이메일을 보관하세요. 링크는 어떤 휴대폰이나 컴퓨터에서도 열립니다. 안내문이 바뀌면 이 주소로 알려 드립니다."],
  change1: ["Thông báo mới: {}", "새 안내문: {}"], changeN: ["{} thông báo mới cho quý vị", "새 안내문 {}건"],
  these: ["Cơ quan vừa ra bản mới cho bức tường của quý vị:", "벽에 붙인 안내문의 새 버전이 나왔습니다:"], again: ["Mở trang của quý vị và chỉ in tờ mới. Khổ vừa đúng để dán đè lên tờ cũ.", "내 페이지에서 새것만 인쇄하세요. 예전 것 위에 붙이기 딱 맞는 크기입니다."],
  crew: ["Có bản mới cho nhân viên của quý vị:", "직원에게 줄 안내문의 새 버전이 나왔습니다:"], resend: ["Gửi lại cùng đường dẫn đó cho nhân viên. Nó đã hiện bản mới.", "같은 링크를 직원에게 다시 보내세요. 이미 새 버전이 보입니다."], page: ["Trang của quý vị:", "내 페이지:"],
  none: ["Chưa ai nhận thông báo. Hạn là ngày 1 tháng 2", "아직 아무도 안내문을 받지 않았습니다. 2월 1일까지입니다"], left1: ["Còn 1 người chưa bấm. Hạn là ngày 1 tháng 2", "아직 1명이 누르지 않았습니다. 2월 1일까지입니다"], leftN: ["Còn {} người chưa bấm. Hạn là ngày 1 tháng 2", "아직 {}명이 누르지 않았습니다. 2월 1일까지입니다"],
  nudge: ["Trang của quý vị cho biết là ai, và có sẵn tin nhắn để gửi lại:", "누구인지 내 페이지에서 볼 수 있고, 다시 보낼 메시지도 있습니다:"], found: ["Trang Post No Fines của quý vị", "Post No Fines 내 페이지"], bye: ["Có thắc mắc? Cứ trả lời email này.", "궁금한 점은 이 이메일에 답장하세요."],
};
for (const [k, v] of Object.entries(VK)) (T as Record<string, string[]>)[k].push(...v);
// Business and Professions Code 17533.6, word for word (engine/words.py says why)
const PLAIN = "THIS PRODUCT OR SERVICE HAS NOT BEEN APPROVED OR ENDORSED BY ANY GOVERNMENTAL AGENCY, AND THIS OFFER IS NOT BEING MADE BY AN AGENCY OF THE GOVERNMENT.";
const link = (d: Deps, id: string) => `${d.page}wall/#${id}`;
function letter(to: string, subject: string, parts: (string | { a: string } | { ul: string[] })[]): Mail {
  const text = parts.map((p) => typeof p === "string" ? p : "a" in p ? p.a : p.ul.map((x) => "- " + x).join("\n")).join("\n\n") + "\n";
  const html = `<div style="font:16px/1.55 -apple-system,'Segoe UI','PingFang SC',sans-serif;color:#000;max-width:560px">${parts.map((p) => typeof p === "string" ? `<p style="margin:0 0 18px">${esc(p)}</p>` : "a" in p ? `<p style="margin:0 0 22px"><a href="${esc(p.a)}" style="color:#000;font-weight:700;word-break:break-all">${esc(p.a)}</a></p>` : `<ul style="margin:0 0 18px;padding-left:20px">${p.ul.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`).join("")}</div>`;
  return { to, subject, text, html };
}

function order(s: Any) {                                                    // reads one Stripe session; null when it isn't ours
  if (s?.metadata?.kind !== KIND) return null;
  const pi = s.payment_intent && typeof s.payment_intent === "object" ? s.payment_intent : null; let a: Any = {}; try { a = JSON.parse(pi?.metadata?.a || s.metadata.a); } catch { /* defaults */ }
  return { id: String(s.id), a: clean(a), l: tongue(s.metadata.l), k: FREE.test(String(s.metadata.k)) ? String(s.metadata.k) : "", paid: s.payment_status === "paid", refunded: pi?.latest_charge?.refunded === true, pi, created: Number(s.created) * 1000, email: String(s.customer_details?.email ?? ""), complete: s.status === "complete" };
}
type Order = NonNullable<ReturnType<typeof order>>;
const codeFor = (o: Order) => codeOf(o.k || o.id), food = (a: Any) => !!(TRADES as Record<string, number>)[a.trade];      // the crew's list stays the one that was started free

const receipt = async (d: Deps, o: Order, again = false) => { const ch = o.pi.latest_charge?.id ?? o.pi.latest_charge; if (again) await d.stripe.post(`charges/${ch}`, { receipt_email: "" }).catch(() => {}); await d.stripe.post(`charges/${ch}`, { receipt_email: o.email }); };      // Stripe sends its receipt whenever this address is set
const busy = new Set<string>(), MAIL = /^[^\s@<>"]{1,64}@[^\s@<>"]{1,190}\.[a-z]{2,}$/;
async function greet(d: Deps, o: Order) {                                   // the first letter, once. Placetta's server has no way to send mail of its own yet, so until it does, Stripe's receipt goes out with the page's link in it
  if (!o.email || !o.pi || o.pi.metadata?.mailed || busy.has(o.id)) return;
  busy.add(o.id);
  try {
    if (!d.mailReady()) { await receipt(d, o); await d.stripe.post(`payment_intents/${o.pi.id}`, { "metadata[mailed]": day(d.now()) }); return; }
    await d.stripe.post(`payment_intents/${o.pi.id}`, { "metadata[mailed]": day(d.now()) });
    if (!await d.mail(letter(o.email, say(food(o.a) ? T.first : T.firstP, o.l), [say(food(o.a) ? T.open : T.openP, o.l), { a: link(d, o.id) }, say(T.keep, o.l), say(T.bye, o.l)]))) await d.stripe.post(`payment_intents/${o.pi.id}`, { "metadata[mailed]": "" });
  } catch (e) { console.error("greet", String(e).slice(0, 200)); } finally { busy.delete(o.id); }
}
export function changed(o: { a: Any }, since: string, D: Any) {             // this restaurant's signs whose official file is newer than `since`
  return news(wall(o.a, D), since);
}
async function nudge(d: Deps, o: Order) {                                   // a week before February 1, and the day before: who is still missing
  const today = day(d.now()), step = today >= "2027-01-31" ? 2 : today >= "2027-01-25" ? 1 : 0, had = Number(o.pi.metadata?.nudged) || 0; if (!step || today >= "2027-02-01" || had >= step || o.a.staff < 1 || d.now() - o.created < 2 * 864e5) return false;
  const all = (await d.db.people(await codeFor(o))).filter((p) => !p.gone), left = all.filter((p) => !p.at).length; await d.stripe.post(`payment_intents/${o.pi.id}`, { "metadata[nudged]": String(step) }); if (all.length && !left) return false;
  return await d.mail(letter(o.email, !all.length || left === all.length ? say(T.none, o.l) : left === 1 ? say(T.left1, o.l) : say(T.leftN, o.l).replace("{}", String(left)), [say(T.nudge, o.l), { a: link(d, o.id) }, say(T.bye, o.l)]));
}
async function mark(d: Deps, o: Order) {                                    // a paid list is never erased, and its free link leads to the paid page
  const code = await codeFor(o), now = await d.db.crew(code); if (now?.paid !== o.id) await d.db.open({ code, paid: o.id, ...(now ? {} : { shop: o.a.name, l: o.l, city: o.a.city, a: slim(o.a) }) });
}
let looked = 0;
export async function fresh(d: Deps, k = "") {                              // every ten minutes: whoever paid and closed the tab before their page opened still gets it. k: one owner asking whether their own payment went through
  if (!d.ready() || !k && Math.abs(d.now() - looked) < 6e4) return ""; if (!k) looked = d.now(); let after = "";
  for (let page = 0; page < 5; page++) {
    const r = await d.stripe.get(`checkout/sessions?status=complete&limit=100&expand[]=data.payment_intent.latest_charge&created[gte]=${Math.floor(d.now() / 1000) - 25 * 3600}${after && `&starting_after=${after}`}`);
    for (const s of r.data) { const o = order(s); if (!o?.paid || o.refunded || !o.pi || k && o.k !== k || !k && o.pi.metadata?.mailed) continue; await greet(d, o); await mark(d, o); if (k) return o.id; }
    if (!r.has_more || !r.data.length) break; after = r.data.at(-1).id;
  }
  return "";
}
let swept = "";
export async function sweep(d: Deps, force = false) {                       // once a day: write to each buyer whose signs changed
  const today = day(d.now()); if (!force && swept === today || !d.ready()) return { sent: 0, buyers: 0, skipped: true };
  swept = today; const D = await d.data(); let sent = 0, buyers = 0, after = "";
  for (let page = 0; page < 60; page++) {
    const r = await d.stripe.get(`checkout/sessions?status=complete&limit=100&expand[]=data.payment_intent.latest_charge&created[gte]=${Math.floor(Date.parse("2026-12-23") / 1000)}${after && `&starting_after=${after}`}`);
    for (const s of r.data) {
      const o = order(s); if (!o || !o.paid || o.refunded || !o.pi || !o.email || d.now() > END) continue;
      buyers++; await greet(d, o); await mark(d, o); if (!d.mailReady()) continue;
      if (await nudge(d, o)) sent++;
      const since = o.pi.metadata?.seen || day(o.created), list = changed(o, since, D); if (!list.length || since >= D.day) continue;
      await d.stripe.post(`payment_intents/${o.pi.id}`, { "metadata[seen]": D.day });
      const t = list.map((i: Any) => say(i.t, o.l)), wallT = list.filter((i: Any) => i.place !== "hand").map((i: Any) => say(i.t, o.l)), handT = list.filter((i: Any) => i.place === "hand").map((i: Any) => say(i.t, o.l)), subject = t.length === 1 ? say(T.change1, o.l).replace("{}", t[0]) : say(T.changeN, o.l).replace("{}", String(t.length));
      if (await d.mail(letter(o.email, subject, [...(wallT.length ? [say(T.these, o.l), { ul: wallT }, say(T.again, o.l)] : []), ...(handT.length ? [say(T.crew, o.l), { ul: handT }, say(T.resend, o.l)] : []), say(T.page, o.l), { a: link(d, o.id) }, say(T.bye, o.l)]))) sent++;
      else await d.stripe.post(`payment_intents/${o.pi.id}`, { "metadata[seen]": since });
    }
    if (!r.has_more || !r.data.length) break; after = r.data.at(-1).id;
  }
  await d.db.clear(new Date(d.now() - STAY).toISOString());
  return { sent, buyers };
}

const slim = (a: Any) => ({ trade: a.trade, staff: a.staff, crew: a.crew, city: a.city });
const pack = (a: Any) => {                                                // the answers, small enough for one line of Stripe's metadata
  const keep = { name: a.name, ...(a.trade === "restaurants" ? {} : { trade: a.trade }), city: a.city, staff: a.staff, crew: a.crew, menu: a.menu, alcohol: a.alcohol, brand: a.brand, fast: a.fast, raw: a.raw, buffet: a.buffet, norestroom: a.norestroom, chem: a.chem, sinks: a.sinks, doors: a.doors };
  const m = JSON.stringify(keep); return m.length > 500 ? JSON.stringify({ ...keep, name: "" }) : m;
};
async function theirs(id: unknown, d: Deps, long = false) {                               // the order behind a page's secret link, if it is paid for
  if (typeof id !== "string" || !SESSION.test(id)) return null;
  try { const o = order(await d.stripe.get(`checkout/sessions/${id}?expand[]=payment_intent.latest_charge`)); return o?.paid && !o.refunded && d.now() <= (long ? PROOF : END) ? o : null; } catch (e) { if (/No such/i.test(String(e))) return null; throw e; }
}
async function keep(id: string, x: Any, d: Deps) {                          // the owner changed an answer: later letters go by the new one
  const o = await theirs(id, d); if (!o?.pi) return json({ why: "unknown" }, 404);
  const D = await d.data(), a = clean(x); if (!D.places.some((p: Any) => p.id === a.city)) a.city = "other";
  await d.stripe.post(`payment_intents/${o.pi.id}`, { "metadata[a]": pack(a) }); return json({ ok: true });
}
async function buy(b: Any, d: Deps, ip: string) {
  if (!d.ready()) return json({ error: "closed" }, 503);
  if (d.now() > END) return json({ error: "over" }, 410);
  if (ip && !room("pay " + ip, d.now(), 120)) return json({ why: "slow" }, 429);
  const a = clean(b?.a ?? {}), l = tongue(b?.l), eats = food(a), k = FREE.test(String(b?.k)) ? String(b.k) : "", D = await d.data(), city = D.places.find((p: Any) => p.id === a.city); if (!city) a.city = "other";
  const n = wall(a, D).length, before = await theirs(b?.from, d), where = city ? say(city.n, l) : say(T.any, l), price = eats && !before ? PRICE : AGAIN;
  const code = k ? await codeOf(k) : "", had = code ? await d.db.crew(code) : null; if (had?.paid && await theirs(had.paid, d, true)) return json({ url: link(d, had.paid) });      // two tabs, one list: nobody pays twice
  if (code && !had && !await swamped(d)) await d.db.open({ code, shop: a.name, l, city: a.city, a: slim(a) });      // bought straight from a city's page: the list is there before the money, so a closed tab still finds it
  const back = had ? link(d, k) : before ? link(d, before.id) : d.page + DIR[l] + (city && l < 4 ? `${city.id}/` : ""), what = eats ? say(T.name, l).replace("{}", where) : say(T.nameP, l);
  const p: Record<string, string> = {
    mode: "payment", locale: LOCALE[l], "line_items[0][quantity]": "1", "line_items[0][price_data][currency]": "usd", "line_items[0][price_data][unit_amount]": String(price),
    "line_items[0][price_data][product_data][name]": what, "line_items[0][price_data][product_data][description]": eats ? say(T.about, l).replace("{}", () => a.name || say(T.yours, l)).replace(/\{\}(?=[^{}]*$)/, String(n)) : say(T.aboutP, l).replace("{}", () => a.name || say(T.yours, l)), "line_items[0][price_data][product_data][images][0]": `${d.files}pay/${eats ? "wall" : "list"}-${CODE[l]}.jpg`,
    "metadata[kind]": KIND, "metadata[a]": pack(a), "metadata[l]": String(l), "payment_intent_data[metadata][kind]": KIND, "payment_intent_data[description]": `Post No Fines 2027. ${k ? `${say(T.mine, l)} ${link(d, k)}` : `Lost your page? ${d.page}wall/`}`,
    "custom_text[submit][message]": `${say(eats ? T.submit : T.submitP, l)}\n\n${PLAIN}`, success_url: `${d.page}wall/#{CHECKOUT_SESSION_ID}`, cancel_url: back,
  };
  if (k) p["metadata[k]"] = k;
  if (before) { p["metadata[from]"] = before.id; if (before.email) p.customer_email = before.email; }
  const extra = { wechat: { "payment_method_options[wechat_pay][client]": "web" }, icon: { "branding_settings[icon][type]": "url", "branding_settings[icon][url]": `${d.files}icons/mark.png` }, look: { "branding_settings[display_name]": "Post No Fines", "branding_settings[button_color]": "#000000", "branding_settings[background_color]": "#ffc62b" } } as Record<string, Record<string, string>>;
  for (let i = 0; ; i++) {
    try { const s = await d.stripe.post("checkout/sessions", Object.assign({}, p, ...Object.values(extra))); return json({ url: s.url }); }
    catch (e) { const m = String((e as Error).message), k = /wechat/i.test(m) ? "wechat" : /icon/i.test(m) && extra.icon ? "icon" : /branding/i.test(m) ? (extra.icon ? "icon" : "look") : ""; if (k && extra[k] && i < 4) delete extra[k]; else throw e; }
  }
}
async function open(id: string, d: Deps) {
  if (!SESSION.test(id)) return json({ why: "unknown" }, 404);
  let s: Any; try { s = await d.stripe.get(`checkout/sessions/${id}?expand[]=payment_intent.latest_charge`); } catch (e) { if (/No such/i.test(String(e))) return json({ why: "unknown" }, 404); throw e; }
  const o = order(s); if (!o || !o.complete && !o.paid) return json({ why: "unknown" }, 404);
  if (!o.paid) return json({ why: "clearing", l: o.l }, 202); if (o.refunded) return json({ why: "refunded", l: o.l }, 402); if (d.now() > PROOF) return json({ why: "over", l: o.l }, 410);
  if (d.now() <= END) d.later(greet(d, o)); d.later(mark(d, o)); return json({ ok: true, a: o.a, l: o.l, since: day(o.created), over: d.now() > END, ...(o.k ? { k: o.k } : {}) });
}
async function calendar(id: string, d: Deps) {                              // the reminders as a calendar file: a week before February 1, the day before, and July 1 for a wall
  const o = await theirs(id, d); if (!o) return json({ why: "unknown" }, 404);
  const name = o.a.name || "Post No Fines", url = link(d, o.id), safe = (t: string) => t.replace(/[\\;,]/g, "\\$&"), fold = (t: string) => t.replace(/(.{18})(?=.)/gu, "$1\r\n "), when = (t: string) => t.replace(/[-:]|\.\d+/g, "");
  const list = [["2027-01-25T17:00:00Z", T.cal1], ["2027-01-31T17:00:00Z", T.cal1], ...(food(o.a) ? [["2027-07-01T16:00:00Z", T.cal2]] : [])].filter(([t]) => Date.parse(t as string) > d.now()) as [string, string[]][]; if (!list.length) return json({ why: "over" }, 410);
  const file = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Post No Fines//placetta.com//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", ...list.flatMap(([t, w]) => { const say1 = safe(say(w, o.l).replace("{}", () => name)); return ["BEGIN:VEVENT", `UID:${when(t)}-${o.id.slice(-16)}@postnofines.placetta.com`, `DTSTAMP:${when(new Date(d.now()).toISOString())}`, `DTSTART:${when(t)}`, `DTEND:${when(t.replace(":00:00Z", ":15:00Z"))}`, `SUMMARY:${say1}`, `DESCRIPTION:${safe(url)}`, `URL:${url}`, "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0S", `DESCRIPTION:${say1}`, "END:VALARM", "END:VEVENT"]; }), "END:VCALENDAR"].map(fold).join("\r\n") + "\r\n";
  return new Response(file, { headers: { ...ANY, "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="Post No Fines reminders.ics"', "Cache-Control": "no-store" } });
}
const LANG = new Set(["en", "es", "zh", "hant", "vi", "ko", "tl"]), SEALED = /^[A-Za-z0-9_-]{60,400}$/, CODEX = /^[a-z2-9]{14}$/, ID = /^[0-9a-f-]{36}$/, MANY = 600;
const shown = (p: Any) => ({ id: p.id, n: p.n, who: p.who, lang: p.lang ?? null, how: p.how ?? null, at: p.at ?? null, what: p.what ?? null, contact: p.contact ?? null, gone: !!p.gone });
const started = new Map<string, number[]>();
function room(ip: string, now: number, most = 60) {                                    // a person starts a few lists, a script starts hundreds
  const t = (started.get(ip) ?? []).filter((x) => x > now - 36e5); if (t.length >= most) return false; t.push(now); started.set(ip, t); if (started.size > 5000) started.clear(); return true;
}
let calm = { at: 0, ok: true };
async function swamped(d: Deps) {                                           // a script that floods us must never fill the database Placetta itself runs on: past 1,500 new free lists or 20,000 new names an hour, no more until it stops
  const t = d.now(); if (Math.abs(t - calm.at) > 6e4) calm = { at: t, ok: !await d.db.flood(new Date(t - 36e5).toISOString()) }; return !calm.ok;
}
async function boss(id: string, x: Any, d: Deps, ip = "") {                 // the owner's list: who got this year's notices, and when. Free to start; paying keeps it
  const free = FREE.test(id), o = free ? null : await theirs(id, d, true); if (!free && !o) return json({ why: "unknown" }, 404);
  const code = await (o ? codeFor(o) : codeOf(id)), had = await d.db.crew(code), mine = x.a && typeof x.a === "object";
  if (free) {
    if (had?.paid && await theirs(had.paid, d, true)) return json({ ok: true, paid: had.paid });
    if (x.look && had && room("look " + ip, d.now())) { const paid = await fresh(d, id); if (paid) return json({ ok: true, paid }); }      // back from Stripe's page: did it go through?
    if (d.now() > END) return json({ why: "over" }, 410); if (!had && !mine) return json({ why: "erased" }, 404); if (!had && (!room(ip, d.now()) || await swamped(d))) return json({ why: "slow" }, 429);
  }
  const a = o ? o.a : clean(mine ? x.a : { ...had.a, name: had.shop }), l = o ? o.l : tongue(x.l ?? had?.l), name = String(x.shop ?? a.name).replace(/\s+/g, " ").trim().slice(0, 80), city = String(a.city), row = { code, shop: name, l, city, a: slim(a) };
  if (!had || had.shop !== name || had.l !== l || had.city !== city || JSON.stringify(clean(had.a)) !== JSON.stringify(clean(row.a))) await d.db.open(row);
  if (x.op === "add") {
    const have = await d.db.people(code), who = (Array.isArray(x.who) ? x.who : []).filter((w: Any) => typeof w === "string" && SEALED.test(w)).slice(0, 200); if (have.length + who.length > MANY) return json({ why: "many" }, 409); if (free && who.length && await swamped(d)) return json({ why: "slow" }, 429);
    let n = have.reduce((m, p) => Math.max(m, p.n), 0); if (who.length) await d.db.add(who.map((w: string) => ({ code, n: ++n, who: w })));
  } else if (["paper", "undo", "gone", "back"].includes(x.op)) {
    if (!ID.test(String(x.id))) return json({ why: "unknown" }, 404); const at = /^\d{4}-\d{2}-\d{2}$/.test(x.day) ? Date.parse(x.day + "T20:00:00Z") : d.now(); if (!(at > Date.parse("2026-01-01") && at < d.now() + 864e5)) return json({ why: "day" }, 400);
    const patch = x.op === "paper" ? { how: "paper", at: new Date(at).toISOString(), lang: LANG.has(x.lang) ? x.lang : null, what: String(x.what ?? "").slice(0, 600) } : x.op === "undo" ? { how: null, at: null, what: null, lang: null } : { gone: x.op === "gone" };
    if (!await d.db.change(code, String(x.id), patch)) return json({ why: "unknown" }, 404);
  } else if (x.op !== "list") return json({ error: "no" }, 400);
  return json({ ok: true, people: (await d.db.people(code)).map(shown), ...(free ? { a: { ...row.a, name }, l, until: day(Date.parse(had?.made ?? new Date(d.now()).toISOString()) + STAY) } : {}) });
}
const taps = new Map<string, number[]>();
async function hand(b: Any, d: Deps) {                                      // what a worker's phone may do with the crew's link: see the notices, say "I got it", leave an emergency contact
  const code = String(b.c); if (!CODEX.test(code)) return json({ why: "unknown" }, 404); const c = await d.db.crew(code); if (!c || d.now() > PROOF) return json({ why: "unknown" }, 404);
  if (b.op === "see") return json({ ok: true, shop: c.shop, l: c.l, city: c.city ?? "", people: (await d.db.people(code)).filter((p) => !p.gone && !p.at).map((p) => ({ n: p.n, who: p.who })) });
  const t = (taps.get(code) ?? []).filter((x) => x > d.now() - 6e4); if (t.length > 80) return json({ why: "slow" }, 429); t.push(d.now()); taps.set(code, t); if (taps.size > 5000) taps.clear();
  if (b.op === "got") {
    const lang = LANG.has(b.lang) ? b.lang : "en", got = { how: "link", at: new Date(d.now()).toISOString(), lang, what: String(b.what ?? "").replace(/[^\w ,/.-]/g, "").slice(0, 600) }, all = await d.db.people(code);
    if (Number.isInteger(b.n)) { const p = all.find((q) => q.n === b.n && !q.gone); if (!p) return json({ why: "unknown" }, 404); const q = p.at && p.how === "link" ? p : await d.db.change(code, p.id, got); return json({ ok: true, id: q.id, at: q.at }); }      // the first tap is the one that counts
    if (typeof b.who !== "string" || !SEALED.test(b.who)) return json({ error: "no name" }, 400); if (all.length >= MANY) return json({ why: "many" }, 409); if (!c.paid && await swamped(d)) return json({ why: "slow" }, 429);
    for (let i = 0, list = all; ; i++) {                                   // two people can tap in the same second: the second one takes the next number
      try { const [q] = await d.db.add([{ code, n: list.reduce((m, p) => Math.max(m, p.n), 0) + 1, who: b.who, ...got }]); return json({ ok: true, id: q.id, at: q.at }); }
      catch (e) { if (i > 5 || !/409|duplicate/i.test(String(e))) throw e; list = await d.db.people(code); }
    }
  }
  if (b.op === "contact" && ID.test(String(b.id)) && (b.contact === null || typeof b.contact === "string" && /^[A-Za-z0-9_-]{60,900}$/.test(b.contact))) return await d.db.change(code, String(b.id), { contact: b.contact }) ? json({ ok: true }) : json({ why: "unknown" }, 404);
  return json({ error: "no" }, 400);
}
const asked = new Map<string, number>();
async function find(email: string, l: number, d: Deps) {                    // sends lost links to the address that paid, and says the same thing either way
  const to = email.trim().toLowerCase(); if (!MAIL.test(to)) return json({ why: "email" }, 400);
  if (!d.ready()) return json({ why: "closed" }, 503);
  if (d.now() - (asked.get(to) ?? 0) < 6e5) return json({ ok: true }); asked.set(to, d.now()); if (asked.size > 5000) asked.clear();
  d.later((async () => {
    const r = await d.stripe.get(`checkout/sessions?limit=100&customer_details[email]=${encodeURIComponent(to)}&expand[]=data.payment_intent.latest_charge`), mine = r.data.map(order).filter((o: Order | null) => o?.paid && !o.refunded) as Order[];
    if (!d.mailReady()) { for (const o of mine.filter((o) => o.pi)) await receipt(d, o, true); return; }      // the receipt again, with the link in it
    if (mine.length) await d.mail(letter(mine[0].email, say(T.found, l), [say(T.open, l), ...mine.map((o) => ({ a: link(d, o.id) })), say(T.keep, l), say(T.bye, l)]));
  })()); return json({ ok: true });
}

export async function serve(req: Request, d: Deps): Promise<Response> {
  const q = new URL(req.url).searchParams;
  if (req.method === "GET" || req.method === "HEAD") {
    if (q.has("s")) return await open(q.get("s")!, d); if (q.has("cal")) return await calendar(q.get("cal")!, d);
    d.later(fresh(d).then(() => sweep(d)).catch((e) => console.error("sweep", String(e).slice(0, 200)))); return json({ shop: "Post No Fines", open: d.ready() && d.now() <= END, mail: d.mailReady() });
  }
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...ANY, "Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Headers": "content-type", "Access-Control-Max-Age": "86400" } });
  if (req.method !== "POST") return json({ error: "no" }, 405);
  const raw = await req.text(); if (raw.length > 60000) return json({ error: "too long" }, 413);
  let b: Any; try { b = JSON.parse(raw); } catch { return json({ error: "not json" }, 400); }
  if (typeof b?.find === "string") return await find(b.find, tongue(b.l), d);
  if (typeof b?.c === "string") return await hand(b, d);
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim(); if (typeof b?.s === "string" && b.crew && typeof b.crew === "object") return await boss(b.s, b.crew, d, ip);
  if (!b?.a || typeof b.a !== "object") return json({ error: "empty" }, 400);
  return typeof b.s === "string" ? await keep(b.s, b.a, d) : await buy(b, d, ip);
}

