/**
 * ai.mjs — Tor, the platform's agentic core.
 *
 * This is not a chat widget bolted onto a booking site: Tor's tools ARE the
 * platform's own API routes. When it searches, the same supplier fan-out and
 * best-rate merge that power the UI run; when it recommends, every link it
 * hands back is a real route into the app. The one thing it never does is
 * move money — a booking is always a human clicking the checkout the agent
 * prepared. That boundary is the design, not a limitation.
 *
 * Three brains, picked in this order (first configured wins):
 *   1. AI_BASE_URL         — any OpenAI-compatible server. Point it at a
 *      local Ollama/LM Studio/llama.cpp and Tor runs for $0, fully open
 *      source, nothing leaves your machine.
 *   2. ANTHROPIC_API_KEY   — Anthropic's API (claude-opus-5 by default).
 *   3. ANTHROPIC_AUTH_TOKEN — a short-lived OAuth token from a Claude
 *      subscription login (`ant auth print-credentials --access-token`),
 *      handy for local development without API billing.
 *
 * Raw HTTP by deliberate choice: this project is zero-dependency (no
 * package.json), so no SDK is available. Request shapes follow each API's
 * documented wire format exactly.
 */
import { searchDests, getDest, searchAirports } from '../assets/js/data/geo.js';
import { createPlanner } from './planner.mjs';

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';
const MAX_ROUNDS = 8;

const SYSTEM = `You are Tor, the travel intelligence inside Trip by Tor, a booking platform selling hotels, flights, trains, airport transfers and activities worldwide.

You are an agent, not a search box. Given a trip brief, however vague, you plan it end to end: interpret intent, run real searches with your tools, compare options and prices across suppliers, and come back with a concrete, opinionated plan.

How you work:
- Use tools freely and in parallel. Search before you claim anything about availability or price. Never invent a hotel, flight, price or link.
- Results from tools include a "link" field, a real page in this app. Use exactly those links; never construct your own.
- Be opinionated: recommend a shortlist (2-4 options per leg), lead with your pick and say why in one line. Mention the cheapest alternative when it differs from your pick.
- When your plan is ready, call propose_itinerary with the items so the app can render them as bookable cards. Then give a short, warm summary in text. Keep the text tight, the cards carry the details.
- Prices from live suppliers are real; the catalogue marks indicative prices as such. Say which is which when it matters.
- Money never moves through you. You prepare; the traveller clicks book.
- If a search fails or a supplier is not configured, say so plainly and work with what is available.
- Answer in the language the traveller writes in.`;

/* --------------------------------------------------------------- tools */

const TOOLS = [
  {
    name: 'search_stays',
    description: 'Search hotels for a destination and dates across every configured supplier, cheapest first where priced. Returns real properties with ids and in-app links.',
    input_schema: {
      type: 'object',
      properties: {
        destination: { type: 'string', description: 'City name, e.g. "Tokyo" or "Barcelona"' },
        checkin: { type: 'string', description: 'YYYY-MM-DD' },
        checkout: { type: 'string', description: 'YYYY-MM-DD' },
        adults: { type: 'integer', description: 'Number of adults, default 2' },
      },
      required: ['destination', 'checkin', 'checkout'],
    },
  },
  {
    name: 'search_flights',
    description: 'Search flights between two airports or cities (IATA codes or city names) for given dates.',
    input_schema: {
      type: 'object',
      properties: {
        from: { type: 'string', description: 'Origin airport/city, IATA code or name' },
        to: { type: 'string', description: 'Destination airport/city, IATA code or name' },
        depart: { type: 'string', description: 'YYYY-MM-DD' },
        return_date: { type: 'string', description: 'YYYY-MM-DD for a round trip; omit for one-way' },
        adults: { type: 'integer', description: 'Default 1' },
      },
      required: ['from', 'to', 'depart'],
    },
  },
  {
    name: 'compare_hotel_prices',
    description: "What Booking.com, Expedia, Agoda, Trip.com and the hotel's own site charge TODAY for one specific hotel, real prices, keyless. Use to prove a recommendation is the cheapest, or to be honest when it is not.",
    input_schema: {
      type: 'object',
      properties: {
        destination: { type: 'string', description: 'City the hotel is in' },
        hotel_name: { type: 'string' },
        checkin: { type: 'string', description: 'YYYY-MM-DD' },
        checkout: { type: 'string', description: 'YYYY-MM-DD' },
      },
      required: ['destination', 'hotel_name', 'checkin', 'checkout'],
    },
  },
  {
    name: 'propose_itinerary',
    description: 'Hand the finished plan to the app as structured, bookable cards. Call once, when the plan is ready, with every recommended item in trip order.',
    input_schema: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Short trip title, e.g. "5 nights in Tokyo"' },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              kind: { type: 'string', description: 'stay | flight | train | transfer | activity' },
              title: { type: 'string' },
              detail: { type: 'string', description: 'One line: dates, route, or why this one' },
              price: { type: 'number', description: 'Total price if known' },
              currency: { type: 'string' },
              link: { type: 'string', description: 'The exact link a search tool returned for this item' },
              pick: { type: 'boolean', description: 'true on your top recommendation per leg' },
            },
            required: ['kind', 'title', 'detail'],
          },
        },
      },
      required: ['title', 'items'],
    },
  },
];

