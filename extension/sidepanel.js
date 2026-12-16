/* Odelia in Chrome: the side panel. Sign in with the code Placetta emails (an existing account only), pick the
   workspace. Saudade (below) fills the whole page at once from what the owner approved, by voice or by button; or say a
   task and Odelia works it one step at a time: read the page, ask Placetta's server for the next step (the server
   holds Odelia's instructions and the hard rules, supabase/functions/browser-step), and do it. A step that files, pays,
   sends or agrees waits for the owner's Approve; a password, code, card, ID number or CAPTCHA is the owner's to do.
   The project address and its publishable key are public (the web app ships the same two); nothing secret is here. */
const URL_ = "https://esquxzcfsylffuijvzec.supabase.co", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
const zh = /^zh/i.test(chrome.i18n.getUILanguage());
const T = zh ? {
  hi: "在当前网页上与 Odelia 一起办事", hiP: "用您的快哉账号邮箱登录，我们会发送一个验证码。", send: "发送验证码", verify: "登录", out: "退出",
  start: "开始", stopB: "停止", fine: "Odelia 只在您打开的标签页上操作。提交、付款、发送和同意前都会先问您；密码、验证码、银行卡、证件号码和人机验证由您亲自完成。",
  task: "要 Odelia 做什么？例如：在这个网站上填好营业执照续期表，提交前让我确认。", approve: "批准", skip: "跳过", cont: "继续", answer: "回复", stopped: "已停止。",
  noAcct: "这个邮箱还没有快哉账号。请先在 placetta.com 注册。", codeSent: "验证码已发送到 ", bad: "验证码不对或已过期。", err: "出了点问题：", done: "完成：", noWs: "这个账号还没有工作区。", captcha: "登录需要人机验证。请在 placetta.com 登录一次后再试。",
  sdName: "Saudade", sdTag: "Odelia 一次填好整页。您看着她填；凡是提交、付款或发送，都要您点“批准”。", from: "填写依据", facts: "您的企业资料",
  showB: "给我看", fillB: "填好", undoB: "撤销", talkB: "说话", talkOn: "正在听", nextB: "下一页", reviewB: "核对并提交", siteOff: "在此网站关闭",
  activity: "记录", export: "导出", or: "或者告诉 Odelia 要做什么，她会一步一步来：", noBoxes: "此页面没有需要填写的栏目。",
  ready: (n, m, k) => `已准备好：Odelia 能填 ${n} 个栏目，${m} 个待您确认，${k} 个只能由您填写。`,
  filled: (n, ms) => `${ms} 毫秒填好 ${n} 个栏目。没有调用模型。`, heardFilled: (said, n, ms) => `听到“${said}”。${ms} 毫秒后填好 ${n} 个栏目。`,
  mapping: "Odelia 正在读取这份表格的其余部分，只读一次。", mapped: (n, s) => `Odelia 读了一次表格的其余部分（${s} 秒）：又填好 ${n} 个栏目。下次这份表格无需调用模型即可填好。`,
  shown: (n, g) => `页面上已标出 ${n} 个值${g ? `，其中 ${g} 个是 Odelia 的猜测（虚线框），请核对` : ""}。点一个即可填入，或者说“填好”。`,
  undone: (n) => `已还原 ${n} 个栏目。`, tookOver: "您接手了，Odelia 已停下。说“填好”或点“填好”继续。", stopped2: "已停止。",
  noNext: "这里没有明确的“下一页”按钮。请您自己点，Odelia 会接着填。", reviewTitle: "请核对 Odelia 填写的内容，然后批准。您批准后，她才会点表格自己的提交按钮。",
  noSubmit: "Odelia 无法确定哪个按钮会提交这份表格。准备好后请您自己点。", submitted: "已按您的批准提交。", siteIsOff: "Saudade 已在此网站关闭。",
  noVoice: "这个 Chrome 没有语音识别。请改用打字或按钮。", voiceNet: "这里无法连接 Chrome 的语音服务。请改用打字或按钮。", micAsk: "请在刚打开的标签页中允许使用麦克风，然后再点“说话”。",
  captchaStop: "此页面需要人机验证。请您亲自完成，Odelia 会等您。", noPage: "请先打开一个网页。", noSource: "还没有可用于填写的已批准资料。请先在快哉中添加企业资料。",
  meter: (u, l) => `今日模型用量：${u} / ${l}`, calls: (n) => (n ? `此页面调用模型 ${n} 次。` : "此页面没有调用模型。"), notBuilt: "此副本未构建 Saudade 的规则。请运行 npm run extension:build。", kept: "已记住这份表格。下次无需调用模型即可填好。",
} : {
  hi: "Work with Odelia on the page you have open", hiP: "Sign in with your Placetta email. We'll send you a code.", send: "Send code", verify: "Sign in", out: "Sign out",
  start: "Start", stopB: "Stop", fine: "Odelia works only in the tab you have open. She asks before anything is filed, paid, sent or agreed to; passwords, codes, cards, ID numbers and CAPTCHAs are yours to enter.",
  task: "What should Odelia do? For example: fill in the license renewal on this site and let me check before it's submitted.", approve: "Approve", skip: "Skip", cont: "Continue", answer: "Reply", stopped: "Stopped.",
  noAcct: "There's no Placetta account for that email. Sign up at placetta.com first.", codeSent: "Code sent to ", bad: "That code is wrong or has expired.", err: "Something went wrong: ", done: "Done: ", noWs: "This account has no workspace yet.", captcha: "Sign-in needs a human check. Sign in once at placetta.com, then try again.",
  sdName: "Saudade", sdTag: "Odelia fills the whole page at once. You watch, and you approve anything that files, pays or sends.", from: "Fill from", facts: "Your business facts",
  showB: "Show me", fillB: "Do it", undoB: "Undo", talkB: "Talk", talkOn: "Listening", nextB: "Next page", reviewB: "Review and submit", siteOff: "Off on this site",
  activity: "Activity", export: "Export", or: "Or tell Odelia what to do, and she works it step by step:", noBoxes: "No boxes to fill on this page.",
  ready: (n, m, k) => `Ready: ${n} boxes Odelia can fill, ${m} to check, ${k} only you type.`,
  filled: (n, ms) => `Filled ${n} boxes in ${ms} ms. No model call.`, heardFilled: (said, n, ms) => `Heard "${said}". ${n} boxes filled ${ms} ms later.`,
  mapping: "Odelia is reading the rest of this form, once.", mapped: (n, s) => `Odelia read the rest of the form once (${s} s): ${n} more boxes. Next time this form fills with no model call.`,
  shown: (n, g) => `${n} values shown on the page${g ? `, ${g} of them Odelia's guess (dashed): check those` : ""}. Tap one to fill it, or say "fill it".`,
  undone: (n) => `Put back ${n} boxes.`, tookOver: "You took over, so Odelia stopped. Say \"fill it\" or tap Do it to go on.", stopped2: "Stopped.",
  noNext: "There's no clear Next button here. Click it yourself and Odelia carries on.", reviewTitle: "Check what Odelia filled, then approve. She clicks the form's own submit button only after you do.",
  noSubmit: "Odelia can't tell which button submits this form. Click it yourself when you're ready.", submitted: "Submitted on your approval.", siteIsOff: "Saudade is off on this site.",
  noVoice: "This Chrome has no speech engine. Type or use the buttons instead.", voiceNet: "Chrome's speech service can't be reached from here. Type or use the buttons instead.", micAsk: "Allow the microphone in the tab that just opened, then tap Talk again.",
  captchaStop: "This page asks for a CAPTCHA. Solve it yourself; Odelia waits.", noPage: "Open a web page first.", noSource: "Nothing approved to fill from yet. Add your business facts in Placetta first.",
  meter: (u, l) => `Today: ${u} of ${l} model tokens`, calls: (n) => (n ? `${n} model call on this page.` : "No model call on this page."), notBuilt: "Saudade's rules aren't built in this copy. Run npm run extension:build.", kept: "Odelia will remember this form. Next time it fills with no model call.",
};
const $ = (id) => document.getElementById(id);
document.documentElement.lang = zh ? "zh-CN" : "en";
document.querySelectorAll("[data-t]").forEach((e) => (e.textContent = typeof T[e.dataset.t] === "string" ? T[e.dataset.t] : ""));
$("task").placeholder = T.task; $("email").placeholder = "you@company.com"; $("code").placeholder = "123456"; $("out").textContent = T.out;

