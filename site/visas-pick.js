/* Placetta Visas (site/visas.html): the two fields of the search, Passport and Going to, as Anthropic's and Airbnb's
   dropdowns are: a panel that opens under the field, a search at its top, the likely answers first with a 3D icon, then
   every country, typed or arrowed through. The native <select>s stay in the page as the source of truth (site/visas.js
   reads them and the build writes them); this only draws over them and sets them, so the page works without it.

   Going to opens on the places travelers holding your passport go most this season. The founder's research (Dec 20,
   2026): outbound tables by market (UK ONS, Statistics Canada, JNTO, India's Ministry of Tourism, Statista and others)
   and seasonal lists for the world, the United States and China. Only the order is used; no number is shown.
   Icons: Microsoft's Fluent Emoji 3D (MIT, site/img/visas/LICENSE), one per country, chosen for the place. */
(() => {
  const cards = [...document.querySelectorAll("[data-visa]")];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  // the countries with an icon of their own (site/img/visas/i-xx.webp); the rest show their flag
  const ICON = new Set("ae al ar at au aw be bg br bs bz ca ch cl cn co cr cu cw cy cz de dk do eg es fi fr gb gr gt hk hr hu id ie in is it jm jo jp ke kh kr ky la lk lu ma md mn mu mv mx my nl no np nz pe ph pl pt qa ro ru sa se sg th tn tr tw tz ua us vn za".split(" "));
  const NO_FLAG = { TW: 1 };   // as site/visas.js: no flag for Taiwan, so the page reads the same in mainland China
  const pic = code => {
    const c = code === "MAC" ? "mo" : code.toLowerCase();
    if (ICON.has(c)) return `<img class="vp-i" src="/img/visas/i-${c}.webp" alt="" width="32" height="32" loading="lazy" decoding="async">`;
    if (NO_FLAG[code]) return `<span class="vp-i vp-none" aria-hidden="true"></span>`;
    return `<span class="vp-i vp-fl"><img src="/img/flags/s/${c}.webp" alt="" width="24" height="18" loading="lazy" decoding="async"></span>`;
  };

  const L = s => s.split(" ");
  const WORLD = {
    spring: L("JP FR ES IT US GB NL TR KR GR PT MA EG MX CN DE TH TW JO PE"),
    summer: L("FR ES IT US TR GR GB DE HR PT CA MX NL AT CH PL SE NO IS ID"),
    fall: L("FR ES IT US JP DE GB TR KR CN PT GR CZ AT HU VN MA IN CA AR"),
    winter: L("TH MX AE ES FR CH AT JP US DO VN SG MY MV AU BR EG SA CR IS"),
  };
  const BY_SEASON = {
    US: { spring: L("MX CA GB IT FR DO JP ES BS CR JM AW TC IE NL DE GR CO PE PT"), summer: L("MX CA GB IT FR ES DE GR IE JP DO NL CH PT HR IS NO KR CR"),
      fall: L("MX CA GB IT FR ES DE JP GR PT IE IN CO DO CH AT CZ AR CL KR"), winter: L("MX CA DO JM BS CR GB AW TC CO IN JP FR IT DE CH KY BZ LC BR") },
    CN: { spring: L("JP KR TH VN SG MY ID US IT FR GB AU AE KH LA ES DE NL MV EG"), summer: L("JP KR TH VN MY SG US GB IT FR ID AU DE CH RU ES NO MV AE CA"),
      fall: L("JP KR TH VN SG MY AU US ID IT FR GB RU AE ES DE EG KH LA NZ"), winter: L("TH JP KR VN SG MY ID AU NZ MV AE US RU CH IS FI PH KH EG GB") },
  };
  const ALL_YEAR = {
    DE: "IT ES AT NL FR GR TR PL CH DK HR GB PT CZ US EG SE BE HU NO", GB: "ES FR IT TR US GR PT IE NL DE PL AE CH CY HR AT IN TH CA MA",
    FR: "ES IT BE GB PT DE MA TN GR CH US NL EG CA HR TR IE MU DO TH", IT: "ES FR DE GB GR AT CH HR US PT NL EG TR SI AL BE PL CZ MA RO",
    NL: "DE FR ES BE IT AT GB GR PT TR CH US HR DK SE CZ PL EG CW NO", ES: "FR PT IT GB DE MA AD NL US GR CH BE IE TR MX CO AR AT PL JP",
    SE: "ES DK NO FI DE GR IT GB FR TR PL PT US HR TH AT NL CH CY EE", BE: "FR ES NL IT DE GB PT AT GR CH LU TR US MA HR EG PL TN IE SE",
    AT: "IT DE HR ES GR HU SI CZ CH FR TR GB NL SK PT US EG PL BE BA", UA: "PL RO HU MD SK DE TR CZ BG IT ES AT EG GR GB FR NL LT US HR",
    PL: "DE IT HR GR ES GB CZ TR EG FR AT SK NL BG NO PT HU SE US AL", IN: "AE SA US TH SG GB QA CA KW OM MY AU VN ID LK BH DE FR NP JP",
    KR: "JP VN CN TH US PH TW SG ID MY AU ES IT FR DE GB CA CH AT MN", TW: "JP CN KR VN TH US SG MY ID PH AU IT FR DE GB CA KH NZ AT CH",
    JP: "KR US TW CN TH VN SG PH AU ID MY FR IT GB DE CA ES IN CH AE", CA: "US MX GB FR DO CU IT ES DE CR PT JP JM IN NL GR IE AU CH KR",
    SA: "BH AE KW QA EG JO TR OM GB ID IN MY TH FR US ES IT MA DE CH", MX: "US CA ES CO FR IT GB GT DE CR AR BR PE JP CL NL CU DO CH BZ",
  };
  /* What people type instead of a country: the cities, islands and sights trips are named for. */
  const TOWNS = ("Bali 巴厘岛 ID,Jakarta 雅加达 ID,Lombok 龙目岛 ID,Yogyakarta 日惹 ID,Tokyo 东京 JP,Osaka 大阪 JP,Kyoto 京都 JP,Hokkaido 北海道 JP,Okinawa 冲绳 JP,Sapporo 札幌 JP,Fukuoka 福冈 JP,Nara 奈良 JP,Mount_Fuji 富士山 JP,Seoul 首尔 KR,Busan 釜山 KR,Jeju 济州岛 KR,"
    + "Bangkok 曼谷 TH,Phuket 普吉岛 TH,Chiang_Mai 清迈 TH,Pattaya 芭提雅 TH,Krabi 甲米 TH,Koh_Samui 苏梅岛 TH,Hanoi 河内 VN,Ho_Chi_Minh_City 胡志明市 VN,Saigon 西贡 VN,Da_Nang 岘港 VN,Hoi_An 会安 VN,Nha_Trang 芽庄 VN,Phu_Quoc 富国岛 VN,Ha_Long_Bay 下龙湾 VN,Sapa 沙坝 VN,"
    + "Kuala_Lumpur 吉隆坡 MY,Penang 槟城 MY,Langkawi 兰卡威 MY,Sabah 沙巴 MY,Kota_Kinabalu 亚庇 MY,Malacca 马六甲 MY,Semporna 仙本那 MY,Manila 马尼拉 PH,Cebu 宿务 PH,Boracay 长滩岛 PH,Palawan 巴拉望 PH,Bohol 薄荷岛 PH,Siem_Reap 暹粒 KH,Angkor_Wat 吴哥窟 KH,Phnom_Penh 金边 KH,Luang_Prabang 琅勃拉邦 LA,Vientiane 万象 LA,Yangon 仰光 MM,"
    + "Beijing 北京 CN,Shanghai 上海 CN,Guangzhou 广州 CN,Shenzhen 深圳 CN,Chengdu 成都 CN,Xi'an 西安 CN,Hangzhou 杭州 CN,Chongqing 重庆 CN,Tibet 西藏 CN,Great_Wall 长城 CN,Taipei 台北 TW,Kaohsiung 高雄 TW,Delhi 德里 IN,Mumbai 孟买 IN,Goa 果阿 IN,Bangalore 班加罗尔 IN,Jaipur 斋浦尔 IN,Taj_Mahal 泰姬陵 IN,Agra 阿格拉 IN,Kerala 喀拉拉 IN,Chennai 金奈 IN,Kathmandu 加德满都 NP,Everest 珠穆朗玛峰 NP,Colombo 科伦坡 LK,Male 马累 MV,Karachi 卡拉奇 PK,Lahore 拉合尔 PK,Dhaka 达卡 BD,Tashkent 塔什干 UZ,Samarkand 撒马尔罕 UZ,Almaty 阿拉木图 KZ,Ulaanbaatar 乌兰巴托 MN,"
    + "Dubai 迪拜 AE,Abu_Dhabi 阿布扎比 AE,Doha 多哈 QA,Riyadh 利雅得 SA,Jeddah 吉达 SA,Mecca 麦加 SA,Medina 麦地那 SA,Muscat 马斯喀特 OM,Petra 佩特拉 JO,Amman 安曼 JO,Tel_Aviv 特拉维夫 IL,Jerusalem 耶路撒冷 IL,Beirut 贝鲁特 LB,Istanbul 伊斯坦布尔 TR,Cappadocia 卡帕多奇亚 TR,Antalya 安塔利亚 TR,Izmir 伊兹密尔 TR,Ankara 安卡拉 TR,Tbilisi 第比利斯 GE,Baku 巴库 AZ,Yerevan 埃里温 AM,"
    + "Paris 巴黎 FR,Nice 尼斯 FR,Lyon 里昂 FR,Marseille 马赛 FR,Provence 普罗旺斯 FR,Bordeaux 波尔多 FR,London 伦敦 GB,Edinburgh 爱丁堡 GB,Scotland 苏格兰 GB,England 英格兰 GB,Wales 威尔士 GB,Manchester 曼彻斯特 GB,Oxford 牛津 GB,Cambridge 剑桥 GB,Liverpool 利物浦 GB,Belfast 贝尔法斯特 GB,Dublin 都柏林 IE,Rome 罗马 IT,Milan 米兰 IT,Venice 威尼斯 IT,Florence 佛罗伦萨 IT,Naples 那不勒斯 IT,Sicily 西西里 IT,Amalfi 阿马尔菲 IT,Tuscany 托斯卡纳 IT,Sardinia 撒丁岛 IT,"
    + "Barcelona 巴塞罗那 ES,Madrid 马德里 ES,Seville 塞维利亚 ES,Ibiza 伊维萨 ES,Mallorca 马略卡 ES,Canary_Islands 加那利群岛 ES,Tenerife 特内里费 ES,Granada 格拉纳达 ES,Valencia 巴伦西亚 ES,Lisbon 里斯本 PT,Porto 波尔图 PT,Algarve 阿尔加维 PT,Madeira 马德拉 PT,Azores 亚速尔 PT,Berlin 柏林 DE,Munich 慕尼黑 DE,Frankfurt 法兰克福 DE,Hamburg 汉堡 DE,Cologne 科隆 DE,Amsterdam 阿姆斯特丹 NL,Rotterdam 鹿特丹 NL,Holland 荷兰 NL,Brussels 布鲁塞尔 BE,Bruges 布鲁日 BE,Zurich 苏黎世 CH,Geneva 日内瓦 CH,Interlaken 因特拉肯 CH,Zermatt 采尔马特 CH,Lucerne 卢塞恩 CH,"
    + "Vienna 维也纳 AT,Salzburg 萨尔茨堡 AT,Hallstatt 哈尔施塔特 AT,Prague 布拉格 CZ,Budapest 布达佩斯 HU,Krakow 克拉科夫 PL,Warsaw 华沙 PL,Athens 雅典 GR,Santorini 圣托里尼 GR,Mykonos 米科诺斯 GR,Crete 克里特 GR,Corfu 科孚岛 GR,Rhodes 罗得岛 GR,Dubrovnik 杜布罗夫尼克 HR,Split 斯普利特 HR,Belgrade 贝尔格莱德 RS,Sarajevo 萨拉热窝 BA,Kotor 科托尔 ME,Tirana 地拉那 AL,Bucharest 布加勒斯特 RO,Sofia 索非亚 BG,Copenhagen 哥本哈根 DK,Stockholm 斯德哥尔摩 SE,Oslo 奥斯陆 NO,Bergen 卑尔根 NO,Tromso 特罗姆瑟 NO,Lofoten 罗弗敦 NO,Helsinki 赫尔辛基 FI,Lapland 拉普兰 FI,Rovaniemi 罗瓦涅米 FI,Reykjavik 雷克雅未克 IS,Tallinn 塔林 EE,Riga 里加 LV,Vilnius 维尔纽斯 LT,Moscow 莫斯科 RU,Saint_Petersburg 圣彼得堡 RU,Kyiv 基辅 UA,"
    + "Cairo 开罗 EG,Luxor 卢克索 EG,Pyramids 金字塔 EG,Sharm_El_Sheikh 沙姆沙伊赫 EG,Hurghada 赫尔格达 EG,Marrakech 马拉喀什 MA,Casablanca 卡萨布兰卡 MA,Fes 非斯 MA,Chefchaouen 舍夫沙万 MA,Cape_Town 开普敦 ZA,Johannesburg 约翰内斯堡 ZA,Kruger 克鲁格 ZA,Nairobi 内罗毕 KE,Masai_Mara 马赛马拉 KE,Mombasa 蒙巴萨 KE,Zanzibar 桑给巴尔 TZ,Serengeti 塞伦盖蒂 TZ,Kilimanjaro 乞力马扎罗 TZ,Victoria_Falls 维多利亚瀑布 ZW,Lagos 拉各斯 NG,Accra 阿克拉 GH,Addis_Ababa 亚的斯亚贝巴 ET,Dakar 达喀尔 SN,Kigali 基加利 RW,Tunis 突尼斯市 TN,"
    + "New_York 纽约 US,Los_Angeles 洛杉矶 US,San_Francisco 旧金山 US,Las_Vegas 拉斯维加斯 US,Miami 迈阿密 US,Hawaii 夏威夷 US,Honolulu 檀香山 US,Chicago 芝加哥 US,Boston 波士顿 US,Seattle 西雅图 US,Orlando 奥兰多 US,Washington 华盛顿 US,Alaska 阿拉斯加 US,Yellowstone 黄石公园 US,Grand_Canyon 大峡谷 US,Toronto 多伦多 CA,Vancouver 温哥华 CA,Montreal 蒙特利尔 CA,Banff 班夫 CA,Quebec 魁北克 CA,Calgary 卡尔加里 CA,Mexico_City 墨西哥城 MX,Cancun 坎昆 MX,Tulum 图卢姆 MX,Cabo 卡波 MX,Playa_Del_Carmen 普拉亚德尔卡门 MX,Puerto_Vallarta 巴亚尔塔港 MX,Oaxaca 瓦哈卡 MX,"
    + "Havana 哈瓦那 CU,Punta_Cana 蓬塔卡纳 DO,Santo_Domingo 圣多明各 DO,San_Juan 圣胡安 PR,Montego_Bay 蒙特哥贝 JM,Nassau 拿骚 BS,San_Jose 圣何塞 CR,Panama_City 巴拿马城 PA,Bogota 波哥大 CO,Cartagena 卡塔赫纳 CO,Medellin 麦德林 CO,Lima 利马 PE,Cusco 库斯科 PE,Machu_Picchu 马丘比丘 PE,Quito 基多 EC,Galapagos 加拉帕戈斯 EC,Rio_De_Janeiro 里约热内卢 BR,Sao_Paulo 圣保罗 BR,Iguazu 伊瓜苏 BR,Buenos_Aires 布宜诺斯艾利斯 AR,Patagonia 巴塔哥尼亚 AR,Ushuaia 乌斯怀亚 AR,Santiago 圣地亚哥 CL,Easter_Island 复活节岛 CL,La_Paz 拉巴斯 BO,Uyuni 乌尤尼 BO,Montevideo 蒙得维的亚 UY,"
    + "Sydney 悉尼 AU,Melbourne 墨尔本 AU,Brisbane 布里斯班 AU,Gold_Coast 黄金海岸 AU,Cairns 凯恩斯 AU,Perth 珀斯 AU,Tasmania 塔斯马尼亚 AU,Uluru 乌鲁鲁 AU,Great_Barrier_Reef 大堡礁 AU,Auckland 奥克兰 NZ,Queenstown 皇后镇 NZ,Christchurch 基督城 NZ,Wellington 惠灵顿 NZ,Bora_Bora 波拉波拉 PF,Tahiti 大溪地 PF,Nadi 楠迪 FJ").split(",").map(x => { const [en, zh, cc] = x.split(" "); return [en.replace(/_/g, " "), zh, cc]; });
  const PASSPORTS = L("US CN IN GB CA AU DE FR KR JP MX PH BR");
  const SHOW = 8;
  const season = (m => m < 2 || m === 11 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "fall")(new Date().getMonth());

  const W = {
    en: { search: "Search countries", searchTo: "Search destinations", searchFrom: "Search passports", pass: "Common passports", all: "All countries and territories", none: "No country matches “{q}”",
      pop: "Popular this {s}", popFrom: "Popular from {c} this {s}", popYear: "Popular with travelers from {c}", close: "Close",
      s: { spring: "spring", summer: "summer", fall: "fall", winter: "winter" }, choose: "Choose" },
    zh: { search: "搜索国家或地区", searchTo: "搜索目的地", searchFrom: "搜索护照所属国家或地区", pass: "常见护照", all: "所有国家和地区", none: "没有找到“{q}”",
      pop: "{s}热门目的地", popFrom: "{c}旅客{s}热门", popYear: "{c}旅客热门目的地", close: "关闭",
      s: { spring: "春季", summer: "夏季", fall: "秋季", winter: "冬季" }, choose: "选择" },
  };
  // English names, so a search typed in English finds a country on the Chinese page too
  const EN = {};
  if (cards.length) for (const o of cards[0].querySelector("[data-to]").options) if (o.value) EN[o.value] = o.textContent;

  let open = null;   // { seg, sel, btn, pop, input, list, items, at }
  let uid = 0;

  function fields(card) { return [card.querySelector("[data-from]"), card.querySelector("[data-to]")]; }
  function langOf(card) { return +card.dataset.l ? "zh" : "en"; }
  const own = sel => sel._vpOwn;   // a list the globe opens (site/world.js): it has a button of its own and no field to label

  function label(sel) {
    if (own(sel)) return;
    const btn = sel._vpBtn, o = sel.selectedOptions[0], has = !!(o && o.value);
    btn.querySelector(".vp-v").innerHTML = has ? `${pic(o.value)}<span class="vp-t">${esc(o.textContent)}</span>` : `<span class="vp-t vp-ph">${esc(sel.options[0].textContent)}</span>`;
    btn.classList.toggle("vp-set", has);
    btn.setAttribute("aria-label", btn.dataset.name + ": " + (has ? o.textContent : sel.options[0].textContent));
  }
  function sync(card) { for (const s of fields(card)) if (s && s._vpBtn) label(s); }
  window.vzPickSync = c => (c ? sync(c) : cards.forEach(sync));

  function suggest(sel, lang) {
    const card = sel.closest("[data-visa]"), w = W[lang];
    if (sel.matches("[data-from]")) {
      const guess = String((navigator.language || "").split("-")[1] || "").toUpperCase();
      const codes = [...new Set([guess, ...PASSPORTS])].filter(c => c && has(sel, c));
      return { head: w.pass, codes };
    }
    const from = card.querySelector("[data-from]").value, name = from && card.querySelector(`[data-from] option[value="${from}"]`)?.textContent;
    let codes, head;
    if (BY_SEASON[from]) { codes = BY_SEASON[from][season]; head = w.popFrom.replace("{c}", name).replace("{s}", w.s[season]); }
    else if (ALL_YEAR[from]) { codes = L(ALL_YEAR[from]); head = w.popYear.replace("{c}", name); }
    else { codes = WORLD[season]; head = w.pop.replace("{s}", w.s[season]); }
    return { head, codes: codes.filter(c => c !== from && has(sel, c)).slice(0, SHOW) };
  }
  const has = (sel, c) => !!sel.querySelector(`option[value="${c}"]`);

  function rows(sel, q, lang) {
    const w = W[lang], opts = [...sel.options].filter(o => o.value), cur = sel.value;
    // beside a destination, what this passport needs there: the answer, before it is chosen
    const V = window.vzVisa, who = sel.matches("[data-to]") && V && V.data() ? V.from() : "";
    const what = code => { const x = who && V.way(code, who, V.has()); return x ? `<span class="vp-w vp-w-${x.k}">${esc(V.say(x, lang === "zh" ? 1 : 0, true))}</span>` : ""; };
    const row = (o, i, why) => `<li role="option" id="vp${uid}-${i}" data-v="${o.value}" aria-selected="${o.value === cur}">${pic(o.value)}<span class="vp-n">${esc(o.textContent)}${why ? `<small>${esc(why)}</small>` : ""}</span>${what(o.value)}${o.value === cur ? '<svg class="vp-ok" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ""}</li>`;
    const head = t => `<li class="vp-h" role="presentation">${esc(t)}</li>`;
    let i = 0, html = "";
    const term = fold(q.trim());
    if (!term) {
      const s = suggest(sel, lang), byCode = Object.fromEntries(opts.map(o => [o.value, o]));
      if (s.codes.length) html += head(s.head) + s.codes.map(c => row(byCode[c], i++)).join("");
      html += head(w.all) + opts.map(o => row(o, i++)).join("");
      return html;
    }
    const score = o => {
      const names = [o.textContent, EN[o.value] || ""].map(fold);
      if (fold(o.value) === term) return 0;
      if (names.some(n => n.startsWith(term))) return 1;
      if (names.some(n => n.split(/[\s,()-]+/).some(p => p.startsWith(term)))) return 2;
      if (names.some(n => n.includes(term))) return 3;
      return 9;
    };
    // a city, an island or a sight finds its country, and says why it is there
    const town = {};
    if (sel.matches("[data-to]") && term.length > 1) for (const t of TOWNS) if (!town[t[2]] && (fold(t[0]).startsWith(term) || t[1].startsWith(term) || (term.length > 3 && fold(t[0]).split(" ").some(p => p.startsWith(term))))) town[t[2]] = t[lang === "zh" ? 1 : 0];
    const hits = opts.map(o => { const s = score(o); return [s < 9 ? s : town[o.value] ? 1.5 : 9, o]; }).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]);
    if (!hits.length) return `<li class="vp-empty" role="presentation">${esc(w.none.replace("{q}", q.trim()))}</li>`;
    return hits.map(([k, o]) => row(o, i++, k === 1.5 ? town[o.value] : "")).join("");
  }

  function paint() {
    const o = open, lang = o.sel._vpLang;
    o.list.innerHTML = rows(o.sel, o.input.value, lang);
    o.items = [...o.list.querySelectorAll("[role=option]")];
    const first = o.input.value.trim() ? 0 : -1;
    move(first, true);
  }
  function move(i, quiet) {
    const o = open;
    for (const x of o.items) x.classList.remove("vp-at");
    o.at = Math.max(-1, Math.min(i, o.items.length - 1));
    const x = o.items[o.at];
    if (x) { x.classList.add("vp-at"); o.input.setAttribute("aria-activedescendant", x.id); if (!quiet) x.scrollIntoView({ block: "nearest" }); }
    else { o.input.removeAttribute("aria-activedescendant"); if (!quiet) o.list.scrollTop = 0; }
  }
  function close(back) {
    if (!open) return;
    const o = open; open = null;
    o.pop.hidden = true; o.btn.setAttribute("aria-expanded", "false"); o.seg.classList.remove("vp-on");
    document.documentElement.classList.remove("vp-lock");
    if (back) o.btn.focus({ preventScroll: true });
  }
  function pick(v) {
    const o = open, sel = o.sel, card = sel.closest("[data-visa]");
    close(true);
    if (own(sel)) { own(sel)(v); return; }
    if (sel.value !== v) { sel.value = v; sel.dispatchEvent(new Event("change", { bubbles: true })); }
    label(sel);
    // Airbnb's order: a passport chosen with nowhere to go yet opens Going to
    const to = card.querySelector("[data-to]");
    if (sel !== to && !to.value) setTimeout(() => show(to), 0);
  }
  function show(sel, typed) {
    if (open && open.sel === sel) return;
    close();
    const btn = sel._vpBtn, seg = own(sel) ? btn : sel.closest(".vz-seg"), pop = sel._vpPop;
    const input = pop.querySelector("input"), list = pop.querySelector("[role=listbox]");
    open = { seg, sel, btn, pop, input, list, items: [], at: -1 };
    uid++;
    input.value = typed || "";
    pop.hidden = false; place(); btn.setAttribute("aria-expanded", "true"); seg.classList.add("vp-on");
    if (matchMedia("(max-width:699px)").matches) document.documentElement.classList.add("vp-lock");
    paint();
    const cur = open.items.find(x => x.getAttribute("aria-selected") === "true");
    if (!typed && cur) { list.scrollTop = Math.max(0, cur.offsetTop - list.clientHeight / 2); }
    else list.scrollTop = 0;
    input.focus({ preventScroll: true });
  }
  // the panel lives in <body>, so the sky's rounded frame doesn't clip it; it sits under its field, inside the page
  function place() {
    if (!open || matchMedia("(max-width:699px)").matches) return;
    const r = open.seg.getBoundingClientRect(), wd = open.pop.offsetWidth, vw = document.documentElement.clientWidth;
    const base = open.pop.offsetParent ? open.pop.offsetParent.getBoundingClientRect() : { left: -scrollX, top: -scrollY };
    open.pop.style.left = Math.max(16, Math.min(r.left, vw - wd - 16)) - base.left + "px";
    open.pop.style.top = r.bottom + 12 - base.top + "px";
  }
  addEventListener("resize", place);
  window.vzPickOpen = sel => { if (sel && sel._vpBtn) { show(sel); return true; } return false; };

  /* The panel of one list: a search at its top, the answers under it. `host` is the page's block it lives in. */
  function panel(sel, btn, lang, name, ph, host) {
    const w = W[lang], lid = `vpl-${lang}-${sel.name}`, pop = document.createElement("div");
    pop.className = "vp-pop"; pop.hidden = true; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", name);
    pop.innerHTML = `<div class="vp-top"><label class="vp-s"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="9" cy="9" r="5.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13.2 13.2L17 17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg><input type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${lid}" aria-label="${esc(ph)}" placeholder="${esc(ph)}" autocomplete="off" spellcheck="false" enterkeyhint="go"></label><button type="button" class="vp-x" aria-label="${esc(w.close)}"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button></div><ul class="vp-l" role="listbox" id="${lid}" aria-label="${esc(name)}"></ul>`;
    pop.lang = lang === "zh" ? "zh-CN" : "en";
    host.append(pop);
    sel._vpBtn = btn; sel._vpPop = pop; sel._vpLang = lang;
    btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", e => { e.preventDefault(); open && open.sel === sel ? close(true) : show(sel); });
    btn.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(sel); }
      else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && e.key !== " ") { e.preventDefault(); show(sel, e.key); }
    });
    const input = pop.querySelector("input");
    input.addEventListener("input", paint);
    input.addEventListener("keydown", e => {
      const o = open; if (!o) return;
      if (e.key === "ArrowDown") { e.preventDefault(); move(o.at + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(o.at - 1); }
      else if (e.key === "Home" && e.ctrlKey) { e.preventDefault(); move(0); }
      else if (e.key === "End" && e.ctrlKey) { e.preventDefault(); move(o.items.length - 1); }
      else if (e.key === "Enter") { e.preventDefault(); const x = o.items[o.at < 0 ? 0 : o.at]; if (x) pick(x.dataset.v); }
      else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); }
      else if (e.key === "Tab") close();
    });
    pop.querySelector(".vp-x").addEventListener("click", () => close(true));
    pop.addEventListener("mousedown", e => { if (!e.target.closest("input")) e.preventDefault(); });   // keep the search focused
    pop.addEventListener("click", e => { const x = e.target.closest("[role=option]"); if (x) pick(x.dataset.v); });
    pop.addEventListener("mousemove", e => { const x = e.target.closest("[role=option]"); if (x && open) { const i = open.items.indexOf(x); if (i !== open.at) move(i, true); } });
  }
  for (const card of cards) {
    const lang = langOf(card), w = W[lang];
    for (const sel of fields(card)) {
      if (!sel) continue;
      const seg = sel.closest(".vz-seg"), name = seg.querySelector(":scope>span").textContent;
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "vp-b";
      btn.innerHTML = `<span class="vp-v"></span><svg class="vp-c" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      btn.dataset.name = name; btn.dataset.for = sel.name;   // "from" or "to", as the select it stands for
      sel.before(btn);
      sel.classList.add("vp-sr"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
      sel.addEventListener("focus", () => btn.focus({ preventScroll: true }));
      sel.addEventListener("change", () => label(sel));
      panel(sel, btn, lang, name, sel.matches("[data-to]") ? w.searchTo : w.searchFrom, card.closest(".gv"));
      label(sel);
    }
  }
  /* A list of passports a button elsewhere on the page opens (the globe's "Add a friend", site/world.js): the same panel,
     its likely answers first, and what was chosen is handed to `done`. */
  window.vzPickPassport = (btn, lang, name, passports, done) => {
    const sel = document.createElement("select"); sel.name = "p" + ++uid; sel.setAttribute("data-from", "");
    for (const [code, en, zh] of passports) { const o = document.createElement("option"); o.value = code; o.textContent = lang === "zh" ? zh : en; EN[code] = EN[code] || en; sel.append(o); }
    sel.selectedIndex = -1; sel._vpOwn = done;
    panel(sel, btn, lang, name, W[lang].searchFrom, btn.closest(".gv") || document.body);
    return () => show(sel);
  };
  /* where travelers with these passports go most, likeliest first (the globe's row of places) */
  window.vzPopular = froms => {
    const score = new Map(), add = (list, k) => list.forEach((c, i) => score.set(c, (score.get(c) || 0) + k / (i + 3)));
    for (const f of froms) add(BY_SEASON[f] ? BY_SEASON[f][season] : ALL_YEAR[f] ? L(ALL_YEAR[f]) : WORLD[season], 1);
    add(WORLD[season], 0.5); for (const k of ["spring", "summer", "fall", "winter"]) add(WORLD[k], 0.2);
    return [...score].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  };
  window.vzPic = pic;
  // the address of a place's own picture, for the globe to stand it there (a flag on a pole it isn't)
  window.vzPicOf = code => { const c = code === "MAC" ? "mo" : code.toLowerCase(); return ICON.has(c) ? `/img/visas/i-${c}.webp` : null; };
  document.addEventListener("pointerdown", e => { if (open && !open.pop.contains(e.target) && !open.btn.contains(e.target)) close(); });
  addEventListener("resize", () => { if (open && !matchMedia("(max-width:699px)").matches) document.documentElement.classList.remove("vp-lock"); });
  // the page's language switch hides one card and shows the other
  new MutationObserver(() => { if (open && !open.btn.offsetParent) close(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
