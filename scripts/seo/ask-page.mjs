/* /ask: one line, for a company or for the person typing it, answered as it's typed (the founder, 2026-12-30: "Boost our product
   to match it... They can use it for their own company or for theirselves and it works", and "Less is more").

   Built by scripts/seo/build.mjs in English, Simplified and Traditional Chinese with no site menu: a question, the line, the
   answer, one thing to press, and the Earth. Behaviour: src/site/ask.ts, which writes no word of its own; the engine is src/ask.
   Both languages' words go to every page, so a line typed in Chinese on the English page is answered in Chinese. */

export const ASK_PATHS = { en: "/ask", zh: "/zh/ask", hant: "/zh-hant/ask" };
export const ASK_META = {
  title: { en: "What permit do I need? Type one line and see | Placetta", zh: "这件事要办什么许可？一句话就知道｜快哉 Placetta" },
  desc: { en: "Type what you want to do, for your company or for yourself: open an office in London, get married in Las Vegas, launch a rocket. See every permission it takes as you type, in the agencies' own words. Free, no account.",
    zh: "输入您想做的事，公司的、个人的都可以：在伦敦开办公室，在拉斯维加斯结婚，发射火箭。边输入边看到需要的每一项许可，附机构官网原文。免费，无需注册。" },
};
/** permissions: how many the library holds today, the same number the lights are. */
/** Off until the violin is in (scripts/play-sound/README.md): no sound button, no credit for music that isn't played, and no file. */
export const MUSIC = false;
export const ASK_WORDS = {
  en: {
    q: "What do you want to do?", ph: "Open an office in London", every: "Every light is a permission. {n} so far. Press one.",
    eg: ["Open an office in London", "Get married in Las Vegas", "Launch a rocket from Cape Canaveral", "Coffee shop in Los Angeles", "Fly a drone in Yosemite", "Run robotaxis in San Francisco", "Renew my passport", "Raise a seed round"],
    play: ["Open an AI lab in London", "Get married in Las Vegas", "Launch a rocket from Cape Canaveral", "在洛杉矶开咖啡店", "Fly a drone in Yosemite", "Open a cafe in Paris", "Run robotaxis in San Francisco", "Open a tattoo studio in Berlin", "Renew my passport", "Open an office in Dubai", "Bring an engineer from India to the US", "Open a yoga studio in Sydney", "Build a data center in Northern Virginia", "Open a restaurant in Hong Kong", "Raise a seed round", "Open a hotel in Lisbon", "Start a brewery in Toronto", "Open a bubble tea shop in Flushing"],
    near: ["Open a coffee shop in {p}", "Get married in {p}", "Open an office in {p}", "Open a restaurant in {p}", "Open a hotel in {p}", "Film a movie in {p}", "Open a gym in {p}", "Start a brewery in {p}"],
    one: "{n} permission.", many: "{n} permissions.", any: "One of these {n}.", listed: "Is it one of these?", where: "Where?", no: "No.", free: "You don't need one.", none: "Let us find out.", ghost: " in …", nojs: "This page answers as you type, with JavaScript on. The guides say the same in plain pages.",
    confirm: "{by}, to confirm", openr: "{by} decides this one. We ask them before anything is filed.", part: "What we know so far. The local offices may ask for more.",
    read: "Read {d} at", site: "From", fee: "Fee", takes: "Takes", renews: "Renews", fill: "Fill it in",
    forms: "Fill in my forms", form: "Fill in my form", odelia: "Have Odelia do it", ask: "Ask a person",
    mail: "Your email", mailph: "you@company.com", yes: "Yes", wait: "Sending", sent: "Yes. We'll write to {e}.", sentp: "Nothing is filed until you approve it.", bad: "That email doesn't look right.", err: "That didn't send. Try once more.",
    needs: "Add a place and the rest appears.", passL: "Passport", passo: "Another passport", pass: "{c} passport", ownL: "Whose company", ownnew: "For a new company", ownold: "For a company that already exists",
    next: "Another", score: "Permissions you've lit: {n}", snd: "Sound", music: "Music: Vanguard by Scott Buckley, CC BY 4.0", start: "Press any key", tap: "Tap to play",
    listen: "Let it listen", here: "Where are you?", hearing: "Listening.", private: "It hears on this device. Nothing is recorded or sent.", getting: "Getting its ears: {n}%", deny: "The microphone is off for this page.", deaf: "It couldn't get its ears. Try once more.", done: "Done", heard: "Heard {s}.",
  },
  zh: {
    q: "您想做什么？", ph: "在伦敦开办公室", every: "每一点光，都是一项许可。目前 {n} 项。点一点看。",
    eg: ["在伦敦开办公室", "在拉斯维加斯结婚", "从卡纳维拉尔角发射火箭", "在洛杉矶开咖啡店", "在优胜美地飞无人机", "在旧金山运营无人驾驶出租车", "在特拉华州注册公司", "在新加坡开办公室"],
    play: ["在伦敦开办公室", "在拉斯维加斯结婚", "从卡纳维拉尔角发射火箭", "在洛杉矶开咖啡店", "在优胜美地飞无人机", "在旧金山运营无人驾驶出租车", "在纽约开一家奶茶店", "在新加坡开办公室", "在西雅图开火锅店", "在巴黎开咖啡店"],
    near: ["在 {p} 开咖啡店", "在 {p} 结婚", "在 {p} 开办公室", "在 {p} 开餐厅", "在 {p} 开健身房"],
    one: "{n} 项许可。", many: "{n} 项许可。", any: "以下 {n} 项，任选其一。", listed: "是其中一项吗？", where: "在哪里？", no: "不可以。", free: "无需办理。", none: "我们来查。", ghost: "，在……", nojs: "本页需要启用 JavaScript。同样的内容也可以在指南里查看。",
    confirm: "{by}，待确认", openr: "由{by}决定。提交任何材料之前，我们会先向其确认。", part: "目前已知的几项。当地部门可能另有要求。",
    read: "{d}核对于", site: "来源：", fee: "费用", takes: "时长", renews: "续期", fill: "在这里填写",
    forms: "帮我填好表格", form: "帮我填好表格", odelia: "交给 Odelia 办理", ask: "请人来查",
    mail: "您的邮箱或微信号", mailph: "邮箱或微信号", yes: "好", wait: "正在发送", sent: "好。我们会联系 {e}。", sentp: "您点头之前，不会提交任何材料。", bad: "请填写邮箱或微信号。", err: "没有发送成功，请再试一次。",
    needs: "写上地点，其余几项就会出现。", passL: "护照", passo: "换一本护照", pass: "持{c}护照", ownL: "公司情况", ownnew: "以新公司为例", ownold: "以已成立的公司为例",
    next: "换一个", score: "您点亮的许可：{n}", snd: "声音", music: "音乐：Scott Buckley《Vanguard》，CC BY 4.0", start: "按任意键开始", tap: "点按开始",
    listen: "让它听听", here: "您在哪里？", hearing: "正在听。", private: "只在这台设备上听，不录音，不上传。", getting: "正在准备耳朵：{n}%", deny: "本页的麦克风没有打开。", deaf: "没有准备好，请再试一次。", done: "好了", heard: "听到了{s}。",
  },
};
const attr = s => JSON.stringify(s).replace(/&/g, "&amp;").replace(/'/g, "&#39;").replace(/</g, "&lt;");

/** The whole body. mark: the wordmark's two drawings, as every page has them; fill: ids of the forms people can fill on the site. */
export function askBody(l, { leads, fill, permissions, mark, lang, legal }) {
  const w = ASK_WORDS[l], n = permissions.toLocaleString("en-US"), to = [["en", "EN", "en"], ["zh", "简", "zh-Hans"], ["hant", "繁", "zh-Hant"]];
  return `<header class="ak-top"><a class="ak-wm" href="${{ en: "/", zh: "/zh", hant: "/zh-hant" }[lang]}" aria-label="Placetta">${mark}</a><div class="ak-side"><p class="ak-score" data-score hidden><i></i><b></b></p>${MUSIC ? `<button type="button" class="ak-snd" data-snd aria-pressed="false" aria-label="${w.snd}" title="${w.snd}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="s" d="M4 9.6v4.8h3.4l4.6 4V5.6l-4.6 4z"/><path class="on" d="M15.2 9.3a3.9 3.9 0 0 1 0 5.4M17.9 6.7a7.6 7.6 0 0 1 0 10.6"/><path class="off" d="m15.6 9.9 4.2 4.2m0-4.2-4.2 4.2"/></svg></button>` : ""}<nav aria-label="${l === "zh" ? "语言" : "Language"}" data-no-hant translate="no">${to.map(([k, t, h]) => `<a href="${ASK_PATHS[k]}" lang="${h}" hreflang="${h}"${k === lang ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav></div></header>
<main class="ak" data-ask data-engine="/ask-engine.js" data-sound="/media/ask/play.mp3" data-ear="/ask-ear.js /media/ask/ear.onnx /media/ask/ear.wasm" data-w='${attr(ASK_WORDS)}' data-leads='${attr(leads)}' data-fill="${fill.join(" ")}">
<div class="ak-sky" aria-hidden="true"><canvas data-sky></canvas></div>
<div class="ak-in">
<h1 id="ak-q"><label for="ak-line">${w.q}</label></h1>
<div class="ak-line"><textarea id="ak-line" data-box rows="1" maxlength="200" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="go"></textarea><p class="ak-ghost" data-ghost aria-hidden="true">${w.ph}</p></div>
<button type="button" class="ak-say" data-say hidden><span></span></button>
<p class="ak-sr" role="status" data-told></p>
<p class="ak-note" data-note hidden></p>
<div class="ak-act" data-act hidden></div>
<div class="ak-gap" data-gap aria-hidden="true"></div>
<ol class="ak-rows" data-rows></ol>
</div>
<noscript><p class="ak-nojs"><a href="/guides/">${w.nojs}</a></p></noscript>
<p class="ak-every">${w.every.replace("{n}", n)}</p>
<div class="ak-tools"><button type="button" class="ak-next ak-hear" data-listen aria-label="${w.listen}" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 9.2a5.6 5.6 0 0 1 11.2 0c0 4-3.6 4.5-3.9 8a3 3 0 0 1-5.7 1.1M9.4 9.4a2.7 2.7 0 0 1 5.4 0c0 1.7-1.9 1.8-1.9 3.6"/></svg><span>${w.listen}</span></button><button type="button" class="ak-next" data-next>${w.next}</button></div>
</main>
<footer class="ak-foot">${legal.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}${MUSIC ? `<a href="https://www.scottbuckley.com.au/library/vanguard/" target="_blank" rel="noopener">${w.music}</a>` : ""}<span data-locale-picker></span></footer>`;
}
