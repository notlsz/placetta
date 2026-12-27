// Sound in plain numbers: changing the rate, phone audio, WAV files, loudness. No dependencies, no native code.

/** Changes the sample rate without the harsh edges a simple skip would leave. */
export function resample(x, from, to) {
  if (from === to || !x.length) return Float32Array.from(x);
  const n = Math.floor(x.length * to / from), out = new Float32Array(n), step = from / to, cut = Math.min(1, to / from) * .94, half = Math.ceil(8 / cut);
  for (let i = 0; i < n; i++) {
    const c = i * step, a = Math.max(0, Math.ceil(c - half)), b = Math.min(x.length - 1, Math.floor(c + half)); let s = 0, w = 0;
    for (let j = a; j <= b; j++) { const d = c - j, p = Math.PI * d * cut, k = (d === 0 ? 1 : Math.sin(p) / p) * (.5 + .5 * Math.cos(Math.PI * d / (half + 1))); s += x[j] * k; w += k; }
    out[i] = w ? s / w : 0;
  } return out;
}
export const toInt16 = f => { const o = new Int16Array(f.length); for (let i = 0; i < f.length; i++) o[i] = Math.max(-32768, Math.min(32767, Math.round(f[i] * 32767))); return o; };
export const toFloat = p => { const o = new Float32Array(p.length); for (let i = 0; i < p.length; i++) o[i] = p[i] / 32768; return o; };
export const loud = x => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / (x.length || 1)); };
export const join = list => { const o = new Float32Array(list.reduce((a, x) => a + x.length, 0)); let i = 0; for (const x of list) { o.set(x, i); i += x.length; } return o; };

// The two ways phone lines have packed sound since 1972.
export const ulaw = s => { const m = s < 0 ? 0x80 : 0; let v = Math.min(32635, Math.abs(s)) + 132, e = 7; for (let k = 0x4000; e > 0 && !(v & k); k >>= 1) e--; return ~(m | e << 4 | v >> e + 3 & 15) & 255; };
const UN = Int16Array.from({ length: 256 }, (_, b) => { b = ~b & 255; const e = b >> 4 & 7, v = ((b & 15) << 3) + 132 << e; return b & 0x80 ? 132 - v : v - 132; });
export const unulaw = b => UN[b];
export const alaw = s => { const m = s >= 0 ? 0xd5 : 0x55; let v = Math.min(32767, s < 0 ? -s - 1 : s) >> 3, e = 0; while (v > 31 && e < 7 && v > (32 << e) - 1) e++; return (e < 1 ? v >> 1 : e << 4 | v >> e & 15) ^ m; };
const AN = Int16Array.from({ length: 256 }, (_, b) => { b ^= 0x55; const e = b >> 4 & 7, q = b & 15, v = e ? (q << 4) + 264 << e - 1 : (q << 4) + 8; return b & 0x80 ? v : -v; });
export const unalaw = b => AN[b];

/** A WAV file. Pass two channels to keep both sides of a call apart. */
export function wav(channels, rate) {
  const c = channels.length, n = Math.max(...channels.map(x => x.length)), b = new Uint8Array(44 + n * c * 2), d = new DataView(b.buffer), t = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
  t(0, 'RIFF'); d.setUint32(4, 36 + n * c * 2, true); t(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, c, true); d.setUint32(24, rate, true); d.setUint32(28, rate * c * 2, true); d.setUint16(32, c * 2, true); d.setUint16(34, 16, true); t(36, 'data'); d.setUint32(40, n * c * 2, true);
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) d.setInt16(44 + (i * c + k) * 2, Math.max(-32768, Math.min(32767, Math.round((channels[k][i] ?? 0) * 32767))), true);
  return b;
}
export function unwav(b) {
  const d = new DataView(b.buffer, b.byteOffset, b.byteLength); let i = 12, rate = 16000, c = 1, bits = 16;
  while (i + 8 <= b.length) { const id = String.fromCharCode(...b.subarray(i, i + 4)), n = d.getUint32(i + 4, true); if (id === 'fmt ') { c = d.getUint16(i + 10, true); rate = d.getUint32(i + 12, true); bits = d.getUint16(i + 22, true); } if (id === 'data') { if (bits !== 16) throw new Error('Only 16-bit sound files work here.'); const m = Math.floor(Math.min(n, b.length - i - 8) / 2 / c), out = new Float32Array(m); for (let k = 0; k < m; k++) { let s = 0; for (let j = 0; j < c; j++) s += d.getInt16(i + 8 + (k * c + j) * 2, true); out[k] = s / c / 32768; } return { samples: out, rate }; } i += 8 + n + (n & 1); }
  throw new Error('That is not a sound file.');
}

