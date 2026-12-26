/**
 * planner.mjs — Tor's built-in brain. No API key, no install, no cost.
 *
 * This is not a fallback apology: it is a real planner. It reads a trip
 * brief the way a booking agent would — where, when, how many, how much —
 * then drives the SAME tools the LLM backends drive (the platform's own
 * search routes) and returns the SAME structured plan the UI renders as
 * bookable cards.
 *
 * What it gives up versus a language model is open conversation and nuance.
 * What it gives back is that it always works, instantly, for free, offline.
 * When AI_BASE_URL or an Anthropic key is configured, that brain takes over
 * and this one steps aside.
 */
import { DESTINATIONS, AIRPORTS, searchDests } from '../assets/js/data/geo.js';

/* ------------------------------------------------------------ date help */
const ISO = (d) => d.toISOString().slice(0, 10);
const addDays = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return ISO(d);
};
const dow = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay();      // 0 Sun … 6 Sat

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july',
  'august', 'september', 'october', 'november', 'december'];

/** The next date on or after `from` whose weekday is `target`. */
function nextDow(from, target) {
  let d = from;
  for (let i = 0; i < 8; i++) {
    if (dow(d) === target) return d;
    d = addDays(d, 1);
  }
  return from;
}

/** First day of the next occurrence of a named month. */
function nextMonth(today, monthIdx) {
  const now = new Date(`${today}T12:00:00Z`);
  const year = monthIdx > now.getUTCMonth() ? now.getUTCFullYear() : now.getUTCFullYear() + 1;
  return `${year}-${String(monthIdx + 1).padStart(2, '0')}-15`;   // mid-month
}

/**
 * Read dates out of plain language. Returns {checkin, checkout, nights,
 * phrase} — always something usable, because a plan with no dates is not a
 * plan. Defaults to the next weekend.
 */
export function parseDates(text, today) {
  const t = text.toLowerCase();

  // Explicit ISO range: 2026-10-03 to 2026-10-07
  const iso = t.match(/(\d{4}-\d{2}-\d{2})\s*(?:to|-|–|until|through)\s*(\d{4}-\d{2}-\d{2})/);
  if (iso) {
    const nights = Math.max(1, Math.round((Date.parse(iso[2]) - Date.parse(iso[1])) / 86400000));
    return { checkin: iso[1], checkout: iso[2], nights, phrase: `${iso[1]} to ${iso[2]}` };
  }

  // How long: "5 nights", "a week", "long weekend"
  let nights = null;
  const nm = t.match(/(\d+)\s*(?:night|nights|day|days)/);
  if (nm) nights = Math.min(30, Math.max(1, +nm[1]));
  else if (/\b(a\s+)?week\b/.test(t)) nights = 7;
  else if (/long weekend/.test(t)) nights = 3;
  else if (/\bweekend\b/.test(t)) nights = 2;

  // When: month name wins, then relative phrases, then the next weekend.
  let checkin = null, phrase = '';
  const monthIdx = MONTHS.findIndex((m) => new RegExp(`\\b${m}\\b|\\b${m.slice(0, 3)}\\b`).test(t));
  if (monthIdx >= 0) {
    checkin = nextMonth(today, monthIdx);
    phrase = `in ${MONTHS[monthIdx][0].toUpperCase()}${MONTHS[monthIdx].slice(1)}`;
  } else if (/next month/.test(t)) {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + 1, 15);
    checkin = ISO(d); phrase = 'next month';
  } else if (/next week\b/.test(t)) {
    checkin = nextDow(addDays(today, 3), 1); phrase = 'next week';
  } else if (/tomorrow/.test(t)) {
    checkin = addDays(today, 1); phrase = 'tomorrow';
  } else if (/tonight|today/.test(t)) {
    checkin = today; phrase = 'tonight';
  } else {
    checkin = nextDow(addDays(today, 1), 5);         // next Friday
    phrase = 'next weekend';
    nights = nights ?? 2;
  }

  nights = nights ?? 3;
  return { checkin, checkout: addDays(checkin, nights), nights, phrase };
}

/* ------------------------------------------------------ people & budget */

const WORD_NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, a: 1, an: 1 };

