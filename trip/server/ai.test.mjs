/**
 * ai.test.mjs — the agent loop, with the model mocked. No network, no key.
 * Run: node server/ai.test.mjs
 */
import assert from 'node:assert';
import { createAssistant } from './ai.mjs';

let passed = 0;
const fail = [];
const test = async (name, fn) => {
  try { await fn(); passed++; console.log(`  ok   ${name}`); }
  catch (e) { fail.push(name); console.error(`  FAIL ${name}\n       ${e.message}`); }
};

const realFetch = globalThis.fetch;
/** Queue of scripted model responses; anything else falls through to real fetch. */
function mockModel(responses) {
  const queue = [...responses];
  globalThis.fetch = async (url, opts) => {
    const u = String(url);
    if (!u.includes('api.anthropic.com') && !u.includes('localhost:11434')) return realFetch(url, opts);
    const body = queue.shift();
    if (!body) throw new Error('mock exhausted');
    body.__request = JSON.parse(opts.body);
    return { ok: true, status: 200, json: async () => body };
  };
  return () => { globalThis.fetch = realFetch; };
}

const fakeRoutes = {
  '/api/stays': async (q) => ({
    provider: 'best-rate', hasPricing: true, count: 2,
    results: [
      { id: 'liteapi:lp1', name: 'Park Hyatt Tokyo', area: 'Shinjuku', stars: 5, score: 9.2, reviews: 800, total: 2400, nightly: 480, currency: 'USD', rates: [{ source: 'liteapi', total: 2400 }, { source: 'hotelbeds', total: 2520 }] },
      { id: 'osm:node:1', name: 'Hotel Gracery', area: 'Shinjuku', stars: 3, score: null, reviews: null, total: null, nightly: null, currency: 'USD' },
    ],
  }),
  '/api/flights': async () => ({ provider: 'duffel', count: 1, results: [
    { id: 'duffel:off_1', source: 'duffel', price: 980, currency: 'USD', slices: [{ dep: '2026-10-01T10:00', arr: '2026-10-02T14:00', stops: 0, segments: [{ carrierName: 'Duffel Airways', flightNo: 'ZZ1' }] }] },
  ] }),
  '/api/rates/compare': async () => ({ matchedName: 'Park Hyatt Tokyo', currency: 'USD', rates: [{ ota: 'Agoda', price: 470 }] }),
};

await test('with nothing configured, the built-in planner answers for free', async () => {
  const a = createAssistant({ env: {}, routes: fakeRoutes, today: '2026-09-01' });
  assert.equal(a.builtin, true);
  const out = await a.chat([{ role: 'user', content: 'long weekend in Tokyo for two' }]);
  assert.equal(out.error, undefined);
  assert.ok(out.plan.items.length, 'should return bookable items');
  assert.ok(/Park Hyatt|Gracery/.test(out.reply), out.reply);
  assert.ok(out.trace.some((t) => t.tool === 'search stays'));
});

await test('a configured model that errors falls back to the planner, not a dead end', async () => {
  const restore = mockModel([{ __status: 500 }]);
  globalThis.fetch = async (url, opts) => {
    if (String(url).includes('api.anthropic.com')) {
      return { ok: false, status: 500, json: async () => ({ error: { message: 'overloaded' } }) };
    }
    return realFetch(url, opts);
  };
  try {
    const a = createAssistant({ env: { ANTHROPIC_API_KEY: 'sk-x' }, routes: fakeRoutes, today: '2026-09-01' });
    const out = await a.chat([{ role: 'user', content: '3 nights in Tokyo' }]);
    assert.equal(out.builtin, true);
    assert.ok(out.plan.items.length);
    assert.ok(/overloaded/.test(out.degraded));
  } finally { restore(); }
});

await test('runs the tool loop: parallel calls, one combined result message', async () => {
  const restore = mockModel([
    { stop_reason: 'tool_use', usage: {}, content: [
      { type: 'text', text: 'Searching…' },
      { type: 'tool_use', id: 't1', name: 'search_stays', input: { destination: 'Tokyo', checkin: '2026-10-01', checkout: '2026-10-06' } },
      { type: 'tool_use', id: 't2', name: 'search_flights', input: { from: 'LAX', to: 'NRT', depart: '2026-10-01' } },
    ] },
    { stop_reason: 'end_turn', usage: {}, content: [{ type: 'text', text: 'Here is your Tokyo plan.' }] },
  ]);
  try {
    const a = createAssistant({ env: { ANTHROPIC_API_KEY: 'sk-test' }, routes: fakeRoutes });
    const out = await a.chat([{ role: 'user', content: 'Tokyo in October, from LA' }]);
    assert.equal(out.reply, 'Here is your Tokyo plan.');
    assert.equal(out.trace.length, 2);
    assert.ok(out.trace.every((t) => t.ok));
  } finally { restore(); }
});

