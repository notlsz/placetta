/* Odelia live, the panel's side: the microphone, the WebRTC call to OpenAI Realtime (Placetta's voice function mints a
   one-minute secret and sets the session: Odelia's instructions, her tools, the NYC permit's playbook; none of it is here),
   the picture of the tab, and the owner's hands. The session's logic is live.js; the rules are policy.js.
   It works the tab the owner had open when they pressed Live and no other, like a typed task (background.js "begin").
   Ends on End, on Stop or Esc pressed twice in the page, on the stop key, when the tab closes, or at the workspace's
   limit for a session. Words typed in the box at the foot during the call go to her as if spoken. */
import { createLive } from "./live.js";
import * as policy from "./policy.js";

const P = window.odeliaPanel, $ = (id) => document.getElementById(id), T = P.T, lang = P.zh ? "zh" : "en";
let S = null;   // the session that's on: { tabId, pc, stream, live, callId, timer }

const tabCmd = (tabId) => async (msg) => {
  const r = await chrome.runtime.sendMessage({ ...msg, tabId });
  if (!r || !r.ok) throw new Error((r && r.error) || "The tab didn't answer.");
  if (msg.cmd === "frame" && typeof r.result === "string") return smaller(r.result);
  return r.result;
};
/* at most 1024 px wide: a page reads fine at that size and costs a third of a full-size picture */
async function smaller(dataUrl) {
  const bmp = new Image(); bmp.src = dataUrl; await bmp.decode();   // not fetch: the panel may only connect to Placetta and OpenAI
  const k = Math.min(1, 1024 / bmp.width), c = new OffscreenCanvas(Math.round(bmp.width * k), Math.round(bmp.height * k));
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await c.convertToBlob({ type: "image/jpeg", quality: 0.6 });
  return new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
}

const ui = {
  say: (text, who) => P.say(text, who === "sys" ? "sys" : who === "me" ? "me" : "odelia"),
  paused: (on) => { $("liveBar").classList.toggle("paused", on); $("liveState").textContent = on ? T.paused : T.listening; $("liveOn").hidden = !on; },
  review: (items, note) => {
    $("reviewList").innerHTML = "";
    for (const x of items) { const li = document.createElement("li"); const b = document.createElement("b"); b.textContent = x.label + ": "; li.append(b, document.createTextNode(x.value)); $("reviewList").appendChild(li); }
    $("reviewSay").textContent = note; $("review").hidden = false;
  },
  ended: () => {},
};

async function mic() {
  try { return await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) {
    if (e && e.name === "NotFoundError") throw new Error(T.noMic);
    // a side panel can't show Chrome's microphone question; a tab of the extension can, and the answer holds for both
    chrome.tabs.create({ url: chrome.runtime.getURL("mic.html") });
    throw new Error(T.micAsk);
  }
}

