/* Placetta for universities (site/universities.html, written by scripts/seo/build.mjs from scripts/seo/universities.mjs;
   the shared parts are site/places.js). A student team picks what it is starting, where, and a name; its stand opens on
   the green with that name on the sign, and the filings its city asks for are listed under it, from the same files the
   guides print (/guides/plan/<city>.json). What a team picked lives in the address after the # and nowhere else, so a
   link carries it and nothing is kept. A university typed in the box finds the city its campus is in, or the nearest one
   the plans cover, and the page says which. */
(() => {
  const P = window.plPlaces; if (!P || !document.querySelector("[data-uni]")) return;
  const KIND = { coffee: "coffee-shop", bakery: "bakery", truck: "food-truck", shop: "retail-store", app: "tech-office", online: "importer-ecommerce" };
  const W = {
    en: { cta: "Get our discount", names: { coffee: "Office Hours Coffee", bakery: "Extra Credit Bakery", truck: "Midterm Tacos", shop: "Thrift 101", app: "Group Project", online: "Dorm Room Goods" },
      alt: { coffee: "a student's own coffee cart", bakery: "a student's bakery stand", truck: "a student's food truck", shop: "a student's clothing stand", app: "students showing their app", online: "a student's online store packing its orders" }, pic: x => `Illustration: a brick university hall with a clock tower, and on the green ${x}, its name on the sign`,
      h: (n, a, b, c) => `${n} needs ${a} filings from ${b} agencies in ${c}.`, fees: (m, v, f) => [m ? `The fixed government fees add up to ${m}.` : "", v ? `${v} more depend${v === 1 ? "s" : ""} on the space or the sales${f ? `, and ${f} ${f === 1 ? "is" : "are"} free` : ""}.` : f ? `${f} ${f === 1 ? "is" : "are"} free.` : ""].filter(Boolean).join(" "),
      near: c => `These are ${c}'s filings, the nearest city the planner covers.`, all: n => `See all ${n} filings`, big: (a, b, c) => `${a} filings from ${b} agencies to open in ${c}`, line: "Is your idea legal to open?", copied: "Link copied", making: "Drawing it…", saved: "Saved", asCopied: "Copied. Paste it in your course page",
      teams: (t, n) => t === 1 ? `1 team, ${n} filings, each one filled in for it.` : `${t} teams like this one: ${(t * n).toLocaleString("en-US")} filings, each one filled in for them.`, near_: c => `near ${c}`, share: n => `${n}: what it takes to open` },
    zh: { cta: "领取我们的折扣", names: { coffee: "自习室咖啡", bakery: "加分烘焙", truck: "期中塔可", shop: "二手 101", app: "小组作业", online: "宿舍好物" },
      alt: { coffee: "学生自己的咖啡车", bakery: "学生的烘焙摊位", truck: "学生的餐车", shop: "学生的服装摊位", app: "正在展示应用的学生", online: "正在打包订单的学生网店" }, pic: x => `示意图：带钟楼的红砖教学楼，草坪上是${x}，招牌上写着它的名字`,
      h: (n, a, b, c) => `${n}\u200b要在${c}开业，\u200b需要向 ${b} 个机构\u200b办理 ${a} 项申报。`, fees: (m, v, f) => [m ? `固定的政府费用合计约 ${m}` : "", v ? `${v} 项取决于场地或销售额` : "", f ? `${f} 项免费` : ""].filter(Boolean).join("，") + "。",
      near: c => `以上为${c}的申报，这是方案覆盖的最近城市。`, all: n => `查看全部 ${n} 项申报`, big: (a, b, c) => `在${c}开业：${b} 个机构，${a} 项申报`, line: "你的点子，能合法开业吗？", copied: "链接已复制", making: "正在绘制…", saved: "已保存", asCopied: "已复制，可粘贴到课程页面",
      teams: (t, n) => `${t} 支这样的团队：${(t * n).toLocaleString("en-US")} 项申报，每一项都由 Odelia 填好。`, near_: c => `${c}附近`, share: n => `${n}：开业需要什么` },
  };
  /* where a campus is: the city it stands in, or (with ~) the nearest one the plans cover, which the page then names */
  const CAMPUS = `new-york-city:Columbia University|New York University (NYU)|Fordham University|Pace University|City College of New York|Hunter College|Baruch College|Pratt Institute|St. John's University|Barnard College|The New School
los-angeles:UCLA, University of California, Los Angeles|USC, University of Southern California|Loyola Marymount University|Occidental College|Cal State LA|~Caltech
houston:Rice University|University of Houston|Texas Southern University
san-francisco:University of San Francisco|San Francisco State University|UCSF
san-jose:San José State University|~Santa Clara University
palo-alto:~Stanford University
oakland:~UC Berkeley
chicago:University of Chicago|University of Illinois Chicago (UIC)|DePaul University|Loyola University Chicago|Illinois Institute of Technology|~Northwestern University
seattle:University of Washington|Seattle University|Seattle Pacific University
boston:Boston University|Northeastern University|Emerson College|Suffolk University|UMass Boston|Berklee College of Music|~MIT|~Harvard University|~Tufts University|~Boston College
miami:Miami Dade College|~University of Miami|~Florida International University (FIU)
dallas:University of North Texas at Dallas|~SMU, Southern Methodist University
plano:~UT Dallas
austin:UT Austin, University of Texas at Austin|St. Edward's University|Huston-Tillotson University
washington-dc:Georgetown University|George Washington University|Howard University|American University|Catholic University of America
atlanta:Georgia Tech|Emory University|Georgia State University|Morehouse College|Spelman College|Clark Atlanta University
philadelphia:University of Pennsylvania|Drexel University|Temple University|La Salle University
san-antonio:UTSA, University of Texas at San Antonio|Trinity University|St. Mary's University
tampa:University of South Florida|University of Tampa
san-diego:UC San Diego|San Diego State University|University of San Diego
irvine:UC Irvine|Concordia University Irvine
orlando:Valencia College|~University of Central Florida (UCF)
fort-worth:TCU, Texas Christian University|Texas Wesleyan University
phoenix:Grand Canyon University|~Arizona State University (ASU)
las-vegas:~UNLV
sacramento:Sacramento State|~UC Davis
portland:Portland State University|Reed College|University of Portland|Lewis & Clark College
fairfax-county:~George Mason University
edison:~Rutgers University
denver:University of Denver|University of Colorado Denver|MSU Denver
minneapolis:University of Minnesota|Augsburg University
columbus:Ohio State University|Columbus State Community College
detroit:Wayne State University|University of Detroit Mercy|~University of Michigan
charlotte:UNC Charlotte|Queens University of Charlotte|Johnson C. Smith University
nashville:Vanderbilt University|Belmont University|Tennessee State University|Fisk University|Lipscomb University
salt-lake-city:University of Utah|Westminster University
toronto:University of Toronto|York University|Toronto Metropolitan University
vancouver:~University of British Columbia (UBC)|~Simon Fraser University
montreal:McGill University|Concordia University|Université de Montréal
london:UCL, University College London|Imperial College London|LSE|King's College London|Queen Mary University of London
manchester:University of Manchester|Manchester Metropolitan University
birmingham:University of Birmingham|Aston University
liverpool:University of Liverpool
dublin:Trinity College Dublin|University College Dublin|Dublin City University
sydney:University of Sydney|UNSW|University of Technology Sydney
melbourne:University of Melbourne|RMIT|~Monash University
auckland:University of Auckland|AUT
singapore:National University of Singapore (NUS)|Nanyang Technological University (NTU)|Singapore Management University
hong-kong:University of Hong Kong (HKU)|HKUST|Chinese University of Hong Kong (CUHK)|Hong Kong Polytechnic University
paris:Sorbonne Université|Sciences Po
berlin:Humboldt-Universität|Freie Universität Berlin|TU Berlin
munich:LMU München|TU München (TUM)
amsterdam:University of Amsterdam|Vrije Universiteit Amsterdam
beijing:清华大学, Tsinghua University|北京大学, Peking University|中国人民大学, Renmin University
shanghai:复旦大学, Fudan University|上海交通大学, Shanghai Jiao Tong University|同济大学, Tongji University
hangzhou:浙江大学, Zhejiang University
nanjing:南京大学, Nanjing University
guangzhou:中山大学, Sun Yat-sen University
shenzhen:深圳大学, Shenzhen University
wuhan:武汉大学, Wuhan University|华中科技大学, HUST
chengdu:四川大学, Sichuan University`;
  const w = () => W[P.zh() ? "zh" : "en"], i = () => P.zh() ? 1 : 0, S = { city: "austin", idea: "coffee", name: "", near: false, teams: 12 };
  let IX = null, D = null, own = false; const index = async () => IX || (IX = await P.json("/guides/plan/index.json")), city = () => IX && IX.cities.find(c => c[0] === S.city), plan = async () => { await index(); const c = city(), all = c && c[9], j = await P.json(`/guides/plan/${all || S.city}.json`), own = j && all ? j.c[S.city] : j; D = own && all ? { ...own, f: own.f.map(n => j.r[n]) } : own; return D; };   // outside the United States a country's cities share a file, named last on the city's row
  const has = idea => { const c = city(); return !c || c[4].some(k => IX.kinds[k][0] === KIND[idea]); };
  const title = () => S.name || P.to(w().names[S.idea]);
  const link = () => `https://www.placetta.com/universities#${S.city}/${S.idea}${S.name ? "/" + encodeURIComponent(S.name) : ""}`;

  const scenes = new Map(), pickers = new Map(), books = new Map();
  // the filings most like the idea itself go up in the air: the first, then the city's and the county's own
  const four = rows => { const dull = /employer identification|statement of information|雇主识别号|信息声明/i, r = rows.filter(x => !dull.test(x[0])), late = r.slice(1).reverse().filter((x, j, a) => a.findIndex(y => y[1] === x[1]) === j); return [...late.slice(0, 3), r[0]].filter(Boolean).slice(0, 4); };
  const draw = () => {
    const art = P.here(), x = w(), k = i(), q = s => art.querySelector(s), sc = scenes.get(art); if (!sc) return;
    art.querySelectorAll("[data-idea]").forEach(r => { r.checked = r.value === S.idea; r.closest("label").classList.toggle("off", !has(r.value)); });
    const nm = q("[data-name]"); nm.placeholder = P.to(x.names[S.idea]); if (document.activeElement !== nm) nm.value = S.name;
    sc.picture("campus-" + S.idea, P.to(x.pic(x.alt[S.idea]))); sc.name(title());
    const bk = books.get(art); if (bk) { bk.sign.picture("campus-" + S.idea); bk.sign.name(bk.said || title()); }
    const g = D && D.g[KIND[S.idea]]; if (!g || !IX) return; const c = P.to(D.n[k]), rows = g.f.map(j => D.f[j]).map(f => [P.to(f[k]), P.to(f[2 + k]), P.to(f[4 + k])]), m = g.c[0] ? (k ? g.c[0].replace(/^\$(.*)$/, "$1 美元") : g.c[0]) : "";
    sc.papers(four(rows)); q("[data-rs-h]").textContent = P.to(x.h(title(), rows.length, g.k, c)); q("[data-rs-sub]").textContent = P.to(x.fees(m, g.c[1], g.c[2]) + (S.near ? " " + x.near(c) : ""));
    q("[data-rs]").innerHTML = rows.slice(0, 6).map(([t, a, f], j) => `<li><i>${j + 1}</i><b>${P.esc(t)}</b><em>${P.esc(f)}</em><span>${P.esc(a)}</span></li>`).join("");
    const all = q("[data-rs-all]"); all.textContent = P.to(x.all(rows.length)); all.href = g.u[k]; cohort(art, rows.length);
    if (own) try { history.replaceState(null, "", link().replace("https://www.placetta.com/universities", location.pathname + location.search)); } catch { /* the address stays as it was */ }
  };
  // a center's teams: one lit shop for each, with its own name over the door (site/city.js); the visitor's own team is the first
  const cities = new Map(), cohort = (art, n) => { const r = art.querySelector("[data-ct]"); if (!r) return; if (n) cohort.n = n; const t = S.teams; r.value = t; r.style.setProperty("--p", `calc(${(t - 1) / 39 * 100}% + ${(15 - (t - 1) / 39 * 30).toFixed(1)}px)`); art.querySelectorAll("[data-ct-n]").forEach(e => { e.textContent = t; }); if (cohort.n) art.querySelector("[data-ct-say]").textContent = P.to(w().teams(t, cohort.n));
    const names = [...art.querySelectorAll(".ct-teams b")].map(e => e.textContent), c = cities.get(art); names[0] = title(); if (c) { c.names(names); c.set(t); } };
  const lights = art => { const cv = art.querySelector("[data-ct-city]"); if (!cv || !window.plCity || !window.IntersectionObserver) return; new IntersectionObserver((es, o) => { if (!es.some(e => e.isIntersecting)) return; o.disconnect(); const wide = () => innerWidth >= 960; cities.set(art, window.plCity(cv, { n: 1, max: 40, mid: () => wide() ? [Math.max(.5, .5 + (600 / innerWidth) * .5) - .005, .5] : [.5, .5], box: () => wide() ? [Math.max(.3, 1 - 600 / innerWidth), .9] : [.98, .98] })); cohort(art); }, { threshold: .25 }).observe(cv); };
  const go = async () => { try { await Promise.all([index(), plan()]); if (!has(S.idea)) S.idea = "coffee"; } catch { /* the page as it was written stands */ } draw(); };

  const items = async () => { const ix = await index(), k = i(), at = Object.fromEntries(ix.cities.map(c => [c[0], c])), where = c => c[7] && !k ? `${c[1]}, ${c[7]}` : k ? P.to(c[2]) : `${c[1]}, ${c[5]}`, out = [];
    for (const row of CAMPUS.split("\n")) { const [slug, list] = [row.slice(0, row.indexOf(":")), row.slice(row.indexOf(":") + 1)], c = at[slug]; if (!c) continue; for (const u of list.split("|")) { const near = u[0] === "~", name = (near ? u.slice(1) : u), t = name.split(", ")[k && /[^\x00-\x7f]/.test(name) ? 0 : name.includes(", ") && /^[^\x00-\x7f]/.test(name) ? 1 : 0]; out.push({ id: slug, t, uni: t, label: t, s: near ? w().near_(where(c)) : where(c), k: name.replace(/, /g, "|").replace(/\(([^)]+)\)/g, "|$1|"), near }); } }
    // offered in this order: six cities to begin with, then every campus, then every other city
    const first = ["austin", "boston", "new-york-city", "chicago", "los-angeles", "london"], row = c => ({ id: c[0], t: c[1 + k], label: k || !c[7] ? c[1 + k] : `${c[1]}, ${c[7]}`, s: k ? c[6] : c[7] ? `${c[7]}, ${c[5]}` : c[5], k: [c[1], c[2], ...c[3], c[7]].join("|") }); return [...first.map(s => at[s]).filter(Boolean).map(row), ...out, ...ix.cities.filter(c => !first.includes(c[0])).map(row)]; };
  const pick = y => { S.city = y.id; S.near = !!y.near; own = true; P.track("uni_city", { city: S.city }); for (const [, p] of pickers) p.set(P.to(y.label)); if (y.uni) for (const [, b] of books) b.set("org", P.to(y.uni)); go(); show(); };
  // on a phone the stand is under the boxes: bring it into view once there is something new on it
  const show = () => { if (innerWidth < 1024) setTimeout(() => P.here().querySelector("[data-plan] .ch-2").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }), 60); };

  { let h = []; try { h = decodeURIComponent(location.hash.slice(1)).split("/"); } catch { /* not one of ours */ } if (h.length > 1 && /^[a-z-]+$/.test(h[0]) && KIND[h[1]]) { S.city = h[0]; S.idea = h[1]; S.name = h.slice(2).join("/").slice(0, 26); own = true; } }
  for (const art of document.querySelectorAll("article[data-block]")) {
    const f = art.querySelector("[data-scene]"); if (!f) continue; scenes.set(art, P.scene(f));
    pickers.set(art, P.picker(art.querySelector(".pk"), { items, first: 6, pick }));
    art.querySelectorAll("[data-idea]").forEach(r => r.addEventListener("change", () => { S.idea = r.value; own = true; P.track("uni_idea", { idea: S.idea }); draw(); }));
    const nm = art.querySelector("[data-name]"); nm.addEventListener("input", () => { S.name = nm.value.trimStart().slice(0, 26); own = true; draw(); }); nm.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { nm.blur(); show(); } });
    art.querySelector("[data-rs-link]").addEventListener("click", e => { const b = e.currentTarget, phone = matchMedia("(pointer:coarse)").matches; P.track("uni_share"); if (phone && navigator.share) navigator.share({ title: P.to(w().share(title())), url: link() }).catch(() => { /* closed without sending */ }); else P.copy(link(), b, P.to(w().copied)); });
    art.querySelector("[data-rs-save]").addEventListener("click", async e => { const b = e.currentTarget, was = b.innerHTML, x = w(), g = D && D.g[KIND[S.idea]]; if (!g) return; b.disabled = true; b.textContent = P.to(x.making); P.track("uni_picture");
      try { const blob = await P.poster({ kind: "campus-" + S.idea, name: title(), big: P.to(x.big(g.f.length, g.k, P.to(D.n[i()]))), line: P.to(x.line), foot: "placetta.com/universities", url: link() }), file = new File([blob], `${title().replace(/[^\p{L}\p{N} ._-]+/gu, "")}.png`, { type: "image/png" });
        if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] }).catch(() => { /* closed without saving */ }); else P.save(file, file.name); b.textContent = P.to(x.saved); setTimeout(() => { b.innerHTML = was; }, 1800); } catch { b.innerHTML = was; } b.disabled = false; });
    const ct = art.querySelector("[data-ct]"); ct.addEventListener("input", () => { S.teams = +ct.value; cohort(art); }); lights(art);
    art.querySelector("[data-as]").addEventListener("click", e => { const s = art.querySelector("[data-as-t]"); P.track("uni_assignment"); P.copy([s.querySelector("h3").textContent, "", ...[...s.querySelectorAll("li")].map((l, j) => `${j + 1}. ${l.textContent}`)].join("\n"), e.currentTarget, P.to(w().asCopied)); });
    art.querySelectorAll("a[data-role]").forEach(a => a.addEventListener("click", () => { books.get(art).pick(a.dataset.role); }));
    const uf = art.querySelector("form[data-uni-form]"), bk = P.book(uf, { source: "university", typed(n, v) { if (n === "org") { bk.said = v.slice(0, 60); draw(); } },
      row: (val, role) => ({ company: val("org") || null, market: own && D ? D.n[0] : null, answers: { role, teams: role === "center" ? S.teams : null, plan: own ? { city: S.city, idea: S.idea } : null } }) });
    bk.sign = P.scene(uf.querySelector("[data-book-scene]")); books.set(art, bk);
  }
  const cta = document.querySelector(".snav .cta");
  const lang = () => { if (cta) { cta.removeAttribute("data-n"); cta.textContent = P.to(w().cta); cta.href = `#ask-${P.zh() ? "zh" : "en"}`; } draw(); cohort(P.here()); if (IX) { const c = city(); if (c && !S.near) pickers.get(P.here())?.set(P.to(i() || !c[7] ? c[1 + i()] : `${c[1]}, ${c[7]}`)); } };
  lang(); P.onLang(lang); go().then(() => { lang(); setTimeout(() => scenes.get(P.here())?.ahead(Object.keys(KIND).filter(k => k !== S.idea).map(k => "campus-" + k)), 1500); });
})();
