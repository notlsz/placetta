import type { Bi } from "../model";

/* What the world map draws that isn't the customer's own: United States embargoes and the wars a public tracker lists.
   Every entry is copied from a named public source, read on the date beside it, and the map shows both. Nothing here is
   Placetta's judgment, and none of it is advice: a layer says what the source lists, the card links to it, and the date
   says how old the reading is. When a source changes, change the entry and its date together.

   Not here, on purpose: tariffs. The United States' country rates changed several times in 2025 and 2026 (the IEEPA
   rates, then a Section 122 rate from 2026-02-24, then new schedules in 2026-11) and no single official table was read
   in full on 2026-12-03, so the map draws none rather than a stale one. Live ships and containers aren't here either:
   they come from the workspace's own records (model.ts TradeItem), never from this file. */

export type Sourced = { source: string; url: string; read: string };

export const EMBARGO: Sourced & { countries: { cc: string; program: Bi }[]; note: Bi } = {
  source: "OFAC, Sanctions Programs and Country Information", url: "https://ofac.treasury.gov/sanctions-programs-and-country-information", read: "2026-12-03",
  countries: [
    { cc: "CU", program: { en: "Cuba Sanctions (31 CFR Part 515): comprehensive embargo", zh: "古巴制裁（31 CFR 第 515 部分）：全面禁运" } },
    { cc: "IR", program: { en: "Iran Sanctions: comprehensive", zh: "伊朗制裁：全面" } },
    { cc: "KP", program: { en: "North Korea Sanctions (31 CFR Part 510): comprehensive", zh: "朝鲜制裁（31 CFR 第 510 部分）：全面" } },
  ],
  note: { en: "Comprehensive United States programs only. Regions of Ukraine under Russian control are also embargoed and aren't drawn. Many other countries have sanctions on named people and companies; check the party, not the map.",
    zh: "仅含美国的全面制裁。俄罗斯控制的乌克兰地区同样受禁运，图上未画出。许多其他国家存在针对特定个人和公司的制裁；请核查交易对象，而不是只看地图。" },
};

/* The Council on Foreign Relations' Global Conflict Tracker lists about thirty conflicts by type. Drawn here: the ones
   it types as an interstate war or a civil war, by its own name and status, except the two it calls a "confrontation"
   (Taiwan, North Korea), which are not fighting. The marker stands where the tracker places the conflict. */
export const CONFLICTS: Sourced & { items: { id: string; name: Bi; type: Bi; status: Bi; lat: number; lng: number }[] } = {
  source: "Council on Foreign Relations, Global Conflict Tracker", url: "https://www.cfr.org/global-conflict-tracker", read: "2026-12-03",
  items: [
    { id: "ukraine", name: { en: "War in Ukraine", zh: "乌克兰战争" }, type: { en: "Interstate war", zh: "国家间战争" }, status: { en: "Unchanging", zh: "无变化" }, lat: 48.5, lng: 35.0 },
    { id: "sudan", name: { en: "Civil War in Sudan", zh: "苏丹内战" }, type: { en: "Civil war", zh: "内战" }, status: { en: "Worsening", zh: "恶化" }, lat: 15.5, lng: 32.5 },
    { id: "myanmar", name: { en: "Civil War in Myanmar", zh: "缅甸内战" }, type: { en: "Civil war", zh: "内战" }, status: { en: "Unchanging", zh: "无变化" }, lat: 21.0, lng: 96.0 },
    { id: "yemen", name: { en: "Conflict in Yemen and the Red Sea", zh: "也门与红海冲突" }, type: { en: "Civil war, terrorism", zh: "内战、恐怖主义" }, status: { en: "Worsening", zh: "恶化" }, lat: 15.0, lng: 43.5 },
    { id: "iran", name: { en: "Conflict With Iran", zh: "与伊朗的冲突" }, type: { en: "Interstate war", zh: "国家间战争" }, status: { en: "Worsening", zh: "恶化" }, lat: 32.4, lng: 53.7 },
    { id: "lebanon", name: { en: "Conflict With Hezbollah in Lebanon", zh: "与黎巴嫩真主党的冲突" }, type: { en: "Interstate war, terrorism", zh: "国家间战争、恐怖主义" }, status: { en: "Unchanging", zh: "无变化" }, lat: 33.6, lng: 35.6 },
    { id: "afpak", name: { en: "Conflict Between Afghanistan and Pakistan", zh: "阿富汗与巴基斯坦冲突" }, type: { en: "Interstate war, terrorism", zh: "国家间战争、恐怖主义" }, status: { en: "Unchanging", zh: "无变化" }, lat: 33.0, lng: 70.0 },
    { id: "inpak", name: { en: "Conflict Between India and Pakistan", zh: "印度与巴基斯坦冲突" }, type: { en: "Interstate war", zh: "国家间战争" }, status: { en: "Unchanging", zh: "无变化" }, lat: 34.2, lng: 74.6 },
  ],
};
