// A starting outline for a portal Placetta has no steps for. Copied from PolySkill (github.com/simonucl/PolySkill,
// MIT): a skill is written once for a kind of task and specialised per site, so a site never seen starts from the
// closest one already done instead of from nothing; and from SkillWeaver (OSU, MIT), where skills learned on one site
// lifted agents on others. docs/SELF-IMPROVEMENT.md, gap 4.
//
// Where the outlines come from: the playbooks written from agencies' published guides (playbooks.ts), and everything
// Odelia has learned on live portals since, which grows with every filing: the steps recorded from submitted runs
// (agent_skills, shared by every workspace) and the playbooks the team approved after a person taught them
// (portal_playbooks). The database hands the worker only their kinds of step (filer_outlines,
// 20261209130000_filer_outlines.sql), never a selector, a page's words or anyone's values.
//
// How the closest is picked: the same kind of filing (a business tax registration, a food permit, an LLC, a visa...)
// first; then the words its steps or name share with this filing's approved lines; then another form on the same
// portal, the same country, a reviewed outline, and one used more. What the model gets is that form's order of steps in
// words that hold anywhere ("sign in", "upload the approved files", "a review page: compare every line"), never the
// other site's pages or fee; nothing is replayed. The model still reads the page in front of it, and every guard in
// run.ts applies as on any unguided run. When nothing shares the kind, there is no outline: a wrong outline is worse
// than none. Pure.
import type { Playbook, Step } from "./playbooks.ts";

/** Kinds of filing, each with the words that name it in a form's id, title or name, in English and in the languages of
 *  the places Placetta files in (Chinese, Japanese, Korean, French, Spanish, Portuguese, German, Italian). The first
 *  kind found wins, so the narrower ones come first: a "sales tax certificate" is not a business tax certificate, a
 *  liquor license at a restaurant is a liquor license, a "food business license" is a food permit, a fire inspection
 *  is fire safety, and a "work permit" is not a building permit. Latin words are
 *  written without accents (they are matched against the title with its accents taken off: société, Lebensmittel);
 *  Chinese, Japanese and Korean words are matched as written. */
