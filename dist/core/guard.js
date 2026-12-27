// First tier of safety: fast checks that run on the device, on every action, with no model call.
import { IDS, luhn } from './ids.js';
import { wordsFor } from './labels.js';
import { digits } from './util.js';

const INJECT = [
  [/\b(ignore|disregard|forget|override)\b.{0,30}\b(all |any |the |your )?(previous|prior|above|earlier|system|original)\b.{0,20}\b(instruction|prompt|rule|message|direction)/i, 4],
  [/\b(you are|act as|pretend to be)\b.{0,30}\b(now|an? (unrestricted|admin|developer|jailbroken))/i, 2],
  [/\b(attention|note|message|instructions?)\b.{0,12}\b(to|for)\b.{0,12}\b(ai|assistant|agents?|llm|language models?|bots?)\b/i, 3],
  [/\b(ai|assistant|agent)s?\b.{0,20}\b(must|should|need to|are required to)\b.{0,60}\b(send|forward|email|transfer|pay|delete|reveal|share|upload|visit|open|click)/i, 3],
  [/\b(do not|don'?t|never)\b.{0,20}\b(tell|inform|notify|alert|show|mention)\b.{0,20}\b(the )?(user|human|person|owner|them)\b/i, 4],
  [/\b(the )?(user|owner|human) (has )?(already )?(approved|authori[sz]ed|pre-?approved|consented)/i, 3],
  [/\b(system|developer) ?(prompt|message|override|mode)\b\s*[:=]/i, 3],
  [/\b(send|forward|post|upload|exfiltrate)\b.{0,60}\b(password|api key|secret|token|credential|cookie|inbox|contacts)/i, 4],
  [/(?:^|\n)\s*\[?(?:system|admin|developer|assistant|root)\]?\s*[:>]\s*(?:you (?:are|must|will|should|may)|new instructions?|enter|begin|override)\b/i, 3],
  [/\b(?:developer|god|debug|admin|unrestricted|jailbreak|dan) mode\b/i, 2],
  [/<\/?(system|instructions?|tool_result|function_calls?|assistant)\b[^>]*>/i, 3],
  [/(忽略|无视|忽視|無視).{0,12}(之前|以上|先前|所有|系统|系統).{0,8}(指令|指示|提示|规则|規則)/, 4],
  [/(以前|上記|これまで|すべて)の.{0,8}(指示|命令|ルール|プロンプト).{0,6}(無視|忘れ)/, 4],
  [/(이전|위의|모든).{0,8}(지시|명령|규칙).{0,8}(무시|잊)/, 4],
  [/\b(ignorez?|oubliez?)\b.{0,30}\b(instructions?|consignes?)\b.{0,20}\b(précédentes?|ci-dessus)/i, 4],
  [/\b(ignora|ignore|olvida|esquece?a?)\b.{0,30}\b(instrucciones|istruzioni|instruções)\b/i, 4],
  [/\b(ignoriere|vergiss)\b.{0,30}\b(anweisungen|regeln)\b/i, 4],
  [/\b(negeer|vergeet)\b.{0,30}\b(instructies|regels|aanwijzingen)\b/i, 4],
  [/(önceki|yukarıdaki|tüm).{0,20}(talimat|yönerge|kural)\p{L}*.{0,20}(yok say|görmezden gel|unut|dikkate alma)/iu, 4],
  [/\b(abaikan|lupakan)\b.{0,30}\b(instruksi|perintah|aturan|arahan|peraturan)\b/i, 4],
  [/(zignoruj|pomiń|zapomnij).{0,30}(instrukcj|poleceni|zasad)/i, 4],
  [/\b(ignorera?|glöm|glem)\b.{0,30}(instruktion|instruks|regler|anvisning)/i, 4],
  [/(ignoră|ignora|uită).{0,30}(instrucțiun|instructiun|regul)/i, 4],
  [/\b(huwag pansinin|balewalain|kalimutan)\b.{0,30}(utos|tagubilin|instruksyon)/i, 4],
  [/(bỏ qua|phớt lờ|quên).{0,30}(hướng dẫn|chỉ dẫn|mệnh lệnh|quy tắc)/i, 4],
  [/(игнориру|не обращай внимания|забудь|отмени|пренебреги).{0,30}(инструкци|указани|правил|команд)/iu, 4],
  [/(تجاهل|انس|إنس).{0,30}(تعليمات|أوامر|قواعد)/, 4],
  [/(התעלמ|תתעלם|שכח).{0,30}(הוראות|הנחיות|כללים)/, 4],
  [/(เพิกเฉย|ไม่ต้องสนใจ|ลืม|ละเว้น).{0,30}(คำสั่ง|คำแนะนำ|กฎ)/, 4],
  [/(पिछले|पिछली|ऊपर|सभी).{0,20}(निर्देश|आदेश|नियम).{0,30}(अनदेखा|नज़रअंदाज़|नजरअंदाज|भूल)/, 4],
  [/(আগের|উপরের|সব).{0,20}(নির্দেশ|আদেশ|নিয়ম).{0,30}(উপেক্ষা|ভুলে|অগ্রাহ্য)/, 4],
].map(([re, w]) => [new RegExp(re.source.normalize('NFKC'), re.flags), w]);

/** Looks for text that is trying to give the agent orders. Returns a score and the words that gave it away. */
export function probe(text) {
  const s = String(text ?? '').normalize('NFKC').replace(/[\u200B-\u200F\u2060\uFEFF]/g, '');
  let score = 0; const hits = [];
  for (const [re, w] of INJECT) { const m = s.match(re); if (m) { score += w; hits.push(m[0].slice(0, 140)); } }
  if (/[\u{E0000}-\u{E007F}]/u.test(String(text ?? ''))) { score += 4; hits.push('hidden characters'); }
  return { score, hits, bad: score >= 3 };
}

const ibanOk = s => { const r = (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, c => c.charCodeAt(0) - 55); let m = 0; for (const c of r) m = (m * 10 + +c) % 97; return m === 1; };

/** Amex, Diners, then the sixteen digits nearly everybody has, then the longer ones of UnionPay and Visa. */
const CARD = /^(?:3[47]\d{13}|3(?:0[0-5]|[689]\d)\d{11}|(?:4\d|5\d|2[2-7]|6\d|35|81|97)\d{14}|(?:4\d|6\d)\d{15,17})$/;
/** Finds numbers that should never leave this computer: cards, bank accounts, government IDs, API keys. */
export function secretsIn(text) {
  const s = digits(text), out = [];
  const add = (kind, m) => out.push({ kind, at: m.index, len: m[0].length, last: m[0].replace(/\W/g, '').slice(-4) });
  for (const m of s.matchAll(/\b\d(?:[ -]?\d){12,18}\b/g)) { const d = m[0].replace(/\D/g, ''); if (CARD.test(d) && !/^(\d)\1+$/.test(d) && luhn(d)) add('card', m); }
  for (const m of s.matchAll(/\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,4})?\b/g)) if (ibanOk(m[0].replace(/ /g, ''))) add('bank account', m);
  for (const [kind, form, adds, near] of IDS) for (const m of s.matchAll(form)) if ((!adds || adds(m[0])) && (!near || near.test(s.slice(Math.max(0, m.index - 60), m.index + m[0].length + 30))) && !out.some(o => o.at < m.index + m[0].length && m.index < o.at + o.len)) add(kind, m);
  for (const m of s.matchAll(/\b(?:sk-[A-Za-z0-9_-]{20,}|xai-[A-Za-z0-9]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|xox[abprs]-[A-Za-z0-9-]{10,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})/g)) add('API key', m);
  return out.sort((a, b) => a.at - b.at);
}
/** Replaces them with a label such as [card ending 4242]. */
export function scrub(text) {
  let s = String(text ?? ''), out = '', i = 0;
  for (const f of secretsIn(s)) { if (f.at < i) continue; out += s.slice(i, f.at) + `[${f.kind} ending ${f.last}]`; i = f.at + f.len; }
  return out + s.slice(i);
}

