import { question, where } from '../core/job.js';
/**
 * Who writes the day for a job nobody has prepared: Claude on a page inside Claude, or the cloud of the website. The cheapest model does,
 * a day is about nine hundred words. Undefined when there is nobody to ask, then only the prepared jobs have a day of their own.
 */
const soon = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise(ok => setTimeout(ok, ms, null))]);
export async function writer({ lang, region, cloud }) {
  if (globalThis.claude?.use) { const got = globalThis.claude.use('sample'); let sample; Promise.resolve(got).then(s => { sample = s; }).catch(() => {}); return async ({ job, onText, signal }) => { sample ??= await soon(got, 9000); if (!sample) return null; return { text: (await sample(question(job, where(lang, region)), { model: 'claude-haiku-5-5', modelTier: 'default', signal, cache: { gcTime: 300000 }, onText: ({ text }) => onText(text) })).text }; }; }
  if (cloud == null) return undefined;
  return async ({ job, onText, signal }) => { const r = await fetch(`${cloud}/api/job`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ job, lang, region }), signal }); if (!r.ok) return null; let s = ''; const dec = new TextDecoder(), read = r.body.getReader(); for (;;) { const { done, value } = await read.read(); if (done) return { text: s, id: r.headers.get('x-meg-day') }; s += dec.decode(value, { stream: true }); onText(s); } };
}
