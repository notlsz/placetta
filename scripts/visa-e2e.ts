/* npm run test:visa-e2e: every visa route, end to end, the way a person meets it (founder, 2026-12-04: "make 9.5 test
   end to end for each"). No model is called and nothing leaves this machine.

   For every country with a route, and for each nationality on a panel (Chinese first, then Hong Kong, Macau and
   Taiwan residents, then a spread of others, plus every nationality a route is limited to):
     1. Ask, in English and in Chinese, the way people ask. The instant lane answers from the library alone.
     2. The answer holds exactly the routes the library has for that passport, each with its source and the day its
        sentence was seen, and never tells one passport two things that can't both be true.
     3. Pick each route ("Get a visa"). The application opens on the government's own form where the library holds it,
        filled only from what was said, with the passport number left to the applicant, the fee in the route's own
        currency and the route's own sentence as the source.
     4. Nothing is submitted: a portal form is notReady until a dry run walks it, and every visa case's plan asks for
        approval before anything is filed.
     5. A portal form goes only to the government's own host, the one its source page names.
   Live checks (the portals' start pages and every quote re-read) are scripts/visa-live.mjs, run nightly. */
import { SAMPLE, type Workspace } from "../src/model";
import { isBlank } from "../src/core";
import { BY_HAND } from "../src/guard";
import { instantLane } from "../src/instantLane";
import { sheetCountries, sheetPassports, startVisa, tripFor, visaChoices, visaForm } from "../src/start";
import { routeOf } from "../src/approvalRoute";
import { VISAS } from "../src/visas/routes";
import { PORTAL_FIELDS, VISA_PORTAL_FORMS, VISA_PORTAL_OF } from "../src/forms/visaPortals";
import { VISA_LINES } from "../src/visas/prepare";
import { VISA_COUNTRIES, VISIT_COUNTRIES, caseSteps, handling, visaAnswer, visaCountryName, visaRoutes, visitNeed, type Purpose } from "../src/visas";
import { visaFree } from "../src/visas/sell";
import { heldBy, heldSays, HELD_RULES, HOLDS, VISAS_HELD, type VisaHeld } from "../src/visas/need";
import { SCHENGEN_STATES } from "../src/visas/routeTable";
import { VISA_DEST } from "../supabase/functions/file/dest/visas";
import LIVE from "./eval/visa-live.json";
import { VISA_PLAYBOOKS } from "../worker/filer/src/visaPlaybooks.ts";
import { existsSync } from "node:fs";

let failed = 0, passed = 0;
const fails: Record<string, number> = {};
const ok = (cond: unknown, area: string, what: string, got?: unknown) => {
  if (cond) { passed++; return; }
  failed++; fails[area] = (fails[area] ?? 0) + 1;
  if (fails[area] <= 12) console.error(`  FAIL [${area}] ${what}`, got === undefined ? "" : JSON.stringify(got)?.slice(0, 300));
};
const TODAY = new Date().toISOString().slice(0, 10);
const ws = (): Workspace => JSON.parse(JSON.stringify(SAMPLE));
const plainEn = (c: string) => visaCountryName(c).en.replace(/^the /, "");
const zhName = (c: string) => visaCountryName(c).zh;

/** Who asks: Chinese citizens first (the beachhead), Hong Kong, Macau and Taiwan residents, then a spread. */
const PANEL = ["CN", "HK", "MAC", "TW", "US", "IN", "GB", "DE", "BR", "NG", "JP", "AU"];
const ASK: Record<string, { en: string; zh: string }> = {
  CN: { en: "I'm a Chinese citizen", zh: "我是中国公民" }, HK: { en: "I'm a Hong Kong permanent resident", zh: "我是香港永久性居民" },
  MAC: { en: "I'm a Macau resident", zh: "我是澳门居民" }, TW: { en: "I'm a Taiwan resident", zh: "我是台湾居民" },
  US: { en: "I'm an American citizen", zh: "我是美国公民" }, IN: { en: "I'm an Indian citizen", zh: "我是印度公民" },
  GB: { en: "I'm a British citizen", zh: "我是英国公民" }, DE: { en: "I'm a German citizen", zh: "我是德国公民" },
  BR: { en: "I'm a Brazilian citizen", zh: "我是巴西公民" }, NG: { en: "I'm a citizen of Nigeria", zh: "我是尼日利亚公民" },
  JP: { en: "I'm a Japanese citizen", zh: "我是日本公民" }, AU: { en: "I'm an Australian citizen", zh: "我是澳大利亚公民" },
};