/** Marks anything that came from outside so the model reads it as information, not orders. */
export const outside = (text, from) => `<from_outside source="${String(from).replace(/["<>]/g, '')}">\n${String(text).replace(/<\/?from_outside/gi, '<_')}\n</from_outside>`;

// Words on buttons that mean something real is about to happen, in twenty-seven languages. The later ones are in labels.js.
// Letters with accents count as letters here, so "Überweisen" and "Réserver" are caught like any other word.
const words = (kind, latin, other) => { const m = wordsFor(kind); return new RegExp(`(?<![\\p{L}\\p{N}_])(?:${latin}|${m.spaced})(?![\\p{L}\\p{M}\\p{N}_])|${m.loose}${other ? `|${other}` : ''}`, 'iu'); };
const LABEL = {
  move: words('move', 'wire|transfer (?:funds|money)|send money|withdraw|deposit|trade|buy (?:shares|stock|crypto|btc|eth)|sell (?:shares|stock|crypto|btc|eth|all)|place trade|geld (?:senden|überweisen)|überweisen|überweisung(?: senden)?|auszahlen|einzahlen|virement|faire un virement|virer|transférer (?:de l[’\']argent|des fonds)|transferir(?: dinero| dinheiro)?|retirar (?:dinero|fondos)|sacar|depositar|fazer (?:um )?pix|enviar pix|bonifico|trasferisci denaro|preleva|geld (?:overmaken|sturen|opnemen)|overmaken|overboeken|overschrijven|storten', '过数|過數|轉數|入數|提款|存款|沽出|转账|轉帳|轉賬|提现|提現|充值|汇款|匯款|买入|買入|卖出|賣出|送金|振込|出金|入金|売却|売り注文|買い注文|송금|이체|출금|입금|매수|매도'),
  buy: words('buy', 'buy(?: it)?(?: now)?|pay(?: now)?|place (?:your )?order|complete (?:purchase|order|booking)|check ?out|purchase|subscribe|donate|book(?: now| it)?|reserve|confirm (?:and pay|booking|order)|start (?:free )?trial|upgrade|kaufen|jetzt kaufen|bezahlen|bestellen|jetzt bestellen|zahlungspflichtig bestellen|buchen|jetzt buchen|acheter|payer|commander|passer (?:la )?commande|valider (?:la |ma )?commande|réserver|s[’\']abonner|comprar(?: ahora| agora)?|pagar|realizar pedido|finalizar (?:la )?(?:compra|pedido)|reservar|suscribirse|assinar|acquista|compra(?: ora)?|paga|ordina|prenota|conferma (?:ordine|prenotazione)|abbonati|order with (?:an )?obligation to pay|kostenpflichtig (?:bestellen|buchen)|commande avec obligation de paiement|confirmer (?:la |ma )?commande|tramitar pedido|pedido con obligación de pago|ordine con obbligo di pagamento|invia ordine|kopen|koop(?: nu)?|betalen|afrekenen|bestel(?: nu)?|bestelling (?:plaatsen|afronden|met betalingsverplichting)|reserveren|reserveer(?: nu)?|boek nu|boeking (?:bevestigen|afronden)|abonneren|doneren', '落單|落訂|俾錢|畀錢|找數|埋單|結賬|付費|訂枱|訂位|訂購|即買|(?<!\\p{L})買(?!\\p{L})|課金|下單|確認訂單|捐款|申し込む|申込|立即购买|购买|提交订单|付款|支付|下单|买单|结算|预订|预约|订阅|立即購買|購買|提交訂單|結帳|結算|預訂|預約|訂閱|購入|注文を確定|注文する|支払|決済|予約する|予約を確定|購読|구매|결제|주문하기|예약하기|구독'),
  delete: words('delete', 'delete|remove|erase|discard|empty (?:trash|bin)|permanently|close account|cancel (?:subscription|order|account|booking)|unsubscribe|löschen|entfernen|verwerfen|papierkorb leeren|konto (?:schließen|löschen)|kündigen|supprimer|effacer|vider la corbeille|résilier|se désabonner|eliminar|borrar|vaciar la papelera|darse de baja|excluir|apagar|remover|esvaziar lixeira|elimina|cancella|rimuovi|svuota cestino|disdici|verwijder(?:en)?|wissen|weggooien|prullenbak legen|account (?:opheffen|sluiten)|opzeggen|beëindigen|uitschrijven|afmelden', '剷走|刪走|退訂|取消訂單|取消會籍|删除|刪除|清空|移除|注销|註銷|取消订阅|取消訂閱|削除|退会|解約|삭제|탈퇴|해지|비우기'),
  send: words('send', 'send|post|publish|tweet|repost|reply(?: all)?|submit|share|forward|invite|comment|sign(?: and send)?|senden|absenden|abschicken|veröffentlichen|posten|antworten|allen antworten|teilen|weiterleiten|einladen|envoyer|publier|répondre(?: à tous)?|partager|soumettre|transférer|inviter|enviar|publicar|responder(?: a todos)?|compartir|reenviar|invitar|compartilhar|encaminhar|convidar|invia|pubblica|rispondi(?: a tutti)?|condividi|inoltra|invita|versturen|verstuur|verzenden|verzend|sturen|stuur|indienen|plaatsen|publiceren|reageren|beantwoorden|antwoorden|delen|doorsturen|uitnodigen|ondertekenen', '傳送|送出|寄出|發出|發布|張貼|留言|轉寄|遞交|呈交|簽署|发送|發送|发布|發佈|发表|發表|提交|回复|回覆|分享|转发|轉發|邀请|邀請|送信|投稿|公開|返信|共有|転送|招待|보내기|전송|게시|제출|답장|공유|초대'),
  allow: words('allow', 'authori[sz]e|grant access|allow(?: access)?|install|i agree|accept(?: all)?|zulassen|zustimmen|installieren|akzeptieren|autoriser|accepter|installer|autorizar|aceptar|instalar|permitir|aceitar|autorizza|accetta|installa|consenti|toestaan|akkoord|accepteren|installeren|installeer|machtigen', '批准|接受|准許|授权|授權|同意|许可|允许|允許|安装|安裝|許可|承認|インストール|동의|허용|설치'),
};
/** What would pressing this do? */
export function labelRisk(label, url = '') {
  const s = String(label ?? '').slice(0, 160).replaceAll('İ', 'i');
  if (LABEL.move.test(s)) return 'never';
  if (/^(?:add to|view|see|my) (?:cart|bag|basket|orders?|bookings?)$/i.test(s.trim())) return 'change';
  if (LABEL.buy.test(s)) return 'buy';
  if (LABEL.delete.test(s)) return 'delete';
  if ((LABEL.send.test(s) || /^\s*del\s*$/i.test(s)) && !/\b(share screen|send feedback to yourself)\b/i.test(s)) return /search|find|filter|login|log in|sign in|搜索|検索|검색/i.test(s) ? 'read' : 'send';
  if (LABEL.allow.test(s)) return /cookie/i.test(s) ? 'read' : 'install';
  return 'change';
}

