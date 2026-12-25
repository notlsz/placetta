/* The sweeper's judgment, pure: given a rule Placetta keeps (a form's proof quote and the page it was read from, a
   destination's source page, a published fee) and what that page says today, what's wrong, how bad, and whether a fix
   is safe to propose without a person. Copied from Vanta's continuous monitoring (each control is an automated test
   run on a schedule, failing tests carry remediation guidance, an owner and a due date: vanta.com/resources/
   help-center-articles-for-tests) and Stripe's degradation alerts (a dip alerts only when it holds, routed by urgency:
   stripe.com/blog/using-ml-to-detect-and-respond-to-performance-degradations-in-slices-of-stripe-payments): an
   unreachable page is never read as a changed rule, and a finding is opened once per kind and source.

   Safe to fix on its own, as a proposal a person merges: a fee whose new amount is the only fee-like amount on the
   form's own cited page. Everything else goes to staff with a repro and a proposed fix. Nothing here changes what a
   customer sees or files anything. */

export type Severity = "high" | "medium" | "low";
export type FindingKind = "drift" | "unreachable" | "stale" | "fee" | "grader" | "edge";
export type Finding = {
  kind: FindingKind; severity: Severity; source: string; subject: string;
  /** what happened and how to see it again */
  repro: string;
  /** what to change, for staff to approve */
  fix: string;
  /** a fix that is safe to propose as a code change on its own */
  safe?: { file: "registry"; form: string; field: "fee"; from: number | null; to: number; cite: string };
};
/** noted: the registry explains the fee (a note), so a different amount on the page is never a fix to make unread.
 *  browser: the proof log (scripts/eval/proof-log.json) last saw the sentence in a browser or by WebFetch, because a
 *  plain reader gets the page without it; checked is then that day. */
export type Proofed = { id: string; url: string; quote: string; checked: string; fee?: number | null; noted?: boolean; browser?: boolean; reread?: string };
/** url: the address the read ended on, when the reader followed a redirect there. */
export type Page = { status: number; text: string; url?: string };

const ENTITIES: Record<string, string> = { ndash: "-", mdash: "-", minus: "-", hellip: "...", sect: "§", para: "¶", euro: "€", pound: "£", cent: "¢", copy: "©", reg: "®", trade: "™", deg: "°", middot: "·", bull: "•", laquo: "«", raquo: "»", lt: "<", gt: ">", sbquo: "'", bdquo: "\"", prime: "'", times: "×", frac12: "½", shy: "", zwnj: "", zwj: "", ensp: " ", emsp: " ", thinsp: " ",
  aacute: "á", eacute: "é", iacute: "í", oacute: "ó", uacute: "ú", yacute: "ý", agrave: "à", egrave: "è", igrave: "ì", ograve: "ò", ugrave: "ù", acirc: "â", ecirc: "ê", icirc: "î", ocirc: "ô", ucirc: "û", auml: "ä", euml: "ë", iuml: "ï", ouml: "ö", uuml: "ü", aring: "å", atilde: "ã", otilde: "õ", ntilde: "ñ", ccedil: "ç", szlig: "ß", oslash: "ø", aelig: "æ", oelig: "œ",
  Aacute: "Á", Eacute: "É", Iacute: "Í", Oacute: "Ó", Uacute: "Ú", Agrave: "À", Egrave: "È", Acirc: "Â", Ecirc: "Ê", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", Aring: "Å", Ntilde: "Ñ", Ccedil: "Ç", Oslash: "Ø" };
/** A text down to its letters, digits and dollar signs, accents off: what is left when two renderings of one sentence
 *  differ only in punctuation, spacing or how a letter was encoded. */
export const squeeze = (s: string) => pageWords(s).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}$]+/gu, "");
/** The words of a page as people read them: tags out, entities decoded, spaces and quotes made plain. */
export function pageWords(html: string): string {
  return String(html ?? "")
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/&quot;|&#34;/g, "\"").replace(/&#39;|&apos;|&rsquo;|&lsquo;/g, "'").replace(/&ldquo;|&rdquo;/g, "\"")
    // every other entity a page may write a letter or a dash as: &#8211; &#x2013; &ndash; &eacute; &auml; &sect;
    .replace(/&#x([0-9a-f]{1,6});/gi, (_m, h: string) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d{1,7});/g, (_m, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n: string) => ENTITIES[n] ?? ENTITIES[n.toLowerCase()] ?? m)
    .replace(/[\u00a0\u2007\u202f]/g, " ").replace(/[\u00ad\u200b\u200c\u200d\ufeff]/g, "")
    .replace(/[‘’‚′]/g, "'").replace(/[“”„″]/g, "\"").replace(/[‐‑‒–—−]/g, "-")
    .replace(/\s+/g, " ").trim().toLowerCase();
}
const norm = (s: string) => pageWords(s).replace(/[.,;:]+$/, "");
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);

