/* Spectre: the side panel. Sign in with the code Placetta emails (an existing account only), pick the workspace, say
   the task; then, look by look: read the page, ask Placetta's server for the next steps (the server holds Odelia's
   instructions and the hard rules, supabase/functions/browser-step), and do them. One look can come back as a run of
   steps: the ones that stay on the page (typing, choosing, ticking) are done back to back in the tab, and the run's
   last step (a click that may change the page) is done on its own. A step that files, pays, sends or agrees waits for
   the owner's Approve; a password, code, card, ID number or CAPTCHA is the owner's to do.
   The owner comes first: a click, key or scroll on the page hands it back to them until they tap Resume, and Stop (here,
   on the page, Esc twice, or the stop key) ends the task. A plan made before the owner touched the page is thrown away.

   2026-12-16, what Skydive does that fits one job:
   Do it or Show me. Show me is the same plan with the owner's hands: each step is framed on the page with what to type
     or press, she waits until they have done it, and "Do it for me" hands that one step back to her.
   Instant fill. The boxes that need no thinking (the legal name, the EIN, the one address) come back from the server
     with no model call and are typed at once, while the model plans the rest of the page as it will then read. The plan
     is used only when every box it assumed was filled as assumed; otherwise the page is read again.
   Never past what she hasn't read. Before the step that moves on, the page is checked against what was read: a box
     that appeared because of what was just chosen sends her back for another look.
   Say something while she works, typed or spoken: whatever she is doing stops there and she reads the page again with
     those words. What the owner wants every time is kept in this browser and sent with each look; Clear forgets it.
   Leaving the site waits for a yes, once per site per task. The meter says how much of the day's allowance is used.
   The project address and its publishable key are public (the web app ships the same two); nothing secret is here. */
