import { eitherScript } from "../zhFold";

/** Cities as Chinese speakers write them: the words, the city and state, and how the plan names it in Chinese. The
 *  words are written in Simplified and read in Traditional too (eitherScript), with Taiwan's names where they differ:
 *  休士頓 is Houston and 聖地牙哥 San Diego. Until 2026-12-10 a city written in Traditional (洛杉磯, 紐約, 舊金山, 西雅圖)
 *  was read as no place, and 26 of the 32 started no account. */
export const ZH_CITIES: [RegExp, string, string][] = ([[/法拉盛/, "Flushing, NY", "纽约法拉盛"], [/布鲁克林/, "Brooklyn, NY", "纽约布鲁克林"], [/曼哈顿/, "Manhattan, NY", "纽约曼哈顿"], [/皇后区/, "Queens, NY", "纽约皇后区"], [/纽约/, "New York, NY", "纽约"],
  [/圣何塞|圣荷西/, "San Jose, CA", "加州圣何塞"], [/旧金山|三藩市/, "San Francisco, CA", "旧金山"], [/洛杉矶/, "Los Angeles, CA", "洛杉矶"], [/尔湾/, "Irvine, CA", "加州尔湾"], [/圣地亚哥|圣地牙哥/, "San Diego, CA", "圣地亚哥"], [/阿卡迪亚/, "Arcadia, CA", "加州阿卡迪亚"],
  [/圣盖博/, "San Gabriel, CA", "加州圣盖博"], [/库比蒂诺/, "Cupertino, CA", "加州库比蒂诺"], [/弗里蒙特|佛利蒙/, "Fremont, CA", "加州弗里蒙特"], [/奥克兰/, "Oakland, CA", "加州奥克兰"], [/休斯顿|休士顿/, "Houston, TX", "休斯顿"], [/达拉斯/, "Dallas, TX", "达拉斯"], [/奥斯汀/, "Austin, TX", "奥斯汀"],
  [/圣安东尼奥/, "San Antonio, TX", "圣安东尼奥"], [/沃斯堡/, "Fort Worth, TX", "沃斯堡"], [/西雅图/, "Seattle, WA", "西雅图"], [/波士顿/, "Boston, MA", "波士顿"], [/芝加哥/, "Chicago, IL", "芝加哥"], [/凤凰城/, "Phoenix, AZ", "凤凰城"], [/拉斯维加斯/, "Las Vegas, NV", "拉斯维加斯"],
  [/费城/, "Philadelphia, PA", "费城"], [/亚特兰大/, "Atlanta, GA", "亚特兰大"], [/迈阿密/, "Miami, FL", "迈阿密"], [/波特兰/, "Portland, OR", "波特兰"], [/丹佛/, "Denver, CO", "丹佛"],
  // the places abroad (ABROAD, below), last: a US city named in the same line wins
  [/香港|九龙|九龍/, "Hong Kong, Hong Kong SAR", "香港"], [/澳门|澳門/, "Macau, Macau SAR", "澳门"], [/深圳/, "Shenzhen, China", "深圳"], [/上海/, "Shanghai, China", "上海"]] as [RegExp, string, string][]).map(([re, en, zh]): [RegExp, string, string] => [eitherScript(re), en, zh]);
