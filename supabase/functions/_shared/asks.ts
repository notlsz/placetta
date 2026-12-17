// What an agency's letter asks for, and which of it the workspace already holds (carry.ts re-exports both). Read in code,
// not by a model, because the answer may go to the agency as the business's agent. Two mistakes are guarded against, and
// they pull opposite ways: asking the owner for a paper Odelia already has, and sending the agency the wrong paper or an
// answer with part of the letter left out. Anything in between is `check`: she has a file that fits, and the owner sees
// it on the card before it goes (answerRoute never sends a `check` answer on its own).

type Bi = { en: string; zh: string };
export type ProfileDoc = {
  id: string; name: string; tag?: Bi; path?: string; app?: string;
  /** When it was added, and the checklist line it was uploaded for ("Lease agreement" on "scan 004.pdf"). */
  at?: string; item?: Bi;
  /** Who put it there, and what the mailbox sweep read it as (documents.source, documents.kind). */
  source?: string; kind?: string;
};
export type Profile = {
  business: string;
  facts: { label: Bi; value: Bi }[];
  fields: { label: Bi; value: string }[];
  docs: ProfileDoc[];
  /** Each store's applications, so one store's lease never answers for another's. */
  stores?: string[][];
  /** When the application went in: a "revised" paper is one added since. */
  submitted?: string | null;
};
export type Answer = { ask: string; fact?: { label: string; value: string }; doc?: { name: string; path: string }; /** it fits, but a person looks before it goes */ check?: true };

/* ------------------------------ the kinds of paper ------------------------------ */

