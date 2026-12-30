/* "Book a call" (2026-12-30). Every such button on the site opened an email to nobody in particular, with an empty page to fill in:
   the founder asked for more calls, and a blank email is the longest way to one. Now it is a small sheet: a day, a part of it, an
   address to write to. The request is saved as every other one is (P.send's row in site/places.js: plan_requests, which the site may
   only add to), and the team is written to at once with a reply ready to send (supabase/functions/intent, _shared/intent.ts "call").
   It promises what happens and no more: somebody answers and confirms, the time is theirs until then.

   Fetched when a "Book a call" is pressed (site/landing.js, bookCall). Without it the link is still the email. */
(() => {
  if (window.placettaCall) return;
  const URL_ = "https://esquxzcfsylffuijvzec.supabase.co/rest/v1/plan_requests", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
  const isZh = () => /^zh/i.test(document.documentElement.lang || ""), hant = s => (document.documentElement.lang === "zh-Hant" && window.PlacettaHant && window.PlacettaHant.to ? window.PlacettaHant.to(s) : s);
  const track = (event, more) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, more)); } catch { /* counting never stops the page */ } };
  const W = () => { const zh = isZh(); return {
    h: zh ? "和真人聊一聊" : "Talk to a person", p: zh ? "中文、英文都可以。选个时间，我们跟您确认。" : "In English or Chinese. Pick a time and we'll confirm it by email.",
    day: zh ? "哪一天？" : "Which day?", part: zh ? "什么时候？" : "What time?", am: zh ? "上午" : "Morning", pm: zh ? "下午" : "Afternoon", eve: zh ? "晚上" : "Evening",
    mail: zh ? "您的邮箱或微信号" : "Your email", ph: "you@company.com", what: zh ? "您要开什么？（选填）" : "What are you opening? (optional)", whatph: zh ? "例如：洛杉矶 12 家奶茶店" : "Twelve tea shops in Los Angeles",
    go: zh ? "就约这个时间" : "Ask for this time", wait: zh ? "正在发送…" : "Sending…", noday: zh ? "请选一天。" : "Pick a day.", nopart: zh ? "请选一个时间。" : "Pick a time.", bad: zh ? "请填写邮箱或微信号，我们好回复您。" : "Add your email so we can write back.", err: zh ? "没有发送成功。请写信到 support@placetta.com。" : "That didn't go through. Please write to support@placetta.com.",
    done: zh ? "收到了。" : "Got it.", next: zh ? "我们会发邮件跟您确认。" : "We'll email you to confirm it.", add: zh ? "我们会加您的微信，跟您确认。" : "We'll email you to confirm it.", shut: zh ? "关闭" : "Close", zone: zh ? "您当地的时间" : "Your local time",
  }; };
  // days nobody works here: the weekend, and the holidays the banks keep on a fixed date
  const off = d => d.getDay() === 0 || d.getDay() === 6 || ["1-1", "6-19", "7-4", "11-11", "12-25"].includes(`${d.getMonth() + 1}-${d.getDate()}`);
  /** The next days somebody can call on, from tomorrow. */
  const days = (now, n = 4) => { const out = [], d = new Date(now.getFullYear(), now.getMonth(), now.getDate()); while (out.length < n) { d.setDate(d.getDate() + 1); if (!off(d)) out.push(new Date(d)); } return out; };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const CSS = `.pc{width:min(100vw - 24px,468px);max-height:calc(100dvh - 24px);margin:auto;padding:0;border:0;border-radius:6px;background:#fff;color:#0F0E0D;overflow:auto;box-shadow:0 40px 120px rgba(12,8,2,.42)}
.pc::backdrop{background:rgba(18,14,8,.58)}.pc form,.pc-e{display:grid;gap:0;padding:34px 32px 28px}
.pc h2{margin:0 40px 0 0;font:300 40px/1.02 var(--serif,Georgia,serif);letter-spacing:-.028em;color:inherit;text-wrap:balance}.pc:lang(zh) h2{font-weight:500;font-size:31px;line-height:1.25;letter-spacing:0}
.pc p{margin:12px 0 0;font:400 16px/1.5 var(--sans,system-ui,sans-serif);color:#5B5954}
.pc fieldset{margin:24px 0 0;padding:0;border:0;min-width:0}.pc legend,.pc label.pc-l{display:block;padding:0;margin:0 0 9px;font:600 14.5px/1.35 var(--sans,system-ui,sans-serif);color:#0F0E0D}
.pc-d{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.pc-t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.pc-o{position:relative;display:grid;place-items:center;align-content:center;min-height:58px;padding:6px 4px;border-radius:11px;background:#F2F0EA;font:500 15px/1.25 var(--sans,system-ui,sans-serif);text-align:center;cursor:pointer;transition:background .15s,color .15s}.pc-t .pc-o{min-height:48px}
.pc-o small{font:400 13px/1.3 var(--sans,system-ui,sans-serif);color:#5B5954}.pc-o input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.pc-o:has(:checked){background:#0F0E0D;color:#fff}.pc-o:has(:checked) small{color:rgba(255,255,255,.74)}.pc-o:has(:focus-visible){outline:2px solid #0F0E0D;outline-offset:2px}
.pc-z{margin-top:8px!important;font-size:13.5px!important}
.pc input.pc-f{box-sizing:border-box;width:100%;height:52px;padding:0 15px;border:0;border-radius:11px;background:#F2F0EA;color:#0F0E0D;font:400 17px/1.3 var(--sans,system-ui,sans-serif);outline:0;-webkit-appearance:none;appearance:none}.pc input.pc-f::placeholder{color:#6B6964;opacity:1}.pc input.pc-f:focus{box-shadow:0 0 0 2px #0F0E0D}
.pc label.pc-l{margin-top:20px}.pc button.pc-g{height:54px;margin-top:22px;border:0;border-radius:12px;background:#0F0E0D;color:#fff;font:600 17px/1 var(--sans,system-ui,sans-serif);letter-spacing:-.01em;cursor:pointer}.pc button.pc-g:hover{background:#2B2926}.pc button.pc-g:disabled{opacity:.6;cursor:default}.pc button:focus-visible{outline:2px solid #0F0E0D;outline-offset:3px}
.pc-s{min-height:21px;margin-top:10px!important;font-size:14.5px!important;color:#B4412B!important}.pc-s:empty{display:none}
.pc-x{position:absolute;z-index:1;top:16px;right:16px;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:#0F0E0D;cursor:pointer}.pc-x:hover{background:#F2F0EA}
.pc-e b{display:block;margin-top:14px;font:500 19px/1.4 var(--sans,system-ui,sans-serif);color:#0F0E0D}.pc-e span{white-space:pre-wrap}.pc-e p{margin-top:6px}
@media (max-width:480px){.pc{margin:auto auto 12px}.pc form,.pc-e{padding:26px 18px 20px}.pc h2{font-size:34px}.pc-d{gap:6px}.pc-o{font-size:14.5px}}
@media (prefers-reduced-motion:no-preference){.pc[open]{animation:pcIn .32s cubic-bezier(.16,.9,.3,1)}@keyframes pcIn{from{transform:translateY(18px);opacity:0}}}`;
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16)));
  let D = null;
  function open(o = {}) {
    const w = W(), zh = isZh(), loc = zh ? (document.documentElement.lang === "zh-Hant" ? "zh-Hant" : "zh-CN") : document.documentElement.lang || "en", T = s => hant(s), now = new Date(), list = days(now), zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { return ""; } })();
    if (!document.getElementById("pcCss")) { const s = document.createElement("style"); s.id = "pcCss"; s.textContent = CSS; document.head.append(s); }
    if (D) D.remove(); D = document.createElement("dialog"); D.className = "pc"; D.lang = document.documentElement.lang; D.setAttribute("aria-labelledby", "pcH");
    const fmt = (d, f) => { try { return d.toLocaleDateString(loc, f); } catch { return d.toLocaleDateString("en", f); } };
    D.innerHTML = `<button type="button" class="pc-x"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg></button>
      <form novalidate><h2 id="pcH"></h2><p data-k="p"></p>
      <fieldset><legend data-k="day"></legend><div class="pc-d"></div></fieldset>
      <fieldset><legend data-k="part"></legend><div class="pc-t"></div><p class="pc-z"><span data-k="zone"></span><span translate="no" data-no-hant></span></p></fieldset>
      <label class="pc-l" for="pcM" data-k="mail"></label><input class="pc-f" id="pcM" ${zh ? 'type="text" autocapitalize="off" autocorrect="off" spellcheck="false"' : 'type="email" inputmode="email"'} name="email" autocomplete="email" maxlength="200" required>
      <label class="pc-l" for="pcW" data-k="what"></label><input class="pc-f" id="pcW" type="text" name="what" maxlength="200" autocomplete="off">
      <button class="pc-g" type="submit" data-k="go"></button><p class="pc-s" role="status"></p></form><div class="pc-e" tabindex="-1" hidden></div>`;
    const $ = q => D.querySelector(q); for (const e of D.querySelectorAll("[data-k]")) e.textContent = T(w[e.dataset.k]); $("#pcH").textContent = T(w.h); $(".pc-x").setAttribute("aria-label", T(w.shut)); $("#pcM").placeholder = w.ph; $("#pcW").placeholder = T(w.whatph); if (o.what) $("#pcW").value = String(o.what).slice(0, 200);
    $(".pc-z span:last-child").textContent = zone ? (zh ? "：" : ", ") + zone.split("/").pop().replace(/_/g, " ") : "";
    const pick = (box, name, all) => { all.forEach(([v, big, small]) => { const l = document.createElement("label"), r = document.createElement("input"), b = document.createElement("span"), s = document.createElement("small"); l.className = "pc-o"; r.type = "radio"; r.name = name; r.value = v; b.textContent = big; l.append(r, b); if (small) { s.textContent = small; l.append(s); } box.append(l); }); };
    pick($(".pc-d"), "day", list.map(d => [iso(d), fmt(d, { weekday: "short" }), fmt(d, { month: "short", day: "numeric" })])); pick($(".pc-t"), "part", [["morning", T(w.am)], ["afternoon", T(w.pm)], ["evening", T(w.eve)]]);
    for (const e of $(".pc-d").querySelectorAll("span,small")) e.setAttribute("translate", "no");
    const f = $("form"), say = s => { $(".pc-s").textContent = s ? T(s) : ""; }; f.addEventListener("input", () => say(""));
    f.addEventListener("submit", async e => {
      e.preventDefault(); const m = $("#pcM"), email = m.value.trim(), miss = ["day", "part"].find(n => !f.querySelector(`[name=${n}]:checked`)); if (miss) { say(w["no" + miss]); f.querySelector(`[name=${miss}]`).focus(); return; }
      // who reads Chinese is as likely to be on WeChat as to read an email; the same two ways as the home page's other sheet (site/landing.js, contactOk)
      const how = /^[^@\s<>"]{1,64}@[^@\s<>"]+\.[a-z]{2,}$/i.test(email) ? "email" : zh && /^[A-Za-z0-9_+-]{5,30}$/.test(email) ? "wechat" : ""; if (!how) { say(w.bad); m.focus(); return; }
      const g = $("button.pc-g"), v = n => (f.querySelector(`[name=${n}]:checked`) || {}).value || "", id = uuid(), day = v("day"), part = v("part"); g.disabled = true; g.textContent = T(w.wait); say("");
      const row = { client_id: id, source: "call", industry: "call", contact_method: how, email: how === "email" ? email : null, wechat: how === "wechat" ? email : null, page_lang: document.documentElement.lang || "en", market: null, answers: { day, part, zone, what: $("#pcW").value.trim().slice(0, 200) }, page_url: (location.origin + location.pathname).slice(0, 500), referrer: (document.referrer || "").slice(0, 500), user_agent: navigator.userAgent.slice(0, 300) };
      try { const r = await fetch(URL_, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) }); if (!r.ok) throw r.status; }
      catch { say(w.err); g.disabled = false; g.textContent = T(w.go); return; }
      fetch(URL_.replace("rest/v1/plan_requests", "functions/v1/intent"), { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lead: id }) }).catch(() => { /* it's saved all the same */ });
      track("call_request", { part }); const end = $(".pc-e"), d = list.find(x => iso(x) === day) || list[0], h = document.createElement("h2"), p = document.createElement("p"), b = document.createElement("b"); h.textContent = T(w.done); p.textContent = T(how === "email" ? w.next : w.add); for (const [t, own] of [[fmt(d, { weekday: "long", month: "long", day: "numeric" }) + (zh ? "，" : ", "), 1], [T({ morning: w.am, afternoon: w.pm, evening: w.eve }[part] || ""), 0]]) { const x = document.createElement("span"); x.textContent = t; if (own) x.setAttribute("translate", "no"); b.append(x); } end.append(h, b, p); f.hidden = true; end.hidden = false; end.focus();
    });
    $(".pc-x").addEventListener("click", () => D.close()); D.addEventListener("click", e => { if (e.target === D) D.close(); }); D.addEventListener("close", () => { D.remove(); D = null; });
    document.body.append(D); D.showModal(); track("call_open", { from: o.from || "" }); return D;
  }
  window.placettaCall = { open, days, iso };
})();
