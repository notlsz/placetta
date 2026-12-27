import { Practice } from './practice.js';
// Practises until it is switched off, away from the page, so nothing on it ever waits.
onmessage = async ({ data }) => { const p = await Practice.load(data.state); postMessage({ up: 1 }); for (;;) { await p.lesson(); postMessage({ s: p.s }); await new Promise(ok => setTimeout(ok, 0)); } };
