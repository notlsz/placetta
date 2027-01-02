/* The brand /franchise plays until somebody brings their own: Moonleaf, the site's own example (src/demo.ts), with forty stores signed in
   forty cities and none of them open. The brand, its list and its numbers are made up and the page says so. What each store takes isn't:
   it comes from the plan engine, the same as anybody's (scripts/rollout-example.mjs writes site/data/ask/moonleaf.json with it). */
import { stepsOf } from "./steps";
import type { Step } from "./rollout";

export const WHAT = { en: "milk tea shop", zh: "奶茶店" };
/** Where, and where that is. */
export const CITIES: [en: string, zh: string, at: [number, number], big: number][] = [
  ["Austin, TX", "奥斯汀", [30.27, -97.74], 930], ["San Francisco, CA", "旧金山", [37.77, -122.42], 860], ["Chicago, IL", "芝加哥", [41.88, -87.63], 2700], ["Miami, FL", "迈阿密", [25.77, -80.19], 440], ["Seattle, WA", "西雅图", [47.61, -122.33], 680],
  ["New York, NY", "纽约", [40.71, -74.01], 8200], ["Denver, CO", "丹佛", [39.74, -104.98], 680], ["Houston, TX", "休斯顿", [29.76, -95.37], 2300], ["Nashville, TN", "纳什维尔", [36.17, -86.78], 530], ["Los Angeles, CA", "洛杉矶", [34.05, -118.24], 3900],
  ["Boston, MA", "波士顿", [42.36, -71.06], 620], ["Phoenix, AZ", "菲尼克斯", [33.45, -112.07], 1400], ["Minneapolis, MN", "明尼阿波利斯", [44.98, -93.27], 380], ["Atlanta, GA", "亚特兰大", [33.75, -84.39], 420], ["Las Vegas, NV", "拉斯维加斯", [36.17, -115.14], 580],
  ["Kansas City, MO", "堪萨斯城", [39.1, -94.58], 460], ["Philadelphia, PA", "费城", [39.95, -75.16], 1500], ["Dallas, TX", "达拉斯", [32.78, -96.81], 1200], ["Portland, OR", "波特兰", [45.52, -122.68], 580], ["Orlando, FL", "奥兰多", [28.54, -81.38], 240],
  ["Salt Lake City, UT", "盐湖城", [40.76, -111.89], 190], ["Detroit, MI", "底特律", [42.33, -83.05], 710], ["San Diego, CA", "圣迭戈", [32.72, -117.16], 1300], ["Charlotte, NC", "夏洛特", [35.23, -80.84], 730], ["New Orleans, LA", "新奥尔良", [29.95, -90.07], 340],
  ["Omaha, NE", "奥马哈", [41.26, -95.94], 410], ["Washington, DC", "华盛顿", [38.9, -77.04], 600], ["San Antonio, TX", "圣安东尼奥", [29.42, -98.49], 1300], ["Boise, ID", "博伊西", [43.61, -116.2], 210], ["Columbus, OH", "哥伦布", [39.96, -83], 790],
  ["Tampa, FL", "坦帕", [27.95, -82.46], 340], ["Albuquerque, NM", "阿尔伯克基", [35.08, -106.65], 550], ["St. Louis, MO", "圣路易斯", [38.63, -90.2], 320], ["San Jose, CA", "圣何塞", [37.34, -121.89], 950], ["Raleigh, NC", "罗利", [35.77, -78.64], 400],
  ["Milwaukee, WI", "密尔沃基", [43.04, -87.91], 590], ["Oklahoma City, OK", "俄克拉荷马城", [35.47, -97.52], 580], ["Pittsburgh, PA", "匹兹堡", [40.44, -80], 310], ["Indianapolis, IN", "印第安纳波利斯", [39.77, -86.16], 820], ["Memphis, TN", "孟菲斯", [35.15, -90.05], 650],
];
export type Example = { read: string; what: typeof WHAT; stores: { key: string; zh: string; at: [number, number]; big: number }[]; plans: Record<string, Step[]> };
export const example = (today: string): Example => ({ read: today, what: WHAT, stores: CITIES.map(([key, zh, at, big]) => ({ key, zh, at, big })), plans: Object.fromEntries(CITIES.map(([c]) => [c, stepsOf(WHAT.en, c, today)])) });