const URL_ = "https://esquxzcfsylffuijvzec.supabase.co", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
const zh = /^zh/i.test(chrome.i18n.getUILanguage());
const T = zh ? {
  hi: "在当前网页上与 Odelia 一起办事", hiP: "用您的快哉账号邮箱登录，我们会发送一个验证码。", send: "发送验证码", verify: "登录", out: "退出", settings: "设置",
  helloH: "官方表格，看着她替您填好。", helloP: "打开办事机构自己的网页，再告诉 Odelia 要做什么。她先填好她知道的内容，每一步都让您看到；提交、付款、发送之前一定等您点头。",
  ideaDo: "替我填好这张网页", ideaShow: "教我自己填这张网页", ideaDoTask: "用我的企业资料填好这张网页上的表格，提交或付款之前先停下。", ideaShowTask: "一步一步教我填写这张网页上的表格。",
  modeDo: "她来做", modeShow: "教我做", modeA: "由谁来操作", start: "开始", stopB: "停止",
  fine: "Odelia 只在您开始任务时所在的标签页上操作，换到别的标签页她也不会跟过去。提交、付款、发送、同意以及离开当前网站之前都会先问您；密码、验证码、银行卡、证件号码和人机验证由您亲自完成。您一碰页面她就暂停；连按两次 Esc 即可停止。",
  ideaLive: "边说边办：Odelia 听您说，替您填",
  live: "实时", listening: "Odelia 在听，也在看这个网页。直接说话，或在下面打字。", connecting: "正在连接……", paused: "已暂停：页面在您手上。开口说话或点“继续”，Odelia 就接着做。", goOn: "继续", end: "结束", ended: "实时办理已结束。",
  review: "提交前请核对 Odelia 填写的内容：", micAsk: "需要使用麦克风。已打开一个新标签页，请在那里允许麦克风，然后回到这里再点“实时”。", noMic: "没有找到麦克风。", notWeb: "请先打开一个网页，例如纽约市的网上执照办理页面。", liveBusy: "请先停止当前任务，再开始实时办理。",
  task: "要 Odelia 在这张网页上做什么？", taskMore: "有话随时告诉 Odelia", approve: "批准", skip: "跳过", cont: "继续", answer: "回复", stopped: "已停止。",
  noAcct: "这个邮箱还没有快哉账号。请先在 placetta.com 注册。", codeSent: "验证码已发送到 ", bad: "验证码不对或已过期。", err: "出了点问题：", done: "完成：", noWs: "这个账号还没有工作区。", captcha: "登录需要人机验证。请在 placetta.com 登录一次后再试。",
  speed: "速度", careful: "仔细", normal: "正常", fast: "快速", doing: "正在页面上操作", resume: "继续", took: "页面交还给您了，Odelia 已暂停。准备好后点“继续”。", reading: "正在查看页面", waiting: "等您在侧边栏回复", holdNote: "等您确认",
  moved: "您动了页面，Odelia 重新查看。", again: "页面有变化，重新查看。", newPart: "页面上出现了新的内容，Odelia 先重新查看再继续。", count: (n, k, s) => `共 ${n} 步，查看页面 ${k} 次，用时 ${s} 秒`,
  instant: (n) => `正在直接用您的企业资料填写 ${n} 个栏位。`, doIt: "替我做这一步", open: "打开", openQ: (u) => `Odelia 建议打开 ${u}。`,
  everyL: "每次都这样做", everyP: "Odelia 每次办事都会照做。只保存在这个浏览器里，点“清除”即忘记。", everyHint: "例如：不要勾选任何营销选项。邮寄地址用门店地址。", save: "保存", forget: "清除", saved: "已保存。", cleared: "已清除。",
  keys: (o, s) => `按 ${o} 打开 Spectre，按 ${s} 可在 Chrome 任何地方让 Odelia 停下。`, keysNone: "可在 chrome://extensions/shortcuts 设置打开 Spectre 和停止 Odelia 的快捷键。",
  meter: (p) => `今天已用 Odelia 每日额度的 ${p}%`, meterLow: "今天已用 Odelia 每日额度不到 1%",
  micA: "说话", micNote: "Chrome 会把您的语音转成文字，音频可能会发送给 Google 处理。快哉只收到您发送的文字。", micLocal: "Chrome 正在这台电脑上把您的语音转成文字。快哉只收到您发送的文字。", micAllow: "Chrome 需要您允许使用麦克风，已为此打开一个标签页。", micErr: "麦克风没有成功，您可以直接打字。",
  offLimits: "该网站的条款不允许使用自动化工具，Odelia 不会读取或操作它。请打开办事机构自己的页面，再让她开始。",
  capped: "这个工作区今天的 Odelia 额度已用完。明天她可以继续，这一页您也可以自己完成。",
  words: { type: "正在填写：", select: "正在选择：", tick: "正在勾选：", click: "正在点击：", moving: "您在移动鼠标，Odelia 稍等", took: "页面在您手上，Odelia 已暂停", stop: "停止", resume: "继续", esc: "连按两次 Esc 可停止",
    gType: "请在“{n}”填写：{v}", gPick: "请在“{n}”选择：{v}", gTick: "请勾选：{n}", gClick: "请点击：{n}", gOwn: "这一栏请您亲自填写：{n}", yours: "轮到您", doIt: "替我做这一步" },
} : {
  hi: "Work with Odelia on the page you have open", hiP: "Sign in with your Placetta email. We'll send you a code.", send: "Send code", verify: "Sign in", out: "Sign out", settings: "Settings",
  helloH: "The official form, filled while you watch.", helloP: "Open the agency's own page, then tell Odelia what to do. She fills what she knows, shows you every step, and waits for your yes before anything is filed, paid or sent.",
  ideaDo: "Fill in this page for me", ideaShow: "Show me how to fill it in", ideaDoTask: "Fill in the form on this page from my business facts. Stop before anything is submitted or paid.", ideaShowTask: "Show me how to fill in the form on this page, one step at a time.",
  modeDo: "Do it", modeShow: "Show me", modeA: "Who does the steps", start: "Start", stopB: "Stop",
  fine: "Odelia works only in the tab you started her in, and never follows you to another. She asks before anything is filed, paid, sent or agreed to, and before leaving the site; passwords, codes, cards, ID numbers and CAPTCHAs are yours to enter. Touch the page and she pauses; Esc twice stops her.",
  ideaLive: "Talk it through: she listens and fills it in",
  live: "Live", listening: "Odelia is listening and watching this page. Talk, or type below.", connecting: "Connecting…", paused: "Paused: the page is yours. Speak, or press Go on, and Odelia carries on.", goOn: "Go on", end: "End", ended: "The live session ended.",
  review: "Check what Odelia filled before you submit:", micAsk: "Odelia needs the microphone. A new tab opened: allow the microphone there, then come back and press Live again.", noMic: "No microphone was found.", notWeb: "Open a web page first, such as NYC's online licensing page.", liveBusy: "Stop the task that's running first, then start Live.",
  task: "What should Odelia do on this page?", taskMore: "Tell Odelia something", approve: "Approve", skip: "Skip", cont: "Continue", answer: "Reply", stopped: "Stopped.",
  noAcct: "There's no Placetta account for that email. Sign up at placetta.com first.", codeSent: "Code sent to ", bad: "That code is wrong or has expired.", err: "Something went wrong: ", done: "Done: ", noWs: "This account has no workspace yet.", captcha: "Sign-in needs a human check. Sign in once at placetta.com, then try again.",
  speed: "Speed", careful: "Careful", normal: "Normal", fast: "Fast", doing: "Working on the page", resume: "Resume", took: "The page is yours. Odelia is paused. Tap Resume when you want her to carry on.", reading: "Reading the page", waiting: "Waiting for you in the side panel", holdNote: "Waiting for your yes",
  moved: "You touched the page, so Odelia is looking again.", again: "The page changed, so Odelia is looking again.", newPart: "Something new appeared on the page, so Odelia is reading it again before going on.",
  count: (n, k, s) => `${n} step${n === 1 ? "" : "s"} in ${k} look${k === 1 ? "" : "s"} at the page, ${s} second${s === 1 ? "" : "s"}`,
  instant: (n) => `Filling ${n} boxes straight from your business facts.`, doIt: "Do it for me", open: "Open it", openQ: (u) => `Odelia suggests opening ${u}.`,
  everyL: "Every time", everyP: "Odelia follows this on every task. It is kept in this browser only, and Clear forgets it.", everyHint: "For example: never tick marketing boxes. Use the store's address for mail.", save: "Save", forget: "Clear", saved: "Saved.", cleared: "Cleared.",
  keys: (o, s) => `${o} opens Spectre. ${s} stops Odelia from anywhere in Chrome.`, keysNone: "Set a key to open Spectre or to stop Odelia at chrome://extensions/shortcuts.",
  meter: (p) => `Today: ${p}% of Odelia's daily allowance used`, meterLow: "Today: under 1% of Odelia's daily allowance used",
  micA: "Speak", micNote: "Chrome turns your speech into text and may send the audio to Google to do it. Placetta gets only the words you send.", micLocal: "Chrome is turning your speech into text on this computer. Placetta gets only the words you send.", micAllow: "Chrome needs your OK to use the microphone. A tab has opened for that.", micErr: "The microphone didn't work. You can type instead.",
  offLimits: "This site's terms don't allow automated tools, so Odelia doesn't read it or act on it. Open the agency's own page and start her there.",
  capped: "Odelia has used today's allowance for this workspace. She can carry on tomorrow, or you can finish this page yourself.",
  words: { type: "Typing into ", select: "Choosing in ", tick: "Ticking ", click: "Clicking ", moving: "Waiting while you move the mouse", took: "The page is yours. Odelia is paused.", stop: "Stop", resume: "Resume", esc: "Esc twice stops",
    gType: "Type {v} into {n}", gPick: "Choose {v} in {n}", gTick: "Tick {n}", gClick: "Click {n}", gOwn: "Type this one yourself: {n}", yours: "Your turn", doIt: "Do it for me" },
};
const $ = (id) => document.getElementById(id);
document.documentElement.lang = zh ? "zh-CN" : "en";
document.querySelectorAll("[data-t]").forEach((e) => (e.textContent = T[e.dataset.t]));
$("task").placeholder = T.task; $("email").placeholder = "you@company.com"; $("code").placeholder = "123456"; $("out").textContent = T.out;
$("standing").placeholder = T.everyHint; $("mode").setAttribute("aria-label", T.modeA);
for (const [id, label] of [["go", T.start], ["mic", T.micA]]) { $(id).setAttribute("aria-label", label); $(id).title = label; }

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
  if (!r.ok) { const e = new Error((d.error && d.error.message) || d.message || String(r.status)); e.code = (d.error && d.error.code) || r.status; throw e; }
  return d;
}
const step = (body) => api("/functions/v1/browser-step", { method: "POST", body: JSON.stringify(body) });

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
  $("signin").hidden = !!S; $("work").hidden = !S; $("out").hidden = !S; $("gear").hidden = !S;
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
  } catch (x) { say(T.err + x.message, "sys"); }
}
$("ws").onchange = () => chrome.storage.local.set({ ws: $("ws").value });

