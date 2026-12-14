// How often a permit renews and when the next renewal falls, from the agency's own published words. Shared by the
// renewal calendar after an approval (src/finish.ts scheduleRenewals) and the instant plan's projected renewals
// (src/plan/preview.ts), which stand until the approval day is on record.
/** The id prefix of a renewal the instant plan projects from the target opening; an approval replaces it. */
export const PROJECTED_RENEWAL = "pv-rn-";

/** How often a permit renews, read from the agency's own published words. Two shapes:
 *    { months }  a term counted from the approval ("Every year.", "Every 2 years.", "Valid for 5 years.", "Every year
 *                from the issue date.");
 *    { month, day }  a date the agency fixes for everyone ("Every year by May 15.", "all certificates expire December
 *                31", "receipts run October 1 to September 30"), with `years` when it comes round every few years
 *                ("expire December 31 of the fifth year"), `parity` when only even or odd years count ("of every
 *                even-numbered year"), and `opens` when renewing is only possible from a day ("between October 1 and
 *                December 31"): an approval inside that window counts as this round, so the next is a cycle later.
 *  Null for anything else ("Does not expire.", "by the tax return due date", "Every 2 or 4 years", "on the district's
 *  date", a date that depends on the kind of license or the owner's tax year): no date is made up. */
export type Cycle = { months: number } | { month: number; day: number; years?: number; parity?: "even" | "odd"; opens?: { month: number; day: number } };
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MON = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, ten: 10 };
const N = "(\\d{1,2}|one|two|three|four|five|ten)";
const num = (w: string) => WORDS[w] ?? Number(w);
const ZH_N: Record<string, number> = { 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 十: 10 };
const term = (n: number): Cycle | null => (n >= 1 && n <= 10 ? { months: n * 12 } : null);
const fixed = (mon: string, day: string, extra: Partial<{ years: number; parity: "even" | "odd"; opens: { month: number; day: number } }> = {}): Cycle | null => {
  const d = Number(day);
  return d >= 1 && d <= 31 ? { month: MONTHS.indexOf(mon.slice(0, 3)) + 1, day: d, ...extra } : null;
};
/** The rules as written in Chinese, each the shape of an English line read below; undefined for a line with no Chinese
 *  in it. Until 2026-12-09, 29 forms' Chinese lines read as no rule where their English lines read one. */
