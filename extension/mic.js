/* Spectre: the one page that asks Chrome for the microphone. A side panel can't put up Chrome's own question, so the
   panel opens this tab the first time the owner taps the microphone and Chrome says no. Nothing is recorded here: the
   microphone is opened to get Chrome's yes and closed at once. Live by voice (panel-live.js) opens it the same way. */
const zh = /^zh/i.test(chrome.i18n.getUILanguage());
const T = zh ? {
  h: "让 Odelia 听到您", p: "点下面的按钮，再在 Chrome 的提示里选择“允许”。之后回到 Spectre，点麦克风就能直接说。Chrome 会把您的语音转成文字；这台电脑上没有该语言时，音频可能会发送给 Google 处理。快哉只收到您发送的文字。实时办理时，您的语音经快哉发送给 OpenAI，由它进行这次通话。",
  allow: "允许使用麦克风", ok: "可以了。回到 Spectre，点麦克风开始说话。", no: "Chrome 没有允许麦克风。请在 Chrome 的网站设置里为这个扩展打开麦克风，再试一次。",
} : {
  h: "Let Odelia hear you", p: "Tap the button, then choose Allow when Chrome asks. After that, go back to Spectre and tap the microphone to speak. Chrome turns your speech into text; where it doesn't have your language on this computer, it may send the audio to Google to do it. Placetta gets only the words you send. In Live, your voice goes through Placetta to OpenAI, which runs the call.",
  allow: "Allow the microphone", ok: "Done. Go back to Spectre and tap the microphone to speak.", no: "Chrome didn't allow the microphone. Turn it on for this extension in Chrome's site settings, then try again.",
};
const $ = (id) => document.getElementById(id);
document.documentElement.lang = zh ? "zh-CN" : "en";
$("h").textContent = T.h; $("p").textContent = T.p; $("allow").textContent = T.allow;
$("allow").onclick = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    $("said").textContent = T.ok;
  } catch { $("said").textContent = T.no; }
};