/* ------------------------------------------------------------------ how she works: who does the steps, how fast, and
   what the owner wants every time. All three are kept in this browser, and a change in another window reaches this one. */
/* Careful shows every step (her cursor glides, then rests); Fast does each run at once. The same steps, the same rules. */
const SPEEDS = { careful: { glide: 420, dwell: 320 }, normal: { glide: 160, dwell: 50 }, fast: { glide: 0, dwell: 0 } };
let speed = "normal", mode = "do", standing = "";
function showPicks() {
  document.querySelectorAll("#speed button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.speed === speed)));
  document.querySelectorAll("#mode button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.mode === mode)));
}
document.querySelectorAll("#speed button").forEach((b) => (b.onclick = () => { speed = b.dataset.speed; chrome.storage.local.set({ speed }); showPicks(); }));
document.querySelectorAll("#mode button").forEach((b) => (b.onclick = () => { mode = b.dataset.mode; chrome.storage.local.set({ mode }); showPicks(); }));
chrome.storage.local.get(["speed", "mode", "standing", "micTold"]).then((x) => {
  if (SPEEDS[x.speed]) speed = x.speed;
  if (x.mode === "show" || x.mode === "do") mode = x.mode;
  standing = typeof x.standing === "string" ? x.standing.slice(0, 600) : "";
  $("standing").value = standing; showPicks();
});
chrome.storage.onChanged.addListener((c, area) => {
  if (area !== "local") return;
  if (c.speed && SPEEDS[c.speed.newValue]) speed = c.speed.newValue;
  if (c.mode && (c.mode.newValue === "show" || c.mode.newValue === "do")) mode = c.mode.newValue;
  if (c.standing) { standing = typeof c.standing.newValue === "string" ? c.standing.newValue.slice(0, 600) : ""; if (document.activeElement !== $("standing")) $("standing").value = standing; }
  showPicks();
});
$("gear").onclick = () => { const open = $("prefs").hidden; $("prefs").hidden = !open; $("gear").setAttribute("aria-expanded", String(open)); if (open) $("scroll").scrollTop = 0; };
$("saveStanding").onclick = () => { standing = $("standing").value.replace(/\s+/g, " ").trim().slice(0, 600); chrome.storage.local.set({ standing }); $("standingSaid").textContent = T.saved; };
$("clearStanding").onclick = () => { standing = ""; $("standing").value = ""; chrome.storage.local.remove("standing"); $("standingSaid").textContent = T.cleared; };
$("standing").oninput = () => { $("standingSaid").textContent = ""; };
/* the keys Chrome really gave (the owner may have changed them, or another extension may hold one) */
if (chrome.commands && chrome.commands.getAll) chrome.commands.getAll().then((all) => {
  const key = (name) => (all.find((c) => c.name === name) || {}).shortcut || "";
  const o = key("_execute_action"), s = key("stop");
  $("keys").textContent = o && s ? T.keys(o, s) : T.keysNone;
}).catch(() => {});

/* ------------------------------------------------------------------ the box at the foot: typed or spoken, the same words */
const grow = () => { const t = $("task"); t.style.height = "auto"; t.style.height = Math.min(160, t.scrollHeight) + "px"; };
$("task").addEventListener("input", grow);
$("task").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("taskForm").requestSubmit(); } });
/* Chrome's own speech recognition, the one the microphone in Placetta's app uses: the words land in the box as they are
   heard, to be read before they are sent. Nothing is heard until the owner taps the microphone. Where Chrome already
   has the language on this computer the audio stays here (processLocally); otherwise Chrome may send it to Google's
   speech service, and the panel says which the first time, and again if it changes. A side panel can't put up Chrome's
   microphone question itself, so a tab does (mic.html). */
