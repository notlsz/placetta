import code from './jpeg.wasm.js';
let m;
/** Opens a JPEG picture: { w, h, data } with four numbers a point. The numbers are only good until the next one is opened. */
export async function jpegs() {
  m ??= (await WebAssembly.instantiate(Uint8Array.from(atob(code), c => c.charCodeAt(0)))).instance.exports;
  return b => { m.again(); const at = m.room(b.length); new Uint8Array(m.memory.buffer, at, b.length).set(b); const p = m.open(at, b.length); if (!p) throw new Error('This picture cannot be opened.'); return { w: m.width(), h: m.height(), data: new Uint8ClampedArray(m.memory.buffer, p, m.width() * m.height() * 4) }; };
}
