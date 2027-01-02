/* placetta.com/shift: where a crew plays (src/run/ui/School.tsx), half a minute before a shift, on their own phone. The code by the staff door leads here, and so does
   the line in the crew's chat. Whose shop it is comes in the address (src/run/crew.ts); what somebody has practiced stays on this phone, and nobody counts anything here:
   whoever plays works for a customer of ours and is no visitor. Built into site/shift.js with the other parts (npm run beam), never committed. */
import { createElement, useMemo } from "react";
import { createRoot } from "react-dom/client";
import { crewChain, crewFrom } from "../run/crew";
import { seedOf } from "../run/look";
import { Lang, styleOf, wear } from "../run/ui/kit";
import { School } from "../run/ui/School";
import { localDay } from "../run/ui/shop";
import { LOCKUP_EN } from "../lockup";

const x = crewFrom(location.search), said = (new URLSearchParams(location.search).get("lang") || navigator.languages?.[0] || navigator.language || "en").toLowerCase(), lang = said.startsWith("zh") ? "zh" : said.startsWith("es") ? "es" : "en";
document.documentElement.lang = lang === "zh" ? "zh-CN" : lang; if (x.name) document.title = `${x.name} | Placetta`;
const SAY = { en: ["Your store", "What you play stays on this phone."], zh: ["您的门店", "练习记录只留在这部手机里。"], es: ["Tu tienda", "Lo que juegas se queda en este teléfono."] }[lang];
function Crew() {
  const c = useMemo(() => crewChain(x, localDay()), []), worn = useMemo(() => wear({ name: x.name || SAY[0], wall: x.wall, mix: x.things.length ? c.wares.slice(0, 4).map((w, i) => ({ id: w.id, c: w.c, share: [.4, .26, .2, .14][i] })) : c.look.mix }), [c]);
  return <div className="rn rn-crew" style={styleOf(worn)}><School c={c} worn={worn} name={x.name || SAY[0]} mine keep={seedOf(x.name || x.trade).toString(36)} iso={x.iso} first={x.game} speak={lang} /><p className="rn-ours">{SAY[1]}<a href="https://www.placetta.com/run" aria-label="Placetta"><svg viewBox="0 0 2549 560" role="img" aria-label="Placetta"><path d={LOCKUP_EN.d} fill="currentColor" fillRule="evenodd" /></svg></a></p></div>;
}
const root = document.querySelector("[data-crew]"); if (root) createRoot(root).render(createElement(Lang.Provider, { value: lang === "zh" ? "zh" : "en" }, <Crew />));
