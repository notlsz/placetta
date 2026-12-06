/* Where the company itself was formed, from the workspace facts ("Entity: California limited liability company",
   "State of formation: Delaware", "成立州：加州"). It decides what a store in another state files for the company: the
   state's registration of an out-of-state company (a California LLC opening in New York files New York's Application
   for Authority), not the formation of a new company there. */
import { stateCode } from "./counties";

type Fact = { label: { en: string; zh?: string }; value: { en: string; zh?: string } };
const ABOUT_ENTITY = /entity|formation|formed|organi[sz]ed|incorporat|state of (registration|organization)|domicile|home state|legal structure|company type|成立|注册州|公司类型/i;
const NAMES = /\b(alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming)\b/i;
const ZH = /(加州|加利福尼亚|德州|德克萨斯|纽约州|纽约|佛罗里达|华盛顿州|伊利诺伊|新泽西|马萨诸塞)/;

/** The two-letter state the company was formed in, or "" when the facts don't say. */
export function homeStateOf(facts: Fact[]): string {
  for (const f of facts) {
    if (!ABOUT_ENTITY.test(`${f.label.en} ${f.label.zh ?? ""}`)) continue;
    for (const v of [f.value.en, f.value.zh ?? ""]) {
      const name = NAMES.exec(v)?.[1] ?? ZH.exec(v)?.[1];
      if (name) { const c = stateCode(name); if (c) return c; }
      const code = /\b([A-Z]{2})\b(?=\s*(LLC|L\.L\.C\.|limited|corporation|corp|inc|company)?)/.exec(v)?.[1];
      if (code && stateCode(code)) return code;
    }
  }
  return "";
}
/** Whether the business already is a company (an LLC, a corporation), from its legal name or entity facts. A name that
 *  ends "Corp." or "Ltd." is one too (until 2026-12-06 the period hid it, though isCorporation read "Corp." already). */
export function isCompany(facts: Fact[]): boolean {
  return facts.some(f => (/legal (business |entity )?name|registered name/i.test(f.label.en) && /\b(llc|l\.l\.c\.?|inc\.?|incorporated|corp\.?|corporation|ltd\.?|co\.)\s*$/i.test(f.value.en.trim()))
    || (ABOUT_ENTITY.test(f.label.en) && /(limited liability|llc|corporation|inc\b|公司)/i.test(f.value.en + (f.value.zh ?? ""))));
}
/** Whether the company is a corporation (its legal name ends "Inc." or "Corp.", or an entity fact says corporation),
 *  so its formation or registration is the corporation's, not the LLC's (src/forms/entities.ts). */
export function isCorporation(facts: Fact[]): boolean {
  return facts.some(f => (/legal (business |entity )?name|registered name/i.test(f.label.en) && /\b(inc\.?|incorporated|corp\.?|corporation)\s*$/i.test(f.value.en.trim()))
    || (ABOUT_ENTITY.test(f.label.en) && /\bcorporation\b|\bC[- ]corp|股份公司|有限公司（股份）/i.test(f.value.en + (f.value.zh ?? "")) && !/limited liability/i.test(f.value.en)));
}
/** What the company files in a store's state: register there (formed in another state), nothing (formed there),
 *  form one (no company yet), or ask (a company whose home state the facts don't give). */
export function entityNeed(facts: Fact[], storeState: string): "register" | "none" | "form" | "ask" {
  const home = homeStateOf(facts);
  if (home && storeState) return home === storeState ? "none" : "register";
  return isCompany(facts) ? "ask" : "form";
}

/** The kind of company, from the entity facts ("Entity: New York not-for-profit corporation"), as the plan's Needs flags:
 *  each picks the state's own formation for that kind (src/forms/entityKinds.ts). An LLC or a business corporation adds
 *  nothing here (isCorporation decides between those two). */
export function entityKindNeeds(facts: Fact[]): { nonprofit?: true; partnership?: true; llp?: true; professional?: true; benefit?: true; corp?: true } {
  const t = facts.filter(f => ABOUT_ENTITY.test(`${f.label.en} ${f.label.zh ?? ""}`) || /legal (business |entity )?name/i.test(f.label.en)).map(f => `${f.value.en} ${f.value.zh ?? ""}`).join(" ").toLowerCase();
  if (!t) return {};
  if (/non-?profit|not-for-profit|nonstock|非营利|非牟利/.test(t)) return { nonprofit: true, corp: true };
  if (/limited liability partnership|\bl\.?l\.?p\b|有限责任合伙/.test(t)) return { llp: true };
  if (/limited partnership|\bl\.?p\.?$|有限合伙/.test(t)) return { partnership: true };
  if (/professional (limited liability|llc|service)|\bp\.?l\.?l\.?c\b/.test(t)) return { professional: true };
  if (/professional corporation|professional association|\bp\.?c\.?$|\bp\.?a\.?$/.test(t)) return { professional: true, corp: true };
  if (/benefit corporation|public benefit corp/.test(t)) return { benefit: true, corp: true };
  return {};
}