/** Dollar amounts within a few words of "fee", as the page prints them. */
export function feesOnPage(text: string): number[] {
  const t = pageWords(text), out = new Set<number>();
  for (const m of t.matchAll(/fee[^$.]{0,60}\$\s?([\d,]+(?:\.\d{2})?)|\$\s?([\d,]+(?:\.\d{2})?)[^$.]{0,40}fee/g)) {
    const n = Number((m[1] ?? m[2]).replace(/,/g, ""));
    if (Number.isFinite(n) && n > 0 && n < 100000) out.add(n);
  }
  return [...out];
}

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** A whole number of dollars as statutes write it: "twenty", "one hundred fifty", "two hundred and five". */
export function dollarsInWords(n: number): string[] {
  if (!Number.isInteger(n) || n <= 0 || n >= 10000) return [];
  const under100 = (x: number) => x < 20 ? ONES[x] : TENS[Math.floor(x / 10)] + (x % 10 ? "-" + ONES[x % 10] : "");
  const th = Math.floor(n / 1000), h = Math.floor((n % 1000) / 100), r = n % 100;
  const head = [th ? `${ONES[th]} thousand` : "", h ? `${ONES[h]} hundred` : ""].filter(Boolean).join(" ");
  const forms = r ? [[head, under100(r)].filter(Boolean).join(" "), ...(head ? [`${head} and ${under100(r)}`] : [])] : [head];
  return [...new Set(forms.flatMap(f => [f, f.replace(/-/g, " ")]))].map(f => `${f} dollars`);
}
/** Does the page still hold this fee? As an amount anywhere on it, in words (a statute's "twenty dollars"), or as two
 *  of its amounts added (a $35 filing fee and $35 for the agent; $24 and a $0.60 card fee; $185 and $20 to file
 *  online). Each of these read as "the fee changed" for 39 nights (docs/LESSONS.md, 2026-12-01). */
export function holdsFee(fee: number, text: string): boolean {
  const words = pageWords(text);
  const amounts = [...new Set([...words.matchAll(/\$\s?([\d,]+(?:\.\d{1,2})?)/g)].map(m => Number(m[1].replace(/,/g, ""))).filter(n => Number.isFinite(n) && n > 0))];
  if (amounts.includes(fee)) return true;
  if (dollarsInWords(fee).some(w => words.includes(w))) return true;
  const cents = Math.round(fee * 100), set = new Set(amounts.map(a => Math.round(a * 100)));
  return amounts.length <= 600 && amounts.some(a => { const rest = cents - Math.round(a * 100); return rest > 0 && set.has(rest); });
}

/** A site's own "not found" page answered with 200: "404 Error", "Page not found", "The page you're looking for may
 *  have moved" (the Texas Secretary of State's whole old site, 2026-12-03). Short, and it says so where a page names
 *  itself, so a real page about Form 404 or a (404) phone number is still read. The same rule as not_found in
 *  scripts/eval/proof-read.py: the two readers judge the same pages. */
const NOT_FOUND = /(?:^|[^\w$.])404(?!\w)[^.]{0,40}(?:error|not found|ข้อผิดพลาด)|(?:error|not found)[^.]{0,40}(?<![\w$.])404(?!\w)|page not found|page (?:you(?:'re| are| were)? (?:looking for|requested|trying to reach) )?(?:may have |has |was |could |can)?(?:moved|been moved|been removed|not be found|n[o']t be found|no longer exists?)/i;
export function notFoundPage(html: string): boolean {
  const t = pageWords(html);
  return t.length < 6000 && (NOT_FOUND.test(t.slice(0, 300)) || NOT_FOUND.test(t.length > 3500 ? t.slice(-3500) : t));
}

/** A site that refuses a link straight to one of its pages and answers with a short notice to start from its home page
 *  (Japan's law translation site, every page of it, from 2026-12-06: "To access the intended page, please start from
 *  the Home page."), or that the session ran out. The sentence wasn't read, which is not the rule changing. The same rule
 *  as GATE in scripts/eval/proof-read.py: the two readers judge the same pages. */