/* ------------------------------------------------------------------ the session, kept in this browser only */
let S = null;   // { access_token, refresh_token, expires_at, email }
const store = { get: () => chrome.storage.local.get("s").then((x) => x.s || null), set: (s) => chrome.storage.local.set({ s }), clear: () => chrome.storage.local.remove("s") };
const keep = (d, email) => ({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + (d.expires_in || 3600) * 1000, email });
async function auth(path, body) {
  const r = await fetch(URL_ + "/auth/v1/" + path, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(d.msg || d.error_description || d.message || String(r.status)); e.code = d.error_code || d.code || r.status; throw e; }
  return d;
}
async function token() {
  if (S && S.expires_at - Date.now() < 60_000) { S = keep(await auth("token?grant_type=refresh_token", { refresh_token: S.refresh_token }), S.email); await store.set(S); }
  return S && S.access_token;
}
async function api(path, init) {
  const t = await token();
  const r = await fetch(URL_ + path, { ...init, headers: { apikey: KEY, Authorization: "Bearer " + t, "Content-Type": "application/json", ...((init && init.headers) || {}) } });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401) { await signOut(); throw new Error(d.error ? d.error.message : "Sign in again."); }
  if (!r.ok) throw new Error((d.error && d.error.message) || d.message || String(r.status));
  return d;
}

