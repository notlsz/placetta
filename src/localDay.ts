/* "Today" where the stores are. A deadline is a calendar date in the agency's own time zone, but the server runs in
   UTC: at 6 pm in California it is already tomorrow in UTC, and in Shanghai it is already tomorrow while UTC is still
   today. The monitor counts days to a deadline from the stores' own date instead (supabase/functions/monitor), and
   for a workspace with stores in several time zones from the date furthest ahead, so a deadline is never said to be
   further away than it is anywhere. No imports: the Deno functions read this file as it is. */

/** The main time zone of each US state and the countries Placetta files in (a state split across zones takes the one
 *  most of its people live in; Placetta's markets are all in those). */
const US_TZ: Record<string, string> = {
  AL: "America/Chicago", AK: "America/Anchorage", AZ: "America/Phoenix", AR: "America/Chicago", CA: "America/Los_Angeles", CO: "America/Denver", CT: "America/New_York",
  DE: "America/New_York", DC: "America/New_York", FL: "America/New_York", GA: "America/New_York", HI: "Pacific/Honolulu", ID: "America/Boise", IL: "America/Chicago",
  IN: "America/Indiana/Indianapolis", IA: "America/Chicago", KS: "America/Chicago", KY: "America/New_York", LA: "America/Chicago", ME: "America/New_York", MD: "America/New_York",
  MA: "America/New_York", MI: "America/Detroit", MN: "America/Chicago", MS: "America/Chicago", MO: "America/Chicago", MT: "America/Denver", NE: "America/Chicago",
  NV: "America/Los_Angeles", NH: "America/New_York", NJ: "America/New_York", NM: "America/Denver", NY: "America/New_York", NC: "America/New_York", ND: "America/Chicago",
  OH: "America/New_York", OK: "America/Chicago", OR: "America/Los_Angeles", PA: "America/New_York", RI: "America/New_York", SC: "America/New_York", SD: "America/Chicago",
  TN: "America/Chicago", TX: "America/Chicago", UT: "America/Denver", VT: "America/New_York", VA: "America/New_York", WA: "America/Los_Angeles", WV: "America/New_York",
  WI: "America/Chicago", WY: "America/Denver", PR: "America/Puerto_Rico",
};
const US_NAMES: Record<string, string> = {
  alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA", colorado: "CO", connecticut: "CT", delaware: "DE", florida: "FL",
  georgia: "GA", hawaii: "HI", idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA", kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME",
  maryland: "MD", massachusetts: "MA", michigan: "MI", minnesota: "MN", mississippi: "MS", missouri: "MO", montana: "MT", nebraska: "NE", nevada: "NV",
  "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM", "new york": "NY", "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK",
  oregon: "OR", pennsylvania: "PA", "rhode island": "RI", "south carolina": "SC", "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT",
  vermont: "VT", virginia: "VA", washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY", "district of columbia": "DC", "puerto rico": "PR",
};
// A US state written in Chinese, as owners write their own store's address (美国加州圣何塞…).
const US_ZH: [RegExp, string][] = [
  [/加州|加利福尼亚|加利福尼亞/, "CA"], [/纽约|紐約/, "NY"], [/德州|得克萨斯|德克萨斯|德克薩斯/, "TX"], [/佛罗里达|佛羅里達|佛州/, "FL"],
  [/华盛顿特区|華盛頓特區/, "DC"], [/华盛顿州|華盛頓州/, "WA"], [/伊利诺伊|伊利諾伊|伊州/, "IL"], [/新泽西|新澤西/, "NJ"], [/马萨诸塞|麻萨诸塞|麻省|麻薩諸塞/, "MA"],
  [/内华达|內華達/, "NV"], [/亚利桑那|亞利桑那/, "AZ"], [/宾夕法尼亚|賓夕法尼亞|宾州|賓州/, "PA"], [/佐治亚|乔治亚|喬治亞/, "GA"], [/夏威夷/, "HI"],
  [/俄勒冈|俄勒岡/, "OR"], [/科罗拉多|科羅拉多/, "CO"], [/马里兰|馬里蘭/, "MD"], [/弗吉尼亚|維吉尼亞|维吉尼亚/, "VA"], [/密歇根/, "MI"], [/明尼苏达|明尼蘇達/, "MN"],
  [/俄亥俄/, "OH"], [/犹他|猶他/, "UT"], [/北卡罗来纳|北卡羅來納|北卡/, "NC"],
];
// A country, in its English name and in Chinese (Simplified and Traditional), Japanese and Korean, and a few cities that
// name it outright. A city's name alone counts only for cities no US state shares a name with (London, Paris and
// Mexico are US towns too); a US address is read first in any case.
const COUNTRY_TZ: [RegExp, string][] = [
  [/\b(china|prc|people'?s republic of china|beijing|shanghai|shenzhen|guangzhou)\b|中国|中國|中华人民共和国|中華人民共和國|北京|上海|深圳|广州|廣州|杭州|成都|[\u4e00-\u9fff]{2,3}(省|自治区)/i, "Asia/Shanghai"],
  [/\b(hong kong|hksar|kowloon)\b|,\s*hk\s*$|香港|九龍|九龙/i, "Asia/Hong_Kong"],
  [/\b(taiwan|taipei)\b|台湾|台灣|臺灣|台北|臺北/i, "Asia/Taipei"], [/\bsingapore\b|新加坡/i, "Asia/Singapore"],
  [/\b(japan|tokyo|osaka)\b|日本|東京|东京|大阪/i, "Asia/Tokyo"], [/\b((south |republic of )?korea|seoul)\b|韩国|韓國|대한민국|한국|서울|首尔|首爾/i, "Asia/Seoul"],
  [/\b(mexico|méxico)\b|墨西哥/i, "America/Mexico_City"], [/\bcanada\b|加拿大/i, "America/Toronto"],
  [/\b(united kingdom|uk|england|scotland|wales|great britain)\b|英国|英國/i, "Europe/London"], [/\bfrance\b|法国|法國/i, "Europe/Paris"],
  [/\b(germany|deutschland)\b|德国|德國/i, "Europe/Berlin"], [/\b(spain|españa)\b|西班牙/i, "Europe/Madrid"], [/\b(italy|italia)\b|意大利|義大利/i, "Europe/Rome"],
  [/\b(netherlands|nederland)\b|荷兰|荷蘭/i, "Europe/Amsterdam"], [/\b(uae|u\.a\.e\.?|dubai|united arab emirates)(?![a-z])|迪拜|杜拜|阿联酋|阿聯酋/i, "Asia/Dubai"],
  [/\baustralia\b|澳大利亚|澳洲|澳大利亞/i, "Australia/Sydney"],
  [/\bnew zealand\b|新西兰|紐西蘭/i, "Pacific/Auckland"], [/\bindia\b|印度/i, "Asia/Kolkata"],
];
const US_SUFFIX = String.raw`(\s*,?\s*(usa|u\.s\.a\.?|us|u\.s\.?|united states( of america)?|美国|美國))?\s*\.?\s*$`;
const US_CODE = new RegExp(String.raw`,\s*([A-Z]{2}|D\.C)\.?(\s+\d{5}(-\d{4})?)?` + US_SUFFIX, "i");
const US_CODE_ZIP = new RegExp(String.raw`\s([A-Z]{2})\s+\d{5}(-\d{4})?` + US_SUFFIX);
const US_NAME = new RegExp(String.raw`,\s*(${Object.keys(US_NAMES).sort((a, b) => b.length - a.length).join("|")})(\s+\d{5}(-\d{4})?)?` + US_SUFFIX, "i");

/** The US state an address ends in (its code, its name, or in Chinese), or null. */
function usState(s: string): string | null {
  const c = US_CODE.exec(s) ?? US_CODE_ZIP.exec(s);
  if (c) { const k = c[1].toUpperCase().replace(".", ""); if (US_TZ[k]) return k; }
  const n = US_NAME.exec(s);
  // "Georgia" alone ends an address in Tbilisi too: the state needs its ZIP or the country after it
  if (n && (n[1].toLowerCase() !== "georgia" || n[2] || n[4])) return US_NAMES[n[1].toLowerCase()];
  if (/美国|美國/.test(s)) for (const [re, k] of US_ZH) if (re.test(s)) return k;
  return null;
}

/** A US state written in Chinese with no country named: only the names no Chinese city shares (德州 is a city in
 *  Shandong too, so it counts only beside 美国). */
function usStateZhAlone(s: string): string | null {
  if (/[a-z]/i.test(s)) return null;
  for (const [re, k] of US_ZH) { const m = re.exec(s); if (m && m[0] !== "德州" && m[0] !== "伊州") return k; }
  return null;
}

/** The time zone of an address, or null when it can't be told. A US address (a state at its end) is read first, so a
 *  store in New London, CT or China, ME keeps its state's zone; otherwise the country named furthest along the
 *  address, since an address names the country last (or, in Chinese, Japanese and Korean, the only one it names). */
export function timeZoneOf(address: string): string | null {
  const s = String(address ?? "").trim();
  const us = usState(s);
  if (us) return US_TZ[us];
  let best: { at: number; tz: string } | null = null;
  for (const [re, tz] of COUNTRY_TZ) {
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
    for (const m of s.matchAll(g)) if (!best || m.index! > best.at) best = { at: m.index!, tz };
  }
  // Australia spans three standard zones: a state named in the address picks its own
  if (best?.tz === "Australia/Sydney") {
    if (/\b(perth|western australia|wa\s+\d{4})\b/i.test(s)) return "Australia/Perth";
    if (/\b(brisbane|queensland|qld)\b/i.test(s)) return "Australia/Brisbane";
    if (/\b(adelaide|south australia|sa\s+\d{4})\b/i.test(s)) return "Australia/Adelaide";
    if (/\b(darwin|northern territory|nt\s+\d{4})\b/i.test(s)) return "Australia/Darwin";
  }
  if (best) return best.tz;
  const zh = usStateZhAlone(s);
  return zh ? US_TZ[zh] : null;
}

/** The calendar date at a moment in a time zone, YYYY-MM-DD (UTC when the zone is unknown). */
export function dayIn(now: Date, tz: string | null): string {
  if (!tz) return now.toISOString().slice(0, 10);
  try {
    const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
    const g = (t: string) => p.find(x => x.type === t)?.value ?? "";
    return `${g("year")}-${g("month")}-${g("day")}`;
  } catch { return now.toISOString().slice(0, 10); }
}

/** Today for a workspace: its stores' own date, the one furthest ahead when they are in several zones; UTC when no
 *  store's zone can be told. */
export function workspaceToday(stores: unknown, now: Date): string {
  const zones = (Array.isArray(stores) ? stores : []).map(s => timeZoneOf(String((s as { address?: unknown })?.address ?? ""))).filter((z): z is string => !!z);
  if (!zones.length) return dayIn(now, null);
  return zones.map(z => dayIn(now, z)).sort().at(-1)!;
}