await test('the second request carries both tool results in ONE user message', async () => {
  let secondRequest = null;
  const second = { stop_reason: 'end_turn', usage: {}, content: [{ type: 'text', text: 'done' }] };
  const restore = mockModel([
    { stop_reason: 'tool_use', usage: {}, content: [
      { type: 'tool_use', id: 'a', name: 'search_stays', input: { destination: 'Tokyo', checkin: '2026-10-01', checkout: '2026-10-03' } },
      { type: 'tool_use', id: 'b', name: 'compare_hotel_prices', input: { destination: 'Tokyo', hotel_name: 'Park Hyatt', checkin: '2026-10-01', checkout: '2026-10-03' } },
    ] },
    second,
  ]);
  try {
    const a = createAssistant({ env: { ANTHROPIC_API_KEY: 'sk-test' }, routes: fakeRoutes });
    await a.chat([{ role: 'user', content: 'compare' }]);
    secondRequest = second.__request;
    const last = secondRequest.messages[secondRequest.messages.length - 1];
    assert.equal(last.role, 'user');
    const kinds = last.content.map((c) => c.type);
    assert.deepEqual(kinds, ['tool_result', 'tool_result']);
    assert.deepEqual(last.content.map((c) => c.tool_use_id).sort(), ['a', 'b']);
  } finally { restore(); }
});

await test('tool results are compact: no photos, real in-app links', async () => {
  let firstToolResult = null;
  const second = { stop_reason: 'end_turn', usage: {}, content: [{ type: 'text', text: 'ok' }] };
  const restore = mockModel([
    { stop_reason: 'tool_use', usage: {}, content: [
      { type: 'tool_use', id: 'x', name: 'search_stays', input: { destination: 'Tokyo', checkin: '2026-10-01', checkout: '2026-10-03' } },
    ] },
    second,
  ]);
  try {
    const a = createAssistant({ env: { ANTHROPIC_API_KEY: 'sk-test' }, routes: fakeRoutes });
    await a.chat([{ role: 'user', content: 'hotels' }]);
    const last = second.__request.messages[second.__request.messages.length - 1];
    firstToolResult = JSON.parse(last.content[0].content);
    const first = firstToolResult.results[0];
    assert.ok(first.link.startsWith('#/hotel/liteapi:lp1?dest=tokyo'));
    assert.equal(first.photos, undefined);
    assert.deepEqual(first.sellers, ['liteapi 2400', 'hotelbeds 2520']);
    assert.equal(firstToolResult.destination, 'Tokyo, Japan');
  } finally { restore(); }
});

await test('propose_itinerary is captured as the structured plan', async () => {
  const restore = mockModel([
    { stop_reason: 'tool_use', usage: {}, content: [
      { type: 'tool_use', id: 'p', name: 'propose_itinerary', input: {
        title: '5 nights in Tokyo',
        items: [{ kind: 'stay', title: 'Park Hyatt Tokyo', detail: 'Oct 1-6 · your splurge pick', price: 2400, currency: 'USD', link: '#/hotel/liteapi:lp1', pick: true }],
      } },
    ] },
    { stop_reason: 'end_turn', usage: {}, content: [{ type: 'text', text: 'Enjoy Tokyo!' }] },
  ]);
  try {
    const a = createAssistant({ env: { ANTHROPIC_API_KEY: 'sk-test' }, routes: fakeRoutes });
    const out = await a.chat([{ role: 'user', content: 'plan it' }]);
    assert.equal(out.plan.title, '5 nights in Tokyo');
    assert.equal(out.plan.items.length, 1);
    assert.equal(out.plan.items[0].pick, true);
    assert.equal(out.reply, 'Enjoy Tokyo!');
  } finally { restore(); }
});

await test('a model refusal is handled, not crashed on', async () => {
  const restore = mockModel([
    { stop_reason: 'refusal', stop_details: { type: 'refusal', category: null }, usage: {}, content: [] },
  ]);
  try {
    const a = createAssistant({ env: { ANTHROPIC_API_KEY: 'sk-test' }, routes: fakeRoutes });
    const out = await a.chat([{ role: 'user', content: 'something off-limits' }]);
    assert.ok(/travel/.test(out.reply));
    assert.equal(out.plan, null);
  } finally { restore(); }
});