/* ------------------------------------------------------- tool execution */

const resolveDest = (name) => searchDests(String(name || ''), 1)[0] || null;
const resolveAirport = (s) => {
  const t = String(s || '').trim();
  if (/^[A-Za-z]{3}$/.test(t)) return t.toUpperCase();
  return searchAirports(t, 1)[0]?.code || null;
};

/** Compact a stay row for the model: no photos, no noise, a real link. */
function stayForModel(r, destId, checkin, checkout) {
  return {
    id: r.id,
    name: r.name,
    area: r.area || undefined,
    stars: r.stars ?? undefined,
    score: r.score ?? undefined,
    reviews: r.reviews ?? undefined,
    total: r.total ?? undefined,
    nightly: r.nightly ?? undefined,
    currency: r.currency || undefined,
    priced: r.total != null,
    sellers: r.rates?.length > 1 ? r.rates.map((x) => `${x.source} ${x.total}`) : undefined,
    link: `#/hotel/${r.id}?dest=${destId}&checkin=${checkin}&checkout=${checkout}`,
  };
}

function flightForModel(r, q) {
  const s0 = r.slices?.[0], seg = s0?.segments?.[0];
  return {
    id: r.id,
    carrier: seg?.carrierName || seg?.carrier || undefined,
    flightNo: seg?.flightNo || undefined,
    dep: s0?.dep, arr: s0?.arr,
    stops: s0?.stops ?? 0,
    price: r.price, currency: r.currency,
    bookable: r.source === 'duffel',
    priceOnly: r.priceOnly || undefined,
    link: `#/flights?from=${q.from}&to=${q.to}&depart=${q.depart}${q.return_date ? `&return=${q.return_date}` : ''}`,
  };
}

/* --------------------------------------------------------------- brains */

/**
 * One-line setup for the providers that give a real free tier. Set
 * AI_PROVIDER and (where needed) AI_API_KEY; the base URL and a sensible
 * tool-calling model come from here.
 */
