// What differs by kind of food business: the facts (KIND_FACTS, with their sources and the days they were read) are in
// src/forms/kindFacts.ts, kept as plain data so the server copy packs them; this file says which kinds the words name
// and which facts hold at a place.
import { KIND_FACTS, type KindFact, type StoreKind } from "./kindFacts";
import type { Needs } from "./registry";
import { isFurniture, furnitureNeeds, furnitureOrigin } from "./furniture";
export { KIND_FACTS };
export type { KindFact, StoreKind };
/** The kinds that aren't food: their facts hold for any segment (a showroom, an importer, a warehouse). */
export const FURNITURE_KINDS: StoreKind[] = ["furniture", "upholstered", "storage", "children", "china", "cnbedroom"];
/** The landing page's other sectors (src/forms/sectors.ts): a nail salon, a consumer products brand, a game studio, a
    medical device importer. Like furniture's, their facts hold for a store or a brand, not for a warehouse. */
export const SECTOR_KINDS: StoreKind[] = ["nail", "consumer", "game", "device"];

/** What kinds of business the words name: "Milk tea shop" is tea, "Bakery cafe" is a bakery and a coffee shop,
    "Cantonese restaurant" a restaurant. A dessert or ice cream shop is none of them. Furniture comes first (a "coffee
    table" brand isn't a coffee shop): "Upholstered furniture brand" is furniture and upholstered, "dressers" are
    furniture and clothing storage. */
export function kindsOf(what: string): StoreKind[] {
  if (isFurniture(what)) {
    const n = furnitureNeeds(what);
    const o = furnitureOrigin(what);
    return ["furniture", ...(n.upholstered ? ["upholstered" as const] : []), ...(n.clothingStorage ? ["storage" as const] : []), ...(n.children ? ["children" as const] : []),
      ...(o.china ? ["china" as const] : []), ...(o.chinaBedroom ? ["cnbedroom" as const] : [])];
  }
  const w = what.toLowerCase(), out: StoreKind[] = [];
  // the landing page's other sectors: what an official page says differs for them (src/forms/sectors.ts)
  if (/\bnail\b|美甲/.test(w)) out.push("nail");
  if (/\bconsumer (goods|products?)\b|消费品/.test(w)) out.push("consumer");
  if (/\bgames?\b.*\bstudio\b|\bgame (developer|publisher)\b|游戏/.test(w)) out.push("game");
  if (/\bmedical (device|equipment)s?\b|医疗器械/.test(w)) out.push("device");
  if (out.length) return out;
  if (/\b(tea|boba)\b|奶茶|茶饮|茶铺|茶店/.test(w)) out.push("tea");
  if (/\b(coffee|caf[eé]s?|espresso)\b|咖啡/.test(w)) out.push("coffee");
  if (/\b(bak(e|ery|eries|ing|ed)|bakehouse|pastr(y|ies)|patisserie)\b|面包|烘焙|糕点|西点|蛋糕/.test(w)) out.push("bakery");
  if (!out.length && /restaurant|hot ?pot|noodle|dumpling|\bramen|\bpho\b|malatang|bistro|\bdiner|eatery|grill|bbq|barbecue|kitchen(?!er|ware)|\bsushi(?!l)|dim sum|餐|饭店|火锅|麻辣烫|面馆|饺子/.test(w)) out.push("restaurant");
  return out;
}

/** A fact about the premises a business occupies: its build-out, its plan review, or a room customers come into. A food
    truck, a cart or a home kitchen has none, so it is never told about a grease interceptor, customer restrooms, a café
    entertainment permit or valet at its door (until 2026-12-09 a coffee cart, a coffee truck and a home bakery were). */
export const premisesFact = (k: KindFact) => k.about === "building" || k.about === "plan" || !!k.venue;

/** The facts for these kinds of business at these places (the registry's jurisdictions for the address), for a business
    that does what `have` says (a fact that needs imports isn't stated without it). */
export function kindFactsAt(kinds: StoreKind[], places: string[], have: Needs = {}): KindFact[] {
  const abroad = !places.includes("US");
  // abroad, a state, county or city fact is a US one (California's "CA" is also Canada's code, Massachusetts's "MA"
  // Morocco's): only national facts, or ones marked abroad, hold outside the US
  return KIND_FACTS.filter(k => (Array.isArray(k.where) ? k.where : [k.where]).some(w => places.includes(w)) && (!k.abroad || abroad) && (!abroad || k.abroad || k.level === "federal") && !(k.except ?? []).some(w => places.includes(w))
    && (k.needs ?? []).every(n => have[n]) && !(k.unless ?? []).some(n => have[n]) && !(premisesFact(k) && (have.mobile || have.home)) && (!k.ownedAbroad || !!have.foreignOwned || !!have.foreignEntity) && k.kinds.some(x => kinds.includes(x)));
}