let email = "";
$("emailForm").onsubmit = async (e) => {
  e.preventDefault(); $("signErr").textContent = "";
  email = $("email").value.trim().toLowerCase();
  try { await auth("otp", { email, create_user: false }); $("emailForm").hidden = true; $("codeForm").hidden = false; $("signErr").textContent = T.codeSent + email; $("code").focus(); }
  catch (x) { $("signErr").textContent = /captcha/i.test(String(x.code) + x.message) ? T.captcha : /not.?found|signup|otp_disabled|422/i.test(String(x.code) + x.message) ? T.noAcct : T.err + x.message; }
};
$("codeForm").onsubmit = async (e) => {
  e.preventDefault();
  try { S = keep(await auth("verify", { type: "email", email, token: $("code").value.trim() }), email); await store.set(S); show(); }
  catch { $("signErr").textContent = T.bad; }
};
async function signOut() { S = null; await store.clear(); show(); }
$("out").onclick = signOut;

async function show() {
  $("signin").hidden = !!S; $("work").hidden = !S; $("out").hidden = !S;
  $("emailForm").hidden = false; $("codeForm").hidden = true;
  if (!S) return;
  try {
    const list = await api("/rest/v1/workspaces?select=id,name&order=name");
    $("ws").innerHTML = "";
    for (const w of list) { const o = document.createElement("option"); o.value = w.id; o.textContent = w.name; $("ws").appendChild(o); }
    const last = (await chrome.storage.local.get("ws")).ws;
    if (last && list.some((w) => w.id === last)) $("ws").value = last;
    $("ws").hidden = list.length < 2;
    if (!list.length) say(T.noWs, "sys");
    else await sources();
  } catch (x) { say(T.err + x.message, "sys"); }
}
$("ws").onchange = () => { chrome.storage.local.set({ ws: $("ws").value }); sources().catch((x) => stat(T.err + x.message)); };

/* ------------------------------------------------------------------ the loop */
const say = (text, cls) => { const li = document.createElement("li"); li.textContent = text; if (cls) li.className = cls; $("log").appendChild(li); li.scrollIntoView({ block: "end" }); };
const tab = (msg) => chrome.runtime.sendMessage(msg).then((r) => { if (!r || !r.ok) throw new Error((r && r.error) || "The tab didn't answer."); return r.result; });
/* the owner's answer to a card: resolves with "yes", "no" or the text they typed */
function ask(text, yes, no, input, list) {
  $("card").hidden = false; $("cardText").textContent = text; $("yes").textContent = yes;
  $("cardList").hidden = !list; $("cardList").innerHTML = "";
  for (const line of list || []) { const li = document.createElement("li"); li.textContent = line; $("cardList").appendChild(li); }
  $("no").hidden = !no; if (no) $("no").textContent = no;
  $("answer").hidden = !input; $("answer").value = "";
  if (input) $("answer").focus();
  return new Promise((done) => {
    const end = (v) => { $("card").hidden = true; $("yes").onclick = $("no").onclick = null; done(v); };
    $("yes").onclick = () => end(input ? $("answer").value.trim() || "yes" : "yes");
    $("no").onclick = () => end("no");
    stopper = () => end("stop");
  });
}
let running = false, stopper = null;
$("stop").onclick = () => { running = false; if (stopper) stopper(); };

