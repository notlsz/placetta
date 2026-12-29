/* What a renewal reminder is about, read from its title: which store's license, or whose own certificate (bug hunt,
   2026-12-28). A reminder with no application says it only in its words: "Joe's Pizza: renew the sign permit" (the store
   check, src/plan/existing.ts and src/storeAgent.ts), "Renew Marco's food protection certificate", "Trader's license
   expires" (an uploaded paper, src/live.ts). Until then any 's beside "license" or "certificate" was a person's, so a
   shop called Joe's, Ohio's vendor's license and Columbus's business license were left to "Joe", "The holder" and
   "Columbus" to renew, while José's, Marco’s and Carlos' were filed as the business's.

   A certificate is a person's when the paper is one only people hold (a food handler card, a driver's license), or when
   the word before the 's is a name: capitalized, in any script, and not the store's, the business's, a trade's or the
   place the store is in. Pure and import-free: the monitor (Deno) and the app both read it. */

type Words = { en: string; zh: string };
type StoreLike = { id?: unknown; name?: unknown; address?: unknown; certs?: unknown; permits?: unknown };
export type About = {
  /** the store the reminder names, when it opens with one's name */
  store?: { id: string; name: Words };
  /** the license or certificate, without the store's name, "renew the" or "expires" */
  permit: Words;
  /** a person's own certificate: theirs to renew. `name` when the title says whose */
  person?: { name?: string };
};

const words = (v: unknown): Words => {
  const n = v as { en?: unknown; zh?: unknown } | undefined;
  const en = typeof v === "string" ? v : typeof n?.en === "string" ? n.en : "", zh = typeof n?.zh === "string" && n.zh ? n.zh : en;
  return { en: en.trim(), zh: zh.trim() };
};
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}+/gu, "").replace(/[’‘]/g, "'").toLowerCase().trim();
const bare = (t: Words): Words => ({
  en: t.en.replace(/^renew(al of)?\s+(the\s+)?/i, "").replace(/\s+(renewal|expires)$/i, "").replace(/^./, c => c.toUpperCase()),
  zh: t.zh.replace(/^(为.+?)?续(期|办)/, "").replace(/(续期|续办|到期)$/, "") || t.zh,
});

const PAPER = /certificat|\bcards?\b|licen[cs]e/i;
/** Papers only a person holds, whatever stands before them. */
const OWN = /\bfood (?:handlers?|workers?|protection|safety|managers?)\b|\bservsafe\b|\bfirst aid\b|\bcpr\b|\b(?:alcohol|responsible beverage) (?:servers?|sellers?|service)\b|\bbartend\w*|\bdrivers?\b/i;
/** A trade or an office before the 's, never a name. The first list is people who hold their own card. */
const HOLDER = /^(?:.* )?(?:drivers?|handlers?|food workers?|managers?|servers?|bartenders?|barbers?|stylists?|cosmetologists?|estheticians?|manicurists?|technicians?|therapists?|nurses?|guards?|plumbers?|electricians?|notary)$/i;
const TRADE = /^(?:.* )?(?:sellers?|vendors?|dealers?|traders?|peddlers?|hawkers?|importers?|exporters?|brokers?|agents?|contractors?|manufacturers?|wholesalers?|retailers?|distributors?|caterers?|grocers?|brewers?|vintners?|winegrowers?|distillers?|processors?|operators?|owners?|landlords?|lenders?|farmers?|city|town|village|county|state|federal|department|board|secretary of state|men|women|children|workers?|employees?|employers?|builders?|veterans?)$/i;
/** Papers a business holds: a name before one of these is a shop's or a place's. */
const BUSINESS = /\b(?:business|establishment|store|shop|retail|sales|liquor|beer|wine|tobacco|occupancy|compensation|use|incorporation|formation|authority|insurance|registration|resale|sign|entity)\b/i;

const NAME = /^((?:[\p{Lu}\p{Lo}][\p{L}\p{M}.'’-]*)(?:\s+[\p{Lu}\p{Lo}][\p{L}\p{M}.'’-]*){0,3}?)(?:['’]s|(?<=s)['’])\s+(\S.*)$/u;

export function reminderAbout(title: unknown, stores: unknown, business?: unknown): About {
  const t = words(title), list = (Array.isArray(stores) ? stores : []) as StoreLike[];
  // "Joe's Pizza Astoria: renew the ..." is Astoria's, not Joe's Pizza's: the name ends at the colon
  const at = list.find(s => typeof s?.id === "string" && words(s.name).en && fold(t.en).startsWith(`${fold(words(s.name).en)}: `));
  if (at) {
    const name = words(at.name), zh = t.zh.startsWith(name.zh) ? t.zh.slice(name.zh.length).replace(/^\s*[：:]\s*/, "") : t.zh;
    return { store: { id: String(at.id), name }, permit: bare({ en: t.en.slice(t.en.indexOf(": ", name.en.length) + 2), zh }) };
  }
  const permit = bare(t);
  if (!PAPER.test(permit.en)) return { permit };
  const m = NAME.exec(permit.en);
  if (!m) return /^(?:(?:food )?handler|food (?:(?:safety|protection) )?(?:worker|manager)|driver)(?:['’]?s['’]?)?\s/i.test(permit.en) ? { permit, person: {} } : { permit };
  const name = m[1], paper = m[2], key = fold(name);
  if (HOLDER.test(name)) return { permit, person: {} };
  if (TRADE.test(name)) return { permit };
  const people = list.flatMap(s => (Array.isArray(s?.certs) ? s.certs as { person?: unknown }[] : [])).map(c => fold(String(c?.person ?? "")));
  if (people.some(p => p === key || p.split(/\s+/)[0] === key)) return { permit, person: { name } };
  // "McDonald's sign license": the shop's own name, or the business's
  const has = (s: string) => ` ${fold(s).replace(/[^\p{L}\p{N}']+/gu, " ")} `;
  const shops = [business, ...list.map(s => s?.name)].map(n => words(n).en).filter(Boolean);
  if (shops.some(n => has(n).startsWith(` ${key}'s `) || has(n).startsWith(` ${key}s `) || has(n).trim() === key)) return { permit };
  if (OWN.test(paper)) return { permit, person: { name } };
  if (BUSINESS.test(paper) || list.some(s => has(String(s?.address ?? "")).includes(` ${key} `))) return { permit };
  return { permit, person: { name } };
}

/** The store's own record of the license a reminder names, at the same date or a later one: one license, so it is
 *  listed, told and renewed once, from the store's record. */
export function onStore(about: About, date: string, stores: unknown): boolean {
  if (!about.store) return false;
  const s = (Array.isArray(stores) ? stores as StoreLike[] : []).find(x => x?.id === about.store!.id);
  return (Array.isArray(s?.permits) ? s.permits as { name?: unknown; expires?: unknown }[] : [])
    .some(p => fold(words(p?.name).en) === fold(about.permit.en) && typeof p?.expires === "string" && p.expires >= date);
}

/** Who renews a person's certificate, wherever it's said. */
export const theirsToRenew = (name?: string): Words => ({
  en: `${name ?? "The holder"} renews it. Ask Odelia to remind them in the language they read.`,
  zh: `由${name ?? "持证人"}本人续期。可以让 Odelia 用对方看得懂的语言提醒。`,
});
export const theirsLapsed = (name?: string): Words => ({
  en: `${name ?? "The holder"} can't do the work it covers until it's renewed.`,
  zh: `续期前，${name ?? "持证人"}不能从事相应工作。`,
});