const GATE = /start (?:again )?from the (?:home|top|main) ?page|(?:go|return|proceed) to the (?:home|top|main) ?page (?:first|to (?:access|continue))|(?:session|link) (?:has )?(?:expired|timed out)|direct (?:links?|access) (?:to this page )?(?:is|are) not (?:allowed|permitted)|トップページから|ホームページから/i;
export function gatePage(html: string): boolean {
  const t = pageWords(html);
  return t.length < 3000 && GATE.test(t);
}

/** A site answering 200 with its own notice that it is down: a maintenance stand-in in the site's language (French
 *  customs' "Portail de secours", Poland's "Prace serwisowe"), or an agency that took its systems offline (Mississippi's
 *  MDES after an attack, from 2026-12-15: "MDES Services are Offline", on every address of its site). The sentence
 *  wasn't read, which is not the rule changing: read as drift, the Mississippi notice failed the nightly two nights
 *  running. Short pages only, so a real page that mentions maintenance is still read. The same words as WALL's stand-ins
 *  in scripts/eval/proof-read.py: the two readers judge the same pages. */
const DOWN = /portail de secours|temporarily (?:unavailable|offline|out of service)|(?:under|down for|en cours de) maintenance|maintenance is scheduled|scheduled (?:system |site )?maintenance|\u0e1b\u0e34\u0e14\u0e1b\u0e23\u0e31\u0e1a\u0e1b\u0e23\u0e38\u0e07|(?:services?|systems?|website|site|portal) (?:is|are) (?:currently |temporarily )?offline|(?:taken|took|brought) [^.]{0,80}offline|unavailable until further notice|prac(?:e|ami|ach) serwisow|przerw(?:a|y|ie|\u0119) (?:serwisow|techniczn|konserwacyjn)|(?:czasowo|tymczasowo|b\u0119dzie|jest) niedost\u0119pn|wartungsarbeiten|vor\u00fcbergehend nicht (?:verf\u00fcgbar|erreichbar)|temporairement indisponible|(?:en|em|in) (?:mantenimiento|manuten\u00e7\u00e3o|manutenzione)|temporalmente (?:no disponible|fuera de servicio)|temporariamente indispon\u00edvel|temporaneamente non disponibile|tijdelijk niet beschikbaar|\u30e1\u30f3\u30c6\u30ca\u30f3\u30b9\u4e2d|\u7cfb\u7edf\u7ef4\u62a4|\u7cfb\u7d71\u7dad\u8b77|\u7f51\u7ad9\u7ef4\u62a4|\uc810\uac80 ?\uc911|bak\u0131m \u00e7al\u0131\u015fmas\u0131/i;
export function downPage(html: string): boolean {
  const t = pageWords(html);
  return t.length < 6000 && DOWN.test(t);
}

/** A link to one of a site's pages that ended on the site's home page: the page was not read. Poland's Biznes.gov.pl
 *  sent every address to its home page for a night's service break (2026-12-16, "Przerwa serwisowa ... W związku z pracami
 *  serwisowymi ... portal będzie niedostępny"), in words DOWN did not hold, the third notice in a week that a list of
 *  words missed; where the read ended does not depend on the words. A home page or a language's root asked for itself
 *  is a page like any other. The same rule as sent_home in scripts/eval/proof-read.py. */
const HOME = /^\/?(?:[a-z]{2}(?:-[a-z]{2})?\/?)?(?:(?:index|home|default)(?:\.\w+)?)?$/i;
export function sentHome(asked: string, landed?: string): boolean {
  if (!landed) return false;
  try {
    const a = new URL(asked), l = new URL(landed), host = (h: string) => h.toLowerCase().replace(/^www\./, "");
    return sameSite(host(a.hostname), host(l.hostname)) && HOME.test(l.pathname) && !HOME.test(a.pathname);
  } catch { return false; }
}
/** One site under two names: the same host, a host and one name under it, or two names under one parent that is a
 *  site's own (thaiembassy.org) and not a country's shelf (gov.uk, go.th). Thailand's foreign ministry sent every
 *  embassy's page (hochiminh.thaiembassy.org/...) to maintenance-page.thaiembassy.org/ for a night on 2026-12-25. */
