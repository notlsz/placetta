/* Odelia in Chrome: the side panel. Sign in with the code Placetta emails (an existing account only), pick the
   workspace, say the task; then, look by look: read the page, ask Placetta's server for the next steps (the server
   holds Odelia's instructions and the hard rules, supabase/functions/browser-step), and do them. One look can come
   back as a run of steps: the ones that stay on the page (typing, choosing, ticking) are done back to back in the tab,
   and the run's last step (a click that may change the page) is done on its own. A step that files, pays, sends or
   agrees waits for the owner's Approve; a password, code, card, ID number or CAPTCHA is the owner's to do.
   The owner comes first: a click, key or scroll on the page hands it back to them until they tap Resume, and Stop (here,
   on the page, or Esc twice) ends the task. A plan made before the owner touched the page is thrown away.
   The project address and its publishable key are public (the web app ships the same two); nothing secret is here. */
const URL_ = "https://esquxzcfsylffuijvzec.supabase.co", KEY = "sb_publishable_Ub54H3S-bU8WDuY7toMtzg_S1ieEO_p";
const zh = /^zh/i.test(chrome.i18n.getUILanguage());
const T = zh ? {
  hi: "在当前网页上与 Odelia 一起办事", hiP: "用您的快哉账号邮箱登录，我们会发送一个验证码。", send: "发送验证码", verify: "登录", out: "退出",
  start: "开始", stopB: "停止", fine: "Odelia 只在您开始任务时所在的标签页上操作，换到别的标签页她也不会跟过去。提交、付款、发送和同意前都会先问您；密码、验证码、银行卡、证件号码和人机验证由您亲自完成。您一碰页面她就暂停；连按两次 Esc 即可停止。",
  task: "要 Odelia 做什么？例如：在这个网站上填好营业执照续期表，提交前让我确认。", approve: "批准", skip: "跳过", cont: "继续", answer: "回复", stopped: "已停止。",
  noAcct: "这个邮箱还没有快哉账号。请先在 placetta.com 注册。", codeSent: "验证码已发送到 ", bad: "验证码不对或已过期。", err: "出了点问题：", done: "完成：", noWs: "这个账号还没有工作区。", captcha: "登录需要人机验证。请在 placetta.com 登录一次后再试。",
  speed: "速度", careful: "仔细", normal: "正常", fast: "快速", resume: "继续", took: "页面交还给您了，Odelia 已暂停。准备好后点“继续”。", reading: "正在查看页面", waiting: "等您在侧边栏回复", holdNote: "等您确认",
  moved: "您动了页面，Odelia 重新查看。", again: "页面有变化，重新查看。", count: (n, k) => `共 ${n} 步，查看页面 ${k} 次`,
  words: { type: "正在填写：", select: "正在选择：", tick: "正在勾选：", click: "正在点击：", moving: "您在移动鼠标，Odelia 稍等", took: "页面在您手上，Odelia 已暂停", stop: "停止", resume: "继续", esc: "连按两次 Esc 可停止" },
} : {
  hi: "Work with Odelia on the page you have open", hiP: "Sign in with your Placetta email. We'll send you a code.", send: "Send code", verify: "Sign in", out: "Sign out",
  start: "Start", stopB: "Stop", fine: "Odelia works only in the tab you started her in, and never follows you to another. She asks before anything is filed, paid, sent or agreed to; passwords, codes, cards, ID numbers and CAPTCHAs are yours to enter. Touch the page and she pauses; Esc twice stops her.",
  task: "What should Odelia do? For example: fill in the license renewal on this site and let me check before it's submitted.", approve: "Approve", skip: "Skip", cont: "Continue", answer: "Reply", stopped: "Stopped.",
  noAcct: "There's no Placetta account for that email. Sign up at placetta.com first.", codeSent: "Code sent to ", bad: "That code is wrong or has expired.", err: "Something went wrong: ", done: "Done: ", noWs: "This account has no workspace yet.", captcha: "Sign-in needs a human check. Sign in once at placetta.com, then try again.",
  speed: "Speed", careful: "Careful", normal: "Normal", fast: "Fast", resume: "Resume", took: "The page is yours. Odelia is paused. Tap Resume when you want her to carry on.", reading: "Reading the page", waiting: "Waiting for you in the side panel", holdNote: "Waiting for your yes",
  moved: "You touched the page, so Odelia is looking again.", again: "The page changed, so Odelia is looking again.", count: (n, k) => `${n} step${n === 1 ? "" : "s"} in ${k} look${k === 1 ? "" : "s"} at the page`,
  words: { type: "Typing into ", select: "Choosing in ", tick: "Ticking ", click: "Clicking ", moving: "Waiting while you move the mouse", took: "The page is yours. Odelia is paused.", stop: "Stop", resume: "Resume", esc: "Esc twice stops" },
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

/* ------------------------------------------------------------------ how fast she moves */
/* Careful shows every step (her cursor glides, then rests); Fast does each run at once. The same steps, the same rules. */
const SPEEDS = { careful: { glide: 420, dwell: 320 }, normal: { glide: 160, dwell: 50 }, fast: { glide: 0, dwell: 0 } };
let speed = "normal";
function showSpeed() { document.querySelectorAll("#speed button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.speed === speed))); }
document.querySelectorAll("#speed button").forEach((b) => (b.onclick = () => { speed = b.dataset.speed; chrome.storage.local.set({ speed }); showSpeed(); }));
chrome.storage.local.get("speed").then((x) => { if (x.speed && SPEEDS[x.speed]) speed = x.speed; showSpeed(); });

/* ------------------------------------------------------------------ the loop */
const say = (text, cls) => { const li = document.createElement("li"); li.textContent = text; if (cls) li.className = cls; $("log").appendChild(li); li.scrollIntoView({ block: "end" }); };
/* the tab the task works in: the one the owner had open when they pressed Start, and no other, until the task ends */
let pinned = null;
const tab = (msg) => chrome.runtime.sendMessage({ ...msg, tabId: pinned }).then((r) => { if (!r || !r.ok) throw new Error((r && r.error) || "The tab didn't answer."); return r.result; });
const onPage = (text, mode) => tab({ cmd: "say", text, mode, words: T.words }).catch(() => {});
/* the owner's answer to a card: resolves with "yes", "no" or the text they typed */
let cardEnd = null;
function ask(text, yes, no, input) {
  $("card").hidden = false; $("cardText").textContent = text; $("yes").textContent = yes;
  $("no").hidden = !no; if (no) $("no").textContent = no;
  $("answer").hidden = !input; $("answer").value = "";
  if (input) $("answer").focus();
  return new Promise((done) => {
    const end = (v) => { $("card").hidden = true; $("yes").onclick = $("no").onclick = null; cardEnd = null; done(v); };
    $("yes").onclick = () => end(input ? $("answer").value.trim() || "yes" : "yes");
    $("no").onclick = () => end("no");
    stopper = () => end("stop");
    cardEnd = end;
  });
}
let running = false, stopper = null, paused = false;
const stopNow = () => { running = false; if (stopper) stopper(); };
$("stop").onclick = stopNow;
/* what the page itself tells the panel: Stop on the page or Esc twice, the owner took the page, Resume on the page */
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (sender.id !== chrome.runtime.id || !sender.tab || sender.tab.id !== pinned || !msg || !msg.odelia || !running) return;
  if (msg.odelia === "stop") stopNow();
  else if (msg.odelia === "resume" && paused && cardEnd) cardEnd("yes");
});
/* the owner has the page: wait for Resume (here or on the page) or Stop */
async function ownerHasIt() {
  paused = true;
  await onPage(T.words.took, "took");
  const a = await ask(T.took, T.resume, T.stopB);
  paused = false;
  return a === "yes";
}

$("taskForm").onsubmit = async (e) => {
  e.preventDefault();
  if (running) return;
  let task = $("task").value.trim(); if (!task) return;
  running = true; $("go").disabled = true; $("stop").hidden = false; $("task").value = "";
  say(task, "me");
  const steps = [], lang = zh ? "zh" : "en";
  let looks = 0, misses = 0;
  try {
    pinned = (await tab({ cmd: "begin" })).tabId;
    while (running) {
      await tab({ cmd: "glow", on: true }).catch(() => {});
      await onPage(T.reading, "think");
      const page = await tab({ cmd: "read" });
      const d = await api("/functions/v1/browser-step", { method: "POST", body: JSON.stringify({ workspace_id: $("ws").value, task, lang, steps, page, run: true }) });
      if (!running) break;
      looks++;
      // a server that doesn't send runs yet sends its one step: a run of one
      const run = Array.isArray(d.run) && d.run.length ? d.run : [d.verdict];
      // the owner touched the page while she was reading: what she planned is for a page that may have moved on
      const stamp = await tab({ cmd: "stamp" }).catch(() => page.stamp);
      if (stamp !== page.stamp) { say(T.moved, "sys"); steps.push({ note: "the owner touched the page; look again" }); continue; }
      if (d.say) say(d.say);
      // the steps that stay on the page, back to back in the tab
      let k = 0; const batch = [];
      while (k < run.length && run[k].go && run[k].more) batch.push(run[k++].go);
      if (batch.length) {
        let r;
        try { r = await tab({ cmd: "run", steps: batch, opt: { ...SPEEDS[speed], words: T.words } }); }
        catch (x) { if (++misses > 2) throw x; say(T.again, "sys"); steps.push({ note: "the page changed during the run; look again" }); continue; }
        (r.results || []).forEach((x, n) => steps.push({ action: batch[n], result: x.ok ? "ok" : x.error }));
        if (r.stopped === "stop" || !running) break;
        if (r.stopped === "took") { if (!(await ownerHasIt())) break; steps.push({ note: "the owner took the page here, then handed it back; look again" }); continue; }
        if ((r.results || []).length < batch.length || (r.results || []).some((x) => !x.ok)) { say(T.again, "sys"); continue; }
        misses = 0;
      }
      const v = run[k];
      if (!v) continue;   // the run ended on a step that stays on the page: look again for what comes next
      if (v.stop) {
        say(v.stop[lang], "sys");
        await onPage(T.waiting, "wait");
        const a = await ask(v.stop[lang], T.cont, T.stopB);
        if (a !== "yes") break;
        steps.push({ note: "the owner did it: " + v.reason });
        continue;
      }
      const act = v.go || v.approve;
      if (act.kind === "done") { say(T.done + act.summary); say(T.count(steps.length, looks), "sys"); break; }
      if (act.kind === "ask") {
        say(act.question);
        await onPage(T.waiting, "wait");
        const a = await ask(act.question, T.answer, T.stopB, true);
        if (a === "no" || a === "stop") break;
        say(a, "me"); steps.push({ asked: act.question, owner: a }); continue;
      }
      if (act.say) say(act.say);
      if (v.approve) {
        // the button she wants to press, framed on the page while the owner decides
        await tab({ cmd: "hold", i: act.i, on: true, text: T.holdNote }).catch(() => {});
        await onPage(T.waiting, "wait");
        const a = await ask(v.why[lang], T.approve, T.skip);
        await tab({ cmd: "hold", i: act.i, on: false }).catch(() => {});
        if (a === "stop") break;
        if (a === "no") { steps.push({ action: act, result: "the owner said no" }); task += zh ? "\n（所有者拒绝了这一步。）" : "\n(The owner declined that step.)"; continue; }
      }
      const r = await tab({ cmd: "do", action: act });
      steps.push({ action: act, result: r && r.ok === false ? r.error : "ok" });
    }
  } catch (x) { say(T.err + x.message, "sys"); }
  finally {
    if (!running) say(T.stopped, "sys");
    running = false; paused = false; $("go").disabled = false; $("stop").hidden = true; $("card").hidden = true; stopper = null; cardEnd = null;
    const was = pinned; pinned = null;
    if (was !== null) chrome.runtime.sendMessage({ cmd: "glow", on: false, tabId: was }).catch(() => {});
  }
};

store.get().then((s) => { S = s; show(); });
