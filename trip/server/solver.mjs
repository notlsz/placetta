/* ==========================================================================
   solver.mjs — the combinatorial core. Deterministic code, never a prompt.

   "Four of us leaving from SFO, Austin and London, meeting somewhere warm in
   Europe for eight days in October, under $1,400 each all-in, walkable, one
   person cannot do stairs."

   No incumbent has a form for that, and it is not a UI problem. It is an
   optimisation over destinations x date windows x properties x per-origin
   fares, which is millions of permutations. A form cannot express it and a
   language model cannot solve it: an LLM will confidently return a
   plausible, non-optimal itinerary and there is no way to tell from the
   output. So the LLM's only job is turning words into the constraint spec.
   Everything below here is arithmetic.

   The economics are the reason we can afford to run it. An incumbent serves
   roughly a hundred visitors per two or three bookings, so its search budget
   per person buys a cached results page. Serving committed buyers only
   collapses that ratio, and the same budget buys exhaustive enumeration and
   live re-pricing instead.
   ========================================================================== */

/** Hard constraints fail a candidate outright. Soft ones only cost points. */
export function feasible(candidate, spec) {
  const fails = [];
  const perPerson = candidate.perPerson ?? candidate.total / Math.max(1, candidate.travellers || 1);

  if (spec.budgetPerPerson != null && perPerson > spec.budgetPerPerson) {
    fails.push(`${Math.round(perPerson)} per person is over the ${spec.budgetPerPerson} ceiling`);
  }
  if (spec.nights != null && candidate.nights !== spec.nights) {
    fails.push(`${candidate.nights} nights, not ${spec.nights}`);
  }
  for (const need of spec.mustHave || []) {
    if (!(candidate.has || []).includes(need)) fails.push(`no ${need}`);
  }
  if (spec.maxFlightHours != null && (candidate.worstLegHours ?? 0) > spec.maxFlightHours) {
    fails.push(`${candidate.worstLegHours}h in the air for someone, over the ${spec.maxFlightHours}h limit`);
  }
  if (spec.window && candidate.depart) {
    if (candidate.depart < spec.window.from || candidate.depart > spec.window.to) {
      fails.push('outside the dates you can travel');
    }
  }
  return { ok: fails.length === 0, fails };
}

/**
 * Weighted score over soft preferences, each normalised to 0..1 so a weight
 * means the same thing everywhere. Returns the contributions too, because an
 * unexplained ranking is indistinguishable from a paid placement.
 */
export function score(candidate, spec) {
  const w = spec.weights || {};
  const parts = [];
  let total = 0, used = 0;

  const add = (key, value, label) => {
    const weight = w[key];
    if (weight == null || value == null) return;
    const v = Math.max(0, Math.min(1, value));
    total += weight * v;
    used += weight;
    parts.push({ key, label, weight, value: Math.round(v * 100) / 100, points: Math.round(weight * v * 100) / 100 });
  };

  // Value against the ceiling: spending half the budget scores 1.
  if (spec.budgetPerPerson) {
    const pp = candidate.perPerson ?? candidate.total / Math.max(1, candidate.travellers || 1);
    add('price', 1 - pp / spec.budgetPerPerson, `${Math.round(pp)} of ${spec.budgetPerPerson} per person`);
  }
  add('rating', candidate.rating != null ? candidate.rating / 10 : null, `${candidate.rating}/10 guest score`);
  add('walkable', candidate.walkScore != null ? candidate.walkScore / 100 : null, `walk score ${candidate.walkScore}`);
  add('warmth', candidate.avgHighC != null ? Math.min(1, Math.max(0, (candidate.avgHighC - 10) / 18)) : null, `${candidate.avgHighC}C average high`);
  // Shorter total travel is better; 24 aggregate hours is the floor.
  add('travelTime', candidate.totalTravelHours != null ? 1 - Math.min(1, candidate.totalTravelHours / 24) : null,
    `${candidate.totalTravelHours}h total in the air across the group`);
  // Fairness: nobody carries a wildly worse journey than the rest.
  add('fairness', candidate.fairness, 'how evenly the travel is shared');

  return {
    total: used ? Math.round((total / used) * 1000) / 1000 : 0,
    parts: parts.sort((a, b) => b.points - a.points),
  };
}

/** Non-dominated options: nothing else is better on every axis at once. */
export function pareto(candidates, axes = ['perPerson', 'totalTravelHours']) {
  const better = (a, b) => axes.every((k) => (a[k] ?? 0) <= (b[k] ?? 0))
    && axes.some((k) => (a[k] ?? 0) < (b[k] ?? 0));
  return candidates.filter((c) => !candidates.some((o) => o !== c && better(o, c)));
}

/**
 * Multi-origin convergence: what it actually costs to get a group that
 * starts in different cities into the same place.
 *
 * The group's price is the SUM of everyone's fare, but the group's pain is
 * the WORST single journey, not the average — which is exactly the
 * calculation a per-person search cannot make, and why these trips get
 * planned in twenty-three browser tabs.
 */