const SHELF = /^(?:gov|govt|go|gob|gouv|gv|co|com|org|or|ac|edu|net|ne|nic|mil|state)\.[a-z]{2}$/;
function sameSite(a: string, l: string): boolean {
  const up = (h: string) => h.split(".").slice(1).join("."), own = (h: string) => h.split(".").length >= 2 && !SHELF.test(h);
  return a === l || (own(a) && up(l) === a) || (own(l) && up(a) === l) || (own(up(a)) && up(a) === up(l));
}

/** The proof log's verdict on each sentence (scripts/eval/proof-log.json, npm run proof:read): one it last saw only in a
 *  browser or by WebFetch, because a plain reader gets the page without it, is marked browser and judged by that day
 *  (the earlier of it and the proof's own), so sweepFinding never reads it as changed and flags it before it lapses.
 *  One the re-read's own reader (curl) found carries that day as reread: when this reader gets only a page drawn by
 *  script there, the two readers were served differently, and the sentence is judged by the re-read's day. */
export function browserSeen(log: { read: string; quote: string; checked: string; method?: string; found?: boolean }[]): (p: Proofed) => Proofed {
  const seen = new Map<string, string>(), reread = new Map<string, string>();
  const latest = (m: Map<string, string>, k: string, d: string) => { if (d > (m.get(k) ?? "")) m.set(k, d); };
  for (const e of log) if (e.found && /^(browser|webfetch)$/.test(e.method ?? "")) latest(seen, `${e.read}\n${e.quote}`, e.checked);
  else if (e.found && e.method === "curl") latest(reread, `${e.read}\n${e.quote}`, e.checked);
  return p => {
    const k = `${p.url}\n${p.quote}`, d = seen.get(k), r = reread.get(k);
    const q = d ? { ...p, browser: true, checked: d < p.checked ? d : p.checked } : p;
    return r ? { ...q, reread: r } : q;
  };
}

