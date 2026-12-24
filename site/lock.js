// A crew's names are scrambled on the phone that types them. The key rides behind the # of the crew's link, which browsers never send, and the owner's page
// works out the same key from its own secret link. So what is stored is a date and scrambled text. The checkout knows that secret link too, so the promise on the
// page is about the records we keep (nothing readable in them), never that we couldn't.
const te = new TextEncoder(), td = new TextDecoder(), S = globalThis.crypto.subtle, A32 = 'abcdefghjkmnpqrstuvwxyz23456789';
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function derive(session, what, bytes) { const k = await S.importKey('raw', te.encode(session), 'HKDF', false, ['deriveBits']); return new Uint8Array(await S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('post no fines 2027'), info: te.encode(what) }, k, bytes * 8)); }
export const codeOf = async session => [...await derive(session, 'code', 14)].map(b => A32[b % 31]).join('');
export async function crewOf(session) { const code = await codeOf(session), key = b64(await derive(session, 'names', 16)); return { code, key, link: code + key }; }      // link: 14 letters the server knows, then 22 it never sees
export function readLink(hash) {                                            // what follows the # of the crew's link
  const m = /^([a-z2-9]{14})([A-Za-z0-9_-]{22})$/.exec(hash); return m && { code: m[1], key: m[2] }; }
const use = key => S.importKey('raw', un64(key), 'AES-GCM', false, ['encrypt', 'decrypt']);
export async function lock(key, text) { const t = te.encode(String(text)), full = new Uint8Array(160 * Math.max(1, Math.ceil(t.length / 160))).fill(32); full.set(t); const iv = globalThis.crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv }, await use(key), full)), u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); return b64(u); }      // padded to 160 bytes, so a length says nothing either
export async function unlock(key, text) { try { const u = un64(text); return td.decode(await S.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, await use(key), u.slice(12))).trimEnd(); } catch { return null; } }
