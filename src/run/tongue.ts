/* The three languages whatever a crew reads is in: English, Chinese and Spanish, in that order. The owner's screens are in two (bi.ts). What a made-up
   shop sells has its Spanish name here; a real one's things are called what its till calls them. Pure. */
import type { Ware } from "./sample";
import type { Game } from "./school";

export type Tongue = "en" | "zh" | "es"; export type Tri = readonly [string, string, string];
export const T = (t: Tri, l: Tongue) => t[l === "en" ? 0 : l === "zh" ? 1 : 2];
const NAMES_ES: Record<string, string> = { roll: "rollos de queso", guava: "strudels de guayaba", potato: "papas rellenas", sandwich: "sándwiches", cake: "pasteles de fresa", coffee: "cafés", boba: "tés con perlas", sugarmilk: "leches con azúcar morena", matcha: "matchas", peach: "tés de durazno", taro: "taros", waffle: "waffles de huevo", noodles: "fideos con res", dumplings: "dumplings", bao: "baos", chili: "aceites de chile" };
const ONE_ES: Record<string, string> = { roll: "rollo de queso", guava: "strudel de guayaba", potato: "papa rellena", sandwich: "sándwich", boba: "té con perlas", sugarmilk: "leche con azúcar morena", matcha: "matcha", peach: "té de durazno", noodles: "plato de fideos", dumplings: "orden de dumplings", bao: "bao" };
export const many = (w: Ware, l: Tongue, n = 2) => { const en = n === 1 ? w.name.en : w.many.en; return l === "zh" ? w.name.zh : !NAMES_ES[w.id] ? en : l === "es" ? (n === 1 ? ONE_ES[w.id] : undefined) ?? NAMES_ES[w.id] : en.toLowerCase(); };
/** The five games, as a crew calls them. */
export const GAMES: { id: Game; std: string; name: Tri; at: string }[] = [{ id: "pack", std: "dozen", name: ["Pack a box", "装一盒", "Arma la caja"], at: "box" }, { id: "spot", std: "goesout", name: ["What goes out", "什么能卖", "Qué sale"], at: "oven" }, { id: "guest", std: "short", name: ["Say it well", "怎么说", "Dilo bien"], at: "counter" }, { id: "first", std: "rush", name: ["What first", "先做什么", "Qué primero"], at: "counter" }, { id: "keep", std: "cold", name: ["How cold", "多少度", "Qué tan frío"], at: "oven" }];
