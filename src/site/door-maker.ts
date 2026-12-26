import "./door";
import { cityIn, doorOf, mountMaker, NEW_SHOP, readShop, type Shop } from "../door/maker";
import { demoDoor } from "../door/demo";
import type { KindId } from "../door/data";
import type { DoorEvent, Lang } from "../door/view";

/* placetta.com/door (scripts/seo/door-page.mjs). The pictures of who walked in work the phone beside them; the sign's
   maker is one sentence with blanks (src/door/maker.ts). As the shop is typed, the phone turns into theirs and its name
   goes up over the counter in the picture at the top. What's typed is kept in this browser and nowhere else; the page
   only counts that a sign was started, printed, saved or sent. */
type Phone = { setDoor(x: object): void; go(s: { at: "step"; k: KindId; i: number }): void };
const KEEP = "placetta-sign", root = document.querySelector<HTMLElement>("[data-maker]"), phoneEl = document.querySelector<HTMLElement & { door?: Phone }>("[data-door]");
const said = (e: string) => { try { ((window as unknown as { dataLayer?: object[] }).dataLayer ??= []).push({ event: "door_" + e, ts: Date.now() }); } catch { /* not counted */ } };

/* who walked in. Without this file each picture is a link to its own steps in writing, further down the page */
const tiles = [...document.querySelectorAll<HTMLAnchorElement>("[data-who]")], mark = (k?: string) => tiles.forEach(t => (t.dataset.who === k ? t.setAttribute("aria-current", "true") : t.removeAttribute("aria-current")));
tiles.forEach(t => t.addEventListener("click", e => {
  if (!phoneEl?.door || e.metaKey || e.ctrlKey) return;
  e.preventDefault(); mark(t.dataset.who); phoneEl.door.go({ at: "step", k: t.dataset.who as KindId, i: 0 }); said("who");
  t.scrollIntoView({ block: "nearest", inline: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}));
// pressed on the phone itself, the picture answers too
phoneEl?.addEventListener("door", e => { const d = (e as CustomEvent<DoorEvent>).detail; if (d.type === "start") mark(d.kind); });

/* the shop at the top: its sign says their name */
const fig = document.querySelector<HTMLElement>("[data-scene]"), places = (window as unknown as { plPlaces?: { scene(f: HTMLElement): { name(t: string): void } } }).plPlaces, scene = fig && places ? places.scene(fig) : null, sample = fig?.querySelector(".sc-sign b")?.textContent ?? "";

if (root) {
  const lang = (root.dataset.maker || "en") as Lang, zh = lang !== "en";
  let kept: unknown = null; try { kept = JSON.parse(localStorage.getItem(KEEP) ?? "null"); } catch { /* storage off */ }
  const mine = (s: Shop) => {
    const d = doorOf(s); scene?.name(d.store || sample);
    phoneEl?.door?.setDoor(d.store || d.boss.length ? { ...demoDoor, ...d, address: d.address || " " } : demoDoor);
  };
  let first = true;
  root.replaceChildren();
  const m = mountMaker(root, { lang, book: true, shop: kept ? readShop(kept) : NEW_SHOP, onDo: said,
    onChange: s => { try { localStorage.setItem(KEEP, JSON.stringify(s)); } catch { /* storage off */ } mine(s); if (first) { first = false; said("start"); } },
    getHref: s => { const at = cityIn(s.address), what = `${s.sells.includes("food") ? (zh ? "餐厅" : "Restaurant") : ""} ${at}`.trim(); return "/start" + (at ? `?for=${encodeURIComponent(what)}` : ""); } });
  addEventListener("load", () => mine(m.shop()), { once: true }); mine(m.shop());
}