$("taskForm").onsubmit = async (e) => {
  e.preventDefault();
  if (running) return;
  let task = $("task").value.trim(); if (!task) return;
  running = true; $("go").disabled = true; $("stop").hidden = false; $("task").value = "";
  say(task, "me");
  const steps = [];
  try {
    await tab({ cmd: "glow", on: true }).catch(() => {});
    while (running) {
      const page = await tab({ cmd: "read" });
      const { verdict: v } = await api("/functions/v1/browser-step", { method: "POST", body: JSON.stringify({ workspace_id: $("ws").value, task, lang: zh ? "zh" : "en", steps, page }) });
      if (!running) break;
      if (v.stop) {
        say(v.stop[zh ? "zh" : "en"], "sys");
        const a = await ask(v.stop[zh ? "zh" : "en"], T.cont, T.stopB);
        if (a !== "yes") break;
        steps.push({ note: "the owner did it: " + v.reason });
        continue;
      }
      let act = v.go || v.approve;
      if (act.kind === "done") { say(T.done + act.summary); break; }
      if (act.kind === "ask") {
        say(act.question);
        const a = await ask(act.question, T.answer, T.stopB, true);
        if (a === "no" || a === "stop") break;
        say(a, "me"); steps.push({ asked: act.question, owner: a }); continue;
      }
      if (act.say) say(act.say);
      if (v.approve) {
        const a = await ask(v.why[zh ? "zh" : "en"], T.approve, T.skip);
        if (a === "stop") break;
        if (a === "no") { steps.push({ action: act, result: "the owner said no" }); task += zh ? "\n（所有者拒绝了这一步。）" : "\n(The owner declined that step.)"; continue; }
      }
      const r = await tab({ cmd: "do", action: act });
      steps.push({ action: act, result: r && r.ok === false ? r.error : "ok" });
    }
  } catch (x) { say(T.err + x.message, "sys"); }
  finally {
    if (!running) say(T.stopped, "sys");
    running = false; $("go").disabled = false; $("stop").hidden = true; $("card").hidden = true; stopper = null;
    tab({ cmd: "glow", on: false }).catch(() => {});
  }
};


/* ------------------------------------------------------------------ Saudade: the whole page at once
   The page is read and planned the moment it loads (content.js scan, extension/src/plan.ts planPage), so "Do it" or
   "fill it" only has to type: every box in one pass, in milliseconds, with no model call. A box no rule and no kept
   map can place goes to the server once for the whole page (browser-step "map": labels and field names, never a
   value). Once the owner moves on or approves, the page's map is kept in this browser, and the same form fills with no
   model call from then on. The owner's own key or click stops Odelia before her next box; Esc twice stops her; voice
   starts and stops anything, and only a click on Approve files, pays or sends. */
const SD = globalThis.Saudade;
const sd = { tab: null, url: "", page: null, plan: null, mapped: {}, auto: false, calls: 0, sources: [], payload: null, off: null, listening: false, filled: [] };
const stat = (t) => { $("sdStat").textContent = t; };
const hostOf = (u) => { try { return new URL(u).hostname; } catch { return ""; } };
const formOf = (u) => { try { const x = new URL(u); return x.hostname + x.pathname; } catch { return ""; } };
const nf = (n) => Number(n || 0).toLocaleString(zh ? "zh-CN" : "en-US");
const ms = (n) => (n < 10 ? n.toFixed(1) : Math.round(n));

