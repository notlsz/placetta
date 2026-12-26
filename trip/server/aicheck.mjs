/**
 * aicheck.mjs — prove the configured AI backend can actually drive Tor.
 * Run: node server/aicheck.mjs
 *
 * Auth alone is not the bar. Tor is an agent: it only works if the model
 * returns a well-formed tool call. This sends one real request with one
 * real tool and reports what came back, in plain language.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from './env.mjs';
import { createAssistant, PROVIDERS } from './ai.mjs';

const env = loadEnv(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const tor = createAssistant({ env, routes: {} });

console.log(`\nBackend : ${tor.backend}`);
console.log(`Model   : ${tor.model}\n`);

if (tor.builtin) {
  console.log('Tor is running its built-in planner, free, no key, always on.');
  console.log('To use a language model, set AI_PROVIDER (and AI_API_KEY) in .env.');
  console.log('Options: ' + Object.keys(PROVIDERS).join(', '));
  process.exit(0);
}

const preset = PROVIDERS[String(env.AI_PROVIDER || '').toLowerCase()];
const base = (env.AI_BASE_URL || preset?.base || '').replace(/\/$/, '');

if (!base) {
  console.log('Anthropic backend configured; run the app and ask Tor something to test it.');
  process.exit(0);
}

if (!env.AI_API_KEY && !/localhost|127\.0\.0\.1/.test(base)) {
  console.log('AI_API_KEY is empty, and this provider needs one.');
  console.log(env.AI_PROVIDER === 'gemini'
    ? 'Get a free key at https://aistudio.google.com/apikey, then paste it after AI_API_KEY= in .env'
    : 'Add the provider key after AI_API_KEY= in .env');
  process.exit(1);
}

/* One tool, one obvious reason to call it. */
const TOOL = {
  type: 'function',
  function: {
    name: 'search_stays',
    description: 'Search hotels in a city for given dates.',
    parameters: {
      type: 'object',
      properties: {
        destination: { type: 'string' },
        checkin: { type: 'string', description: 'YYYY-MM-DD' },
        checkout: { type: 'string', description: 'YYYY-MM-DD' },
      },
      required: ['destination', 'checkin', 'checkout'],
    },
  },
};

const started = Date.now();
let res;
try {
  res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(env.AI_API_KEY ? { Authorization: `Bearer ${env.AI_API_KEY}` } : {}),
    },
    body: JSON.stringify({
      model: tor.model,
      messages: [
        { role: 'system', content: 'You are a travel agent. Use the tools available to you.' },
        { role: 'user', content: 'Find me hotels in Tokyo for 2026-10-01 to 2026-10-04.' },
      ],
      tools: [TOOL],
      tool_choice: 'auto',
    }),
    signal: AbortSignal.timeout(120000),
  });
} catch (err) {
  console.log(`UNREACHABLE, ${err.cause?.code || err.message}`);
  console.log(/localhost|127\./.test(base) ? 'Is the local model server running?' : 'Check your network.');
  process.exit(2);
}

const body = await res.json().catch(() => ({}));
const ms = Date.now() - started;

if (!res.ok) {
  const msg = body.error?.message || body.detail || body.message || JSON.stringify(body).slice(0, 200);
  console.log(`FAILED. HTTP ${res.status}: ${msg}`);
  if (res.status === 401 || res.status === 403) console.log('\nThat key was rejected. Copy it again, whole, with no spaces.');
  if (res.status === 429) console.log('\nRate limited, the endpoint works, you have just hit the free ceiling. Wait and retry.');
  if (res.status === 404) console.log(`\nThe model "${tor.model}" was not found. Set AI_MODEL in .env to one this provider lists.`);
  process.exit(2);
}

const msg = body.choices?.[0]?.message;
const calls = msg?.tool_calls || [];

if (calls.length) {
  let args = {};
  try { args = JSON.parse(calls[0].function?.arguments || '{}'); } catch { /* shown raw below */ }
  console.log(`WORKING, the model called ${calls[0].function?.name} in ${ms}ms`);
  console.log(`   arguments: ${JSON.stringify(args)}`);
  console.log('\nTor is ready. Start the server and ask it to plan a trip.');
  process.exit(0);
}

console.log(`REACHED, BUT NO TOOL CALL (${ms}ms).`);
console.log(`   it replied: "${(msg?.content || '').slice(0, 160)}"`);
console.log('\nThe key works, but this model did not use the tool. Tor will still');
console.log('run, it falls back to its built-in planner, but for the full agent');
console.log('pick a model that supports tool calling (see .env.example).');
process.exit(1);