await test('a failing tool reports is_error instead of killing the turn', async () => {
  const second = { stop_reason: 'end_turn', usage: {}, content: [{ type: 'text', text: 'sorry' }] };
  const restore = mockModel([
    { stop_reason: 'tool_use', usage: {}, content: [
      { type: 'tool_use', id: 'e', name: 'search_stays', input: { destination: 'Atlantis', checkin: '2026-10-01', checkout: '2026-10-02' } },
    ] },
    second,
  ]);
  try {
    const a = createAssistant({ env: { ANTHROPIC_API_KEY: 'sk-test' }, routes: fakeRoutes });
    const out = await a.chat([{ role: 'user', content: 'hotels in Atlantis' }]);
    const last = second.__request.messages[second.__request.messages.length - 1];
    assert.equal(last.content[0].is_error, true);
    assert.equal(out.reply, 'sorry');
  } finally { restore(); }
});

await test('the request shape is correct: system cached, tools stable, model right', async () => {
  const only = { stop_reason: 'end_turn', usage: {}, content: [{ type: 'text', text: 'hi' }] };
  const restore = mockModel([only]);
  try {
    const a = createAssistant({ env: { ANTHROPIC_API_KEY: 'sk-test' }, routes: fakeRoutes });
    await a.chat([{ role: 'user', content: 'hello' }]);
    const req = only.__request;
    assert.equal(req.model, 'claude-opus-5');
    assert.deepEqual(req.system[0].cache_control, { type: 'ephemeral' });
    assert.ok(req.tools.some((t) => t.name === 'propose_itinerary'));
    assert.equal(req.thinking, undefined);      // Opus 5: adaptive by default
  } finally { restore(); }
});

await test('an explicit local endpoint beats an Anthropic key (free first)', async () => {
  const a = createAssistant({
    env: { AI_BASE_URL: 'http://localhost:11434/v1', ANTHROPIC_API_KEY: 'sk-test' },
    routes: fakeRoutes,
  });
  assert.equal(a.backend, 'local/open-source');
  assert.equal(a.model, 'qwen3');
});

await test('the OpenAI-compatible loop: tool_calls, JSON-string args, tool messages by id', async () => {
  const second = { choices: [{ message: { content: 'Local plan ready.' } }], usage: {} };
  const restore = mockModel([
    { choices: [{ finish_reason: 'tool_calls', message: {
      role: 'assistant', content: null,
      tool_calls: [
        { id: 'c1', type: 'function', function: { name: 'search_stays', arguments: '{"destination":"Tokyo","checkin":"2026-10-01","checkout":"2026-10-03"}' } },
      ],
    } }], usage: {} },
    second,
  ]);
  try {
    const a = createAssistant({ env: { AI_BASE_URL: 'http://localhost:11434/v1', AI_MODEL: 'qwen3' }, routes: fakeRoutes });
    const out = await a.chat([{ role: 'user', content: 'Tokyo hotels' }]);
    assert.equal(out.reply, 'Local plan ready.');
    assert.equal(out.backend, 'local/open-source');
    const req = second.__request;
    const toolMsg = req.messages[req.messages.length - 1];
    assert.equal(toolMsg.role, 'tool');
    assert.equal(toolMsg.tool_call_id, 'c1');
    const parsed = JSON.parse(toolMsg.content);
    assert.equal(parsed.destination, 'Tokyo, Japan');
    assert.ok(req.tools.every((t) => t.type === 'function' && t.function.parameters));
  } finally { restore(); }
});

await test('a subscription OAuth token selects the Anthropic backend with the oauth header', async () => {
  const only = { stop_reason: 'end_turn', usage: {}, content: [{ type: 'text', text: 'hi' }] };
  const restore = mockModel([only]);
  try {
    const a = createAssistant({ env: { ANTHROPIC_AUTH_TOKEN: 'oauth-token' }, routes: fakeRoutes });
    assert.equal(a.backend, 'anthropic-oauth');
    const out = await a.chat([{ role: 'user', content: 'hello' }]);
    assert.equal(out.reply, 'hi');
  } finally { restore(); }
});

console.log(fail.length ? `${passed} passed, ${fail.length} FAILED` : `${passed} passed`);
process.exit(fail.length ? 1 : 0);