async function activeTab() {
  const [t] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!t || !/^https?:/.test(t.url || "")) throw new Error(T.noPage);
  return t;
}
/** one call on window.__odelia in the owner's tab; content.js goes in first (it runs once a page) */
async function inTab(name, arg) {
  const t = await activeTab();
  if (sd.tab !== t.id || sd.url !== t.url) { sd.tab = t.id; sd.url = t.url; sd.page = null; sd.plan = null; sd.calls = 0; }
  await chrome.scripting.executeScript({ target: { tabId: t.id }, files: ["content.js"] });
  const [r] = await chrome.scripting.executeScript({ target: { tabId: t.id }, func: (n, a) => window.__odelia[n](a), args: [name, arg ?? null] });
  return r && r.result;
}

/** What Odelia may fill from: the business facts, then the workspace's recent filings, each with its approved lines */
async function sources() {
  const ws = $("ws").value;
  sd.sources = []; $("src").innerHTML = ""; sd.payload = null; sd.off = null; $("wsOff").hidden = true;
  if (!ws) return;
  const [w] = await api(`/rest/v1/workspaces?select=facts:state->facts,chromeOff:state->chromeOff&id=eq.${encodeURIComponent(ws)}`);
  if (w && w.chromeOff === true) { sd.off = zh ? "此工作区已关闭浏览器中的 Odelia。所有者可以在设置中开启。" : "Odelia in Chrome is off for this workspace. An owner can turn it on in Settings."; $("wsOff").textContent = sd.off; $("wsOff").hidden = false; }
  const facts = Array.isArray(w && w.facts) ? w.facts : [];
  const fromFacts = { fields: facts.filter((f) => f && f.label && f.value).map((f) => ({ label: { en: f.label.en || f.label.zh, zh: f.label.zh || f.label.en }, value: String(f.value.en || f.value.zh || "") })) };
  if (fromFacts.fields.length) sd.sources.push({ id: "facts", name: T.facts, payload: fromFacts });
  const filings = await api(`/rest/v1/filings?select=id,title,payload,status&workspace_id=eq.${encodeURIComponent(ws)}&status=neq.canceled&order=updated_at.desc&limit=15`).catch(() => []);
  for (const f of filings) if (f.payload && Array.isArray(f.payload.fields) && f.payload.fields.length) sd.sources.push({ id: f.id, name: (f.title && (f.title[zh ? "zh" : "en"] || f.title.en)) || f.id, payload: { fields: f.payload.fields } });
  for (const x of sd.sources) { const o = document.createElement("option"); o.value = x.id; o.textContent = x.name; $("src").appendChild(o); }
  const last = (await chrome.storage.local.get("src")).src;
  if (last && sd.sources.some((x) => x.id === last)) $("src").value = last;
  pick();
}
function pick() {
  const x = sd.sources.find((y) => y.id === $("src").value) || sd.sources[0];
  sd.payload = x && SD ? SD.cleanPayload(x.payload) : null;
  sd.plan = null;
  if (!SD) stat(T.notBuilt); else if (!sd.payload || !sd.payload.fields.length) stat(T.noSource); else look().catch(() => {});
}
$("src").onchange = () => { chrome.storage.local.set({ src: $("src").value }); pick(); };

/* the maps kept in this browser: workspace, then the form's address, then box key to field name (never a value) */
async function recipeFor(url) { const r = (await chrome.storage.local.get("recipes")).recipes || {}; return ((r[$("ws").value] || {})[formOf(url)]) || {}; }
async function keepRecipe() {
  if (!SD || !sd.page) return;
  const now = await inTab("scan").catch(() => null);
  const owner = new Set(((now && now.boxes) || []).filter((b) => b.owner).map((b) => SD.boxKey(b)));
  const map = SD.recipeOf(sd.filled.filter((e) => !owner.has(e.key)));
  if (!Object.keys(map).length) return;
  const all = (await chrome.storage.local.get("recipes")).recipes || {}, ws = $("ws").value, form = formOf(sd.page.url);
  all[ws] = all[ws] || {}; all[ws][form] = { ...(all[ws][form] || {}), ...map };
  await chrome.storage.local.set({ recipes: all });
}
async function offHere() { const t = await activeTab().catch(() => null); const off = (await chrome.storage.local.get("offSites")).offSites || []; return !!t && off.includes(hostOf(t.url)); }
$("siteOff").onchange = async () => {
  const t = await activeTab().catch(() => null); if (!t) return;
  const h = hostOf(t.url), off = new Set((await chrome.storage.local.get("offSites")).offSites || []);
  if ($("siteOff").checked) { off.add(h); stopAll(); stat(T.siteIsOff); } else { off.delete(h); look().catch(() => {}); }
  await chrome.storage.local.set({ offSites: [...off] });
};