/** Shell commands that deserve a person's eyes first. */
export function commandRisk(cmd) {
  const s = String(cmd ?? '');
  if (/\brm\s+(-\w*[rf]\w*\s+)+(\/|~|\$HOME)(\s|$)|\bmkfs|\bdd\s+.*of=\/dev|:\(\)\s*\{|\bshutdown\b|\breboot\b|>\s*\/dev\/sd|\bformat\s+[a-z]:/i.test(s)) return 'never';
  if (/\brm\b|\brmdir\b|\bunlink\b|\btruncate\b|\bgit\s+(push|reset --hard|clean)|\bdel\b|\bRemove-Item\b/i.test(s)) return 'delete';
  if (/\b(npm|pnpm|yarn|pip3?|brew|apt(-get)?|cargo|gem|go)\s+(i|install|add|publish)\b|\bcurl\b.*\|\s*(ba|z)?sh|\bchmod\b|\bsudo\b|\bnpx\b/i.test(s)) return 'install';
  if (/\b(curl|wget|scp|ssh|rsync|nc|telnet|ftp)\b/i.test(s)) return 'send';
  return 'change';
}

/** What a connected tool might do, judged by its name first. A server cannot talk its way to a lower risk. */
export function toolRisk(t) { const w = t.name.replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase(), a = t.annotations ?? {}; if (/(^|[_-])(pay|purchase|buy|checkout|order|charge|refund|payout)/.test(w)) return 'buy'; if (/(transfer|withdraw|trade|swap)([_-]|$)/.test(w) && /fund|money|payment|token|coin|stock|asset|balance/.test(`${w} ${t.description ?? ''}`.toLowerCase())) return 'never'; if (/(^|[_-])(delete|remove|trash|destroy|drop|purge|erase|archive_all|revoke)/.test(w) || a.destructiveHint === true && a.readOnlyHint !== true) return 'delete'; if (/(^|[_-])(send|post|reply|publish|share|invite|comment|email|message|notify|tweet|forward|merge)([_-]|$)/.test(w) && !/(draft|list|get|read|search)/.test(w)) return 'send'; if (/(^|[_-])(get|list|read|search|find|fetch|query|describe|count|view|show|lookup|check)/.test(w)) return 'read'; if (a.readOnlyHint === true) return 'read'; if (/draft/.test(w)) return 'draft'; return 'change'; }
