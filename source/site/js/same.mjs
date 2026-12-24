// The two rows clatter once, and the page can be sent on.
import { flip } from "./board.mjs"; import { copy } from "./ui.mjs"; import { HOME } from "./config.mjs";
const zh = document.documentElement.lang.startsWith("zh"), abc = zh ? "天地风云雨雪晴起落延误航班晚" : "ABCDEFGHIJKLMNOPRSTUW";
for (const r of document.querySelectorAll(".flaps")) { const word = [...r.children].map(i => i.textContent || " ").join("").trimEnd(); flip(r, "", abc, { fast: true }); setTimeout(() => flip(r, word, abc), r.dataset.r === "aa" ? 500 : 1500); }
const B = document.querySelector("#send"); B.addEventListener("click", async () => { const url = (HOME || location.origin + "/") + (zh ? "same-sky-zh.html" : "same-sky.html") + "?f=storm"; if (navigator.share) { try { await navigator.share({ text: B.dataset.text, url }); return; } catch (e) { if (e.name === "AbortError") return; } } copy(B.dataset.text + " " + url, zh ? "已复制" : "Copied"); });