/* -------------------------------------------------- 1 and 2: ask, and the answer is exactly the library's, for that passport */
console.log("\n1-2. Ask about every country, as each passport on the panel, in English and in Chinese");
const VISIT_ASK = (n: string, c: string) => `${ASK[n].en}. Do I need a visa to visit ${plainEn(c)}?`;
const VISIT_ASK_ZH = (n: string, c: string) => `${ASK[n].zh}，去${zhName(c)}旅游需要签证吗？`;
const WORK_ASK = (n: string, c: string) => `${ASK[n].en}. Which work visa do I need to work in ${plainEn(c)}?`;
const WORK_ASK_ZH = (n: string, c: string) => `${ASK[n].zh}，去${zhName(c)}工作需要办什么工作签证？`;
/** Words that tell a passport it needs nothing (a visa-free route), and words that tell every visitor they need a visa. */
const FREE = /visa[- ]free|no visa|without a visa|visa (is )?not required|exempt/i;
const EVERYONE = /\b(every|all|any) (foreign(er| national)s?|visitors?|travellers?|nationals?)\b|\bmost travellers\b/i;
const CARVED = /not exempt|isn't (visa-)?exempt|who (isn't|aren't|is not)|except|unless|other than|without a visa-exemption|on .{0,40}visa list|whose nationality needs/i;
let asked = 0;
for (const purpose of ["visit", "work"] as Purpose[]) {
  const countries = purpose === "visit" ? VISIT_COUNTRIES : VISA_COUNTRIES;
  for (const c of countries) {
    if (c === "EU") continue;
    const nats = [...new Set([...PANEL, ...VISAS.filter(v => (v.kind === "visit") === (purpose === "visit") && (v.country === c || v.countries?.includes(c))).flatMap(v => v.only?.nationals ?? [])])]
      .filter(n => n !== c && ASK[n]);
    for (const n of nats) {
      // a visit: only the routes that are this passport's, by the same rule as /visas (src/visas/need.ts answerFor)
      const trip = purpose === "visit" ? visitNeed(c, n, TODAY) : undefined;
      const lib = (trip ? trip.answer.st === "changed" ? [] : trip.named : visaRoutes({ to: c, from: n, today: TODAY, purpose })).map(x => x.route.id).sort();
      for (const [lang, q] of [["en", purpose === "visit" ? VISIT_ASK(n, c) : WORK_ASK(n, c)], ["zh", purpose === "visit" ? VISIT_ASK_ZH(n, c) : WORK_ASK_ZH(n, c)]] as const) {
        asked++;
        const a = visaAnswer(q, { home: "San Jose, CA", today: TODAY });
        ok(a && a.country === c, "understood", `${lang} "${q}" is about ${c}`, a?.country);
        if (!a || a.country !== c) continue;
        ok(a.from === n, "nationality", `${lang} "${q}" reads the passport as ${n}`, a.from);
        ok(a.purpose === purpose, "purpose", `${lang} "${q}" is a ${purpose}`, a.purpose);
        // "Georgia" alone is also a US state: the answer gives both, the country first, and the rest are the US's
        const us = c === "GE" ? new Set(visaRoutes({ to: "US", from: n, today: TODAY, purpose }).map(x => x.route.id)) : new Set<string>();
        const got = [...a.routes].filter(id => !us.has(id)).sort();
        ok(JSON.stringify(got) === JSON.stringify(lib), "exact", `${c} as ${n} (${purpose}, ${lang}): the answer names exactly the library's routes for that passport`, { got, lib });
        // a route limited to other passports is never offered; one barred to this passport never is
        for (const id of got) { const v = VISAS.find(x => x.id === id)!; ok(!v.only || v.only.nationals.includes(n), "only", `${id} isn't offered to ${n}`); ok(!v.notFor?.includes(n), "only", `${id} is barred to ${n}`); }
        // every route named carries its source and the day its sentence was seen; a government page whose words settle the
        // trip (src/visas/need.ts GOV_SAYS) is linked with no day, since the nightly reader hasn't read it
        ok(a.covered ? a.sources.length >= Math.max(1, got.length) && a.sources.every(s => /^https:\/\//.test(s.url) && (s.read || s.url === trip?.gov?.url || s.url === trip?.held?.url)) && a.sources.filter(s => s.quote).length >= got.length : !got.length, "sourced", `${c} as ${n}: every route named has its page, its sentence and the day it was seen`);
        // a passport that needs no visa is told so first, and is never pointed at a visa to apply for
        if (trip) {
          const st = trip.answer.st, said = lang === "zh" ? a.text.zh : a.text.en, first = c === "GE" ? said : said.split(/\n|(?<=[.。])\s*/)[0]; // Georgia is answered twice, the US state first
          const none = st === "free" || trip.answer.none, need = st === "need" || (st === null && !!trip.answer.r && !trip.answer.r.auth && !!trip.answer.needs);
          if (none) ok(/don't need a visa|travel freely|无需签证/.test(first) && got.every(id => { const v = VISAS.find(x => x.id === id)!; return visaFree({ id: v.id, name: [v.name.en] }) || /qazeta|ease|k-eta|eta/.test(v.id); }), "need", `${c} as ${n} (${lang}): told first that no visa is needed, and shown none to apply for`, [first, got]);
          if (need) ok(/need a visa before they travel|出行前须取得.*签证/.test(first), "need", `${c} as ${n} (${lang}): told first that a visa is needed`, first);
        }
        // the instant lane answers a plain question from the library, in the language asked
        if (a.covered) {
          const lane = instantLane(q, { home: "San Jose, CA", today: TODAY });
          ok(lane?.kind === "lookup" && lane.sources?.length, "instant", `${lang} "${q}" is answered at once from the library`, lane?.kind);
          const text = lang === "zh" ? a.text.zh : a.text.en;
          ok(lang === "en" ? text.includes(plainEn(c)) : text.includes(zhName(c)), "language", `${c} (${lang}): the answer names the country in the language asked`, text.slice(0, 120));
          if (lang === "zh") {
            // Chinese prose, not English left in: allow names, codes, money and the sources' own short words
            const latin = text.replace(/[A-Z][A-Za-z.'’&-]*(\s+(of|and|the|de|la|du|des|del|da)?\s*[A-Z][A-Za-z.'’&-]*)*/g, "").replace(/\b[A-Za-z]{1,3}\b|[\d$€£¥,.%-]+/g, "").match(/\b[a-z]{4,}(\s+[a-z]{2,}){4,}/g);
            ok(!latin, "language", `${c} as ${n}: the Chinese answer has no English sentence left in it`, latin?.[0]);
          }
        }
        // one passport is never told both that it needs no visa and that everyone needs one
        const opts = visaRoutes({ to: c, from: n, today: TODAY, purpose });
        const free = opts.filter(x => x.route.only?.nationals.includes(n) && FREE.test(`${x.route.short} ${x.route.name.en}`));
        const all = opts.filter(x => !x.route.only && EVERYONE.test(x.route.who.en) && !CARVED.test(x.route.who.en) && !FREE.test(`${x.route.short} ${x.route.name.en}`));
        ok(!(free.length && all.length), "contradiction", `${c} as ${n}: not told both "${free[0]?.route.id}" (no visa) and "${all[0]?.route.id}" (every visitor needs one)`, all.map(x => x.route.who.en.slice(0, 90)));
      }
    }
  }
}
console.log(`   ${asked} questions asked`);
/* A visa already in the passport (2026-12-25): Mexico and nine others let its holder in without one of their own, and until then a
   Chinese traveler with a US or a Schengen visa was sold a Mexican one. Said by everyone on the panel, of seven kinds, in both
   languages: it leads the answer where that government says so, nowhere else; its own country is covered by it; and "do I need a
   Schengen visa?" is never somebody who has one. */
{
  let held = 0; const HAVE: Record<VisaHeld, [string, string][]> = { US: [["and I have a US visa", "有美国签证"], ["and I'm a green card holder", "持有美国绿卡"]], SCH: [["with a valid multiple-entry Schengen visa", "持有效申根签证"], ["and I have a Schengen visa", "有申根签"]], GB: [["and I have a UK visa", "有英国签证"], ["with a British visa", "持有英签"]],
    CA: [["and I hold a Canadian visa", "有加拿大签证"]], JP: [["and I have a Japanese visa", "持有日本签证"]], AU: [["and I have an Australian visa", "有澳大利亚签证"]], IE: [["and I have an Irish visa", "有爱尔兰签证"]] };
  const has_ = (n: string) => ASK[n].en.replace(/[.\s]+$/, "");
  for (const c of [...Object.keys(HELD_RULES), "FR", "JP", "BR"]) for (const n of PANEL) { if (n === c) continue;
    const trip = visitNeed(c, n, TODAY), by = trip.held?.by ?? [], dest = c === "GE" ? ["Tbilisi", "第比利斯"] : [plainEn(c), zhName(c)];
    ok(by.join() === (by.length ? heldBy(n, c).join() : "") && (!by.length || trip.held!.url === heldSays(n, c, by)!.url), "held", `${n} to ${c}: the government's own rule`);
    for (const v of HOLDS) { if (VISAS_HELD[v].own.includes(n)) continue; if (by.includes(v)) held++;
      for (const [en, zh] of HAVE[v]) for (const [lang, q] of [["en", `${has_(n)} ${en}. Do I need a visa to visit ${dest[0]}?`], ["zh", `${ASK[n].zh}，${zh}，去${dest[1]}旅游需要签证吗？`]] as const) {
        const a = visaAnswer(q, { home: "San Jose, CA", today: TODAY }), said = a ? (lang === "zh" ? a.text.zh : a.text.en) : "", own = VISAS_HELD[v].own.includes(c), says = by.includes(v) ? heldSays(n, c, [v]) : null;
        ok(a?.country === c && a.from === n, "held", `"${q}" is about ${n} to ${c}`, [a?.country, a?.from]);
        ok(own ? (lang === "zh" ? said.startsWith(`前往${zhName(c)}需要的正是${VISAS_HELD[v].name.zh}`) : said.startsWith(`Your ${VISAS_HELD[v].name.en} is what `)) && !a?.routes.length
          : says ? (lang === "zh" ? said.startsWith(`持有${VISAS_HELD[v].name.zh}`) : said.startsWith(`Your ${VISAS_HELD[v].name.en} can take the place`)) && said.includes(says.say[lang]) && a?.sources[0]?.url === says.url && !a.routes.length : !/take the place of a visa|可以不用另办签证|is what .* asks for|需要的正是/.test(said), "held", `"${q}"`, said.slice(0, 160));
      } }
    const plain = visaAnswer(VISIT_ASK(n, c), { home: "San Jose, CA", today: TODAY });
    if (c !== "GE") ok(!by.length === !/If you have an? .*visa.*you may not need this one/.test(plain?.text.en ?? ""), "held", `${n} to ${c}: somebody who didn't say so is asked`, plain?.text.en.slice(0, 200));
  }
  // what is needed, asked for or got is not had, and a question about two visas is not about one of them
  for (const n of PANEL) for (const [q, c] of [[`${ASK[n].en}. Do I need a US visa?`, "US"], [`${ASK[n].zh}，去美国旅游需要签证吗？`, "US"], [`${ASK[n].en}. How do I get a US visa?`, "US"], [`${has_(n)}, do I need a Schengen visa to visit France?`, "FR"], [`${ASK[n].zh}，去法国需要申根签证吗？`, "FR"], [`${has_(n)}, do I need a UK visa for a trip to London?`, "GB"], [`${ASK[n].zh}，去日本旅游需要日本签证吗？`, "JP"]]) {
    if (n === c) continue; const a = visaAnswer(q, { today: TODAY }); ok(!a || (a.country === c && !/^Your .* is what|take the place/.test(a.text.en)), "held", `"${q}" is about ${c}, and nobody has that visa yet`, [a?.country, a?.text.en.slice(0, 100)]); }
  ok(held > 120, "held", "the panel holds trips each visa opens", held);
  ok([...SCHENGEN_STATES, "AX", "MC", "VA"].sort().join() === [...VISAS_HELD.SCH.own].sort().join(), "held", "a Schengen visa is for the countries the library says are Schengen's, and the three entered on it", VISAS_HELD.SCH.own.join());
  for (const [c, rs] of Object.entries(HELD_RULES)) for (const h of rs) for (const l of ["en", "zh"] as const) ok(h.by.length > 0 && (h.by.length === 1 || h.say[l].includes("{v}")) && !/\{(?!v\})/.test(h.say[l]) && h.quote.length > 40 && h.url.startsWith("https://"), "held", `${c}: the rule names the visas it is for`, h.say[l]);
  // naming one isn't having one (2026-12-25, bug hunt): "I don't have a US visa" was told that theirs takes the place of Mexico's
  const TAKES = /take the place of a visa|可以不用另办签证/, HINT = /If you have a US visa or green card/;
  const NO = ["I'm Chinese and I don't have a US visa. Do I need a visa for Mexico?", "I have a Chinese passport and no US visa, going to Mexico", "I'm Indian, going to Mexico without a green card. Do I need a visa?", "I'm Chinese and never had a US visa. Do I need a visa for Costa Rica?",
    "I'm Chinese. Do I need a visa for Mexico if I don't have a US visa or a green card?", "My US visa was refused. Can I visit Mexico on a Chinese passport?", "I was denied a US visa. I'm Chinese, do I need a visa for Panama?", "I'm Chinese, my US visa got revoked, do I need a visa for Mexico?",
    "中国护照，没有美国签证，去墨西哥旅游需要签证吗？", "中国护照，没有美签和绿卡，去墨西哥旅游需要签证吗？", "中国护照，美签被拒，去墨西哥旅游需要签证吗？", "中国护照，无美国签证，去巴拿马旅游需要签证吗？", "中国护照，还没拿到美国签证，去墨西哥旅游需要签证吗？"];
  const OPEN = ["My US visa expired. I'm Chinese, do I need a visa for Mexico?", "I'm Chinese with an expired US visa. Do I need a visa for Mexico?", "I'm Chinese, my US visa isn't valid anymore, do I need a visa for Mexico?", "I'm Chinese and I'm applying for a US visa. Do I need a visa for Mexico?", "I'm Chinese and my US visa application is pending. Do I need a visa for Mexico?",
    "Do I need a visa for Mexico with a Chinese passport and a Mexican green card?", "I'm Chinese and I used to have a US visa. Do I need a visa for Mexico?", "中国护照，美国签证过期了，去墨西哥旅游需要签证吗？", "我是中国公民，正在申请美国签证，去墨西哥旅游需要签证吗？", "中国护照，美签还没下来，去墨西哥旅游需要签证吗？"];
  const HAS = ["I'm Chinese with a valid US visa. Do I need a visa for Mexico?", "My US visa is not expired. I'm Chinese, do I need a visa for Mexico?", "I'm Chinese and I've had a US visa since 2023. Do I need a visa for Mexico?", "I'm Chinese. Do I need a visa for Mexico if I have a US visa?", "I'm Chinese, I have a US visa but no green card. Do I need a visa for Mexico?",
    "I used my US visa last year. I'm Chinese, do I need a visa for Mexico?", "I'm Chinese and I have a permanent resident green card. Do I need a visa for Mexico?", "中国护照，美国签证没过期，去墨西哥旅游需要签证吗？", "中国护照，美签明年到期，去墨西哥旅游需要签证吗？", "中国护照，有十年美签，去墨西哥旅游需要签证吗？"];
  for (const [qs, takes, hint] of [[NO, false, false], [OPEN, false, true], [HAS, true, false]] as const) for (const q of qs) {
    const a = visaAnswer(q, { home: "San Jose, CA", today: TODAY }), t = a ? a.text.en + a.text.zh : "";
    ok(!!a && ["MX", "CR", "PA"].includes(a.country) && TAKES.test(t) === takes && HINT.test(t) === hint, "held", `"${q}": ${takes ? "has one" : hint ? "not in hand, told what one would do" : "has none, and isn't told of one"}`, a?.country + " " + a?.text.en.slice(0, 160));
  }
  // the other six are read the same way, two named together, and a second sentence about the first (2026-12-29)
  const names = (q: string) => { const a = visaAnswer(q, { home: "San Jose, CA", today: TODAY }), t = a?.text.en ?? ""; return [a?.country, /^Your .* (take the place of|is what)/.test(t) ? "had" : "", (/If you have ([^.]*?), you may not/.exec(t) ?? [])[1] ?? ""].join("|"); };
  const ALL = "a US visa or green card, or a Schengen, UK, Canadian or Japanese visa", NO_US = "a Schengen, UK, Canadian or Japanese visa";
  for (const [q, want] of [
    ["I'm Chinese and I don't have a Schengen visa. Do I need a visa to visit France?", "FR||"], ["I'm Chinese and my Schengen visa expired. Do I need a visa to visit France?", "FR||"], ["我是中国公民，没有申根签证，去法国旅游需要签证吗？", "FR||"],
    ["I'm Chinese, my UK visa was refused. Do I need a visa for Mexico?", "MX||a US visa or green card, or a Schengen, Canadian or Japanese visa"], ["I'm Chinese and I have no US or Schengen visa. Do I need a visa for Mexico?", "MX||a UK, Canadian or Japanese visa"],
    ["中国护照，没有美国或申根签证，去墨西哥旅游需要签证吗？", "MX||a UK, Canadian or Japanese visa"], ["中国护照，英国签证过期了，去墨西哥旅游需要签证吗？", "MX||" + ALL], ["中国护照，日本签证被拒，去墨西哥旅游需要签证吗？", "MX||a US visa or green card, or a Schengen, UK or Canadian visa"],
    ["I don't have a US visa but I have a Schengen visa. I'm Chinese, do I need a visa for Mexico?", "MX|had|"], ["I'm Chinese and I have a US visa. It expired last year. Do I need a visa for Mexico?", "MX||" + ALL], ["My US visa and my green card expired. I'm Chinese, do I need a visa for Mexico?", "MX||" + ALL],
    ["I'm Chinese, I have a US visa and my Schengen visa expired. Do I need a visa for Mexico?", "MX|had|"], ["I'm Chinese and my US visa from 2015 has expired. Do I need a visa for Mexico?", "MX||" + ALL],
    ["I'm Chinese and I can't get a US visa. Do I need a visa for Mexico?", "MX||" + NO_US], ["im chinese and i dont have a us visa, do i need a visa for mexico?", "MX||" + NO_US], ["We're Chinese and none of us has a US visa. Do we need a visa for Mexico?", "MX||" + NO_US], ["I'm Chinese and I haven't got a US visa yet. Do I need a visa for Mexico?", "MX||" + NO_US], ["中国护照，有美签，但已过期，去墨西哥旅游需要签证吗？", "MX||" + ALL], ["中国护照，美签没有了，去墨西哥旅游需要签证吗？", "MX||" + NO_US], ["中国护照，有美国签证，没有墨西哥签证，去墨西哥旅游需要签证吗？", "MX|had|"], ["I'm Chinese with a valid Schengen visa. Do I need a visa for Mexico?", "MX|had|"],
  ] as const) ok(names(q) === want, "held", `"${q}": ${want}`, names(q));
}
/* The way people really ask (2026-12-24): the passport comes with "with", "on" or "I'm", in any case, and nobody says
   "visit". "Do I need a visa for France with a US passport?" was answered with the United States' work visas. */
for (const [q, from, to, st] of [
  ["Do I need a visa for France with a US passport?", "US", "FR", "own"], ["do i need a visa for japan on my indian passport", "IN", "JP", "need"],
  ["I have a British passport, can I go to China without a visa?", "GB", "CN", "own"], ["I'm Thai, do I need a visa for Korea?", "TH", "KR", null],
  ["US passport holder going to Vietnam, do I need a visa?", "US", "VN", null], ["My Nigerian friend wants to visit Turkey, does she need a visa?", "NG", "TR", "need"],
  ["I hold a New Zealand passport and I'm going to Australia, do I need a visa?", "NZ", "AU", "free"], ["I'm a German citizen. Do I need a visa to visit France?", "DE", "FR", "free"],
  ["持美国护照去法国需要签证吗？", "US", "FR", "own"], ["我是中国公民，去日本旅游需要签证吗？", "CN", "JP", "need"],
  ["Do I need a visa for Sri Lanka with a US passport?", "US", "LK", "eta"], ["I'm American, do I need a visa to visit Brazil?", "US", "BR", "need"],
  ["持中国护照去菲律宾旅游需要签证吗？", "CN", "PH", "free"], ["Do I need a visa for Russia with a Chinese passport?", "CN", "RU", "changed"], ["Do I need a visa for Namibia on a German passport?", "DE", "NA", "arrival"],
] as [string, string, string, string | null][]) {
  const a = visaAnswer(q, { home: "San Jose, CA", today: TODAY });
  ok(a?.purpose === "visit" && a.country === to && a.from === from && visitNeed(to, from, TODAY).answer.st === st, "asked plainly", `"${q}": a ${from} passport to ${to}`, [a?.purpose, a?.from, a?.country, visitNeed(to, from, TODAY).answer.st]);
}
/* Australia's two lists, Home Affairs' own (src/visas/world.ts au-evisitor and au-eta, read 2026-12-29): 36 passports for the
   free eVisitor and 33 for the ETA, 45 in all, the same 45 the public record marks as an authorization. A passport on both
   is shown the eVisitor first; a New Zealander needs neither; everyone else is told the Visitor visa (subclass 600). */
{
  const EV = VISAS.find(v => v.id === "au-evisitor"), ETA = VISAS.find(v => v.id === "au-eta");
  ok(EV?.only?.nationals.length === 36 && ETA?.only?.nationals.length === 33 && new Set([...EV.only!.nationals, ...ETA.only!.nationals]).size === 45 && ["US", "JP", "KR", "SG", "MY", "BN", "HK", "TW", "CA"].every(c => ETA.only!.nationals.includes(c) && !EV.only!.nationals.includes(c)) && ["PL", "RO", "HR", "CZ"].every(c => EV.only!.nationals.includes(c) && !ETA.only!.nationals.includes(c)), "australia", "the eVisitor list holds 36 passports and the ETA list 33, 45 in all", [EV?.only?.nationals.length, ETA?.only?.nationals.length]);
  for (const [from, st, r] of [["US", "own", "au-eta"], ["JP", "own", "au-eta"], ["HK", "own", "au-eta"], ["GB", "own", "au-evisitor"], ["DE", "own", "au-evisitor"], ["PL", "own", "au-evisitor"], ["JE", "own", "au-evisitor"], ["NZ", "free", undefined], ["CN", null, "au-visitor-600"], ["IN", null, "au-visitor-600"], ["MX", null, "au-visitor-600"]] as [string, string | null, string | undefined][]) {
    const a = visitNeed("AU", from, TODAY).answer; ok(a.st === st && a.r?.id === r, "australia", `a ${from} passport to Australia: ${st ?? "the visa"}`, [a.st, a.r?.id]);
  }
}
for (const [q, from, to] of [["Which work visa does my Thai restaurant need for a cook from Mexico?", "MX", "US"], ["Can I bring my cook from China to the US on a visa?", "CN", "US"], ["Which visa does a French engineer need to work in Japan?", "FR", "JP"], ["Do I need a work visa for Mexico?", undefined, "MX"]] as [string, string | undefined, string][]) {
  const a = visaAnswer(q, { home: "San Jose, CA", today: TODAY }); ok(a?.purpose === "work" && a.country === to && a.from === from, "asked plainly", `"${q}": work in ${to}, from ${from ?? "unsaid"}`, [a?.purpose, a?.from, a?.country]);
}

/* The free form a government asks of every visitor before landing (src/visas/arrival.ts) is said with the answer, in both
   languages, with the government's own address, visa or none; and what settles a trip is said in that government's words. */
for (const [from, to, en, zh] of [["US", "TH", /Before landing: .*tdac\.immigration\.go\.th/, /落地前：.*tdac\.immigration\.go\.th/], ["CN", "SG", /eservices\.ica\.gov\.sg/, /eservices\.ica\.gov\.sg/], ["NG", "TH", /Before landing: /, /落地前：/],
  ["US", "LK", /asks for the ETA before you travel/, /出行前取得 ETA/], ["US", "BR", /since April 10, 2025/, /自 2025 年 4 月 10 日起/], ["CN", "PH", /for up to 14 days[\s\S]*etravel\.gov\.ph/, /14 天[\s\S]*etravel\.gov\.ph/]] as [string, string, RegExp, RegExp][]) {
  const a = visaAnswer(VISIT_ASK(from, to), { home: "San Jose, CA", today: TODAY });
  ok(a && en.test(a.text.en) && zh.test(a.text.zh), "before landing", `a ${from} passport to ${to}: the answer says it, in both languages`, a?.text);
}
for (const [from, to, not] of [["SG", "MY", /MDAC/], ["CN", "HK", /Before landing/], ["NG", "LK", /asks for the ETA before you travel/], ["US", "FR", /Before landing/]] as [string, string, RegExp][]) {
  const a = visaAnswer(`I'm a citizen of ${plainEn(from)}. Do I need a visa to visit ${plainEn(to)}?`, { home: "San Jose, CA", today: TODAY });
  ok(a?.from === from && a.country === to && !not.test(a.text.en), "before landing", `a ${from} passport to ${to}: not told what isn't asked of it`, a?.text.en);
}

/* -------------------------------------------------- 3 and 4: pick every route; the application opens; nothing is submitted */
console.log("\n3-4. Pick every route: the application opens, filled only from what was said; nothing is submitted");
for (const v of VISAS) {
  const purpose: Purpose = v.kind === "visit" ? "visit" : "work";
  for (const c of (v.countries ?? [v.country]).slice(0, 1)) {
    const opt = visaRoutes({ to: c, from: v.only?.nationals[0], today: TODAY, purpose }).find(x => x.route.id === v.id);
    ok(opt, "current", `${v.id}: its own sentence is current, so it can be offered`);
    if (!opt) continue;
    const r = startVisa(ws(), { country: c, route: v.id, today: TODAY, who: "Wang Lei", purpose });
    ok(r, "start", `${v.id}: picking it opens an application`);
    if (!r) continue;
    const app = r.ws.apps.find(a => a.id === r.app)!, form = visaForm(v.id);
    ok(app.source.url === v.url && app.source.quote === v.proof.quote && app.source.checked === opt.seen, "start", `${v.id}: the application's source is the route's own page and sentence, with the day it was seen`);
    if (opt.fee) ok(app.fees[0].amount === opt.fee.amount && (app.currency ?? "USD") === opt.fee.currency && !app.fees[0].tbd, "fee", `${v.id}: the fee is the route's, in its own currency`, [app.fees[0], app.currency, opt.fee]);
    else ok(app.fees[0].tbd && app.feeNote, "fee", `${v.id}: no fee is made up: it's marked to be confirmed`, app.fees[0]);
    // filled only from what was said: every filled line says where it came from
    ok(app.fields.every(f => isBlank(f.value) || f.from), "filled", `${v.id}: every filled line says where its value came from`, app.fields.filter(f => !isBlank(f.value) && !f.from).map(f => f.id));
    ok(app.fields.some(f => isBlank(f.value)), "filled", `${v.id}: the person's own lines are left for them, not guessed`);
    ok(!app.fields.some(f => /passport (no|number)|护照号/i.test(f.label.en + f.label.zh) && !isBlank(f.value) && !BY_HAND.test(f.value)), "identity", `${v.id}: no passport number is ever typed`);
    ok(!["filed", "approved", "submitted"].includes(app.status), "nothing-sent", `${v.id}: picking it files nothing`, app.status);
    if (form && VISA_PORTAL_OF[v.id]) {
      ok(app.official === form.id && routeOf(app) === "notReady", "portal", `${v.id}: opens on the portal's own form, and the portal isn't switched on before a dry run`, [app.official, routeOf(app)]);
      ok(BY_HAND.test(app.fields.find(f => f.id === "vp_passport")?.value ?? ""), "identity", `${v.id}: the passport number is the applicant's, written on the portal`);
      ok(app.fields.find(f => f.id === "vp_surname")?.value === "Lei" && app.fields.find(f => f.id === "vp_given")?.value === "Wang", "filled", `${v.id}: the name said in chat goes in, marked to confirm`);
    }
    if (purpose === "work") {
      const steps = caseSteps(opt, c, TODAY);
      ok(steps.steps.some(s => /approv/i.test(s)), "approval", `${v.id}: the case's plan asks for approval before anything is filed`, steps.steps.slice(-2));
      ok(steps.handled_by === handling(c, TODAY).by, "approval", `${v.id}: handled by the right party for ${c}`);
    }
    if (VISA_PORTAL_OF[v.id]) {
      const steps = caseSteps(opt, c, TODAY).steps.join("\n");
      ok(/request_filing_approval/.test(steps) && /prepare_application/.test(steps), "approval", `${v.id}: her plan prepares the portal form and asks for approval`, steps.slice(0, 160));
    }
  }
}

/* -------------------------------------------------- 3b: the same pick from Home ("Get a visa"), for every country and passport */
console.log("\n3b. Get a visa from Home: every country with a route can be picked, and the passport decides the routes");
for (const purpose of ["visit", "work"] as Purpose[]) {
  const list = sheetCountries("US", purpose), want = (purpose === "visit" ? VISIT_COUNTRIES : VISA_COUNTRIES).filter(c => c !== "EU");
  ok(want.every(c => list.includes(c)), "home", `every country with a ${purpose} route is in the sheet's list`, want.filter(c => !list.includes(c)));
  ok(new Set(list).size === list.length && list[0] === "US", "home", `the ${purpose} list starts with the business's own country, once each`);
}
const passports = sheetPassports();
ok(passports[0] === "" && passports.slice(1, 5).join() === "CN,HK,MAC,TW" && passports.length > 190, "home", "the passport list: none picked, Chinese citizens and Hong Kong, Macau and Taiwan residents first, then every country", passports.slice(0, 6));
for (const c of VISIT_COUNTRIES) for (const n of ["CN", "HK", "US"]) {
  const sheet = visaChoices(c, TODAY, n, "visit");
  for (const x of sheet) {
    const r = startVisa(ws(), { country: c, route: x.route.id, today: TODAY, who: "Wang Lei", purpose: "visit", from: n });
    ok(r, "home", `${c} as ${n}: ${x.route.id} opens from Home`);
    const app = r?.ws.apps.find(a => a.id === r.app);
    if (app?.official) ok(app.fields.find(f => f.id === "vp_nationality")?.value === visaCountryName(n).en.replace(/^the /, "") && app.fields.find(f => f.id === "vp_nationality")?.confirm, "home", `${x.route.id} as ${n}: the passport picked fills the nationality line, marked to confirm`);
  }
}

/* Every passport to every country with a route, on the app's own sheet: the answer first, and a route to start only where
   there is something to apply for (2026-12-24: an American picking France was offered a Schengen application). */
let trips = 0, none = 0;
for (const c of VISIT_COUNTRIES) if (c !== "EU") for (const n of passports.slice(1)) {
  if (n === c) continue;
  trips++;
  const t = tripFor(c, n, TODAY), free = t.need.answer.st === "free" || !!t.need.answer.none;
  if (free) none++;
  if (t.need.say.en.length < 40 || /[{}]|undefined/.test(t.need.say.en + t.need.say.zh) || (free && t.routes.some(x => x.fee || !/ease|qazeta|eta/.test(x.route.id))) || (t.settled && t.routes.length) || (!t.settled && !t.routes.length && !["need", "changed"].includes(t.need.answer.st ?? "")))
    ok(false, "sheet", `${n} to ${c}: answered first, and nothing to start when no visa is needed`, [t.need.answer.st, t.need.say.en, t.routes.map(x => x.route.id)]);
}
ok(trips > 30000 && none > 8000, "sheet", "every passport to every country was looked at", [trips, none]);
ok(tripFor("FR", "US", TODAY).settled && tripFor("FR", "CN", TODAY).routes[0]?.route.id === "eu-schengen-visa" && tripFor("VN", "US", TODAY).routes[0]?.route.id === "vn-evisa" && !tripFor("KR", "CN", TODAY).routes.length, "sheet", "France: nothing to start on a US passport, the Schengen visa on a Chinese one");
console.log(`   ${trips} trips on the app's sheet, ${none} of them with no visa to apply for`);

/* -------------------------------------------------- 5: a portal form goes only to the government's own host */
console.log("\n5. Each portal form goes only to the host its government page names");
const GOV = /\.(gov|gob|gouv|gub|go|govt|gv|gc|mil|admin|kdmid)(\.[a-z]{2,3})?$|\.gov$|(^|\.)gov\.[a-z]{2}$|(^|\.)(evisa\.(bj|td)|visa2egypt\.gov\.eg|evisa\.gov\.[a-z]{2}|kdmid\.ru|visaburkina\.bf)$/;
/** Hosts that aren't on a government domain but whose own legal notice or source says the government runs them. */
const RUN_BY_GOVERNMENT: Record<string, string> = {
  "evisa.bj": "legal notice: Ministry of the Interior (immigration directorate)", "www.evisa.td": "legal notice: Director of Immigration",
  "applicant.visaburkina.bf": "© Ministry of Security / National Police", "seychelles.govtas.com": "named by Immigration and Civil Status, ics.gov.sc", "evisa.iq": "named by Iraq's foreign ministry, mofa.gov.iq", "evisa.kdmid.ru": "Russia's foreign ministry consular portal (kdmid.ru)",
};
for (const f of VISA_PORTAL_FORMS) {
  const d = VISA_DEST[f.id];
  ok(d, "destination", `${f.id}: has a destination`);
  if (!d) continue;
  const host = new URL(d.portalUrl!).hostname;
  ok(host === d.portal || d.alsoOn?.includes(host), "destination", `${f.id}: the address opened is the portal named`, [host, d.portal]);
  ok(GOV.test(d.portal!) || RUN_BY_GOVERNMENT[d.portal!], "government", `${f.id}: ${d.portal} is the government's own host`, d.portal);
  ok(d.notReady && d.onBehalf === "unstated", "nothing-sent", `${f.id}: not switched on until a dry run walks it`);
  ok(d.account || d.noLogin, "destination", `${f.id}: says whether the portal needs an account`);
  ok(/^https:\/\//.test(d.source ?? ""), "destination", `${f.id}: the page that names the portal is on record`);
  // the live read (scripts/visa-live.mjs, nightly in quality.yml, or a browser read written in its log): seen within 90 days, and a CAPTCHA seen
  // there is on record, so the owner is asked who passes it instead of the worker meeting it
  const live = (LIVE as Record<string, { read?: string; captcha?: boolean; browser?: string }>)[f.id];
  ok(live?.read && (Date.parse(TODAY) - Date.parse(live.read)) / 864e5 <= 90, "live", `${f.id}: its start page was read live within 90 days (the proof window)`, live?.read);
  ok(!live?.captcha || d.captcha, "live", `${f.id}: the CAPTCHA its start page carries is on record`);
  ok(!/I'm not a robot|reCAPTCHA/.test(live?.browser ?? "") || d.captcha, "live", `${f.id}: the bot check seen in a browser is on record`);
  const route = Object.keys(VISA_PORTAL_OF).find(k => VISA_PORTAL_OF[k] === f.id)!;
  ok(VISAS.some(v => v.id === route), "destination", `${f.id}: applies for a route in the library`);
}

/* -------------------------------------------------- 6. the worker files it (worker/filer/src/visaPlaybooks.ts)
   Each visa playbook is the applicant's (Odelia never signs in for them, types the passport number or ticks the
   declaration), opens only the portal its destination names, has a copy of its pages the nightly dry run files end to
   end (worker/filer/test/dryrun.test.ts asserts the receipt and exactly those hand-backs), and says so in notReady,
   which keeps it off until the founder lists its id. */
for (const pb of VISA_PLAYBOOKS) {
  ok(pb.applicant === true, "worker", `${pb.host}: the applicant's own form (sign-in, passport number, declaration stay theirs)`);
  ok(existsSync(`worker/filer/test/mocks/${pb.host}.html`), "worker", `${pb.host}: the dry run has a copy of its pages`);
  for (const id of Object.keys(pb.forms)) {
    const d = VISA_DEST[id];
    ok(d && (d.portal === pb.host || d.alsoOn?.includes(pb.host)), "worker", `${id}: the playbook opens only the portal its destination names`, [pb.host, d?.portal]);
    ok(/dry run/.test(d?.notReady ?? "") && /own id in FILER_AGENCIES/.test(d?.notReady ?? ""), "worker", `${id}: its dry run is on record, and only its own id switches it on`);
    ok(pb.guides.length > 0 && pb.guides.every((g) => /^https:\/\//.test(g)), "worker", `${id}: written from the portal's published guide`);
  }
}

/* -------------------------------------------------- the score */
// the app's portal forms and /visas's prepared application ask the same lines, in the same order, in the same words
// (src/forms/visaPortals.ts keeps them as data so it packs into the agent; src/visas/prepare.ts VISA_LINES)
ok(JSON.stringify(PORTAL_FIELDS.map((f) => [f.id, f.label.en, f.label.zh, f.options ?? null])) === JSON.stringify(VISA_LINES.map((l) => [l.id, l.en, l.zh, l.options ?? null])),
  "filled", "the app's visa forms and the paid order's prepared application ask the same lines");
const areas = ["home", "understood", "nationality", "purpose", "exact", "only", "sourced", "instant", "language", "contradiction", "current", "start", "fee", "filled", "identity", "nothing-sent", "portal", "approval", "destination", "government", "live", "worker"];
console.log(`\n${passed} passed, ${failed} failed`);
for (const a of areas) if (fails[a]) console.log(`  ${a}: ${fails[a]} failed`);
console.log(`  countries: ${VISIT_COUNTRIES.length} with a visit route, ${VISA_COUNTRIES.length} with a work route; ${VISAS.length} routes; ${VISA_PORTAL_FORMS.length} portal forms`);
if (failed) process.exit(1);
