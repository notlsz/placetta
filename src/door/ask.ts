import type { KindId } from "./data";

/* "The inspector is here", typed or said anywhere in the app: the steps open at once, before any model is asked. Only for
   what is happening now. When one is coming tomorrow, or what they look for, is a question, and questions are Odelia's. */

/** Who it is, "who" when they only said someone came, null when it's something else. */
export function doorAsk(text: string): KindId | "who" | null {
  const q = text.replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim(); if (!q || q.length > 160) return null;
  const s = q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");   // "llegó" as "llego": \b knows no accents
  // someone hurt, a fire, gas: no other reading of these words is worth a second
  if (/\b(some(one|body)|he|she|(a|an|my|our|the) (customer|employee|worker|cook|guest|man|woman|lady|guy|kid|child|staff member))('s| is| has| just| got| was)* (hurt|injured|bleeding|burned|choking|unconscious|collapsed|not breathing|fainted|passed out|having a (heart attack|seizure|stroke))\b/.test(s)
    || /^(help[,! ]*)?(there'?s|there is|we have) (a |an )?(fire|gas leak|smell of gas)\b/.test(s) || /\b(smells? (like )?gas|gas (is )?leaking|kitchen (is )?on fire|fire in the (kitchen|store|shop|back))\b/.test(s) || /^(fire!+|emergency[!.]*|call 911[!.]*)$/.test(s)
    || /(有人|客人|员工|員工|同事|厨师|廚師)(受伤|受傷|晕倒|暈倒|昏倒|昏迷|流血|烫伤|燙傷|噎住|没呼吸|沒呼吸)|着火了|著火了|起火了|失火了|(煤气|煤氣|燃气|燃氣)(泄漏|洩漏|漏了)|(闻到|聞到)(煤气|煤氣)|^(救命|着火|著火)[!！。]*$/.test(q)
    || /\b(hay (fuego|un incendio|una fuga de gas)|alguien esta (herido|sangrando|inconsciente)|huele a gas)\b/.test(s)) return "emergency";
  // not now: another day, or a question about it
  if (/\b(tomorrow|yesterday|next (week|month|time)|last (week|month|time|inspection|year)|will|when(ever)?|schedul\w*|book(ed|ing)?|appointment|coming|if (an?|the)|before|after|prepar\w*|pass(ed)?|what (do|does|did|should|to)|how (do|does|to|often)|manana|ayer|cuando)\b/.test(s) || /明天|昨天|后天|後天|下周|下週|上次|上周|上週|什么时候|什麼時候|几时|幾時|如果|要是|要来|要來|会来|會來|预约|預約|准备|準備|怎样才能|怎樣才能|通过|通過/.test(q)) return null;
  const here = /\b(is|are|'s|'re)?\s*(here|outside|inside|at the (door|counter|register|store|shop|front)|in the (store|shop|kitchen)|in my (store|shop|kitchen))\b|\b(just )?(walked in|showed up|came in|arrived|got here|came|knocked)\b/.test(s), aqui = /\b(llego|llegaron|estan? aqui|vino|vinieron)\b/.test(s), zh = /来了|來了|到了|来检查|來檢查|在(店|门|門|这|這|柜|櫃|厨房|廚房)|上门|上門|进来|進來|嚟咗|喺度/.test(q);
  if (!here && !aqui && !zh) return null;
  if (/\b(osha|safety inspector)\b/.test(s) || /职业安全|職業安全/.test(q)) return "safety";
  // "ICE" as they write it, or its people: "the ice is here" is a delivery
  if (/\bICE\b|\bHSI\b/.test(q) || /\b(immigration|ice (agents?|officers?)|border patrol|la migra|inmigracion)\b/.test(s) || /移民局|移民执法|移民執法/.test(q)) return "immigration";
  if (/\b(police|cops?|sheriffs?|police officers?|policia)\b/.test(s) || /警察|警员|警員|差人/.test(q)) return "police";
  if (/\b(fire (department|marshal|inspector)|firefighters?|fire dept|bomberos)\b/.test(s) || /消防/.test(q)) return "fire";
  if (/\b(labor (department|inspector|board|dept)|department of labor|wage (and hour|inspector)|dol)\b/.test(s) || /劳工|勞工|工时检查|工時檢查/.test(q)) return "labor";
  if (/\b(building inspector|buildings? (department|dept)|dob)\b/.test(s) || /建筑检查|建築檢查|屋宇|楼宇局|樓宇局/.test(q)) return "building";
  if (/\b(liquor (authority|inspector|board)|abc (agents?|inspector|officer)|sla (inspector|agent)|tobacco inspector|alcohol inspector)\b/.test(s) || /酒牌局|酒管局|烟酒局|煙酒局/.test(q)) return "alcohol";
  if (/\b(process server|serv(ed|ing) (us|me)|court papers|legal papers)\b/.test(s) || /法院文件|送传票|送傳票|传票|傳票/.test(q)) return "papers";
  if (/\b(health (department|inspector|dept)|food inspector|restaurant inspector|sanitation inspector|inspector(a)? de salud)\b/.test(s) || /卫生局|衛生局|卫生检查|衛生檢查|食品检查|食品檢查/.test(q)) return "health";
  if (/\b(inspectors?|inspector(a|es)?)\b/.test(s) || /\b(some(one|body)|a (man|woman|guy|lady)|people|they)\b.*\bfrom the (city|county|state|government|town)\b/.test(s) || /检查员|檢查員|有人来检查|有人來檢查|来检查|來檢查|政府的人/.test(q)) return "who";
  return null;
}