export function parseTravelers(text) {
  const t = text.toLowerCase();
  const family = t.match(/family of (\d+|one|two|three|four|five|six|seven|eight)/);
  if (family) return Math.min(9, WORD_NUM[family[1]] ?? +family[1] ?? 2);
  const adults = t.match(/(\d+|one|two|three|four|five|six)\s*(?:adults?|people|travell?ers?|guests?|of us)/);
  if (adults) return Math.min(9, WORD_NUM[adults[1]] ?? +adults[1] ?? 2);
  if (/\bsolo\b|\bjust me\b|\bmyself\b|\bi am travel|\bi'm travel/.test(t)) return 1;
  if (/\bcouple\b|\bmy (wife|husband|partner|girlfriend|boyfriend)\b|\bromantic\b|\banniversary\b|\bhoneymoon\b/.test(t)) return 2;
  return 2;
}

export function parseBudget(text) {
  const m = text.replace(/,/g, '').match(/(?:under|below|max|budget of|around|about|up to|less than)?\s*\$\s*(\d{2,6})|\b(\d{3,6})\s*(?:dollars|usd|budget)\b/i);
  if (!m) return null;
  return Number(m[1] || m[2]) || null;
}

/* ------------------------------------------------------------ places */

/* City names that are also ordinary English words. For these the traveller
   must capitalise, "a nice hotel" is an adjective, "Nice" is the Riviera. */
const AMBIGUOUS = new Set(['nice', 'split', 'bath', 'reading', 'mobile', 'orange', 'sun valley', 'jackson', 'aspen']);

/** Cities named in the text, in the order they appear. */
export function parsePlaces(text) {
  const found = [];
  const lower = text.toLowerCase();
  for (const d of DESTINATIONS) {
    const name = d.city.toLowerCase();
    const at = lower.indexOf(name);
    if (at === -1) continue;
    // Word boundaries: "Rome" must not match inside another word.
    const before = at === 0 ? ' ' : lower[at - 1];
    const after = lower[at + name.length] ?? ' ';
    if (/[a-z]/.test(before) || /[a-z]/.test(after)) continue;
    // Ambiguous names need the capital they would carry as a proper noun.
    if (AMBIGUOUS.has(name) && text.slice(at, at + name.length) !== d.city) continue;
    found.push({ dest: d, at });
  }
  found.sort((a, b) => a.at - b.at);
  // De-dupe, keeping first mention.
  const seen = new Set();
  return found.filter((f) => !seen.has(f.dest.id) && seen.add(f.dest.id)).map((f) => f.dest);
}

/** "from LA", "flying from Los Angeles" → the origin the traveller named. */
export function parseOrigin(text, places) {
  const m = text.match(/\b(?:from|leaving|departing|out of)\s+([A-Za-z .'-]{2,28})/i);
  if (!m) return null;
  const phrase = m[1].trim();
  if (/^[A-Za-z]{3}$/.test(phrase)) {
    const ap = AIRPORTS.find((a) => a.code.toLowerCase() === phrase.toLowerCase());
    if (ap) return ap;
  }
  const dest = searchDests(phrase, 1)[0];
  if (dest) {
    const ap = AIRPORTS.find((a) => a.destId === dest.id);
    if (ap) return ap;
  }
  // "from LA" style shorthands people actually type.
  const SHORT = { la: 'LAX', nyc: 'JFK', ny: 'JFK', sf: 'SFO', dc: 'DCA', vegas: 'LAS', chi: 'ORD' };
  const code = SHORT[phrase.toLowerCase()];
  if (code) return AIRPORTS.find((a) => a.code === code) || null;
  return null;
}

const INTERESTS = [
  { re: /\b(food|eat|restaurant|market|cuisine|dining)\b/, tag: 'food' },
  { re: /\b(quiet|calm|peaceful|relax|spa)\b/, tag: 'quiet' },
  { re: /\b(art|museum|galler|culture|histor)\b/, tag: 'culture' },
  { re: /\b(beach|sea|ocean|coast|island)\b/, tag: 'beach' },
  { re: /\b(nightlife|bars?|club|party)\b/, tag: 'nightlife' },
  { re: /\b(family|kids|children)\b/, tag: 'family' },
  { re: /\b(business|meetings?|work|conference)\b/, tag: 'business' },
  { re: /\b(romantic|anniversary|honeymoon)\b/, tag: 'romantic' },
  { re: /\b(cheap|budget|affordable|save|deal)\b/, tag: 'value' },
  { re: /\b(luxur|5.star|five star|splurge|nice hotel)\b/, tag: 'luxury' },
];

export const parseInterests = (text) =>
  INTERESTS.filter((i) => i.re.test(text.toLowerCase())).map((i) => i.tag);

/** Everything the planner needs, read out of one sentence. */
export function readBrief(text, today) {
  const places = parsePlaces(text);
  return {
    places,
    dates: parseDates(text, today),
    travelers: parseTravelers(text),
    budget: parseBudget(text),
    origin: parseOrigin(text, places),
    interests: parseInterests(text),
    wantsFlight: /\bflight|fly|flying|airfare|plane\b/i.test(text) || !!parseOrigin(text, places),
  };
}

/* ------------------------------------------------------------- ranking */

/**
 * Score a stay against what the traveller actually said. Price matters
 * most when they mentioned a budget or value; rating matters most when
 * they asked for something nice.
 */
function scoreStay(s, brief, cheapest) {
  const wantsValue = brief.budget != null || brief.interests.includes('value');
  const wantsLux = brief.interests.includes('luxury') || brief.interests.includes('romantic');
  let score = 0;
  if (s.score != null) score += (s.score - 7) * (wantsLux ? 14 : 9);
  if (s.stars != null) score += s.stars * (wantsLux ? 5 : 2);
  if (s.reviews) score += Math.min(6, Math.log10(s.reviews + 10) * 2);
  if (s.total != null && cheapest) {
    // How hard price bites depends on what they asked for: a value brief
    // is price-led, a luxury brief barely blinks at it.
    const priceWeight = wantsValue ? 26 : wantsLux ? 3 : 11;
    const ratio = s.total / cheapest;
    score -= (ratio - 1) * priceWeight;
    if (brief.budget != null && s.total > brief.budget) score -= 40;   // over budget, hard penalty
  } else {
    score -= 6;                                        // unpriced: usable, not ideal
  }
  return score;
}

const fmtMoney = (n, cur = 'USD') =>
  cur === 'USD' ? `$${Math.round(n).toLocaleString()}` : `${cur} ${Math.round(n).toLocaleString()}`;

/* ------------------------------------------------------------- planning */

export function createPlanner({ routes, today = new Date().toISOString().slice(0, 10) }) {
  async function plan(text) {
    const brief = readBrief(text, today);
    const trace = [];

    if (!brief.places.length) {
      return {
        reply: `Tell me where you want to go and I’ll plan it, a city name is enough. For example: “long weekend in Barcelona for two, under $900”, or “Tokyo in October, 5 nights, from LA”.`,
        plan: null, trace,
      };
    }

    const dest = brief.places[0];
    const { checkin, checkout, nights, phrase } = brief.dates;
    const items = [];
    const lines = [];

    /* ---- stays: the same fan-out the results page runs */
    let stays = [];
    const t0 = Date.now();
    try {
      const out = await routes['/api/stays']({
        lat: String(dest.lat), lng: String(dest.lng), city: dest.city,
        checkin, checkout, adults: String(brief.travelers), rooms: '1', limit: '40',
      });
      trace.push({ tool: 'search stays', ms: Date.now() - t0, ok: !out.error });
      if (!out.error) stays = out.results || [];
      var pricesLive = out.hasPricing !== false;
      var staySupplier = out.provider;
    } catch (err) {
      trace.push({ tool: 'search stays', ms: Date.now() - t0, ok: false });
    }

    if (stays.length) {
      const priced = stays.filter((s) => s.total != null);
      const cheapest = priced.length ? Math.min(...priced.map((s) => s.total)) : null;
      const ranked = stays
        .map((s) => ({ s, score: scoreStay(s, brief, cheapest) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((x) => x.s);

      ranked.forEach((s, i) => {
        const link = `#/hotel/${s.id}?dest=${dest.id}&checkin=${checkin}&checkout=${checkout}`;
        const bits = [];
        if (s.area) bits.push(s.area);
        if (s.score != null) bits.push(`${s.score.toFixed(1)} guest score`);
        else bits.push('no guest score from this source');
        if (s.total != null) bits.push(`${fmtMoney(s.nightly ?? s.total / nights, s.currency)} a night`);
        items.push({
          kind: 'stay',
          title: s.name,
          detail: bits.join(' · '),
          price: s.total ?? undefined,
          currency: s.currency || 'USD',
          link,
          pick: i === 0,
        });
      });

      const top = ranked[0];
      const why = brief.interests.includes('luxury') || brief.interests.includes('romantic')
        ? 'best rated of the ones that fit'
        : brief.budget != null || brief.interests.includes('value')
          ? 'the best price-to-rating balance I could find'
          : 'the strongest all-round pick';
      lines.push(`For ${nights} ${nights === 1 ? 'night' : 'nights'} in ${dest.city} ${phrase}, I’d take **${top.name}**, ${why}.`);

      if (cheapest != null && top.total != null && top.total > cheapest) {
        const cheap = priced.find((s) => s.total === cheapest);
        lines.push(`If price leads, ${cheap.name} is the cheapest at ${fmtMoney(cheapest, cheap.currency)} total, ${fmtMoney(top.total - cheapest)} less.`);
      }
      if (!pricesLive) {
        lines.push(`Heads up: ${staySupplier === 'osm' ? 'OpenStreetMap' : staySupplier} gives real property names but no rates, so those prices are indicative, not quotes.`);
      }
      if (brief.budget != null && priced.length) {
        const within = priced.filter((s) => s.total <= brief.budget).length;
        lines.push(within
          ? `${within} of these come in under your ${fmtMoney(brief.budget)} budget.`
          : `Nothing here lands under ${fmtMoney(brief.budget)} for these dates, the closest is ${fmtMoney(cheapest)}.`);
      }
    } else {
      lines.push(`I couldn’t get live stays for ${dest.city} on those dates just now.`);
    }

    /* ---- flights, only when they asked or named an origin */
    if (brief.wantsFlight) {
      const to = AIRPORTS.find((a) => a.destId === dest.id);
      const from = brief.origin;
      if (from && to && from.code !== to.code) {
        const t1 = Date.now();
        try {
          const out = await routes['/api/flights']({
            from: from.code, to: to.code, depart: checkin, return: checkout,
            adults: String(brief.travelers), limit: '10',
          });
          trace.push({ tool: 'search flights', ms: Date.now() - t1, ok: !out.error });
          const best = (out.results || [])[0];
          if (best) {
            const seg = best.slices?.[0]?.segments?.[0];
            items.unshift({
              kind: 'flight',
              title: `${from.city} (${from.code}) → ${to.city} (${to.code})`,
              detail: `${checkin} · ${seg?.carrierName || 'best fare found'}${best.slices?.[0]?.stops ? ` · ${best.slices[0].stops} stop` : ' · nonstop'}`,
              price: best.price,
              currency: best.currency || 'USD',
              link: `#/flights?from=${from.code}&to=${to.code}&depart=${checkin}&return=${checkout}`,
              pick: true,
            });
            lines.unshift(`Flights ${from.code}→${to.code} start around ${fmtMoney(best.price, best.currency)} per traveller.`);
          }
        } catch {
          trace.push({ tool: 'search flights', ms: Date.now() - t1, ok: false });
        }
      } else if (!from) {
        lines.push(`Tell me which city you’re flying from and I’ll price the flights too.`);
      }
    }

    if (brief.places.length > 1) {
      lines.push(`You mentioned ${brief.places.slice(1).map((p) => p.city).join(' and ')} as well, say the word and I’ll plan that leg next.`);
    }

    return {
      reply: lines.join('\n'),
      plan: items.length ? { title: `${nights} ${nights === 1 ? 'night' : 'nights'} in ${dest.city}`, items } : null,
      trace,
    };
  }

  return { plan, readBrief: (t) => readBrief(t, today) };
}
