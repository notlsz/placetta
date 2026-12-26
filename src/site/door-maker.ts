import "./door";
import { cityIn, doorOf, mountMaker, NEW_SHOP, readShop, type Shop } from "../door/maker";
import type { Lang } from "../door/view";

/* The sign's maker on placetta.com/door (src/door/maker.ts). As the shop is typed, the phone beside it turns into theirs.
   What's typed is kept in this browser and nowhere else; the page only counts that a sign was printed, saved or sent. */
const KEEP = "placetta-sign", root = document.querySelector<HTMLElement>("[data-maker]");
if (root) {
  const lang = (root.dataset.maker || "en") as Lang, zh = lang !== "en";
  let kept: unknown = null; try { kept = JSON.parse(localStorage.getItem(KEEP) ?? "null"); } catch { /* storage off */ }
  const said = (e: string) => { try { ((window as unknown as { dataLayer?: object[] }).dataLayer ??= []).push({ event: "door_" + e, ts: Date.now() }); } catch { /* not counted */ } };
  const mine = (s: Shop) => { const d = doorOf(s); if (!d.store && !d.boss.length) return; document.querySelectorAll("[data-door]").forEach(e => (e as unknown as { door?: { setDoor(x: object): void } }).door?.setDoor({ ...d, address: d.address || " " })); };
  let first = true;
  root.replaceChildren();
  const m = mountMaker(root, { lang, shop: kept ? readShop(kept) : NEW_SHOP, onDo: said,
    onChange: s => { try { localStorage.setItem(KEEP, JSON.stringify(s)); } catch { /* storage off */ } mine(s); if (first) { first = false; said("start"); } },
    getHref: s => { const at = cityIn(s.address), what = `${s.sells.includes("food") ? (zh ? "餐厅" : "Restaurant") : ""} ${at}`.trim(); return "/start" + (at ? `?for=${encodeURIComponent(what)}` : ""); } });
  addEventListener("load", () => mine(m.shop()), { once: true }); mine(m.shop());
}