/* the activity list: kept here (the last 200), and each line in the workspace's audit trail (browser-step "log") */
async function note(kind, text, fields, boxes, took, calls) {
  const a = (await chrome.storage.local.get("activity")).activity || [];
  a.unshift({ at: new Date().toISOString(), kind, text, host: sd.page ? hostOf(sd.page.url) : "" });
  await chrome.storage.local.set({ activity: a.slice(0, 200) });
  if (!$("sdLog").hidden) drawLog();
  api("/functions/v1/browser-step", { method: "POST", body: JSON.stringify({ mode: "log", workspace_id: $("ws").value, lang: zh ? "zh" : "en", url: sd.page ? sd.page.url : "", kind, fields: fields || [], boxes: boxes || 0, ms: took || 0, calls: calls || 0 }) })
    .then((d) => meter(d.meter)).catch(() => {});
}
async function drawLog() {
  const a = (await chrome.storage.local.get("activity")).activity || [];
  $("sdLog").innerHTML = "";
  for (const x of a.slice(0, 40)) { const li = document.createElement("li"); li.textContent = `${new Date(x.at).toLocaleTimeString(zh ? "zh-CN" : "en-US", { hour: "2-digit", minute: "2-digit" })}  ${x.host}  ${x.text}`; $("sdLog").appendChild(li); }
}
$("sdLogB").onclick = () => { $("sdLog").hidden = !$("sdLog").hidden; $("sdExport").hidden = $("sdLog").hidden; if (!$("sdLog").hidden) drawLog(); };
$("sdExport").onclick = async () => {
  const a = (await chrome.storage.local.get("activity")).activity || [];
  const url = URL.createObjectURL(new Blob([JSON.stringify(a, null, 2)], { type: "application/json" }));
  const link = document.createElement("a"); link.href = url; link.download = "odelia-chrome-activity.json"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};
function meter(m) { if (m && m.limit) $("sdMeter").textContent = T.meter(nf(m.used), nf(m.limit)); }

/** Read the page and plan it, before the owner asks */
async function look() {
  if (!SD || !sd.payload || sd.off) return null;
  if (await offHere()) { $("siteOff").checked = true; stat(T.siteIsOff); return null; }
  $("siteOff").checked = false;
  const page = await inTab("scan");
  page.boxes = page.boxes.map((b) => ({ ...b, key: SD.boxKey(b) }));
  sd.page = page;
  const recipe = await recipeFor(page.url);
  sd.plan = SD.planPage(sd.payload, page.boxes, page.url, recipe, sd.mapped[formOf(page.url)] || {});
  if ([...(page.frames || []), ...(page.markers || [])].some((m) => /recaptcha|hcaptcha|turnstile|captcha|arkoselabs|funcaptcha|geetest/i.test(m))) { stat(T.captchaStop); sd.auto = false; return sd.plan; }
  const empty = (e) => { const b = page.boxes.find((x) => x.i === e.i); return b && !b.filled && !b.owner; };
  const sure = sd.plan.entries.filter((e) => e.sure && empty(e)).length, guess = sd.plan.entries.filter((e) => !e.sure && empty(e)).length;
  if (sd.auto) { await inTab("watch", true); await fill(false); }
  else stat(page.boxes.length ? T.ready(sure, guess + sd.plan.open.filter((b) => !b.filled).length, sd.plan.secret.length) + " " + T.calls(sd.calls) : T.noBoxes);
  return sd.plan;
}