/** One rule against its page today. null: it holds, and was read recently enough. */
export function sweepFinding(p: Proofed, page: Page, today: string, staleDays = 90): Finding | null {
  // a page that blocks robots (an "Access Denied" or a challenge) is unreachable, never a changed rule
  // (a firewall's own page too: "This page can't be displayed ... The incident ID is: N/A." stood where Hong Kong's MPF
  // page is on 2026-12-24, answered 200, and was read as the sentence gone; the re-read's WALL already knew it)
  const blocked = /access denied|request rejected|attention required|verify you are (a )?human|are you a robot|captcha|incident id|this page can(?:'|&#39;|&rsquo;|\u2019)?t be displayed/i.test(page.text.slice(0, 3000)) && page.text.length < 20000;
  // a sentence only a browser can read (the page refuses this reader) stops being stated staleDays after it was last
  // seen: three weeks before that, the nightly issue asks a person to read it again, so it never lapses unnoticed
  const age = daysBetween(p.checked, today), lapses = staleDays - age;
  if ((!(page.status >= 200 && page.status < 300) || !page.text.trim() || blocked) && age >= staleDays - 21)
    return { kind: "unreachable", severity: "medium", source: p.url, subject: p.id, repro: `GET ${p.url} answered ${page.status || "nothing"} on ${today}, and the sentence was last seen ${p.checked}: ${lapses > 0 ? `it stops being stated in ${lapses} days` : "it is no longer stated"}.`,
      fix: `Open ${p.url} in a browser; if the sentence is still there, set its day in BROWSER_SEEN (scripts/eval/proof-read.py) and run npm run proof:read. If it moved, point the proof at the new page.` };
  if (!(page.status >= 200 && page.status < 300) || !page.text.trim() || blocked)
    return { kind: "unreachable", severity: "low", source: p.url, subject: p.id, repro: `GET ${p.url} answered ${page.status || "nothing"} on ${today}.`,
      fix: "Nothing changes: the page is re-read on the next sweep. Two sweeps in a row unreachable: check whether the agency moved the page." };
  const words = pageWords(page.text), quote = norm(p.quote);
  // the agency took the page down or moved it and its site answers 200 with its own "not found" page: the sentence was
  // not read today, which is not the rule changing. Medium, so the nightly issue sends someone to find the new address.
  if (quote && !words.includes(quote) && notFoundPage(page.text))
    return { kind: "unreachable", severity: "medium", source: p.url, subject: p.id, repro: `GET ${p.url} answered with the site's own "not found" page on ${today}; the sentence was last seen ${p.checked}${lapses > 0 ? ` and stops being stated in ${lapses} days` : " and is no longer stated"}.`,
      fix: `Find where the agency moved ${p.url} (its site map, its search, its document library), read the sentence there and point ${p.id}'s proof, links and filing route at the new address. If the agency no longer says it anywhere, let the rule stop being stated.` };
  // the site says it is down (maintenance, or its systems taken offline): nothing was read today. Quiet while the
  // sentence is fresh, and a person is sent three weeks before it lapses, since an outage "until further notice" can
  // outlast the 90 days.
  if (quote && !words.includes(quote) && downPage(page.text))
    return { kind: "unreachable", severity: age >= staleDays - 21 ? "medium" : "low", source: p.url, subject: p.id, repro: `GET ${p.url} answered with the site's own notice that it is down on ${today}; the sentence was last seen ${p.checked}${lapses > 0 ? ` and stops being stated in ${lapses} days` : " and is no longer stated"}.`,
      fix: age >= staleDays - 21 ? `The agency's site has been down since before the sentence aged. Read the rule on another official page (the statute, the agency's parent department) and point ${p.id}'s proof there, or let it stop being stated; and check whether ${p.id} can still be filed while the site is down.` : "Nothing changes: the page is re-read on the next sweep. While the notice stands, the agency's online filing may be down too." };
  // the site sent the link to its home page (a break in service in words DOWN doesn't hold, or a page taken away):
  // the page was not read, and anyone who follows Placetta's link lands there too, so a person looks now (medium)
  if (quote && !words.includes(quote) && sentHome(p.url, page.url))
    return { kind: "unreachable", severity: "medium", source: p.url, subject: p.id, repro: `GET ${p.url} ended on the site's home page (${page.url}) on ${today}: the page itself was not read, and the sentence was last seen ${p.checked}${lapses > 0 ? ` (it stops being stated in ${lapses} days)` : " (it is no longer stated)"}.`,
      fix: `Open ${p.url}: if the site is having a break in service, nothing changes and the page is re-read on the next sweep (add the notice's words to DOWN in src/qa/sweep.ts and WALL in scripts/eval/proof-read.py). If the agency took the page away, find where the rule is stated now and point ${p.id}'s proof and link there, or let it stop being stated.` };
  // the site sends a link from outside to a notice: anyone who follows Placetta's link meets it too, so a person re-points
  // the proof and the link now (medium), whatever the sentence's age. Read as drift, three Japanese visa rules failed the
  // nightly on 2026-12-06 (docs/LESSONS.md).
  if (quote && !words.includes(quote) && gatePage(page.text))
    return { kind: "unreachable", severity: "medium", source: p.url, subject: p.id, repro: `GET ${p.url} answered with a notice to start from the site's home page on ${today}: the site refuses links straight to its pages, and the sentence was last seen ${p.checked}${lapses > 0 ? ` (it stops being stated in ${lapses} days)` : " (it is no longer stated)"}.`,
      fix: `Anyone who follows the link Placetta shows meets the same notice. Point ${p.id}'s proof and link at an official page that opens directly and states the rule in its HTML; if there is none, set its day in BROWSER_SEEN (scripts/eval/proof-read.py) after reading it in a browser.` };
  if (quote && !words.includes(quote)) {
    // a quote cut off mid-sentence still holds when its first two thirds are there
    const head = quote.slice(0, Math.max(30, Math.floor(quote.length * 2 / 3)));
    // the same sentence punctuated, spaced or encoded another way is still the sentence
    const tight = squeeze(page.text), q = squeeze(p.quote);
    if (!words.includes(head) && !(q.length >= 20 && tight.includes(q.slice(0, Math.max(20, Math.floor(q.length * 2 / 3)))))) {
      // a sentence the proof log saw only in a browser, on a page that draws itself by script: this reader never sees it,
      // however long the page, so its absence here is not a change. Like a page that refuses this reader, it is flagged
      // three weeks before it lapses. (Read as drift, Guangdong's portal turned the nightly red on 2026-12-08.)
      if (p.browser && /<script[\s>]/i.test(page.text)) return age < staleDays - 21 ? null : { kind: "unreachable", severity: "medium", source: p.url, subject: p.id,
        repro: `${p.url} draws the sentence by script, and a browser last saw it ${p.checked}: ${lapses > 0 ? `it stops being stated in ${lapses} days` : "it is no longer stated"}.`,
        fix: `Open ${p.url} in a browser; if the sentence is still there, set its day in BROWSER_SEEN (scripts/eval/proof-read.py) and run npm run proof:read. If it moved, point the proof at the new page.` };
      // a page that hands a plain reader almost nothing and carries scripts draws itself in the browser: it can't be
      // judged from here, so it is unreachable, not changed. Medium, so the nightly issue lists it for a person to open.
      // (A short page with no script that no longer says it, "The program has ended.", is a changed rule.)
      // The re-read's own reader found the sentence there when this one got only the script (Sweden's company registry
      // and Indiana's code PDF, each night from 2026-12-02): the two readers are served differently, so the sentence is
      // judged by the re-read's day, like a browser's: quiet, and flagged three weeks before it lapses.
      const rereadAge = p.reread && p.reread <= today ? daysBetween(p.reread, today) : Infinity;
      if (words.length < 1200 && /<script[\s>]/i.test(page.text) && rereadAge < staleDays - 21) return null;
      if (words.length < 1200 && /<script[\s>]/i.test(page.text)) return { kind: "unreachable", severity: "medium", source: p.url, subject: p.id, repro: `GET ${p.url} gave ${words.length} characters of words on ${today}: the page draws itself by script.${p.reread ? ` The re-read last found the sentence ${p.reread}: ${staleDays - daysBetween(p.reread, today) > 0 ? `it stops being stated in ${staleDays - daysBetween(p.reread, today)} days` : "it is no longer stated"}.` : ""}`,
        fix: "Read it in a browser. If a plain reader will never see it, point the proof at a page that states the rule in its HTML." };
      else return { kind: "drift", severity: "high", source: p.url, subject: p.id,
        repro: `The words Placetta quotes for ${p.id} ("${p.quote.slice(0, 120)}") are not on ${p.url} as read ${today}.`,
        fix: `Re-read ${p.url}: if the requirement changed, update ${p.id} in the registry (form, fee, time, lines) with a new quote and date; if the page only moved, point the proof at the new page.` };
    }
  }
  if (p.fee != null && p.fee > 0) {
    const fees = feesOnPage(page.text);
    // the registry's amount anywhere on the page still holds it (a convenience fee near the word "fee" isn't the fee)
    if (fees.length && !fees.includes(p.fee) && !holdsFee(p.fee, page.text)) {
      // safe only when there is one candidate, in the same range as the old fee (a fee rarely more than triples or
      // halves), and the registry says nothing more about the fee: a fee with a note ("$20 less by mail") is two amounts
      const only = !p.noted && fees.length === 1 && fees[0] >= p.fee / 2 && fees[0] <= p.fee * 3 ? fees[0] : null;
      return { kind: "fee", severity: "medium", source: p.url, subject: p.id,
        repro: `${p.id}'s fee is $${p.fee} in the registry; ${p.url} shows ${fees.map(f => `$${f}`).join(", ")} near the word "fee" on ${today}.`,
        fix: only != null ? `Change ${p.id}'s fee from $${p.fee} to $${only}, citing ${p.url} read ${today}.` : `Read ${p.url} and set ${p.id}'s fee from it; it shows more than one amount.`,
        ...(only != null ? { safe: { file: "registry" as const, form: p.id, field: "fee" as const, from: p.fee, to: only, cite: `${p.url} (${today})` } } : {}) };
    }
  }
  if (daysBetween(p.checked, today) > staleDays)
    return { kind: "stale", severity: "low", source: p.url, subject: p.id, repro: `${p.id}'s proof was read ${p.checked}, ${daysBetween(p.checked, today)} days before ${today}; its words are still on the page.`,
      fix: `Update the date ${p.id}'s proof was read to ${today}.` };
  return null;
}

/** The registry's text with one form's fee changed, or null when the form or its old fee isn't found exactly once in its
 *  entry. The nightly sweep proposes it as a change for a person to merge; nothing deploys on its own. */
export function applySafeFee(source: string, form: string, from: number | null, to: number): string | null {
  const at = source.indexOf(`id: "${form}"`);
  if (at < 0 || source.indexOf(`id: "${form}"`, at + 1) >= 0) return null;
  const next = source.indexOf("\n  {", at + 1), end = next < 0 ? source.length : next;
  const entry = source.slice(at, end), want = `fee: ${from === null ? "null" : from},`;
  if (entry.split(want).length !== 2) return null;
  return source.slice(0, at) + entry.replace(want, `fee: ${to},`) + source.slice(end);
}
