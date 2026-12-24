// Builds what a buyer prints, in the buyer's own browser: the posters, the small signs and the crew's notices. Official pages go in as they are;
// the only thing ever written on one is the owner's answer in a blank the agency left for it.
import { wall, clean, news, PLACES, LANGS, code } from './rules.js';
import { layout, BOOKLET, EDGE } from './sheet.js';
import { paint, plan, measure, BIG, TEXT } from './head.js';

const SIZE = { letter: [612, 792], legal: [612, 1008], tabloid: [792, 1224] };
export const HOME = 'https://www.placetta.com/postnofines/';              // the code on a printed poster has to work all year, so it never points anywhere else
export const WORDS = {
  where: { crew: ['Crew wall', '员工墙', '員工牆', 'Pared del personal'], kitchen: ['Kitchen, storeroom, dishwashing', '厨房、储藏区、洗碗区', '廚房、儲藏區、洗碗區', 'Cocina, almacén y lavado'], sink: ['Every hand sink', '每个洗手池', '每個洗手池', 'Cada lavamanos'], door: ['Every public entrance', '每个顾客入口', '每個顧客入口', 'Cada entrada del público'],
    guest: ['Where guests can see it', '顾客看得到的地方', '顧客看得到的地方', 'A la vista de los clientes'], bar: ['The bar', '吧台', '吧台', 'La barra'], hand: ['Into every worker’s hands', '发到每位员工手上', '發到每位員工手上', 'En manos de cada empleado'] },
  how: { crew: ['Where every worker passes each shift, like the break area or the time clock.', '每位员工每天都会经过的地方，例如休息区或打卡机旁。', '每位員工每天都會經過的地方，例如休息區或打卡機旁。', 'Donde todo el personal pasa en cada turno, como el área de descanso o el reloj checador.'],
    kitchen: ['One where food is prepared, one where it is stored, one where dishes are washed.', '备餐、储存食物、洗碗的地方各贴一张。', '備餐、儲存食物、洗碗的地方各貼一張。', 'Uno donde se prepara la comida, uno donde se guarda y uno donde se lavan los platos.'],
    sink: ['In front of whoever is washing.', '贴在洗手的人正前方。', '貼在洗手的人正前方。', 'Frente a quien se lava.'], door: ['At eye level, by the door.', '门边，与视线齐平。', '門邊，與視線齊平。', 'A la altura de los ojos, junto a la puerta.'],
    guest: ['By the register or the menu.', '收银台或菜单旁。', '收銀台或菜單旁。', 'Junto a la caja o al menú.'], bar: ['At eye level, where drinks are poured.', '倒酒处，与视线齐平。', '倒酒處，與視線齊平。', 'A la altura de los ojos, donde se sirven las bebidas.'],
    hand: ['By paper, email or text, by February 1 and on each new hire’s first day.', '纸本、电邮或短信都可以；2 月 1 日前发给所有人，新员工入职当天发。', '紙本、電郵或簡訊都可以；2 月 1 日前發給所有人，新員工到職當天發。', 'En papel, por correo o por mensaje: antes del 1 de febrero y el primer día de cada empleado nuevo.'] },
  map: ['Where each one goes', '每一张贴在哪里', '每一張貼在哪裡', 'Dónde va cada uno'], print: ['Print on letter paper at actual size, 100 percent, one side.', '用 Letter 纸单面打印，按实际大小 100%。', '用 Letter 紙單面列印，按實際大小 100%。', 'Imprima en papel carta, tamaño real, 100 por ciento, una cara.'],
  page: [['page {}', 'pages {}'], ['第 {} 页', '第 {} 页'], ['第 {} 頁', '第 {} 頁'], ['página {}', 'páginas {}']], to: [' to ', ' 至 ', ' 至 ', ' a '],
  hook: ['On a hook by the posters', '挂在大海报旁边', '掛在大海報旁邊', 'En un gancho junto a los carteles'], staple: ['Staple these pages into a booklet and hang it where the crew can read it.', '把这几页订成一册，挂在员工看得到的地方。', '把這幾頁訂成一冊，掛在員工看得到的地方。', 'Engrape estas páginas y cuélguelas donde el personal pueda leerlas.'],
  cut: ['Cut along the line and tape it over the old one on poster {}.', '沿线剪下，贴在第 {} 张海报的旧告示上。', '沿線剪下，貼在第 {} 張海報的舊告示上。', 'Recorte por la línea y péguelo encima del viejo en el cartel {}.'],
  code: ['Then tape these over the codes at the top, so a scan shows the wall is current.', '再把这些贴在海报上方的旧二维码上，扫码就会显示最新。', '再把這些貼在海報上方的舊 QR 碼上，掃碼就會顯示最新。', 'Después pegue estos sobre los códigos de arriba, para que al escanear se vea que la pared está al día.'],
  how2: { link: ['Opened the link', '打开链接', '開啟連結', 'Abrió el enlace'], paper: ['On paper', '纸本', '紙本', 'En papel'], wait: ['Not yet', '还没收到', '還沒收到', 'Todavía no'] }, cols2: [['Name', '姓名', '姓名', 'Nombre'], ['Date and time in California', '日期和时间（加州）', '日期和時間（加州）', 'Fecha y hora de California'], ['How', '方式', '方式', 'Cómo']],
  sos: ['Emergency contacts', '紧急联系人', '緊急聯絡人', 'Contactos de emergencia'], gave: ['What they were given', '发给员工的通知', '發給員工的通知', 'Lo que recibieron'], cols4: [['Notice', '通知', '通知', 'Aviso'], ['Language', '语言', '語言', 'Idioma'], ['Taken from the agency on', '取自官方网站的日期', '取自官方網站的日期', 'Tomado de la agencia el']], cols3: [['Name', '姓名', '姓名', 'Nombre'], ['Contact and phone', '联系人和电话', '聯絡人和電話', 'Contacto y teléfono'], ['If arrested or detained at work', '若在工作时被捕或拘留', '若在工作時被捕或拘留', 'Si es arrestado o detenido en el trabajo']], yes: ['Call', '通知', '通知', 'Llamar'], no: ['Don’t call', '不用通知', '不用通知', 'No llamar'],
  log: ['Who got the 2027 notices', '2027 年通知发放记录', '2027 年通知發放紀錄', 'Quién recibió los avisos de 2027'],
  logHow: ['California asks you to keep this for three years, with the date each person got theirs.', '加州要求保存三年，并写明每个人收到的日期。', '加州要求保存三年，並寫明每個人收到的日期。', 'California le pide guardar esto tres años, con la fecha en que cada persona recibió el suyo.'],
  logCols: [['Name', '姓名', '姓名', 'Nombre'], ['Date', '日期', '日期', 'Fecha'], ['Paper, email or text', '纸本、电邮或短信', '紙本、電郵或簡訊', 'Papel, correo o mensaje'], ['Signature', '签名', '簽名', 'Firma']],
};