const Ear = window.SpeechRecognition || window.webkitSpeechRecognition;
let ear = null, opening = false;
const deaf = () => { if (ear) { try { ear.stop(); } catch { /* ended */ } } };
$("mic").hidden = !Ear;
$("mic").onclick = async () => {
  if (ear) return deaf();
  if (opening) return;
  opening = true;
  const before = $("task").value.trim(), r = new Ear(), lang = zh ? "zh-CN" : chrome.i18n.getUILanguage() || "en-US";
  let local = false;
  try { local = typeof Ear.available === "function" && (await Ear.available({ langs: [lang], processLocally: true })) === "available"; } catch { local = false; }
  opening = false;
  if (local) r.processLocally = true;
  r.lang = lang; r.interimResults = true; r.continuous = true;
  r.onresult = (e) => { let s = ""; for (let i = 0; i < e.results.length; i++) s += e.results[i][0].transcript; $("task").value = (before ? before + " " : "") + s.trim(); grow(); };
  r.onerror = (e) => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") { say(T.micAllow, "sys"); chrome.tabs.create({ url: chrome.runtime.getURL("mic.html") }).catch(() => {}); }
    else if (e.error !== "no-speech" && e.error !== "aborted") say(T.micErr, "sys");
  };
  r.onend = () => { if (ear === r) ear = null; $("mic").setAttribute("aria-pressed", "false"); };
  try { r.start(); ear = r; $("mic").setAttribute("aria-pressed", "true"); } catch { ear = null; return; }
  const told = local ? "local" : "remote";
  chrome.storage.local.get("micTold").then((x) => { if (x.micTold !== told) { $("micNote").textContent = local ? T.micLocal : T.micNote; $("micNote").hidden = false; chrome.storage.local.set({ micTold: told }); } });
};

