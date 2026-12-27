import { parseLoose, Stopped, sleep } from './util.js';
import { costOf, priceOf } from './price.js';

/**
 * One way to talk to every model. Three wire formats cover every lab:
 *   anthropic  Claude's Messages API
 *   openai     OpenAI's Responses API
 *   chat       the chat completions format spoken by xAI, Gemini, OpenRouter, VowAPI, DeepSeek, Kimi, Qwen,
 *              Mistral, Groq, Ollama, LM Studio, vLLM and most others
 *
 * History is kept in a neutral shape, so a teammate can change models in the middle of a job:
 *   { role: 'user', parts: [{ text } | { image: { mime, data } }] }
 *   { role: 'hand', text, calls: [{ id, name, input }], raw?, via? }
 *   { role: 'tools', results: [{ id, name, text, images?, error? }] }
 */
export const PROVIDERS = {
  home: { name: 'Free, on this computer', wire: 'chat', base: '', local: true, suggest: [] },
  anthropic: { name: 'Anthropic', wire: 'anthropic', base: 'https://api.anthropic.com/v1', keys: 'https://platform.claude.com/settings/keys', suggest: ['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5', 'claude-fable-5-2'] },
  openai: { name: 'OpenAI', wire: 'openai', base: 'https://api.openai.com/v1', keys: 'https://platform.openai.com/api-keys', suggest: ['gpt-6.1-terra', 'gpt-6.2-sol', 'gpt-6.3-astra', 'gpt-6-luna'] },
  xai: { name: 'xAI', wire: 'chat', base: 'https://api.x.ai/v1', keys: 'https://console.x.ai', suggest: [] },
  google: { name: 'Google', wire: 'chat', base: 'https://generativelanguage.googleapis.com/v1beta/openai', keys: 'https://aistudio.google.com/apikey', suggest: ['gemini-4-neon', 'gemini-3.8-flash'] },
  openrouter: { name: 'OpenRouter', wire: 'chat', base: 'https://openrouter.ai/api/v1', keys: 'https://openrouter.ai/keys', suggest: [] },
  /* Written as folder:key, because every request has to name the folder as well. */
  yandex: { name: 'Яндекс AI Studio', wire: 'chat', base: 'https://ai.api.cloud.yandex.net/v1', keys: 'https://aistudio.yandex.ru', suggest: [] },
  ollama: { name: 'Ollama, on this computer', wire: 'chat', base: 'http://127.0.0.1:11434/v1', local: true, suggest: [] },
  custom: { name: 'Any other', wire: 'chat', base: '', suggest: [] },
  plus: { name: 'Meg Plus', wire: 'chat', base: '', suggest: ['meg'] },
};

export class ModelError extends Error { constructor(msg, { status, retry, why, who } = {}) { super(msg); this.name = 'ModelError'; Object.assign(this, { status, retry, why, who }); this.long = [400, 413, 422, 500].includes(status) && /context (size|length|window)|exceeds? the (available )?context|too (long|many tokens|large)|maximum (context|prompt|input)|reduce the length|input is longer/i.test(msg); } }

async function* sse(res, signal) {
  const dec = new TextDecoder(); let buf = '';
  const reader = res.body.getReader();
  const quit = () => reader.cancel().catch(() => {});
  signal?.addEventListener('abort', quit, { once: true });
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (signal?.aborted) throw new Stopped();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.search(/\r?\n\r?\n/)) >= 0) {
        const block = buf.slice(0, i); buf = buf.slice(i).replace(/^\r?\n\r?\n/, '');
        const data = block.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trimStart()).join('\n');
        if (data && data !== '[DONE]') { const j = parseLoose(data); if (j) yield j; }
      }
    }
  } finally { signal?.removeEventListener('abort', quit); }
}

const b64 = i => `data:${i.mime};base64,${i.data}`;

