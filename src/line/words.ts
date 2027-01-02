/* What the page outside a store says (src/site/line.ts), in the languages of the people who stop in front of one. Traditional is
   the Simplified written in its own characters, by hand: these are few. {s} the store, {n} a number, {k} how many, {d} when. */
export type Lang = "en" | "zh" | "hant" | "es";
export const langOf = (l: string | null | undefined): Lang => { const s = (l ?? "").toLowerCase(); return /^zh.*(hant|tw|hk|mo)|^hant/.test(s) ? "hant" : s.startsWith("zh") || s === "hans" ? "zh" : s.startsWith("es") ? "es" : "en"; };
/** A sentence with its words in. Between two Chinese words there is no space, whichever of them was put in. */
export const said = (t: string, v: Record<string, string | number>) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? "")).replace(/([\u3400-\u9fff](?:<\/span>)?) (?=(?:<span>)?[\u3400-\u9fff])/g, "$1");
const TAG = { en: "en-US", zh: "zh-CN", hant: "zh-TW", es: "es" } as const;
/** When it opens: on the wall, and in a sentence. A month, until the owner has picked a day. */
export function when(opens: string, lang: Lang): { wall: string; says: string; day: boolean } {
  const day = opens.length === 10, d = opens ? new Date((day ? opens : opens + "-01") + "T12:00:00") : null; if (!d || Number.isNaN(+d)) return { wall: WORDS[lang].wallSoon, says: "", day: false };
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(TAG[lang], o), cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  return day ? { wall: cap(f({ month: "long", day: "numeric" })), says: f({ weekday: "long", month: "long", day: "numeric" }), day } : { wall: cap(f({ month: "long" })), says: f({ month: "long" }), day };
}
type Words = Record<"render" | "opens" | "opensday" | "soon" | "stop" | "wallSoon" | "openNow" | "nobody" | "one" | "many" | "friend" | "gift" | "join" | "fine" | "you" | "first" | "ahead" | "ahead1" | "behind" | "behind1" | "brought" | "brought1" | "cal" | "calnote" | "wechat" | "send" | "copy" | "copied" | "pic" | "scan" | "isopen" | "show" | "walkin" | "shut" | "none" | "none2" | "down" | "down2" | "slow" | "again" | "sample" | "sampleGift" | "foot" | "footlink", string>;
export const WORDS: Record<Lang, Words> = {
  en: {
    render: "A rendering", opens: "{s} opens in {d}", opensday: "{s} opens {d}", soon: "{s} opens soon", stop: ".", wallSoon: "Soon", openNow: "Open",
    nobody: "Nobody is outside yet. Be the first in line.", one: "One is waiting outside already.", many: "{k} are waiting outside already.", friend: "Your friend is number {n}. Get in line behind them.",
    gift: "From {s}", join: "Save my place", fine: "No name, no email. Your number stays on this phone.",
    you: "You're number {n}", first: "First in line outside {s}.", ahead: "{k} ahead of you.", ahead1: "One ahead of you.", behind: "{k} are behind you.", behind1: "One is behind you.", brought: "{k} of them came because of you.", brought1: "One of them came because of you.",
    cal: "Put it in my calendar", calnote: "If the day moves, your calendar moves with it.", wechat: "To put the day in your calendar, open this page in your browser.",
    send: "Send to a friend", copy: "Copy the link", copied: "Copied", pic: "Number {n} outside {s}", scan: "Scan to get in line behind me",
    isopen: "{s} is open", show: "You were number {n}. Show this at the counter.", walkin: "No line to wait in. Walk right in.", shut: "The line is closed for now.",
    none: "Nobody is waiting here", none2: "This address has no line. Scan the code on the store's window again.", down: "The line didn't load", down2: "Something is in the way. Try again in a moment.", slow: "Too many people from one place at once. Try again in an hour.", again: "Try again",
    sample: "A sample: this store isn't real, and neither are the ones outside it.", sampleGift: "A free topping for the first 50", foot: "Opening a place of your own?", footlink: "See every license it takes, free",
  },
  zh: {
    render: "效果图", opens: "{s} {d}开业", opensday: "{s} {d}开业", soon: "{s} 即将开业", stop: "。", wallSoon: "即将开业", openNow: "已开业",
    nobody: "门口还没有人，来排第一位。", one: "门口已有 1 位在等。", many: "门口已有 {k} 位在等。", friend: "您的朋友排第 {n} 位，快来排在后面。",
    gift: "{s} 送给排队的您", join: "占个位", fine: "不用留姓名和邮箱，号码只存在这部手机里。",
    you: "您排第 {n} 位", first: "您是 {s} 门口的第一位。", ahead: "您前面有 {k} 位。", ahead1: "您前面有 1 位。", behind: "您后面有 {k} 位。", behind1: "您后面有 1 位。", brought: "其中 {k} 位是您叫来的。", brought1: "其中 1 位是您叫来的。",
    cal: "加到我的日历", calnote: "店家改期，您的日历会跟着改。", wechat: "想把开业日加到日历，请在浏览器中打开本页。",
    send: "发给朋友", copy: "复制链接", copied: "已复制", pic: "我在 {s} 门口排第 {n} 位", scan: "扫码排在我后面",
    isopen: "{s} 开业了", show: "您排第 {n} 位。到店请出示本页。", walkin: "不用排队，直接进店。", shut: "目前暂停排队。",
    none: "这里没有人在排队", none2: "这个网址没有对应的队伍。请重新扫描店铺窗上的二维码。", down: "队伍没有加载出来", down2: "网络不太顺，请稍后再试。", slow: "同一地点来的人太多，请一小时后再试。", again: "重试",
    sample: "这是示例：店铺和门口排队的都不是真的。", sampleGift: "前 50 位免费加一份小料", foot: "您也想开一家店？", footlink: "免费查看开店要办的每一项执照",
  },
  hant: {
    render: "效果圖", opens: "{s} {d}開業", opensday: "{s} {d}開業", soon: "{s} 即將開業", stop: "。", wallSoon: "即將開業", openNow: "已開業",
    nobody: "門口還沒有人，來排第一位。", one: "門口已有 1 位在等。", many: "門口已有 {k} 位在等。", friend: "您的朋友排第 {n} 位，快來排在後面。",
    gift: "{s} 送給排隊的您", join: "佔個位", fine: "不用留姓名和信箱，號碼只存在這支手機裡。",
    you: "您排第 {n} 位", first: "您是 {s} 門口的第一位。", ahead: "您前面有 {k} 位。", ahead1: "您前面有 1 位。", behind: "您後面有 {k} 位。", behind1: "您後面有 1 位。", brought: "其中 {k} 位是您叫來的。", brought1: "其中 1 位是您叫來的。",
    cal: "加到我的行事曆", calnote: "店家改期，您的行事曆會跟著改。", wechat: "想把開業日加到行事曆，請在瀏覽器中開啟本頁。",
    send: "傳給朋友", copy: "複製連結", copied: "已複製", pic: "我在 {s} 門口排第 {n} 位", scan: "掃碼排在我後面",
    isopen: "{s} 開業了", show: "您排第 {n} 位。到店請出示本頁。", walkin: "不用排隊，直接進店。", shut: "目前暫停排隊。",
    none: "這裡沒有人在排隊", none2: "這個網址沒有對應的隊伍。請重新掃描店鋪窗上的 QR 碼。", down: "隊伍沒有載入", down2: "網路不太順，請稍後再試。", slow: "同一地點來的人太多，請一小時後再試。", again: "重試",
    sample: "這是範例：店鋪和門口排隊的都不是真的。", sampleGift: "前 50 位免費加一份配料", foot: "您也想開一家店？", footlink: "免費查看開店要辦的每一項執照",
  },
  es: {
    render: "Imagen simulada", opens: "{s} abre en {d}", opensday: "{s} abre el {d}", soon: "{s} abre pronto", stop: ".", wallSoon: "Pronto", openNow: "Abierto",
    nobody: "Todavía no hay nadie afuera. Sé el primero de la fila.", one: "Ya hay alguien esperando afuera.", many: "Ya hay {k} esperando afuera.", friend: "Tu amigo es el número {n}. Ponte detrás en la fila.",
    gift: "De parte de {s}", join: "Guardar mi lugar", fine: "Sin nombre ni correo. Tu número se queda en este teléfono.",
    you: "Eres el número {n}", first: "El primero de la fila afuera de {s}.", ahead: "Hay {k} delante de ti.", ahead1: "Hay uno delante de ti.", behind: "Hay {k} detrás de ti.", behind1: "Hay uno detrás de ti.", brought: "{k} vinieron gracias a ti.", brought1: "Uno vino gracias a ti.",
    cal: "Ponerlo en mi calendario", calnote: "Si cambia el día, tu calendario cambia solo.", wechat: "Para ponerlo en tu calendario, abre esta página en tu navegador.",
    send: "Enviar a un amigo", copy: "Copiar el enlace", copied: "Copiado", pic: "Número {n} afuera de {s}", scan: "Escanea y ponte detrás de mí",
    isopen: "{s} ya abrió", show: "Eras el número {n}. Muestra esto en la caja.", walkin: "No hay fila. Pasa directo.", shut: "La fila está cerrada por ahora.",
    none: "Aquí no espera nadie", none2: "Esta dirección no tiene fila. Escanea otra vez el código de la ventana.", down: "La fila no cargó", down2: "Algo falló. Intenta de nuevo en un momento.", slow: "Demasiada gente desde un mismo lugar. Intenta en una hora.", again: "Intentar de nuevo",
    sample: "Es una muestra: la tienda no es real, y los que esperan tampoco.", sampleGift: "Un topping gratis para los primeros 50", foot: "¿Vas a abrir tu propio local?", footlink: "Mira gratis cada licencia que necesita",
  },
};