async function start() {
  if (S) return;
  if (P.busy()) { P.say(T.liveBusy, "sys"); return; }
  $("review").hidden = true; $("hello").hidden = true;
  let tab;
  try {
    const b = await chrome.runtime.sendMessage({ cmd: "begin" });
    if (!b || !b.ok) throw new Error((b && b.error) || "");
    tab = await chrome.tabs.get(b.result.tabId);
  } catch (x) { P.say(String((x && x.message) || "") === "off_limits" ? T.offLimits : T.notWeb, "sys"); return; }
  $("liveGo").disabled = true; $("liveBar").hidden = false; $("liveOn").hidden = true; $("liveState").textContent = T.connecting;
  let stream = null, pc = null;
  try {
    stream = await mic();
    const s = await P.api("/functions/v1/voice", { method: "POST", body: JSON.stringify({ action: "session", mode: "screen", workspace_id: P.ws(), lang, url: tab.url }) });
    if (!s.connect || s.connect.kind !== "webrtc") throw new Error("This voice service doesn't work on a page yet.");
    pc = new RTCPeerConnection();
    const audio = new Audio(); audio.autoplay = true;
    pc.ontrack = (e) => { audio.srcObject = e.streams[0]; };
    pc.addTrack(stream.getAudioTracks()[0], stream);
    const dc = pc.createDataChannel("oai-events");
    const send = (x) => { if (dc.readyState === "open") dc.send(JSON.stringify(x)); };
    const tabFn = tabCmd(tab.id);
    const live = createLive({ send, tab: tabFn, policy, ui, lang, words: T.words, onStop: () => stop("esc") });
    S = { tabId: tab.id, pc, stream, live, callId: s.call_id, timer: setTimeout(() => stop("limit"), Math.max(1, s.max_minutes || 10) * 60_000),
      // the page clears what she drew when the panel stops saying it is there (content.js beat)
      beat: setInterval(() => tabFn({ cmd: "beat" }).catch(() => {}), 10_000) };
    dc.onopen = async () => {
      ui.paused(false);
      await tabFn({ cmd: "glow", on: true }).catch(() => {});
      await tabFn({ cmd: "beat" }).catch(() => {});
      await tabFn({ cmd: "watch", on: true }).catch(() => {});
      live.open();
    };
    dc.onmessage = (m) => { let e; try { e = JSON.parse(String(m.data)); } catch { return; } live.onEvent(e); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === "failed" || pc.connectionState === "closed") stop("dropped"); };
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    const res = await fetch(s.connect.url, { method: "POST", body: offer.sdp, headers: { Authorization: "Bearer " + s.secret, "Content-Type": "application/sdp" } });
    if (!res.ok) throw new Error("The voice service answered " + res.status + ".");
    await pc.setRemoteDescription({ type: "answer", sdp: await res.text() });
  } catch (x) {
    if (S) await stop("failed"); else { try { if (stream) stream.getTracks().forEach((t) => t.stop()); if (pc) pc.close(); } catch { /* closed */ } reset(); }
    P.say(String((x && x.message) || x), "sys");
  }
}

function reset() { $("liveGo").disabled = false; $("liveBar").hidden = true; }

async function stop(why) {
  if (!S) return;
  const s = S; S = null;
  clearTimeout(s.timer); clearInterval(s.beat);
  const out = s.live.end(why);
  try { s.stream.getTracks().forEach((t) => t.stop()); s.pc.close(); } catch { /* closed */ }
  const tabFn = tabCmd(s.tabId);
  await tabFn({ cmd: "watch", on: false }).catch(() => {});
  await tabFn({ cmd: "glow", on: false }).catch(() => {});
  reset();
  P.say(T.ended, "sys");
  if (out && s.callId) await P.api("/functions/v1/voice", { method: "POST", body: JSON.stringify({ action: "end", workspace_id: P.ws(), call_id: s.callId, seconds: out.seconds, transcript: out.transcript, actions: out.actions }) }).catch(() => {});
}

/* the page tells the panel: it changed, the owner's hands are on it, or Stop or Esc twice was pressed; and the stop key
   from anywhere in Chrome, which only the extension's own worker sends */
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (!S || sender.id !== chrome.runtime.id || !msg) return false;
  if (msg.key === "stop" && !sender.tab) { stop("key"); return false; }
  if (!sender.tab || sender.tab.id !== S.tabId || !msg.odelia) return false;
  if (msg.odelia === "changed") S.live.changed();
  else if (msg.odelia === "took") S.live.owner();
  else if (msg.odelia === "resume") S.live.resume();
  else if (msg.odelia === "stop") stop("esc");
  return false;
});
/* a new page loaded in her tab (a link, a Next, the owner's own click): watch it too, and look at it */
chrome.tabs.onUpdated.addListener((id, info) => {
  if (!S || id !== S.tabId || info.status !== "complete") return;
  const tabFn = tabCmd(id);
  tabFn({ cmd: "watch", on: true }).then(() => tabFn({ cmd: "glow", on: true })).then(() => tabFn({ cmd: "beat" })).then(() => S && S.live.changed()).catch(() => {});
});
chrome.tabs.onRemoved.addListener((id) => { if (S && id === S.tabId) stop("closed"); });

$("liveGo").onclick = start;
$("liveIdea").onclick = start;
window.odeliaLive = { on: () => !!S, note: (text) => !!S && S.live.note(text) };
$("liveEnd").onclick = () => stop("owner");
$("liveOn").onclick = () => S && S.live.resume();