const WIRE = {
  anthropic: {
    path: '/messages',
    head: key => ({ 'x-api-key': key, 'anthropic-version': '2023-06-01' }),
    body({ model, effort, system, messages, tools, max }) {
      const img = i => ({ type: 'image', source: { type: 'base64', media_type: i.mime, data: i.data } });
      const out = messages.map(m => {
        if (m.role === 'user') return { role: 'user', content: m.parts.map(p => p.image ? img(p.image) : { type: 'text', text: p.text || ' ' }) };
        if (m.role === 'tools') return { role: 'user', content: m.results.map(r => ({ type: 'tool_result', tool_use_id: r.id, is_error: !!r.error || undefined, content: [{ type: 'text', text: r.text || '(nothing)' }, ...(r.images ?? []).map(img)] })) };
        if (m.raw && m.via === 'anthropic') return { role: 'assistant', content: m.raw };
        return { role: 'assistant', content: [...(m.text ? [{ type: 'text', text: m.text }] : []), ...m.calls.map(c => ({ type: 'tool_use', id: c.id, name: c.name, input: c.input }))] };
      });
      const t = tools.map(x => ({ name: x.name, description: x.description, input_schema: x.schema }));
      if (t.length) t[t.length - 1].cache_control = { type: 'ephemeral' };
      return { model, max_tokens: max ?? 16000, stream: true, system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }], messages: again(join(out)), ...(t.length ? { tools: t } : {}), ...(effort ? { output_config: { effort } } : {}) };
    },
    async read(events, onText) {
      const blocks = []; const use = { in: 0, out: 0, cached: 0 }; let stop, text = '';
      for await (const e of events) {
        if (e.type === 'error') throw new ModelError(e.error?.message ?? 'The model stopped with an error.', { retry: /overload|rate|timeout/i.test(e.error?.type ?? '') });
        if (e.type === 'message_start') { const u = e.message?.usage ?? {}; const wrote = u.cache_creation_input_tokens ?? 0; if (wrote) use.wrote = wrote; use.in = (u.input_tokens ?? 0) + wrote; use.cached = u.cache_read_input_tokens ?? 0; }
        if (e.type === 'content_block_start') blocks[e.index] = { ...e.content_block, ...(e.content_block.type === 'tool_use' ? { json: '' } : {}) };
        if (e.type === 'content_block_delta') {
          const b = blocks[e.index], d = e.delta;
          if (d.type === 'text_delta') { b.text = (b.text ?? '') + d.text; text += d.text; onText?.(d.text); }
          else if (d.type === 'input_json_delta') b.json += d.partial_json;
          else if (d.type === 'thinking_delta') b.thinking = (b.thinking ?? '') + d.thinking;
          else if (d.type === 'signature_delta') b.signature = (b.signature ?? '') + d.signature;
        }
        if (e.type === 'message_delta') { stop = e.delta?.stop_reason ?? stop; use.out = e.usage?.output_tokens ?? use.out; }
      }
      const raw = blocks.filter(Boolean).map(({ json, ...b }) => b.type === 'tool_use' ? { ...b, input: parseLoose(json) ?? {} } : b).filter(b => b.type !== 'text' || b.text);
      return { text, calls: raw.filter(b => b.type === 'tool_use').map(b => ({ id: b.id, name: b.name, input: b.input })), raw, use, stop };
    },
  },
  openai: {
    path: '/responses',
    head: key => ({ authorization: `Bearer ${key}` }),
    body({ model, effort, system, messages, tools, max }) {
      const input = messages.flatMap(m => {
        if (m.role === 'user') return [{ role: 'user', content: m.parts.map(p => p.image ? { type: 'input_image', image_url: b64(p.image), detail: 'auto' } : { type: 'input_text', text: p.text || ' ' }) }];
        if (m.role === 'tools') return m.results.map(r => ({ type: 'function_call_output', call_id: r.id, output: r.images?.length ? [{ type: 'input_text', text: r.text || '(nothing)' }, ...r.images.map(i => ({ type: 'input_image', image_url: b64(i), detail: 'auto' }))] : r.text || '(nothing)' }));
        if (m.raw && m.via === 'openai') return m.raw;
        return [...(m.text ? [{ role: 'assistant', content: [{ type: 'output_text', text: m.text }] }] : []), ...m.calls.map(c => ({ type: 'function_call', call_id: c.id, name: c.name, arguments: JSON.stringify(c.input) }))];
      });
      return { model, stream: true, store: false, include: ['reasoning.encrypted_content'], instructions: system, input, max_output_tokens: max ?? 16000, ...(tools.length ? { tools: tools.map(t => ({ type: 'function', name: t.name, description: t.description, parameters: t.schema, strict: false })) } : {}), ...(effort ? { reasoning: { effort } } : {}) };
    },
    async read(events, onText) {
      let text = '', done, items = [];
      for await (const e of events) {
        if (e.type === 'response.output_text.delta') { text += e.delta; onText?.(e.delta); }
        if (e.type === 'response.output_item.done') items.push(e.item);
        if (e.type === 'response.completed' || e.type === 'response.incomplete') done = e.response;
        if (e.type === 'response.failed' || e.type === 'error') throw new ModelError(e.response?.error?.message ?? e.message ?? 'The model stopped with an error.', { retry: /rate|server|timeout/i.test(e.response?.error?.code ?? e.code ?? '') });
      }
      const u = done?.usage ?? {}, cached = u.input_tokens_details?.cached_tokens ?? 0;
      return { text, calls: items.filter(i => i.type === 'function_call').map(i => ({ id: i.call_id, name: i.name, input: parseLoose(i.arguments) ?? {} })), raw: items.map(({ status, ...i }) => i), use: { in: (u.input_tokens ?? 0) - cached, out: u.output_tokens ?? 0, cached }, stop: done?.status };
    },
  },
  chat: {
    path: '/chat/completions',
    head: key => (key ? { authorization: `Bearer ${key}` } : {}),
    body({ model, effort, system, messages, tools, max, vision = true, home }) {
      const out = [{ role: 'system', content: system }];
      const pic = i => ({ type: 'image_url', image_url: { url: b64(i) } });
      for (const m of messages) {
        if (m.role === 'user') { const has = vision && m.parts.some(p => p.image); out.push({ role: 'user', content: has ? m.parts.map(p => p.image ? pic(p.image) : { type: 'text', text: p.text || ' ' }) : m.parts.map(p => p.text ?? '[picture]').join('\n') || ' ' }); }
        else if (m.role === 'hand') out.push({ role: 'assistant', content: m.text || null, ...(m.calls.length ? { tool_calls: m.calls.map(c => ({ id: c.id, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.input) } })) } : {}) });
        else {
          for (const r of m.results) out.push({ role: 'tool', tool_call_id: r.id, content: r.text || '(nothing)' });
          // Most chat endpoints refuse pictures inside tool results, so they follow as a user turn.
          const pics = vision ? m.results.flatMap(r => r.images ?? []) : [];
          if (pics.length) out.push({ role: 'user', content: [{ type: 'text', text: 'What the screen shows now:' }, ...pics.map(pic)] });
        }
      }
      return { model, stream: true, stream_options: { include_usage: true }, messages: out, max_tokens: max ?? 16000, ...(tools.length ? { tools: tools.map(t => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.schema } })) } : {}), ...(home ? { cache_prompt: true, chat_template_kwargs: { enable_thinking: effort === 'high' }, ...(effort === 'high' ? { reasoning_budget_tokens: 700 } : {}) } : effort ? { reasoning_effort: effort } : {}) };
    },
    async read(events, onText) {
      let raw = '', text = '', stop, u = {}; const calls = [];
      for await (const e of events) {
        if (e.error) throw new ModelError(e.error.message ?? 'The model stopped with an error.', { retry: true });
        const c = e.choices?.[0]; if (e.usage) u = e.usage;
        if (!c) continue;
        if (c.delta?.content) { raw += c.delta.content; const now = spoken(raw); if (now.length > text.length) { onText?.(now.slice(text.length)); text = now; } }
        for (const t of c.delta?.tool_calls ?? []) { const k = calls[t.index ?? calls.length] ??= { id: '', name: '', args: '' }; if (t.id) k.id = t.id; if (t.function?.name) k.name += t.function.name; if (t.function?.arguments) k.args += t.function.arguments; }
        stop = c.finish_reason ?? stop;
      }
      const cached = u.prompt_tokens_details?.cached_tokens ?? 0;
      if (!calls.length) { const w = written(raw); if (w.length) return { text: spoken(raw.replace(CALL, '')).trim(), calls: w, use: { in: (u.prompt_tokens ?? 0) - cached, out: u.completion_tokens ?? 0, cached }, stop }; }
      return { text, calls: calls.filter(Boolean).map((k, i) => ({ id: k.id || `call_${Date.now()}_${i}`, name: k.name, input: parseLoose(k.args) ?? {} })), use: { in: (u.prompt_tokens ?? 0) - cached, out: u.completion_tokens ?? 0, cached }, stop };
    },
  },
};
/** Local models often think out loud between tags, or write a tool call as plain text. Neither is meant for the person. */
const OPEN = /<(think|thinking|reasoning)>/i, CALL = /<tool_call>[\s\S]*?(?:<\/tool_call>|$)|<function=[\w-]+>[\s\S]*?(?:<\/function>|$)/g;
export function spoken(raw) {
  let s = raw.replace(/<(think|thinking|reasoning)>[\s\S]*?<\/\1>\s*/gi, ''); const m = OPEN.exec(s); if (m) s = s.slice(0, m.index);
  const stray = s.search(/<\/(think|thinking|reasoning)>/i); if (stray >= 0) s = s.slice(stray).replace(/^<\/\w+>\s*/, '');
  const call = s.search(/<tool_call>|<function=/); if (call >= 0) s = s.slice(0, call);
  // Hold back the start of a tag until it is clear what it is.
  return s.replace(/<\/?[a-z_]{0,12}$/i, '').replace(/^\s+/, '');
}
export function written(raw) {
  const out = [], add = (name, input) => { if (name) out.push({ id: `call_${Date.now()}_${out.length}`, name, input: parseLoose(input) ?? {} }); };
  for (const [m] of String(raw).matchAll(CALL)) {
    const f = /<function=([\w-]+)>([\s\S]*?)(?:<\/function>|$)/.exec(m);
    if (f) { const input = {}; for (const [, k, v] of f[2].matchAll(/<parameter=([\w-]+)>\n?([\s\S]*?)\n?<\/parameter>/g)) { const j = /^\s*[[{\d"tfn]/.test(v) ? parseLoose(v) : null; input[k] = j ?? v; } add(f[1], input); continue; }
    const j = parseLoose(m.replace(/<\/?tool_call>/g, '')); if (j) add(j.name ?? j.function?.name, j.arguments ?? j.parameters ?? j.function?.arguments);
  }
  return out;
}

/** Everything said so far is read from the cache the next time round, at a tenth of the price or less. Without this, the tenth step of a job pays for the nine before it again. */
function again(list) { const m = list.at(-1), c = m?.content?.at(-1); if (m?.role !== 'user' || !c) return list; return [...list.slice(0, -1), { ...m, content: [...m.content.slice(0, -1), { ...c, cache_control: { type: 'ephemeral' } }] }]; }
/** Claude wants turns to alternate. Neighbours with the same role are merged. */
function join(list) { const out = []; for (const m of list) { const p = out[out.length - 1]; if (p?.role === m.role) p.content = [...p.content, ...m.content]; else out.push({ ...m }); } return out; }

/**
 * Picks the model, sends the turn, retries when a lab is busy and moves to the next model when one is down.
 * @param o.providers () => [{ id, kind, key, base, vision, prices }]
 */
/** What a request says about who is asking. */
const headOf = (p, wire) => { const m = p.kind === 'yandex' && /^\s*([\w-]{8,})\s*:\s*(\S+)\s*$/.exec(p.key ?? ''); return m ? { ...wire.head(m[2]), 'openai-project': m[1] } : wire.head(p.key); };
export class Models {
  constructor({ providers, fetch: f = (...a) => globalThis.fetch(...a), extra = {}, wait = sleep }) { this.providers = providers; this.fetch = f; this.extra = extra; this.wait = wait; }
  /** "anthropic/claude-opus-5-6" → which provider, which model. */
  resolve(name) {
    const i = String(name ?? '').indexOf('/'); const pid = i < 0 ? name : name.slice(0, i), model = i < 0 ? '' : name.slice(i + 1);
    if (this.extra[pid]) return { extra: this.extra[pid], model, pid };
    const p = this.providers().find(x => x.id === pid);
    return p ? { p, model, pid } : null;
  }
  ready() { return Object.keys(this.extra).length > 0 || this.providers().some(p => p.key || PROVIDERS[p.kind]?.local || p.kind === 'custom'); }
  brain(name) { return this.resolve(name)?.extra ?? null; }

  async turn(spec) {
    const chain = [...new Set([spec.model, ...(spec.fallbacks ?? [])].filter(Boolean))]; let last;
    for (const name of chain) {
      for (let n = 0; n < 3; n++) {
        let streamed = false;
        try {
          const r = await this.#once(name, { ...spec, onText: t => { streamed = true; spec.onText?.(t); } });
          return { ...r, model: name };
        } catch (e) {
          if (e instanceof Stopped || spec.signal?.aborted) throw new Stopped();
          last = e;
          const retry = e.retry || e.name === 'TypeError';
          if (streamed || !retry) break;
          if (n < 2) await this.wait(700 * 2 ** n + Math.random() * 300, spec.signal);
        }
      }
      if (chain.indexOf(name) < chain.length - 1) spec.onSwitch?.(name, last?.message);
    }
    // A dropped line has no words of its own that anybody would understand.
    if (last?.name === 'TypeError') { const r = this.resolve(spec.model); last = this.fault(this.called(r?.p), 0, last.message); }
    throw last ?? new ModelError('No model is connected yet.', { why: 'none' });
  }

  async #once(name, spec) {
    const r = this.resolve(name);
    if (!r) throw new ModelError(`"${name || 'No model'}" is not connected. Add its key in Settings.`, { why: 'none' });
    if (r.extra) return r.extra.turn({ ...spec, model: r.model });
    // The free model sleeps when nobody needs it. Asking it something wakes it up.
    if (r.p.wake) Object.assign(r.p, await r.p.wake(r.model));
    const kind = PROVIDERS[r.p.kind] ?? PROVIDERS.custom, wire = WIRE[kind.wire], base = (r.p.base || kind.base).replace(/\/$/, '');
    const res = await this.fetch(base + wire.path, { method: 'POST', signal: spec.signal, headers: { 'content-type': 'application/json', ...headOf(r.p, wire), ...(r.p.kind === 'plus' ? { 'x-meg-job': spec.job ?? 'small' } : {}) }, body: JSON.stringify(wire.body({ ...spec, model: r.model, vision: r.p.vision !== false, home: r.p.kind === 'home' })) });
    if (!res.ok) {
      const t = await res.text().catch(() => ''); const j = parseLoose(t); if (r.p.kind === 'plus' && j?.error?.type) throw new ModelError(j.error.message, { status: res.status, why: { over: 'plus', asleep: 'plus', slow: 'slow', much: 'much', pass: 'key' }[j.error.type] ?? 'reach', who: ['over', 'asleep'].includes(j.error.type) ? j.error.type : 'Meg Plus', retry: res.status >= 500 });
      throw this.fault(this.called(r.p), res.status, j?.error?.message ?? j?.message ?? t.slice(0, 200));
    }
    const out = await wire.read(sse(res, spec.signal), spec.onText);
    return { ...out, via: kind.wire, cost: costOf(priceOf(r.p, r.model), out.use) };
  }
  called(p) { return p ? p.name || (PROVIDERS[p.kind] ?? PROVIDERS.custom).name : ''; }
  /** What went wrong, in words, and as a short name so the page can say it in your language. */
  fault(who, status, msg) {
    const [why, say] = !status ? ['reach', `Could not reach ${who || 'the model'}. Are you online, and is it running?`] : status === 401 || status === 403 ? ['key', `${who} did not accept the key. Check it in Settings.`] : status === 404 ? ['gone', `${who} does not have that model. Pick another in Settings.`]
      : status === 429 ? ['slow', `${who} asks us to slow down. ${msg ?? ''}`.trim()] : status === 402 ? ['empty', `Your ${who} balance is empty.`] : [undefined, `${who}: ${msg || `error ${status}`}`]; return new ModelError(say, { status, why, who, retry: !status || status === 429 || status === 529 || status >= 500 });
  }
  /** The live list from the lab itself, so new models show up the day they ship. */
  async list(p) {
    const kind = PROVIDERS[p.kind] ?? PROVIDERS.custom, base = (p.base || kind.base).replace(/\/$/, '');
    const res = await this.fetch(`${base}/models${kind.wire === 'anthropic' ? '?limit=100' : ''}`, { headers: headOf(p, WIRE[kind.wire]) }).catch(e => { throw this.fault(this.called(p), 0, e.message); });
    if (!res.ok) throw this.fault(this.called(p), res.status, '');
    const j = await res.json(); const prices = {};
    const ids = (j.data ?? j.models ?? []).map(m => { const id = (m.id ?? m.name ?? '').replace(/^models\//, ''); if (m.pricing?.prompt) prices[id] = { in: m.pricing.prompt * 1e6, out: m.pricing.completion * 1e6 }; return id; }).filter(Boolean);
    return { ids, prices };
  }
}