export function converge(origins, fares, destId) {
  const legs = origins.map((o) => {
    const f = (fares[destId] || {})[o.fromId];
    return f ? { ...o, price: f.price, hours: f.hours } : null;
  });
  if (legs.some((l) => !l)) return null;         // someone cannot get there

  const hours = legs.map((l) => l.hours);
  const worst = Math.max(...hours);
  const best = Math.min(...hours);
  return {
    legs,
    airTotal: Math.round(legs.reduce((s, l) => s + l.price, 0)),
    totalTravelHours: Math.round(hours.reduce((s, h) => s + h, 0) * 10) / 10,
    worstLegHours: worst,
    // 1 when everyone flies the same length; falls as the spread widens.
    fairness: worst > 0 ? Math.round((best / worst) * 100) / 100 : 1,
  };
}

/**
 * Enumerate every legal combination, then rank. This is the step incumbents
 * cannot afford to run and a chatbot cannot do correctly.
 */
export function solve(spec, inventory) {
  const { destinations = [], fares = {}, stays = {} } = inventory;
  const travellers = (spec.origins || []).length || spec.travellers || 1;
  const nights = spec.nights ?? 7;

  const candidates = [];
  let considered = 0;

  for (const dest of destinations) {
    const air = converge(spec.origins || [], fares, dest.id);
    if (!air) continue;

    for (const stay of stays[dest.id] || []) {
      considered++;
      const rooms = Math.ceil(travellers / (spec.perRoom || 2));
      const stayTotal = Math.round(stay.nightly * nights * rooms);
      const total = air.airTotal + stayTotal;
      const perPerson = Math.round(total / travellers);

      const candidate = {
        id: `${dest.id}:${stay.id}`,
        destId: dest.id,
        destination: dest.name,
        stay: stay.name,
        stayId: stay.id,
        nights,
        travellers,
        airTotal: air.airTotal,
        stayTotal,
        total,
        perPerson,
        depart: spec.window?.from ?? null,
        legs: air.legs,
        totalTravelHours: air.totalTravelHours,
        worstLegHours: air.worstLegHours,
        fairness: air.fairness,
        rating: stay.rating ?? null,
        walkScore: stay.walkScore ?? null,
        avgHighC: dest.avgHighC ?? null,
        has: [...(stay.has || []), ...(dest.has || [])],
      };

      const check = feasible(candidate, spec);
      candidate.feasible = check.ok;
      candidate.fails = check.fails;
      if (check.ok) {
        const s = score(candidate, spec);
        candidate.score = s.total;
        candidate.why = s.parts;
        candidates.push(candidate);
      }
    }
  }

  const ranked = candidates.sort((a, b) => b.score - a.score);
  const frontier = pareto(ranked);

  return {
    considered,
    feasible: ranked.length,
    best: ranked[0] || null,
    ranked: ranked.slice(0, spec.limit ?? 10),
    /* The frontier is the honest answer to "what are my real choices":
       every option here wins on something. */
    frontier: frontier.slice(0, 6),
    /* When nothing fits, name the constraint that killed it rather than
       returning an empty page. */
    blocker: ranked.length ? null : blocker(spec, inventory),
  };
}

/**
 * Why nothing worked, and which single constraint to relax. A dead end
 * becomes a branch instead of a wall.
 */
export function blocker(spec, inventory) {
  const { destinations = [], fares = {}, stays = {} } = inventory;
  const counts = {};
  let cheapest = Infinity;
  const travellers = (spec.origins || []).length || 1;

  for (const dest of destinations) {
    const air = converge(spec.origins || [], fares, dest.id);
    if (!air) { counts['someone cannot reach it'] = (counts['someone cannot reach it'] || 0) + 1; continue; }
    for (const stay of stays[dest.id] || []) {
      const rooms = Math.ceil(travellers / (spec.perRoom || 2));
      const pp = Math.round((air.airTotal + stay.nightly * (spec.nights ?? 7) * rooms) / travellers);
      cheapest = Math.min(cheapest, pp);
      const f = feasible({
        perPerson: pp, travellers, nights: spec.nights ?? 7,
        has: [...(stay.has || []), ...(dest.has || [])],
        worstLegHours: air.worstLegHours, depart: spec.window?.from,
      }, spec);
      f.fails.forEach((x) => {
        const key = /over the .* ceiling/.test(x) ? 'the budget' : x;
        counts[key] = (counts[key] || 0) + 1;
      });
    }
  }

  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const suggestion = top?.[0] === 'the budget' && cheapest < Infinity
    ? `The cheapest workable trip is ${cheapest} per person. Raising the ceiling to that clears it.`
    : top ? `Relaxing "${top[0]}" is the single change that opens the most options.` : null;

  return { reason: top?.[0] || 'nothing matched', blocked: top?.[1] || 0, cheapestPerPerson: cheapest === Infinity ? null : cheapest, suggestion };
}

/** The ranking, in words, so nobody has to trust it blindly. */
export function explain(candidate) {
  if (!candidate) return 'Nothing cleared your constraints.';
  const top = (candidate.why || []).slice(0, 3)
    .map((p) => `${p.label}`)
    .join(', ');
  const spread = candidate.legs?.length > 1
    ? ` Everyone converges on ${candidate.destination}; the longest single journey is ${candidate.worstLegHours}h.`
    : '';
  return `${candidate.stay} in ${candidate.destination}, ${candidate.perPerson} per person all-in. Chosen on ${top}.${spread}`;
}