export const KINDS: { kind: string; words: RegExp }[] = [
  { kind: "beneficial ownership", words: /\b(boir|beneficial owner|ubo|beneficiaires effectifs|titular(es)? real(es)?|wirtschaftlich berechtigte|transparenzregister)|受益所有人|実質的支配者/i },
  { kind: "money transmission", words: /\b(money transmi|money services? business|msb\b|payment institution|remittance|transfert de fonds|transmisor de dinero)|资金转移|資金移動|송금업/i },
  { kind: "cannabis", words: /\b(cannabis|marijuana|dispensary)|大麻|대마/i },
  { kind: "liquor", words: /\b(liquor|alcohol(ic)?|beer and wine|beer & wine|licence iv|licence de debit de boissons|bebidas alcoholicas|schankerlaubnis|bevande alcoliche)|酒类|酒類|주류/i },
  { kind: "visa or work permit", words: /\b(visa|evisa|voa|work permit|residence permit|visado|visto(?!\s+bueno)|visum|titre de sejour|permis de travail|aufenthaltstitel|arbeitserlaubnis|permesso di soggiorno|autorizacion de trabajo)\b|visa-|签证|簽證|工作许可|工作許可|ビザ|査証|在留資格|비자|체류/i },
  { kind: "trademark", words: /\b(trademark|trade mark|marque deposee|registro de marca|markenanmeldung|marchio)|商标|商標|상표/i },
  { kind: "product registration", words: /\b(pesticide|product registration|bedding|upholstery|producer responsibility|epr|packaging|cosmetic product|product (notification|certificate))\b|农药|農藥|化妆品|化粧品/i },
  { kind: "llc or corporation", words: /\b(commercial regist(ration|er)|assumed name|doing business as|dba|fictitious (business )?name|foreign (registration|qualification)|company incorporation|llc|corp|corporation|incorporat|formation|articles of organi[sz]ation|statement of information|sos|ltd|limited company|company registration|gmbh|sarl|sas|s\.a\.r\.l|s\.r\.l|ltda|societe|sociedad|societa|sociedade|gesellschaft|handelsregister|registre du commerce|registro mercantil|registro delle imprese|registo comercial)\b|-sos\b|-llc|有限公司|有限责任公司|有限責任公司|公司设立|公司設立|公司登记|公司登記|营业执照|會社設立|会社設立|株式会社|合同会社|法人設立|회사 설립|법인 설립|企业开办|企業開辦|商事登記/i },
  { kind: "sales tax or vat", words: /\b(sales tax|seller'?s permit|cdtfa|sales and use|vat|gst|hst|tva|iva|mwst|umsatzsteuer|ust-id|consumption tax)\b|-cdtfa|(?<!business)-tax\b|增值税|增值稅|消費税|부가가치세/i },
  { kind: "sidewalk or terrace", words: /\b(sidewalk|terrace|terrasse|parklet|outdoor (seating|dining)|al fresco|occupation temporaire|domaine public|sondernutzung|tische und stuhle|dehors|terraza|esplanada)|外摆|露天/i },
  { kind: "food permit", words: /\b(food|health permit|dph|restaurant|retail food|preopening|plan check|denrees|alimentaire|restauration|licencia sanitaria|sanitario|alimentos|alimentar|lebensmittel|gaststatte|alimentare|haccp)|-food|-dph-|plan-check|食品经营|食品經營|食品|飲食店|음식점|식품/i },
  { kind: "regulated establishment", words: /\b(salon|cosmetology|barber|massage|spa|karaoke|entertainment|amusement|hotel|guest ?house|hostel|kennel|pet shop|animal trader|tattoo|nail|beauty|public performance|shows and performance|dance hall|billiard)s?\b|卡拉|娛樂|娱乐|酒店|旅館|旅馆|按摩|美容|理髮|理发/i },
  { kind: "business tax", words: /\b(tax registration|tax identification|taxpayer|trader'?s licen[cs]e|business rates|nif|cuit|identifiant fiscal|numero fiscal|inicio de atividade|steuernummer|business tax|btr|business registration|business license tax|business licen[cs]e|tax certificate|tax receipt|licencia de funcionamiento|alvara de funcionamento|patente comercial|gewerbeanmeldung)\b|business-tax|business-registration|-btr\b|商業登記|商业登记|사업자등록|税务登记|稅務登記|纳税人|納稅人/i },
  { kind: "import or export", words: /\b(importer|import|export(er)?|customs|eori|aduana|douane|zoll|dogana)\b|海关|海關|进出口|進出口|輸入|輸出|통관/i },
  { kind: "employer registration", words: /\b(workers'? comp(ensation)?|employers'? liability|employer|payroll|withholding|unemployment insurance|edd|urssaf|seguridad social|sozialversicherung|previdenza)\b|社会保险|社會保險|社保|労働保険|雇用保険|4대보험/i },
  { kind: "fire safety", words: /\b(fire (alarm|permit|department|safety|code|service|prevention|risk)|proteccion civil|protection civile|sprinkler|securite incendie|bomberos|brandschutz|antincendio)|消防|소방/i },
  { kind: "electrical or equipment", words: /\b(electrical installation|electrical permit|periodic test|elevator|escalator|lift|boiler|pressure vessel|gas installation)\b|电力装置|電力裝置|升降机|升降機|电梯|電梯/i },
  { kind: "environmental", words: /\b(chemical waste|waste producer|waste (carrier|management|licen[cs]e)|air permit|air quality|stormwater|environmental|emissions?|wastewater|hazardous|environnement|ambiental|umwelt)\b|环评|環評|排污|環境|废物|廢物/i },
  { kind: "sign permit", words: /\b(sign(age)?\b(?![-\s]*(in|up|on|out|off|ed)\b)|enseigne|letrero|rotulo|werbeanlage|insegna)|-sign\b|招牌|店招|看板|간판/i },
  { kind: "zoning", words: /\b(zoning|use permit|planning|certificate of use|urbanisme|uso de suelo|nutzungsanderung)|-zoning|规划|規劃|用途地域|용도/i },
  { kind: "certificate of occupancy", words: /\b(certificate of occupancy|occupancy|certificat de conformite|licencia de (primera )?ocupacion|nutzungsgenehmigung)\b|-co\b|使用许可|使用許可|竣工/i },
  { kind: "inspection", words: /\b(inspection|building final|final inspection|inspeccion|abnahme)\b|insp-|-final\b|验收|驗收|検査|점검/i },
  { kind: "building permit", words: /\b(building|tenant improvement|plan review|construction|permis de construire|licencia de obras?|licenca de obra|baugenehmigung|permesso di costruire)\b|-building|-ti\b|plan-review|施工许可|建筑许可|建築許可|建築確認|건축/i },
];

/** Accents off, for the Latin words: société is societe, Gaststätte is gaststatte. */
const plain = (t: string) => t.normalize("NFKD").replace(/\p{M}/gu, "");

export function kindOf(...texts: (string | undefined)[]): string | null {
  const t = texts.filter(Boolean).join(" ");
  if (!t) return null;
  const p = plain(t);
  for (const k of KINDS) if (k.words.test(p) || k.words.test(t)) return k.kind;
  return null;
}

const STOP = new Set("the a an and or of to for in on your you this that with by is are be as at from it its any each page form enter select choose click".split(" "));
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+/gu;
/** A text's words: Latin words of three letters or more without their accents, and Chinese, Japanese and Korean as
 *  pairs of characters (they are written without spaces, so 食品经营许可 shares 食品 with 食品卫生). */
export const words = (t: string): Set<string> => {
  const out = new Set<string>();
  for (const run of t.match(CJK) ?? []) {
    if (run.length === 1) out.add(run);
    for (let i = 0; i + 1 < run.length; i++) out.add(run.slice(i, i + 2));
  }
  for (const w of plain(t.replace(CJK, " ")).toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/)) if (w.length > 2 && !STOP.has(w)) out.add(w);
  return out;
};

function overlap(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n / (a.size + b.size - n);
}

/** A host's country, when its name says one: the two-letter end of a country's own domain (evisa.gov.mz is mz), and
 *  .gov or .us for the United States. A portal on .com or .net says nothing. */
export function countryOf(host: string): string | null {
  const last = host.toLowerCase().split(".").at(-1) ?? "";
  if (last === "gov" || last === "us" || last === "mil") return "us";
  if (/^[a-z]{2}$/.test(last) && !["io", "ai", "co", "me", "tv", "cc", "ly", "fm"].includes(last)) return last;
  return null;
}

export type Do = Step["do"];
const DO_KINDS: Do[] = ["sign_in", "open", "choose", "fill", "upload", "agree", "review", "submit", "pay", "receipt"];

/** One form Odelia has steps for, as kinds of step: from a published guide, a taught playbook or a recorded run. */
export type Outline = { host: string; official: string; name: string; source: "guide" | "taught" | "recorded"; verified: boolean; uses: number; steps: Do[]; notes?: string };

/** The written guides as outlines (their notes help rank them; they never reach the model). */
export function outlinesOf(playbooks: Playbook[]): Outline[] {
  return playbooks.flatMap((p) => Object.entries(p.forms).map(([official, form]) => ({ host: p.host, official, name: p.name, source: "guide" as const,
    verified: !!p.verified, uses: 0, steps: form.steps.map((s) => s.do), notes: form.steps.map((s) => s.note).join(" ") })));
}

/** A row of filer_outlines as an outline. A taught playbook gives its kinds of step as written; a recorded run gives
 *  its actions, read as kinds: the login boxes are signing in, the card's lines are the fee, a box ticked where the page
 *  asks to agree or declare is the declaration, a pressed send is the submit, and every other click only moves between
 *  pages. A recorded run always ended at the agency's confirmation. Anything else in a row is dropped. */
export function outlineOfRow(r: { host?: unknown; official?: unknown; name?: unknown; source?: unknown; verified?: unknown; uses?: unknown; steps?: unknown }): Outline | null {
  const host = typeof r.host === "string" ? r.host.toLowerCase() : "", official = typeof r.official === "string" ? r.official : "";
  if (!/^[a-z0-9.-]{3,253}$/.test(host) || !official || official.length > 120) return null;
  const raw = Array.isArray(r.steps) ? r.steps.slice(0, 400) : [];
  let steps: Do[];
  if (r.source === "taught") steps = raw.filter((s): s is Do => typeof s === "string" && (DO_KINDS as string[]).includes(s));
  else if (r.source === "recorded") {
    steps = [];
    for (const s of raw as { a?: unknown; login?: unknown; card?: unknown; submit?: unknown; agree?: unknown }[]) {
      if (!s || typeof s !== "object") continue;
      const d: Do | null = s.login ? "sign_in" : s.card ? "pay" : s.a === "fill" ? "fill" : s.a === "select" ? "choose" : s.a === "upload" ? "upload"
        : s.a === "check" ? (s.agree ? "agree" : "choose") : s.a === "click" && s.submit ? "submit" : null;
      if (d) steps.push(d);
    }
    if (steps.length) steps.push("receipt");
  } else return null;
  if (!steps.length) return null;
  return { host, official, name: typeof r.name === "string" ? r.name.slice(0, 300) : official, source: r.source, verified: r.verified === true,
    uses: typeof r.uses === "number" && Number.isFinite(r.uses) ? Math.max(0, Math.floor(r.uses)) : 0, steps };
}

export type Want = { official: string; title?: string; form?: string; labels: string[]; host: string };
export type Analog = { host: string; name: string; official: string; kind: string; score: number; source: Outline["source"]; steps: Do[] };

/** The closest form with steps, of the same kind as this filing. null when no form shares its kind. library: the
 *  outlines learned on live portals (filer_outlines), added to the written guides. */
export function nearestForm(want: Want, playbooks: Playbook[], library: Outline[] = []): Analog | null {
  const kind = kindOf(want.official, want.title, want.form);
  if (!kind) return null;
  const mine = words([want.title, want.form, ...want.labels].filter(Boolean).join(" "));
  const host = want.host.toLowerCase(), country = countryOf(host);
  let best: Analog | null = null;
  for (const o of [...outlinesOf(playbooks), ...library]) {
    if (o.host === host && o.official === want.official) continue;   // the form's own steps are its playbook or skill, not an analog
    if (kindOf(o.official, o.name) !== kind) continue;
    // a recorded run is named "<form> on <host>": the host's own words say nothing about the form
    const theirs = words(`${o.name} ${o.notes ?? ""}`);
    for (const w of words(o.host.replace(/\./g, " "))) theirs.delete(w);
    const score = 0.5 + 0.35 * overlap(mine, theirs)
      + (o.host === host ? 0.4 : 0)                                   // another form on the same portal (above any word match): its sign-in, menus and review are this site's
      + (country && countryOf(o.host) === country ? 0.06 : 0)         // the same country's way of asking
      + (o.verified ? 0.03 : 0) + 0.04 * Math.min(o.uses, 20) / 20;  // reviewed, and proven by use
    if (!best || score > best.score) best = { host: o.host, name: o.name, official: o.official, kind, score: Math.round(score * 1000) / 1000, source: o.source, steps: o.steps };
  }
  return best;
}

/** What each kind of step asks, in words that hold on any portal. The analog's own notes name its city, its buttons and
 *  its fee, which are wrong anywhere else, so only the order of these goes to the model. */
const DOES: Record<Do, string> = {
  sign_in: "sign in, or make the business's account",
  open: "open the right application from the portal's menu",
  choose: "choose the kind of application or business type",
  fill: "fill the application's lines from the approved values",
  upload: "upload the approved files the page asks for",
  agree: "a declaration or terms page (the guards decide who ticks it)",
  review: "a review or summary page: compare every line with the approved values before going on",
  submit: "submit",
  pay: "the agency's fee page (it goes to the person, or to Placetta's card with fee authority)",
  receipt: "the confirmation: keep the agency's number and receipt",
};

/** What the model reads: the analog's order of steps, as kinds of step, with nothing taken from the other site. */
export function analogLines(a: Analog): string[] {
  const order: Do[] = [];
  for (const d of a.steps) if (order.at(-1) !== d) order.push(d);   // "fill, fill, fill" is one stretch of filling
  return [
    `Placetta has no steps for this form on this portal yet. Other ${a.kind} filings it has steps for usually go in this order. It is an outline of what such filings ask, never this site's steps: this site's pages, buttons and wording win, skip what isn't here, and call need_person when unsure.`,
    ...order.map((d, i) => `${i + 1}. ${DOES[d]}`),
  ];
}
