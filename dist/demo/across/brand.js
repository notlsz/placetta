// Puts your shop's name and color on every page.
import { NAME, COLOR, EMAIL } from "./config.js";
let was = "14 Across";
export function brand({ name = NAME, color = COLOR } = {}) {
  name = String(name).trim().slice(0, 24) || NAME; document.querySelectorAll("[data-name]").forEach((e) => (e.textContent = name)); if (document.title.includes(was)) document.title = document.title.replace(was, name); was = name;
  if (/^#[0-9a-f]{6}$/i.test(color)) { document.documentElement.style.setProperty("--mint", color); document.querySelector("meta[name=theme-color]")?.setAttribute("content", color); }
}
export const color = () => getComputedStyle(document.documentElement).getPropertyValue("--mint").trim() || COLOR;
brand(); document.querySelectorAll("[data-mail]").forEach((e) => (e.textContent = EMAIL || "the address on your receipt"));
if (window.DEMO) { const mine = () => { try { return JSON.parse(localStorage.getItem("no:mine")) ?? {}; } catch { return {}; } }; brand(mine()); addEventListener("storage", (e) => { if (e.key === "no:mine") brand(mine()); }); }
