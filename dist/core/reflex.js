// Reflexes: the commands people say all day, understood on the device with no model call.
// "Scroll down", "click Save", "stop". Twelve languages here, fifteen more in reflex-words.js, a fraction of a millisecond each.
import { ALSO, ALSO_ARG, KINDLY } from './reflex-words.js';

const POLITE = /^(?:(?:please|pls|now|ok(?:ay)?|hey|can you|could you|just|then|bitte|por favor|s'il (?:te|vous) pla[iî]t|per favore|alsjeblieft|alstublieft|唔該|请|請|帮我|幫我|麻烦|麻煩|现在|現在|좀)[\s,，、]*)+|[\s,，、]*(?:please|for me|now|bitte|por favor|s'il (?:te|vous) pla[iî]t|per favore|alsjeblieft|alstublieft|graag|唔該|吧|一下|谢谢|謝謝|お願いします|お願い|ください|して|주세요|줘|해줘)*[\s.!。！?？]*$/gi;

const G = {
  stop: /^(stop|halt|cancel|abort|enough|停|停止|停下|停下来|停下來|取消|ストップ|止めて|止まれ|止まって|やめて|停止して|멈춰|멈춰줘|그만|정지|중지|para|detente|alto|basta|arr[êe]te|stopp|halt|anhalten|ferma|fermati|pare|parar|chega|stoppen|ophouden|hou op|genoeg|停手|停低|唔好郁|夠喇)$/i,
  wait: /^(wait|hold on|hang on|pause|one sec(ond)?|等等|等一下|等下|暂停|暫停|稍等|待って|ちょっと待って|一時停止|잠깐|잠깐만|기다려|일시정지|espera|un momento|pausa|attends|attendez|une seconde|warte|moment|aspetta|un attimo|espere|um momento|wacht|wacht even|momentje|pauze|等陣|等等先|停一停)$/i,
  go: /^(go|go on|go ahead|continue|resume|carry on|keep going|继续|繼續|接着|接著|続けて|再開|再開して|계속|계속해|sigue|contin[uú]a|adelante|continue[rz]?|vas-y|reprends|weiter|mach weiter|fortsetzen|continua|vai avanti|prosegui|segue|pode continuar|ga door|ga verder|verder|doorgaan|繼續啦)$/i,
  undo: /^(undo|undo that|take (that|it) back|撤销|撤銷|撤回|复原|復原|元に戻して|元に戻す|取り消し|取り消して|실행 ?취소|되돌려|되돌리기|deshacer|deshaz(lo)?|annule[rz]?|rückgängig( machen)?|annulla|desfazer|desfaz|ongedaan maken|maak (dat |het )?ongedaan|terugdraaien|還原|收回)$/i,
  down: /^(scroll )?(down|a bit down|further down)$|^(往下|向下|下滑|往下滑|向下滚动|向下捲動|下にスクロール|下へ|スクロール|아래로|아래로 스크롤|baja|abajo|descends|vers le bas|d[ée]file vers le bas|runter|nach unten|scroll(e)? (runter|nach unten)|scorri( in)? giù|giù|desce|para baixo|rola para baixo|omlaag|naar beneden|scroll (omlaag|naar beneden)|碌落去|碌落啲|向下碌)$/i,
  up: /^(scroll )?(up|a bit up|further up)$|^(往上|向上|上滑|往上滑|向上滚动|向上捲動|上にスクロール|上へ|위로|위로 스크롤|sube|arriba|remonte|vers le haut|hoch|nach oben|scroll(e)? (hoch|nach oben)|scorri( in)? su|su|sobe|para cima|omhoog|naar boven|scroll (omhoog|naar boven)|碌返上去|碌上啲|向上碌)$/i,
  top: /^((go|scroll) to (the )?top|top of (the )?page|回到顶部|回到頂部|最上面|一番上|一番上へ|맨 위로|al principio|arriba del todo|tout en haut|ganz nach oben|in cima|topo|para o topo|helemaal naar boven|bovenaan|去最頂|最頂)$/i,
  bottom: /^((go|scroll) to (the )?(bottom|end)|到底部|最下面|一番下|一番下へ|맨 아래로|al final|tout en bas|ganz nach unten|in fondo|fim da página|helemaal naar beneden|onderaan|去最底|最底)$/i,
  back: /^(go )?back$|^(返回|后退|後退|上一页|上一頁|戻る|戻って|뒤로|뒤로 가기|atrás|vuelve|volver|retour|reviens|zurück|indietro|torna indietro|voltar|volta|terug|ga terug|返去|返轉頭|上一版)$/i,
  forward: /^(go )?forward$|^(前进|前進|下一页|下一頁|進む|進んで|앞으로|adelante una|suivant|vorwärts|avanti|avançar|vooruit|下一版)$/i,
  reload: /^(reload|refresh)( the page| page)?$|^(刷新|重新加载|重新整理|更新して|再読み込み|새로고침|recarga(r)?|actualiza(r)?|recharge[rz]?|actualise[rz]?|neu laden|aktualisieren|ricarica|aggiorna|atualiza(r)?|recarrega(r)?|vernieuwen|vernieuw|herladen|opnieuw laden|重新載入)$/i,
  newtab: /^(open (a )?)?new tab$|^(新标签页|新标签|新分頁|打开新标签|新しいタブ|새 탭|nueva pestaña|nouvel onglet|neuer tab|nuova scheda|nova aba|nova guia|(open een )?nieuw tabblad|開新分頁)$/i,
  closetab: /^close (this |the )?tab$|^(关闭标签页|关闭标签|關閉分頁|タブを閉じて|タブを閉じる|탭 닫기|탭 닫아|cierra (la )?pestaña|ferme l'onglet|tab schließen|chiudi (la )?scheda|fecha(r)? (a )?(aba|guia)|sluit (het |dit )?tabblad|tabblad sluiten|閂分頁|閂咗個分頁|關分頁)$/i,
  nexttab: /^next tab$|^(下一个标签|下一個分頁|次のタブ|다음 탭|siguiente pestaña|onglet suivant|nächster tab|scheda successiva|próxima aba|volgend(e)? tabblad|下個分頁)$/i,
  bigger: /^(zoom in|bigger|make it bigger|放大|大一点|大一點|拡大|大きく|확대|más grande|acercar|agrandis|zoom avant|größer|ingrandisci|aumentar|groter|inzoomen|大啲|放大啲)$/i,
  smaller: /^(zoom out|smaller|make it smaller|缩小|縮小|小一点|小一點|小さく|축소|más pequeño|alejar|zoom arrière|kleiner|rimpicciolisci|diminuir|uitzoomen|細啲|縮細)$/i,
  all: /^select all$|^(全选|全選|すべて選択|全部選択|전체 선택|seleccionar todo|tout sélectionner|alles auswählen|seleziona tutto|selecionar tudo|alles selecteren|selecteer alles|全部揀晒)$/i,
  copy: /^copy( (that|this|it))?$|^(复制|複製|コピー|コピーして|복사|copia(r|lo)?|copie[rz]?|kopieren|kopi[eë]ren|kopieer( (dit|dat))?)$/i,
  paste: /^paste( (that|this|it))?( here)?$|^(粘贴|貼上|貼り付け|ペースト|붙여넣기|pega(r|lo)?|colle[rz]?|einfügen|incolla|cola(r)?|plakken|plak( (dit|dat|hier))?)$/i,
  enter: /^(press |hit )?(enter|return)$|^(回车|回車|按回车|エンター|엔터|intro|entrée|eingabetaste|invio)$/i,
  escape: /^(press |hit )?(escape|esc)$|^(退出键|エスケープ|이스케이프)$/i,
  mute: /^(mute|stop listening|静音|靜音|别听了|別聽了|ミュート|聞かないで|음소거|silencio|silencia|coupe le micro|muet|stumm|silenzioso|muto|mudo|dempen|niet luisteren|收聲|唔好聽)$/i,
  faster: /^(faster|go faster|speed up|快点|快一点|快點|快一點|もっと速く|速く|더 빨리|빨리|más rápido|plus vite|schneller|più veloce|mais rápido|sneller|快啲)$/i,
  slower: /^(slower|slow down|慢点|慢一点|慢點|慢一點|もっとゆっくり|ゆっくり|더 천천히|천천히|más despacio|más lento|plus lentement|moins vite|langsamer|più piano|mais devagar|langzamer|rustiger|慢啲)$/i,
  clear: /^(clear|clear (the )?(screen|marks|drawings|notes)|清除标记|清除標記|清空标注|マークを消して|표시 지워|borra las marcas|efface les marques|markierungen löschen|cancella i segni|limpa as marcas|markeringen wissen|wis de markeringen|清走標記)$/i,
  yes: /^(yes|yep|yeah|do it|approve|allow|send it|ok(ay)? (do it|send it)|好|可以|同意|发吧|發吧|はい|いいよ|許可|네|응|좋아|허용|s[ií]|hazlo|envíalo|oui|vas-y envoie|ja|mach das|fallo|sim|pode enviar|doe maar|stuur maar|akkoord|prima|好呀|得|冇問題)$/i,
  no: /^(no|nope|don'?t|skip( it)?|不|不要|不行|跳过|跳過|いいえ|だめ|スキップ|아니|아니요|건너뛰기|non|nein|não|nicht|nee|niet doen|overslaan|sla over|唔好|唔使|唔得)$/i,
};
const ARG = [
  ['click', /^(?:click|tap|press|hit|select|choose|push)(?: on)?(?: the)? (.+?)(?: button| link| tab| icon| menu| option)?$/i],
  ['click', /^(?:点击|點擊|点一下|點一下|点|點|按一下|按|选择|選擇|选|選)[“"「]?(.+?)[”"」]?(?:按钮|按鈕|链接|連結)?$/],
  ['click', /^[「"]?(.+?)[」"]?(?:ボタン|リンク|タブ)?(?:を|に)?(?:クリック|タップ|押|選択)(?:して|す|する)?$/],
  ['click', /^(.+?)(?: ?버튼| ?링크| ?탭)?(?:을|를)? ?(?:클릭|눌러|선택)(?:해)?$/],
  ['click', /^(?:haz clic en|pulsa|toca|clique[rz]? sur|appuie sur|klicke?(?= )(?: auf)?|drücke?(?= )(?: auf)?|clicca(?: su)?|premi|clica(?: em)?|clique em|toca em)(?: el| la| los| las| le| les| l'| den| die| das| il| lo| o| a)? ?(.+)$/i],
  ['click', /^(?:klik|tik|druk)(?: op)?(?: de| het| een)? (.+?)(?: ?knop| link| tabblad)?$/i],
  ['click', /^(?:撳|㩒|襟|揀)(?:一下|落)?[「"]?(.+?)[」"]?(?:個掣|粒掣|掣|連結)?$/],
  ['type', /^type[:\s]+(.+)$/i],
  ['type', /^typ[:\s]+(.+)$/i],
  ['type', /^(?:输入|輸入|键入|鍵入|打字)[:：\s]*(.+)$/],
  ['type', /^[「"]?(.+?)[」"]?(?:と|を)(?:入力|書い)(?:して|て)?$/],
  ['type', /^[“"']?(.+?)[”"']?(?:이?라고|을|를) ?입력(?:해)?$/],
  ['type', /^(?:teclea|tape|tippe|digita|digite)[:\s]+(.+)$/i],
  ['find', /^(?:search(?: for)?|google|look up)[:\s]+(.+)$/i],
  ['find', /^(?:搜索|搜尋|搜一下|查一下|查找)[:：\s]*(.+)$/],
  ['find', /^(.+?)(?:を|で)?(?:検索)(?:して)?$/],
  ['find', /^(.+?)(?:을|를)? ?검색(?:해)?$/],
  ['find', /^(?:busca|recherche|such(?:e)? nach|pesquisa)[:\s]+(.+)$/i],
  ['find', /^zoek(?: naar| op)?[:\s]+(.+)$/i],
  ['open', /^(?:open|start|ga naar)(?: de| het| een) (.+)$/i],
  ['open', /^ga naar (.+)$/i],
  ['open', /^(?:open|launch|go to|switch to)(?: the)? (.+?)(?: app)?$/i],
  ['open', /^(?:打开|打開|启动|啟動|去|进入|進入)[“"「]?(.+?)[”"」]?$/],
  ['open', /^(.+?)(?:を|に)(?:開|起動|移動)(?:いて|く|して|する)?$/],
  ['open', /^(.+?)(?:을|를|으로|로)? ?(?:열어|열기|실행)(?:해)?$/],
  ['open', /^(?:abre|abrir|ve a|ouvre|va sur|lance|öffne|geh(?:e)? (?:zu|auf)|apri|vai su|abra|vai para)(?: el| la| le| l'| den| die| das| il| lo| o| a)? ?(.+)$/i],
];
const JOIN = /\s*(?:,\s*)?(?:\band then\b|\bthen\b|\band\b|，?然后|，?然後|，?接着|それから|そして|그리고|y luego|y después|et puis|puis|und dann|dann|e poi|poi|e depois|en dan|daarna|跟住|之後)\s+|(?<=[\p{Script=Han}])(?:，)(?=[\p{Script=Han}])/iu;

// Words that mean the person is asking for real work, not naming a button or an app.
const WORK = /\b(into|about|why|how|because|whether|so that|if|and then|for me to|der|die ich|pour que|para que|waarom|hoe|zodat|omdat)\b/i;
export function reflex(said) {
  const raw = String(said ?? '').normalize('NFKC').replace(/[“”]/g, '"').replace(/^[\s,，、]+|[\s.!。！?？,，、]+$/g, ''), kind = raw.replace(POLITE, '').replace(/[.!。！?？]+$/, '').trim();
  if (!raw || raw.length > 120) return null;
  const bare = kind.replace(KINDLY, '').trim() || kind;
  // Japanese and Korean endings can be politeness or part of the word, so both readings are tried.
  for (const s of new Set([raw, kind, bare])) for (const k in G) if (s && (G[k].test(s) || ALSO[k]?.test(s))) return { cmd: k };
  for (const [cmd, re, s] of [...ARG.map(x => [...x, kind]), ...ALSO_ARG.map(x => [...x, bare])]) { const m = s.match(re); if (m?.[1]) { const arg = m[1].replace(/^["'「]|["'」]$/g, '').replace(cmd === 'click' ? /^(?:på|pe|pada|vào|na|w)\s+/i : /^$/, '').trim(); if (arg && arg.split(/\s+/).length <= (cmd === 'type' ? 40 : cmd === 'find' ? 7 : 5) && (cmd === 'type' || !WORK.test(arg))) return { cmd, arg }; } }
  return null;
}
/** Understands a chain such as "scroll down and click Save". Returns null unless every part is a reflex. */
export function reflexes(said) {
  const one = reflex(said);
  if (one && !(one.arg && one.cmd !== 'type' && JOIN.test(` ${one.arg} `))) return [one];
  const parts = String(said ?? '').split(JOIN).filter(x => x?.trim());
  if (parts.length < 2 || parts.length > 6) return null;
  const all = parts.map(reflex);
  return all.every(Boolean) ? all : null;
}

const flat = s => String(s ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
/** Finds the thing on screen a person means by "Save" or "the second result". */
export function findByName(items, name, least = 12) {
  const want = flat(name); if (!want) return null;
  const nth = want.match(/^(?:the )?(first|second|third|fourth|fifth|last|1st|2nd|3rd|4th|5th)\b ?(.*)$/);
  let pool = items.filter(i => i.name || i.value);
  if (nth) {
    const kind = nth[2].replace(/s$/, '');
    const some = pool.filter(i => !kind || flat(i.role).includes(kind) || flat(i.name).includes(kind) || /result|item|one|thing/.test(kind) && /link|item|option/.test(i.role));
    const k = { first: 0, '1st': 0, second: 1, '2nd': 1, third: 2, '3rd': 2, fourth: 3, '4th': 3, fifth: 4, '5th': 4, last: some.length - 1 }[nth[1]];
    if (some[k]) return some[k];
  }
  let best = null, top = 0;
  for (const i of pool) {
    const n = flat(i.name || i.value); if (!n) continue;
    let s = n === want ? 100 : n.startsWith(want) ? 70 - Math.min(30, n.length - want.length) : n.includes(want) ? 50 - Math.min(30, n.length - want.length) : want.includes(n) && n.length > 3 ? 30 : 0;
    if (!s) { const a = new Set(want.split(' ')), b = n.split(' '); const hit = b.filter(x => a.has(x)).length; if (hit) s = 25 * hit / Math.max(a.size, b.length); }
    if (s && /button|link|tab|menuitem|option|checkbox|textbox|combobox/.test(i.role)) s += 5;
    if (s && i.off) s -= 8;
    if (s > top) { top = s; best = i; }
  }
  return top >= least ? best : null;
}
