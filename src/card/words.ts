/* What a guest's card says (src/site/card.ts), in the languages of the countries it is made for. Traditional is written by hand,
   not turned: these are few. {s} the store, {n} how many lines, {k} how many more, {g} what the store gives, in its own words. */
export type Lang = "en" | "zh" | "hant" | "es" | "ko" | "ja" | "de" | "fr";
export const LANGS: Lang[] = ["en", "zh", "hant", "es", "ko", "ja", "de", "fr"];
export const langOf = (l: string | null | undefined): Lang => { const s = (l ?? "").toLowerCase(); return /^zh.*(hant|tw|hk|mo)|^hant/.test(s) ? "hant" : s.startsWith("zh") || s === "hans" ? "zh" : LANGS.find(x => x !== "zh" && x !== "hant" && s.startsWith(x)) ?? "en"; };
export const TAG: Record<Lang, string> = { en: "en-US", zh: "zh-CN", hant: "zh-TW", es: "es", ko: "ko-KR", ja: "ja-JP", de: "de-DE", fr: "fr-FR" };
/** A sentence with its words in. Between two Chinese or Japanese words there is no space, whichever of them was put in. */
export const said = (t: string, v: Record<string, string | number> = {}) => t.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? "")).replace(/([\u3040-\u30ff\u3400-\u9fff]) (?=[\u3040-\u30ff\u3400-\u9fff])/g, "$1");
export type Key = "first" | "firstsub" | "what" | "other" | "one" | "n" | "left" | "left1" | "soon" | "scan" | "sent" | "sentsub" | "yours" | "showit" | "hold" | "which" | "wrong" | "locked" | "given" | "gold" | "goldsub" | "golded" | "goldout" | "goldhad" | "white" | "show" | "bring" | "invite" | "copied" | "fine" | "kept" | "keptbody" | "move" | "moved" | "del" | "delask" | "delyes" | "delno" | "delgone" | "shut" | "none" | "none2" | "down" | "down2" | "slow" | "again" | "sample" | "pic" | "pic2" | "foot" | "footlink" | "close" | "save" | "next" | "sign" | "signfine";
export const WORDS: Record<Lang, Record<Key, string>> = {
  en: {
    first: "Your scarf starts here", firstsub: "Every visit adds a line, in the color of what you had.", what: "What did you have?", other: "Something else", one: "Your first line is in", n: "{n} lines long", left: "{k} more, then: {g}", left1: "One more, then: {g}",
    soon: "Today's line is in. The next one goes on when you come back.", scan: "At the store, scan the code by the register and a line goes on.", sent: "A friend sent you", sentsub: "On your first visit, scan the code by the register. You both get a white line.",
    yours: "This one's yours", showit: "Show it at the counter.", hold: "For the crew: hold to hand it over", which: "Which animal is it today?", wrong: "Not today's. One more try.", locked: "No more tries today. It's still yours tomorrow.", given: "Enjoy it",
    gold: "A gold line", goldsub: "Whoever is behind the counter can give you one, because they feel like it.", golded: "A gold line. No reason needed.", goldout: "Today's gold lines have all been given.", goldhad: "You have today's gold line already.", white: "A white line: you two came together.",
    show: "Show somebody", bring: "Bring a friend", invite: "Come to {s} with me. We both get a white line.", copied: "Link copied", fine: "No name, no number. It lives on this phone.",
    kept: "What's kept", keptbody: "The day, what you had and in which store, under a word only this phone knows. No name, no number, and the store never sees who you are.", move: "Use it on another phone", moved: "Link copied. Open it on the other phone. Whoever has the link has your card.",
    del: "Throw it away", delask: "All {n} lines, for good?", delyes: "Throw it away", delno: "Keep it", delgone: "It's gone. Nothing of it is left with us.", shut: "This store isn't adding lines right now. Your scarf stays as it is.",
    none: "No card here", none2: "This address has no store. Scan the code by the register again.", down: "Your scarf didn't load", down2: "Something is in the way. Nothing is lost. Try again in a moment.", slow: "Too many people from one place at once. Try again in a little while.", again: "Try again",
    sample: "A sample: this bakery isn't real. Tap as often as you like.", pic: "{n} lines from {s}", pic2: "No two are the same", foot: "Want these in your own store?", footlink: "See how it works", close: "Close", save: "Save the picture", next: "Come in again", sign: "Scan, and start your scarf", signfine: "No app, no name, no number.",
  },
  zh: {
    first: "您的围巾从这里开始", firstsub: "每来一次长一行，颜色就是您那天要的东西。", what: "今天要了什么？", other: "别的", one: "第一行织好了", n: "已经 {n} 行了", left: "再来 {k} 次：{g}", left1: "再来一次：{g}",
    soon: "今天这一行已经织上，下次来再织下一行。", scan: "到店后扫收银台旁的二维码，就能再织一行。", sent: "朋友叫您来的", sentsub: "第一次到店时，扫一下收银台旁的二维码，你们俩各长一行白线。",
    yours: "这一份是您的", showit: "请给柜台的伙伴看。", hold: "店员：按住这里，完成兑换", which: "今天是哪只动物？", wrong: "不是今天这只，还能试一次。", locked: "今天不能再试了，明天它还是您的。", given: "请慢用",
    gold: "一行金线", goldsub: "柜台后面的伙伴想送就能送，不需要理由。", golded: "一行金线，不问理由。", goldout: "今天的金线已经送完了。", goldhad: "今天的金线您已经有了。", white: "一行白线：你们是一起来的。",
    show: "给别人看看", bring: "带朋友来", invite: "跟我一起去{s}吧，我们俩各长一行白线。", copied: "链接已复制", fine: "不用姓名和电话，只存在这部手机里。",
    kept: "存了什么", keptbody: "只有日期、您要了什么、在哪家店，记在只有这部手机知道的一个词下面。没有姓名和电话，店家也看不到您是谁。", move: "换到另一部手机", moved: "链接已复制，请在另一部手机上打开。谁有这个链接，谁就有您的卡。",
    del: "不要了", delask: "{n} 行全部删掉，不能恢复？", delyes: "删掉", delno: "留着", delgone: "已经删掉，我们这里什么都没留。", shut: "这家店暂时不织新的，您的围巾还在。",
    none: "这里没有卡", none2: "这个地址没有对应的店，请重新扫收银台旁的二维码。", down: "围巾没有打开", down2: "中间出了点问题，您的围巾没有丢，请稍后再试。", slow: "同一个地方来的人太多，请稍等再试。", again: "再试一次",
    sample: "这是示例，这家面包店是虚构的，随便点。", pic: "{s}的 {n} 行", pic2: "没有两条是一样的", foot: "想在自己的店里用？", footlink: "看看怎么做到的", close: "关闭", save: "保存图片", next: "再来一次", sign: "扫一扫，织一条您的围巾", signfine: "不用装应用，不用姓名和电话。",
  },
  hant: {
    first: "您的圍巾從這裡開始", firstsub: "每來一次長一行，顏色就是您那天點的東西。", what: "今天點了什麼？", other: "別的", one: "第一行織好了", n: "已經 {n} 行了", left: "再來 {k} 次：{g}", left1: "再來一次：{g}",
    soon: "今天這一行已經織上，下次來再織下一行。", scan: "到店後掃收銀台旁的 QR Code，就能再織一行。", sent: "朋友叫您來的", sentsub: "第一次到店時，掃一下收銀台旁的 QR Code，你們倆各長一行白線。",
    yours: "這一份是您的", showit: "請給櫃檯的夥伴看。", hold: "店員：按住這裡，完成兌換", which: "今天是哪隻動物？", wrong: "不是今天這隻，還能試一次。", locked: "今天不能再試了，明天它還是您的。", given: "請慢用",
    gold: "一行金線", goldsub: "櫃檯後面的夥伴想送就能送，不需要理由。", golded: "一行金線，不問理由。", goldout: "今天的金線已經送完了。", goldhad: "今天的金線您已經有了。", white: "一行白線：你們是一起來的。",
    show: "給別人看看", bring: "帶朋友來", invite: "跟我一起去{s}吧，我們倆各長一行白線。", copied: "連結已複製", fine: "不用姓名和電話，只存在這支手機裡。",
    kept: "存了什麼", keptbody: "只有日期、您點了什麼、在哪家店，記在只有這支手機知道的一個詞下面。沒有姓名和電話，店家也看不到您是誰。", move: "換到另一支手機", moved: "連結已複製，請在另一支手機上打開。誰有這個連結，誰就有您的卡。",
    del: "不要了", delask: "{n} 行全部刪掉，不能恢復？", delyes: "刪掉", delno: "留著", delgone: "已經刪掉，我們這裡什麼都沒留。", shut: "這家店暫時不織新的，您的圍巾還在。",
    none: "這裡沒有卡", none2: "這個網址沒有對應的店，請重新掃收銀台旁的 QR Code。", down: "圍巾沒有打開", down2: "中間出了點問題，您的圍巾沒有丟，請稍後再試。", slow: "同一個地方來的人太多，請稍等再試。", again: "再試一次",
    sample: "這是示範，這家麵包店是虛構的，隨便點。", pic: "{s}的 {n} 行", pic2: "沒有兩條是一樣的", foot: "想在自己的店裡用？", footlink: "看看怎麼做到的", close: "關閉", save: "儲存圖片", next: "再來一次", sign: "掃一掃，織一條您的圍巾", signfine: "不用裝應用程式，不用姓名和電話。",
  },
  es: {
    first: "Tu bufanda empieza aquí", firstsub: "Cada visita suma una línea, del color de lo que pediste.", what: "¿Qué pediste?", other: "Otra cosa", one: "Ya tienes tu primera línea", n: "{n} líneas de largo", left: "{k} más y: {g}", left1: "Una más y: {g}",
    soon: "La línea de hoy ya está. La próxima, cuando vuelvas.", scan: "En la tienda, escanea el código junto a la caja y sumas una línea.", sent: "Te invita alguien", sentsub: "En tu primera visita, escanea el código junto a la caja. Los dos ganan una línea blanca.",
    yours: "Este es tuyo", showit: "Enséñalo en el mostrador.", hold: "Para el equipo: mantén pulsado para entregarlo", which: "¿Qué animal es hoy?", wrong: "No es el de hoy. Queda un intento.", locked: "Hoy ya no quedan intentos. Mañana sigue siendo tuyo.", given: "Que lo disfrutes",
    gold: "Una línea dorada", goldsub: "Quien está detrás del mostrador te la puede dar, porque le nace.", golded: "Una línea dorada. Sin motivo.", goldout: "Las líneas doradas de hoy ya se dieron.", goldhad: "Ya tienes la línea dorada de hoy.", white: "Una línea blanca: vinieron juntos.",
    show: "Enséñasela a alguien", bring: "Trae a alguien", invite: "Ven conmigo a {s}. Los dos ganamos una línea blanca.", copied: "Enlace copiado", fine: "Sin nombre ni teléfono. Vive en este móvil.",
    kept: "Qué se guarda", keptbody: "El día, lo que pediste y en qué tienda, bajo una palabra que solo conoce este móvil. Sin nombre ni teléfono, y la tienda nunca ve quién eres.", move: "Usarla en otro móvil", moved: "Enlace copiado. Ábrelo en el otro móvil. Quien tenga el enlace tiene tu tarjeta.",
    del: "Tirarla", delask: "¿Las {n} líneas, para siempre?", delyes: "Tirarla", delno: "Quedármela", delgone: "Ya no está. No nos queda nada de ella.", shut: "Esta tienda no suma líneas por ahora. Tu bufanda se queda como está.",
    none: "Aquí no hay tarjeta", none2: "Esta dirección no es de ninguna tienda. Escanea otra vez el código junto a la caja.", down: "Tu bufanda no cargó", down2: "Algo se interpuso. No se perdió nada. Inténtalo en un momento.", slow: "Demasiada gente desde el mismo lugar. Inténtalo en un rato.", again: "Intentar de nuevo",
    sample: "Un ejemplo: esta panadería no existe. Toca cuanto quieras.", pic: "{n} líneas de {s}", pic2: "No hay dos iguales", foot: "¿Las quieres en tu tienda?", footlink: "Mira cómo funciona", close: "Cerrar", save: "Guardar la imagen", next: "Volver otro día", sign: "Escanea y empieza tu bufanda", signfine: "Sin app, sin nombre, sin teléfono.",
  },
  ko: {
    first: "목도리가 여기서 시작돼요", firstsub: "올 때마다 그날 고른 메뉴의 색으로 한 줄씩 길어져요.", what: "오늘은 뭘 드셨어요?", other: "다른 것", one: "첫 줄이 생겼어요", n: "벌써 {n}줄", left: "{k}줄 더 모으면: {g}", left1: "한 줄만 더: {g}",
    soon: "오늘 줄은 이미 떴어요. 다음 줄은 다음에 오실 때.", scan: "매장에서 계산대 옆 QR을 찍으면 한 줄이 늘어요.", sent: "친구가 초대했어요", sentsub: "처음 오신 날 계산대 옆 QR을 찍으세요. 두 분 모두 흰 줄이 생겨요.",
    yours: "이건 손님 거예요", showit: "카운터에 보여 주세요.", hold: "직원용: 길게 눌러 전달하기", which: "오늘의 동물은?", wrong: "오늘 동물이 아니에요. 한 번 더 할 수 있어요.", locked: "오늘은 더 할 수 없어요. 내일도 그대로 있어요.", given: "맛있게 드세요",
    gold: "금색 줄", goldsub: "카운터 직원이 그냥 주고 싶을 때 줄 수 있어요.", golded: "금색 한 줄. 이유는 없어요.", goldout: "오늘 금색 줄은 모두 나갔어요.", goldhad: "오늘 금색 줄은 이미 받으셨어요.", white: "흰 줄: 두 분이 함께 오셨네요.",
    show: "자랑하기", bring: "친구 데려오기", invite: "{s} 같이 가요. 둘 다 흰 줄이 생겨요.", copied: "링크를 복사했어요", fine: "이름도 번호도 없이, 이 휴대폰에만 있어요.",
    kept: "저장되는 것", keptbody: "날짜, 고른 메뉴, 매장만 이 휴대폰만 아는 단어 아래 저장돼요. 이름도 번호도 없고, 매장은 누구인지 알 수 없어요.", move: "다른 휴대폰에서 쓰기", moved: "링크를 복사했어요. 다른 휴대폰에서 여세요. 링크를 가진 사람이 카드의 주인이에요.",
    del: "버리기", delask: "{n}줄을 모두 지울까요? 되돌릴 수 없어요.", delyes: "지우기", delno: "그대로 두기", delgone: "지웠어요. 저희에게 남은 것은 없어요.", shut: "이 매장은 지금 줄을 늘리지 않아요. 목도리는 그대로 있어요.",
    none: "카드가 없어요", none2: "이 주소에 매장이 없어요. 계산대 옆 QR을 다시 찍어 주세요.", down: "목도리를 불러오지 못했어요", down2: "잃어버린 것은 없어요. 잠시 후 다시 해 주세요.", slow: "한곳에서 너무 많이 접속했어요. 조금 뒤에 다시 해 주세요.", again: "다시 하기",
    sample: "예시예요. 실제 빵집이 아니니 마음껏 눌러 보세요.", pic: "{s}에서 {n}줄", pic2: "똑같은 목도리는 없어요", foot: "내 매장에서도 쓰고 싶다면", footlink: "어떻게 되는지 보기", close: "닫기", save: "사진 저장", next: "다시 방문하기", sign: "QR을 찍고 나만의 목도리를 시작하세요", signfine: "앱도, 이름도, 번호도 필요 없어요.",
  },
  ja: {
    first: "マフラーはここから", firstsub: "来るたびに、その日選んだものの色で一段ずつ編まれます。", what: "今日は何を選びましたか？", other: "ほかのもの", one: "最初の一段ができました", n: "{n} 段になりました", left: "あと {k} 段で、{g}", left1: "あと一段で、{g}",
    soon: "今日の一段は編めました。次はまたご来店のときに。", scan: "お店でレジ横のコードを読み取ると、一段増えます。", sent: "お友だちからの招待です", sentsub: "初めてのご来店で、レジ横のコードを読み取ってください。おふたりに白い段が入ります。",
    yours: "こちらはお客さまのものです", showit: "カウンターでお見せください。", hold: "スタッフ用：長押しでお渡し", which: "今日の動物は？", wrong: "今日の動物ではありません。あと一回できます。", locked: "今日はここまでです。明日もそのまま残っています。", given: "どうぞ、ごゆっくり",
    gold: "金の段", goldsub: "カウンターのスタッフが、あげたいと思ったときに贈れます。", golded: "金の段です。理由はありません。", goldout: "今日の金の段はすべて贈られました。", goldhad: "今日の金の段はもう入っています。", white: "白い段：おふたりで来られました。",
    show: "見せる", bring: "友だちを誘う", invite: "{s}に一緒に行きませんか。ふたりとも白い段が入ります。", copied: "リンクをコピーしました", fine: "お名前も電話番号もいりません。この端末だけに残ります。",
    kept: "残しているもの", keptbody: "日付、選んだもの、どのお店か。それだけを、この端末しか知らない言葉の下に残します。お名前も電話番号もなく、お店からもどなたかは分かりません。", move: "別の端末で使う", moved: "リンクをコピーしました。別の端末で開いてください。リンクを持つ人がカードの持ち主になります。",
    del: "捨てる", delask: "{n} 段すべて消しますか？元には戻せません。", delyes: "消す", delno: "残す", delgone: "消しました。こちらには何も残っていません。", shut: "このお店では今、段を増やしていません。マフラーはそのまま残っています。",
    none: "カードがありません", none2: "このアドレスのお店が見つかりません。レジ横のコードをもう一度読み取ってください。", down: "マフラーを開けませんでした", down2: "なくなったものはありません。少し待ってから、もう一度お試しください。", slow: "同じ場所からのアクセスが多すぎます。しばらくしてからお試しください。", again: "もう一度",
    sample: "見本です。実在のお店ではないので、何度でも押してみてください。", pic: "{s}で {n} 段", pic2: "同じものは二つとありません", foot: "ご自分のお店でも使うには", footlink: "しくみを見る", close: "閉じる", save: "画像を保存", next: "もう一度来店する", sign: "読み取って、あなたのマフラーを", signfine: "アプリも、お名前も、電話番号もいりません。",
  },
  de: {
    first: "Hier beginnt Ihr Schal", firstsub: "Jeder Besuch strickt eine Reihe dazu, in der Farbe dessen, was Sie hatten.", what: "Was hatten Sie?", other: "Etwas anderes", one: "Ihre erste Reihe ist drin", n: "{n} Reihen lang", left: "Noch {k}, dann: {g}", left1: "Noch eine, dann: {g}",
    soon: "Die Reihe von heute ist drin. Die nächste kommt beim nächsten Besuch.", scan: "Im Laden den Code an der Kasse scannen, und es kommt eine Reihe dazu.", sent: "Sie wurden eingeladen", sentsub: "Beim ersten Besuch den Code an der Kasse scannen. Sie bekommen beide eine weiße Reihe.",
    yours: "Das hier gehört Ihnen", showit: "Zeigen Sie es an der Theke.", hold: "Fürs Team: gedrückt halten und übergeben", which: "Welches Tier ist es heute?", wrong: "Nicht das von heute. Ein Versuch bleibt.", locked: "Heute geht es nicht mehr. Morgen gehört es Ihnen immer noch.", given: "Lassen Sie es sich schmecken",
    gold: "Eine goldene Reihe", goldsub: "Wer hinter der Theke steht, kann Ihnen eine schenken, einfach so.", golded: "Eine goldene Reihe. Ohne Grund.", goldout: "Die goldenen Reihen von heute sind alle vergeben.", goldhad: "Die goldene Reihe von heute haben Sie schon.", white: "Eine weiße Reihe: Sie waren zu zweit.",
    show: "Jemandem zeigen", bring: "Jemanden mitbringen", invite: "Komm mit zu {s}. Wir bekommen beide eine weiße Reihe.", copied: "Link kopiert", fine: "Kein Name, keine Nummer. Nur auf diesem Handy.",
    kept: "Was gespeichert ist", keptbody: "Der Tag, was Sie hatten und in welchem Laden, unter einem Wort, das nur dieses Handy kennt. Kein Name, keine Nummer, und der Laden sieht nie, wer Sie sind.", move: "Auf einem anderen Handy nutzen", moved: "Link kopiert. Auf dem anderen Handy öffnen. Wer den Link hat, hat Ihre Karte.",
    del: "Wegwerfen", delask: "Alle {n} Reihen, endgültig?", delyes: "Wegwerfen", delno: "Behalten", delgone: "Weg. Bei uns ist nichts davon geblieben.", shut: "Dieser Laden strickt gerade nicht weiter. Ihr Schal bleibt, wie er ist.",
    none: "Hier ist keine Karte", none2: "Zu dieser Adresse gibt es keinen Laden. Bitte den Code an der Kasse noch einmal scannen.", down: "Ihr Schal wurde nicht geladen", down2: "Etwas war im Weg. Verloren ist nichts. Gleich noch einmal versuchen.", slow: "Zu viele auf einmal vom selben Ort. Bitte etwas später noch einmal.", again: "Noch einmal",
    sample: "Ein Beispiel: Diese Bäckerei gibt es nicht. Tippen Sie, so oft Sie wollen.", pic: "{n} Reihen von {s}", pic2: "Keiner ist wie der andere", foot: "Auch für Ihren Laden?", footlink: "So funktioniert es", close: "Schließen", save: "Bild speichern", next: "Noch einmal kommen", sign: "Scannen, und Ihr Schal beginnt", signfine: "Keine App, kein Name, keine Nummer.",
  },
  fr: {
    first: "Votre écharpe commence ici", firstsub: "Chaque visite ajoute un rang, de la couleur de ce que vous avez pris.", what: "Qu'avez-vous pris ?", other: "Autre chose", one: "Votre premier rang est fait", n: "{n} rangs de long", left: "Encore {k}, puis : {g}", left1: "Encore un, puis : {g}",
    soon: "Le rang du jour est fait. Le prochain, à votre retour.", scan: "Au magasin, scannez le code près de la caisse et un rang s'ajoute.", sent: "On vous invite", sentsub: "À votre première visite, scannez le code près de la caisse. Vous gagnez tous les deux un rang blanc.",
    yours: "Celui-ci est à vous", showit: "Montrez-le au comptoir.", hold: "Pour l'équipe : maintenir pour remettre", which: "Quel est l'animal du jour ?", wrong: "Pas celui du jour. Encore un essai.", locked: "Plus d'essai aujourd'hui. Demain, il sera toujours à vous.", given: "Régalez-vous",
    gold: "Un rang doré", goldsub: "La personne au comptoir peut vous en offrir un, parce qu'elle en a envie.", golded: "Un rang doré. Sans raison.", goldout: "Les rangs dorés du jour sont tous offerts.", goldhad: "Vous avez déjà le rang doré du jour.", white: "Un rang blanc : vous êtes venus à deux.",
    show: "Montrer à quelqu'un", bring: "Amener quelqu'un", invite: "Viens avec moi chez {s}. On gagne tous les deux un rang blanc.", copied: "Lien copié", fine: "Ni nom ni numéro. Elle vit sur ce téléphone.",
    kept: "Ce qui est gardé", keptbody: "Le jour, ce que vous avez pris et dans quel magasin, sous un mot que seul ce téléphone connaît. Ni nom ni numéro, et le magasin ne voit jamais qui vous êtes.", move: "L'utiliser sur un autre téléphone", moved: "Lien copié. Ouvrez-le sur l'autre téléphone. Qui a le lien a votre carte.",
    del: "La jeter", delask: "Les {n} rangs, pour de bon ?", delyes: "La jeter", delno: "La garder", delgone: "C'est fait. Il n'en reste rien chez nous.", shut: "Ce magasin n'ajoute pas de rang pour l'instant. Votre écharpe reste telle quelle.",
    none: "Pas de carte ici", none2: "Cette adresse ne correspond à aucun magasin. Scannez de nouveau le code près de la caisse.", down: "Votre écharpe ne s'est pas ouverte", down2: "Quelque chose bloque. Rien n'est perdu. Réessayez dans un instant.", slow: "Trop de monde au même endroit. Réessayez un peu plus tard.", again: "Réessayer",
    sample: "Un exemple : cette boulangerie n'existe pas. Touchez autant que vous voulez.", pic: "{n} rangs de {s}", pic2: "Il n'y en a pas deux pareilles", foot: "Et dans votre magasin ?", footlink: "Voir comment ça marche", close: "Fermer", save: "Enregistrer l'image", next: "Revenir une autre fois", sign: "Scannez, et votre écharpe commence", signfine: "Ni appli, ni nom, ni numéro.",
  },
};
/** The ten animals (_shared/cards.ts, ANIMALS), as the crew says them. */
export const BEASTS: Record<Lang, string[]> = {
  en: ["Bear", "Rabbit", "Cat", "Fox", "Frog", "Penguin", "Panda", "Koala", "Pig", "Chick"], zh: ["小熊", "兔子", "猫", "狐狸", "青蛙", "企鹅", "熊猫", "考拉", "小猪", "小鸡"], hant: ["小熊", "兔子", "貓", "狐狸", "青蛙", "企鵝", "貓熊", "無尾熊", "小豬", "小雞"], es: ["Oso", "Conejo", "Gato", "Zorro", "Rana", "Pingüino", "Panda", "Koala", "Cerdito", "Pollito"],
  ko: ["곰", "토끼", "고양이", "여우", "개구리", "펭귄", "판다", "코알라", "돼지", "병아리"], ja: ["くま", "うさぎ", "ねこ", "きつね", "かえる", "ペンギン", "パンダ", "コアラ", "ぶた", "ひよこ"], de: ["Bär", "Hase", "Katze", "Fuchs", "Frosch", "Pinguin", "Panda", "Koala", "Schwein", "Küken"], fr: ["Ours", "Lapin", "Chat", "Renard", "Grenouille", "Pingouin", "Panda", "Koala", "Cochon", "Poussin"],
};
