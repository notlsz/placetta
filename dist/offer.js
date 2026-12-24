// The shop has become Somebody: The Game, so the box after a round leads there.
{
const NEW = "https://somebody.placetta.pages.dev/", at = () => NEW + (KIT.L === "en" ? "" : "zh"), W = { en: ["Now a game about somebody you love.", "Type a name, make the face, and an AI does the rest.", "Make one"], zh: ["再做一个，主角是你家的人。", "写个名字，捏张脸，剩下的交给 AI。", "去做一个"], hant: ["再做一個，主角是你家的人。", "寫個名字，捏張臉，剩下的交給 AI。", "去做一個"] };
const mount = el => { el.innerHTML = `<h2 style="word-break:keep-all"></h2><p class="why"></p><form><button class="btn"></button></form>`; el.querySelector("form").addEventListener("submit", e => { e.preventDefault(); location.assign(at()); }); const say = () => { const [a, b, c] = W[KIT.L]; el.querySelector("h2").textContent = a; el.querySelector(".why").textContent = b; el.querySelector(".btn").textContent = c; }; say(); return { say, focus: () => {} }; };
self.OFFER = { load: async () => {}, mount, when: () => "", due: () => 0, end: () => 0, line: () => 0, free: () => null, S: {} };
}
