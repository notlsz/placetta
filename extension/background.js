/* Odelia in Chrome: the service worker. The toolbar button opens the side panel; the panel asks this which tab the
   owner is on ("begin"), then to read that tab and carry out steps on it: one step ("do"), or a run of steps that stay
   on the page ("run", back to back, extension/content.js). Only the panel talks to Placetta's server; this touches only the tab. What the page tells
   the panel (the owner took the page, pressed Stop or Esc twice) goes straight from the page to the panel.
   Spectre (2026-12-16): "guide" shows the owner one step and waits for them to do it, "nudge" tells a waiting step what
   the panel was told, "changed" asks whether the page has grown or lost a part since it was read, "beat" tells the
   page the panel is still there (when it stops, the page clears what she drew). A site whose terms
   forbid automated tools is never read: America.gov, as its terms read on 2026-12-02 (the same list as the server's,
   supabase/functions/browser-step/policy.ts offLimits). The keyboard: one key opens Spectre (the toolbar button's own
   shortcut), one stops her from anywhere in Chrome.
   Live by voice (2026-12-17, extension/panel-live.js): "frame" takes a small picture of the task's tab (only while it is
   the one on screen, its secret and file boxes blurred first), and "watch" has the page say when it changes. */
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
const OFF_LIMITS = /^https?:\/\/([^/?#@]*\.)?america\.gov(?=[:/?#]|$)/i;
chrome.commands.onCommand.addListener((c) => { if (c === "stop") chrome.runtime.sendMessage({ key: "stop" }).catch(() => {}); });

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab || !/^https?:/.test(tab.url || "")) throw new Error("Open a web page first.");
  if (OFF_LIMITS.test(tab.url)) throw new Error("off_limits");
  return tab;
}
/* The tab a task works in is the one the owner had open when they started it, for the whole task: the panel sends its
   id with every step. It used to be "whatever tab is active now", so switching to your mail while she worked would
   have had her read, and act on, the mailbox. A tab that was closed or left the web ends the task. */
async function taskTab(id) {
  const tab = await chrome.tabs.get(id).catch(() => null);
  if (!tab) throw new Error("That tab was closed.");
  if (!/^https?:/.test(tab.url || "")) throw new Error("That tab is no longer a web page.");
  if (OFF_LIMITS.test(tab.url)) throw new Error("off_limits");
  return tab;
}
async function inPage(tabId, fn, args) {
  await chrome.scripting.executeScript({ target: { tabId }, files: ["content.js"] });
  const [r] = await chrome.scripting.executeScript({ target: { tabId }, func: fn, args: args || [] });
  return r && r.result;
}
/* a page loading after a click or a navigate: wait until it's complete, at most 15s. A click that loads nothing costs
   120ms here, then the page's own quiet (content.js settle): it used to cost 400ms every time. */
function settled(tabId, first) {
  return new Promise((done) => {
    let t;
    const end = () => { clearTimeout(t); clearTimeout(cap); done(); };
    const check = () => chrome.tabs.get(tabId, (tab) => { if (chrome.runtime.lastError || !tab || tab.status === "complete") end(); else t = setTimeout(check, 150); });
    t = setTimeout(check, first);
    const cap = setTimeout(end, 15000);
  });
}

/* Only Odelia's own panel is obeyed: the side panel (it has no tab), or the same page open in a tab of its own (how
   the browser test drives it). A page's script has a tab and the page's own address, and is never obeyed here. */
const PANEL = chrome.runtime.getURL("sidepanel.html");
chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (sender.id !== chrome.runtime.id || !msg || !msg.cmd || (sender.tab && !String(sender.url || "").startsWith(PANEL))) return false;
  (async () => {
    if (msg.cmd === "begin") return { tabId: (await activeTab()).id };
    if (!Number.isInteger(msg.tabId)) throw new Error("Start the task again.");
    const tab = await taskTab(msg.tabId);
    if (msg.cmd === "read") return inPage(tab.id, () => window.__odelia.read());
    // live by voice: a small picture of the tab, only while it is the one on screen, secret and file boxes blurred first
    if (msg.cmd === "frame") {
      if (!tab.active) return null;
      await inPage(tab.id, (on) => window.__odelia.veil(on), [true]);
      try { return await chrome.tabs.captureVisibleTab(tab.windowId, { format: "jpeg", quality: 55 }); }
      finally { await inPage(tab.id, (on) => window.__odelia.veil(on), [false]).catch(() => {}); }
    }
    if (msg.cmd === "watch") return inPage(tab.id, (on) => window.__odelia.watch(on), [!!msg.on]);
    if (msg.cmd === "glow") return inPage(tab.id, (on) => window.__odelia.glow(on), [!!msg.on]);
    if (msg.cmd === "say") return inPage(tab.id, (t, m, w) => window.__odelia.caption(t, m, w), [String(msg.text || ""), String(msg.mode || "run"), msg.words || null]);
    if (msg.cmd === "guide") return inPage(tab.id, (a, o) => window.__odelia.guide(a, o), [msg.action || {}, msg.opt || {}]);
    if (msg.cmd === "nudge") return inPage(tab.id, (w) => window.__odelia.nudge(w), [String(msg.what || "")]);
    if (msg.cmd === "changed") return inPage(tab.id, () => window.__odelia.changed());
    if (msg.cmd === "beat") return inPage(tab.id, () => window.__odelia.beat());
    // after a step the owner did by hand that may have loaded something: the same wait a step of hers gets
    if (msg.cmd === "settle") { await settled(tab.id, 120); await inPage(tab.id, (ms) => window.__odelia.settle(ms), [1200]).catch(() => {}); return { ok: true }; }
    if (msg.cmd === "hold") return inPage(tab.id, (i, on, t) => window.__odelia.hold(i, on, t), [Number(msg.i) || 0, !!msg.on, String(msg.text || "")]);
    if (msg.cmd === "stamp") return inPage(tab.id, () => window.__odelia.stamp());
    if (msg.cmd === "run") return inPage(tab.id, (s, o) => window.__odelia.run(s, o), [msg.steps || [], msg.opt || {}]);
    if (msg.cmd === "do") {
      const a = msg.action;
      if (a.kind === "navigate") { await chrome.tabs.update(tab.id, { url: a.url }); await settled(tab.id, 400); return { ok: true }; }
      const r = await inPage(tab.id, (x) => window.__odelia.act(x), [a]);
      await settled(tab.id, 120);
      await inPage(tab.id, (ms) => window.__odelia.settle(ms), [1200]).catch(() => {});
      return r;
    }
    throw new Error("Unknown command.");
  })().then((result) => reply({ ok: true, result }), (e) => reply({ ok: false, error: String((e && e.message) || e) }));
  return true;
});
