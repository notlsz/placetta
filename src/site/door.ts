import { LANGS, mountDoor } from "../door/view";
import { EMPTY, unpack } from "../door/link";
import { demoDoor } from "../door/demo";

/* The website's copy of the screen (src/door): the whole page at /d, where the sign's code leads, and any element with
   data-door, a phone on a page that works but dials nothing. Built by `npm run site:check`, never committed. */
const page = document.querySelector<HTMLElement>("[data-door-page]");
if (page) {
  const read = () => unpack(location.hash.slice(1)) ?? EMPTY;
  const d = mountDoor(page, read(), { history: true, remember: true });
  window.addEventListener("hashchange", () => d.setDoor(read()));
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/door-sw.js", { scope: "/d" }).catch(() => { /* not allowed here: the page works, only not without a signal */ });
}
/** The page's own language, for a phone that doesn't name one: the homepage turns to Chinese without loading again. */
const pageLang = () => { const l = document.documentElement.lang; return /^zh.*(hant|tw|hk)/i.test(l) ? "hant" : /^zh/i.test(l) ? "zh" : /^es/i.test(l) ? "es" : "en"; };
document.querySelectorAll<HTMLElement>("[data-door]").forEach(el => {
  const l = LANGS.find(x => x.id === el.dataset.door)?.id, d = mountDoor(el, demoDoor, { demo: true, lang: l ?? pageLang(), onEvent: e => el.dispatchEvent(new CustomEvent("door", { detail: e })) });
  if (!l) new MutationObserver(() => d.setLang(pageLang())).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  (el as unknown as { door: typeof d }).door = d;
});
(window as unknown as { plDoor: object }).plDoor = { mountDoor, demo: demoDoor };
