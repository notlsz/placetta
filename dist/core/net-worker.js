import { Net } from './net.js';
// Practising takes a minute of hard thinking, so it happens here and the page stays smooth.
let stop = null;
self.onmessage = async ({ data: m }) => { if (m.stop) return stop?.abort(); stop = new AbortController(); try { const net = m.from ? await Net.load(m.from) : await Net.make(m.make), score = await net.learn(m.clip, { ...m.how, signal: stop.signal, onStep: s => self.postMessage({ step: s }) }); self.postMessage({ done: net.save(), score }); } catch (e) { self.postMessage({ error: e.message || 'It could not learn from that.' }); } };
