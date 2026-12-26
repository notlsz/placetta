/* Placetta for nonprofits (site/nonprofits.html, written by scripts/seo/build.mjs from scripts/seo/nonprofits.mjs; the
   shared parts are site/places.js). A group says what it does, in which state and what it's called: the yard changes, the
   name goes up on the sign, and what starting it takes is listed with each fee and the page it was read on
   (site/data/nonprofits.json). A state whose fee hasn't been read says so and links to its office. The trip's price is
   the one /visas charges, with the nonprofit rate taken off the way the checkout takes it (src/visas/sell.ts). What a
   group picked stays in the address after the #. */
(() => {
  const P = window.plPlaces; if (!P || !document.querySelector("[data-np]")) return;
  const W = {
    en: { cta: "Ask Placetta", names: { pantry: "Neighbors' Table", thrift: "Second Shelf", rescue: "Long Walk Rescue", run: "Sunrise 5K", kids: "After the Bell", arts: "Front Yard Stage" },
      alt: { pantry: "volunteers handing out food in the yard", thrift: "a rack of clothes and a table of finds in the yard", rescue: "dogs, a cat and their volunteer in the yard", run: "runners crossing the finish line in the yard", kids: "children on a slide and a swing in the yard", arts: "a guitarist on a small stage and a painting on its easel in the yard" }, pic: x => `Illustration: a yellow community house with a red roof and a heart over the door, ${x}, and the group's name on the sign above them`,
      h: (n, s) => `To start ${n} in ${s}:`, form: "Nonprofit formation", unread: "Ask the state", mail: "Odelia fills it in. This one goes by mail.", src: "Source", site: "The state's page", copied: "Copied. Paste it in your minutes", making: "Drawing it…", saved: "Saved", big: s => `What it takes to start in ${s}`, line: "You do the good.", money: n => "$" + n.toLocaleString("en-US"),
      say: (n, c) => `Placetta's fee for ${n} ${n === 1 ? "person" : "people"} to ${c}, at the nonprofit rate. The government's own fee is on top, paid to the government.`, list: (n, s) => `Starting ${n} in ${s}`, fee: "Fee", none: "not read yet, see the state's page" },
    zh: { cta: "咨询快哉", names: { pantry: "邻里餐桌", thrift: "二手书架", rescue: "长路救助", run: "晨光五公里", kids: "放学之后", arts: "院子舞台" },
      alt: { pantry: "志愿者在院子里分发食物", thrift: "院子里摆着衣架和旧物桌", rescue: "院子里有狗、一只猫和照顾它们的志愿者", run: "跑者正在院子里冲过终点", kids: "孩子们在院子里玩滑梯和秋千", arts: "院子里的小舞台上有人弹吉他，画架上放着一幅画" }, pic: x => `示意图：红屋顶、门上有一颗心的黄色社区小屋，${x}，身后的招牌上写着机构的名字`,
      h: (n, s) => `在${s}成立${n}：`, form: "非营利公司设立", unread: "请查州政府网页", mail: "由 Odelia 填写，此项须邮寄。", src: "出处", site: "州政府网页", copied: "已复制，可粘贴到会议记录", making: "正在绘制…", saved: "已保存", big: s => `在${s}成立机构需要什么`, line: "你们做好事，我们办手续。", money: n => n.toLocaleString("en-US") + " 美元",
      say: (n, c) => `${n} 人前往${c}的快哉服务费（公益价）。政府费用另计，直接付给对方政府。`, list: (n, s) => `在${s}成立${n}`, fee: "费用", none: "尚未核实，请查州政府网页" },
  };
  const OFF = 25, w = () => W[P.zh() ? "zh" : "en"], i = () => P.zh() ? 1 : 0, S = { st: "CA", idea: "pantry", name: "", to: "kenya", n: 8 };
  let D = null, own = false; const load = async () => D || (D = (await P.json("/data/nonprofits.json")).states);
  const title = () => S.name || P.to(w().names[S.idea]), link = () => `https://www.placetta.com/nonprofits#${S.st}/${S.idea}${S.name ? "/" + encodeURIComponent(S.name) : ""}`;
  const scenes = new Map(), pickers = new Map(), books = new Map();
  const draw = () => {
    const art = P.here(), x = w(), k = i(), q = s => art.querySelector(s), sc = scenes.get(art); if (!sc) return;
    art.querySelectorAll("[data-idea]").forEach(r => { r.checked = r.value === S.idea; }); const nm = q("[data-name]"); nm.placeholder = P.to(x.names[S.idea]); if (document.activeElement !== nm) nm.value = S.name;
    sc.picture("house-" + S.idea, P.to(x.pic(x.alt[S.idea]))); sc.name(title());
    const bk = books.get(art); if (bk) { if (S.name) bk.set("org", S.name); bk.sign.picture("house-" + S.idea); bk.sign.name(bk.said || title()); }
    const s = D && D[S.st]; if (!s) return; const li = q("[data-rs]").firstElementChild, state = P.to(s.n[k]), office = P.to(s.a[k]); q("[data-rs-h]").textContent = P.to(x.h(title(), state));
    li._who = li._who || li.lastElementChild.textContent; li.querySelector("em").textContent = s.fee == null ? P.to(x.unread) : P.to(x.money(s.fee)); li.querySelector("span").innerHTML = `${P.esc(office)}. <a href="${P.esc(s.url || s.site)}" target="_blank" rel="noopener">${P.esc(P.to(s.url ? x.src : x.site))}</a>${s.note ? ` ${P.esc(P.to(s.note[k]))}${k ? "。" : "."}` : ""}`; li.lastElementChild.textContent = s.paper ? P.to(x.mail) : li._who;
    const rows = [...q("[data-rs]").children]; sc.papers(rows.slice(0, 3).map(r => [r.querySelector("b").textContent, r.querySelector("span").firstChild.textContent.replace(/[.。]\s*$/, "")]));
    if (own) try { history.replaceState(null, "", location.pathname + location.search + "#" + link().split("#")[1]); } catch { /* the address stays as it was */ }
  };
  const trip = art => { const r = art.querySelector(`[data-tr][value="${S.to}"]`), n = art.querySelector("[data-tr-p]"), x = w(); if (!r) return; r.checked = true; n.value = S.n; n.style.setProperty("--p", (S.n - 1) / 39 * 100 + "%"); const fee = +r.dataset.fee, now = Math.round(fee * (100 - OFF) / 100) * S.n;
    art.querySelector("[data-tr-n]").textContent = S.n; art.querySelector("[data-tr-now]").textContent = P.to(x.money(now)); art.querySelector("[data-tr-was]").textContent = P.to(x.money(fee * S.n)); art.querySelector("[data-tr-say]").textContent = P.to(x.say(S.n, r.parentElement.querySelector("b").textContent)); art.querySelector("[data-tr-go]").href = "/visas/" + S.to; };
  const show = () => { if (innerWidth < 1024) setTimeout(() => P.here().querySelector("[data-plan] .ch-2").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }), 60); };
  const items = async () => { const d = await load(), k = i(); return Object.entries(d).map(([st, s]) => ({ id: st, t: s.n[k], label: s.n[k], s: "", n: s.fee == null ? "" : w().money(s.fee), k: [s.n[0], s.n[1], st].join("|"), r: ["CA", "NY", "TX", "WA", "GA", "PA"].indexOf(st) })).sort((a, b) => (a.r < 0 ? 99 : a.r) - (b.r < 0 ? 99 : b.r)); };
  const pick = y => { S.st = y.id; own = true; P.track("np_state", { state: S.st }); for (const [, p] of pickers) p.set(P.to(y.label)); draw(); show(); };

  { let h = []; try { h = decodeURIComponent(location.hash.slice(1)).split("/"); } catch { /* not one of ours */ } if (h.length > 1 && /^[A-Z]{2}$/.test(h[0]) && W.en.names[h[1]]) { S.st = h[0]; S.idea = h[1]; S.name = h.slice(2).join("/").slice(0, 26); own = true; } }
  for (const art of document.querySelectorAll("article[data-block]")) {
    const f = art.querySelector("[data-scene]"); if (!f) continue; scenes.set(art, P.scene(f)); pickers.set(art, P.picker(art.querySelector(".pk"), { items, first: 6, pick }));
    art.querySelectorAll("[data-idea]").forEach(r => r.addEventListener("change", () => { S.idea = r.value; own = true; P.track("np_idea", { idea: S.idea }); draw(); }));
    const nm = art.querySelector("[data-name]"); nm.addEventListener("input", () => { S.name = nm.value.trimStart().slice(0, 26); own = true; draw(); }); nm.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { nm.blur(); show(); } });
    art.querySelector("[data-rs-copy]").addEventListener("click", e => { const s = D && D[S.st], x = w(); P.track("np_copy"); P.copy([P.to(x.list(title(), s ? s.n[i()] : "")), "", ...[...art.querySelector("[data-rs]").children].map((r, j) => `${j + 1}. ${r.querySelector("b").textContent}\n   ${r.querySelector("span").firstChild.textContent.trim()} ${P.to(x.fee)}: ${r.querySelector("em").textContent}. ${r.lastElementChild.textContent}\n   ${r.querySelector("a").href}`), "", link()].join("\n"), e.currentTarget, P.to(x.copied)); });
    art.querySelector("[data-rs-save]").addEventListener("click", async e => { const b = e.currentTarget, was = b.innerHTML, x = w(), s = D && D[S.st]; if (!s) return; b.disabled = true; b.textContent = P.to(x.making); P.track("np_picture");
      try { const blob = await P.poster({ kind: "house-" + S.idea, name: title(), big: P.to(x.big(s.n[i()])), line: P.to(x.line), foot: "placetta.com/nonprofits", url: link() }), file = new File([blob], `${title().replace(/[^\p{L}\p{N} ._-]+/gu, "")}.png`, { type: "image/png" });
        if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] }).catch(() => { /* closed without saving */ }); else P.save(file, file.name); b.textContent = P.to(x.saved); setTimeout(() => { b.innerHTML = was; }, 1800); } catch { b.innerHTML = was; } b.disabled = false; });
    art.querySelectorAll("[data-tr]").forEach(r => r.addEventListener("change", () => { S.to = r.value; trip(art); })); art.querySelector("[data-tr-p]").addEventListener("input", e => { S.n = +e.target.value; trip(art); });
    const nf = art.querySelector("form[data-np-form]"), bk = P.book(nf, { source: "nonprofit", typed(n, v) { if (n === "org") { bk.said = v.slice(0, 60); draw(); } },
      row: (val, role) => ({ company: val("org") || null, market: own && D ? D[S.st].n[0] : null, answers: { role, plan: own ? { state: S.st, idea: S.idea } : null } }) });
    bk.sign = P.scene(nf.querySelector("[data-book-scene]")); books.set(art, bk);
  }
  const cta = document.querySelector(".snav .cta");
  const lang = () => { if (cta) { cta.removeAttribute("data-n"); cta.textContent = P.to(w().cta); cta.href = `#ask-${P.zh() ? "zh" : "en"}`; } draw(); trip(P.here()); if (D) pickers.get(P.here())?.set(P.to(D[S.st].n[i()])); };
  lang(); P.onLang(lang); load().then(() => { lang(); setTimeout(() => scenes.get(P.here())?.ahead(Object.keys(W.en.names).filter(k => k !== S.idea).map(k => "house-" + k)), 1500); }).catch(() => { /* the page as it was written stands */ });
})();