/* ------------------------------------------------------------------ the loop */
const say = (text, cls) => { $("hello").hidden = true; const li = document.createElement("li"); li.textContent = text; if (cls) li.className = cls; $("log").appendChild(li); li.scrollIntoView({ block: "end" }); };
/* the tab the task works in: the one the owner had open when they pressed Start, and no other, until the task ends */
let pinned = null;
const tab = (msg) => chrome.runtime.sendMessage({ ...msg, tabId: pinned }).then((r) => { if (!r || !r.ok) throw new Error((r && r.error) || "The tab didn't answer."); return r.result; });
/* the one line under the conversation that says what she is doing while nothing is asked of the owner */
const now = (text) => { $("now").textContent = text || ""; $("now").hidden = !text; if (text) $("now").scrollIntoView({ block: "nearest" }); };
const onPage = (text, m) => { now(m === "think" ? text : ""); return tab({ cmd: "say", text, mode: m, words: T.words }).catch(() => {}); };
/* the owner's answer to a card: resolves with "yes", "no" or the text they typed; "stop" when the task is stopped,
   "note" when they said something in the box at the foot instead, "page" when the page answered for them */
let cardEnd = null;
function ask(text, yes, no, input) {
  now(""); $("card").hidden = false; $("cardText").textContent = text; $("yes").textContent = yes;
  $("no").hidden = !no; if (no) $("no").textContent = no;
  $("answer").hidden = !input; $("answer").value = "";
  if (input) $("answer").focus();
  $("card").scrollIntoView({ block: "nearest" });
  return new Promise((done) => {
    const end = (v) => { $("card").hidden = true; $("yes").onclick = $("no").onclick = null; cardEnd = null; done(v); };
    $("yes").onclick = () => end(input ? $("answer").value.trim() || "yes" : "yes");
    $("no").onclick = () => end("no");
    stopper = () => end("stop");
    cardEnd = end;
  });
}
let running = false, stopper = null, paused = false;
const stopNow = () => { running = false; if (stopper) stopper(); if (pinned !== null) chrome.runtime.sendMessage({ cmd: "nudge", what: "stop", tabId: pinned }).catch(() => {}); };
$("stop").onclick = stopNow;
/* what the page itself tells the panel (Stop on the page or Esc twice, the owner took the page, Resume on the page),
   and the stop key from anywhere in Chrome, which only the extension's own worker can send */
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (sender.id !== chrome.runtime.id || !msg || !running) return;
  if (msg.key === "stop" && !sender.tab) return void stopNow();
  if (!sender.tab || sender.tab.id !== pinned || !msg.odelia) return;
  if (msg.odelia === "stop") stopNow();
  else if (msg.odelia === "resume" && paused && cardEnd) cardEnd("yes");
});
/* the page is told the panel is still here every few seconds while a task runs; when the panel is closed mid-task the
   page stops hearing it and clears what she drew (extension/content.js beat). Closing says so at once where it can. */
setInterval(() => { if (running && pinned !== null) chrome.runtime.sendMessage({ cmd: "beat", tabId: pinned }).catch(() => {}); }, 10000);
addEventListener("pagehide", () => { if (pinned !== null) chrome.runtime.sendMessage({ cmd: "glow", on: false, tabId: pinned }).catch(() => {}); });
/* the owner has the page: wait for Resume (here or on the page), a word from them, or Stop */
async function ownerHasIt() {
  paused = true;
  await onPage(T.words.took, "took");
  const a = await ask(T.took, T.resume, T.stopB);
  paused = false;
  return a === "yes" || a === "note";
}
/* what the owner said while she was working: it ends whatever she is doing and goes into the next look */
const notes = [];
function note(text) {
  say(text, "me"); notes.push(text);
  if (pinned !== null) chrome.runtime.sendMessage({ cmd: "nudge", what: "note", tabId: pinned }).catch(() => {});
  if (cardEnd) cardEnd("note");
}
function meter(u) {
  if (!u || !(u.limit > 0)) return;
  const p = Math.min(100, Math.round((100 * u.used) / u.limit));
  $("meter").textContent = p < 1 ? T.meterLow : T.meter(p);
}
const fillIn = (t, n, v) => String(t || "").replace("{n}", n).replace("{v}", v);
/* the step in the owner's words, as the page says it (extension/content.js sayGuide) */
function guideText(a, page, own) {
  const e = (page.els || []).find((x) => x.i === a.i) || { label: "" };
  const name = e.label.replace(/ options: .*$/, "").slice(0, 60), v = String(a.kind === "type" ? a.text || "" : a.kind === "select" ? a.option || "" : "").slice(0, 80);
  if (a.kind === "type") return own || !v ? fillIn(T.words.gOwn, name, "") : fillIn(T.words.gType, name, v);
  if (a.kind === "select" && e.tag === "select") return fillIn(T.words.gPick, name, v);
  return fillIn(e.tag === "input" && (e.type === "checkbox" || e.type === "radio") ? T.words.gTick : T.words.gClick, name, "");
}

