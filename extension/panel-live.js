/* Odelia live, the panel's side: the microphone, the WebRTC call to OpenAI Realtime (Placetta's voice function mints a
   one-minute secret and sets the session: Odelia's instructions, her tools, the NYC permit's playbook; none of it is here),
   the picture of the tab, and the owner's hands. The session's logic is live.js; the rules are policy.js.
   Ends on End, on Esc pressed twice in the page, when the tab closes, or at the workspace's limit for a session. */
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
  if (S || P.busy()) return;
  $("review").hidden = true;
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab || !/^https?:/.test(tab.url || "")) { P.say(T.notWeb, "sys"); return; }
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
    const live = createLive({ send, tab: tabFn, policy, ui, lang });
    S = { tabId: tab.id, pc, stream, live, callId: s.call_id, timer: setTimeout(() => stop("limit"), Math.max(1, s.max_minutes || 10) * 60_000) };
    dc.onopen = async () => {
      ui.paused(false);
      await tabFn({ cmd: "glow", on: true }).catch(() => {});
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
  clearTimeout(s.timer);
  const out = s.live.end(why);
  try { s.stream.getTracks().forEach((t) => t.stop()); s.pc.close(); } catch { /* closed */ }
  const tabFn = tabCmd(s.tabId);
  await tabFn({ cmd: "watch", on: false }).catch(() => {});
  await tabFn({ cmd: "glow", on: false }).catch(() => {});
  reset();
  P.say(T.ended, "sys");
  if (out && s.callId) await P.api("/functions/v1/voice", { method: "POST", body: JSON.stringify({ action: "end", workspace_id: P.ws(), call_id: s.callId, seconds: out.seconds, transcript: out.transcript, actions: out.actions }) }).catch(() => {});
}

/* the page tells the panel: it changed, the owner took the mouse or the keyboard, or Esc was pressed twice */
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (!S || !sender.tab || sender.tab.id !== S.tabId || !msg || !msg.odelia) return false;
  if (msg.odelia === "changed") S.live.changed();
  else if (msg.odelia === "owner") S.live.owner();
  else if (msg.odelia === "esc2") stop("esc");
  return false;
});
/* a new page loaded in her tab (a link, a Next, the owner's own click): watch it too, and look at it */
chrome.tabs.onUpdated.addListener((id, info) => {
  if (!S || id !== S.tabId || info.status !== "complete") return;
  const tabFn = tabCmd(id);
  tabFn({ cmd: "watch", on: true }).then(() => tabFn({ cmd: "glow", on: true })).then(() => S && S.live.changed()).catch(() => {});
});
chrome.tabs.onRemoved.addListener((id) => { if (S && id === S.tabId) stop("closed"); });

$("liveGo").onclick = start;
$("liveEnd").onclick = () => stop("owner");
$("liveOn").onclick = () => S && S.live.resume();
