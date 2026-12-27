import { cheapest, costOf, priceOf } from './price.js';
/**
 * Searching and reading by way of Claude, for a page that has no server behind it: a browser may not open other people's sites, but
 * Claude may. It takes the cheapest model the key opens. A search costs a cent on top of the words, so the cost comes back with the answer.
 */
const SEARCH = .01, BASE = 'https://api.anthropic.com/v1';
/** What a page has to say to Claude to be let in: which version, and that somebody has thought about a key being in a browser. */
export const DIRECT = { 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' };
/**
 * @param o.key and o.models from the person, @param o.fetch for the tests
 * @returns { text, sources, cost }
 */
export async function askWeb(q, { p, fetch = globalThis.fetch, signal, region, tz, read = false, uses = 3 }) {
  const model = cheapest(p), use = { in: 0, out: 0, cached: 0, wrote: 0 }, seen = new Map(), at = { type: 'approximate', ...(/^[A-Z]{2}$/.test(region ?? '') && region !== 'EU' ? { country: region } : {}), ...(tz ? { timezone: tz } : {}) };
  const tools = [{ type: 'web_search_20250305', name: 'web_search', max_uses: uses, ...(at.country || at.timezone ? { user_location: at } : {}) }, ...(read ? [{ type: 'web_fetch_20250910', name: 'web_fetch', max_uses: 2, max_content_tokens: 12000 }] : [])], messages = [{ role: 'user', content: q }]; let text = '', cost = 0;
  for (let go = 0; go < 3; go++) {
    const r = await fetch(`${(p.base || BASE).replace(/\/$/, '')}/messages`, { method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-api-key': p.key, ...DIRECT }, body: JSON.stringify({ model, max_tokens: 2500, messages, tools }) }), j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error?.message ?? `Claude answered ${r.status}.`); const u = j.usage ?? {}, wrote = u.cache_creation_input_tokens ?? 0, one = { in: (u.input_tokens ?? 0) + wrote, wrote, cached: u.cache_read_input_tokens ?? 0, out: u.output_tokens ?? 0 }; for (const k in use) use[k] += one[k]; cost += (costOf(priceOf(p, model), one) ?? 0) + SEARCH * (u.server_tool_use?.web_search_requests ?? 0);
    for (const b of j.content ?? []) { if (b.type === 'text') { text += b.text; for (const c of b.citations ?? []) if (c.url) seen.set(c.url, c.title ?? c.url); } if (b.type === 'web_fetch_tool_result' && b.content?.url) seen.set(b.content.url, b.content.content?.title ?? b.content.url); }
    if (j.stop_reason !== 'pause_turn') break; messages.push({ role: 'assistant', content: j.content });
  }
  return { text: text.trim(), sources: [...seen].map(([url, title]) => ({ url, title })), cost, use };
}
/** Whom the page may talk to. Everybody else is out of reach for it, whatever somebody writes into a letter. */
export const ALLOWED = ['https://api.anthropic.com', 'https://api.openai.com', 'https://api.x.ai', 'https://generativelanguage.googleapis.com', 'https://openrouter.ai'];
