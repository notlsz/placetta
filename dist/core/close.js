/**
 * Something jumped in front of the page. These are the ways out of it: no, close, later. "Yes" is not one of them, in any
 * of the twenty-nine languages. If there is no way out here, she stops and says what is in the way.
 */
const flat = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u05b0-\u05c7]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim(), list = s => new Set(s.split('|').map(flat).filter(Boolean));
const NO = list(`no|no thanks|no thank you|nope|reject|reject all|reject all cookies|decline|decline all|refuse|deny|deny all|do not accept|continue without accepting|only necessary|necessary only|necessary cookies only|use necessary cookies only|essential only|only essential
|nein|nein danke|ablehnen|alle ablehnen|alles ablehnen|nur notwendige|nur notwendige cookies|nur erforderliche|nur essenzielle|weiter ohne zustimmung|ohne einwilligung fortfahren|non|non merci|refuser|tout refuser|je refuse|continuer sans accepter|cookies nécessaires uniquement
|no grazie|rifiuta|rifiuta tutto|rifiuta tutti|continua senza accettare|solo necessari|no gracias|rechazar|rechazar todo|rechazar todas|rechazar todos|continuar sin aceptar|solo necesarias|nee|nee bedankt|nee dank je|weigeren|alles weigeren|afwijzen|alles afwijzen|doorgaan zonder te accepteren|alleen noodzakelijk|alleen noodzakelijke cookies
|não|não obrigado|não obrigada|recusar|recusar tudo|recusar todos|rejeitar|rejeitar tudo|rejeitar todos|continuar sem aceitar|somente necessários|nie|nie dziękuję|odrzuć|odrzuć wszystko|odrzuć wszystkie|tylko niezbędne|nu|nu mulțumesc|refuz|refuză|refuză tot|refuză toate|respinge|respinge tot|respinge toate|doar necesare
|nej|nej tack|avvisa|avvisa alla|neka|neka alla|endast nödvändiga|nei|nei takk|avvis|avvis alle|bare nødvendige|kun nødvendige|nej tak|afvis|afvis alle|hayır|hayır teşekkürler|reddet|tümünü reddet|hepsini reddet|yalnızca gerekli
|لا|لا شكرا|رفض|رفض الكل|الضرورية فقط|לא|לא תודה|דחייה|דחה|דחה הכל|דחיית הכל|רק הכרחיים|नहीं|नहीं धन्यवाद|अस्वीकार करें|सभी अस्वीकार करें|না|না ধন্যবাদ|প্রত্যাখ্যান করুন|সব প্রত্যাখ্যান করুন|ไม่|ไม่ ขอบคุณ|ไม่เป็นไร|ปฏิเสธ|ปฏิเสธทั้งหมด
|нет|нет спасибо|спасибо нет|не надо|отклонить|отклонить все|отклонить всё|отказаться|не принимать|продолжить без согласия|только необходимые|только обязательные|только нужные
|không|không cảm ơn|từ chối|từ chối tất cả|tidak|tidak terima kasih|tolak|tolak semua|hanya yang diperlukan|hindi|hindi salamat|salamat na lang|tanggihan|tanggihan lahat|いいえ|いいえ 結構です|拒否|拒否する|すべて拒否|すべて拒否する|同意しない|必要なもののみ|必須のみ|아니요|아니요 괜찮습니다|괜찮아요|거부|모두 거부|필수만
|不|不用了|不用了 谢谢|不用了 謝謝|拒绝|拒絕|全部拒绝|全部拒絕|拒绝所有|拒絕所有|仅必要|僅必要|只要必要|唔使|唔使喇|唔要`);
const SHUT = list(`close|dismiss|hide|x|schließen|fermer|chiudi|cerrar|sluiten|fechar|zamknij|închide|закрыть|скрыть|stäng|lukk|luk|kapat|إغلاق|اغلاق|סגירה|סגור|बंद करें|বন্ধ করুন|ปิด|đóng|tutup|isara|閉じる|닫기|关闭|關閉|閂咗佢|閂`);
const LATER = list(`not now|later|maybe later|remind me later|ask me later|skip|cancel|nicht jetzt|später|vielleicht später|überspringen|abbrechen|pas maintenant|plus tard|peut être plus tard|ignorer|passer|annuler|non ora|più tardi|salta|annulla|ahora no|más tarde|quizás más tarde|omitir|saltar|cancelar|niet nu|misschien later|overslaan|annuleren|agora não|mais tarde|talvez mais tarde|pular
|не сейчас|позже|может быть позже|возможно позже|напомнить позже|пропустить|отмена|в другой раз
|nie teraz|później|może później|pomiń|anuluj|nu acum|mai târziu|omite|sari peste|anulează|inte nu|senare|hoppa över|avbryt|ikke nå|senere|hopp over|ikke nu|spring over|annuller|şimdi değil|daha sonra|sonra|atla|iptal|vazgeç|ليس الآن|لاحقا|لاحقًا|تخطي|إلغاء|לא עכשיו|אחר כך|מאוחר יותר|דילוג|דלג|ביטול
|अभी नहीं|बाद में|छोड़ें|रद्द करें|এখন না|এখন নয়|পরে|এড়িয়ে যান|বাতিল|বাতিল করুন|ไว้ทีหลัง|ภายหลัง|ไม่ใช่ตอนนี้|ข้าม|ยกเลิก|để sau|không phải bây giờ|lúc khác|bỏ qua|hủy|jangan sekarang|nanti|nanti saja|lewati|batal|bukan sekarang|kemudian|langkau|hindi ngayon|mamaya|mamaya na|laktawan|kanselahin
|今はしない|後で|あとで|スキップ|キャンセル|지금 안 함|나중에|나중에 하기|건너뛰기|취소|稍后|稍後|以后再说|以後再說|下次再说|下次再說|暂不|暫不|现在不|現在不要|跳过|跳過|取消|遲啲先`);
const CROSS = /^[×✕✖╳⨯🗙xX]$/u, CLOSING = /^(close|dismiss) (this|the|dialog|pop ?up|modal|window|banner|message|overlay|notice|survey|chat|ad)\b/;
const rank = n => { const f = flat(n), raw = String(n ?? '').trim(); return NO.has(f) ? 1 : SHUT.has(f) || CROSS.test(raw) || CLOSING.test(f) ? 2 : LATER.has(f) ? 3 : 0; };
/** The gentlest way out among the things that can be pressed there, or nothing. */
export const wayOut = items => items.map(i => ({ i, r: /^(button|link)$/.test(i.role) && !/disabled/.test(i.state ?? '') ? rank(i.name) : 0 })).filter(x => x.r).sort((a, b) => a.r - b.r)[0]?.i ?? null;