const cv = (w, h, k = 2.6) => { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.scale(k, k); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#000'; x.textBaseline = 'alphabetic'; return [c, x]; };
const font = (x, size, wt = 500) => { x.font = `${wt} ${size}px ${wt === 900 ? BIG : TEXT}`; };
const isC = ch => /[\u2e80-\u9fff\uac00-\ud7af\uff00-\uffef\u3000-\u30ff]/.test(ch);
function lines(x, text, width) {                                        // wraps words, and Chinese between characters
  const bits = []; let w = '';
  for (const ch of String(text)) { if (isC(ch)) { if (w) bits.push(w); bits.push(ch); w = ''; } else if (ch === ' ') { bits.push(w + ' '); w = ''; } else w += ch; }
  if (w) bits.push(w);
  const out = []; let line = '';
  for (const b of bits) { if (line && x.measureText((line + b).trimEnd()).width > width && !/^[，。；：、！？）》]/.test(b)) { out.push(line.trimEnd()); line = ''; } line += b; }
  if (line.trim()) out.push(line.trimEnd()); return out;
}
function para(x, text, left, y, width, size, wt, lead = 1.3) { font(x, size, wt); for (const l of lines(x, text, width)) { x.fillText(l, left, y); y += size * lead; } return y; }
const png = c => new Promise((ok, no) => c.toBlob(b => b ? b.arrayBuffer().then(ok) : no(new Error('canvas')), 'image/png'));
const img = src => new Promise(ok => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

const latin = s => /^[\x20-\x7e\u00a0-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d]*$/.test(s);
export function answers(key, a, city) {                                  // the blanks we can fill, by the field names the agencies gave them
  const boss = a.manager || 'the manager on duty';
  return ({
    'ca-payday/en': () => ({ 'Firm Name Row 1': a.name, Text1: a.payday || '', NAME: a.manager || '', TITLE: a.manager ? 'Manager' : '' }),
    'ca-emergency/en': () => ({ AMBULANCE: '911', 'FIRE  RESCUE': '911', POLICE: '911', HOSPITAL: a.hospital || '', PHYSICIAN: a.doctor || '', CALOSHA: '833-579-0927' }),
    'ca-chem/en': () => ({ 'THESE RECORDS ARE AVAILABLE AT': 'the office', 'Person Responsible': boss, 'A COPY OF THE GENERAL INDUSTRY SAFETY ORDER 3204': 'www.dir.ca.gov/title8/3204.html', 'IS AVAILABLE FROM': 'or from ' + boss }),
    'ca-chem/es': () => ({ 'ESTOS ARCHIVOS Y REGISTROS ESTÁN DISPONIBLES EN': 'la oficina', 'Persona Responsable': a.manager || 'el gerente de turno', 'La información indicada arriba': 'www.dir.ca.gov/title8/3204.html' }),
    'ca-injury/en': () => ({ 'Claims Administrator': a.claims || '', Phone: a.claimsPhone || '', 'Workers compensation insurer': a.insurer || '', 'Information  Assistance Officer': city?.dwc || '',
      'Administrador de Reclamos': a.claims || '', 'Teléfono': a.claimsPhone || '', 'Asegurador del Seguro': a.insurer || '', 'Trabajadores El Oficial': city?.dwc || '' }),
  })[key]?.() ?? null;
}
function close(doc) {                                                    // the blanks are ink now: take the form itself out of the file
  const { PDFName, PDFDict } = PDFLib;
  for (const p of doc.getPages()) { const an = p.node.Annots(); if (!an) continue; const keep = an.asArray().filter(r => { const d = doc.context.lookup(r); return !(d instanceof PDFDict && String(d.get(PDFName.of('Subtype'))) === '/Widget'); }); p.node.set(PDFName.of('Annots'), doc.context.obj(keep)); }
  doc.catalog.delete(PDFName.of('AcroForm'));
}
async function fill(doc, vals, big = 12) {
  const { StandardFonts, rgb } = PDFLib, form = doc.getForm(), helv = await doc.embedFont(StandardFonts.Helvetica), pages = doc.getPages(), left = [];
  for (const f of form.getFields()) {
    const name = f.getName(), k = Object.keys(vals).find(v => name === v || (v.length > 12 && name.startsWith(v))), text = k ? String(vals[k]) : '';
    for (const w of f.acroField.getWidgets()) {
      const r = w.getRectangle(), ref = w.P(), page = pages.find(p => p.ref === ref) ?? pages.find(p => p.node.Annots()?.asArray().some(z => doc.context.lookup(z) === w.dict)) ?? pages[0];
      if (!text) { if (k) left.push(name); continue; }
      const many = r.height > 45; let size = Math.min(big, r.height * .72);
      if (latin(text)) {
        const width = t => helv.widthOfTextAtSize(t, size); let ls = [text];
        const wrap = () => { const o = []; let l = ''; for (const b of text.split(' ')) { if (l && width(l + ' ' + b) > r.width - 4) { o.push(l); l = b; } else l = l ? l + ' ' + b : b; } o.push(l); return o; };
        if (many) { size = 13; while ((ls = wrap()).length * size * 1.2 > r.height && size > 7) size -= .5; } else while (width(text) > r.width - 4 && size > 5) size -= .25;
        ls.forEach((l, i) => page.drawText(l, { x: r.x + 2, y: many ? r.y + r.height - size * (1 + 1.2 * i) : r.y + (r.height - size * .72) / 2, size, font: helv, color: rgb(0, 0, 0) }));
      } else {
        const [c, x] = cv(r.width, r.height, 4); x.clearRect(0, 0, r.width, r.height); font(x, size, 500);
        while (x.measureText(text).width > r.width - 4 && size > 5) font(x, size -= .25, 500);
        x.fillText(text, 2, r.height / 2 + size * .36); const im = await doc.embedPng(await png(c)); page.drawImage(im, { x: r.x, y: r.y, width: r.width, height: r.height });
      }
    }
  }
  close(doc); return left;
}

const get = async (url) => { for (let i = 0; ; i++) { try { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return new Uint8Array(await r.arrayBuffer()); } catch (e) { if (i > 2) throw new Error(`${url}: ${e.message}`); await new Promise(k => setTimeout(k, 500 * 2 ** i)); } } };

const files = new Map();                                                  // one download each, however many files are made
const fetched = url => { if (!files.has(url)) files.set(url, get(url).catch(e => { files.delete(url); throw e; })); return files.get(url); };
export const BLANKS = ['payday', 'manager', 'hospital', 'doctor', 'doctor2', 'claims', 'claimsPhone', 'insurer'];
const ready = () => Promise.all(['900 20px "Big Shoulders Display"', ...[500, 550, 700, 800].map(w => `${w} 20px "Hanken Grotesk"`)].map(f => document.fonts.load(f).catch(() => {})));

export async function build(kind, input, D, { base = './', lib = base, ui = 0, size = 'big', since = '', people = [], step = () => {} } = {}) {
  const { PDFDocument, StandardFonts, rgb } = PDFLib, a = clean(input), city = D.places.find(p => p.id === a.city), items = wall(a, D), say = v => v[ui] ?? v[0], blanks = [];
  for (const k of BLANKS) a[k] = String(input[k] ?? '').trim().slice(0, 160);
  await ready(); const out = await PDFDocument.create(); out.setTitle(`${a.name || 'Restaurant'}: ${{ posters: 'posters', signs: 'small signs', hand: 'crew notices', new: 'new notices', proof: 'proof of notices' }[kind]} for 2027`); for (const f of ['Author', 'Creator', 'Producer']) out[`set${f}`]('Post No Fines');
  let done = 0, total = 1; const tick = () => step(Math.min(.98, ++done / total));
  async function source(f, id) {                                           // an official file with the owner's answers in its blanks
    const doc = await PDFDocument.load(await fetched(`${lib}official/${f.key}.pdf`), { ignoreEncryption: true }), vals = answers(f.key, a, city);
    if (vals) (await fill(doc, vals)).forEach(name => blanks.push({ id, name })); else if (doc.catalog.has(PDFLib.PDFName.of('AcroForm'))) { try { doc.getForm().flatten(); } catch { /* nothing to draw */ } close(doc); }
    tick(); return doc;
  }
  async function compose(o, src, O, it, f) {
    if (!it.sheet) { const [e] = await o.embedPdf(src, [f.i ?? 0]); return p => p.drawPage(e, { x: 0, y: 0 }); }
    const ls = it.sheet.langs, at = n => O.pages.indexOf(n);
    if (!ls.length) { const [e] = await o.embedPdf(src, [at('full')]); return p => p.drawPage(e, { x: 0, y: 0 }); }
    const [foot, top, ...st] = await o.embedPdf(src, [at('foot'), at('top'), ...ls.map(at)]), hs = ls.map(l => O.strips[l]), sum = hs.reduce((x, y) => x + y, 0), room = 792 - 46 - 24 - O.end - 26;
    const gap = Math.max(10, Math.min(30, (room - sum) / ls.length)), k = Math.min(1, room / (sum + gap * (ls.length - 1))), used = (sum + gap * (ls.length - 1)) * k, slack = Math.max(0, room - used) * .42;
    return p => { p.drawPage(foot, { x: 0, y: 0 }); p.drawPage(top, { x: 0, y: -slack }); let y = 792 - O.end - 26 - slack; st.forEach((e, i) => { p.drawPage(e, { x: 40 * (1 - k), y: y - 792 * k, xScale: k, yScale: k }); y -= (hs[i] + gap) * k; }); };
  }


  async function posters() {
    const sheets = layout(items, size), docs = new Map(), helv = await out.embedFont(StandardFonts.Helvetica), url = `${HOME}ok/#${code(a, D.day)}`, big = [], place = city ? `${say(city.n)}` : 'California';
    const todo = [...new Set(sheets.flatMap(s => s.put.filter(p => !p.link).map(p => p.key)))]; total = todo.length + sheets.length + 1;
    for (const key of todo) docs.set(key, (await source({ key }, key.split('/')[0])).getPages());
    for (const s of sheets) {
      const W = s.w * 72, H = s.h * 72, page = out.addPage([W, H]), lang = s.langs[0] === 'multi' ? 'en' : s.langs[0], cn = lang === 'zh' ? 1 : lang === 'hant' ? 2 : lang === 'es' ? 3 : 0;
      const h = paint({ ...a, lang, place: city ? city.n[cn] : ['California', '加州', '加州', 'California'][cn] }, size, url), im = await out.embedPng(await png(h.canvas)); page.drawImage(im, { x: 0, y: H - h.h * 72, width: W, height: h.h * 72 });
      for (const key of new Set(s.put.filter(p => !p.link).map(p => p.key))) {       // the pages of one file go in together, so they share fonts
        const mine = s.put.filter(p => p.key === key), src = mine.map(p => docs.get(key)[p.i]), got = await out.embedPages(src, mine.map((p, n) => { const c = src[n].getCropBox(), [w, t, , x, y] = p.box; return { left: c.x + x * 72, right: c.x + (x + w) * 72, top: c.y + c.height - y * 72, bottom: c.y + c.height - (y + t) * 72 }; }));
        mine.forEach((p, i) => page.drawPage(got[i], { x: p.x * 72, y: H - (p.y + p.h) * 72, width: p.w * 72, height: p.h * 72 }));
      }
      for (const p of s.put.filter(q => q.link)) { const it = items.find(i => i.link), pic = await out.embedPng(await png(spot(it))); page.drawImage(pic, { x: p.x * 72, y: H - (p.y + p.h) * 72, width: p.w * 72, height: p.h * 72 }); }
      page.drawText(`Poster ${s.no} of ${sheets.length}. Made ${new Date(D.day + 'T12:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} by Post No Fines, a private company, not a government agency. Every notice is the agency's own, shown smaller or larger, with nothing rewritten.`, { x: EDGE * 72, y: 15, size: 9, font: helv, color: rgb(0, 0, 0) });
      big.push({ langs: s.langs, pt: s.pt, put: s.put }); tick();
    }
    return { sheets: sheets.length, size: [sheets[0].w, sheets[0].h], big };
  }
  async function proof() {                                                 // the record the law asks for: each person, the day and minute, and which notice it was
    const at = p => new Date(p.at).toLocaleString(['en-US', 'zh-Hans', 'zh-Hant', 'es-US'][ui] ?? 'en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: 'long', day: 'numeric', ...(p.how === 'paper' ? {} : { hour: 'numeric', minute: '2-digit' }) }), rows = [...people].sort((x, y) => (x.at ?? '9') < (y.at ?? '9') ? -1 : 1), sos = people.filter(p => p.contact), sheets = []; total = 4;
    const table = (title, how, cols, X, list, line) => { for (let i = 0; i === 0 || i < list.length; i += 20) { const [c, x] = cv(612, 792); let y = para(x, title, 40, 84, 532, 34, 900, 1.05) + 4; y = para(x, a.name, 40, y, 532, 17, 700) + 2; if (how) y = para(x, how, 40, y + 2, 532, 11.5, 500, 1.4); y += 20; font(x, 10, 700); cols.forEach((w, k) => x.fillText(say(w), X[k], y)); y += 20; for (const p of list.slice(i, i + 20)) { line(x, p, y); x.fillStyle = '#ccc'; x.fillRect(40, y + 11, 532, .6); x.fillStyle = '#000'; y += 27; } font(x, 7.5, 500); para(x, `Made ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} from the record kept by Post No Fines, a private company, not a government agency. Times are saved when each person taps.`, 40, 766, 532, 7.5, 500); sheets.push(c); } };
    const cut = (x, t, w, size, wt) => { font(x, size, wt); while (x.measureText(t).width > w && size > 6) font(x, size -= .25, wt); return t; };
    table(say(WORDS.log), say(WORDS.logHow), WORDS.cols2, [40, 220, 420], rows, (x, p, y) => { x.fillText(cut(x, p.name, 170, 12, 700), 40, y); x.fillText(cut(x, p.at ? at(p) : say(WORDS.how2.wait), 190, 11, 500), 220, y); if (p.at) { x.fillText(cut(x, `${say(WORDS.how2[p.how] ?? WORDS.how2.link)}${p.lang && LANGS[p.lang] ? `, ${LANGS[p.lang]}` : ''}`, 152, 11, 500), 420, y); } });
    const all = [...D.signs, ...D.places.flatMap(p => p.more ?? [])], gave = [...new Set(people.flatMap(p => (p.what ?? '').split(', ')))].map(t => /^([\w-]+)\/(\w+) (\d{4}-\d\d-\d\d)$/.exec(t)).filter(Boolean).map(([, id, l, d]) => ({ n: all.findIndex(s => s.id === id), t: all.find(s => s.id === id)?.t, l, d })).filter(g => g.t).sort((g, h) => g.n - h.n || (g.d < h.d ? -1 : g.d > h.d ? 1 : 0) || (g.l === 'en' ? -1 : h.l === 'en' ? 1 : g.l < h.l ? -1 : 1));
    if (gave.length) table(say(WORDS.gave), '', WORDS.cols4, [40, 300, 420], gave, (x, g, y) => { x.fillText(cut(x, say(g.t), 250, 12, 700), 40, y); x.fillText(cut(x, LANGS[g.l] ?? g.l, 110, 11, 500), 300, y); x.fillText(new Date(g.d + 'T12:00').toLocaleDateString(['en-US', 'zh-Hans', 'zh-Hant', 'es-US'][ui] ?? 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }), 420, y); });
    if (sos.length) table(say(WORDS.sos), '', WORDS.cols3, [40, 200, 420], sos, (x, p, y) => { x.fillText(cut(x, p.name, 152, 12, 700), 40, y); x.fillText(cut(x, [p.contact.name, p.contact.phone].filter(Boolean).join(', '), 212, 11, 500), 200, y); x.fillText(p.contact.call == null ? '' : say(p.contact.call ? WORDS.yes : WORDS.no), 420, y); });
    for (const c of sheets) await paper(c); return { sheets: sheets.length };
  }
  async function patch() {                                                 // only what changed, at the size it has on the poster, to cut out and tape over the old one
    const hot = news(items, since), keys = new Set(hot.flatMap(i => i.files.filter(f => f.since > since).map(f => f.key))), sheets = layout(items, size), put = sheets.flatMap(s => s.put.filter(p => keys.has(p.key)).map(p => ({ ...p, no: s.no })));
    const rest = hot.filter(i => !put.some(p => p.id === i.id)).map(i => ({ ...i, files: i.files.filter(f => f.since > since) })); total = new Set(put.map(p => p.key)).size + rest.length + 2; let n = 0;
    const band = async (page, text, y) => { const [W] = [page.getWidth()], [c, x] = cv(W - 40, 30, 3); font(x, 11.5, 650); x.fillText(text, 0, 14); page.drawImage(await out.embedPng(await png(c)), { x: 20, y: y - 30, width: W - 40, height: 30 }); };
    for (const key of new Set(put.map(p => p.key))) {
      const mine = put.filter(p => p.key === key), link = mine[0].link, src = link ? [] : (await source({ key }, key.split('/')[0])).getPages();
      const got = link ? await Promise.all(mine.map(async () => out.embedPng(await png(spot(items.find(i => i.link)))))) : await out.embedPages(mine.map(p => src[p.i]), mine.map(p => { const c = src[p.i].getCropBox(), [w, t, , x, y] = p.box; return { left: c.x + x * 72, right: c.x + (x + w) * 72, top: c.y + c.height - y * 72, bottom: c.y + c.height - (y + t) * 72 }; }));
      for (const [i, p] of mine.entries()) {
        const w0 = p.w * 72, h0 = p.h * 72, [W, H] = Object.values(SIZE).find(([a, b]) => w0 <= a - 26 && h0 <= b - 58) ?? SIZE.tabloid, k = Math.min(1, (W - 26) / w0, (H - 58) / h0), w = w0 * k, h = h0 * k, x = (W - w) / 2, y = H - 44 - h, page = out.addPage([W, H]); n++;
        await band(page, say(WORDS.cut).replace('{}', p.no), H - 12); link ? page.drawImage(got[i], { x, y, width: w, height: h }) : page.drawPage(got[i], { x, y, width: w, height: h }); page.drawRectangle({ x, y, width: w, height: h, borderWidth: .6, borderColor: rgb(.45, .45, .45) });
      }
    }
    if (put.length) {
      const q = plan({ ...a }, measure).qr.w * 72 * (sheets[0].w / 36) + 8, page = out.addPage(SIZE.letter), g = qrcode(0, 'M'); g.addData(`${HOME}ok/#${code(a, D.day)}`); g.make(); const m = g.getModuleCount(), [c, x] = cv(q, q, 5), s = (q - 8) / m; for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (g.isDark(i, j)) x.fillRect(4 + j * s, 4 + i * s, s + .15, s + .15);
      const im = await out.embedPng(await png(c)); await band(page, say(WORDS.code), 780); sheets.forEach((_, i) => { const X = 20 + (i % 3) * (q + 8), Y = 736 - q - Math.floor(i / 3) * (q + 8); page.drawImage(im, { x: X, y: Y, width: q, height: q }); page.drawRectangle({ x: X, y: Y, width: q, height: q, borderWidth: .6, borderColor: rgb(.45, .45, .45) }); }); n++;
    }
    const more = rest.length ? (await letters(rest, { count: () => 0, draw: async () => {} })).sheets : 0; return { sheets: n + more };
  }
  function spot(it) {                                                      // a letter-size place for a notice the city only gives out on its own site
    const [c, x] = cv(612, 792, 3), url = it.page; x.lineWidth = 2.5; x.setLineDash([9, 7]); x.strokeRect(6, 6, 600, 780); x.setLineDash([]); let y = para(x, `${it.city[0]} pays $${it.rate} an hour`, 44, 128, 524, 74, 900, .96) + 6; const d = new Date(it.since + 'T12:00');
    y = para(x, `From ${d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}`, 44, y, 524, 22, 600) + 22;
    const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), s = 210 / n; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(44 + k * s, y + r * s, s + .2, s + .2);
    let z = para(x, `Tape ${it.city[0]}’s own notice here.`, 282, y + 30, 286, 32, 900, 1.02) + 4; z = para(x, 'The city gives it out only on its own website. Scan, print it on letter paper, and it covers this spot exactly.', 282, z, 286, 15, 500, 1.4) + 8; para(x, url.replace(/^https?:\/\/(www\.)?/, ''), 282, z, 286, 10.5, 500, 1.35); return c;
  }

  async function letters(list, front) {                                    // the small signs and the hand-outs: ordinary paper
    const jobs = []; total = list.length + 2;
    for (const it of list) for (const f of it.files) {
      if (it.own) { const src = await fetched(`${lib}own/${it.id}.pdf`), O = D.own[it.id]; let emb; for (let c = 0; c < it.copies; c++) jobs.push({ paper: 'letter', it, f, put: async o => { emb ??= await compose(o, src, O, it, f); emb(o.addPage(SIZE.letter)); } }); tick(); continue; }
      const doc = await source(f, it.id); doc.getPages().forEach((p, i) => jobs.push({ paper: f.s, it, f, doc, i }));
    }
    const lead = front.count(list); jobs.forEach((j, i) => { j.no = lead + i + 1; }); await front.draw(list, jobs);
    for (let i = 0; i < jobs.length;) {                                   // neighbours from one document are copied together, so they share fonts
      const j = jobs[i]; if (j.put) { await j.put(out); i++; continue; }
      let n = i; while (n < jobs.length && jobs[n].doc === j.doc) n++;
      const got = await out.copyPages(j.doc, jobs.slice(i, n).map(q => q.i)), [W, H] = SIZE[j.paper];
      for (const p of got) {                                               // a page a little smaller than its paper gets a white edge, never a stretch
        const b = p.getCropBox(), dx = (W - b.width) / 2, dy = (H - b.height) / 2; if (Math.abs(dx) > 1 || Math.abs(dy) > 1) { p.setMediaBox(b.x - dx, b.y - dy, b.width + 2 * dx, b.height + 2 * dy); p.setCropBox(b.x - dx, b.y - dy, b.width + 2 * dx, b.height + 2 * dy); } out.addPage(p);
      }
      i = n;
    }
    return { sheets: lead + jobs.length, order: jobs.map(j => ({ id: j.it.id, lang: j.f.lang, paper: j.paper, no: j.no })) };
  }
  const ranges = ns => { const o = []; for (const n of ns) { const l = o.at(-1); if (l && l[1] === n - 1) l[1] = n; else o.push([n, n]); } return say(WORDS.page)[+(ns.length > 1)].replace('{}', o.map(([p, q]) => p === q ? `${p}` : `${p}${say(WORDS.to)}${q}`).join(', ')); };
  const signFront = {
    count: () => 1,
    async draw(list, jobs) {
      const [c, x] = cv(612, 792); let y = para(x, say(WORDS.map), 40, 96, 532, 52, 900, .98) + 2; y = para(x, `${a.name}${a.name ? '. ' : ''}${say(WORDS.print)}`, 40, y - 14, 532, 13, 550, 1.4) + 14;
      const parts = PLACES.filter(p => p !== 'crew' && p !== 'hand' && list.some(i => i.place === p)).map(p => [p, say(WORDS.where[p]), say(WORDS.how[p]), list.filter(i => i.place === p)]); const book = list.filter(i => i.place === 'crew'); if (book.length) parts.push(['crew', say(WORDS.hook), say(WORDS.staple), book]);
      const room = 740 - y, want = parts.reduce((n, p) => n + 52 + p[3].length * 25, 0) + 14 * (parts.length - 1), k = Math.min(1, room / want);
      for (const [p, head, how, own] of parts) {
        const im = await img(`${lib}icons/${p}.svg`); if (im) x.drawImage(im, 40, y, 34 * k, 34 * k); font(x, 24 * k, 900); x.fillText(head, 86, y + 18 * k); font(x, 11.5 * k, 500); x.fillText(how, 86, y + 34 * k); y += 52 * k;
        for (const it of own) { font(x, 13.5 * k, 650); x.fillText(say(it.t), 86, y + 10 * k); if (ui && it.t[0] !== say(it.t)) { const w = x.measureText(say(it.t)).width; font(x, 11 * k, 500); x.fillStyle = '#555'; x.fillText(it.t[0], 86 + w + 10, y + 10 * k); x.fillStyle = '#000'; } font(x, 13 * k, 700); x.textAlign = 'right'; x.fillText(ranges(jobs.filter(j => j.it === it).map(j => j.no)), 572, y + 10 * k); x.textAlign = 'left'; y += 25 * k; }
        y += 14 * k;
      }
      await paper(c);
    },
  };
  const paper = async c => { const im = await out.embedPng(await png(c)); out.addPage(SIZE.letter).drawImage(im, { x: 0, y: 0, width: 612, height: 792 }); tick(); };
  const handFront = {
    count: () => Math.max(1, Math.ceil(Math.max(a.staff, 1) / 24)),
    async draw() {
      for (let n = 0; n < this.count(); n++) {
        const [c, x] = cv(612, 792); let y = 84; y = para(x, say(WORDS.log), 40, y, 532, 34, 900, 1.05) + 4; if (ui && ui < 4) y = para(x, WORDS.log[0], 40, y, 532, 15, 700) + 2; y = para(x, say(WORDS.logHow), 40, y + 4, 532, 12.5, 500, 1.4); if (ui) y = para(x, WORDS.logHow[0], 40, y, 532, 10.5, 500, 1.4);
        y += 18; const at = [40, 210, 292, 432], wd = [160, 72, 130, 140]; font(x, 10.5, 700); WORDS.logCols.forEach((w, i) => x.fillText(say(w), at[i], y)); if (ui) { font(x, 8.5, 500); WORDS.logCols.forEach((w, i) => x.fillText(w[0], at[i], y + 11)); y += 9; }
        const rowsLeft = 24, h = (752 - y - 8) / rowsLeft; x.fillStyle = '#777'; for (let r = 1; r <= rowsLeft; r++) at.forEach((p, i) => x.fillRect(p, y + 8 + r * h, wd[i], .7)); x.fillStyle = '#000';
        font(x, 9, 500); x.fillText(a.name, 40, 776);
        await paper(c);
      }
    },
  };

  const list = kind === 'hand' ? items.filter(i => i.place === 'hand') : [...items.filter(i => !['crew', 'hand'].includes(i.place)), ...items.filter(i => BOOKLET.has(i.id))];
  const r = kind === 'posters' ? await posters() : kind === 'new' ? await patch() : kind === 'proof' ? await proof() : await letters(list, kind === 'hand' ? handFront : signFront);
  const bytes = await out.save({ useObjectStreams: true }); step(1); return { ...r, bytes, blanks };
}
