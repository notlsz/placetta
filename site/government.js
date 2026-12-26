/* Placetta for government (site/government.html, written by scripts/seo/build.mjs; the shared parts, the book at the end among them, are site/places.js).
   A buyer finds their office, sees which of its own pages have been read and the sentence taken from each, and leaves
   with a written quote: a PDF made on their machine (site/quote-pdf.js) at the two prices the page publishes. The offices
   and the sentences are the wall's (/guides/offices, scripts/build-guides.mts), so the page shows nothing that
   isn't on file, and an office that isn't there is told so. A request is one row (public.plan_requests, "government"). */
(() => {
  const P = window.plPlaces; if (!P) return;
  const W = {
    en: { cta: "Get a quote", center: "Permit Center", pages: n => `${n} page${n === 1 ? "" : "s"} read`, own: "Use this name", state: "State agencies",
      read: (n, x) => `<b>We've already read ${n} of ${x}'s ${n === 1 ? "pages" : "own pages"}.</b>`, see: "See what they say", none: x => `<b>${x}, we'd start by reading your pages.</b> Every checklist, form and fee page for one permit type, in the first two weeks.`,
      btn: x => x.length > 15 ? "Get the quote" : `Get ${x}'s quote`, cap: x => `Shown: ${x}, from its public pages. Placetta isn't affiliated with it.`, cap0: x => `Shown: ${x}. Placetta isn't affiliated with it.`,
      h: x => `${x}'s own pages, already read.`, h0: x => `${x}'s own pages come first.`, sub: "Odelia answers applicants from these, word for word, and links every answer to the page it came from.", sub0: "We haven't read them yet. In the first two weeks we read every checklist, form and fee page you publish for one permit type, and Odelia answers applicants from those alone.",
      day: d => `Read ${d} on`, more: n => `Show ${n} more`, sent: r => `Quote ${r} is in your downloads.`, again: "Download it again", open: "Open it here", kept: "We couldn't keep your address, but the quote is yours. Write to support@placetta.com and we'll pick it up from there.", fail: "The quote didn't open. Write to support@placetta.com and we'll send it.",
      money: n => "$" + Math.round(n).toLocaleString("en-US"), year: "a year", say: (r, h) => `Your team reads ${r.toLocaleString("en-US")} files twice a year. That is ${h.toLocaleString("en-US")} hours.`,
      pays: (n, r) => `The 90-day pilot pays for itself once ${n.toLocaleString("en-US")} files don't come back. ${r.toLocaleString("en-US")} come back to you in 90 days.`, small: (n, r) => `The 90-day pilot would pay for itself after ${n.toLocaleString("en-US")} files that don't come back, and ${r.toLocaleString("en-US")} come back to you in 90 days. At that size, start with the $2,500 page review.` },
    zh: { cta: "获取报价", center: "许可中心", pages: n => `已读 ${n} 页`, own: "使用这个名称", state: "州级机构",
      read: (n, x) => `<b>${x}的网页，我们已经读过 ${n} 页。</b>`, see: "看看上面怎么写", none: x => `<b>${x}：我们会先读您的网页。</b>前两周内读完一种许可类型的每一份清单、表格和收费页面。`,
      btn: () => "获取书面报价", cap: x => `图中为${x}，内容来自其公开网页。快哉与其并无隶属关系。`, cap0: x => `图中为${x}。快哉与其并无隶属关系。`,
      h: x => `${x}自己的网页，我们已经读过。`, h0: x => `从${x}自己的网页开始。`, sub: "Odelia 依据这些网页逐字回答申请人，每个回答都链接到出处。", sub0: "这些网页我们还没有读。前两周内，我们会读完您为一种许可类型公布的每一份清单、表格和收费页面，Odelia 只依据它们回答申请人。",
      day: d => `${d}读自`, more: n => `再显示 ${n} 项`, sent: r => `报价单 ${r} 已保存到您的下载文件夹。`, again: "再次下载", open: "在此打开", kept: "未能保存您的邮箱，但报价单已经归您。请发邮件至 support@placetta.com，我们接着办。", fail: "报价单未能打开。请发邮件至 support@placetta.com，我们会发给您。",
      money: n => Math.round(n).toLocaleString("en-US") + " 美元", year: "每年", say: (r, h) => `您的团队每年有 ${r.toLocaleString("en-US")} 份材料要读两遍，合 ${h.toLocaleString("en-US")} 小时。`,
      pays: (n, r) => `只要少退回 ${n.toLocaleString("en-US")} 份材料，90 天试点就已回本。90 天内退回到您手上的有 ${r.toLocaleString("en-US")} 份。`, small: (n, r) => `要少退回 ${n.toLocaleString("en-US")} 份材料，90 天试点才能回本，而 90 天内退回到您手上的有 ${r.toLocaleString("en-US")} 份。按这个规模，建议先做 2,500 美元的页面审查。` },
  };
  const w = () => W[P.zh() ? "zh" : "en"], i = () => P.zh() ? 1 : 0, S = { id: "san-jose-ca", free: "", picked: false, kind: "pilot", all: false, moved: false, email: "" };
  let O = null, ST = null; const load = async () => O || (O = await P.json("/guides/offices/local.json"));

  /* the office in hand: its name in the page's language, its state, what has been read of it */
  const office = () => { if (S.free) return { t: S.free, en: S.free, rows: [] }; const p = O && O.places.find(x => x[0] === S.id); if (!p) return { t: P.to(["San Jose", "圣何塞"][i()]), en: "San Jose, California", rows: null };
    return { t: P.to(p[1 + i()]), en: p[4] === "state" ? p[1] : `${p[1]}, ${O.states[p[3]][0]}`, st: P.to(O.states[p[3]][i()]), state: p[4] === "state", rows: p[4] === "state" ? (ST ? ST.rows[p[0]] || [] : null) : O.rows[p[0]] || [], n: p[5] }; };
  // the address a buyer there writes from is most often the one its pages are on
  const mailAt = rows => { const n = {}; (rows || []).forEach(r => { const h = new URL(r[7]).host.split(".").slice(-2).join("."); if (/\.(gov|us|org|com)$/.test(h)) n[h] = (n[h] || 0) + 1; }); const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0]; return best && /\.(gov|us)$/.test(best[0]) ? "you@" + best[0] : "you@city.gov"; };

  const scenes = new Map(), pickers = new Map(), books = new Map();
  // the flag over the building is the country's that the office is in: an office on file is American, and a name typed is read once it has rested
  const flown = (sc, typed) => { clearTimeout(sc._f); if (!typed || O && O.places.some(p => P.flat(p[1]) === P.flat(typed))) { sc.flag("us"); return; } sc._f = setTimeout(async () => { const said = typed, cc = await P.countryOf(said); if ((S.free === said || [...books.values()].some(b => b.said === said))) sc.flag(cc); }, 260); };
  const draw = () => {
    const art = P.here(), x = w(), o = office(), k = i(), q = s => art.querySelector(s); if (!q("[data-of]")) return;
    const sc = scenes.get(art); if (sc) { sc.name(o.t, S.free ? "" : P.to(x.center)); if (o.rows && o.rows.length) sc.papers(o.rows.slice(0, 4).map(r => [P.to(r[k]), P.to(r[2 + k])])); else if (S.free) sc.papers([]); }
    if (sc) flown(sc, S.free);
    q("[data-cap]").textContent = P.to((S.free ? x.cap0 : x.cap)(o.t));
    const bk = books.get(art); if (bk) { if (S.picked) bk.set("agency", o.t); bk.sign.name(bk.said || o.t, bk.said || S.free ? "" : P.to(x.center)); flown(bk.sign, bk.said || S.free); }
    if (S.picked) { q("[data-of]").classList.add("on"); q("[data-read]").innerHTML = P.to(S.free ? x.none(P.esc(o.t)) : x.read(o.n, P.esc(o.t)) + ` <a href="#pages-${k ? "zh" : "en"}">${x.see}</a>`);
      const f = q("[data-gov-quick]"); f.elements.email.placeholder = mailAt(o.rows); f.querySelector("button").textContent = P.to(x.btn(o.t)); }
    // what is on file, a sheet a page
    q("[data-pg-h]").textContent = P.to((S.free ? x.h0 : x.h)(o.t)); q("[data-pg-sub]").textContent = P.to(S.free ? x.sub0 : x.sub);
    if (o.rows) { const list = q("[data-pg]"), most = innerWidth < 640 ? 3 : 6, cut = S.all ? o.rows : o.rows.slice(0, most), key = [S.id, S.free, k, cut.length, document.documentElement.lang].join(); if (list._k !== key) { list._k = key; list.classList.toggle("all", S.all);
        list.innerHTML = cut.map(r => `<li><b>${P.esc(P.to(r[k]))}</b><span>${P.esc(P.to(r[2 + k]))}</span><q lang="en" translate="no" data-no-hant>${P.esc(r[6])}</q><p>${P.esc(P.to(x.day(P.day(r[8]))))} <a href="${P.esc(r[7])}" target="_blank" rel="noopener">${P.esc(new URL(r[7]).host.replace(/^www\./, ""))}</a></p></li>`).join("");
        const m = q("[data-pg-more]"); m.hidden = o.rows.length <= cut.length; m.textContent = P.to(x.more(o.rows.length - cut.length)); } }
    // the quote, as it will print
    q("[data-qt-for]").textContent = o.en; const K = KINDS[S.kind]; q("[data-qt-rows]").innerHTML = [[K.item[k], K.total], ...K.due.map(d => [d[1 + k], d[0]])].map(([a, b]) => `<dt>${P.esc(P.to(a))}</dt><dd>${b}</dd>`).join("");
    q("[data-qt-get]").innerHTML = K.get[k].map(t => `<li>${OK}<span>${P.esc(P.to(t))}</span></li>`).join(""); art.querySelectorAll("input[data-kind]").forEach(r => { r.checked = r.value === S.kind; });
  };
  const OK = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* the two things that can be bought today, as the page publishes them (scripts/seo-test.mjs checks the figures agree) */
  const KINDS = {
    pilot: { item: ["90-day pilot, one permit type", "90 天试点，一种许可类型"], total: "$9,500.00", due: [["$4,750.00", "Due at kickoff", "启动时支付"], ["$4,750.00", "Due at day 90, only if returned applications fall below your baseline", "第 90 天，仅在退件低于您的基线时支付"]],
      get: [["Applicants check their files against your checklists before they submit", "Answers for applicants in English or Chinese, each citing your page", "A report every Monday: what applicants missed, and why"], ["申请人在提交前对照您的清单自查材料", "用英文或中文解答申请人，每个回答都注明出自您的网页", "每周一一份报告：申请人缺了什么、为什么"]],
      parts: [["What you get", ["Applicants check their files against your published checklists, forms and fees before they submit.", "Answers for applicants, day or night, in English or Chinese, each one citing your page.", "A report every Monday: what applicants missed that week, and why.", "A review of every checklist, form and fee page you publish for the permit type."]],
        ["How it runs", ["Weeks 1 and 2: set up from the pages you already publish. Nothing to install, and no access to your permitting system.", "The next 90 days: your reviewers make every decision. About an hour of your team's time a week.", "Day 90: returned applications compared with your baseline, from your own records. The pilot ends, and nothing renews on its own."]],
        ["If Odelia falls short", ["We fund your usage with service credits until she delivers what you paid for, up to $1,000,000. What counts as falling short is written into the agreement. Credits pay for Placetta's services; they aren't cash."]]] },
    review: { item: ["Page review, one permit type", "页面审查，一种许可类型"], total: "$2,500.00", due: [["$2,500.00", "One payment, by purchasing card or invoice", "一次付清，可用采购卡或发票付款"]],
      get: [["Every checklist, form and fee page you publish for the permit type, read", "Where two of your own pages disagree, shown side by side", "A written report your team keeps"], ["通读您为该许可类型公布的每一份清单、表格和收费页面", "并列指出您自己的哪两个页面相互矛盾", "一份您团队留存的书面报告"]],
      parts: [["What you get", ["Every checklist, form and fee page you publish for one permit type, read against each other.", "Where they disagree, with both sentences and both links.", "A written report your team keeps."]], ["How it runs", ["Two weeks. We work from the pages you already publish: nothing to install, and no access to your permitting system.", "What we need from you: links to your checklists and forms.", "Nothing renews on its own."]]] },
  };

  /* what second reads cost: the visitor's own four numbers, and one line of arithmetic */
  const nums = art => Object.fromEntries([...art.querySelectorAll("[data-n]")].map(r => [r.dataset.n, +r.value]));
  const sums = n => { const back = n.apps * n.back / 100, files = Math.round(back * 12), hours = Math.round(files * n.mins / 60); return { files, hours, cost: files * n.mins / 60 * n.rate, even: Math.ceil(9500 / (n.mins / 60 * n.rate)), in90: Math.round(back * 3) }; };
  const SHEETS = 74, count = art => {
    const n = nums(art), s = sums(n), x = w(), q = k => art.querySelector(k); if (!q("[data-n]")) return;
    art.querySelectorAll("[data-n]").forEach(r => { r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%"); const v = r.dataset.n, t = v === "back" ? r.value + "%" : v === "rate" ? x.money(+r.value) : v === "mins" ? r.value : (+r.value).toLocaleString("en-US"); q(`output[data-o="${v}"]`).textContent = P.to(t); r.setAttribute("aria-valuetext", t); });
    q("[data-nu-big]").textContent = P.to(x.money(s.cost)); q("[data-nu-say]").textContent = P.to(x.say(s.files, s.hours)); q("[data-nu-note]").textContent = P.to((s.even > s.in90 ? x.small : x.pays)(s.even, s.in90));
    // the pile: every sheet in it is a tenth of a day's returns, and the pink ones are read twice
    const pile = q("[data-pile]"); if (!pile.children.length) pile.innerHTML = Array.from({ length: SHEETS }, (_, j) => { const r = Math.sin(j * 12.9898) * 43758.5453, u = r - Math.floor(r); return `<i style="bottom:${(j * 3.55).toFixed(1)}px;transform:translateX(${((u - .5) * 13).toFixed(1)}px) rotate(${((u - .5) * 5).toFixed(1)}deg)"></i>`; }).join("");
    const many = Math.max(2, Math.min(SHEETS, Math.round(Math.sqrt(n.apps * 12 / 26) * 5.4))), red = Math.round(many * n.back / 100); [...pile.children].forEach((e, j) => { e.classList.toggle("off", j >= many); e.classList.toggle("r", j < many && j >= many - red); });
  };

  /* the quote: made here, kept as one row, saved to the visitor's machine */
  const ref = () => { const d = new Date(), a = "23456789ABCDEFGHJKMNPQRSTUVWXYZ", r = crypto.getRandomValues(new Uint8Array(4)); return [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map(v => String(v).padStart(2, "0")).join("") + "-" + [...r].map(v => a[v % a.length]).join(""); };
  const pdf = async (no, email) => { await P.script("/quote-pdf.js"); const o = office(), K = KINDS[S.kind], n = nums(P.here()), s = sums(n), day = d => "Read " + new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
    return window.plQuotePdf({ ref: "Quote " + no, date: new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }), name: o.en, email, item: K.item[0], total: K.total, due: K.due.map(d => [d[1], d[0]]), parts: K.parts, home: "www.placetta.com/government", vendor: "Placetta Inc., 9 W 57th St, Fl 48, New York, NY 10019, United States",
      terms: ["Prices as published at placetta.com/government on the date above. Pay by purchasing card or invoice. This quote isn't an agreement: work starts once both sides have signed one.", "For a W-9, your vendor forms or a security questionnaire, write to support@placetta.com."],
      words: { quote: "Quote", for: "Prepared for", read: "Already read", readNote: `Public pages, read by Placetta. ${S.free ? "The office" : o.en.split(",")[0]} hasn't reviewed or endorsed this quote.`, more: "And {n} more." },
      sums: S.moved ? { h: "Your numbers", rows: [["Applications a month", n.apps.toLocaleString("en-US")], ["Come back incomplete", n.back + "%"], ["Minutes to read one again", String(n.mins)], ["Cost of a staff hour", "$" + n.rate], ["Read twice, a year", `${s.hours.toLocaleString("en-US")} hours, $${Math.round(s.cost).toLocaleString("en-US")}`]], note: "Your own estimate, from the four numbers you set on the page. It isn't a benchmark." } : null,
      rows: (o.rows || []).map(r => [r[0], r[2], day(r[8]), r[7]]) }); };
  const quote = async (email, say, btn) => {
    const no = ref(), o = office(), file = `Placetta quote ${no}.pdf`; let blob, here = "", kept = true; btn.disabled = true;
    try { blob = await pdf(no, email); here = P.save(blob, file); } catch { say(P.esc(P.to(w().fail)), true); btn.disabled = false; return; }
    if (email && S.sent !== email + S.id + S.free + S.kind) try { await P.send({ source: "government", industry: "government", email, company: o.en, market: o.en, answers: { quick: true, quote: no, kind: S.kind, office: S.free ? null : S.id, numbers: S.moved ? nums(P.here()) : null } }); S.sent = email + S.id + S.free + S.kind; } catch { kept = false; }
    P.track("gov_quote", { office: S.free ? "other" : S.id, kind: S.kind }); btn.disabled = false;
    // an app's own browser may keep no downloads: the same quote opens on the screen
    say(`${P.esc(P.to(w().sent(no)))} <a class="of-again" href="${here}" target="_blank" rel="noopener">${P.to(w().open)}</a> <button type="button" class="of-again" data-again>${P.to(w().again)}</button>${kept ? "" : `<br>${P.esc(P.to(w().kept))}`}`, false, () => P.save(blob, file));
  };
  const saying = st => (html, bad, again) => { st.innerHTML = html; st.classList.toggle("bad", !!bad); const b = st.querySelector("[data-again]"); if (b) b.onclick = again; };

  const pick = async y => { S.picked = true; S.all = false; if (y.free) { S.free = y.t.slice(0, 60); S.id = ""; } else { S.free = ""; S.id = y.id; const p = O.places.find(x => x[0] === y.id); if (p[4] === "state" && !ST) ST = await P.json("/guides/offices/states.json").catch(() => null); }
    P.track("gov_office", { office: S.free ? "other" : S.id }); draw(); for (const [, p] of pickers) p.set(S.free || P.to(y.label));
    // on a phone the building is under the box: both are brought into view, so the name is seen going up on the sign
    if (innerWidth < 1024) { const o = P.here().querySelector("[data-of]"); setTimeout(() => o.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }), 60); } };
  const items = async () => { await load(); const k = i(), x = w(), big = ["new-york-city-ny", "san-francisco-ca", "chicago-il", "austin-tx", "king-county-wa", "boston-ma"];
    return O.places.map(p => { const st = O.states[p[3]], state = p[4] === "state", name = p[1 + k]; return { id: p[0], t: name, label: state ? name : k ? `${st[1]}${name}` : `${name}, ${st[0]}`, s: state ? x.state : st[k], n: x.pages(p[5]), k: [p[1], p[2], st[0], st[1], p[3], state ? "state" : "", p[0] === "new-york-city-ny" ? "nyc|new york" : "", p[0] === "city-of-los-angeles-ca" ? "la|los angeles" : "", p[0] === "city-of-las-vegas-nv" ? "las vegas" : ""].join("|"), r: big.indexOf(p[0]) }; })
      .sort((a, b) => (a.r < 0 ? 99 : a.r) - (b.r < 0 ? 99 : b.r)); };

  for (const art of document.querySelectorAll("article[data-block]")) {
    const of = art.querySelector("[data-of]"); if (!of) continue;
    scenes.set(art, P.scene(art.querySelector("[data-scene]")));
    const pk = P.picker(of.querySelector(".pk"), { items, first: 6, free: t => ({ free: true, t, s: w().own, label: t }), pick }); pickers.set(art, pk);
    of.querySelector(".pk input").addEventListener("pointerdown", () => { load().catch(() => { /* asked for again on the press */ }); }, { once: true });
    of.querySelectorAll("[data-try]").forEach(b => b.addEventListener("click", async () => { const y = (await items()).find(z => z.id === b.dataset.try); if (y) pk.take(y); }));
    // the hero's box: a work address, and the quote is on its way to the downloads
    const f = art.querySelector("[data-gov-quick]"), st = f.querySelector(".gv-status"), say = saying(st);
    f.addEventListener("submit", e => { e.preventDefault(); f.classList.add("tried"); const email = String(f.elements.email.value || "").trim().slice(0, 300); if (!f.checkValidity() || !email) { say(P.esc(P.to(f.dataset.bad)), true); f.elements.email.focus(); return; }
      S.email = email; for (const [, k] of books) { k.set("email", email); if (S.picked) k.set("agency", office().t); } quote(email, say, f.querySelector("button")); });
    // the same quote from the paper itself
    const bs = art.querySelector("[data-qt-say]"), b = art.querySelector("[data-qt-get-it]"); b.addEventListener("click", () => quote(S.email, saying(bs), b));
    art.querySelectorAll("input[data-kind]").forEach(r => r.addEventListener("change", () => { S.kind = r.value; draw(); }));
    art.querySelector("[data-pg-more]").addEventListener("click", () => { S.all = true; draw(); });
    art.querySelectorAll("[data-n]").forEach(r => r.addEventListener("input", () => { S.moved = true; document.querySelectorAll(`[data-n="${r.dataset.n}"]`).forEach(o => { o.value = r.value; }); count(art); }));
    // the last part is a letter: the office beside it is theirs, and the sign says what they type
    const gf = art.querySelector("form[data-gov-form]"), bk = P.book(gf, { source: "government", typed(n, v) { if (n === "agency") { bk.said = v.slice(0, 60); draw(); } },
      row: (val, ask) => ({ company: val("agency") || null, market: S.picked ? office().en : null, answers: { ask, note: ask === "question" ? val("note") || null : null, office: S.free ? S.free : S.picked ? S.id : null } }) });
    bk.sign = P.scene(gf.querySelector("[data-book-scene]")); books.set(art, bk);
    // the pages list is fetched when it is about to be seen, never while the page opens
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load().then(draw).catch(() => { /* the four on the page stand */ }); } }, { rootMargin: "900px" }); io.observe(art.querySelector("[data-pg]"));
    // the three pictures: the missing line is added on a press, and the file is whole
    const fix = art.querySelector("[data-fix]"); if (fix) fix.addEventListener("click", () => { const fig = fix.closest("figure"), on = fig.classList.toggle("fixed"); fix.setAttribute("aria-pressed", String(on)); });
  }
  // the site's header button opens a business owner's plan; here it goes to the quote, in the page's language
  const cta = document.querySelector(".snav .cta");
  const lang = () => { const art = P.here(); if (cta) { cta.removeAttribute("data-n"); cta.textContent = P.to(w().cta); cta.href = `#quote-${P.zh() ? "zh" : "en"}`; } draw(); count(art);
    const pk = pickers.get(art); if (pk && S.picked) { const p = O && O.places.find(x => x[0] === S.id); pk.set(S.free || (p ? P.to(p[4] === "state" ? p[1 + i()] : i() ? O.states[p[3]][1] + p[2] : `${p[1]}, ${O.states[p[3]][0]}`) : "")); } };
  lang(); P.onLang(lang);
})();
