import { opened, sheetIn } from './read.js';
/**
 * Where there is no computer behind her, in the live version and in the phone's app, the files you attach are read right there. What is
 * in them is kept with everything else, the files themselves are not. She can read here, and what she writes goes where you can see it.
 */
const MOST = 6e5, KEEP = 24, key = (id, path) => `${id}/${path}`;
export class Folder {
  /**
   * @param o.lighter makes pictures small enough to be kept. Without it they last until the page is closed.
   * @param o.see says what is in pictures, for a place where a tool can only answer in words.
   */
  constructor(store, lang = () => 'en', { lighter, see } = {}) { Object.assign(this, { store, lang, lighter, see, pictures: new Map(), raw: new Map() }); }
  /** Reads a file and keeps what is in it. Gives the name it has from now on. */
  async put(handId, name, bytes) {
    const clean = String(name).replace(/[^\p{L}\p{N}._ -]/gu, '_') || 'file', path = `uploads/${clean}`; let r; try { r = await opened(bytes, path, { lang: this.lang() }); } catch (e) { r = { text: '', note: e.message, locked: !!e.locked }; }
    this.raw.set(key(handId, path), bytes); for (const k of [...this.raw.keys()].slice(0, -8)) this.raw.delete(k);
    this.store.put('given', { id: key(handId, path), handId, path, text: r.text.slice(0, MOST), main: r.main && r.main !== r.text ? r.main.slice(0, MOST) : undefined, about: r.about, note: r.note, pics: r.images?.length || undefined, at: Date.now(), size: bytes.length }); if (r.images) { this.pictures.set(key(handId, path), r.images); const l = await this.lighter?.(r.images).catch(() => null); if (l?.length && this.store.get('given', key(handId, path))) this.store.patch('given', key(handId, path), { photos: l }); }
    for (const x of this.store.list('given').sort((a, b) => b.at - a.at).slice(KEEP)) { this.store.drop('given', x.id); this.pictures.delete(x.id); } return { name: path, about: r.about, note: r.note };
  }
  /** Without anything in it there is no need for the tool that reads it. */
  get any() { return this.store.list('given').length > 0; }
  /** `eyes`: whoever asks can look at pictures. */
  async op(handId, { op, path, eyes }) {
    const mine = this.store.list('given', x => x.handId === handId); if (op === 'list') return { text: mine.map(x => `${x.path}${x.about ? ` (${x.about})` : ''}`).join('\n') || 'Empty. What they attach to a message ends up here.' };
    if (op === 'raw') { const p = String(path ?? '').replace(/^\/+/, ''), x = mine.find(x => x.path === p || x.path === `uploads/${p}`); return { bytes: x && this.raw.get(x.id) }; }
    if (op !== 'read') throw new Error('Here you can only read what they attached. Write with make, so that they can see it.'); const [p, sheet] = sheetIn(String(path ?? '').replace(/^\/+/, '')), x = mine.find(x => x.path === p) ?? mine.find(x => x.path === `uploads/${p}`) ?? this.store.list('given').find(x => x.path === p); if (!x) throw new Error(`There is no file called ${path}.`);
    if (sheet) { const m = new RegExp(`\\[Sheet "${sheet.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}", \\d+ rows(?:, hidden)?\\]\\n([\\s\\S]*?)(?=\\n\\n\\[Sheet "|\\n\\n\\(One sheet alone|$)`, 'i').exec(x.text); if (!m) throw new Error(`There is no sheet "${sheet}" in it.`); return { text: m[1], main: m[1] }; } const l = this.pictures.get(x.id) ?? x.photos; if (!eyes && this.see && l?.length) { const seen = x.seen ?? await this.see(l); if (!x.seen) this.store.patch('given', x.id, { seen }); return { text: seen, about: x.about, note: x.note }; }
    return { text: x.text || `(${x.note ?? (x.pics ? 'This is a picture.' : 'There is nothing in it that can be read.')})`, main: x.main, about: x.about, note: x.note, images: l };
  }
}