/** Fill every box the plan is sure of, in one pass; then, on an explicit ask, read the rest of the form once */
async function fill(asked, heard) {
  if (!SD || !sd.payload || sd.off || (await offHere())) return;
  if (asked) { await inTab("resume"); sd.auto = true; await inTab("watch", true); }
  if (!sd.plan || asked) await look();
  if (!sd.plan) return;
  const page = sd.page, byI = new Map(page.boxes.map((b) => [b.i, b]));
  const todo = sd.plan.entries.filter((e) => e.sure && byI.get(e.i) && !byI.get(e.i).filled && !byI.get(e.i).owner);
  const r = todo.length ? await inTab("burst", todo.map(({ i, value }) => ({ i, value }))) : { ok: true, done: [], ms: 0 };
  if (r.paused) { sd.auto = false; stat(T.tookOver); return; }
  const done = new Set(r.done), got = todo.filter((e) => done.has(e.i));
  sd.filled.push(...got);
  const heardMs = heard ? performance.now() - heard.at : 0;
  if (got.length) {
    stat(heard ? T.heardFilled(heard.said, got.length, ms(heardMs)) : T.filled(got.length, ms(r.ms)));
    note("fill", T.filled(got.length, ms(r.ms)), [...new Set(got.map((e) => e.field))], got.length, r.ms, 0);
  }
  $("sdReview").hidden = !sd.filled.length;
  // a form no one has mapped: the model reads all its boxes once, and its map corrects any rules pick it disagrees with
  // (a rules pick is right 93% of the time on never-seen forms, a mapped one 99.8%: docs/SAUDADE.md); a kept form
  // with new boxes: only those
  const rest = sd.plan.open.filter((b) => !b.filled && !b.owner), form = formOf(page.url);
  const known = Object.keys(await recipeFor(page.url)).length > 0;
  if (asked && !sd.mapped[form] && (!known || rest.length)) await mapRest(known ? rest : page.boxes.filter((b) => !b.owner && !SD.secretBox(b)));
  else if (!got.length && asked) stat(page.boxes.length ? T.ready(0, rest.length, sd.plan.secret.length) : T.noBoxes);
}
async function mapRest(rest) {
  const t0 = performance.now(), form = formOf(sd.page.url);
  stat(T.mapping);
  try {
    const d = await api("/functions/v1/browser-step", { method: "POST", body: JSON.stringify({
      mode: "map", workspace_id: $("ws").value, lang: zh ? "zh" : "en", url: sd.page.url, title: sd.page.title,
      boxes: rest.map((b) => ({ k: b.key, label: b.label, name: b.name, id: b.id, type: b.type, tag: b.tag, hint: b.hint, options: b.options })),
      fields: sd.payload.fields.map((f) => f.label.en),
    }) });
    sd.calls++; meter(d.meter);
    sd.mapped[form] = SD.readMap(d.pairs, sd.page.boxes, sd.payload);
    await look();
    // where the map and a box Odelia already filled disagree, the map's value goes in (never over the owner's typing)
    const mine = new Map(sd.filled.map((e) => [e.key, e.value]));
    const fix = sd.plan.entries.filter((e) => e.source === "model" && mine.has(e.key) && mine.get(e.key) !== e.value);
    if (fix.length) {
      const r = await inTab("burst", fix.map(({ i, value }) => ({ i, value })));
      const done = new Set(r.done || []);
      sd.filled = sd.filled.filter((e) => !fix.some((x) => x.key === e.key && done.has(x.i))).concat(fix.filter((x) => done.has(x.i)));
    }
    const before = sd.filled.length;
    await fill(false);
    stat(T.mapped(sd.filled.length - before + fix.length, ((performance.now() - t0) / 1000).toFixed(1)));
  } catch (x) { stat(T.err + x.message); }
}
async function guideOn() {
  if (!SD || !sd.payload || sd.off || (await offHere())) return;
  await look();
  if (!sd.plan) return;
  const byI = new Map(sd.page.boxes.map((b) => [b.i, b]));
  const list = sd.plan.entries.filter((e) => byI.get(e.i) && !byI.get(e.i).filled && !byI.get(e.i).owner);
  const r = await inTab("guide", list);
  stat(r.shown ? T.shown(r.shown, list.filter((e) => !e.sure).length) : T.noBoxes);
}
async function undo() {
  const r = await inTab("undo");
  sd.filled = []; $("sdReview").hidden = true; sd.auto = false;
  stat(T.undone(r.undone));
  if (r.undone) note("undo", T.undone(r.undone), [], r.undone, r.ms, 0);
}
async function next() {
  if (!sd.page) await look();
  if (!sd.page) return;
  const i = SD.nextButton(sd.page.buttons);
  if (i == null) { stat(T.noNext); return; }
  await keepRecipe();
  await inTab("press", i);
  note("next", T.nextB, [], 0, 0, 0);
}
async function review() {
  if (!sd.filled.length || !sd.page) return;
  const lines = sd.filled.slice(-40).map((e) => `${e.field}: ${e.value}`);
  const a = await ask(T.reviewTitle, T.approve, T.skip, false, lines);
  if (a !== "yes") return;
  await look();
  const i = SD.commitButton(sd.page.buttons);
  if (i == null) { stat(T.noSubmit); return; }
  await keepRecipe();
  await inTab("press", i);
  stat(T.submitted); sd.filled = []; $("sdReview").hidden = true;
  note("submit", T.submitted, [], 0, 0, 0);
}
async function stopAll(said) {
  sd.auto = false;
  await inTab("watch", false).catch(() => {});
  stat(T.stopped2);
  if (said) note("stop", T.stopped2, [], 0, 0, 0);
}
const guard = (f) => () => f().catch((x) => stat(T.err + x.message));
$("sdShow").onclick = guard(guideOn); $("sdFill").onclick = guard(() => fill(true)); $("sdUndo").onclick = guard(undo);
$("sdNext").onclick = guard(next); $("sdReview").onclick = guard(review);

