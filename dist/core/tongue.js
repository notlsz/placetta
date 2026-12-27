/** The languages the interface is written in, each under its own name. */
export const LANGS = { en: 'English', 'en-GB': 'English (UK)', fr: 'Français', de: 'Deutsch', it: 'Italiano', es: 'Español', nl: 'Nederlands', 'pt-BR': 'Português', pl: 'Polski', ro: 'Română', sv: 'Svenska', nb: 'Norsk', da: 'Dansk', ru: 'Русский', tr: 'Türkçe', ar: 'العربية', he: 'עברית', hi: 'हिन्दी', bn: 'বাংলা', th: 'ไทย', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu', fil: 'Filipino', ja: '日本語', ko: '한국어', 'zh-HK': '廣東話', 'zh-TW': '繁體中文', 'zh-CN': '简体中文' };
/** Written from right to left. */
export const rtl = tag => /^(ar|he|iw|fa|ur)\b/.test(String(tag ?? ''));
/** Other names browsers and phones have for the same language. */
const SAME = { no: 'nb', nn: 'nb', iw: 'he', tl: 'fil', in: 'id' };
/** The nearest of them for whatever a browser, a phone or a region says: nl-BE is nl, zh-Hant-HK is zh-HK, fi is English. */
export function tongue(tag, among = LANGS) {
  const s = String(tag || 'en').replace('_', '-'); if (among[s]) return s; const [l0, ...rest] = s.split('-'), l = SAME[l0] ?? l0, r = rest.join('-').toUpperCase();
  if (l === 'zh' || l === 'yue') { const k = l === 'yue' || /HK|MO/.test(r) ? 'zh-HK' : /TW|HANT/.test(r) ? 'zh-TW' : 'zh-CN'; return among[k] ? k : among['zh-TW'] && k !== 'zh-CN' ? 'zh-TW' : 'zh-CN'; }
  if (l === 'pt') return among['pt-BR'] ? 'pt-BR' : 'en'; if (l === 'en') return among['en-GB'] && /^(GB|IE|AU|NZ|ZA|IN|HK|SG|MT|MY|PK|BD|AE|KE|NG)$/.test(r) ? 'en-GB' : 'en'; return among[l] ? l : among['en-GB'] ? 'en-GB' : 'en';
}
