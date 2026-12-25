/* "Where can we go?" on /visas and /together (docs/VISAS.md, "Where can we all go?"): the travelers, the globe that turns
   green where they can go, the row of places, the card of one place, and the link that lets friends add themselves.

   What a color means is site/visas.js's WAY, the one rule the answer, the price and the checkout come from, so the globe
   never says what the page under it wouldn't. For several people a place is what the one with the most to do needs.

   The link: placetta.com/together#<ten letters>. Everyone who opens it may add a passport and mark places. Kept in
   Supabase (public.visa_groups, one function): the passports' country codes and the places marked, no name, no account,
   no address. The id and this person's own key are made here, so the share sheet opens at once and never waits for a
   server. The link carries the passports as well (#k3v9x2m7qa.US.CN), so it opens where the server can't be reached. */
(() => {
  const roots = [...document.querySelectorAll("[data-world]")], V = window.vzVisa;
  if (!V || !roots.length || !window.plGlobe) return;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const FACES = "fox rabbit koala frog cat penguin hamster lion octopus panda unicorn tiger".split(" "), MOST = FACES.length;
  const face = i => "/img/friends/" + FACES[i % MOST] + ".webp";
  const calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const PAGE = "https://www.placetta.com/together";
  const RPC = "https://esquxzcfsylffuijvzec.supabase.co/rest/v1/rpc/visa_group", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";

  /* Keys are quoted so the catalog of the site's English (scripts/i18n-catalog.mjs) reads them for the other languages. */
  const WORDS = {
    en: {
      "you": "You",
      "friend": "Friend",
      "add": "Add a friend",
      "whose": "Your friend's passport",
      "mine": "Your passport",
      "change": "Change your passport",
      "drop": "Remove this passport",
      "has_i": "I have a visa",
      "has": "Has a visa",
      "has_n": "{n} visas",
      "has_me": "Visas already in your passport",
      "has_l": "Visas already in this passport",
      "has_p": "A valid visa opens its own country, and the places that accept it.",
      "has_o": "places",
      "has_o1": "place",
      "has_go": "See {n} places",
      "full": "Twelve people is the most one trip holds.",
      "free": "No visa",
      "easy": "Online or on arrival",
      "first": "Visa first",
      "want": "Picked",
      "free_1": "places you can enter with no visa",
      "free_1h": "places you can enter with no other visa",
      "easy_1": "places where you get it online or on arrival",
      "first_1": "places that ask you for a visa first",
      "free_n": "places where none of you needs a visa",
      "free_nh": "places where none of you needs another visa",
      "easy_n": "places where everyone gets it online or on arrival",
      "first_n": "places where someone needs a visa first",
      "want_n": "places picked so far",
      "rest": "{n} more have no settled record yet. Pick one and Odelia reads its rule.",
      "shut_1": "Not open to this passport: {n}.",
      "shut_n": "Not open to one of you: {n}.",
      "globe": "A globe. {n} places in green need no visa. The list under it says the same.",
      "invite": "Invite friends",
      "invite_t": "Where can we all go? Add your passport:",
      "pic": "Save the picture",
      "copy": "Copy the link",
      "copied": "Link copied",
      "send": "Send the link",
      "dlg": "Send it to your friends",
      "dlg_p": "Everyone who opens the link adds their own passport and marks where they want to go. No account, no names.",
      "making": "Drawing your picture",
      "hold": "Press and hold the picture to save it.",
      "come": "A friend is planning a trip with you",
      "come_p": "Add your passport to see where all of you can go.",
      "join": "Add me",
      "gone": "This link has ended. Start a new trip here.",
      "off": "That didn't go through. Try again.",
      "heart": "I want to go here",
      "hearts": "{n} want to go",
      "all_want": "Everyone wants to go",
      "rule": "See the rule",
      "ready": "Get my visa ready",
      "ask": "Have Odelia read it",
      "close": "Close",
      "every": "See all {n}",
      "less": "Show fewer",
      "p_1": "Where my passport can go",
      "p_n": "Where can we all go?",
      "p_free_1": "places with no visa",
      "p_free_1h": "places with no other visa",
      "p_free_n": "places where none of us needs a visa",
      "p_free_nh": "places where none of us needs another visa",
      "p_scan": "Scan to add your passport",
      "spin": "Spin the globe",
      "again": "Spin again",
      "landed": "The globe stopped here.",
      "life": { "whale": "No passport. Goes everywhere.", "boat": "Taking the long way round.", "turtle": "In no hurry at all.", "dolphin": "Already at the beach.", "penguin": "Always overdressed.", "bear": "Finds everywhere else too warm." },
    },
    zh: {
      "you": "你",
      "friend": "朋友",
      "add": "加上朋友",
      "whose": "朋友的护照",
      "mine": "你的护照",
      "change": "更换你的护照",
      "drop": "移除这本护照",
      "has_i": "我有签证",
      "has": "有签证",
      "has_n": "{n} 张签证",
      "has_me": "你的护照里已有的签证",
      "has_l": "这本护照里已有的签证",
      "has_p": "有效签证除了去签发国，还能去承认它的地方。",
      "has_o": "个地方",
      "has_o1": "个地方",
      "has_go": "查看 {n} 个地方",
      "full": "一次旅行最多 12 个人。",
      "free": "免签",
      "easy": "在线或落地办理",
      "first": "先办签证",
      "want": "想去的",
      "free_1": "个地方，你免签就能去",
      "free_1h": "个地方，你不用再办签证",
      "easy_1": "个地方，你在线或落地就能办",
      "first_1": "个地方，你需要先办签证",
      "free_n": "个地方，你们都免签",
      "free_nh": "个地方，你们都不用再办签证",
      "easy_n": "个地方，大家在线或落地就能办",
      "first_n": "个地方，有人需要先办签证",
      "want_n": "个想去的地方",
      "rest": "另有 {n} 个地方的规定尚无定论，选中后由 Odelia 查阅。",
      "shut_1": "不接受这本护照入境的地方：{n} 个。",
      "shut_n": "不接受你们其中一位入境的地方：{n} 个。",
      "globe": "地球仪，绿色的 {n} 个地方免签，下方列表内容相同。",
      "invite": "邀请朋友",
      "invite_t": "我们能一起去哪？点开加上你的护照：",
      "pic": "保存图片",
      "copy": "复制链接",
      "copied": "链接已复制",
      "send": "发送链接",
      "dlg": "发给你的朋友",
      "dlg_p": "打开链接的人各自加上护照，标出想去的地方。不用注册，也不用填姓名。",
      "making": "正在生成图片",
      "hold": "长按图片即可保存。",
      "come": "朋友想和你一起旅行",
      "come_p": "加上你的护照，看看大家都能去哪。",
      "join": "加入",
      "gone": "这个链接已失效，在这里重新开始吧。",
      "off": "没有发送成功，请再试一次。",
      "heart": "我想去这里",
      "hearts": "{n} 人想去",
      "all_want": "大家都想去",
      "rule": "查看规定",
      "ready": "准备我的签证",
      "ask": "请 Odelia 查阅",
      "close": "关闭",
      "every": "查看全部 {n} 个",
      "less": "收起",
      "p_1": "我的护照能去哪",
      "p_n": "我们能一起去哪？",
      "p_free_1": "个地方免签",
      "p_free_1h": "个地方不用再办签证",
      "p_free_n": "个地方，我们都免签",
      "p_free_nh": "个地方，我们都不用再办签证",
      "p_scan": "扫码加上你的护照",
      "spin": "转一转",
      "again": "再转一次",
      "landed": "地球仪停在了这里。",
      "life": { "whale": "没有护照，哪儿都能去。", "boat": "慢慢开，绕远路。", "turtle": "一点也不着急。", "dolphin": "已经在海边了。", "penguin": "永远穿得这么正式。", "bear": "去哪儿都嫌热。" },
    },
  };
  const W = r => WORDS[+r.dataset.l ? "zh" : "en"], L = r => +r.dataset.l;
  const RANK = { home: 0, free: 1, easy: 2, open: 3, first: 4, no: 5 }, KINDS = ["free", "easy", "first"];
  const TINTS = ["#F6E7E1", "#E4EDDF", "#ECE8F3", "#DFEEEA", "#F3EBDA", "#DEE9F4", "#F5E9D8", "#F8E8DA"];
  const BIG = { JP: "d-jp", VN: "d-vn", FR: "d-fr", US: "d-us", TR: "d-tr", ID: "d-id", EG: "d-eg", IN: "d-in" };

  /* one trip, shown in both languages' articles */
  const S = { people: [], kind: "free", at: null, id: "", me: "", seat: null, invited: false, ticked: null, all: false, codes: [], names: {}, ways: {}, group: {}, near: false };
  const kept = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* private window: nothing is kept */ } return null; };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));
  const tenLetters = () => [...crypto.getRandomValues(new Uint8Array(10))].map(x => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("");
  const me = () => S.people.find(p => p.mine), passports = () => S.people.map(p => p.cc);
  const isPassport = c => !!c && !!V.passport(c);
  // a passport with a visa in it opens more than the passport alone (site/visas.js HELD): "CN" and "CN-US-SCH" are kept apart, as a link writes them
  const keyOf = p => p.cc + (p.has || ""), forget = cc => { for (const k of Object.keys(S.ways)) if (k.split("-")[0] === cc) delete S.ways[k]; };

  /* what everyone needs, place by place: the one with the most to do decides */
  function work() {
    for (const p of S.people) { const q = keyOf(p); if (!S.ways[q]) { const o = (S.ways[q] = {}); for (const c of S.codes) o[c] = V.way(c, p.cc, p.has); } }
    const ws = S.people.map(p => S.ways[keyOf(p)]); S.group = {};
    for (const c of S.codes) { let k = "home"; for (const w of ws) if (RANK[w[c].k] > RANK[k]) k = w[c].k; S.group[c] = ws.length ? k : "open"; }
  }
  /* what Odelia has read since for a passport on this trip: where it settles a place, the globe turns there too */
  const heard = new Set();
  function hearOf() {
    for (const cc of new Set(passports())) if (!heard.has(cc)) { heard.add(cc); V.learn(cc).then(any => { if (any) { forget(cc); if (passports().includes(cc)) { work(); soft(); } } }); }
  }
  const wants = c => S.people.filter(p => (p.wants || []).includes(c));
  const of = k => (k === "want" ? S.codes.filter(c => wants(c).length).sort((a, b) => wants(b).length - wants(a).length) : S.codes.filter(c => S.group[c] === k));
  const nameOf = (c, l) => (S.names[c] || [c, c])[l];
  const flag = (c, w) => (V.noFlag[c] ? "" : `<img class="vz-flag" src="${V.flag(c)}" alt="" width="${w}" height="${Math.round(w * 0.75)}" loading="lazy" decoding="async">`);
  const more = p => p.n > 1;

  /* ---- the globe: made for the article in sight, once it is near */
  let shapes = null; const loadShapes = () => shapes || (shapes = fetch("/data/world.json").then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).catch(e => { shapes = null; throw e; }));
  const pictures = FACES.map(() => null), picture = i => pictures[i] || (pictures[i] = Object.assign(new Image(), { decoding: "async", src: face(i), onload: () => roots.forEach(r => r._g && r._g.wake()) }));
  async function globe(r) {
    if (r._g || r._making) return; r._making = true;
    try {
      const w = await loadShapes(), c = r.querySelector("[data-globe]");
      const near = r.querySelector("[data-further]");
      r._g = window.plGlobe(c, w, { pick: cc => pick(cc, "globe"), hover: cc => tip(r, cc), picture: pictureOf, name: cc => inScript(nameOf(cc, L(r))), close: z => { if (near) near.disabled = z < 1.04; r.classList.toggle("wd-near", z > 1.12); }, life: name => aside(r, name) });
      if (S.people.length > 1 || S.people.some(p => p.has)) r._g.turn(r._g.side(of("free"), [...new Set(passports())]), true); else r._g.look(passports(), true);   // a trip opens on its greenest side
      show(r); r.classList.add("wd-on");
    } catch { /* no globe: the list under it says the same */ }
    r._making = false;
  }
  function show(r) {
    if (!r._g) return;
    r._g.stand(r._stand || []);
    r._g.paint(S.group, S.from || passports()[0], S.kind === "want" ? null : S.kind === "free" ? null : S.kind);
    r._g.faces(S.people.map((p, i) => ({ key: p.key, cc: p.cc, img: picture(p.face) })));
  }
  /* the picture that stands on a place, as the row under the globe shows it */
  const pictureOf = c => (BIG[c] ? `/img/visas/${BIG[c]}.webp` : window.vzPicOf ? window.vzPicOf(c) : null);
  // words drawn on the globe itself: turned to Traditional where the page is (site/hant.js turns what is written, not what is drawn)
  const inScript = t => { const h = window.PlacettaHant; try { return h && h.on && h.on() ? h.to(t) : t; } catch { return t; } };
  /* a whale has something to say when it is tapped */
  let asideT = 0; function aside(r, name) {
    const t = r.querySelector("[data-tip]"), w = W(r).life[name]; if (!t || !w || S.at) return;
    t.innerHTML = `<b>${esc(w)}</b>`; t.hidden = false; clearTimeout(asideT); asideT = setTimeout(() => { if (t.textContent === w) t.hidden = true; }, 2600); V.track("world_life", { name });
  }
  /* "Where shall we go?" The globe answers: it spins and stops on a place that asks nobody here for a visa */
  let been = [];
  function whirl(r) {
    if (!r._g || r._g.busy) return; const g = r._g, all = of("free").filter(c => !passports().includes(c)), safe = all.filter(c => !LAST.has(c)), good = safe.filter(pictureOf), from = good.length > 3 ? good : safe.length > 2 ? safe : all, left = from.filter(c => !been.includes(c)), list = left.length ? left : from; if (!list.length) return;
    const c = list[Math.floor(Math.random() * list.length)]; been = [c, ...been].slice(0, Math.min(8, Math.floor(from.length / 2)));
    if (S.at) pick(null); g.busy = true; V.track("world_spin", { to: c, people: S.people.length });
    g.whirl(c, () => { g.busy = false; pick(c, "spin"); });
    setTimeout(() => { g.busy = false; }, 4200);
  }
  function tip(r, cc) {
    const t = r.querySelector("[data-tip]"); if (!t) return;
    const w = cc && S.group[cc];
    t.hidden = !w || !!S.at; if (!t.hidden) t.innerHTML = `${flag(cc, 20)}<b>${esc(nameOf(cc, L(r)))}</b><span>${esc(line(cc, r))}</span>`;
  }
  /* one place in one line: this traveler's own words when alone, the group's when not */
  function line(c, r) {
    const l = L(r);
    if (S.people.length === 1) return V.say(S.ways[keyOf(S.people[0])][c], l);
    const k = S.group[c]; return k === "home" || k === "free" ? V.say({ k: "free" }, l) : k === "easy" ? W(r).easy : k === "first" ? W(r).first : V.say({ k }, l);
  }

  /* ---- the page around it */
  /* A visa already in a passport opens places the passport doesn't: its own country, and the ones that take it. Said on each face it
     does much for (two places of others', or eight in all). Everybody says it for themselves, and for a friend they added */
  const CHECK = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>', PLUS = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  const asksHas = cc => V.visas(cc).some(([, n, own]) => n - own >= 2 || n >= 8);
  const pillText = (has, w, l, mine) => { const h = has.split("-").filter(Boolean); return !h.length ? (mine ? w.has_i : w.has) : h.length > 1 ? w.has_n.replace("{n}", h.length) : V.visa(h[0])[l]; };
  const pill = (attr, has, w, l, mine) => `<button type="button" class="wd-us" ${attr} aria-haspopup="dialog" data-on="${!!has}">${has ? CHECK : PLUS}<span>${esc(pillText(has, w, l, mine))}</span></button>`;
  const hasOf = (p, w, l) => !asksHas(p.cc) ? "" : p.mine || !p.taken ? pill(`data-has-of="${p.key}"`, p.has || "", w, l, p.mine) : p.has ? `<span class="wd-us wd-us-on">${CHECK}<span>${esc(pillText(p.has, w, l))}</span></span>` : "";
  function setHas(p, has, how) {
    has = V.fit(p.cc, has); if (has === (p.has || "")) return; p.has = has; work(); for (const r of roots) people(r); soft(); if (p.mine && V.has() !== has) V.setHas(has, how || "globe");
    if (S.id && (p.mine || p.seat)) send("has", { seat: p.seat, has });
  }
  /* the short list a pill opens: each visa, and how many more places it opens on this passport. The globe behind it turns with every
     press, and the button says how many there are now */
  function visasIn(r, cc, has, label, change, back) {
    const w = W(r), l = L(r), d = document.createElement("dialog"); d.className = "wd-dlg wd-has"; d.setAttribute("aria-label", label); let now = has || "";
    d.innerHTML = `<div class="wd-v"><h2>${esc(label)}</h2><p>${w.has_p}</p><ul>${V.visas(cc).map(([v, n]) => `<li><button type="button" data-v="${v}" aria-pressed="${now.split("-").includes(v)}">${flag(v === "SCH" ? "EU" : v, 28)}<b>${esc(V.visa(v)[2 + l])}</b><span>+${n}<small> ${n === 1 ? w.has_o1 : w.has_o}</small></span><i aria-hidden="true">${CHECK}</i></button></li>`).join("")}</ul><button type="button" class="gv-btn" data-shut-d></button><button type="button" class="wd-x" data-shut-d aria-label="${esc(w.close)}">${X}</button></div>`;
    const go = d.querySelector(".gv-btn"), says = () => { go.textContent = w.has_go.replace("{n}", of("free").length); };
    r.append(d); if (d.showModal) d.showModal(); else d.setAttribute("open", ""); document.documentElement.classList.add("vp-lock"); change(now); says();
    const shut = () => { if (d.open && d.close) d.close(); else gone(); }, gone = () => { document.documentElement.classList.remove("vp-lock"); d.remove(); const b = back(); if (b) b.focus({ preventScroll: true }); };
    d.addEventListener("close", gone);
    d.addEventListener("click", e => {
      if (e.target === d || e.target.closest("[data-shut-d]")) { shut(); return; }
      const b = e.target.closest("[data-v]"); if (!b) return; const v = b.dataset.v, had = now.split("-").includes(v);
      now = V.fit(cc, had ? now.split("-").filter(x => x !== v).join("-") : now + "-" + v); b.setAttribute("aria-pressed", String(!had));
      // the globe turns to the country that gave it, and the green runs out from there
      const at = v === "SCH" ? "FR" : v; S.from = at; change(now); says(); if (!had && !S.at) for (const q of roots) if (q._g) q._g.look(at);
    });
  }
  function people(r) {
    const w = W(r), l = L(r), ul = r.querySelector("[data-people]");
    ul.innerHTML = S.people.map((p, i) => `<li class="wd-p${asksHas(p.cc) ? " wd-p-has" : ""}" data-i="${i}"><${p.mine ? `button type="button" data-mine aria-label="${esc(w.change)}"` : "div"} class="wd-who"><span class="wd-face"><img src="${face(p.face)}" alt="" width="72" height="72" decoding="async">${flag(p.cc, 24)}</span><b>${p.mine ? w.you : w.friend}</b><span class="wd-cc">${esc(V.passport(p.cc)[1 + l])}</span></${p.mine ? "button" : "div"}>${hasOf(p, w, l)}${p.mine || p.taken ? "" : `<button type="button" class="wd-x" data-drop="${p.key}" aria-label="${esc(w.drop)}: ${esc(V.passport(p.cc)[1 + l])}">${X}</button>`}</li>`).join("")
      + (S.people.length < MOST ? `<li class="wd-p"><button type="button" class="wd-who wd-add" data-add><span class="wd-face"><svg viewBox="0 0 72 72" width="72" height="72" aria-hidden="true"><rect x="8" y="8" width="56" height="56" rx="18" fill="none" stroke="currentColor" stroke-opacity=".34" stroke-width="1.6" stroke-dasharray="5 5"/><path d="M36 27v18M27 36h18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></span><b>${w.add}</b><span class="wd-cc"></span></button></li>` : "");
    const list = () => V.data().passports.map(p => [p[0], p[1], p[2]]), add = ul.querySelector("[data-add]"), mine = ul.querySelector("[data-mine]");
    for (const old of r.querySelectorAll(".vp-pop")) old.remove();
    if (add) r._add = window.vzPickPassport(add, l ? "zh" : "en", w.whose, list(), cc => addFriend(cc));
    if (mine) window.vzPickPassport(mine, l ? "zh" : "en", w.mine, list(), cc => setMine(cc));
  }
  const X = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  const HEART = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 20.4S3.6 15.6 3.6 9.5A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.4 2.6c0 6.1-8.4 10.9-8.4 10.9z" fill="currentColor" stroke="#FFFFFF" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  const roll = new WeakMap();
  /* the count runs to its new number, so a friend's passport is felt */
  function count(el, n) {
    const from = +el.dataset.v || 0; el.dataset.v = n; cancelAnimationFrame(roll.get(el) || 0);
    if (calm || !from || from === n || document.hidden || !el.offsetParent) { el.textContent = n; return; }
    const t0 = performance.now(), go = t => { const k = Math.min(1, Math.max(0, (t - t0) / 700)), e = 1 - (1 - k) ** 3; el.textContent = Math.round(from + (n - from) * e); if (k < 1) roll.set(el, requestAnimationFrame(go)); };
    roll.set(el, requestAnimationFrame(go));
  }
  function numbers(r) {
    const w = W(r), n = S.people.length > 1 ? "_n" : "_1", kinds = [...KINDS, ...(of("want").length ? ["want"] : [])];
    if (!kinds.includes(S.kind)) S.kind = "free";
    count(r.querySelector("[data-n]"), of(S.kind).length);
    r.querySelector("[data-n-t]").textContent = w[S.kind + (S.kind === "want" ? "_n" : n) + (S.kind === "free" ? held() : "")];
    r.querySelector("[data-kinds]").innerHTML = kinds.map(k => `<button type="button" class="wd-k wd-k-${k}" data-kind="${k}" aria-pressed="${k === S.kind}"><i aria-hidden="true"></i><span>${w[k]}</span><b>${of(k).length}</b></button>`).join("");
    const el = r.querySelector("[data-rest]"), shut = of("no").length;
    if (el) el.textContent = w.rest.replace("{n}", of("open").length) + (shut ? (L(r) ? "" : " ") + w["shut" + n].replace("{n}", shut) : "");
    const c = r.querySelector("[data-globe]"); if (c) c.setAttribute("aria-label", w.globe.replace("{n}", of("free").length));
    const all = document.querySelectorAll(`#world-${L(r) ? "zh" : "en"} .vz-all a[data-pick]`);
    for (const a of all) a.dataset.way = S.group[a.dataset.pick] || "open";
  }
  const held = () => (S.people.some(p => p.has) ? "h" : "");   // with a visa already in somebody's passport it is "no other visa"
  const FEW = 12;
  /* The row suggests, so it doesn't open with a place most governments warn their people off (the United States' "Do not
     travel" list as of late 2026): they stand last, with the same answer. The page says green is about visas, not safety. */
  const LAST = new Set("AF BY BF MM CF TD HT IR IQ LB LY ML NE KP PS RU SO SS SD SY UA VE YE".split(" "));
  function places(r) {
    const w = W(r), l = L(r), rail = r.querySelector("[data-rail]"), rank = window.vzPopular ? window.vzPopular(passports()) : [], pos = new Map(rank.map((c, i) => [c, i]));
    let list = of(S.kind); if (S.kind !== "want") list = list.sort((a, b) => LAST.has(a) - LAST.has(b) || (pos.has(a) ? pos.get(a) : 999) - (pos.has(b) ? pos.get(b) : 999) || nameOf(a, l).localeCompare(nameOf(b, l), l ? "zh-Hans-CN" : "en"));
    const some = S.all ? list : list.slice(0, FEW), together = S.people.length > 1;
    rail.innerHTML = some.map(c => {
      const h = wants(c), mine = h.some(p => p.mine), pic = BIG[c] ? `<img src="/img/visas/${BIG[c]}.webp" alt="" width="256" height="256" loading="lazy" decoding="async">` : window.vzPic ? window.vzPic(c) : "";
      return `<li><a href="${V.open ? "#check-" + (l ? "zh" : "en") : "/visas#to=" + c + (me() ? "&from=" + me().cc : "")}" data-at="${c}"><span class="vz-tile" style="--t:${TINTS[(c.charCodeAt(0) * 7 + c.charCodeAt(1)) % 8]}">${pic}</span><span class="vz-pl"><b>${esc(nameOf(c, l))}</b></span><span class="vz-pk">${esc(line(c, r))}</span></a>`
        + (together ? `<button type="button" class="wd-h" data-want="${c}" aria-pressed="${mine}" aria-label="${esc(w.heart)}: ${esc(nameOf(c, l))}">${HEART}${h.length ? `<b>${h.length}</b>` : ""}</button>` : "") + "</li>";
    }).join("");
    r._stand = list.filter(c => pictureOf(c)); if (r._g) r._g.stand(r._stand);
    const spin = r.querySelector("[data-spin]"); if (spin) spin.hidden = !of("free").some(c => !passports().includes(c));
    const b = r.querySelector("[data-every]"); b.hidden = list.length <= FEW; b.textContent = S.all ? w.less : w.every.replace("{n}", list.length); b.setAttribute("aria-expanded", String(S.all));
  }
  /* one place, and what each traveler needs there */
  function card(r) {
    const el = r.querySelector("[data-card]"), c = S.at, w = W(r), l = L(r); el.hidden = !c; r.classList.toggle("wd-open", !!c); if (!c) { el.innerHTML = ""; return; }
    const mine = me(), way = mine && S.ways[keyOf(mine)][c], by = S.people.find(p => { const x = S.ways[keyOf(p)][c]; return x.v && !x.own; }), held = by && V.held(c, by.cc, by.has), h = wants(c), want = h.some(p => p.mine), go = !way ? w.rule : way.k === "open" ? w.ask : way.k === "easy" || way.k === "first" ? w.ready : w.rule;
    el.innerHTML = `<div class="wd-c-h">${flag(c, 32)}<h3>${esc(nameOf(c, l))}</h3><button type="button" class="wd-x" data-shut aria-label="${esc(w.close)}">${X}</button></div>`
      + `<ul>${S.people.map(p => { const x = S.ways[keyOf(p)][c]; return `<li><img src="${face(p.face)}" alt="" width="32" height="32" decoding="async"><span>${p.mine ? w.you : esc(V.passport(p.cc)[1 + l])}</span><b class="wd-w-${x.k}"><i aria-hidden="true"></i>${esc(V.say(x, l))}</b></li>`; }).join("")}</ul>`
      + (held ? `<p class="wd-c-us">${esc(held.say[l])} <a href="${esc(held.url)}" target="_blank" rel="noopener" translate="no" data-no-hant>${esc(held.url.replace(/^https:\/\/(www\.)?/, "").split("/")[0])}</a></p>` : "")
      + `<div class="wd-c-f">${S.spun === c ? `<button type="button" class="wd-want wd-again" data-spin aria-label="${esc(w.again)}"><img src="/img/globe/die.webp" alt="" width="24" height="24"></button>` : ""}${S.people.length > 1 ? `<button type="button" class="wd-want" data-want="${c}" aria-pressed="${want}">${HEART}<span>${h.length === S.people.length ? w.all_want : h.length ? w.hearts.replace("{n}", h.length) : w.heart}</span></button>` : ""}<a class="gv-btn" data-go="${c}" href="${V.open ? "#check-" + (l ? "zh" : "en") : "/visas#to=" + c + (mine ? "&from=" + mine.cc : "")}">${go}</a></div>`;
  }
  /* the visas on an invitation: what they have ticked there, else what this device knows, else what the friend who added them said. It is
     filled in for them to see and change, never lost by a press on "Add me" */
  const comes = cc => V.fit(cc, S.ticked != null ? S.ticked : V.has() || (S.people.find(p => !p.taken && !p.mine && p.cc === cc && p.has) || {}).has || "");
  function invited(r) {
    const el = r.querySelector("[data-come]"); if (!el) return; const w = W(r), l = L(r), show_ = S.invited && !me(); el.hidden = !show_; document.documentElement.classList.remove("wd-asked", "wd-asked-has"); if (!show_) { el.innerHTML = ""; return; }
    const cc = isPassport(S.guess) ? S.guess : "US";
    el.innerHTML = `<p><b>${w.come}</b><span>${w.come_p}</span></p><div class="wd-j"><button type="button" class="wd-j-p" data-join-p>${flag(cc, 24)}<span>${esc(V.passport(cc)[1 + l])}</span><svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="gv-btn" data-join="${cc}">${w.join}</button></div>${asksHas(cc) ? `<div class="wd-j-us">${pill("data-join-has", comes(cc), w, l, true)}</div>` : ""}`;
    window.vzPickPassport(el.querySelector("[data-join-p]"), l ? "zh" : "en", w.mine, V.data().passports, x => { S.guess = x; S.ticked = null; roots.forEach(invited); });
  }
  function all(from) { S.from = from || null; work(); hearOf(); for (const r of roots) { people(r); numbers(r); places(r); card(r); invited(r); show(r); } }
  const soft = () => { for (const r of roots) { numbers(r); places(r); card(r); show(r); } };

  /* ---- what a traveler does */
  let keys = 0; const person = (cc, o) => ({ key: "p" + ++keys, cc, wants: [], face: freeFace(), ...o });
  const freeFace = () => { const used = new Set(S.people.map(p => p.face)); for (let i = 0; i < MOST; i++) if (!used.has(i)) return i; return 0; };
  function addFriend(cc) {
    if (S.people.length >= MOST) return;
    S.people.push(person(cc)); S.kind = S.kind === "want" ? "free" : S.kind; S.all = false; S.at = null; all(cc);
    // the globe turns to where they live, and the change runs out from there; the row keeps "Add a friend" in sight
    for (const r of roots) { if (r._g) r._g.look(cc); const ul = r.querySelector("[data-people]"); ul.scrollTo({ left: ul.scrollWidth, behavior: calm ? "auto" : "smooth" }); }
    if (S.id) send("add", { cc });
    V.track("world_add", { cc, people: S.people.length });
  }
  /* on a trip only the link carries: the seat with this passport is theirs, or a new one */
  function joinHere(cc) {
    let m = S.people.find(p => p.cc === cc); if (!m) { if (S.people.length >= MOST) return false; m = person(cc); S.people.push(m); }
    m.mine = true; m.has = V.fit(cc, V.has()); S.people.sort((a, b) => !!b.mine - !!a.mine); return true;
  }
  function setMine(cc, quiet) {
    const m = me(), has = V.fit(cc, V.has()); if (m) Object.assign(m, { cc, has }); else S.people.unshift(person(cc, { mine: true, has }));
    if (!quiet && V.setFrom) V.setFrom(cc, "globe");
    all(cc); for (const r of roots) if (r._g && !S.at) r._g.look(cc);
    if (S.id && S.seat != null) send("me", { cc });
  }
  function pick(cc, how) {
    S.at = cc && S.group[cc] ? cc : null; if (S.at !== S.spun || how !== "spin") S.spun = how === "spin" ? S.at : null;
    for (const r of roots) { card(r); tip(r, null); if (r._g) r._g.go(S.at, passports()); }
    if (S.at) V.track("world_pick", { to: S.at, people: S.people.length, how });
  }
  function want(cc) {
    const m = me(); if (!m) return;
    m.wants = m.wants.includes(cc) ? m.wants.filter(x => x !== cc) : [...m.wants, cc].slice(-24); soft();
    if (S.id) send("want", { wants: m.wants }); V.track("world_want", { to: cc, on: m.wants.includes(cc) });
  }

  /* ---- the link everyone shares: ten letters for the trip as it changes, and the passports as they are now, so it opens on
     something wherever our server can't be reached (many networks in mainland China) */
  const link = () => PAGE + "#" + (S.id ? S.id + "." : "with=") + S.people.map(keyOf).join(".");
  async function call(act, arg) {
    const r = await fetch(RPC, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_id: S.id, p_me: S.me, p_act: act, p_arg: arg || {} }) });
    if (!r.ok) throw new Error(String(r.status)); return r.json();
  }
  let busy = 0, line_ = Promise.resolve();
  /* one thing after another, and what comes back is the trip as everyone has it */
  function send(act, arg) { busy++; line_ = line_.then(() => call(act, arg)).then(take, () => { /* said again at the next look */ }).finally(() => { busy--; }); return line_; }
  function take(g) {
    // an empty answer is a trip the server doesn't have (it never heard of it, or it ended): what is on the screen stays
    if (!g || !Array.isArray(g.people) || !g.people.length) return g;
    const had = JSON.stringify(S.people.map(p => [p.seat, p.cc, p.mine, p.wants, p.taken, p.has || ""])); let fresh = null;
    const list = g.people.filter(p => isPassport(p.cc)).map(p => { const h = S.people.find(x => x.seat === p.seat) || null; if (!h && !p.mine) fresh = p.cc; return { key: h ? h.key : "s" + p.seat, seat: p.seat, cc: p.cc, mine: !!p.mine, taken: !!p.taken, has: V.fit(p.cc, "has" in p ? p.has : h && h.cc === p.cc ? h.has : p.us ? "-US" : ""), wants: p.wants || [], face: (p.seat - 1) % MOST }; });
    list.sort((a, b) => b.mine - a.mine || a.seat - b.seat);
    const mine = list.find(p => p.mine); S.seat = mine ? mine.seat : null;
    if (JSON.stringify(list.map(p => [p.seat, p.cc, p.mine, p.wants, p.taken, p.has || ""])) === had) return g;
    const same = JSON.stringify(list.map(p => p.cc)) === JSON.stringify(passports()) && list.length === S.people.length;
    S.people = list; if (same) { work(); for (const r of roots) people(r); soft(); } else all(fresh || (list[0] && list[0].cc));
    return g;
  }
  // the site can go live an hour before the server does: the passports stand by themselves, the visas beside them, and a US one is also said the old way
  const own = has => ({ has: has || "", us: /-US\b/.test(has || "") });
  /* the trip as it stands here, for the server: said when it is made, and again if it turns out it never heard */
  const whole = () => { const rest = S.people.filter(p => !p.mine); return { cc: me().cc, ...own(me().has), wants: me().wants, with: rest.map(p => p.cc), with_has: rest.map(p => p.has || "") }; };
  let lookT = 0, quiet = 0;
  function watch() {
    clearTimeout(lookT); if (!S.id) return;
    lookT = setTimeout(async () => {
      if (!document.hidden && !busy && S.near) { const a = JSON.stringify(S.people); try { const g = await call("see"); if (!busy) { if (S.made && me() && g && g.people && !g.people.some(p => p.mine)) send("start", whole()); else take(g); } } catch { /* next time */ } quiet = JSON.stringify(S.people) === a ? quiet + 1 : 0; }
      watch();
    }, quiet > 12 ? 24000 : 8000);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && S.id) { quiet = 0; watch(); } });
  /* made here and now: the share sheet opens on this press, the server hears of it meanwhile. With ten letters: a trip the server
     didn't have when its link was opened, begun again under the same ones, so everybody who has the link meets there */
  function start(id) {
    if (S.id || !me()) return;
    S.id = id || tenLetters(); S.me = (id && kept("pl-trip:" + id)) || uuid(); S.made = true; kept("pl-trip:" + S.id, S.me);
    // the seats the server will give them, in this order, so nobody's face changes when it answers
    S.people.sort((a, b) => !!b.mine - !!a.mine).forEach((p, i) => { p.seat = i + 1; p.face = i; }); S.seat = 1;
    send("start", whole()).then(() => watch());
    if (location.pathname.replace(/\.html$/, "") === "/together") history.replaceState(null, "", "#" + link().split("#")[1]);
  }
  function invite(r, picture_) {
    const w = W(r); start(); const url = link(); V.track("world_invite", { people: S.people.length, how: picture_ ? "picture" : "link" });
    const phone = window.matchMedia && matchMedia("(pointer: coarse)").matches;
    if (!picture_ && phone && navigator.share) { navigator.share({ title: w.p_n, text: w.invite_t, url }).catch(e => { if (e && e.name !== "AbortError") dialog(r); }); return; }
    dialog(r);
  }
  function copy(text) { return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject(new Error("no clipboard")); }
  function dialog(r) {
    const w = W(r), url = link(); let d = r.querySelector("dialog"); if (d) d.remove();
    if (typeof HTMLDialogElement === "undefined") { copy(url).then(() => say(r, w.copied), () => say(r, url)); return; }   // iOS before 15.4
    d = document.createElement("dialog"); d.className = "wd-dlg"; d.setAttribute("aria-label", w.dlg);
    d.innerHTML = `<div class="wd-d"><div class="wd-shot" data-shot role="img" aria-label="${esc(S.people.length > 1 ? w.p_n : w.p_1)}"><p>${w.making}</p></div><div class="wd-d-s"><h2>${w.dlg}</h2><p>${w.dlg_p}</p><div class="wd-url"><span translate="no">${esc(url.replace("https://www.", ""))}</span></div><button type="button" class="gv-btn" data-copy>${w.copy}</button>${navigator.share ? `<button type="button" class="wd-2" data-send>${w.send}</button>` : ""}<a class="wd-2" data-save hidden>${w.pic}</a><p class="wd-hold" data-hold hidden>${w.hold}</p></div><button type="button" class="wd-x" data-shut-d aria-label="${esc(w.close)}">${X}</button></div>`;
    r.append(d); d.showModal(); document.documentElement.classList.add("vp-lock");
    d.addEventListener("close", () => { document.documentElement.classList.remove("vp-lock"); d.remove(); });
    d.addEventListener("click", e => {
      if (e.target === d || e.target.closest("[data-shut-d]")) { d.close(); return; }
      const b = e.target.closest("[data-copy]"); if (b) copy(url).then(() => { b.textContent = w.copied; setTimeout(() => { b.textContent = w.copy; }, 1800); }, () => { const s = getSelection(), g = document.createRange(); g.selectNodeContents(d.querySelector(".wd-url span")); s.removeAllRanges(); s.addRange(g); });
      if (e.target.closest("[data-send]")) navigator.share({ title: w.p_n, text: w.invite_t, url }).catch(() => { /* closed without sending */ });
    });
    const touch = window.matchMedia && matchMedia("(pointer: coarse)").matches, ua = navigator.userAgent;
    poster(r, url).then(c => c.toBlob(b => {
      if (!b || !d.isConnected) return; const u = URL.createObjectURL(b), i = new Image(), a = d.querySelector("[data-save]"), name = "placetta-together.jpg";
      // on a phone the picture is in its own address, the only kind WeChat's browser saves when it is pressed and held
      i.alt = ""; i.src = touch ? c.toDataURL("image/jpeg", 0.92) : u; d.querySelector("[data-shot]").replaceChildren(i);
      a.href = u; a.download = name;
      if (touch && /MicroMessenger|Weibo|QQ\/|XiaoHongShu|aweme|Instagram|FBAN|FBAV|Line\//i.test(ua)) { d.querySelector("[data-hold]").hidden = false; return; }   // inside another app a download goes nowhere
      a.hidden = false;
      // an iPhone keeps a picture from its share sheet; a download would go to Files
      const f = touch && /iP(hone|ad|od)|Mac OS/.test(ua) && typeof File === "function" ? new File([b], name, { type: "image/jpeg" }) : null;
      if (f && navigator.canShare && navigator.canShare({ files: [f] })) a.addEventListener("click", e => { e.preventDefault(); navigator.share({ files: [f] }).catch(() => { /* closed without saving */ }); });
    }, "image/jpeg", 0.92)).catch(() => { const x = d.querySelector("[data-shot]"); if (x) x.remove(); });
  }
  /* The picture people save and send: the globe as they have it, the count, and a code that opens this trip (a code is how
     a link travels on WeChat). 1080 by 1440, drawn here; nothing leaves the device. */
  let qrReady = null; const qrLoad = () => window.plQr ? Promise.resolve() : qrReady || (qrReady = new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/qr.js"; s.onload = ok; s.onerror = () => { qrReady = null; no(new Error("qr")); }; document.head.appendChild(s); }));
  async function poster(r, url) {
    const w = W(r), l = L(r), many = S.people.length > 1, c = document.createElement("canvas"), x = c.getContext("2d"), font = l ? '"PingFang SC","Noto Sans SC",sans-serif' : '-apple-system,"SF Pro Text",Inter,system-ui,sans-serif', serif = l ? '"Noto Serif SC","Songti SC",serif' : 'Newsreader,Georgia,serif';
    c.width = 1080; c.height = 1440;
    await Promise.all([qrLoad(), loadShapes(), document.fonts && document.fonts.load ? document.fonts.load("400 90px Newsreader").catch(() => {}) : 0, ...S.people.map(p => picture(p.face).decode().catch(() => {}))]);
    x.fillStyle = "#FAFAF9"; x.fillRect(0, 0, 1080, 1440); x.fillStyle = "#0F0E0D"; x.textBaseline = "alphabetic"; x.textAlign = "center";
    const fit = (t, size, face_, weight, most) => { do { x.font = `${weight} ${size}px ${face_}`; size -= 2; } while (x.measureText(t).width > most && size > 20); };
    fit(many ? w.p_n : w.p_1, 92, serif, l ? 500 : 400, 960); x.fillText(many ? w.p_n : w.p_1, 540, 148);
    // everyone, side by side
    const n = S.people.length, step = Math.min(168, 940 / n), size = Math.min(132, step * 0.92), left = 540 - (step * (n - 1)) / 2;
    // one size for every name, the size the longest needs
    let label = 27; for (const p of S.people) { x.font = `500 27px ${font}`; label = Math.max(15, Math.min(label, Math.floor(27 * (step - 10) / x.measureText(V.passport(p.cc)[1 + l]).width))); }
    S.people.forEach((p, i) => { const X0 = left + i * step; try { x.drawImage(picture(p.face), X0 - size / 2, 196, size, size); } catch { /* its picture didn't load */ } x.font = `500 ${label}px ${font}`; x.fillStyle = "#56534D"; let t = V.passport(p.cc)[1 + l]; if (x.measureText(t).width > step - 8) { while (t && x.measureText(t + "…").width > step - 8) t = t.slice(0, -1); t = t.trim() + "…"; } x.fillText(t, X0, 196 + size + 38); });
    const g = r._g || roots.map(q => q._g).find(Boolean), top = of("want")[0] || null;
    // it faces the place most of them picked, or the side with the most green
    if (g) { const pin = top && g.places[top], v = pin ? { lng: pin.lng, lat: Math.max(-20, Math.min(38, pin.lat * 0.6 + 6)) } : g.side(of("free"), [...new Set(passports())]); g.shot(x, 540, 748, 366, { lng: v.lng, lat: v.lat, at: top, from: top ? [...new Set(passports())].filter(p => p !== top) : [] }); }
    x.textAlign = "left"; x.fillStyle = "#0F0E0D"; const N = String(of("free").length); x.font = `400 170px ${l ? 'Newsreader,"Noto Serif SC",serif' : serif}`; x.fillText(N, 62, 1250);
    // the words in two even lines, never one word alone
    const words = w[(many ? "p_free_n" : "p_free_1") + held()]; x.fillStyle = "#33312C"; x.font = `500 33px ${font}`;
    const bits = l ? [...words] : words.split(" "), glue = l ? "" : " ", full = x.measureText(words).width; let cut = bits.length;
    if (full > 420) { let best = 1e9; for (let i = 1; i < bits.length; i++) { const d = Math.max(x.measureText(bits.slice(0, i).join(glue)).width, x.measureText(bits.slice(i).join(glue)).width); if (d < best) { best = d; cut = i; } } }
    x.fillText(bits.slice(0, cut).join(glue), 70, 1302); if (cut < bits.length) x.fillText(bits.slice(cut).join(glue), 70, 1344);
    x.fillStyle = "#6D6B65"; x.font = `500 25px ${font}`; x.fillText("placetta.com/together", 70, 1402);
    const q = window.plQr(url), s = Math.round(228 / q.length), qx = 1010 - s * q.length, qy = 1352 - s * q.length; x.fillStyle = "#0F0E0D";   // whole pixels: every square the same
    q.forEach((line__, j) => line__.forEach((on, i) => { if (on) x.fillRect(qx + i * s, qy + j * s, s, s); }));
    x.textAlign = "right"; x.fillStyle = "#56534D"; fit(w.p_scan, 25, font, 500, 330); x.fillText(w.p_scan, 1010, 1402);
    return c;
  }

  /* ---- hands on the page */
  for (const r of roots) {
    r.addEventListener("click", e => {
      const t = e.target, b = s => t.closest(s); let x;
      if ((x = b("[data-has-of]"))) { const p = S.people.find(q => q.key === x.dataset.hasOf); if (p) visasIn(r, p.cc, p.has, p.mine ? W(r).has_me : W(r).has_l, has => setHas(p, has), () => r.querySelector(`[data-has-of="${p.key}"]`)); return; }
      // before they are on the trip, what they tick is kept with them, and goes on with their passport
      if ((x = b("[data-join-has]"))) { const cc = r.querySelector("[data-join]").dataset.join; visasIn(r, cc, comes(cc), W(r).has_me, has => { S.ticked = has; roots.forEach(invited); }, () => r.querySelector("[data-join-has]")); return; }
      if ((x = b("[data-kind]"))) { S.kind = x.dataset.kind; S.all = false; soft(); const y = r.querySelector(`[data-kind="${S.kind}"]`); if (y) y.focus({ preventScroll: true }); return; }
      if ((x = b("[data-want]"))) { e.preventDefault(); want(x.dataset.want); return; }
      if ((x = b("[data-at]"))) { e.preventDefault(); pick(x.dataset.at, "list"); const c = r.querySelector(".wd-globe"), k = c.getBoundingClientRect(); if (k.top < 64 || k.bottom > innerHeight) c.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); return; }
      if ((x = b("[data-drop]"))) { const p = S.people.find(q => q.key === x.dataset.drop); S.people = S.people.filter(q => q !== p); all(p && p.cc); if (S.id && p && p.seat) send("drop", { seat: p.seat }); return; }
      if (b("[data-spin]")) { whirl(r); const c = r.querySelector(".wd-globe").getBoundingClientRect(); if (c.top < 0 || c.top > innerHeight * 0.5) r.querySelector(".wd-globe").scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" }); return; }
      if (b("[data-closer]")) { if (r._g) r._g.closer(1.8); return; }
      if (b("[data-further]")) { if (r._g) r._g.closer(1 / 1.8); return; }
      if ((x = b("[data-join]"))) { const cc = x.dataset.join, has = comes(cc); S.invited = false; if (V.setFrom) V.setFrom(cc, "globe"); V.setHas(has, "join"); V.track("world_join", { cc });
        if (!S.id) { if (joinHere(cc)) { all(cc); if (S.lost) start(S.lost); } else { S.invited = true; say(r, W(r).full); } return; }
        S.me = S.me || uuid(); kept("pl-trip:" + S.id, S.me); send("join", { cc, ...own(has) }).then(() => { if (!me()) { S.invited = true; roots.forEach(invited); say(r, W(r).off); } }); return; }
      if (b("[data-shut]")) { pick(null); return; }
      if (b("[data-every]")) { S.all = !S.all; roots.forEach(places); return; }
      if (b("[data-invite]")) { invite(r, false); return; }
      if (b("[data-pic]")) { invite(r, true); return; }
      if ((x = b("[data-go]")) && V.open) { e.preventDefault(); const c = x.dataset.go; V.open(c, "globe"); }
    });
    r.addEventListener("error", e => { if (e.target.tagName === "IMG") e.target.style.visibility = "hidden"; }, true);
  }
  // Escape closes the place wherever the focus is (Safari leaves it on the page when a link is pressed); an open list or dialog goes first
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !e.defaultPrevented && S.at && !document.querySelector("dialog[open],.vp-pop:not([hidden])")) pick(null); }, true);
  const say = (r, t) => { const el = r.querySelector("[data-say]"); if (el) { el.textContent = t; el.hidden = !t; } };

  /* what the address says of a trip: its ten letters, and the passports that came with them */
  const said = () => /^(?:([a-z2-9]{10})(?=\.|$)|with=)\.?([A-Z.-]*)$/.exec(location.hash.slice(1)) || [, "", ""];
  // opened from a friend's link, the invitation is in the page before the first paint (site/asked.js), and filled in here

  /* ---- the start: the passport the page already knows, or the trip in the address */
  async function begin() {
    if (S.began) return; S.began = true;
    let d; try { d = await V.answers(); } catch { S.began = false; return; } V.use(d);
    for (const p of d.places) { S.codes.push(p.code); S.names[p.code] = p.name; } for (const m of d.more) { S.codes.push(m[0]); S.names[m[0]] = [m[1], m[2]]; }
    S.guess = V.from() || V.guess(); const [, id, carried] = said(), own = id && kept("pl-trip:" + id);
    if (id) {
      S.id = id; S.me = own || uuid();
      try {
        const g = await call("see").catch(() => new Promise(f => setTimeout(f, 1200)).then(() => call("see")));   // a phone between two networks: once more
        if (g.people && g.people.length) { S.invited = !g.people.some(p => p.mine); take(g); watch(); } else throw new Error("gone");
      } catch (e) { S.id = ""; S.me = ""; S.lost = carried ? id : ""; if (e.message === "gone" && !carried) roots.forEach(r => say(r, W(r).gone)); }
    }
    // no trip to be had from the server: the passports the link carries, and whoever opens it is asked for theirs
    if (!S.people.length) (carried || "").split(".").map(x => x.split("-")).filter(x => isPassport(x[0])).slice(0, MOST).forEach(([cc, ...has]) => S.people.push(person(cc, { has: V.fit(cc, has.join("-")) })));
    if (!S.people.length) { const cc = isPassport(S.guess) ? S.guess : "US"; S.people.push(person(cc, { mine: true, has: V.fit(cc, V.has()) })); }
    else if (!S.id) { if (own) { joinHere(isPassport(S.guess) ? S.guess : S.people[0].cc); start(S.lost); } else S.invited = true; }
    all(); for (const r of roots) { r.classList.add("wd-ready"); if (r.offsetParent && S.near) globe(r); }
    // the passport changed in the search above changes here too, and a trip read just now turns its place
    V.hear(read => { if (read && Object.keys(S.ways).some(k => k.split("-")[0] === read)) { forget(read); if (passports().includes(read)) { work(); soft(); } }
      const u = me(); if (u) setHas(u, V.has(), "answer");
      const f = V.from(), m = me(); if (f && m && f !== m.cc && !S.id) { Object.assign(m, { cc: f, has: V.fit(f, V.has()) }); all(f); for (const r of roots) if (r._g && !S.at) r._g.look(f); } });
  }
  const near = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { S.near = true; begin().then(() => { if (S.group && S.codes.length) globe(e.target); }); } }, { rootMargin: "700px 0px" });
  roots.forEach(r => near.observe(r));

  /* From an answer in the search: this place, and room for a friend's passport. */
  V.together = async code => {
    S.near = true; await begin(); const r = roots.find(q => q.offsetParent) || roots[0]; if (!S.codes.length) return;
    await globe(r); if (code) pick(code, "answer"); r.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
    setTimeout(() => { if (r._add && S.people.length < 2) r._add(); }, calm ? 0 : 650);
  };
  V.world = S;
})();
