/* Chrome won't ask for the microphone from a side panel, so live mode opens this tab once: the owner allows it here, and
   the answer holds for the panel too. Nothing is recorded here; the microphone is let go at once. */
const zh = /^zh/i.test(chrome.i18n.getUILanguage());
const T = zh
  ? { h: "允许 Odelia 使用麦克风", p: "实时办理时，Odelia 会听您说话。点击下面的按钮，然后在浏览器的提示中选择“允许”。", b: "允许麦克风", ok: "好了。回到 Odelia 的面板，再点一次“实时办理”。这个标签页可以关掉。", no: "麦克风没有被允许。可以在地址栏左侧的网站设置里打开。" }
  : { h: "Let Odelia use the microphone", p: "In live mode Odelia listens to you. Press the button, then choose Allow in Chrome's question.", b: "Allow the microphone", ok: "Done. Go back to Odelia's panel and press Live again. You can close this tab.", no: "The microphone wasn't allowed. You can turn it on in the site settings, left of the address bar." };
document.documentElement.lang = zh ? "zh-CN" : "en";
for (const k of ["h", "p", "b"]) document.getElementById(k).textContent = T[k];
document.getElementById("b").onclick = async () => {
  try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); s.getTracks().forEach((t) => t.stop()); document.getElementById("r").textContent = T.ok; }
  catch { document.getElementById("r").textContent = T.no; }
};
