/* npm run test:ask-ear: what /ask does with a sound (src/site/ask-ear.ts, src/ask/heard.ts, src/site/askEar.ts).
     1. The model is the one it was checked with, byte for byte, and what it's shown is drawn right.
     2. It hears: sounds made from numbers here (a police siren, a ringing line, a tune, noise, nothing at all), so no recording has
        to be kept in the repo. On recordings of real dogs, bars, bees and fireworks it was checked by hand on 2026-12-31 (docs/VOICE.md).
     3. A microphone's own rate, brought down to the model's, keeps what it had and lets nothing fold back into it.
     4. Every sound means a permission of the place it's in, in twelve cities, or says that it needs none; and a sound that isn't
        clearly there is nothing at all. */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { features, hear, load } from "../src/site/ask-ear";
import { to16k } from "../src/site/askEar";
import { hears, start } from "../src/site/ask-engine";
import { NOISES, noisesIn } from "../src/ask/heard";

const ROOT = process.cwd(), file = (p: string) => readFileSync(`${ROOT}/${p}`), ab = (b: Buffer) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer;
let good = 0, bad = 0; const ok = (x: unknown, what: string, more = "") => { if (x) { good++; console.log(`ok   ${what}`); } else { bad++; console.log(`FAIL ${what}${more ? `: ${more}` : ""}`); } };

/* 1 */
const model = file("site/media/ask/ear.onnx"), RATE = 16000, LONG = 2.5, T = Math.PI * 2;
ok(createHash("sha256").update(model).digest("hex") === "73aa22e783115f6a4ae169b36089907e07d0fd44795595eddea9c1bfc74cc945" && model.length === 6133417, "the model is the one that was checked, 6.1 MB");
const make = (f: (t: number, i: number) => number) => Float32Array.from({ length: RATE * LONG }, (_, i) => f(i / RATE, i)), sweep = (f: (t: number) => number, loud = .3) => { let a = 0; return make((t) => { a += (T * f(t)) / RATE; return loud * (Math.sin(a) + .5 * Math.sin(2 * a) + .3 * Math.sin(3 * a)); }); };
let seed = 7; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647) * 2 - 1;
{ const F = features(make((t) => .3 * Math.sin(T * 1000 * t))), row = Array.from({ length: 64 }, (_, b) => F.feats[b * F.frames + 100]), top = row.indexOf(Math.max(...row)), mel = (f: number) => 1127 * Math.log(1 + f / 700), step = (mel(8000) - mel(20)) / 65, near = Math.round((mel(1000) - mel(20)) / step) - 1; ok(F.frames === 250 && top === near, "a tone of 1,000 Hz lights the bin it belongs in, a column every hundredth of a second", `${F.frames} columns, bin ${top}, not ${near}`); const all = Array.from(F.feats), hi = Math.max(...all); ok(Math.min(...all) >= hi - 120.001 && all.every(Number.isFinite), "and nothing is further than 120 dB under the loudest"); const Z = features(new Float32Array(RATE)); ok(Array.from(Z.feats).every(Number.isFinite), "silence is a number too"); }

/* 2 */
await load({ model: ab(model), wasm: ab(file("node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm")) });
const best = (p: Float32Array) => p.indexOf(Math.max(...p)), heard = async (x: Float32Array) => { const p = await hear(x); return { p, top: best(p), ids: noisesIn(p).map((q) => q.id) }; }, NOTES = [0, 4, 7, 12, 7, 4, 5, 9, 12, 5];
const tune = make((t) => { const k = Math.floor(t / .25), f = 220 * 2 ** (NOTES[k % 10] / 12), u = t % .25; return .3 * Math.exp(-u * 7) * (Math.sin(T * f * t) + .5 * Math.sin(T * 2 * f * t) + .25 * Math.sin(T * 3 * f * t)); }), yelp = sweep((t) => 700 + 800 * Math.abs(((t * 3.2) % 1) * 2 - 1));
{ const s = await heard(yelp); ok(s.ids[0] === "alarm" && s.p[396] > .3, "a police siren is an alarm", `${s.ids} ${s.top} ${s.p[396].toFixed(2)}`); }
{ const s = await heard(tune); ok(s.ids[0] === "music" && s.p[137] > .6, "a tune is music", `${s.ids} ${s.p[137].toFixed(2)}`); }
{ const s = await heard(make((t) => ((t % 2) < 1.4 ? .2 * (Math.sin(T * 440 * t) + Math.sin(T * 480 * t)) : 0))); ok([393, 394].includes(s.top) && !s.ids.length, "a ringing line is a ringing line, and asks for nothing", `${s.ids} ${s.top}`); }
{ const s = await heard(make(() => .2 * rnd())); ok([520, 513, 515, 521].includes(s.top) && !s.ids.length, "noise is noise, and asks for nothing", `${s.ids} ${s.top}`); }
{ const s = await heard(new Float32Array(RATE * LONG)); ok(s.top === 500 && !s.ids.length, "a silent room is silent", `${s.ids} ${s.top}`); }
{ const t = performance.now(); for (let i = 0; i < 5; i++) await hear(tune); const ms = (performance.now() - t) / 5; ok(ms < 700, `two and a half seconds are heard in ${ms.toFixed(0)} ms`); }

