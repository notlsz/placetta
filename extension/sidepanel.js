/* Odelia in Chrome: the side panel. Sign in with the code Placetta emails (an existing account only), pick the
   workspace, say the task; then, one step at a time: read the page, ask Placetta's server for the next step (the server
   holds Odelia's instructions and the hard rules, supabase/functions/browser-step), and do it. A step that files, pays,
   sends or agrees waits for the owner's Approve; a password, code, card, ID number or CAPTCHA is the owner's to do.
   The project address and its publishable key are public (the web app ships the same two); nothing secret is here. */
const URL_ = "https://esquxzcfsylffuijvzec.supabase.co", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
const zh = /^zh/i.test(chrome.i18n.getUILanguage());
const T = zh ? {
  hi: "在当前网页上与 Odelia 一起办事", hiP: "用您的快哉账号邮箱登录，我们会发送一个验证码。", send: "发送验证码", verify: "登录", out: "退出",
  start: "开始", stopB: "停止", fine: "Odelia 只在您打开的标签页上操作。提交、付款、发送和同意前都会先问您；密码、验证码、银行卡、证件号码和人机验证由您亲自完成。",
  task: "要 Odelia 做什么？例如：在这个网站上填好营业执照续期表，提交前让我确认。", approve: "批准", skip: "跳过", cont: "继续", answer: "回复", stopped: "已停止。",
  live: "实时办理", liveP: "Odelia 看着这个网页、听您说话，并边说边帮您填写。按两次 Esc 结束。", listening: "Odelia 在听，也在看这个网页。", connecting: "正在连接……", paused: "已暂停：您在操作页面。开口说话或点击“继续”，Odelia 就接着做。", goOn: "继续", end: "结束", ended: "实时办理已结束。",
  review: "提交前请核对 Odelia 填写的内容：", micAsk: "需要使用麦克风。已打开一个新标签页，请在那里允许麦克风，然后回到这里再点“实时办理”。", noMic: "没有找到麦克风。", notWeb: "请先打开一个网页，例如纽约市的网上执照办理页面。", wait: "这一步需要您亲自完成，已在页面上圈出。",
  noAcct: "这个邮箱还没有快哉账号。请先在 placetta.com 注册。", codeSent: "验证码已发送到 ", bad: "验证码不对或已过期。", err: "出了点问题：", done: "完成：", noWs: "这个账号还没有工作区。", captcha: "登录需要人机验证。请在 placetta.com 登录一次后再试。",
} : {
  hi: "Work with Odelia on the page you have open", hiP: "Sign in with your Placetta email. We'll send you a code.", send: "Send code", verify: "Sign in", out: "Sign out",
  start: "Start", stopB: "Stop", fine: "Odelia works only in the tab you have open. She asks before anything is filed, paid, sent or agreed to; passwords, codes, cards, ID numbers and CAPTCHAs are yours to enter.",
  task: "What should Odelia do? For example: fill in the license renewal on this site and let me check before it's submitted.", approve: "Approve", skip: "Skip", cont: "Continue", answer: "Reply", stopped: "Stopped.",
  live: "Live", liveP: "Odelia watches this page, listens to you and fills it in as you talk. Press Esc twice to end.", listening: "Odelia is listening and watching this page.", connecting: "Connecting…", paused: "Paused: you have the page. Speak, or press Go on, and Odelia carries on.", goOn: "Go on", end: "End", ended: "The live session ended.",
  review: "Check what Odelia filled before you submit:", micAsk: "Odelia needs the microphone. A new tab opened: allow the microphone there, then come back and press Live again.", noMic: "No microphone was found.", notWeb: "Open a web page first, such as NYC's online licensing page.", wait: "This step is yours, and it's circled on the page.",
  noAcct: "There's no Placetta account for that email. Sign up at placetta.com first.", codeSent: "Code sent to ", bad: "That code is wrong or has expired.", err: "Something went wrong: ", done: "Done: ", noWs: "This account has no workspace yet.", captcha: "Sign-in needs a human check. Sign in once at placetta.com, then try again.",
};
const $ = (id) => document.getElementById(id);
document.documentElement.lang = zh ? "zh-CN" : "en";
document.querySelectorAll("[data-t]").forEach((e) => (e.textContent = T[e.dataset.t]));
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
  } catch (x) { say(T.err + x.message, "sys"); }
}
$("ws").onchange = () => chrome.storage.local.set({ ws: $("ws").value });

/* ------------------------------------------------------------------ the loop */
const say = (text, cls) => { const li = document.createElement("li"); li.textContent = text; if (cls) li.className = cls; $("log").appendChild(li); li.scrollIntoView({ block: "end" }); };
const tab = (msg) => chrome.runtime.sendMessage(msg).then((r) => { if (!r || !r.ok) throw new Error((r && r.error) || "The tab didn't answer."); return r.result; });
/* the owner's answer to a card: resolves with "yes", "no" or the text they typed */
function ask(text, yes, no, input) {
  $("card").hidden = false; $("cardText").textContent = text; $("yes").textContent = yes;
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

store.get().then((s) => { S = s; show(); });

/* live mode (panel-live.js) uses the same sign-in, workspace and log */
window.odeliaPanel = { api, say, T, zh, ws: () => $("ws").value, busy: () => running };
