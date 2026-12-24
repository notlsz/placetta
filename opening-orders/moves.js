/* What to do this week. One file decides who to win, why now, how to reach them and what to say,
   so the sales page, the customer's desk, the Monday email and the spreadsheet can never disagree. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.MOVES = make(); })(globalThis, function () {
  // lo and hi: weeks before opening when this usually gets picked. A rule of thumb, shown to customers as one.
  const T = {
    coffee: { goods: 1, lo: 4, hi: 18, en: "Roasted coffee", zh: "咖啡豆", es: "Café tostado", it: ["coffee", "咖啡豆", "el café"],
      ask: ["Could I send a few bags over before you settle the menu?", "菜单定下来之前，我可以先寄几包豆子给您试吗？", "¿Puedo mandarles unas bolsas antes de que definan el menú?"] },
    ingredients: { goods: 1, lo: 4, hi: 18, en: "Tea and drink ingredients", zh: "茶叶和饮品原料", es: "Té e ingredientes para bebidas", it: ["ingredients", "原料", "los ingredientes"],
      ask: ["Could I send samples over before you settle the menu?", "菜单定下来之前，我可以先送样品给您试吗？", "¿Puedo mandarles muestras antes de que definan el menú?"] },
    cups: { goods: 1, lo: 4, hi: 16, en: "Cups and packaging", zh: "杯子和包装", es: "Vasos y empaques", it: ["cups and packaging", "杯子和包装", "los vasos y empaques"],
      ask: ["Have you ordered your first cups yet? I can send samples this week.", "第一批杯子订了吗？我这周可以送样品过去。", "¿Ya pidieron sus primeros vasos? Puedo mandarles muestras esta semana."] },
    equipment: { goods: 1, lo: 8, hi: 30, en: "Kitchen and bar equipment", zh: "厨房和水吧设备", es: "Equipo de cocina y barra", it: ["equipment", "设备", "el equipo"],
      ask: ["Is your equipment list settled? Send it over and I'll price it this week.", "设备清单定了吗？发给我，我这周给您报价。", "¿Ya tienen su lista de equipo? Mándenmela y la cotizo esta semana."] },
    pos: { lo: 2, hi: 13, en: "POS and card payments", zh: "收银系统和刷卡", es: "Punto de venta y pagos", it: ["POS", "收银系统", "el punto de venta"],
      ask: ["Have you picked a POS yet? I can show you ours in 15 minutes, at the shop or on a call.", "收银系统选好了吗？15分钟就能给您演示，上门或视频都可以。", "¿Ya eligieron su punto de venta? Les muestro el nuestro en 15 minutos, en la tienda o por llamada."] },
    signs: { lo: 4, hi: 18, en: "Signs and menus", zh: "招牌和菜单", es: "Letreros y menús", it: ["sign", "招牌", "el letrero"],
      ask: ["Is your sign ordered yet? Send me a photo of the front and I'll send back a price.", "招牌做了吗？发张门头照片给我，我给您报价。", "¿Ya pidieron su letrero? Mándenme una foto de la fachada y les envío un precio."] },
    furniture: { goods: 1, lo: 6, hi: 22, en: "Furniture and interiors", zh: "家具和软装", es: "Muebles e interiores", it: ["furniture", "桌椅和吧台", "los muebles"],
      ask: ["Are the tables, chairs and counter ordered yet? Send me the floor plan and I'll price it.", "桌椅和吧台订了吗？把平面图发给我，我给您报价。", "¿Ya pidieron mesas, sillas y barra? Mándenme el plano y les cotizo."] },
    trades: { lo: 10, hi: 60, en: "Building work and repairs", zh: "装修和水电", es: "Obra, plomería y electricidad", it: ["building work", "装修工程", "la obra"],
      ask: ["Do you still need anyone for the build? I can come and look this week.", "装修还缺人手吗？我这周可以上门看。", "¿Todavía necesitan a alguien para la obra? Puedo pasar a verla esta semana."] },
    insurance: { lo: 2, hi: 30, own: 1, en: "Insurance", zh: "商业保险", es: "Seguros", it: ["insurance", "保险", "el seguro"],
      ask: ["Is your insurance in place for opening day? I can send a quote this week.", "开业要用的保险办好了吗？我这周可以给您报价。", "¿Ya tienen listo su seguro para la apertura? Les puedo mandar una cotización esta semana."] },
    cleaning: { lo: 0, hi: 8, own: 1, en: "Cleaning and pest control", zh: "清洁和除虫", es: "Limpieza y control de plagas", it: ["cleaning", "清洁", "la limpieza"],
      ask: ["Is the deep clean before opening booked? I can look at the space and price it.", "开业前的大扫除安排了吗？我可以上门看一下再报价。", "¿Ya tienen agendada la limpieza antes de abrir? Puedo ver el local y cotizarla."] },
    books: { lo: 1, hi: 16, own: 1, en: "Bookkeeping, payroll and tax", zh: "记账、工资和报税", es: "Contabilidad, nómina e impuestos", it: ["bookkeeping", "记账", "la contabilidad"],
      ask: ["Are payroll and sales tax set up for opening day? I can take both off your list.", "开业前工资和销售税都办好了吗？两样我都可以帮您办。", "¿Ya tienen lista la nómina y el impuesto de ventas para abrir? Puedo encargarme de los dos."] },
    marketing: { lo: 1, hi: 12, en: "Photos, websites and marketing", zh: "拍照、网站和推广", es: "Fotos, páginas web y publicidad", it: ["marketing", "推广", "la publicidad"],
      ask: ["Would photos of the menu help before opening day? I can shoot them at the shop.", "开业前需要拍菜单照片吗？我可以到店里拍。", "¿Les servirían fotos del menú antes de abrir? Puedo tomarlas en la tienda."] },
    food: { goods: 1, lo: 2, hi: 12, en: "Milk, pastries and food", zh: "牛奶、糕点和食品", es: "Leche, pan dulce y alimentos", it: ["milk and pastries", "牛奶和糕点", "la leche y el pan"],
      ask: ["Who's supplying your milk and pastries? I can bring samples by this week.", "牛奶和糕点找好供应商了吗？我这周可以送样品过去。", "¿Quién les va a surtir la leche y el pan? Puedo llevarles muestras esta semana."] }
  };
  // what each supplier is really buying: opening day
  const DREAM = {"coffee": ["Your coffee in the first cup they sell.", "他们卖出的第一杯咖啡，用的就是您的豆子。", "Su café en la primera taza que vendan."], "ingredients": ["The first cup they sell is made with yours.", "他们卖出的第一杯，用的就是您的原料。", "La primera taza que vendan, hecha con lo suyo."], "cups": ["Your cups on the counter on opening day.", "开业那天，柜台上摆的就是您的杯子。", "Sus vasos en la barra el día de la apertura."], "equipment": ["Your machine behind the bar on day one.", "开业第一天，吧台里用的就是您的设备。", "Su máquina detrás de la barra desde el primer día."], "pos": ["Your POS rings up the first sale.", "开业第一单，就从您的收银系统里打出来。", "La primera venta, en su punto de venta."], "signs": ["Your sign over the door on opening day.", "开业那天，门头上挂的就是您做的招牌。", "Su letrero sobre la puerta el día de la apertura."], "furniture": ["The first customer sits in your chair.", "第一位客人坐的，就是您的椅子。", "El primer cliente se sienta en su silla."], "trades": ["Your crew builds it.", "这家店，就是您的工队装的。", "Su cuadrilla hace la obra."], "insurance": ["Covered by you before the doors open.", "还没开门，保险就已经是您办的。", "Asegurada por usted antes de abrir."], "cleaning": ["Spotless on opening day, because of you.", "开业那天店里一尘不染，是您做的。", "Impecable el día de la apertura, gracias a usted."], "books": ["Their first payroll, run by you.", "第一次发工资，就是您算的。", "Su primera nómina, hecha por usted."], "marketing": ["The first photo people see is yours.", "客人看到的第一张照片，就是您拍的。", "La primera foto que ve la gente es suya."], "food": ["Your pastries in the case on opening day.", "开业那天，柜台里摆的就是您的糕点。", "Su pan en la vitrina el día de la apertura."]};
  const EARLY = {"coffee": ["When are you settling the menu? I'd like to get a few bags to you before then.", "菜单大概什么时候定？我想在那之前寄几包豆子给您试。", "¿Cuándo definen el menú? Me gustaría mandarles unas bolsas antes."], "ingredients": ["When are you settling the menu? I'd like to get samples to you before then.", "菜单大概什么时候定？我想在那之前送样品给您试。", "¿Cuándo definen el menú? Me gustaría mandarles muestras antes."], "cups": ["When are you choosing your cups? I'd like to get samples to you before then.", "杯子大概什么时候定？我想在那之前送样品过去。", "¿Cuándo eligen los vasos? Me gustaría dejarles muestras antes."], "equipment": ["When are you putting the equipment list together? I can help size it.", "设备清单什么时候做？我可以帮您一起配。", "¿Cuándo arman la lista de equipo? Les ayudo a definirla."], "pos": ["When are you choosing a POS? I'd like to show you ours before then. It takes 15 minutes.", "收银系统什么时候定？我想在那之前给您演示一下，15分钟就够。", "¿Cuándo eligen el punto de venta? Me gustaría mostrarles el nuestro antes. Toma 15 minutos."], "signs": ["When do you need the sign up? Send me a photo of the front and I'll send back a price.", "招牌什么时候要装好？发张门头照片给我，我给您报价。", "¿Para cuándo necesitan el letrero? Mándenme una foto de la fachada y les envío un precio."], "furniture": ["When are you ordering tables and chairs? Send me the floor plan and I'll price it.", "桌椅什么时候订？把平面图发给我，我给您报价。", "¿Cuándo piden mesas y sillas? Mándenme el plano y les cotizo."], "trades": ["When does the work start? I can come and look at the space first.", "什么时候开工？我可以先上门看看。", "¿Cuándo empieza la obra? Puedo pasar a ver el local antes."], "insurance": ["When do you need cover to start? I can send a quote before then.", "保险需要从什么时候开始？我可以提前给您报价。", "¿Desde cuándo necesitan la cobertura? Les mando una cotización antes."], "cleaning": ["When's opening day? I can price the deep clean before it.", "什么时候开业？开业前的大扫除我可以先报价。", "¿Cuándo abren? Puedo cotizar la limpieza profunda antes."], "books": ["When do you start hiring? I can set up payroll and sales tax before then.", "什么时候开始招人？我可以在那之前把工资和销售税办好。", "¿Cuándo empiezan a contratar? Puedo dejar lista la nómina y el impuesto de ventas antes."], "marketing": ["When's opening day? I can shoot the menu the week before.", "什么时候开业？我可以提前一周来拍菜单。", "¿Cuándo abren? Puedo tomar las fotos del menú una semana antes."], "food": ["When are you choosing milk and pastries? I'd like to bring samples by before then.", "牛奶和糕点什么时候定？我想在那之前送样品过去。", "¿Cuándo eligen la leche y el pan? Me gustaría llevarles muestras antes."]};
  const LATE = {"coffee": ["How's your coffee working out? I can send a few bags to try before your next order.", "现在用的豆子还满意吗？下次补货之前，我可以寄几包给您试。", "¿Qué tal les va con su café? Puedo mandarles unas bolsas antes de su próximo pedido."], "ingredients": ["Could I send samples for you to try before your next order?", "下次补货之前，我可以先送样品给您试吗？", "¿Puedo mandarles muestras antes de su próximo pedido?"], "cups": ["Are your cups covered for the next order? I can send samples this week.", "下一批杯子定了吗？我这周可以送样品过去。", "¿Ya tienen cubierto el próximo pedido de vasos? Puedo llevarles muestras esta semana."], "equipment": ["Is anything still missing behind the bar? I can price it this week.", "吧台还缺什么设备吗？我这周可以报价。", "¿Les falta algo en la barra? Puedo cotizarlo esta semana."], "pos": ["How's your POS working out? If it isn't right yet, I can show you ours in 15 minutes.", "现在的收银系统用着顺手吗？不合适的话，15分钟就能给您演示我们的。", "¿Qué tal les funciona su punto de venta? Si no les convence, les muestro el nuestro en 15 minutos."], "signs": ["Is your permanent sign up yet? Send me a photo of the front and I'll send back a price.", "正式招牌装好了吗？发张门头照片给我，我给您报价。", "¿Ya tienen su letrero definitivo? Mándenme una foto de la fachada y les envío un precio."], "furniture": ["Do you need any more tables or chairs? I can price them this week.", "还需要添桌椅吗？我这周可以报价。", "¿Necesitan más mesas o sillas? Puedo cotizarlas esta semana."], "trades": ["Is anything left to finish or fix? I can come and look this week.", "还有没做完或要修的地方吗？我这周可以上门看。", "¿Queda algo por terminar o arreglar? Puedo pasar esta semana."], "insurance": ["When does your insurance renew? I can send a quote to compare.", "现在的保险什么时候到期？我可以给您报个价对比一下。", "¿Cuándo se renueva su seguro? Les mando una cotización para comparar."], "cleaning": ["Who's doing your cleaning now? I can look at the shop and price it.", "现在清洁是谁在做？我可以上门看一下再报价。", "¿Quién les hace la limpieza ahora? Puedo ver el local y cotizarla."], "books": ["Who's doing your payroll and sales tax? I can take both off your list.", "工资和销售税现在谁在做？两样我都可以帮您办。", "¿Quién les lleva la nómina y el impuesto de ventas? Puedo encargarme de los dos."], "marketing": ["Do you have photos of the menu yet? I can shoot them at the shop this week.", "菜单照片拍了吗？我这周可以到店里拍。", "¿Ya tienen fotos del menú? Puedo tomarlas en la tienda esta semana."], "food": ["Who's supplying your milk and pastries? I can bring samples by before your next order.", "牛奶和糕点现在用谁家的？下次补货前我可以送样品过去。", "¿Quién les surte la leche y el pan? Puedo llevarles muestras antes de su próximo pedido."]};
  const AREA = {houston: ["Houston", "休斯顿", "Houston"], dfw: ["Dallas and Fort Worth", "达拉斯和沃思堡", "Dallas y Fort Worth"], austin: ["Austin", "奥斯汀", "Austin"], sanantonio: ["San Antonio", "圣安东尼奥", "San Antonio"], nyc: ["New York City", "纽约", "Nueva York"], la: ["Los Angeles", "洛杉矶", "Los Ángeles"], bay: ["San Francisco Bay Area", "旧金山湾区", "Bahía de San Francisco"], chicago: ["Chicago", "芝加哥", "Chicago"], miami: ["Miami and South Florida", "迈阿密和南佛州", "Miami y el sur de Florida"], orlando: ["Orlando", "奥兰多", "Orlando"], tampa: ["Tampa Bay", "坦帕湾", "Bahía de Tampa"], philadelphia: ["Philadelphia", "费城", "Filadelfia"], seattle: ["Seattle", "西雅图", "Seattle"], boston: ["Boston", "波士顿", "Boston"], texas: ["Rest of Texas", "得州其他地区", "Resto de Texas"], florida: ["Rest of Florida", "佛州其他地区", "Resto de Florida"]};          // the same names as areas.py
  const COMPANY_RUN = new Set(["Starbucks", "Dutch Bros", "Blue Bottle", "Blank Street", "Luckin Coffee", "Cotti Coffee", "HEYTEA", "CHAGEE", "Joe & The Juice", "Peet's Coffee", "Panera Bread", "Philz Coffee", "Krispy Kreme", "Levain Bakery", "La La Land Kind Cafe"]);
  // the kinds of shop a supplier can ask for. A pearl maker wants tea shops, not donuts
  const KINDS = { tea: { types: ["Tea and boba"], en: "Tea and boba", zh: "奶茶和茶饮", es: "Té y boba" }, coffee: { types: ["Coffee", "Cafe"], en: "Coffee shops and cafes", zh: "咖啡店和咖啡馆", es: "Cafeterías" }, sweet: { types: ["Dessert and bakery"], en: "Desserts and bakeries", zh: "甜品和烘焙", es: "Postres y panaderías" }, juice: { types: ["Juice and smoothies"], en: "Juice and smoothies", zh: "果汁和冰沙", es: "Jugos y licuados" } };
  const typesOf = ks => (ks || []).flatMap(k => KINDS[k] ? KINDS[k].types : []);
  // what a shut window on the sales page is called, so its record can't be looked up from the page
  const tag = id => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of String(id)) { const k = c.charCodeAt(0); a = Math.imul(a ^ k, 2654435761); b = Math.imul(b ^ k, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return "w" + (b >>> 0).toString(16).padStart(8, "0") + (a >>> 0).toString(16).padStart(8, "0"); };
  const L = { en: 0, zh: 1, es: 2 }, DAY = 864e5;
  const MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"], MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const D = s => s ? new Date(String(s).slice(0, 10) + "T12:00:00Z") : null;
  const day = (s, l, now) => { const d = D(s), y = d.getUTCFullYear(), m = d.getUTCMonth(), n = d.getUTCDate(), far = y !== now.getUTCFullYear(); return l === "zh" ? `${far ? y + "年" : ""}${m + 1}月${n}日` : l === "es" ? `el ${n} de ${MES[m]}${far ? " de " + y : ""}` : `${MON[m]} ${n}${far ? ", " + y : ""}`; };
  const month = (s, l) => { const d = D(s), y = d.getUTCFullYear(), m = d.getUTCMonth(); return l === "zh" ? `${y}年${m + 1}月` : l === "es" ? `${MES[m]} de ${y}` : `${MON[m]} ${y}`; };
  const weeks = (r, now) => { const d = D(r.opens) > now ? D(r.opens) : D(r.est); return d ? Math.max(0, Math.round((d - now) / DAY / 7)) : null; };
  const wk = (r, now) => { const w = weeks(r, now); return w !== null ? w : r.phase === "build" ? 4 : 1; };
  const brandPicks = (r, t) => r.chain && !T[t].own && t !== "trades";

  // a roaster wants coffee shops first, and a pearl or syrup maker wants tea shops
  const FITS = { coffee: { "Coffee": 14, "Cafe": 12, "Dessert and bakery": -8, "Tea and boba": -14, "Juice and smoothies": -20 }, ingredients: { "Tea and boba": 14, "Juice and smoothies": 4, "Dessert and bakery": -8 }, food: { "Cafe": 6, "Coffee": 6, "Dessert and bakery": -6 } };
  // a shop that roasts its own, or a coffee chain with one supplier, is a poor lead for someone selling beans
  const roasts = r => !!r.roasts || /\broast/i.test(r.shop), SET = new Set(["Merit Coffee", "Merit Coffee Memorial Greenside", "Trung Nguyen Coffee", "151 Coffee"]);
  function score(r, t, now) {
    const k = T[t], w = wk(r, now), hands = ["equipment", "signs", "furniture", "trades"].includes(t);
    let s = { phone: 30, sister: 30, email: 24, instagram: 18, tenant: 20, record: hands ? 24 : 22, designer: hands ? 20 : 11, builder: r.builder_phone ? (hands ? 20 : 11) : hands ? 14 : 6, visit: 0 }[r.way] || 0;
    s += old(r) ? (SWITCH.has(t) ? (r.kind === "owner" ? 34 : 24) : 4) : w >= k.lo && w <= k.hi ? 42 : w < k.lo ? Math.max(4, 42 - 14 * (k.lo - w)) : Math.max(12, 40 - 1.2 * (w - k.hi));
    s += COMPANY_RUN.has(r.chain) ? -45 : brandPicks(r, t) ? -18 : r.chain ? 4 : 20;
    s += r.named ? 8 : 0; s += (FITS[t] || {})[r.type] || 0;
    if (t === "coffee") s -= roasts(r) || SET.has(r.shop) ? 60 : r.chain ? 25 : 0;
    s += 10 * Math.max(0, 1 - (now - D(r.seen)) / DAY / 45);
    s += Math.min(6, (r.cost || 0) / 100000);
    return Math.round(s * 10) / 10;
  }
  const SWITCH = new Set(["coffee", "ingredients", "cups", "pos", "insurance", "cleaning", "books", "marketing", "food"]);      // what a new owner of an old shop may choose again
  const old = r => r.kind === "owner" || r.kind === "open";                       // an old shop that filed again
  const fit = (r, t, now) => { if (old(r)) return SWITCH.has(t) ? "now" : "late"; const w = wk(r, now), k = T[t]; return w < k.lo ? "late" : w > k.hi ? "early" : "now"; };

  function pick(rows, o) {
    const now = D(o.today), areas = [].concat(o.area || []), kinds = [].concat(o.kinds || []), skip = new Set(o.skip || []);
    const L0 = rows.filter(r => (!areas.length || areas.includes(r.area)) && (!kinds.length || kinds.includes(r.type)) && !skip.has(r.id)).map(r => [score(r, o.trade, now), r]).sort((a, b) => b[0] - a[0] || (a[1].id < b[1].id ? -1 : 1));
    const out = [], brand = {}, n = o.n || 10, add = (r, max) => {   // never more than two of one brand in a week's list
      const b = r.chain || r.shop; if (out.length >= max || r.named && (brand[b] || 0) >= (r.chain ? 2 : 1)) return;
      brand[b] = (brand[b] || 0) + 1; out.push(r);
    };
    const fresh = L0.map(x => x[1]).filter(r => !old(r)), again = L0.map(x => x[1]).filter(r => old(r));
    const spare = SWITCH.has(o.trade) ? again.filter(r => r.kind === "owner").slice(0, 2).filter(r => r.way !== "visit").length : 0;
    for (const r of fresh) add(r, n - spare);        // new shops first, with room for two old shops that look sold when the trade suits them
    for (const r of again) add(r, n);
    for (const r of fresh) if (!out.includes(r)) add(r, n);
    return [...out.filter(r => !old(r)), ...out.filter(old)];
  }

  const kindName = { "Tea and boba": ["tea shop", "茶饮店", "tienda de té"], "Coffee": ["coffee shop", "咖啡店", "cafetería"], "Cafe": ["cafe", "咖啡馆", "café"], "Dessert and bakery": ["bakery or dessert shop", "甜品烘焙店", "panadería o postrería"], "Juice and smoothies": ["juice bar", "果汁店", "juguería"] };
  const masc = r => r.type === "Cafe";              // "el nuevo café", and "la nueva" for the rest
  const shopName = (r, l) => r.named ? r.shop : [`the new ${kindName[r.type][0]}`, `新${kindName[r.type][1]}`, `${masc(r) ? "el nuevo" : "la nueva"} ${kindName[r.type][2]}`][L[l]];
  const deShop = r => r.named ? "de " + r.shop : `${masc(r) ? "del nuevo" : "de la nueva"} ${kindName[r.type][2]}`;
  const low = s => /^[A-Z][A-Z]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1);          // "cups", but "POS" stays "POS"
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  function when(r, l, today) {
    const now = D(today), w = weeks(r, now), g = L[l];
    if (r.note) return r.note[g];
    if (old(r)) {
      const y = r.since, a = day(r.opens || r.seen, l, now), b = a.replace(/^el /, "");
      return r.kind === "owner" ? [`${y ? "This shop has been here since " + y : "This shop was already here"}. Its permit, dated ${a}, is in another name, which usually means a new owner.`, `这家店${y ? y + "年就在这里" : "以前就在这里"}，${a}的新许可换到了别的名下，一般说明换了老板。`, `${y ? "Esta tienda está aquí desde " + y : "Esta tienda ya estaba aquí"}. Su permiso, con fecha ${b}, está a otro nombre, lo que suele indicar un nuevo dueño.`][g]
        : [`${y ? "This shop has been here since " + y : "This shop was already here"} and filed a new permit dated ${a}, so it may have a new owner.`, `这家店${y ? y + "年就在这里" : "以前就在这里"}，${a}又申请了新许可，可能换了老板。`, `${y ? "Esta tienda está aquí desde " + y : "Esta tienda ya estaba aquí"} y pidió un permiso nuevo con fecha ${b}, así que quizá tiene nuevo dueño.`][g];
    }
    if (r.opens && D(r.opens) > now) {
      const tx = r.phase === "build" && /^Texas Department/.test(r.source), n = w < 1 ? 1 : w;
      return tx ? [`The build is due to finish ${day(r.opens, l, now)}, about ${n} week${n > 1 ? "s" : ""} away.`, `预计${day(r.opens, l, now)}完工，还有约${n}周。`, `La obra debe terminar ${day(r.opens, l, now)}, en unas ${n} semana${n > 1 ? "s" : ""}.`][g]
        : [`It plans its first sale on ${day(r.opens, l, now)}, about ${n} week${n > 1 ? "s" : ""} away.`, `计划${day(r.opens, l, now)}开始营业，还有约${n}周。`, `Planea su primera venta ${day(r.opens, l, now)}, en unas ${n} semana${n > 1 ? "s" : ""}.`][g];
    }
    if (r.phase === "build") {
      const state = /^Texas Department/.test(r.source);
      if (state) return r.est && D(r.est) - now > 21 * DAY ? [`The state registered the project ${day(r.seen, l, now)}. We'd guess it opens around ${month(r.est, l)}.`, `${day(r.seen, l, now)}在州政府登记施工。我们估计${month(r.est, l)}前后开业。`, `El estado registró el proyecto ${day(r.seen, l, now)}. Calculamos que abre hacia ${month(r.est, l)}.`][g]
        : [`The build was due to be finished by now, so it could open any week.`, `按计划已经该完工了，随时可能开业。`, `La obra ya debería estar lista, así que podría abrir cualquier semana.`][g];
      if (r.stage === "Sign going up") return [`Its sign was approved ${day(r.seen, l, now)}, which usually comes just before opening.`, `招牌${day(r.seen, l, now)}获批，一般离开业很近了。`, `Le aprobaron el letrero ${day(r.seen, l, now)}, señal de que falta poco para abrir.`][g];
      if (r.est && D(r.est) - now > 21 * DAY) return r.stage === "Plans in review"
        ? [`Its plans went in ${day(r.seen, l, now)} and are still being reviewed. We'd guess it opens around ${month(r.est, l)}.`, `图纸${day(r.seen, l, now)}递交，还在审批。我们估计${month(r.est, l)}前后开业。`, `Entregaron los planos ${day(r.seen, l, now)} y siguen en revisión. Calculamos que abre hacia ${month(r.est, l)}.`][g]
        : [`The city approved the work ${day(r.seen, l, now)}. We'd guess it opens around ${month(r.est, l)}.`, `市政府${day(r.seen, l, now)}批准施工。我们估计${month(r.est, l)}前后开业。`, `La ciudad aprobó la obra ${day(r.seen, l, now)}. Calculamos que abre hacia ${month(r.est, l)}.`][g];
      return [`Work was approved ${day(r.seen, l, now)}, long enough ago that it could open any week.`, `${day(r.seen, l, now)}获批施工，随时可能开业。`, `Aprobaron la obra ${day(r.seen, l, now)}, así que podría abrir cualquier semana.`][g];
    }
    if (/not inspected/.test(r.stage)) return ["It's on the health department's file and hasn't been inspected yet, so it's about to open or has only just opened.", "已在卫生局登记，还没做首次检查，说明即将开业或刚刚开业。", "Ya está en el registro de salud y aún no la inspeccionan: está por abrir o acaba de abrir."][g];
    if (r.stage === "May be open already") return [`Its permit was approved ${day(r.seen, l, now)}, so it may be open already. Look it up before you call.`, `许可${day(r.seen, l, now)}获批，可能已经开业，联系前请先查一下。`, `Aprobaron su permiso ${day(r.seen, l, now)}, así que quizá ya abrió. Búscalo antes de llamar.`][g];
    if (r.stage === "Listed as open now") return [`It was still being fitted out this year and is now listed as open.`, `今年还在装修，现在已显示营业。`, `Este año seguía en obra y ahora aparece como abierta.`][g];
    if (r.opens) return [`Its start date on file is ${day(r.opens, l, now)}, so it may already be open.`, `登记的开业日期是${day(r.opens, l, now)}，可能已经开了。`, `Su fecha de inicio registrada es ${day(r.opens, l, now)}, así que quizá ya abrió.`][g];
    return [`It was licensed ${day(r.seen, l, now)}, so it may already be open.`, `${day(r.seen, l, now)}拿到执照，可能已经开业。`, `Obtuvo su licencia ${day(r.seen, l, now)}, así que quizá ya abrió.`][g];
  }
  function why(r, t, l, today) {
    const now = D(today), g = L[l], k = T[t], f = fit(r, t, now), it = k.it[g];
    const tail = t === "coffee" && roasts(r) ? [` It roasts its own coffee, so ask if it takes guest coffees.`, `这家自己烘豆子，可以问问收不收别家的豆子。`, ` Tuesta su propio café: pregunte si acepta cafés invitados.`][g]
      : COMPANY_RUN.has(r.chain) ? [` ${r.chain} runs its own shops, so buying goes through head office.`, `${r.chain}是直营店，采购一般走总部。`, ` ${r.chain} opera sus propias tiendas, así que compra la oficina central.`][g]
      : brandPicks(r, t) ? [` It's part of a chain, so ask the owner what's left for them to choose.`, `这是连锁店，问问店主哪些可以自己选。`, ` Es de una cadena: pregunte al dueño qué puede elegir por su cuenta.`][g]
      : old(r) ? (f === "now" ? [` A change of owner is a good time to ask.`, `换老板正是开口的好时机。`, ` Un cambio de dueño es buen momento para preguntar.`][g] : [` The shop is already fitted out, so ask what the new owner wants to change.`, `店里已经装好，问问新老板想改什么。`, ` El local ya está armado: pregunte qué quiere cambiar el nuevo dueño.`][g])
      : f === "now" ? [` Shops usually pick ${it === "POS" || it === "sign" || it === "coffee" ? "their " + it : it} about now.`, `${it}一般就是这个阶段定。`, ` Suele ser el momento de elegir ${it}.`][g]
      : f === "early" ? [` It's early for ${it === "POS" || it === "sign" ? "a " + it : it}, so be the first to introduce yourself.`, `现在谈${it}还早，正好先认识一下。`, ` Aún es pronto para ${it}: preséntese primero.`][g]
      : k.goods ? [` First orders are probably placed, so ask who they use and when they reorder.`, `首批可能已经订了，问问现在用谁家、什么时候补货。`, ` Quizá ya hicieron su primer pedido: pregunte con quién y cuándo vuelven a pedir.`][g]
      : [` They probably have someone already, so ask how it's going.`, `可能已经有人在做了，问问用得怎么样。`, ` Quizá ya tienen a alguien: pregunte qué tal les va.`][g];
    return when(r, l, today) + tail;
  }
  // every way to reach a shop that we know of, best first. The first is the one to try today, the second is the backup
  const HAS = { phone: r => r.phone, sister: r => r.sister && (r.sister.phone || r.sister.email || r.sister.visit), email: r => r.email, instagram: r => r.instagram || r.facebook, tenant: r => r.tenant_phone,
    record: r => r.way === "record" || r.rec, designer: r => r.designer_phone, builder: r => r.builder_phone, search: r => r.named, visit: () => 1 };
  function way(r, t, l, k) {
    const g = L[l], it = T[t].it[g], s = r.sister || {}, a = { url: "", kind: k }, tel = p => "tel:+1" + p.replace(/\D/g, "").slice(-10);
    if (k === "phone") { a.url = tel(r.phone); a.label = r.phone; a.do = [`Call and ask for the owner.`, `打电话，找店主。`, `Llame y pida hablar con el dueño.`][g]; }
    else if (k === "sister") {
      a.url = s.phone ? tel(s.phone) : s.email ? "mailto:" + s.email : map({ street: s.at, city: s.city, state: r.state }); a.label = s.phone || s.email || ["Get directions to it", "导航到那家店", "Cómo llegar"][g];
      a.do = [`A shop with the same name is open at ${s.at}, ${s.city}. Ask there for the owner.`, `同名店已开在 ${s.at}, ${s.city}，联系那边找店主。`, `Ya hay una tienda con el mismo nombre en ${s.at}, ${s.city}. Pregunte ahí por el dueño.`][g];
    }
    else if (k === "email") { a.url = "mailto:" + r.email; a.label = r.email; a.do = [`Email them.`, `发邮件。`, `Escríbales por correo.`][g]; }
    else if (k === "instagram") { a.url = r.instagram ? "https://www.instagram.com/" + r.instagram + "/" : r.facebook; a.label = r.instagram ? "@" + r.instagram : ["Their Facebook page", "Facebook 主页", "Su página de Facebook"][g]; a.do = [`Send them a message.`, `私信联系。`, `Mándeles un mensaje.`][g]; }
    else if (k === "tenant") { a.url = tel(r.tenant_phone); a.label = r.tenant_phone; a.do = [`Call ${r.tenant}, the company opening it.`, `打给开店的公司 ${r.tenant}。`, `Llame a ${r.tenant}, la empresa que la abre.`][g]; }
    else if (k === "record") { a.url = r.built_url || r.url; a.label = ["See who to call", "看看该打给谁", "Ver a quién llamar"][g]; a.do = [`The state’s page for this build gives the tenant’s name and phone number. That’s whoever is opening the shop, so call them direct.`, `州政府的施工登记页上有租户的姓名和电话，也就是开店的人，可以直接打过去。`, `La página estatal de esta obra da el nombre y el teléfono del inquilino, que es quien abre la tienda. Llámele directo.`][g]; }
    else if (k === "designer") { a.url = tel(r.designer_phone); a.label = r.designer_phone; a.do = [`Call ${r.designer}, the designer on the record, and ask who’s choosing the ${it}.`, `打给登记的设计公司 ${r.designer}，问${it}由谁定。`, `Llame a ${r.designer}, el diseñador del registro, y pregunte quién elige ${it}.`][g]; }
    else if (k === "builder") { a.url = tel(r.builder_phone); a.label = r.builder_phone; a.do = [`Call ${r.builder}, the builder on the permit, and ask who’s choosing the ${it}.`, `打给许可证上的施工方 ${r.builder}，问${it}由谁定。`, `Llame a ${r.builder}, el contratista del permiso, y pregunte quién elige ${it}.`][g]; }
    else if (k === "search") { const q = encodeURIComponent(`"${r.kin || r.shop}" ${r.city} ${r.state}`); a.url = (l === "zh" ? "https://www.bing.com/search?q=" : "https://www.google.com/search?q=") + q; a.label = ["Look them up", "搜这家店", "Búsquela"][g]; a.do = r.kin ? [`${r.kin}, already open in ${r.city}, looks like the same owner. Look them up and call.`, `${r.city} 已经开业的 ${r.kin} 应该是同一个老板，搜一下再打过去。`, `${r.kin}, que ya está abierta en ${r.city}, parece ser del mismo dueño. Búsquela y llame.`][g] : [`No contact is on file yet. New shops often put up a page before a phone, so look them up first.`, `目前没有公开联系方式。新店常常先开主页、后有电话，先搜一下。`, `Aún no hay contacto en los registros. Las tiendas nuevas suelen abrir su página antes que el teléfono: búsquela primero.`][g]; }
    else { a.url = map(r); a.label = ["Get directions", "导航", "Cómo llegar"][g]; a.do = r.builder ? [`${r.builder} is on the permit. Stop by while the crew is there and ask who’s buying.`, `许可证上的施工方是 ${r.builder}。趁工人在，上门问谁负责采购。`, `${r.builder} aparece en el permiso. Pase cuando esté la cuadrilla y pregunte quién compra.`][g]
      : r.phase === "build" ? [`Stop by while the crew is there and leave your card for the owner.`, `趁工人在，上门给店主留张名片。`, `Pase cuando esté la cuadrilla y deje su tarjeta para el dueño.`][g]
      : [`Stop by in a quiet hour and ask for the owner.`, `挑个不忙的时间上门找店主。`, `Pase en una hora tranquila y pida al dueño.`][g]; }
    return a;
  }
  function ways(r, t, l) {
    const best = r.way === "visit" ? (r.named ? "search" : "visit") : r.way === "builder" && !r.builder_phone ? "visit" : r.way, out = [];
    for (const k of [best, "phone", "sister", "email", "instagram", "tenant", "record", "designer", "builder", "search", "visit"]) {
      if (!HAS[k](r) || k === "search" && best !== "search") continue;
      const a = way(r, t, l, k); if (!out.some(x => x.url === a.url)) out.push(a);
    }
    return out;
  }
  const move = (r, t, l) => ways(r, t, l)[0];
  function message(r, t, l, me, today) {
    me = me || {}; const g = L[l], k = T[t], f = today ? fit(r, t, D(today)) : "now", ask = (old(r) || f === "late" ? LATE[t] : f === "early" ? EARLY[t] : k.ask)[g], it = k.it[g], area = [r.area_en, r.area_zh, r.area_es][g] || (AREA[r.area] || [r.city, r.city, r.city])[g], sp = x => l === "zh" && x ? (/^[\x20-\x7e]/.test(x) ? " " : "") + x + (/[\x20-\x7e]$/.test(x) ? " " : "") : x, who = sp(me.name || ["[your name]", "[您的名字]", "[su nombre]"][g]), co = sp(me.company || ["[your company]", "[公司名]", "[su empresa]"][g]);
    const mine = me.offer && typeof me.offer === "object" ? me.offer[l] : (me.lang || "en") === l ? me.offer : "", offer = mine || [low(k.en), k.zh, low(k.es)][g], place = r.area === "texas" || r.area === "florida" ? r.city : ({ bay: ["the San Francisco Bay Area", "旧金山湾区", "el Área de la Bahía"], miami: ["South Florida", "南佛罗里达", "el sur de Florida"], tampa: ["the Tampa Bay area", "坦帕湾", "la bahía de Tampa"] }[r.area] || [area, area, area])[g];
    // someone who covers every area ships there. Someone with a van delivers
    const does = k.goods ? me.ship ? [`We supply ${offer} and ship to ${place}.`, `我们供应${sp(offer)}，可以发货到${sp(place)}。`, `Vendemos ${offer} y enviamos a ${place}.`][g] : [`We supply ${offer} and deliver in ${place}.`, `我们供应${sp(offer)}，${sp(place)}可以送货。`, `Vendemos ${offer} y entregamos en ${place}.`][g] : [`We do ${offer} in ${place}.`, `我们在${sp(place)}做${sp(offer)}。`, `Ofrecemos ${offer} en ${place}.`][g];
    if (r.way === "designer" || r.way === "builder") return [`Hi, I'm ${who} from ${co}. You're on the permit for ${shopName(r, l)} at ${r.street}, ${r.city}. ${does} Who's choosing the ${it} for that job? I'd like to send them a price.`,
      `您好，我是${co}的${who}。贵司在做 ${r.street}, ${r.city} 的${r.named ? " " + r.shop : shopName(r, l)}。${does}请问${it}由谁定？我想给他们报个价。`,
      `Hola, soy ${who}, de ${co}. Ustedes aparecen en el permiso ${deShop(r)} en ${r.street}, ${r.city}. ${does} ¿Quién elige ${it} para esa obra? Me gustaría mandarle un precio.`][g];
    if (old(r)) return [`Hi, I hear ${r.shop} at ${r.street} may have a new owner. If that's you, congratulations. I'm ${who} from ${co}. ${does} ${ask}`, `您好，听说 ${r.street} 的 ${r.shop} 可能换了新老板，如果是您，恭喜！我是${co}的${who}。${does}${ask}`, `Hola, supe que ${r.shop} en ${r.street} quizá tiene nuevo dueño. Si es usted, felicidades. Soy ${who}, de ${co}. ${does} ${ask}`][g];
    return [`Hi, congratulations on ${r.named ? r.shop + " at " + r.street : "the new " + kindName[r.type][0] + " at " + r.street}. I'm ${who} from ${co}. ${does} ${ask}`,
      `您好，恭喜${r.named ? " " + r.shop + " " : "新店"}开在 ${r.street}！我是${co}的${who}。${does}${ask}`,
      `Hola, felicidades por ${shopName(r, "es")} en ${r.street}. Soy ${who}, de ${co}. ${does} ${ask}`][g];
  }
  const map = r => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${r.street}, ${r.city}, ${r.state} ${r.zip || ""}`.trim());
  const route = rs => "https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=" + encodeURIComponent(`${rs[rs.length - 1].street}, ${rs[rs.length - 1].city}, ${rs[rs.length - 1].state}`) + (rs.length > 1 ? "&waypoints=" + rs.slice(0, -1).slice(0, 9).map(r => encodeURIComponent(`${r.street}, ${r.city}, ${r.state}`)).join("%7C") : "");
  const facts = (r, l) => { const g = L[l], f = []; if (r.cost) f.push(["$" + r.cost.toLocaleString("en-US") + " build", "装修预算 $" + r.cost.toLocaleString("en-US"), "Obra de $" + r.cost.toLocaleString("en-US")][g]); if (+r.sqft) f.push([(+r.sqft).toLocaleString("en-US") + " sq ft", (+r.sqft).toLocaleString("en-US") + " 平方英尺", (+r.sqft).toLocaleString("en-US") + " pies²"][g]); return f; };
  const trim = x => x.replace(/ +([。，！？])/g, "$1").replace(/ {2,}/g, " "), msg = (...a) => trim(message(...a));
  return { T, DREAM, KINDS, typesOf, tag, AREA, pick, score, fit, why, when, move, ways, message: msg, map, route, weeks: (r, today) => weeks(r, D(today)), facts, shopName, cap };
});