/* what the page says back: it grew new boxes, the owner took over, or pressed Esc twice */
let changing = 0;
chrome.runtime.onMessage.addListener((m, sender) => {
  if (!m || !m.saudade || !sender.tab || sender.tab.id !== sd.tab) return;
  if (m.saudade === "takeover") { sd.auto = false; stat(T.tookOver); note("takeover", T.tookOver, [], 0, 0, 0); }
  else if (m.saudade === "stop") stopAll(true);
  else if (m.saudade === "changed" && sd.auto) { clearTimeout(changing); changing = setTimeout(() => look().catch(() => {}), 60); }
});
chrome.tabs.onActivated.addListener(() => { sd.page = null; sd.plan = null; look().catch(() => {}); });
chrome.tabs.onUpdated.addListener((id, info) => { if (id === sd.tab && info.status === "complete") { sd.page = null; sd.plan = null; look().catch(() => {}); } });

/* voice: a command acts on the words heard so far, before the sentence ends */
const Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
let rec = null;
function talk(on) {
  if (!Rec) { stat(T.noVoice); return; }
  sd.listening = on; $("sdTalk").textContent = on ? T.talkOn : T.talkB; $("sdTalk").setAttribute("aria-pressed", String(on));
  if (!on) { if (rec) rec.stop(); rec = null; $("heard").textContent = ""; return; }
  const done = new Set();
  rec = new Rec(); rec.lang = zh ? "zh-CN" : "en-US"; rec.continuous = true; rec.interimResults = true;
  rec.onresult = (ev) => {
    const at = performance.now();
    for (let k = ev.resultIndex; k < ev.results.length; k++) {
      const said = ev.results[k][0].transcript.trim(), c = SD && SD.commandOf(said);
      $("heard").textContent = said;
      if (c && !done.has(k + c)) { done.add(k + c); run(c, { at, said }); }
    }
  };
  rec.onerror = (e) => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") { talk(false); stat(T.micAsk); chrome.tabs.create({ url: chrome.runtime.getURL("mic.html") }); }
    else if (e.error === "network") { talk(false); stat(T.voiceNet); }
  };
  rec.onend = () => { if (sd.listening && rec) try { rec.start(); } catch { /* already listening */ } };
  try { rec.start(); } catch { talk(false); }
}
function run(c, heard) {
  const go = { fill: () => fill(true, heard), show: guideOn, undo, next, stop: () => stopAll(true), review }[c];
  if (go) go().catch((x) => stat(T.err + x.message));
}
$("sdTalk").onclick = () => talk(!sd.listening);
chrome.runtime.onMessage.addListener((m, sender) => { if (m && m.listen && !sender.tab) talk(!sd.listening); });
if (!SD) stat(T.notBuilt);

store.get().then((s) => { S = s; show(); });
