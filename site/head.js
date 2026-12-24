// The heading of a big sheet: the restaurant's name, its paydays, its emergency numbers, and the code that says whether the wall is still current.
// One plan, drawn twice: as HTML in the shop and on canvas for the print file. Measurements are inches on the 36-inch sheet.
import { EDGE, HEAD, SHEETS } from './sheet.js';
export const BIG = '"Big Shoulders Display","Noto Black","PingFang SC","PingFang TC","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
export const TEXT = '"Hanken Grotesk","PingFang SC","PingFang TC","Microsoft YaHei","Microsoft JhengHei","Noto Sans CJK SC","Noto Sans SC","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
const S = {
  staff: { en: 'Staff notices 2027', es: 'Avisos para el personal 2027', zh: '2027 年员工告示', hant: '2027 年員工告示', vi: 'Thông báo cho nhân viên 2027', ko: '2027년 직원 게시물', tl: 'Mga paunawa sa kawani 2027' },
  pay: { en: 'Paydays', es: 'Días de pago', zh: '发薪日', hant: '發薪日', vi: 'Ngày trả lương', ko: '급여일', tl: 'Araw ng sahod' },
  sos: { en: 'In an emergency', es: 'En una emergencia', zh: '紧急情况', hant: '緊急情況', vi: 'Khi khẩn cấp', ko: '비상 연락처', tl: 'Sa emergency' },
  all: { en: 'Ambulance, fire, police', es: 'Ambulancia, bomberos, policía', zh: '救护车、消防、警察', hant: '救護車、消防、警察', vi: 'Cứu thương, cứu hỏa, cảnh sát', ko: '구급차, 소방서, 경찰', tl: 'Ambulansya, bumbero, pulis' },
  hospital: { en: 'Hospital', es: 'Hospital', zh: '医院', hant: '醫院', vi: 'Bệnh viện', ko: '병원', tl: 'Ospital' },
  doctor: { en: 'Doctor', es: 'Médico', zh: '医生', hant: '醫生', vi: 'Bác sĩ', ko: '의사', tl: 'Doktor' },
  other: { en: 'Second doctor', es: 'Otro médico', zh: '备用医生', hant: '備用醫生', vi: 'Bác sĩ thứ hai', ko: '다른 의사', tl: 'Ibang doktor' },
  scan: { en: 'Still current? Scan.', es: '¿Al día? Escanee.', zh: '是否最新？扫码', hant: '是否最新？掃碼', vi: 'Còn mới? Quét mã.', ko: '최신인가요? 스캔', tl: 'Bago pa? I-scan.' },
};
const cjk = /[\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef\u3000-\u30ff]/;
// breaks text to a width; `m(text, weight, big)` is its width at size 1
export function wrap(text, width, size, wt, m, big = false) {
  const bits = String(text).match(new RegExp(`${cjk.source}|[^\\s\\u2e80-\\u9fff\\uac00-\\ud7af\\uff00-\\uffef]+\\s*|\\s+`, 'g')) ?? [], out = []; let line = '';
  for (const b of bits) { if (line && m((line + b).trimEnd(), wt, big) * size > width) { out.push(line.trimEnd()); line = ''; } line += b; }
  if (line.trim()) out.push(line.trimEnd()); return out;
}
export function plan({ name = '', place = '', lang = 'en', payday = '', hospital = '', doctor = '', doctor2 = '', ghost = '' }, m) {
  const t = [], r = [], say = k => S[k][lang] ?? S[k].en, put = (x, y, size, wt, s, big = false, dim = false) => { if (s) t.push({ x, y, size, wt, s, big, dim }); }, rule = (x, y, w) => r.push({ x, y, w });
  const N = name || ghost, wide = 15.3; let size = Math.min(2.45, wide / Math.max(.01, m(N, 900, true))), ls = [N];
  if (size < 1.3) { for (size = 1.3; size > .6 && (ls = wrap(N, wide, size, 900, m, true)).length > 2; size -= .04); }
  const c = cjk.test(N) ? .86 : .74, first = ls.length > 1 ? 1.02 : 1.92; ls.slice(0, 2).forEach((l, i) => put(EDGE - .03, EDGE + Math.min(first, size * c) + (ls.length > 1 ? i * size * 1.0 : Math.max(0, (1.84 - size * c) / 2)), size, 900, l, true, !name));
  put(EDGE, EDGE + 2.62, .5, 700, `${say('staff')}${lang === 'zh' || lang === 'hant' ? '，' : ', '}${place}`);
  const A = 16.9, B = 23.3, top = EDGE + .38; put(A, top, .46, 800, say('pay')); put(B, top, .46, 800, say('sos'));
  const pay = payday ? wrap(payday, 5.6, .4, 550, m).slice(0, 4) : []; pay.forEach((l, i) => put(A, top + .62 + i * .5, .4, 550, l)); if (!pay.length) [0, 1, 2].forEach(i => rule(A, top + .72 + i * .62, 5.5));
  const rows = [[say('all'), '911'], [say('hospital'), hospital], [say('doctor'), doctor], [say('other'), doctor2]]; let y = top + .56;
  for (const [k, v] of rows) { const w = m(k, 550) * .36; put(B, y, .36, 550, k); if (v) { let z = .38; while (m(v, 800) * z > 8.3 - w - .25 && z > .2) z -= .01; put(B + w + .22, y, z, 800, v); } else rule(B + w + .22, y + .05, 8.3 - w - .22); y += .485; }
  put(B, y, .36, 550, 'Cal/OSHA'); put(B + m('Cal/OSHA', 550) * .36 + .22, y, .38, 800, '833-579-0927');
  return { t, r, qr: { x: 36 - EDGE - 2.42, y: EDGE - .02, w: 2.42 }, note: { x: 36 - EDGE - 1.21, y: EDGE + 2.78, size: .29, s: say('scan') } };
}
const metric = () => { const x = document.createElement('canvas').getContext('2d'); return (s, wt, big) => { x.font = `${wt} 100px ${big ? BIG : TEXT}`; return x.measureText(s).width / 100; }; };
let ruler; export const measure = (...v) => (ruler ??= metric())(...v);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const u = v => +(v / .36).toFixed(3) + 'cqw';
export function html(info, m = measure, qr = '') {                       // the shop's copy: units are hundredths of the poster's width
  const p = plan(info, m);
  return p.t.map(b => `<span class="${b.big ? 'nm' : ''}${b.dim ? ' dim' : ''}" style="left:${u(b.x)};top:${u(b.y - b.size)};font-size:${u(b.size)};font-weight:${b.wt}">${esc(b.s)}</span>`).join('') + p.r.map(b => `<i style="left:${u(b.x)};top:${u(b.y)};width:${u(b.w)}"></i>`).join('')
    + `<b class="qr" style="left:${u(p.qr.x)};top:${u(p.qr.y)};width:${u(p.qr.w)}">${qr}</b><span class="mid" style="left:${u(p.note.x)};top:${u(p.note.y - p.note.size)};font-size:${u(p.note.size)};font-weight:700">${esc(p.note.s)}</span>`;
}
export function paint(info, size, url, dpi = 220) {                      // the print file's copy
  const k = SHEETS[size][0] / 36, H = (EDGE + 3.05) * k, c = document.createElement('canvas'), z = dpi * k; c.width = Math.round(36 * z); c.height = Math.round(H * dpi); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000';
  const p = plan(info, measure); for (const b of p.t) if (!b.dim) { x.font = `${b.wt} ${b.size * z}px ${b.big ? BIG : TEXT}`; x.fillText(b.s, b.x * z, b.y * z); }
  for (const b of p.r) x.fillRect(b.x * z, b.y * z, b.w * z, .025 * z);
  const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), s = Math.floor(p.qr.w * z / n), o = p.qr.x * z + (p.qr.w * z - s * n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect(Math.round(o) + j * s, Math.round(p.qr.y * z) + i * s, s, s);
  x.textAlign = 'center'; x.font = `700 ${p.note.size * z}px ${TEXT}`; x.fillText(p.note.s, p.note.x * z, p.note.y * z); return { canvas: c, h: H };
}