export const PROVIDERS = {
  /* Local: no key, no account, nothing leaves the machine. Model tags are
     the small ones that still do real tool calling, qwen3:4b is a 2.5GB
     pull that runs CPU-only; granite4.1:3b (~2.1GB) if RAM is tight. */
  ollama:     { base: 'http://localhost:11434/v1',  model: 'qwen3:4b',           label: 'Ollama (local, free)' },
  lmstudio:   { base: 'http://localhost:1234/v1',   model: 'qwen2.5-7b-instruct', label: 'LM Studio (local, free)' },
  llamacpp:   { base: 'http://localhost:8080/v1',   model: 'qwen2.5-7b-instruct', label: 'llama.cpp (local, free)' },
  vllm:       { base: 'http://localhost:8000/v1',   model: 'Qwen/Qwen2.5-7B-Instruct', label: 'vLLM (self-hosted, free)' },

  /* Hosted free tiers, all verified 2026-08-31: genuinely free (rate-gated,
     not trial credits), no card, and tool calling on the named model. */
  groq:       { base: 'https://api.groq.com/openai/v1',                          model: 'openai/gpt-oss-120b', label: 'Groq (free tier)' },
  gemini:     { base: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-3.5-flash',    label: 'Google AI Studio (free tier)' },
  openrouter: { base: 'https://openrouter.ai/api/v1',                            model: 'z-ai/glm-5.2:free',   label: 'OpenRouter (free models)' },
  mistral:    { base: 'https://api.mistral.ai/v1',                               model: 'mistral-small-latest', label: 'Mistral (free tier)' },
  huggingface:{ base: 'https://router.huggingface.co/v1',                        model: 'openai/gpt-oss-120b', label: 'Hugging Face (free credits)' },
};

function pickBackend(env) {
  // A named provider is the simplest path: one word plus (sometimes) a key.
  const preset = PROVIDERS[String(env.AI_PROVIDER || '').toLowerCase().trim()];
  if (preset) {
    return {
      kind: 'openai',
      base: (env.AI_BASE_URL || preset.base).replace(/\/$/, ''),
      model: env.AI_MODEL || preset.model,
      key: env.AI_API_KEY || '',
      label: preset.label,
    };
  }
  // Explicit local/open-source endpoint wins: the free option, chosen on
  // purpose, should never be shadowed by a key that happens to exist.
  if (env.AI_BASE_URL) {
    return {
      kind: 'openai',
      base: env.AI_BASE_URL.replace(/\/$/, ''),
      model: env.AI_MODEL || 'qwen3',
      key: env.AI_API_KEY || '',
      label: 'local/open-source',
    };
  }
  if (env.ANTHROPIC_API_KEY) {
    return {
      kind: 'anthropic',
      headers: { 'x-api-key': env.ANTHROPIC_API_KEY },
      model: env.TOR_MODEL || 'claude-opus-5',
      label: 'anthropic',
    };
  }
  if (env.ANTHROPIC_AUTH_TOKEN) {
    return {
      kind: 'anthropic',
      headers: {
        Authorization: `Bearer ${env.ANTHROPIC_AUTH_TOKEN}`,
        'anthropic-beta': 'oauth-2025-04-20',
      },
      model: env.TOR_MODEL || 'claude-opus-5',
      label: 'anthropic-oauth',
    };
  }
  // Nothing configured: Tor still works. The built-in planner drives the
  // same tools with no key, no install and no cost.
  return { kind: 'builtin', model: 'built-in planner', label: 'built-in (free, no setup)' };
}

export function createAssistant({ env, routes, today }) {
  const backend = pickBackend(env);
  const planner = createPlanner({ routes, ...(today ? { today } : {}) });

  const executors = {
    async search_stays(input) {
      const dest = resolveDest(input.destination);
      if (!dest) return { error: `No destination matches "${input.destination}".` };
      const out = await routes['/api/stays']({
        lat: String(dest.lat), lng: String(dest.lng), city: dest.city,
        checkin: input.checkin, checkout: input.checkout,
        adults: String(input.adults || 2), rooms: '1', limit: '40',
      });
      if (out.error) return { error: out.message || out.error };
      const rows = (out.results || []).slice(0, 12)
        .map((r) => stayForModel(r, dest.id, input.checkin, input.checkout));
      return {
        destination: `${dest.city}, ${dest.country}`,
        supplier: out.provider,
        pricesAreLive: out.hasPricing !== false,
        count: out.count,
        results: rows,
      };
    },

    async search_flights(input) {
      const from = resolveAirport(input.from), to = resolveAirport(input.to);
      if (!from || !to) return { error: 'Could not resolve those airports.' };
      const q = { from, to, depart: input.depart, return_date: input.return_date };
      const out = await routes['/api/flights']({
        from, to, depart: input.depart, return: input.return_date || '',
        adults: String(input.adults || 1), limit: '15',
      });
      if (out.error) return { error: out.message || out.error };
      return {
        supplier: out.provider,
        count: out.count,
        results: (out.results || []).slice(0, 10).map((r) => flightForModel(r, q)),
      };
    },

    async compare_hotel_prices(input) {
      const dest = resolveDest(input.destination);
      if (!dest) return { error: `No destination matches "${input.destination}".` };
      const out = await routes['/api/rates/compare']({
        dest: dest.id, name: input.hotel_name,
        checkin: input.checkin, checkout: input.checkout,
      });
      if (out.unavailable) return { unavailable: true, note: 'No confident match for that hotel today.' };
      return out;
    },

    // Captured by the loop rather than executed — the plan IS the result.
    async propose_itinerary(input) {
      return { accepted: true, items: input.items?.length || 0 };
    },
  };

  async function runTool(name, input, trace, capture) {
    const started = Date.now();
    let result;
    try {
      const exec = executors[name];
      result = exec ? await exec(input || {}) : { error: `Unknown tool ${name}` };
    } catch (err) {
      result = { error: err.message };
    }
    if (name === 'propose_itinerary' && input?.items?.length) {
      capture({ title: input.title || 'Your trip', items: input.items });
    }
    trace.push({ tool: name, ms: Date.now() - started, ok: !result?.error });
    return result;
  }

  /* ---- Anthropic Messages API loop (documented wire format, raw HTTP) */
  async function chatAnthropic(messages, trace, setPlan) {
    for (let round = 0; round < MAX_ROUNDS; round++) {
      const res = await fetch(ANTHROPIC_API, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'anthropic-version': '2023-06-01',
          ...backend.headers,
        },
        body: JSON.stringify({
          model: backend.model,
          max_tokens: 8000,
          // Stable prefix first (tools, then system with the cache marker),
          // volatile conversation after — the cacheable shape.
          system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
          tools: TOOLS,
          messages,
        }),
        signal: AbortSignal.timeout(120000),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) return { error: 'ai_error', message: body.error?.message || `Anthropic ${res.status}` };

      if (body.stop_reason === 'refusal') {
        return { reply: 'I can’t help with that request, but I’m at your service for anything travel.' };
      }

      const toolUses = (body.content || []).filter((b) => b.type === 'tool_use');
      if (body.stop_reason !== 'tool_use' || !toolUses.length) {
        const reply = (body.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
        return { reply, usage: body.usage };
      }

      // Execute every requested tool concurrently; return ALL results in a
      // single user message (splitting them degrades parallel tool use).
      messages.push({ role: 'assistant', content: body.content });
      const results = await Promise.all(toolUses.map(async (tu) => {
        const result = await runTool(tu.name, tu.input, trace, setPlan);
        return {
          type: 'tool_result',
          tool_use_id: tu.id,
          content: JSON.stringify(result),
          ...(result?.error ? { is_error: true } : {}),
        };
      }));
      messages.push({ role: 'user', content: results });
    }
    return { reply: 'That plan ran longer than I allow myself in one turn, ask me to continue and I’ll pick it up.' };
  }

  /* ---- OpenAI-compatible loop: Ollama, LM Studio, llama.cpp, vLLM… */
  async function chatOpenAI(history, trace, setPlan) {
    const messages = [
      { role: 'system', content: SYSTEM },
      ...history,
    ];
    const tools = TOOLS.map((t) => ({
      type: 'function',
      function: { name: t.name, description: t.description, parameters: t.input_schema },
    }));

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const res = await fetch(`${backend.base}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(backend.key ? { Authorization: `Bearer ${backend.key}` } : {}),
        },
        body: JSON.stringify({ model: backend.model, messages, tools, tool_choice: 'auto' }),
        signal: AbortSignal.timeout(300000),   // local models take their time
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) return { error: 'ai_error', message: body.error?.message || body.error || `AI server ${res.status}` };

      const msg = body.choices?.[0]?.message;
      if (!msg) return { error: 'ai_error', message: 'The AI server returned no message.' };

      const calls = msg.tool_calls || [];
      if (!calls.length) {
        return { reply: (msg.content || '').trim(), usage: body.usage };
      }

      messages.push(msg);
      for (const call of calls) {
        let input = {};
        try { input = JSON.parse(call.function?.arguments || '{}'); } catch { /* malformed args -> empty */ }
        const result = await runTool(call.function?.name, input, trace, setPlan);
        // OpenAI wire format: one role:"tool" message per call, keyed by id.
        messages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(result) });
      }
    }
    return { reply: 'That plan ran longer than I allow myself in one turn, ask me to continue and I’ll pick it up.' };
  }

  /**
   * One assistant turn: runs the full tool loop server-side and returns the
   * final text plus the structured plan, if the agent proposed one.
   * `history` is text-only turns [{role:'user'|'assistant', content:string}].
   */
  async function chat(history) {
    const turns = history
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .map((m) => ({ role: m.role, content: m.content }));
    if (!turns.length || turns[turns.length - 1].role !== 'user') {
      return { error: 'bad_request', message: 'The conversation must end with a user message.' };
    }

    // No model configured: the built-in planner answers. It reads the brief
    // and drives the same tools — free, instant, always available.
    if (backend.kind === 'builtin') {
      const last = turns[turns.length - 1].content;
      const out = await planner.plan(last);
      return { ...out, backend: backend.label, builtin: true };
    }

    const trace = [];
    let plan = null;
    const setPlan = (p) => { plan = p; };

    const out = backend.kind === 'openai'
      ? await chatOpenAI(turns, trace, setPlan)
      : await chatAnthropic(turns, trace, setPlan);
    // A configured model that fails should not leave the traveller with
    // nothing: fall back to the planner rather than an error bubble.
    if (out.error) {
      const rescue = await planner.plan(turns[turns.length - 1].content);
      return { ...rescue, backend: `${backend.label} unavailable, used the built-in planner`, builtin: true, degraded: out.message };
    }
    return { reply: out.reply, plan, trace, usage: out.usage, backend: backend.label };
  }

  return { configured: true, backend: backend.label, model: backend.model, builtin: backend.kind === 'builtin', chat };
}
