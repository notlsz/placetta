/* Odelia in Chrome: the service worker. The toolbar button opens the side panel; the panel asks this to read the tab the
   owner is on and to carry out one step on it. Only the panel talks to Placetta's server; this touches only the tab.
   A live session (live.js) names its tab (tabId), so Odelia keeps to the tab she started on even if the owner looks at
   another one, and adds: live (one step with her cursor), point and unpoint (guide mode), watch (tell the panel when the
   page changes or the owner takes over) and frame (a small picture of the tab, only while it is the one on screen). */
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

async function liveTab(id) {
  const tab = await chrome.tabs.get(id);
  if (!tab || !/^https?:/.test(tab.url || "")) throw new Error("That tab isn't a web page any more.");
  return tab;
}
async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab || !/^https?:/.test(tab.url || "")) throw new Error("Open a web page first.");
  return tab;
}
async function inPage(tabId, fn, args) {
  await chrome.scripting.executeScript({ target: { tabId }, files: ["content.js"] });
  const [r] = await chrome.scripting.executeScript({ target: { tabId }, func: fn, args: args || [] });
  return r && r.result;
}
/* a page loading after a click or a navigate: wait until it's complete, at most 15s */
function settled(tabId) {
  return new Promise((done) => {
    let t;
    const check = () => chrome.tabs.get(tabId, (tab) => { if (chrome.runtime.lastError || !tab || tab.status === "complete") { clearTimeout(t); done(); } else t = setTimeout(check, 250); });
    setTimeout(check, 400);
    setTimeout(done, 15000);
  });
}

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (sender.id !== chrome.runtime.id || sender.tab) return false;   // only the side panel
  (async () => {
    const tab = Number.isInteger(msg.tabId) ? await liveTab(msg.tabId) : await activeTab();
    if (msg.cmd === "frame") {
      if (!tab.active) return null;
      await inPage(tab.id, (on) => window.__odelia.veil(on), [true]);
      try { return await chrome.tabs.captureVisibleTab(tab.windowId, { format: "jpeg", quality: 55 }); }
      finally { await inPage(tab.id, (on) => window.__odelia.veil(on), [false]).catch(() => {}); }
    }
    if (msg.cmd === "watch") return inPage(tab.id, (on) => window.__odelia.watch(on), [!!msg.on]);
    if (msg.cmd === "point") return inPage(tab.id, (x) => window.__odelia.point(x), [{ i: msg.i, note: String(msg.note || "") }]);
    if (msg.cmd === "unpoint") return inPage(tab.id, () => window.__odelia.unpoint());
    if (msg.cmd === "live") {
      const a = msg.action;
      if (a.kind === "navigate") { await chrome.tabs.update(tab.id, { url: a.url }); await settled(tab.id); return { ok: true }; }
      const r = await inPage(tab.id, (x) => window.__odelia.live(x), [a]);
      if (a.kind === "click") await settled(tab.id);
      return r;
    }
    if (msg.cmd === "read") return inPage(tab.id, () => window.__odelia.read());
    if (msg.cmd === "glow") return inPage(tab.id, (on) => window.__odelia.glow(on), [!!msg.on]);
    if (msg.cmd === "do") {
      const a = msg.action;
      if (a.kind === "navigate") { await chrome.tabs.update(tab.id, { url: a.url }); await settled(tab.id); return { ok: true }; }
      const r = await inPage(tab.id, (x) => window.__odelia.act(x), [a]);
      await settled(tab.id);
      return r;
    }
    throw new Error("Unknown command.");
  })().then((result) => reply({ ok: true, result }), (e) => reply({ ok: false, error: String((e && e.message) || e) }));
  return true;
});