$("taskForm").onsubmit = (e) => {
  e.preventDefault();
  deaf();
  const text = $("task").value.trim(); if (!text) return;
  $("task").value = ""; grow();
  // during a live call, what is typed goes to her in the call (panel-live.js)
  if (window.odeliaLive && window.odeliaLive.note(text)) return;
  if (running) note(text); else work(text);
};
document.querySelectorAll(".idea").forEach((b) => (b.onclick = () => {
  if (running) return;
  mode = b.dataset.idea === "show" ? "show" : "do"; chrome.storage.local.set({ mode }); showPicks();
  work(mode === "show" ? T.ideaShowTask : T.ideaDoTask);
}));

/* a server from before instant fill answers the question as an ordinary look: asked once, then never again */
let noQuick = false;

async function work(task) {
  running = true; $("stop").hidden = false; $("task").placeholder = T.taskMore;
  say(task, "me");
  const steps = [], lang = zh ? "zh" : "en", allowed = [], quickAt = new Set(), t0 = Date.now();
  let looks = 0, misses = 0, skips = 0, home = null;
  notes.length = 0;
  const record = (action, r) => steps.push({ action, result: r.ok ? (r.by === "owner" ? "the owner did it" : "ok") + (r.now ? ", the box now reads: " + r.now : "") : r.skipped ? "the owner skipped this" : r.error });
  /* a run of steps that stay on the page. How it ended: "ok" every step done, "again" one failed, "lost" the tab didn't
     answer, or what stopped it: "stop", "took" (the owner's hands on the page), "note" (the owner said something) */
  const runBatch = async (batch) => {
    let r;
    now(T.doing);
    try { r = await tab({ cmd: "run", steps: batch, opt: { ...SPEEDS[speed], words: T.words } }); } catch (x) { return { end: "lost", error: x }; }
    const res = r.results || [];
    res.forEach((x, n) => record(batch[n], x));
    if (r.stopped) return { end: r.stopped };
    return { end: res.length < batch.length || res.some((x) => !x.ok) ? "again" : "ok" };
  };
  /* what every run's ending means for the loop: true to carry on with this look, false to look again, null to end the task */
  const after = async (b) => {
    if (b.end === "ok") { misses = 0; return true; }
    if (b.end === "stop" || !running) return null;
    if (b.end === "lost") { if (++misses > 2) throw b.error; say(T.again, "sys"); steps.push({ note: "the page changed during the run; look again" }); return false; }
    if (b.end === "took") { if (!(await ownerHasIt())) return null; steps.push({ note: "the owner took the page here, then handed it back; look again" }); return false; }
    if (b.end === "again") say(T.again, "sys");
    return false;
  };
  /* One step shown to the owner on the page, with the same words on a card here. own: she may not do this one herself.
     "done" the owner did it or she did it for them, "skip", "note", "stop", "again" it couldn't be done as read */
  const showStep = async (a, page, own) => {
    const at = (page.els || []).find((x) => x.i === a.i), opt = { own, words: T.words, ...(at ? { was: at.value || "" } : {}) };
    // the page waits in short stretches and is asked again, for as long as the owner takes (Chrome ends one long wait)
    const g = (async () => {
      try {
        let r = await tab({ cmd: "guide", action: a, opt });
        while (r && r.waiting && running) r = await tab({ cmd: "guide", action: a, opt: { ...opt, more: true } });
        return { r: r && r.waiting ? { stopped: "stop" } : r };
      } catch (x) { return { x }; }
    })();
    const c = ask(guideText(a, page, own), own ? T.skip : T.doIt, own ? null : T.skip).then((v) => ({ v }));
    let first = await Promise.race([g, c]);
    if ("v" in first) {
      // own: the one button is Skip. Otherwise yes is "Do it for me" and no is Skip.
      const what = first.v === "stop" ? "stop" : first.v === "note" ? "note" : own || first.v === "no" ? "skip" : "do";
      await tab({ cmd: "nudge", what }).catch(() => {});
      first = await g;
    } else if (cardEnd) cardEnd("page");
    await c;
    if (first.x) return "again";   // the tab stopped answering: the step loaded another page
    const r = first.r || {};
    if (r.stopped) return r.stopped === "note" ? "note" : "stop";
    record(a, r);
    return r.ok ? "done" : r.skipped ? "skip" : "again";
  };
  /* a stop the owner has to clear. A box only they may type is framed on the page and carried on from once it is
     filled; a CAPTCHA, or a site the form brought them to, waits for Continue. What is asked is said once, on the card.
     true to look again, null to end the task */
  const cleared = async (v, page) => {
    if (v.reason === "off_limits") { say(v.stop[lang], "sys"); return null; }
    if (v.reason === "new_site") {
      // the form brought the tab to a site the owner hasn't said yes to: a yes holds for the rest of the task
      await onPage(T.waiting, "wait");
      const a = await ask(v.stop[lang], T.cont, T.stopB);
      if (a !== "yes") return a === "note" ? true : null;
      if (v.leave) allowed.push(v.leave);
      return true;
    }
    if (v.reason === "secret" && Number.isInteger(v.i)) {
      const r = await showStep({ kind: "type", i: v.i, text: "" }, page, true);
      if (r === "stop" || !running) return null;
      steps.push({ note: r === "done" ? "the owner typed that box themselves; it is filled" : "the owner chose not to fill that box now; carry on without it" });
      return true;
    }
    await onPage(T.waiting, "wait");
    const a = await ask(v.stop[lang], T.cont, T.stopB);
    if (a !== "yes" && a !== "note") return null;
    if (a === "yes") steps.push({ note: "the owner did it: " + v.reason });
    return true;
  };
  /* the step that ends a run, whoever's hands do the rest: she is finished, or she has a question. true to look again */
  const talk = async (act) => {
    if (act.kind === "done") { say(T.done + act.summary); return null; }
    say(act.question);
    await onPage(T.waiting, "wait");
    const a = await ask(act.question, T.answer, T.stopB, true);
    if (a === "no" || a === "stop") return null;
    // an answer typed in the box at the foot is the answer too
    const words = a === "note" ? notes.pop() || "" : a;
    if (a !== "note") say(words, "me");
    steps.push({ asked: act.question, owner: words });
    return true;
  };
  try {
    pinned = (await tab({ cmd: "begin" })).tabId;
    tab({ cmd: "beat" }).catch(() => {});
    look: while (running) {
      await tab({ cmd: "glow", on: true }).catch(() => {});
      await onPage(T.reading, "think");
      while (notes.length) steps.push({ owner: notes.shift() });
      const page = await tab({ cmd: "read" });
      home = home || page.url;
      const body = { workspace_id: $("ws").value, task, lang, steps, page, home, allowed, standing, run: true };
      // instant fill, once per address, only when she is the one doing the steps and the owner has said nothing about
      // what goes in the boxes (no standing instruction, no word mid-task); the plan is asked for at the same moment
      const at = page.url.split("#")[0], quick = mode === "do" && !noQuick && !quickAt.has(at) && !standing && !steps.some((x) => x.owner);
      quickAt.add(at);
      const plan = step(quick ? { ...body, assume: true } : body);
      plan.catch(() => {});
      let instant = [], moved = false;
      if (quick) {
        const q = await step({ ...body, run: false, quick: true }).catch(() => null);
        if (!running) break;
        if (q && !Array.isArray(q.quick)) noQuick = true;
        instant = q && Array.isArray(q.quick) ? q.quick.map((v) => v && v.go).filter(Boolean) : [];
        if (instant.length) {
          say(T.instant(instant.length), "sys");
          const on = await after(await runBatch(instant));
          if (on === null) break;
          if (!on) continue;
          moved = true;
        }
      }
      now(T.reading);
      const d = await plan;
      if (!running) break;
      looks++; meter(d.usage);
      // the owner said something while she was reading: read again, with their words
      if (notes.length) continue;
      // the plan was made for the page as the instant steps would leave it: it holds only when exactly those were done
      if (JSON.stringify(d.assumed || []) !== JSON.stringify(instant)) continue;
      // the owner touched the page while she was reading: what she planned is for a page that may have moved on.
      // Show me expects their hands on the page, so there only another address voids the plan: each step is still
      // checked against the page before it is shown, and one they have already done is counted as done.
      const stamp = await tab({ cmd: "stamp" }).catch(() => page.stamp), where = (x) => String(x).slice(String(x).indexOf(" ") + 1);
      if (mode === "show" ? where(stamp) !== where(page.stamp) : stamp !== page.stamp) { say(T.moved, "sys"); steps.push({ note: "the owner touched the page; look again" }); continue; }
      if (d.say) say(d.say);
      // a server that doesn't send runs yet sends its one step: a run of one
      const run = Array.isArray(d.run) && d.run.length ? d.run : [d.verdict];

      if (mode === "show") {
        // Show me: the same steps in the same order, each one the owner's to do
        for (const v of run) {
          if (v.stop) { if ((await cleared(v, page)) === null) break look; continue look; }
          const act = v.go || v.approve;
          if (act.kind === "done" || act.kind === "ask") { if ((await talk(act)) === null) break look; continue look; }
          if (act.kind === "scroll") { await tab({ cmd: "do", action: act }); steps.push({ action: act, result: "ok" }); continue look; }
          if (act.kind === "navigate") {
            const a = await ask(v.approve ? v.why[lang] : T.openQ(act.url), T.open, T.skip);
            if (a === "stop") break look;
            if (a === "yes") { if (v.leave) allowed.push(v.leave); const r = await tab({ cmd: "do", action: act }); steps.push({ action: act, result: r && r.ok === false ? r.error : "ok" }); }
            else steps.push({ action: act, result: "the owner said no" });
            continue look;
          }
          const r = await showStep(act, page, !!v.approve);
          if (r === "stop" || !running) break look;
          if (r === "done" && v.leave) allowed.push(v.leave);
          if (r !== "done" && r !== "skip") continue look;
          // a step that can change the page ends the run; so does a page that grew a part she hasn't read
          if (!v.more) { await tab({ cmd: "settle" }).catch(() => {}); continue look; }
          if (await tab({ cmd: "changed" }).catch(() => false)) continue look;
        }
        continue;
      }

      // Do it: the steps that stay on the page, back to back in the tab
      let k = 0; const batch = [];
      while (k < run.length && run[k].go && run[k].more) batch.push(run[k++].go);
      if (batch.length) {
        const on = await after(await runBatch(batch));
        if (on === null) break;
        if (!on) continue;
        moved = true;
      }
      const v = run[k];
      if (!v) continue;   // the run ended on a step that stays on the page: look again for what comes next
      if (v.stop) { if ((await cleared(v, page)) === null) break; continue; }
      // she never presses on past a part of the page she hasn't read: a box that appeared because of what was just
      // chosen sends her back for another look (twice in a row at most: a page with a clock in a button never settles)
      if (moved && skips < 2 && (await tab({ cmd: "changed" }).catch(() => false))) { skips++; say(T.newPart, "sys"); steps.push({ note: "new parts of the page appeared after those steps; it was read again before going on" }); continue; }
      skips = 0;
      const act = v.go || v.approve;
      if (act.kind === "done" || act.kind === "ask") { if ((await talk(act)) === null) break; continue; }
      if (act.say) say(act.say);
      if (v.approve) {
        // the button she wants to press, framed on the page while the owner decides
        if (Number.isInteger(act.i)) await tab({ cmd: "hold", i: act.i, on: true, text: T.holdNote }).catch(() => {});
        await onPage(T.waiting, "wait");
        const a = await ask(v.why[lang], T.approve, T.skip);
        await tab({ cmd: "hold", i: act.i, on: false }).catch(() => {});
        if (a === "stop") break;
        if (a === "note") { steps.push({ action: act, result: "not done: the owner said something instead" }); continue; }
        if (a === "no") { steps.push({ action: act, result: "the owner said no" }); task += zh ? "\n（所有者拒绝了这一步。）" : "\n(The owner declined that step.)"; continue; }
        if (v.leave) allowed.push(v.leave);
      }
      record(act, (await tab({ cmd: "do", action: act })) || { ok: true });
    }
  } catch (x) {
    if (x.code === "rate_limited") $("meter").textContent = T.meter(100);
    say(x.message === "off_limits" ? T.offLimits : x.code === "rate_limited" ? T.capped : T.err + x.message, "sys");
  }
  finally {
    if (!running) say(T.stopped, "sys");
    const did = steps.filter((s) => s.action && (s.result === "ok" || /^ok,|^the owner did it/.test(String(s.result)))).length;
    if (did) say(T.count(did, looks, Math.max(1, Math.round((Date.now() - t0) / 1000))), "sys");
    now(""); running = false; paused = false; $("stop").hidden = true; $("card").hidden = true; $("task").placeholder = T.task; stopper = null; cardEnd = null;
    const was = pinned; pinned = null;
    if (was !== null) chrome.runtime.sendMessage({ cmd: "glow", on: false, tabId: was }).catch(() => {});
  }
}

store.get().then((s) => { S = s; show(); });

/* live by voice (panel-live.js) uses the same sign-in, workspace and conversation */
window.odeliaPanel = { api, say, T, zh, ws: () => $("ws").value, busy: () => running };
