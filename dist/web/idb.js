/** Everything Meg knows, kept in this browser and nowhere else. The phone app and guests of the website use the same small shelf. */
const wish = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
export async function shelf(name = 'meg') {
  const open = () => new Promise((ok, no) => { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore('all'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); let db;
  /* Some browsers now and then leave the first question without an answer. A look at the list wakes them, and the second one comes through. */
  const first = open(); db = await Promise.race([first, new Promise(ok => setTimeout(ok, 2500))]) ?? await Promise.any([first, Promise.resolve(indexedDB.databases?.()).catch(() => {}).then(open)]);
  /* A page that is left, or one in the way of another, lets go. When you come back to it, it takes hold again. */
  const let_ = () => { db?.close(); db = null; }; db.onversionchange = let_; addEventListener('pagehide', let_); addEventListener('pageshow', e => { if (e.persisted && !db) open().then(d => { db = d; db.onversionchange = let_; }, () => {}); });
  const box = (w = 'readwrite') => db.transaction('all', w).objectStore('all');
  navigator.storage?.persist?.().catch(() => {});
  return { async load() { return wish(box('readonly').getAll()); }, put(kind, id, data) { try { box().put({ kind, id, data: structuredClone(data) }, `${kind}/${id}`); } catch (e) { console.error(e); } }, drop(kind, id) { try { box().delete(`${kind}/${id}`); } catch (e) { console.error(e); } } };
}