/* 3 */
for (const rate of [44100, 48000]) {
  const n = Math.round(rate * LONG), up = new Float32Array(n), down = new Float32Array(n); for (let i = 0; i < n; i++) { up[i] = .3 * Math.sin((T * 1000 * i) / rate); down[i] = .3 * Math.sin((T * 11000 * i) / rate); } const a = to16k(up, rate), b = to16k(down, rate), rms = (x: Float32Array) => { let e = 0; for (let i = 800; i < x.length - 800; i++) e += x[i] * x[i]; return Math.sqrt(e / (x.length - 1600)); };
  let off = 0; for (let i = 800; i < a.length - 800; i++) off = Math.max(off, Math.abs(a[i] - .3 * Math.sin((T * 1000 * i) / RATE))); ok(Math.abs(a.length - RATE * LONG) <= 1 && off < .004, `from ${rate} Hz a tone arrives as it left`, off.toFixed(5)); ok(rms(b) < rms(a) * .03, "and one too high for the model doesn't come back as another", (rms(b) / rms(a)).toFixed(4));
  const long = new Float32Array(n); { let ph = 0; for (let i = 0; i < n; i++) { const t = i / rate, f = 700 + 800 * Math.abs(((t * 3.2) % 1) * 2 - 1); ph += (T * f) / rate; long[i] = .3 * (Math.sin(ph) + .5 * Math.sin(2 * ph) + .3 * Math.sin(3 * ph)); } } const s = await heard(to16k(long, rate)); ok(s.ids[0] === "alarm", `the siren at ${rate} Hz is still a siren`, String(s.ids));
}

/* 4 */
const p0 = new Float32Array(527); ok(!noisesIn(p0).length, "nothing likely is nothing heard"); p0[74] = .41; ok(!noisesIn(p0).length, "a dog that may not be one isn't one"); p0[74] = .5; p0[137] = .8; ok(noisesIn(p0).map((x) => x.id).join() === "music,dog", "the likeliest comes first");
{ const ids = NOISES.map((x) => x.id), all = NOISES.flatMap((x) => x.is); ok(new Set(ids).size === ids.length && new Set(all).size >= all.length - 3 && all.every((i) => i >= 0 && i < 527), "every sound is one the model knows"); }
const names = file("site/where.txt").toString("utf8"); await start({ "/where.txt": names, "/guides/plan/index.json": file("site/guides/plan/index.json").toString("utf8") });
globalThis.fetch = (async (u: string) => { try { const b = file(`site${u}`); return new Response(new Uint8Array(b)); } catch { return new Response("", { status: 404 }); } }) as typeof fetch;
const CITIES = ["Los Angeles", "New York", "Miami", "Austin", "London", "Paris", "Berlin", "Tokyo", "Dubai", "Sydney", "Toronto", "Singapore"];
let rows = 0, own = 0; const odd: string[] = [];
for (const c of CITIES) {
  const h = await hears({ here: c, id: 1 }); if (!h.as?.a.place) { odd.push(`${c}: no place`); continue; }
  for (const x of NOISES) { const q = h.heard[x.id]; if (!q) { odd.push(`${c}: ${x.id} is missing`); continue; } if (x.free) { if (q.row || !q.free?.en || !q.free.zh) odd.push(`${c}: ${x.id} is free and says something else`); continue; } if (!q.row) continue; rows++; if (q.row.sure) own++; if (!q.row.name.en || !q.row.name.zh || !q.row.by.en) odd.push(`${c}: ${x.id} has no name or office`); if (/undefined|\{p\}/.test(JSON.stringify(q))) odd.push(`${c}: ${x.id} ${JSON.stringify(q).slice(0, 120)}`); if (c !== "Los Angeles" && /Los Angeles|California/.test(JSON.stringify(q.row))) odd.push(`${c}: ${x.id} is told about California`); }
}
ok(!odd.length && rows > CITIES.length * 14, `in twelve cities every sound means that city's own permission: ${rows} rows, ${own} from an official page`, odd.slice(0, 6).join(" | "));
{ const h = (await hears({ here: "Los Angeles", id: 2 })).heard, n = (id: string) => h[id]?.row?.name.en ?? ""; ok(/dog licen/i.test(n("dog")) && /gather/i.test(n("crowd")) && /health/i.test(n("kitchen")) && /firework/i.test(n("fireworks")) && /music/i.test(n("music")) && /ASCAP/.test(h.music.row!.by.en), "in Los Angeles: a dog, a crowd, a kitchen, fireworks and a song are each what they should be", ["dog", "crowd", "kitchen", "fireworks", "music"].map(n).join(" | ")); ok(h.sneeze.free?.en === "Bless you.", "and a sneeze is blessed"); }
{ const h = (await hears({ here: "Tokyo", id: 3 })).heard; ok(h.music.row?.by.en === "JASRAC", "in Tokyo a song is JASRAC's"); }

console.log(`${good} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