/** Turns an answer into words worth saying: no markup, no addresses, no emoji. */
export const spokenText = s => String(s ?? '').replace(/```[\s\S]*?```/g, ' ').replace(/!?\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/https?:\S+/g, '').replace(/^\s*[-*•]\s+/gm, '').replace(/^\s*\|.*\|\s*$/gm, '').replace(/[*_#`>|~]/g, '').replace(/\p{Extended_Pictographic}/gu, '').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim();
/** Cuts text into pieces short enough to start speaking at once. Returns what is ready and what still has to wait. */
export function sentences(text, done = true) {
  const out = []; let rest = text;
  for (;;) { const m = /^[\s\S]*?(?:[.!?…]+["”’)\]]*(?=\s)|[。！？…]+["”』」）]*|\n)/.exec(rest) ?? (rest.length > 220 ? /^[\s\S]{80,200}?(?:[,;:](?=\s)|[，、；：])/.exec(rest) : null); if (!m) break; const s = m[0]; if (/(?:^|\s)(?:Mr|Mrs|Ms|Dr|St|No|vs|e\.g|i\.e|z\.B|M|Mme|Sr|Sra)\.$/.test(s.trim()) || /\d\.$/.test(s.trim()) && !out.length && s.trim().length < 4) { const more = /^[\s\S]*?(?:[.!?…]+(?=\s)|[。！？]+|\n)/.exec(rest.slice(s.length)); if (!more) break; out.push((s + more[0]).trim()); rest = rest.slice(s.length + more[0].length); continue; } if (s.trim()) out.push(s.trim()); rest = rest.slice(s.length); }
  if (done && rest.trim()) { out.push(rest.trim()); rest = ''; }
  return { ready: out, rest };
}

const LAST = /(?:^|\s)(?:and|but|or|so|because|if|when|then|to|the|a|of|for|with|at|in|on|by|from|my|your|his|her|is|are|was|um+|uh+|like|can you|could you|i want|i need|und|aber|oder|weil|wenn|dass|der|die|das|ein|eine|für|mit|zu|äh+|ähm|et|mais|ou|parce que|si|que|le|la|les|un|une|de|du|pour|avec|euh+|y|pero|o|porque|el|los|las|una|para|con|eh+|e|ma|perché|se|il|lo|gli|uno|di|per|mas|ou|porque|os|as|um|uma|com|é)$/i, LASTC = /(?:然后|然後|就是|那个|那個|这个|這個|还有|還有|因为|因為|所以|但是|如果|嗯|呃|和|把|给|給|えっと|えーと|あの|その|それで|から|ので|けど|で|と|を|に|が|は|の|그리고|그런데|근데|그래서|음|어|저|을|를|에|이|가|은|는)[,，、…\s]*$/;
/** People pause in the middle of a thought. This says whether what they said so far can stand on its own. */
export const unfinished = s => { s = String(s ?? '').trim(); if (/[?？!！]$/.test(s)) return false; const bare = s.replace(/[.。,，、…\s]+$/, ''); return LAST.test(bare) || LASTC.test(bare) || /[,，、…]$/.test(s) || !/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(bare) && bare.split(/\s+/).length < 2; };
/** The voices of this device that belong to a language, the best first: from the same country, then the natural ones. Cantonese is never read out in Mandarin. */
/** Devices have older names for some languages. */
const root = l => { const r = l.split('-')[0]; return { no: 'nb', nn: 'nb', iw: 'he', tl: 'fil', in: 'id' }[r] ?? r; };
export function voicesFor(all, lang) { const tag = v => v.lang.replace('_', '-').toLowerCase(), l = lang.toLowerCase(), hk = /^zh-hk/.test(l), here = v => hk ? /^(zh-hk|yue)/.test(tag(v)) : tag(v) === l, fine = v => /natural|premium|enhanced|siri/i.test(v.name), much = v => (here(v) ? 2 : 0) + (fine(v) ? 1 : 0); return all.filter(v => hk ? here(v) : root(tag(v)) === root(l) && !/^zh-hk/.test(tag(v))).sort((a, b) => much(b) - much(a)); }