// `doc` reads a file's name, its label and its checklist line with every separator turned into a space ("COI_2026.pdf" is
// "coi 2026 pdf"), always between word edges: "coi" is never in "Coin laundry", nor "irs" in "First invoice".
type Kind = { id: string; ask: RegExp; doc: RegExp };
const KINDS: Kind[] = [
  { id: "workers_comp", ask: /\bworker'?s?'? comp(ensation)?\b|工伤/i, doc: /\bworker s? ?comp(ensation)?\b|\bworkers comp(ensation)?\b|工伤/i },
  { id: "haccp", ask: /\bhaccp\b/i, doc: /\bhaccp\b/i },
  { id: "landlord_letter", ask: /\b(landlord|property owner|building owner)('s)?( \w+){0,2} (authori[sz]ation|consent|approval|permission|letter)\b|\bletter( \w+){0,3} (landlord|property owner|building owner)\b|房东/i, doc: /\b(landlord|property owner|owner s?)( \w+)? ?(authori[sz]ation|consent|approval|permission|letter)\b|房东(同意|授权)/i },
  { id: "lease", ask: /\b(sub)?lease\b|\brental agreement\b|\bproof of (occupancy|possession|site control|(the )?right to occupy)\b|\bright to occupy\b|租约|租赁/i, doc: /\b(sub)?lease( agreement)?\b|\brental agreement\b|租约|租赁/i },
  { id: "insurance", ask: /\binsurance\b|\bcoi\b|\bliability (coverage|policy)\b|\bacord\b|保险/i, doc: /\binsurance\b|\bcoi\b|\bacord\b|\bliability (coverage|policy)\b|保险/i },
  { id: "sign_plan", ask: /\bsign(age)? (plans?|drawings?|elevations?|permit|program|details?)\b|招牌/i, doc: /\bsign(age)? (plans?|drawings?|elevations?|permit|program|details?)\b|招牌/i },
  { id: "site_plan", ask: /\b(site|plot) ?plans?\b/i, doc: /\b(site|plot) ?plans?\b|总平面/i },
  { id: "floor_plan", ask: /\bfloor ?plans?\b|\b(kitchen|seating|store|equipment|premises) (layout|plan|diagram)\b|\blayout\b|\b(architectural|scaled) (plans?|drawings?)\b|平面图/i, doc: /\bfloor ?plans?\b|\b(kitchen|seating|store|premises) (layout|plan|diagram)\b|\blayout\b|\barchitectural (plans?|drawings?)\b|平面图/i },
  { id: "menu", ask: /\bmenus?\b|菜单/i, doc: /\bmenus?\b|菜单/i },
  { id: "resale", ask: /\bresale (certificate|permit|license)\b/i, doc: /\bresale\b/i },
  { id: "sellers_permit", ask: /\bseller'?s'? permit\b|\bsales(( and|\/| &) use)? tax (permit|certificate|license|registration)\b|\bcertificate of authority\b|销售许可/i, doc: /\bsellers? (s )?permit\b|\bsales( and)?( use)? tax (permit|certificate|license|registration)\b|\bcertificate of authority\b|销售许可/i },
  { id: "statement_of_information", ask: /\bstatement of information\b/i, doc: /\bstatement of info(rmation)?\b|\bllc 12\b/i },
  { id: "operating_agreement", ask: /\boperating agreement\b/i, doc: /\boperating agreement\b/i },
  { id: "articles", ask: /\barticles\b|\bcertificate of (formation|organi[sz]ation|incorporation)\b|\b(formation|incorporation|organi[sz]ation(al)?) (documents?|papers?|paperwork)\b|公司章程/i, doc: /\barticles of\b|\bcertificate of (formation|organi[sz]ation|incorporation)\b|\b(formation|incorporation|organi[sz]ation) (documents?|papers?)\b|公司章程|成立/i },
  { id: "ein", ask: /\bcp[ -]?575\b|\b147 ?-?c\b|\b(irs|ein|employer identification( number)?|federal tax id(entification)?( number)?)\b.{0,50}\b(letter|notice|confirmation|document(ation)?|form|assignment|proof|verification)\b|\b(letter|notice|confirmation|document(ation)?|proof|verification|copy)\b.{0,60}\b(irs|ein|employer identification|federal tax id)|\b(f?ein|employer identification number|federal tax id( number)?)\b/i, doc: /\bcp ?575\b|\b147 ?c\b|\bein\b|\birs (letter|notice)\b|\bemployer identification\b/i },
  { id: "food_handler", ask: /\bfood handlers?('s)?\b|\bfood worker cards?\b/i, doc: /\bfood handlers?\b|\bfood worker\b/i },
  { id: "food_manager", ask: /\bfood (protection|safety)?( )?managers?\b|\bservsafe\b|\bfood (safety|protection) (manager|certificat\w*)\b|\bmanager('s)? certificat\w*\b|食品(安全|经理)/i, doc: /\bservsafe\b|\bfood (protection |safety )?manager\b|\bfood (safety|protection) (manager|certificat\w*)\b|食品(安全|经理)/i },
  { id: "spec_sheets", ask: /\b(spec(ification)?s?|cut) sheets?\b|\bequipment spec(ification)?s\b/i, doc: /\b(spec(ification)?s?|cut) sheets?\b|\bequipment spec(ification)?s\b/i },
  { id: "equipment", ask: /\bequipment (list|schedule|inventory)\b|\blist of (\w+ )?equipment\b|设备清单/i, doc: /\bequipment (list|schedule|inventory)\b|设备清单/i },
  { id: "hood", ask: /\b(hood|fire suppression|ansul)\b/i, doc: /\b(hood|fire suppression|ansul)\b|消防/i },
  { id: "pest", ask: /\bpest (control|management)\b|\bextermina\w+\b/i, doc: /\bpest (control|management)\b|\bextermina\w+\b/i },
  { id: "grease", ask: /\bgrease (trap|interceptor|hauler|waste)\b/i, doc: /\bgrease (trap|interceptor|hauler|waste)\b/i },
  { id: "backflow", ask: /\bbackflow\b/i, doc: /\bbackflow\b/i },
  { id: "occupancy", ask: /\bcertificate of occupancy\b|\bc ?(of|\/) ?o\b|\boccupancy certificate\b/i, doc: /\bcertificate of occupancy\b|\bc of o\b|\boccupancy (certificate|permit)\b|入住/i },
  { id: "zoning", ask: /\bzoning\b/i, doc: /\bzoning\b|分区/i },
  { id: "business_license", ask: /\bbusiness (license|tax (certificate|receipt|registration))\b|营业执照/i, doc: /\bbusiness (license|tax (certificate|receipt|registration))\b|营业执照/i },
  { id: "liquor", ask: /\b(liquor|alcohol|beverage|abc) licen[cs]e\b/i, doc: /\b(liquor|alcohol|beverage|abc) licen[cs]e\b|酒牌/i },
  { id: "health_permit", ask: /\bhealth (department )?permit\b|\bfood (service|facility|establishment) (permit|license)\b|卫生许可/i, doc: /\bhealth permit\b|\bfood (service|facility|establishment)( establishment)? (permit|license)\b|卫生许可/i },
];
/** What the mailbox sweep read an attachment as, when its name says nothing. */
const SWEPT: Record<string, string> = { ein: "ein", formation: "articles" };
/** A paper about the paper, never the paper itself: the agency's comments on a floor plan, the insurance invoice. */
const ABOUT = /\b(comments?|corrections?|notice|invoice|receipt|quote|bill|template|blank|sample|expired|termination|denied|denial|reminder)\b|收据|发票/i;
/** Papers Odelia wrote or filled: the owner looks before one goes out as the business's own. */
const DRAFTED = /^(drafted|filled|prepared|report|questionnaire|store plan)\b/i;

/* ------------------------------ the kinds of fact ------------------------------ */

const FACTS: { ask: RegExp; label: RegExp }[] = [
  { ask: /\b(seats?|seating capacity|number of seats)\b|座位/i, label: /^(number of )?seats?\b|\bseating capacity\b|座位/i },
  { ask: /\b(square (foot(age)?|feet)|sq\.? ?ft|floor area|size of (the|your) (space|premises|unit|store))\b|面积/i, label: /\bsquare (footage|feet)\b|\bsq\.? ?ft\b|\bfloor area\b|面积/i },
  { ask: /\b(hours of operation|(operating|business|opening) hours|days(\/| and )hours|hours (are you|you (are|will be|plan to be)) open|(your|what) hours|hours you)\b|营业时间/i, label: /\bhours\b|营业时间/i },
  { ask: /\b(number of ([\w/-]+ ){0,2}(employees|staff|workers)|how many ([\w/-]+ ){0,2}(employees|staff|workers)|employee count|headcount|how many people (work|do you employ|are employed))\b|员工人数/i, label: /\b(number of employees|employees|headcount)\b|员工/i },
  { ask: /\b(phone|telephone|contact) number\b|电话/i, label: /\b(tele)?phone\b|电话/i },
];
/** The ask wants paper, so a line from the workspace never answers it. */
const PAPER = /\b(cop(y|ies)|certificates?|certification|letters?|forms?|reports?|proof|evidence|plans?|drawings?|documents?|documentation|agreements?|contracts?|licen[cs]es?|permits?|polic(y|ies)|statements?|lists?|photos?|photographs?|pictures?|records?|receipts?|invoices?|logs?|schedules?|results?|calculations?|application|affidavit)\b/i;

/* ------------------------------ what only a person gives ------------------------------ */

/** What only a person gives, never Odelia from the workspace: a signature, a notary, an identity document or number, a
 *  bank account, or a sworn statement. */
const PERSON = /\b(sign(ed|atures?|ing)?|initial(ed)?|notar\w*|ssn|social security|itin|passport|driver'?s? licen[cs]e|photo id|(government|state)[- ]issued id|id card|identification|date of birth|bank|routing|voided|credit card|card number|fingerprints?|live ?scan|affidavit|sworn|under penalty|w-?9)\b|签名|签字|公证|身份证|护照/i;
// "signed lease", "fully executed lease", "lease signed by both parties": the paper, already signed. The owner sees it.
const SIGNED = /\b(fully[- ]|duly )?(signed|executed|countersigned|notarized)( and (signed|dated|notarized|executed))?,? (?=(and dated )?(copy of |copies of )?(the |your |a )?\w)|\b(signed|executed)( and dated)? by (the |all |both |each )?(\w+ ){0,3}(landlord|tenants?|parties|lessor|lessee|owner)s?\b|\bwith (\w+ ){0,4}signatures?\b/gi;
const TAX_ID = /\b(federal )?(employer|tax) id(entification)?( numbers?)?\b/gi;
/** A newer paper than the one they have. */
const REVISED = /\b(revised|corrected|updated|amended|re-?draw\w*|new|current(ly)?|renewed|unexpired|valid|redlined)\b/i;
/** More than the paper's name: a detail the file has to show. */
const DETAIL = /\b(showing|shows?|that (includes?|states?|lists?|matches)|including|indicat\w+|stating|naming|names|listing|lists|identifying|dated|labell?ed|stamped|legible|complete|all pages|to scale|drawn|minimum|at least|with|additional insured|certificate holder|original|certified)\b/i;
/** The answer on file is what they question. */
const DISPUTED = /\b(correct(ion)?|clarif\w+|explain\w*|explanation|discrepan\w+|does ?n[o']t match|do not match|inconsisten\w+|conflicts?)\b/i;

// what stands in brackets explains the paper named outside them: "seller's permit (resale certificate)"
/** Traditional characters of the Chinese words above, as Simplified: a Taiwan or Hong Kong owner's 租約, 保險, 平面圖 or
 *  營業執照 (a file's name, a label or the agency's own ask) is the same paper as 租约, 保险, 平面图 or 营业执照. Before
 *  2026-12-17 the kinds read Simplified only, so a Traditional name answered nothing and the owner was asked again. */
const T2S: Record<string, string> = { 傷: "伤", 東: "东", 權: "权", 約: "约", 賃: "赁", 險: "险", 總: "总", 圖: "图", 單: "单", 銷: "销", 許: "许", 經: "经", 設: "设", 備: "备", 區: "区", 營: "营", 業: "业", 執: "执", 衛: "卫", 證: "证" };
const simp = (s: string) => s.replace(/[\u3400-\u9fff]/g, (c) => T2S[c] ?? c);
const kindOf = (ask0: string) => { const ask = simp(ask0); const bare = ask.replace(/\([^)]*\)/g, " ").replace(/\b(permit|licen[cs]e|certificate|tax) (application|renewal|fee)s?\b/gi, "$2"); return KINDS.find((k) => k.ask.test(bare)) ?? (FACTS.some((f) => f.ask.test(bare)) ? undefined : KINDS.find((k) => k.ask.test(ask))); };
const UNSIGNED = /\b(not|never|n't|un)[- ]?(been |yet )?(signed|notarized|executed|initialed)\b|\b(missing|need|needs|lacks?|without|requires?) (a |an |the |your |original |\w+'s )*(signatures?|initials)\b/i;
const personal = (ask: string) => UNSIGNED.test(ask) || PERSON.test(ask.replace(SIGN_PAPER, " ").replace(TAX_ID, " ").replace(SIGNED, " "));
const SIGN_PAPER = /\bsign(age)? (plans?|drawings?|elevations?|permit|program|details?)\b/gi;

/* ------------------------------ whose paper, whose number ------------------------------ */

/** Someone other than the business: what the letter asks of them is theirs, never the business's own number or paper. */
const PARTY = /\b(landlords?|property owners?|building owners?|property manage(r|rs|ment)|lessors?|(general |sub-?)?contractors?|architects?|engineers?|(previous|prior|former|last) (tenants?|owners?|occupants?|operators?|business(es)?)|vendors?|suppliers?|haulers?|exterminators?|insurance (agents?|brokers?)|brokers?|registered agents?|emergency contacts?|neighbou?rs?|(landlord|owner) s)\b/gi;
/** A part of the place or the staff: the patio's seats, the kitchen's floor area, the cooks on one shift. */
const PART = /\b(outdoors?|outside|indoors?|inside|patio|sidewalk|terrace|rooftop|garden|courtyard|deck|bar|lounge|kitchen|prep(aration)? area|dining (area|room)|mezzanine|basement|cellar|storage|warehouse|per (shift|floor|day)|each (shift|floor|location|store)|seasonal|weekends?|holidays?|alcohol|liquor|delivery|drive[- ]?thr(u|ough)|after[- ]hours|cell|mobile|fax)\b/gi;
const named = (re: RegExp, ask: string, label: string) => [...ask.matchAll(re)].map((m) => m[0].toLowerCase().replace(/s$/, "")).filter((w) => !label.toLowerCase().includes(w));
/** The paper is named as the other party's: "the contractor's certificate of insurance", "insurance from your contractor". */
const THEIRS = new RegExp(`(${PARTY.source})('s|s'|’s)|\\b(from|of|by) (the |your |a |each |all |any )?(\\w+ )?(${PARTY.source})`, "i");
/** Papers a business holds of its own: another party's of the same kind is never in the workspace. */
const OWN_KINDS = new Set(["insurance", "workers_comp", "business_license", "sellers_permit", "resale", "articles", "operating_agreement", "statement_of_information", "ein", "liquor", "health_permit", "food_handler", "food_manager"]);

/* ------------------------------ reading the letter ------------------------------ */

const ASKING = /\b(please|don't have|do not have|no record of|have [^.]{0,60} ready|provide|submit|send|upload|attach|email|forward|furnish|supply|missing|required?|requires|need(s|ed)?|include|copy of|copies of|proof of|lacks?|not (included|received|attached|provided)|did not (include|receive|find)|have not received|return|complete|sign|clarify|confirm|explain|what (is|are)|how many|let (me|us) know|outstanding|waiting (on|for)|still (need|missing|waiting)|hold(ing)? (up )?for|correct|revise)\b|请(提供|提交|补)/i;
const BULLET = /^(?:(?:[-*•·▪◦‣○●□☐–—]|\[ ?\])\s*|(?:\(?\d{1,2}[.):]|\(?[a-z][.)])\s+)(?=\S)/i;
/** Words that carry no thing of their own: what is left of a sentence without them is what it asks for. */
const EMPTY = new Set(("the a an of for and or to them they through every page pages your you we us our i me my it its this that these those is are was be been being as at by in on if so any all each both no not do does did have has had will would can could may must shall should with from via per before after until within once when while please kindly also still just only then there here up out back again "
  + "provide submit send upload attach email emailed forward furnish supply include included missing required require requires need needs needed return receive received complete completed completion incomplete correct corrections correction respond response reply review reviewed process processing proceed continue finish finalize move hold resubmit resubmittal address reference "
  + "following below above listed requested outstanding additional remaining necessary applicable item items document documents documentation information material materials paperwork attachment attachments thing things application applications permit license file case record number account request letter message thread office department division staff reviewer inspector examiner analyst program unit agency city county state "
  + "day days business calendar date deadline week weeks month today tomorrow monday tuesday wednesday thursday friday january february march april may june july august september october november december pm am end close soon possible earliest convenience asap time "
  + "pdf format portal online website email mail mailed person attention subject line directly electronically separate single one two three four five six seven several few more order able order delay delays avoid prevent assist help thanks thank deemed closed withdrawn void issued issue approve approved approval pending status initial first next step steps ready information what how many know let get got re number "
  + "regarding about concerning against under section code chapter title pursuant sec").split(/\s+/));
const thing = (s: string) => s.toLowerCase().replace(/\b[a-z]*\d[\w\-/.]*/g, " ").replace(/[^a-z' ]+/g, " ").split(/\s+/).map((w) => w.replace(/^'+|'s?$/g, "")).filter((w) => w.length > 1 && !EMPTY.has(w));
const known = (s: string) => !!kindOf(s) || personal(s) || FACTS.some((f) => f.ask.test(s));
/** What happens if nothing comes, who to call, when the office opens: never an ask, unless it names a paper. */
const NOISE = /\b(questions?|office hours|reach (me|us)|call (me|us|our)|contact (me|us|our)|confidential|intended recipient|unsubscribe|do not reply|sincerely|regards|thank(s| you)|failure to|will (be )?(be )?(closed|withdrawn|denied|cancell?ed|deemed|returned|void|expire|abandoned)|(hours|open|available) (are|is|monday|mon)|look forward|feel free|hesitate)\b/i;
const CONSEQUENCE = /\b(failure to|if (we|you) (do(n't| not)|have not|haven't|fail)|or (your|the|this) (application|file|case)\b.{0,40}\b(closed|withdrawn|denied|cancell?ed|deemed|void|returned)|will (be )?(closed|withdrawn|denied|cancell?ed|deemed|void|returned|expire|abandoned))\b.*$/i;
const HAD = /\breceived:$|\b(we|i|our office)( have|'ve)? (now |already )?(received|reviewed|got|accepted|approved)\b|\bthank(s| you)\b.{0,12}\bfor\b|\b(is|are|was|were|looks?|has been|have been) (now )?(fine|good|ok(ay)?|complete|acceptable|approved|accepted|received|all set|on file)\b|\bno (further |other |more |additional )?(action|changes?|documents?|information|comments?|items?) (is |are )?(needed|required|at this time)\b/i;
const TURN = /\b(but|however|except|although|still)\b/i;

/** The letter's own lines: a line wrapped by the mail program joined back to the one it belongs to, and the thread
 *  quoted below the reply left out. */
function lines(text: string): { text: string; item: boolean }[] {
  const out: { text: string; item: boolean; open: boolean }[] = [];
  for (const raw of String(text ?? "").split(/\r?\n/)) {
    const l = raw.trim();
    if (/^(>|on .{4,120} wrote:|-{2,} ?(original|forwarded) message|from: \S|sent: \S|_{5,})/i.test(l)) break;
    // the signature, the footer, and everything under them
    if (/^(sincerely|regards|best|best regards|kind regards|warm regards|respectfully|thanks|thank you|many thanks|cordially)[,.!]?$/i.test(l) || /^(-- ?|confidentiality( notice)?\b.*|notice of confidentiality.*|this (e-?mail|message)\b.{0,60}\b(confidential|intended).*)$/i.test(l)) break;
    if (!l) { if (out.length) out[out.length - 1].open = false; continue; }
    const item = BULLET.test(l), prev = out[out.length - 1];
    const t = item ? l.replace(BULLET, "").trim() : l;
    if (!item && prev?.open && (/^[a-z(,]/.test(l) || raw.length - raw.trimStart().length >= 2 || (prev.text.length >= 45 && !/[.:;?!]$/.test(prev.text)))) { prev.text += " " + l; continue; }
    out.push({ text: t, item, open: true });
  }
  return out;
}

/** "a copy of your lease, the floor plan and a menu" in its parts. A part that names nothing known but hangs on a detail
 *  word stays with the paper it describes ("a lease showing the suite and square footage"); any other is its own ask. */
function parts(whole: string): string[] {
  const out: string[] = [];
  let s = whole.replace(/\b(full|part)-? ?(time)? (and|or|\/) (full|part)-time\b/gi, "full/part-time").replace(/\bdays and hours\b/gi, "days/hours");
  // what comes before the asking is only where things stand: "Your business license renewal is ready, but we need..."
  const turn = /^(.*?),? \b(but|however|yet)\b,? (.*)$/i.exec(s);
  if (turn && ASKING.test(turn[3])) s = turn[3];
  const lead = /^([^,]*\b(is|are|was|has|have|if|once|before|when|after|in order to|to)\b[^,]*),\s*(.*)$/i.exec(s);
  if (lead && !ASKING.test(lead[1]) && ASKING.test(lead[3])) s = lead[3];
  // an item list's own parenthesis describes the item: "(must show the City as additional insured)"
  const bits = s.split(/(\([^)]*\))/).map((x, i) => (i % 2 ? x.replace(/[,;&]|\band\b/gi, (m) => (m.length > 1 ? "plus" : " ")) : x)).join("").split(/\s*[,;]\s*(?:and |as well as |plus |along with )?|\s+(?:and|&|\+|as well as|along with|plus) (?:also )?/i).map((x) => x.trim()).filter(Boolean);
  for (const b of bits) {
    const prev = out[out.length - 1];
    if (prev === undefined) { out.push(b); continue; }
    // "signatures" alone, after "a lease with all pages and"; "if you held one"
    if (/^if\b/i.test(b) || (kindOf(prev) && /^((all|both|the) )?signatures?$/i.test(b))) { out[out.length - 1] = `${prev} and ${b}`; continue; }
    if (!kindOf(b) && !personal(b) && !FACTS.some((f) => f.ask.test(b)) && (DETAIL.test(prev) || DETAIL.test(b) || !thing(b).length || (kindOf(prev) && /^(dated|signed|executed|stamped|sealed|current|legible|complete)\b/i.test(b)))) out[out.length - 1] = `${prev} and ${b}`;
    else if (kindOf(b) && kindOf(b) === kindOf(prev)) out[out.length - 1] = `${prev} and ${b}`;
    else out.push(b);
  }
  return out.filter((b) => known(b) || thing(b).length > 0);
}
const tidy = (s: string) => s.replace(/\s+/g, " ").replace(/^[\s:,\-]+|[\s.;:,]+$/g, "").trim();

/* ------------------------------ looking in the owner's drive first ------------------------------ */

/** What a file of each kind is usually called, as words a drive's name search finds (Google Drive's "name contains" and
 *  Dropbox's search both match whole words from their start). Two at most per kind; the file found must still pass
 *  answerAsks by its own name, so a word that finds too much costs a search, never a wrong paper. */
const DRIVE_WORDS: Record<string, string[]> = {
  workers_comp: ["workers comp"], haccp: ["HACCP"], landlord_letter: ["landlord"], lease: ["lease", "rental agreement"],
  insurance: ["insurance", "COI"], sign_plan: ["sign plan", "signage"], site_plan: ["site plan", "plot plan"], floor_plan: ["floor plan", "layout"],
  menu: ["menu"], resale: ["resale"], sellers_permit: ["seller", "sales tax"], statement_of_information: ["statement of information"],
  operating_agreement: ["operating agreement"], articles: ["articles", "certificate of formation"], ein: ["EIN", "CP575"],
  food_handler: ["food handler"], food_manager: ["ServSafe", "food manager"], spec_sheets: ["spec sheet", "cut sheet"], equipment: ["equipment"],
  hood: ["hood", "fire suppression"], pest: ["pest"], grease: ["grease"], backflow: ["backflow"], occupancy: ["occupancy"], zoning: ["zoning"],
  business_license: ["business license"], liquor: ["liquor license", "ABC license"], health_permit: ["health permit"],
};
/** The same papers as a Chinese-speaking owner names them, Simplified then Traditional where they differ: a Flushing or
 *  Taipei owner's drive holds 租约_法拉盛店.pdf or 營業執照.jpg, which no English word finds. Searched after the English. */
const DRIVE_ZH: Record<string, string[]> = {
  workers_comp: ["工伤", "工傷"], landlord_letter: ["房东", "房東"], lease: ["租约", "租約", "租赁", "租賃"], insurance: ["保险", "保險"],
  sign_plan: ["招牌"], site_plan: ["总平面", "總平面"], floor_plan: ["平面图", "平面圖"], menu: ["菜单", "菜單"], sellers_permit: ["销售许可", "銷售許可"],
  articles: ["公司章程"], food_manager: ["食品安全", "食品经理", "食品經理"], equipment: ["设备清单", "設備清單"], hood: ["消防"], occupancy: ["入住"],
  zoning: ["分区", "分區"], business_license: ["营业执照", "營業執照"], liquor: ["酒牌"], health_permit: ["卫生许可", "衛生許可"],
};
/** The words to look for in the owner's drive, for each missing ask that is a paper of a kind Odelia knows. Not what only
 *  a person can give (a signature, an ID: never in a drive as the answer), and not a paper of no listed kind (its name is
 *  anyone's guess). Each word once, at most `max` in all. */
export function driveQueries(missing: string[], max = 4): string[] {
  const en: string[] = [], zh: string[] = [];
  for (const ask of missing) {
    if (personal(ask)) continue;
    const k = kindOf(ask);
    for (const w of (k && DRIVE_WORDS[k.id]) || []) if (!en.includes(w)) en.push(w);
    for (const w of (k && DRIVE_ZH[k.id]) || []) if (!zh.includes(w)) zh.push(w);
  }
  // the English words within `max`, then each kind's Chinese names: before 2026-12-17 only English was searched, so a
  // paper named in Chinese, the name Odelia's own test reads, was never found and the owner was asked for it
  return [...en.slice(0, max), ...zh.slice(0, max * 2)];
}

/** What the agency asks for, one line each: the list items, and the sentences that ask for something (at most 12). A
 *  lead-in ("Please provide the following:"), a deadline, a thank-you and who to call aren't asks. */
export function asksIn(text: string): string[] {
  const out: string[] = [];
  const ls = lines(text), hasList = ls.filter((l) => l.item).length > 0;
  let section = "";   // "Received:" or "Still needed:" over a list
  for (const l of ls) {
    if (!l.item) section = /:$/.test(l.text) ? l.text : "";
    if (l.item) {
      const table = /\.{3,}|\t| {3,}/.test(l.text);
      if (!table && HAD.test(section) && !TURN.test(section) && !ASKING.test(section.replace(HAD, " "))) continue;
      // "Menu .......... yes": a table of what came in and what didn't
      const row = /^(.*?)\s*(?:\.{3,}|\t|:| - | {3,})\s*(yes|no|received|missing|ok|complete|incomplete|on file|not received|needed|n\/a)\.?$/i.exec(l.text);
      if (row && /^(yes|received|ok|complete|on file|n\/a)$/i.test(row[2])) continue;
      const t = tidy(row ? row[1] : l.text);
      // an item is an ask by being in the list, unless it only says when and where ("Mail to the address above")
      if (!t || (HAD.test(t) && !TURN.test(t))) continue;
      if (known(t) || (thing(t).length && !NOISE.test(t))) out.push(...(parts(t).length > 1 && parts(t).every(known) ? parts(t) : [t]));
      continue;
    }
    for (const s0 of l.text.replace(/^(hi|hello|hey|dear|good (morning|afternoon|evening|day)|greetings|to whom it may concern)\b[^,:.!]{0,40}[,:.!]\s*/i, "").split(/(?<=[.?!])\s+(?=["'(A-Z一-鿿])/)) {
      let s = s0.replace(CONSEQUENCE, " ");
      if (HAD.test(s)) { const t = TURN.exec(s); if (!t) continue; s = s.slice(t.index); }
      if (NOISE.test(s) && !known(s)) continue;
      if (/^(if|for) .{0,40}\bquestions?\b/i.test(s.trim()) || (!s.trim() && s0)) continue;
      if (!ASKING.test(s)) continue;
      const colon = /:\s+(\S.*)$/.exec(s);
      const body = tidy((colon && known(colon[1]) ? colon[1] : s).replace(/^.*?\b(please|kindly)\b/i, (m) => (known(m) ? m : "")));
      if (!body) continue;
      // over a list, the sentence above it only introduces it
      if (hasList && /:$/.test(s.trim()) && !known(s)) continue;
      if (!known(body) && !thing(body).length) continue;
      out.push(...parts(body).map(tidy));
    }
  }
  // the same paper named twice (the opening line, then the list) is asked for once
  const seen = new Set<string>(), kept: string[] = [];
  for (const a of out.map((x) => x.slice(0, 300)).filter(Boolean)) {
    const key = a.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(a);
  }
  return kept.slice(0, 12);
}

/** The letter names a paper, or puts a question, that asksIn took for something else. An answer built from its asks might
 *  leave that out, so Odelia reads the letter before anything goes (carry_run.ts). */
export function namesMore(text: string, asks: string[]): boolean {
  const taken = new Set(asks.flatMap((a) => KINDS.filter((k) => k.ask.test(a)).map((k) => k.id)));
  for (const l of lines(text)) for (const s of l.text.split(/(?<=[.?!])\s+/)) {
    if (HAD.test(s) && !TURN.test(s)) continue;
    const k = kindOf(s);
    if (k && !taken.has(k.id)) return true;
    if (/\?\s*$/.test(s) && !NOISE.test(s) && !asks.some((a) => tidy(s).includes(a) || a.includes(tidy(s).slice(0, 40))) && !KINDS.some((x) => x.ask.test(s))) return true;
  }
  return false;
}

/* ------------------------------ answering it ------------------------------ */

/** Separators as spaces; "FloorPlan.pdf" also reads as "Floor Plan" while "ServSafe" stays a word. */
const spaced = (s: string | undefined) => String(s ?? "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const plain = (s: string | undefined) => { const a = spaced(s), b = a.replace(/([a-z])([A-Z])/g, "$1 $2"); return a === b ? a : `${a} ${b}`; };
const STOP = new Set(["the", "a", "an", "of", "for", "and", "or", "to", "your", "business", "number", "name", "please", "provide", "with", "in", "on", "is", "are", "copy", "current"]);
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter((w) => w.length > 1 && !STOP.has(w));

/** The stored paper of this kind for this application: its own first, then its store's, then one tied to no store.
 *  Another store's never counts. Newest first; two that fit equally well, or one only a label vouches for, is `check`. */
function paper(kind: Kind, p: Profile, appId: string | undefined, since: string | null): { doc: ProfileDoc; check: boolean } | null {
  const mine = (p.stores ?? []).find((s) => !!appId && s.includes(appId)) ?? [];
  const rank = (d: ProfileDoc) => (d.app && d.app === appId ? 0 : d.app && mine.includes(d.app) ? 1 : !d.app || !(p.stores ?? []).some((s) => s.includes(d.app!)) ? 2 : 9);
  const fits = p.docs.filter((d) => d.path).map((d) => {
    const name = plain(d.name), label = [d.tag?.en, d.tag?.zh, d.item?.en, d.item?.zh].map(plain);
    const byName = kind.doc.test(simp(name)), by = byName || label.some((x) => x && kind.doc.test(simp(x))) || (!!d.kind && SWEPT[d.kind] === kind.id);
    return { d, byName, ok: by && !ABOUT.test(name) && !(d.source === "agency" && !byName && !d.kind), r: rank(d) };
  }).filter((x) => x.ok && x.r < 9 && (!since || (x.d.at ?? "") > since)).sort((a, b) => a.r - b.r || (b.d.at ?? "").localeCompare(a.d.at ?? ""));
  const best = fits[0];
  if (!best) return null;
  const rivals = fits.filter((x) => x !== best && x.r === best.r && plain(x.d.name).toLowerCase() !== plain(best.d.name).toLowerCase());
  return { doc: best.d, check: rivals.length > 0 || !best.byName || DRAFTED.test(best.d.tag?.en ?? "") || /\b(application|draft|request)\b/i.test(plain(best.d.name)) };
}

/** Each ask answered from the workspace where it holds the answer: a paper of the kind asked for, or a fact or a filled
 *  line the ask names. What only a person can give, or what the workspace doesn't hold, is missing. `unread` is the part
 *  of missing that names nothing known here (a paper of an unlisted kind, a sentence that may not be an ask at all): the
 *  owner isn't asked about it until Odelia has read the letter herself. */
export function answerAsks(asks: string[], p: Profile, appId?: string): { answers: Answer[]; missing: string[]; unread: string[] } {
  const answers: Answer[] = [], missing: string[] = [];
  for (const ask of asks) {
    if (personal(ask)) { missing.push(ask); continue; }
    const kind = kindOf(ask);
    if (kind) {
      // "revised": the one they have is what they sent back, so only one added since it went in counts
      const revised = /\b(revised|corrected|updated|amended|redlined|renewed)\b/i.test(ask) || DISPUTED.test(ask);
      if (kind.id === "ein" && !revised && !PAPER.test(ask.replace(/\bcop(y|ies)\b/gi, " "))) {
        // the number itself is enough: from the letter when it's here, else the line on file, which the owner sees first
        const n = [...p.facts.map((f) => ({ label: f.label.en, value: f.value.en })), ...p.fields.map((f) => ({ label: f.label.en, value: f.value }))].find((f) => /\b(ein|employer identification)\b/i.test(f.label) && /^\d{2}-?\d{7}$/.test(f.value.trim()));
        if (n && !paper(kind, p, appId, null) && !named(PARTY, ask, n.label).length) { answers.push({ ask, fact: { label: n.label, value: n.value.trim() }, check: true }); continue; }
      }
      // "a copy of the lease or the property owner's authorization": either will do
      const either = /\bor\b/i.test(ask) ? KINDS.filter((k) => k !== kind && k.ask.test(ask)) : [];
      const hit = revised && !p.submitted ? null : [kind, ...either].map((k) => paper(k, p, appId, revised ? p.submitted! : null)).find(Boolean) ?? null;
      if (!hit) { missing.push(ask); continue; }
      const signed = ask.replace(SIGNED, "") !== ask;
      // "the contractor's certificate of insurance": the business's own is the wrong paper, unless the file says it's theirs
      const theirs = OWN_KINDS.has(kind.id) && THEIRS.test(ask) && named(PARTY, ask, plain(hit.doc.name)).length > 0;
      answers.push({ ask, doc: { name: hit.doc.name, path: hit.doc.path! }, ...(hit.check || signed || theirs || REVISED.test(ask) || DETAIL.test(ask) ? { check: true as const } : {}) });
      continue;
    }
    if (PAPER.test(ask)) {
      // a paper of no listed kind: one whose own label the ask names in full ("pest control contract")
      const w = new Set(words(ask));
      const doc = p.docs.find((d) => d.path && [spaced(d.name).replace(/ \w{2,5}$/, ""), plain(d.item?.en)].some((l) => { const x = words(l).filter((y) => !/^\d+$/.test(y)); return x.length > 1 && x.every((y) => w.has(y)); }) && !ABOUT.test(plain(d.name)));
      if (doc) answers.push({ ask, doc: { name: doc.name, path: doc.path! }, check: true }); else missing.push(ask);
      continue;
    }
    const w = new Set(words(ask)), fk = FACTS.find((f) => f.ask.test(ask));
    const fits = (label: string) => { const l = words(label); return (!!fk && fk.label.test(label)) || (l.length > 0 && l.every((x) => w.has(x)) && l.length * 2 >= w.size); };
    const hit = [...p.facts.map((f) => ({ label: f.label.en, value: f.value.en })), ...p.fields.map((f) => ({ label: f.label.en, value: f.value }))].find((f) => fits(f.label) && f.value.trim());
    // the landlord's phone is never the business's: what another party's line says only they (or the owner) can give
    if (!hit || DISPUTED.test(ask) || named(PARTY, ask, hit.label).length) { missing.push(ask); continue; }
    // the patio's seats or the kitchen's floor area may not be the whole place's: a person looks before it goes
    answers.push({ ask, fact: { label: hit.label, value: hit.value.trim() }, ...(named(PART, ask, hit.label).length ? { check: true as const } : {}) });
  }
  return { answers, missing, unread: missing.filter((m) => !known(m)) };
}