const ZN = "(\\d{1,2}|一|两|二|三|四|五|十)";
const zn = (w: string) => (w === "一" ? 1 : ZH_N[w] ?? Number(w));
const ymd = (mo: string, day: string, extra: Partial<{ years: number; opens: { month: number; day: number } }> = {}): Cycle | null => {
  const m = Number(mo), d = Number(day);
  return m >= 1 && m <= 12 && d >= 1 && d <= 31 ? { month: m, day: d, ...extra } : null;
};
function chinese(s: string): Cycle | null | undefined {
  if (!/[\u4e00-\u9fff]/.test(s)) return undefined;
  // the first term is fixed even when later ones vary ("首张卡有效期 2 年；续期卡 3 年，完成额外食品安全培训可获 5 年")
  let m = new RegExp(`^首张[^；;，,]{0,4}有效期\\s*${ZN}\\s*年[；;]`).exec(s);
  if (m) return term(zn(m[1]));
  // a date that depends on the kind of licence or a choice of term ("其他执照于…", "每 2 年或 4 年")
  if (/其他|视情况|取决于|或\s*(?:\d|两|二|三|四|五|十)|(?:\d|两|二|三|四|五|十)\s*年?\s*或/.test(s)) return null;
  // a term from the approval, with words that only say so ("自签发之日起每年续期", "每年通过公共卫生许可中心续期", "连续保证金每年续保")
  if (/^每年续期[，,]自签发之日起一年有效(?:[，,]到期前\s*\d+\s*天寄送续期通知)?$/.test(s) || /^每年(?:通过[^，,；;]{2,20}|在到期前在线)续期$/.test(s)
    || /^(?![^每]*[不无免非毋未])[\u4e00-\u9fff]{2,10}每年续(?:期|保)$/.test(s)) return { months: 12 };
  m = new RegExp(`^自首次登记起每\\s*${ZN}\\s*年(?:续期)?一次(?:[，,；;][^；;。]*续期通知)?$`).exec(s)
    ?? new RegExp(`^每\\s*${ZN}\\s*年(?:续期)?一次[，,]\\s*(?:须完成[^；;。]+|在成立周年月份[^；;。]*)$`).exec(s)
    ?? new RegExp(`^自(?:考试|签发)之?日起有效(?:期)?\\s*${ZN}\\s*年$`).exec(s)
    ?? new RegExp(`^自签发之日起\\s*${ZN}\\s*年后到期$`).exec(s);
  if (m) return term(zn(m[1]));
  // a date every few years ("每五年一次，于第五年 12 月 31 日到期")
  m = new RegExp(`^每\\s*${ZN}\\s*年(?:续期)?一次[，,；;]\\s*于第(?:二|三|四|五|十)年\\s*(\\d{1,2})\\s*月\\s*(\\d{1,2})\\s*日到期$`).exec(s);
  if (m) { const n = zn(m[1]); return n >= 2 && n <= 10 ? ymd(m[2], m[3], { years: n }) : null; }
  // a year-end the agency states, this year's or the next one's ("有效期至每年12月31日", "有效期至签发翌年12月31日，其后续期",
  // "有效期两个历年（至翌年12月31日）"): until 2026-12-09 six Macau licences read as no date in both languages
  m = /^有效期至每年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日$/.exec(s);
  if (m) return ymd(m[1], m[2]);
  m = /^有效期至(?:签发|发出)翌年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日(?:[，,]\s*其后续期)?$/.exec(s) ?? /^有效期(?:两|二|2)\s*个历年[（(]至翌年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日[）)]$/.exec(s);
  if (m) return ymd(m[1], m[2], { years: 2 });
  // a date the agency fixes each year, said after "每年"
  if (!/^每年/.test(s)) return null;
  if (/2\s*月最后一天/.test(s)) return { month: 2, day: 29 };
  // "1 月 1 日至 12 月 31 日" runs to its last day; "10 月 1 日至 12 月 31 日之间" is a window that opens on the first
  m = /(\d{1,2})\s*月\s*(\d{1,2})\s*日\s*至\s*(?:次年\s*)?(\d{1,2})\s*月\s*(\d{1,2})\s*日(\s*之间)?/.exec(s);
  if (m) return ymd(m[3], m[4], m[5] ? { opens: { month: Number(m[1]), day: Number(m[2]) } } : {});
  m = /有效期至\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/.exec(s) ?? /(\d{1,2})\s*月\s*(\d{1,2})\s*日(?:前|之前)(?:在线)?(?:续期|缴费(?:续期)?|到期|申报缴款|寄出)?(?=$|[，,；;：:（(])/.exec(s) ?? /年度自\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日起/.exec(s)
    ?? /(\d{1,2})\s*月\s*(\d{1,2})\s*日后付款须缴罚款/.exec(s) ?? /^每年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日续期/.exec(s);
  return m ? ymd(m[1], m[2]) : null;
}
/** Words that make a date depend on something Placetta can't see on the form: the kind of license, the owner's tax
 *  year or start month, a district, endorsements, or a choice. */
const DEPENDS = /\bothers?\b|tax year|month (your|the) business|district|endorsement|as chosen|\bor \d|\d or \d|\bor (two|four)\b|certifying body|commercial registration/;

/** A recurring report named before its rule ("Annual Report: Every year", "Biennial report: Every two years", "年度报告：每年",
 *  "双年报：每两年一次"): the report's name and the rule, as written; null for any other line. Every company formation says
 *  its report this way (src/forms/entities.ts), and until 2026-12-09 the name in front kept all 60 from reading as a rule.
 *  A line whose words before the colon are the rule itself ("Every year: restaurant licenses expire ...") isn't one. */
const REPORT_EN = /^(?!(?:every|valid|renew|issued|no)\b)([^:;.]{0,60}\b(?:report|statement|registration|renewal|certificate|list of [a-z ]+|tax)\b[^:;.]{0,40}?): (\S.*)$/i;
const REPORT_ZH = /^(?![每有无])([^：:；;。]{0,24}(?:报告|年报|声明|登记|续期|证书|名单|税)[^：:；;。]{0,16}?)[：:]\s*(\S.*)$/;
export function reportOf(text: string | undefined): { name: string; rule: string } | null {
  const t = (text ?? "").trim(), m = REPORT_EN.exec(t) ?? REPORT_ZH.exec(t);
  return m ? { name: m[1].trim(), rule: m[2].trim() } : null;
}

/** The agency's own words for "this one never comes back", however worded ("Does not expire.", "No renewal is required.",
 *  "valid until canceled", "No annual report: Arizona LLCs file no annual report", "永久有效", "无需续期"). Until 2026-12-09
 *  five of these were asked for an expiry date after their approval. */
export const NEVER_RENEWS = /not expire|never expires|need to be renewed|永久|不需要续|无需(?:每年)?续期|^no renewal (?:is )?(?:required|needed)|valid until cancel|doesn['\u2019]t need (?:yearly |annual )?renewal|^no annual report\b|^无需(?:提交)?年度报告|(?:注销|撤销)前(?:一直)?有效/i;

export function renewalCycle(text: string | undefined): Cycle | null {
  const rep = reportOf(text);
  if (!rep) return ruleCycle(text);
  // a named report's term counts from the approval; a day it fixes each year isn't given, since a company's first report
  // usually falls in the year after it forms ("By June 30 each year" in Kentucky, "每年 6 月 1 日前" for Delaware's LLC tax)
  const c = ruleCycle(rep.rule);
  return c && "months" in c ? c : null;
}

function ruleCycle(text: string | undefined): Cycle | null {
  const s = (text ?? "").trim().toLowerCase().replace(/[.。]+$/, "").replace(/\s+/g, " ").replace(/\s*\((?:\$[\d,]+|registration)\)$/, "")
    // the same note as written in Chinese ("每年续期（35 美元）", "每年一次（登记）")
    .replace(/\s*（(?:\d[\d,]*\s*美元|登记)）$/, "")
    // when to apply before it expires, or the renewal's fee, said after the term ("Valid for 1 year; renew 1 to 2 months
    // before it expires.", "Every year; apply at least 3 months before expiry", "Valid for 3 years; renewal HK$180."), in
    // English and in Chinese: they leave the term as it is. Until 2026-12-09 six Hong Kong licences read as no date.
    .replace(/; (?:renew|apply)\b[^;]* before (?:it expires|expiry)$/, "").replace(/; renewal (?:fee )?(?:hk)?\$[\d,]+$/, "")
    .replace(/[；;]\s*(?:须)?(?:在|于)?届满前[^；;。]*(?:续期|申请)$/, "").replace(/[；;]\s*续期费\s*[\d,]+\s*(?:港元|美元)$/, "");
  if (!s || NEVER_RENEWS.test(s)) return null;
  // the first term is fixed even when later ones vary ("The first card is valid 2 years; renewals 3 years, or 5 ...")
  let m = new RegExp(`^the first [a-z]+ is valid ${N} years?;`).exec(s);
  if (m) return term(num(m[1]));
  if (DEPENDS.test(s)) return null;
  if (/^(renew |update |certify )?(every year|yearly|annually)( renewal)?$/.test(s) || /^每年(续期一次|续期|一次|认证|更新)?$/.test(s) || /^每\s*12\s*个月(一次)?$/.test(s)) return { months: 12 };
  // "Continuous bonds renew yearly.": what renews, then the cycle (CBP Form 301)
  if (/^[a-z ]{3,40} renews? (every year|yearly|annually)$/.test(s)) return { months: 12 };
  m = new RegExp(`^(?:renew |update )?every ${N} years?$`).exec(s);
  if (m) return term(num(m[1]));
  m = /^每\s*(\d{1,2}|两|二|三|四|五|十)\s*年(续期)?(一次)?$/.exec(s) ?? /^有效期\s*(\d{1,2}|两|二|三|四|五|十)\s*年$/.exec(s);
  if (m) return term(ZH_N[m[1]] ?? Number(m[1]));
  m = new RegExp(`^(?:renew )?every year by ${MON} (\\d{1,2})$`).exec(s);
  if (m) return fixed(m[1], m[2]);
  // the same rule as written in Chinese ("每年 6 月 30 日前"): until 2026-12-05 only the English line was read, so a
  // Chinese reader's yearly renewal had no date (PHMSA's hazmat registration, Los Angeles County's health permit)
  m = /^每年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日(?:前|之前)(?:续期)?$/.exec(s);
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= 12 && Number(m[2]) >= 1 && Number(m[2]) <= 31) return { month: Number(m[1]), day: Number(m[2]) };
  // the day everyone's licence runs out, as written in Chinese ("每年续期；执照于 3 月 31 日到期"): the English line's
  // "Every year; licenses expire March 31." (until 2026-12-09 a Chinese reader's line gave no date on 29 forms)
  m = /^每年续期[；;，,：:][^；;。]{0,12}于\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日到期(?:[；;，,].*)?$/.exec(s);
  // two days for two kinds of licence is no one day ("餐厅执照于 12 月 31 日到期，其他执照于 6 月 30 日到期")
  if (m && /其他|到期.*到期/.test(s)) return null;
  if (m && Number(m[1]) >= 1 && Number(m[1]) <= 12 && Number(m[2]) >= 1 && Number(m[2]) <= 31) return { month: Number(m[1]), day: Number(m[2]) };

  // a date every few years, or in even or odd years only (FDA's biennial food facility renewal)
  m = new RegExp(`^every ${N} years; [a-z ]*expire ${MON} (\\d{1,2}) of the (?:second|third|fourth|fifth|tenth) year$`).exec(s);
  if (m) { const n = num(m[1]); return n >= 2 && n <= 10 ? fixed(m[2], m[3], { years: n }) : null; }
  m = new RegExp(`^renew between ${MON} (\\d{1,2}) and ${MON} (\\d{1,2}) of every (even|odd)-numbered year$`).exec(s);
  if (m) return fixed(m[3], m[4], { parity: m[5] as "even" | "odd", opens: { month: MONTHS.indexOf(m[1].slice(0, 3)) + 1, day: Number(m[2]) } });
  // the same rule as written in Chinese ("每逢偶数年 10 月 1 日至 12 月 31 日续期"): until 2026-12-03 only the English line
  // was read, so a Chinese reader's renewal had no date
  m = /^每逢(偶|奇)数年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日至\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日续期[。.]?$/.exec(s);
  if (m) return { month: Number(m[4]), day: Number(m[5]), parity: m[1] === "偶" ? "even" : "odd", opens: { month: Number(m[2]), day: Number(m[3]) } };

  // a term from the approval, with words that only say so ("from the issue date", "with 4 hours of continuing education")
  if (/^(?:every year|every 12 months)(?:,? (?:one year )?from the (?:issue|first registration) date| from the date of issue|, through [a-z ]+|; renew online before it expires)?(?:[.;] the renewal notice comes \d+ days before)?$/.test(s)) return { months: 12 };
  m = new RegExp(`^every ${N} years?(?:,? with [^;]+| from the first registration(?:; [a-z ]+)?|, in the anniversary month of formation[a-z ,]*)$`).exec(s);
  if (m) return term(num(m[1]));
  m = new RegExp(`^(?:[a-z]+ )?(?:biennial|annual) [a-z ]+ every ${N} years?$`).exec(s);
  if (m) return term(num(m[1]));
  m = new RegExp(`^valid (?:for )?${N} years?(?: from (?:the )?(?:exam|issue)(?: date)?)?$`).exec(s);
  if (m) return term(num(m[1]));
  // a year-end the agency states, this year's or the next one's ("Valid to 31 December each year", "Valid until 31
  // December of the year after issue, then renewed", "Valid two calendar years (to 31 December of the following year)")
  m = new RegExp(`^valid (?:to|until) (?:(\\d{1,2}) ${MON}|${MON} (\\d{1,2})) each year$`).exec(s);
  if (m) return fixed(m[2] ?? m[3], m[1] ?? m[4]);
  m = new RegExp(`^valid (?:(?:to|until) (?:(\\d{1,2}) ${MON}|${MON} (\\d{1,2})) of the year after issue(?:, then renewed)?|(?:for )?(?:two|2) (?:consecutive )?calendar years \\((?:to|until) (?:(\\d{1,2}) ${MON}|${MON} (\\d{1,2})) of the following year\\))$`).exec(s);
  if (m) return fixed(m[2] ?? m[3] ?? m[6] ?? m[7], m[1] ?? m[4] ?? m[5] ?? m[8], { years: 2 });
  // a term written bare, as Hong Kong's and Macau's licence pages give it ("1 year", "3 years; renewal $180", "1 year,
  // renewable for 1 year", "Every year (licence valid one year)"): until 2026-12-09 these read as no rule, so 21 licences
  // had no renewal in the plan or the report (the Chinese line "有效期1年" read, the English "1 year" didn't)
  m = new RegExp(`^${N} years?(?:,? renewable(?: for ${N} years?)?|; renew [a-z0-9 ]+ before expiry|; renewal (?:fee )?(?:hk|us|mop)?\\$[\\d,]+)?$`).exec(s);
  if (m && (!m[2] || num(m[2]) === num(m[1]))) return term(num(m[1]));
  if (/^every year \((?:licen[cs]e|permit) valid (?:one|1) year\)$/.test(s) || /^every year,? (?:online|before the (?:permit|licen[cs]e) expires)$/.test(s)
    || /^every 12 months; apply within \d{1,2} months? before expiry$/.test(s)) return { months: 12 };
  // the same terms as written in Chinese ("有效期1年；须在届满前1至2个月续期", "每年（准照有效期一年）", "自签发日起有效两年")
  m = /^有效期\s*(\d{1,2}|一|两|二|三|四|五|十)\s*年(?:[；;，,](?:可续期\s*(\d{1,2}|一|两|二|三|四|五|十)\s*年|须在届满前[\d\s至]+个月续期|续期费\s*[\d,]+\s*(?:港元|美元|澳门元)))?$/.exec(s)
    ?? /^自签发日?起有效\s*(\d{1,2}|一|两|二|三|四|五|十)\s*年$/.exec(s);
  if (m && (!m[2] || zn(m[2]) === zn(m[1]))) return term(zn(m[1]));
  if (/^每年（(?:准照|执照|牌照|许可证?)有效期一年）$/.test(s) || /^每年(?:在线|在(?:许可证|执照|牌照)到期前)续期$/.test(s) || /^每\s*12\s*个月[；;]届满前\s*\d{1,2}\s*个月内申请续期$/.test(s)) return { months: 12 };
  // "Expires two years from the date it is issued." (California's barbering and cosmetology establishment license)
  m = new RegExp(`^expires ${N} years? from the date (?:it is issued|of issue|of issuance)$`).exec(s);
  if (m) return term(num(m[1]));

  const zh = chinese(s);
  if (zh !== undefined) return zh;

  // a date the agency fixes each year, said after "every year"
  if (!/^every year\b/.test(s)) return null;
  if (/last day of feb/.test(s)) return fixed("feb", "29");
  m = new RegExp(`\\bexpires? ${MON} (\\d{1,2})\\b`).exec(s);
  if (m) return fixed(m[1], m[2]);
  m = new RegExp(`\\bruns? (?:${MON} \\d{1,2} )?to ${MON} (\\d{1,2})\\b`).exec(s);
  if (m) return fixed(m[2], m[3]);
  // a period said with no verb ("Every year, January 1 to December 31.", "valid July 1 to June 30", "for the period ..."):
  // until 2026-12-09 only "runs" was read, so four of these had no date in English while their Chinese lines had one
  m = new RegExp(`\\b${MON} \\d{1,2} (?:to|through) ${MON} (\\d{1,2})\\b`).exec(s);
  if (m) return fixed(m[2], m[3]);
  m = new RegExp(`\\bbetween ${MON} (\\d{1,2}) and ${MON} (\\d{1,2})\\b`).exec(s);
  if (m) return fixed(m[3], m[4], { opens: { month: MONTHS.indexOf(m[1].slice(0, 3)) + 1, day: Number(m[2]) } });
  m = new RegExp(`\\b(?:due(?: by| on)?|by|are due) ${MON} (\\d{1,2})\\b`).exec(s);
  if (m) return fixed(m[1], m[2]);
  m = new RegExp(`\\byear starts ${MON} (\\d{1,2})\\b`).exec(s);
  if (m) return fixed(m[1], m[2]);
  m = new RegExp(`\\bpayments after ${MON} (\\d{1,2}) carry a penalty\\b`).exec(s);
  if (m) return fixed(m[1], m[2]);
  return null;
}

/** A licence's cycle from either of its lines: the English first, then the Chinese. The renewal calendar read both, while
 *  the instant plan and the report read the English alone, so a cycle stated only one way reached one of the three
 *  (found 2026-12-09). Every reader goes through here. */
export function cycleOf(renews: { en?: string; zh?: string } | undefined): Cycle | null {
  return renewalCycle(renews?.en) ?? renewalCycle(renews?.zh);
}

const pad = (n: number) => String(n).padStart(2, "0");
/** The renewal after an approval on `from` (YYYY-MM-DD): that many months on (the last day of a shorter month), or the
 *  next fixed day after it that the cycle allows. */
export function nextRenewal(from: string, c: Cycle): string {
  const [y, mo, d] = from.split("-").map(Number);
  if ("months" in c) {
    const t = mo - 1 + c.months, yy = y + Math.floor(t / 12), mm = (t % 12) + 1;
    const last = new Date(Date.UTC(yy, mm, 0)).getUTCDate();
    return `${yy}-${pad(mm)}-${pad(Math.min(d, last))}`;
  }
  const on = (yy: number, month: number, day: number) => { const last = new Date(Date.UTC(yy, month, 0)).getUTCDate(); return `${yy}-${pad(month)}-${pad(Math.min(day, last))}`; };
  const at = (yy: number) => on(yy, c.month, c.day);
  // "expire December 31 of the fifth year": the year of the approval is the first
  if (c.years) return at(y + c.years - 1) > from ? at(y + c.years - 1) : at(y + c.years);
  const counts = (yy: number) => !c.parity || (yy % 2 === 0) === (c.parity === "even");
  // an approval on or after the window opens is this round's renewal already
  const fresh = (yy: number) => at(yy) > from && (!c.opens || on(yy, c.opens.month, c.opens.day) > from);
  for (let yy = y; yy <= y + 3; yy++) if (counts(yy) && fresh(yy)) return at(yy);
  return at(y + 4);
}

/* ------------------------------------------------------------------ a renewal in hand */

type RenewApp = { id?: unknown; status?: unknown; renewalOf?: unknown; filed?: { status?: unknown; decided?: unknown } | null };
const FORMER = 180 * 864e5;
/** Where the renewal of `app` stands for the licence expiring on `expires`: "agency" once Placetta is sending it or the
 *  agency has it, "approved" once the agency approved it for that expiry (decided no more than 180 days before it, or
 *  after it: an approval from an earlier round says nothing about this one). null: not filed yet, sent back, or no
 *  renewal, so the date still needs someone. The monitor (what to start, what to tell the owner) and the calendar
 *  (src/finish.ts) read it, so an owner is never told to start a renewal that is already with the agency. */
export function renewalInHand(apps: unknown, app: string | null | undefined, expires: string): "agency" | "approved" | null {
  if (!app || !Array.isArray(apps)) return null;
  let out: "agency" | "approved" | null = null;
  for (const a of apps as RenewApp[]) {
    if (!a || a.renewalOf !== app) continue;
    const st = a.filed?.status, decided = typeof a.filed?.decided === "string" ? a.filed.decided.slice(0, 10) : "";
    if (st === "rejected" || st === "needs_info" || st === "canceled") continue;
    if (st === "accepted" || a.status === "approved") { if (decided && Date.parse(decided) >= Date.parse(expires) - FORMER) return "approved"; continue; }
    if (a.status === "filing" || a.status === "review") out = "agency";
  }
  return out;
}
