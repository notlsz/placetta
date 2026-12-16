/* Odelia in Chrome: the microphone, asked for once in a tab of its own, because a side panel can't show Chrome's
   prompt. Once allowed, the side panel hears the owner (Saudade's Talk) and this tab closes itself. */
const zh = /^zh/i.test(chrome.i18n.getUILanguage());
document.documentElement.lang = zh ? "zh-CN" : "en";
const h = document.getElementById("h"), p = document.getElementById("p");
h.textContent = zh ? "让 Odelia 听到您" : "Let Odelia hear you";
p.textContent = zh ? "请在 Chrome 的提示中选择“允许”。" : "Choose Allow in Chrome's prompt.";
navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => {
  s.getTracks().forEach((t) => t.stop());
  h.textContent = zh ? "好了" : "Done";
  p.textContent = zh ? "Odelia 现在可以听到您了。回到侧边栏，再点“说话”。" : "Odelia can hear you now. Go back to the side panel and tap Talk.";
  setTimeout(() => window.close(), 1500);
}, () => {
  p.textContent = zh ? "麦克风被拒绝了。可以在 Chrome 的网站设置中为此扩展程序允许麦克风。" : "The microphone was blocked. You can allow it for this extension in Chrome's site settings.";
});
