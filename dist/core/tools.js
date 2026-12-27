import { WHAT } from './friends.js';
import { KINDS } from './kinds.js';
import { clip, dig, rank, uid } from './util.js';
import { labelRisk, commandRisk, outside, secretsIn, scrub } from './guard.js';
import { findByName } from './reflex.js';
import { workdays } from './regions.js';
import { best, loadLeave, partOf } from './leave.js';
import { cronOf, fromWall, onceAt } from './schedule.js';
import { fromSlides, slides } from './deck.js';
import { ground } from './brief.js';
import { note } from './heart.js';
import { closed } from './policy.js';
import { fair } from './fair.js';
import { BOOKS } from './books.js';
import { CHESS } from './study.js';
import { TOOL as PEN } from './pen/tool.js';
import { wayOut } from './close.js';
import { fill, recognise } from './heart.js';

const S = (props, required = []) => ({ type: 'object', properties: props, required });
const str = d => ({ type: 'string', description: d }), num = d => ({ type: 'number', description: d }), bool = d => ({ type: 'boolean', description: d });
const one = (vals, d) => ({ type: 'string', enum: vals, description: d }), arr = (items, d) => ({ type: 'array', items, description: d });
const ON = one(['browser', 'phone'], 'Which screen: your own browser, or the person\'s phone. Leave it out to stay on the one you used last');
const SAY = str('What you are doing right now, 2 to 5 words, in the person\'s language. Shown live next to your hand. Example: "Reading the invoice"');

/** A screen as text: short, stable and cheap to send. */
export function outline(snap, max = 160) {
  if (snap.shut) return snap.shut;
  if ((!snap.url || snap.url === 'about:blank') && !snap.items.length && !snap.text) return 'Nothing is open yet. To open a page: act with steps [{"do":"goto","url":"https://..."}].';
  const head = `${snap.phone ? `On their phone, in ${snap.app || 'no app'}: ` : ''}${snap.title || (snap.phone ? '' : 'Untitled')}${snap.url ? ` (${snap.url})` : ''}${snap.scroll?.max > 0 ? `, scrolled ${Math.round(snap.scroll.y / snap.scroll.max * 100)}%` : ''}`;
  const rows = snap.items.slice(0, max).map(i => `[${i.ref}] ${i.role} "${clip(i.name, 90).replace(/\n/g, ' ')}"${i.secret ? ' (private, hidden from you)' : i.value ? ` = "${clip(scrub(i.value), 120).replace(/\n/g, ' ')}"` : ''}${i.state ? ` ${i.state}` : ''}${i.off ? ' (off screen)' : ''}`);
  return [head, ...rows, snap.items.length > max ? `and ${snap.items.length - max} more, scroll or use "find"` : '', snap.under ? `The person's mouse is on ${snap.under.ref != null ? `[${snap.under.ref}] ` : ''}${snap.under.role} "${clip(snap.under.name, 90)}". That is what "this" and "here" mean.` : '', snap.text ? `\nText on the page:\n${clip(scrub(snap.text), 2600)}` : ''].filter(Boolean).join('\n');
}

const RISK = ['read', 'draft', 'enter', 'change', 'install', 'secret', 'send', 'delete', 'buy', 'never'];
export const worst = list => list.reduce((a, b) => RISK.indexOf(b) > RISK.indexOf(a) ? b : a, 'read');

/** The smallest thing under a point (0 to 1000 across and down), when the screen can tell. A page measures from the corner of a thing, a desktop from its middle. */
export function itemAt(snap, x, y) { if (x == null || !snap?.w) return null; const px = x / 1000 * snap.w, py = y / 1000 * snap.h, half = snap.corner ? 1 : 0; return snap.items.filter(i => i.w && !i.off && Math.abs(px - i.x - half * i.w / 2) <= i.w / 2 && Math.abs(py - i.y - half * i.h / 2) <= i.h / 2).sort((a, b) => a.w * a.h - b.w * b.h)[0] ?? null; }

const TICK = /^(checkbox|switch)$/, TYPED = /^(textbox|searchbox|combobox|spinbutton|document)$/, SOFT = /^(checkbox|radio|textbox|searchbox|combobox|slider|spinbutton|tab)$/;
const TERMINAL = /terminal|iterm|konsole|xterm|alacritty|kitty|wezterm|ghostty|\bwarp\b|powershell|command prompt|\bcmd\b|ターミナル|终端|終端機|터미널/i;
const CHAT = /message|reply|comment|chat|post|tweet|nachricht|antwort|kommentar|mensaje|comentario|respuesta|répon|commentaire|mensagem|comentário|messaggio|commento|risposta|消息|訊息|评论|評論|留言|回复|回覆|メッセージ|コメント|返信|메시지|댓글|답글/i;
const TRASH = /^(trash|bin|recycle bin|papierkorb|papelera|corbeille|cestino|lixeira|废纸篓|垃圾桶|回收站|資源回收筒|ゴミ箱|휴지통)$/i;
/** Can words be typed into it? */
export const isField = i => i.edit ?? TYPED.test(i.role);
const inFocus = snap => snap?.items.find(i => i.focus);

/** What pressing this one thing would do. Ticking a box or picking a tab only fills something in, whatever it says. */
function pressRisk(it, url) {
  const r = labelRisk(it.name, url);
  if (/link/.test(it.role) && !/^(buy|pay|delete|send)\b/i.test(it.name)) return r === 'send' || r === 'change' ? 'read' : r;
  return SOFT.test(it.role) ? r === 'install' ? r : 'change' : r;
}
/** Enter is not a harmless key. It presses the button in focus, sends the chat you are writing in, submits the form or runs a command. */
function onEnter(snap, f) {
  if (TERMINAL.test(snap?.app ?? '')) return { name: '', risk: 'install' };
  if (f && !isField(f)) return { it: f, name: f.name, risk: pressRisk(f, snap.url) };
  const buttons = snap?.app ? snap.items.filter(i => i.role === 'button') : [], preset = buttons.filter(i => /default/.test(i.state ?? ''));
  const names = f?.enter ?? (preset.length ? preset : buttons.length <= 8 ? buttons : []).map(i => i.name);
  const top = names.map(name => ({ name, risk: labelRisk(name, snap?.url) })).sort((a, b) => RISK.indexOf(b.risk) - RISK.indexOf(a.risk))[0] ?? { name: '', risk: 'change' };
  return { name: top.risk === 'change' ? '' : top.name, risk: f && CHAT.test(f.name) ? worst([top.risk, 'send']) : top.risk };
}

/** The app on the phone they mean: "whatsapp", "the camera", "Google Maps" for Maps. */
export function appOf(apps, name) { const f = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/\b(the|app|google)\b|[^\p{L}\p{N}]+/gu, ''), w = f(name); if (!w) return null; const l = (apps ?? []).map(a => [a, f(a)]); return (l.find(x => x[1] === w) ?? l.filter(x => x[1] && (x[1].startsWith(w) || w.startsWith(x[1]) && x[1].length > 2)).sort((a, b) => a[1].length - b[1].length)[0] ?? l.find(x => x[1].length > 2 && x[1].includes(w)))?.[0] ?? null; }
/** What a step would really set off: the thing it touches, or the button a key press stands for. */
export function aim(step, snap) {
  if (step.do === 'open' && snap?.phone) return { risk: 'enter', name: appOf(snap.apps, step.text ?? step.name) ?? '' };
  if (['look', 'scroll', 'wait', 'back', 'forward', 'reload', 'goto', 'open', 'tab', 'hover', 'find', 'zoom'].includes(step.do)) return { risk: 'read', name: '' };
  const items = snap?.items ?? [], it = step.ref != null ? items.find(i => i.ref === step.ref) : step.x != null ? itemAt(snap, step.x, step.y) : step.name ? findByName(items, step.name, 20) : null;
  const keys = String(step.keys ?? '').toLowerCase().replace(/\s+/g, ''), url = snap?.url;
  switch (step.do) {
    // A point on the picture: believe whichever is more serious, the screen's own label or what the model says it is.
    case 'click': case 'double': case 'right': return { it, name: it?.name || step.name || '', risk: step.x != null ? worst([it ? pressRisk(it, url) : 'change', labelRisk(step.name ?? '', url)]) : it ? pressRisk(it, url) : labelRisk(step.name ?? '', url) };
    case 'press': {
      const f = inFocus(snap);
      if (/(^|\+)(enter|return)$/.test(keys)) { const e = onEnter(snap, f); return /mod|ctrl|control|cmd|command|meta/.test(keys) ? { ...e, risk: worst([e.risk, 'send']) } : e; }
      if (/^(space|spacebar)$/.test(keys) && f && !isField(f)) return { it: f, name: f.name, risk: pressRisk(f, url) };
      if (/(^|\+)(delete|del|backspace)$/.test(keys) && snap?.app && !(f && isField(f))) return { name: '', risk: 'delete' };
      return { name: '', risk: 'change' };
    }
    case 'type': if (secretsIn(`${it?.name ?? ''} ${step.text ?? ''}`).length) return { it, name: it?.name ?? '', risk: 'raw' }; if (step.submit || TERMINAL.test(snap?.app ?? '') && /[\r\n]/.test(step.text ?? '')) return onEnter(snap, it ?? inFocus(snap)); break;
    case 'drag': { const to = step.to != null ? items.find(i => i.ref === step.to) : itemAt(snap, step.x2, step.y2); return { it, name: it?.name ?? '', risk: TRASH.test(to?.name?.trim() ?? '') ? 'delete' : it ? pressRisk(it, url) : 'change' }; }
  }
  return { it, name: it?.name ?? '', risk: 'change' };
}
export const stepRisk = (step, snap) => aim(step, snap).risk;

const describeStep = (s, snap) => { const it = s.ref != null ? snap?.items.find(i => i.ref === s.ref) : itemAt(snap, s.x, s.y); const n = it?.name || s.name || ''; return s.do === 'type' ? `type into "${n}"` : s.do === 'press' ? `press ${s.keys}` : s.do === 'goto' ? `open ${s.url}` : `${s.do}${n ? ` "${n}"` : ''}`; };
/** The refs a teammate has really been shown. Numbers it made up do not count. */
const shown = (c, snap, items = snap.items.slice(0, 160)) => { (c.shown ??= new Set()); for (const i of items) c.shown.add(i.ref); };
const refOf = r => { const m = /\d+/.exec(String(r ?? '')); return m ? Number(m[0]) : undefined; };

export const TOOLS = [
  {
    name: 'look', needs: 'screen', label: 'Looking at the screen',
    description: 'See what is on the screen now. Returns every button, field and link with a [ref] number, plus the text on it. Ask for image only when layout or pictures matter. act() already returns the new screen, so you rarely need this twice in a row.',
    schema: S({ image: bool('Also return a picture'), find: str('Only return things matching these words'), on: ON, say: SAY }),
    async run({ image, find, on }, c) { const no = await c.on(on); if (no) return { text: no, error: true }; const s = await c.look({ image }); if (find) { const hits = rank(find, s.items, i => `${i.name} ${i.role} ${i.value ?? ''}`).slice(0, 30).map(x => x.item); if (!hits.length) { shown(c, s); return { text: `Nothing here is called "${find}". This is all there is:\n${c.fromOutside(outline(s), s.url || s.title)}`, images: s.images }; } shown(c, s, hits); return { text: c.fromOutside(outline({ ...s, items: hits, text: '' }), s.url || s.title), images: s.images }; } shown(c, s); return { text: c.fromOutside(outline(s), s.url || s.title), images: s.images }; },
  },
  {
    name: 'act', needs: 'screen', label: 'Working on the screen',
    description: 'Use the screen: open pages, click, type, scroll. To open a page start with {"do":"goto","url":"https://..."}, no look needed before it. To fill a form send all of it at once: {"do":"type","ref":1,"text":"Ada"}, {"do":"select","ref":3,"text":"Support"}, {"do":"click","ref":5}. Refs are the [numbers] from the last look. Steps run in order and stop at the first problem. Returns the screen after the last step. Anything that sends, buys or deletes is shown to the person first.',
    schema: S({ steps: arr(S({ do: one(['click', 'double', 'right', 'type', 'press', 'scroll', 'goto', 'open', 'back', 'forward', 'reload', 'select', 'drag', 'hover', 'tab', 'wait'], 'What to do'), ref: num('The [ref] to act on'), name: str('Or the words on it, if you have no ref. Always give this together with x and y'), x: num('Or a point, 0 to 1000 across'), y: num('0 to 1000 down'), text: str('For type and select. For open: the app to bring to the front, on their desktop or phone only'), clear: bool('For type: replace what is there'), submit: bool('For type: press Enter after'), keys: str('For press, like "Enter" or "Mod+C". On a phone: Back, Home, Recents, Enter'), amount: num('For scroll: screens to move, negative is up'), url: str('For goto'), to: num('For drag: the ref to drop on. For tab: which tab, or -1 for a new one'), x2: num('For drag: or a point to drop on, 0 to 1000 across'), y2: num('0 to 1000 down'), ms: num('For wait, up to 5000') }, ['do']), 'Steps in order, up to 12'), on: ON, say: SAY }, ['steps']),
    risk: () => 'read', // each step is judged on its own below
    async run({ steps, on }, c) {
      const no = await c.on(on); if (no) return { text: no, error: true }; if (c.cleared && c.run.on) (c.run.entered ??= new Set()).add(c.cleared.target ?? '');
      const done = [], was = [], free = !!c.cleared, onPhone = c.run.on ? { on: c.run.on } : {}; let snap = c.seen ?? await c.start(steps?.[0]?.do);
      for (const [i, raw] of (steps ?? []).slice(0, 12).entries()) {
        const s = { ...raw, ...(raw.ref != null ? { ref: refOf(raw.ref) } : {}), ...(raw.do === 'drag' && raw.to != null ? { to: refOf(raw.to) } : {}) };
        const guess = [s.ref, s.do === 'drag' ? s.to : null].find(r => r != null && !free && !c.shown?.has(r));
        if (guess != null && !['goto', 'open', 'wait', 'back', 'forward', 'reload', 'press', 'tab'].includes(s.do)) { done.push(`stopped before "${s.do}", because you have not seen [${guess}] yet. The screen is below, use its numbers`); break; }
        if (s.do !== 'open' && s.name && s.ref == null && s.x == null) s.ref = findByName(snap.items, s.name, 20)?.ref;
        if (s.do !== 'open' && s.name && s.ref == null && s.x == null) { done.push(`could not find "${s.name}"`); break; }
        const to = aim(s, snap), it = s.ref != null ? snap.items.find(x => x.ref === s.ref) : itemAt(snap, s.x, s.y);
        // Nobody can be asked about a button without a name, so a bare point is not pressed.
        if (s.x != null && s.ref == null && ['click', 'double', 'right', 'type'].includes(s.do) && !s.name && !it) { done.push('nothing was pressed. Say in "name" what is at that point, in the words shown on it'); break; }
        // Typing starts with a click, so typing into a button would press it.
        if (s.do === 'type' && it && !isField(it)) { done.push(`nothing was typed, because "${it.name}" is a ${it.role} and not a field`); break; }
        if (to.risk === 'enter' && !to.name) { done.push(`there is no app called "${s.text ?? s.name ?? ''}" on their phone`); break; }
        const go = to.risk === 'enter' && c.run.entered?.has(to.name) ? { ok: true } : (to.risk === 'enter' && closed(to.name)) || await c.allow({ risk: to.risk, target: to.risk === 'enter' ? to.name : snap.url ? new URL(snap.url).host : snap.app || snap.title, title: to.risk === 'enter' ? to.name : to.name || describeStep(s, snap), lines: await c.around(s.ref ?? to.it?.ref ?? inFocus(snap)?.ref), rest: { ...onPhone, steps: [s, ...steps.slice(i + 1)] }, fingerprint: to.name ? `${to.it?.role ?? 'enter'}|${to.name}` : '', cleared: i === 0 && c.cleared });
        if (!go.ok) return { text: `${done.length ? `Done: ${done.join(', ')}.\n` : ''}${go.text}` };
        if (to.risk === 'enter') { (c.run.entered ??= new Set()).add(to.name); s.text = to.name; }
        // Something that jumped in front since the last look is closed without saying yes to it. That costs no thought.
        if (s.ref != null && !c.run.on && ['click', 'double', 'type', 'select'].includes(s.do)) for (let k = 0; k < 2; k++) { const veil = await c.over?.(s.ref), out = veil && wayOut(veil.items); if (!out || snap.items.some(x => x.ref === out.ref) || !(await c.step({ do: 'click', ref: out.ref })).ok) break; done.push(`closed a pop-up with "${out.name}"`); }
        c.before(snap); const r = await c.step(s); if (r.ok && it && !it.secret && ['type', 'select', 'click'].includes(s.do) && (s.do !== 'click' || TICK.test(it.role))) was.push({ ...note(s, it, snap), text: undefined, was: s.do === 'click' ? /checked/.test(it.state ?? '') : String(it.value ?? '') }); if (r.ok) c.wrote({ ...note(s, s.ref != null || s.x != null ? it : null, snap), risk: to.risk, app: snap.app }); done.push(r.ok ? describeStep(s, snap) : `${describeStep(s, snap)} did not work: ${String(r.note).replace(/\.$/, '')}`);
        if (!r.ok) break;
        if (r.changed !== false && i < steps.length - 1) snap = await c.look();
      }
      const s = await c.look(); shown(c, s); c.after(s);
      return { text: `Done: ${done.join(', ')}.\n\n${c.fromOutside(outline(s), s.url || s.title)}`, undo: was.length ? { kind: 'fields', live: !!c.run.live, ...onPhone, list: was } : undefined };
    },
  },
  {
    name: 'show', needs: 'marks', label: 'Showing you',
    description: 'Point, circle, box, draw an arrow or leave a note on the person\'s screen. Use it to teach or to show where something is, instead of doing it for them.',
    schema: S({ marks: arr(S({ kind: one(['point', 'circle', 'box', 'arrow', 'note'], ''), ref: num('Thing to mark'), x: num('Or a point, 0 to 1000'), y: num(''), x2: num('Arrow end'), y2: num(''), text: str('Short words next to it') }, ['kind']), ''), clear: bool('Remove the earlier marks first'), say: SAY }),
    async run({ marks = [], clear }, c) { const r = await c.mark(marks, clear); return { text: r?.note ?? (marks.length ? 'Shown.' : 'Cleared.') }; },
  },
  {
    name: 'read_page', needs: 'web', label: 'Reading a page',
    description: 'Read a web page as plain text without opening a browser. The first thing to do when they give you an address and ask about it. Faster than act() when you only need the words.',
    schema: S({ url: str('Full address'), say: SAY }, ['url']),
    async run({ url }, c) { const r = await c.web.read(url); c.spent(r.cost); return { text: c.fromOutside(clip(`${r.title}\n\n${r.text}`, 14000), url) }; },
  },
  {
    name: 'search_web', needs: 'web', label: 'Searching the web',
    description: 'Search the web for current facts, prices, people, places. Say where a fact came from.',
    schema: S({ query: str('A few words'), say: SAY }, ['query']),
    async run({ query }, c) { const r = await c.web.search(query); c.spent(r.cost); return { text: c.fromOutside(r.text ?? r.results.map((x, i) => `${i + 1}. ${x.title}\n${x.url}\n${x.snippet ?? ''}`).join('\n\n') ?? 'Nothing found.', 'web search'), sources: r.results }; },
  },
  {
    name: 'files', needs: 'files', label: 'Working with files',
    description: 'Your own folder. list, read, write, append, edit (find and replace), move, delete, or undo your last change to a file. Every change is kept, so undo always works. read opens PDF, Word, Excel, PowerPoint and OpenDocument as text, and shows photos and scans again; "bank.xlsx#November" is one sheet.',
    schema: S({ op: one(['list', 'read', 'write', 'append', 'edit', 'move', 'delete', 'undo'], ''), path: str('Inside your folder'), part: num('For read, when a file is long: 2, 3 …'), text: str('For write and append'), find: str('For edit'), replace: str('For edit'), to: str('For move'), say: SAY }, ['op']),
    risk: i => i.op === 'delete' ? 'delete' : ['list', 'read'].includes(i.op) ? 'read' : 'draft', target: i => i.path,
    card: i => ({ title: `Delete ${i.path}`, lines: [] }),
    async run(i, c) { const r = await c.files(i); if (i.op !== 'read') return { text: r.text, undo: r.undo }; const n = 16000, s = r.text ?? '', all = Math.max(1, Math.ceil(s.length / n)), p = Math.min(all, Math.max(1, Math.round(+i.part || 1))); return { text: `${r.about ? `${r.about}\n` : ''}${c.fromOutside(s.slice((p - 1) * n, p * n), i.path)}${all > 1 ? `\n(Part ${p} of ${all}.)` : ''}${r.note ? `\n(${r.note})` : ''}`, ...(p === 1 && r.images ? { images: r.images } : {}) }; },
  },
  {
    name: 'run_command', needs: 'shell', label: 'Running a command',
    description: 'Run a shell command in your folder. Runs sealed off from the rest of the computer when a sandbox is available.',
    schema: S({ command: str(''), why: str('One plain sentence for the person'), say: SAY }, ['command', 'why']),
    risk: (i, c) => { const r = commandRisk(i.command); return r === 'change' && !c.sealed ? 'install' : r; }, target: i => i.command.split(/\s+/)[0],
    card: i => ({ title: i.why, body: i.command, lines: [] }),
    async run({ command }, c) { const r = await c.shell(command); return { text: `Exit ${r.code}\n${c.fromOutside(clip(r.out, 9000), 'command output')}` }; },
  },
  {
    name: 'make', label: 'Making something',
    description: 'Create or change something the person keeps: doc (Markdown), sheet (CSV or JSON rows, first row is the headings, formulas like =SUM(D2:D9) or =B2*C2 are worked out live, so use formulas for anything calculated), deck (pass slides, one entry each. A body is short points, a table, "> quote", or big figures as "## 42% | what it means". "Chart: bars" (or stack, line, pie) above a table draws it, and it stays a real chart in PowerPoint. "Color: sky", sun, leaf, rose, iris, clay, reef or ink on the first one. As content it is Markdown, with "# Title" on top of each slide and a line of --- between them), page (one self-contained HTML file with inline CSS and JS, may call fh.get(key), fh.set(key, value), fh.list(prefix) to save data), or app (same as page, shared with a link). To change one, pass its id with edits, or new content. Old versions are kept.',
    schema: S({ id: str('To change something that exists'), kind: one(['doc', 'sheet', 'deck', 'page', 'app'], ''), title: str(''), content: str('The whole thing'), slides: arr(S({ title: str(''), body: str('Short points, one per line'), notes: str('Only for the speaker') }, ['title']), 'For deck: one entry per slide, instead of content'), edits: arr(S({ find: str('Exact text'), replace: str('') }, ['find', 'replace']), 'Small changes instead of content'), say: SAY }),
    risk: () => 'draft',
    async run({ slides: list, ...i }, c) { const m = c.engine.make({ ...i, ...(list?.length && !i.edits ? { kind: 'deck', content: fromSlides(list) } : {}), by: c.hand.id, threadId: c.run.threadId, taskId: c.run.taskId }); c.card({ type: 'made', ref: m.id }); const n = m.kind === 'deck' ? slides(m.body).list.length : 0; return { text: `Saved "${m.title}" (id ${m.id}, version ${m.versions.length}${n ? `, ${n} slide${n > 1 ? 's' : ''}` : ''}). The person can open it from the card in this chat.${n === 1 ? ' It is one slide. If they wanted more, call make again with this id and slides.' : ''}`, undo: { kind: 'made', id: m.id } }; },
  },
  BOOKS, CHESS, PEN,
  {
    name: 'task', label: 'Updating the task',
    description: 'Keep the task list true. add a task, list its steps, tick a step, mark it ready for review, or say you need something from the person. Only the person can mark a task done.',
    schema: S({ op: one(['add', 'steps', 'tick', 'ready', 'need', 'note', 'later'], ''), id: str('Leave out for the current task'), title: str(''), detail: str(''), steps: arr(str(''), 'For steps'), step: num('For tick: which one, from 1'), need: str('For need: what you need, one sentence'), due: str('YYYY-MM-DD'), say: SAY }, ['op']),
    async run(i, c) { const t = c.engine.taskOp(i, c); return { text: `Task "${t.title}" is ${t.state} (id ${t.id}).` }; },
  },
  {
    name: 'remember', label: 'Remembering',
    description: 'Save something worth knowing next month: a preference, a person, a decision, how a thing is done here. Not passing details, never passwords or card numbers. Or forget one by id.',
    schema: S({ text: str('One sentence'), who: one(['everyone', 'me'], 'Who on the team should know it'), forget: str('id to remove'), say: SAY }),
    async run(i, c) { if (i.forget) { c.engine.store.drop('memory', i.forget); return { text: 'Forgotten.' }; } if (secretsIn(i.text).length) return { text: 'Not saved. Private numbers belong in the vault.' }; const m = c.engine.remember(i.text, { scope: i.who === 'me' ? c.hand.id : 'everyone', from: c.hand.id, review: c.run.tainted }); return { text: m.state === 'review' ? 'Saved for the person to check first, because it came from outside.' : `Saved (id ${m.id}).` }; },
  },
  {
    name: 'recall', label: 'Checking memory',
    description: 'Search everything the team remembers, past messages and things made.',
    schema: S({ query: str(''), say: SAY }, ['query']),
    async run({ query }, c) { return { text: c.engine.recall(query, c.hand.id) || 'Nothing about that yet.' }; },
  },
  {
    name: 'hand_off', needs: 'team', label: 'Handing off',
    description: 'Give a piece of the work to a teammate who is better at it. They start right away with their own screen. Call it several times in one turn to split work in parallel. Set wait to get their answer back here.',
    schema: S({ to: str('Teammate name'), goal: str('What done looks like'), context: str('What they need to know'), wait: bool('Wait for the result'), say: SAY }, ['to', 'goal']),
    async run(i, c) { return c.engine.handOff(i, c); },
  },
  {
    name: 'each', needs: 'many', label: 'Many hands at once',
    description: 'Look up the same things for every item in a list, all at the same time: 40 prices, 25 companies, 30 addresses. Every item gets a little hand of its own that searches and reads. The rows of a sheet fill in while they work. Use it whenever there are four or more items that do not depend on each other. It only looks things up. It cannot sign in, send or buy.',
    schema: S({ title: str('Name for the sheet'), items: arr(str(''), 'The items, up to 200'), sheet: str('Or the id of a sheet whose first column holds the items. The new columns are added to it'), goal: str('What to find out for one item. {{item}} stands for its name'), columns: arr(str(''), 'What to fill in for each, like Price, Website, Founded. Up to 8'), say: SAY }, ['goal', 'columns']),
    async run(i, c) { return c.engine.each(i, c); },
  },
  {
    name: 'routine', label: 'Setting a routine',
    description: 'Do something later, or again and again, on its own. when is a rhythm ("weekdays at 8:30", or cron in the person\'s time zone), one moment ("tomorrow at 9", "in 20 minutes", "2026-12-24 15:00"), or a trigger: mail, page, file, hook, message or github. For a plain reminder give a title and no prompt: it is shown to them at that time. Add recipe steps to run it with no model at all: each step is { tool, input, as }, and later steps can use {{as.path}}. A { think: "question", as } step asks a model for one judgement.',
    schema: S({ op: one(['add', 'change', 'pause', 'resume', 'run', 'remove'], ''), id: str(''), title: str(''), when: str('Rhythm, moment or trigger name'), watch: str('For page: address. For file: path. For github: owner/repo, then maybe issues, pulls, releases or pushes. For mail or message: words it must contain'), only_if: str('Plain words: only run when this is true'), prompt: str('What to do each time'), recipe: arr({ type: 'object' }, 'Optional steps'), say: SAY }, ['op']),
    risk: i => ['remove'].includes(i.op) ? 'delete' : 'change', target: i => i.title, card: i => ({ title: `Remove the routine "${i.title ?? i.id}"`, lines: [] }),
    async run(i, c) { if (typeof i.when === 'string' && i.when && !['mail', 'page', 'file', 'hook', 'message', 'github'].includes(i.when.trim())) { const at = onceAt(i.when, c.engine.now(), c.engine.me.tz); i = { ...i, when: at ? { kind: 'once', at } : cronOf(i.when, workdays(c.engine.me.region)) }; } const r = c.engine.routineOp(i, c.hand.id, c.run.threadId); return { text: r ? `Routine "${r.title}" ${r.on ? 'is on' : 'is paused'} (id ${r.id}).` : 'Removed.' }; },
  },
  {
    name: 'skill', label: 'Using a skill',
    description: 'A skill is a saved way of doing a job. save one after a job went well, or use one by name.',
    schema: S({ op: one(['save', 'use'], ''), name: str('Short, like "send-invoice"'), when: str('When to reach for it'), text: str('Clear steps, in order, with what to check'), inputs: { type: 'object', description: 'For use: values it asks for' }, say: SAY }, ['op', 'name']),
    async run(i, c) { if (i.op === 'save') { const s = c.engine.saveSkill({ name: i.name, when: i.when, text: i.text, by: c.hand.id }); return { text: `Saved skill /${s.name}.` }; } const s = c.engine.findSkill(i.name); return { text: s ? `Skill /${s.name}\n${s.text}${s.recipe ? `\n\nThis one was taught by the person. Recorded steps:\n${JSON.stringify(s.recipe)}` : ''}\n\nInputs: ${JSON.stringify(i.inputs ?? {})}` : `There is no skill called ${i.name}. Saved ones: ${c.engine.store.list('skills').map(x => x.name).join(', ') || 'none'}.` }; },
  },
  {
    name: 'message', needs: 'post', label: 'Writing a message',
    description: 'Send an email or a chat message as the person. They see the exact words before it goes. Use draft when they only asked for a draft.',
    schema: S({ via: str('Which connection, by name'), to: str('Address or channel'), subject: str('For email'), text: str('The message, ready to send'), draft: bool('Save as a draft only'), reply_to: str('id of the message being answered'), say: SAY }, ['via', 'to', 'text']),
    risk: i => secretsIn(`${i.subject ?? ''} ${i.text}`).length ? 'raw' : i.draft ? 'draft' : 'send', target: i => i.to,
    card: i => ({ title: i.to, kind: 'message', lines: [i.via && { k: 'via', v: i.via }, i.subject && { k: 'subject', v: i.subject }].filter(Boolean), body: i.text, editable: true }),
    async run(i, c) { const r = await c.links.post(i, c); return { text: r.text ?? (i.draft ? 'Draft saved.' : `Sent to ${i.to}.`) }; },
  },
  {
    name: 'call', needs: 'phone', label: 'Making a phone call',
    description: 'Phone a business or a person and hold the conversation for them, out loud, as their AI assistant. Look up the right number first. Put every detail the other side may ask for into facts (names, dates, times, how many, what else would be fine). Returns what was said and what came of it. The person sees who, why and the number before it rings.',
    schema: S({ to: str('Phone number'), who: str('Who you are calling, by name'), goal: str('What should be true when you hang up, in one sentence'), facts: str('Everything you know that they may ask about'), limits: str('What you may agree to without checking, like "any time from 6 to 9 pm". Leave out if nothing'), lang: str('Language to speak, like "ja". Leave out for the person\'s own'), say: SAY }, ['to', 'who', 'goal']),
    risk: () => 'send', target: i => i.to,
    card: (i, c) => ({ title: i.who, kind: 'call', lines: [{ k: 'phone', v: c.phone?.show?.(i.to) ?? i.to }, { k: 'goal', v: i.goal }, i.facts && { k: 'facts', v: i.facts }, i.limits && { k: 'limits', v: i.limits }].filter(Boolean) }),
    async run(i, c) { return c.phone.make(i, c); },
  },
  {
    name: 'friend', needs: 'friends', label: 'Talking with a friend\'s Meg',
    description: 'Reach a friend\'s Meg. time finds a moment that suits both people: it compares both calendars exactly, so never guess times yourself. several is for three or more people, or for somebody without a Meg: it picks a few times that suit the person and shows a card with a link to send around, where everyone taps what suits them. talk sends you to talk something over with her, like what someone would like for a birthday, or where both would enjoy eating. Answers come into this chat by themselves, sometimes much later, so do not wait for them. reply gives the person\'s own answer back to somebody who asked in a group chat.',
    schema: S({ op: one(['time', 'several', 'talk', 'reply'], ''), friend: str('The friend\'s name. Not needed for several. For reply: who asked'), kind: one(WHAT, 'For time: what for. It decides which hours make sense'), what: str('For time: a name for it, like "Dinner"'), minutes: num('How long, if they said'), from: str('First day, YYYY-MM-DD'), to: str('Last day, YYYY-MM-DD'), goal: str('For talk: what the person wants to know or settle. For reply: what they answer, in their words'), say: SAY }, ['op']),
    risk: (i, c) => secretsIn(`${i.goal ?? ''} ${i.what ?? ''}`).length ? 'raw' : c.run.tainted ? 'send' : 'draft', target: i => i.friend, card: i => ({ title: i.friend, kind: 'message', lines: [{ k: 'goal', v: i.goal || i.what || i.kind || '' }] }),
    async run(i, c) { const tz = c.engine.me.tz, d = (s, h, m) => { const x = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s ?? ''); return x ? fromWall(+x[1], +x[2], +x[3], h, m, tz) : undefined; }, f = c.engine.env.friends; if (i.op === 'reply') { if (!f.reply) return { text: 'There are no group chats here.', error: true }; return { text: await f.reply({ friend: i.friend, text: i.goal || i.what || '' }) }; } if (i.op === 'talk') { const k = await f.talk({ friend: i.friend, goal: i.goal || i.what || '' }); f.soon(); return { text: `The talk with ${i.friend}'s Meg has started (id ${k.id}). What comes of it will appear in this chat.` }; } if (i.op === 'several') { const k = await f.poll({ kind: i.kind, what: i.what, mins: i.minutes, from: d(i.from, 0, 0), to: d(i.to, 23, 59) }); f.soon(); c.card({ type: 'friend', ref: k.id }); return { text: k.state === 'none' ? 'The person has no free time in those days for that.' : 'The card with the link is in the chat. Tell the person in one line to send it to everyone. Answers show up on the card.' }; } if (!i.friend) return { text: 'Say which friend.', error: true }; const k = await f.time({ friend: i.friend, kind: i.kind, what: i.what, mins: i.minutes, from: d(i.from, 0, 0), to: d(i.to, 23, 59) }); f.soon(); return { text: k.state === 'none' ? 'The person has no free time in those days for that.' : `Asked ${i.friend}'s Meg. The time that suits both will appear in this chat.` }; },
  },
  {
    name: 'join_meeting', needs: 'meet', label: 'Joining a meeting',
    description: 'Join a video meeting (Google Meet, Zoom, Teams, Jitsi and others) from its link, listen, and take notes. Everyone sees you under your own name, marked as an AI taking notes. Comes back once you are in or waiting at the door. When it ends you are given the transcript and write the notes then.',
    schema: S({ url: str('The meeting link'), title: str('What the meeting is about'), answers: one(['chat', 'voice', 'off'], 'What to do when someone there says your name. chat unless told otherwise'), say: SAY }, ['url']),
    risk: () => 'send', target: (i, c) => c.meet?.room?.(i.url) ?? i.url,
    card: (i, c) => ({ title: i.title || i.url, kind: 'meet', lines: [{ k: 'url', v: i.url }, { k: 'as', v: c.meet?.as?.(c.hand) ?? c.hand.name }] }),
    async run(i, c) { return c.meet.join(i, c); },
  },
  {
    name: 'practise', needs: 'copies', label: 'Practising on a copy',
    description: 'Practise a job on a safe copy of the website, many times and with everything going wrong that goes wrong on real pages. Nothing is ever sent from there. Only for a job that was done here before. Use it when they want to try it out first, or ask how sure you are. It shows a card with the result.',
    schema: S({ job: str('The job, in the words they used when it was done before'), times: num('How often. Leave out for 22') }, ['job']),
    async run({ job, times }, c) {
      const list = c.store.list('heart', h => h.copy && h.handId === c.run.handId), h = recognise(job, list)?.heart ?? rank(job, list, x => fill(x.ask, x.eg ?? []))[0]?.item; if (!h) return { text: `There is no copy of that. Jobs that can be practised: ${list.map(x => `"${fill(x.ask, x.eg ?? [])}"`).slice(0, 8).join(', ') || 'none yet'}. A job can be practised once it has been done one time.`, error: true };
      c.card({ type: 'drill', heart: h.id }); const r = await c.engine.practise(h.id, { n: Math.max(5, Math.min(200, times || 22)), signal: c.run.signal }); if (!r) return { text: 'It is being practised already, or it was stopped.' }; if (r.why) return { text: `The copy of this site does not work, so it cannot be practised: ${r.why}`, error: true };
      return { text: `Practised ${r.n} times on a copy, nothing was sent. Right: ${r.right}. Stopped safely and would have asked: ${r.stopped}. Wrong: ${r.wrong}. By trouble (right of tried): ${Object.entries(r.by).map(([k, [a, b]]) => `${k} ${a}/${b}`).join(', ')}. It takes ${(r.ms / 1000).toFixed(1)} s now, ${(h.ms / 1000).toFixed(1)} s the first time. The card shows all this, so say it in one sentence.` };
    },
  },
  {
    name: 'find_tool', needs: 'links', label: 'Finding the right tool',
    description: 'Search the tools from connected apps (calendar, files, CRM, code and so on) by what you want to do. Returns names and inputs to use with use_tool.',
    schema: S({ query: str('What you want to do'), say: SAY }, ['query']),
    async run({ query }, c) { const all = c.links.tools(); const hits = rank(query, all, t => `${t.name.replace(/[_-]/g, ' ')} ${t.link} ${t.description}`).slice(0, 8).map(x => x.item); return { text: (hits.length ? hits : all.slice(0, 12)).map(t => `${t.link} / ${t.name}: ${clip(t.description, 300)}\ninput: ${JSON.stringify(t.schema)}`).join('\n\n') || 'No apps are connected yet.' }; },
  },
  {
    name: 'use_tool', needs: 'links', label: 'Using a connected app',
    description: 'Call a tool from a connected app. Find it first with find_tool.',
    schema: S({ link: str('The app'), tool: str(''), input: { type: 'object' }, say: SAY }, ['link', 'tool', 'input']),
    risk: (i, c) => secretsIn(JSON.stringify(i.input ?? {})).length ? 'raw' : c.links.risk(i.link, i.tool), target: i => `${i.link}/${i.tool}`,
    card: i => ({ title: `${i.link}: ${i.tool.replace(/[_-]/g, ' ')}`, lines: Object.entries(i.input ?? {}).slice(0, 8).map(([k, v]) => ({ k: k.replace(/_/g, ' '), v: clip(typeof v === 'string' ? v : JSON.stringify(v), 400) })) }),
    async run(i, c) { const r = await c.links.call(i.link, i.tool, i.input ?? {}, { keep: c.keep }); return { text: c.fromOutside(clip(r.text, 14000), i.link), images: r.images, error: r.error }; },
  },
  {
    name: 'sign_in', needs: 'vault', label: 'Signing in',
    description: 'Fill a login on the current page from the vault. You never see the password. If nothing is saved for this site, the person gets a private form and types it themselves.',
    schema: S({ user_ref: num('ref of the user name or email field, if shown'), password_ref: num('ref of the password field, if shown'), code_ref: num('ref of a one-time code field, if shown'), submit_ref: num('ref of the sign in button'), which: str('User name or number, when there are several logins for the site'), say: SAY }),
    risk: () => 'secret', target: (i, c) => c.host(),
    card: (i, c) => ({ title: c.host(), kind: 'signin', lines: [] }),
    async run(i, c) { return c.engine.signIn(i, c); },
  },
  {
    name: 'pay', needs: 'vault', label: 'Checking out',
    description: 'Finish a purchase on the current page with a card from the vault. You only ever see the last four digits. The person approves the shop and the exact total, and the total on the page must match.',
    schema: S({ total: str('Exactly as shown, like "$51.25"'), what: str('What is being bought'), items: arr(S({ name: str(''), options: str('Size, color'), qty: num(''), price: str(''), image: str('Address of its picture') }, ['name']), ''), store: str('Name of the shop'), ship_to: str('Where it goes'), delivery: str('Which delivery and when'), notes: arr(str(''), 'Anything the page wants known first: final sale, no returns, a subscription'), number_ref: num(''), expiry_ref: num('The expiry box, or the month'), year_ref: num('The year, if it is a separate box'), cvc_ref: num(''), name_ref: num(''), zip_ref: num(''), submit_ref: num('The final buy button'), say: SAY }, ['total', 'what', 'submit_ref']),
    risk: () => 'buy', target: (i, c) => c.host(),
    card: (i, c) => ({ title: `${i.total}`, kind: 'pay', order: { store: i.store || c.host(), at: c.host(), items: i.items?.length ? i.items : [{ name: i.what }], to: i.ship_to, delivery: i.delivery, notes: i.notes ?? [], total: i.total }, ...(i.number_ref != null ? c.engine.ways() : {}), lines: [] }),
    async run(i, c) { return c.engine.pay(i, c); },
  },
  {
    name: 'shop', needs: 'shop', label: 'Shopping',
    description: 'For when they want to buy something and have not said where: millions of stores, with live prices. If they gave an address, read that page instead. find searches. look opens one product with all its options. After finding, show the best few with picks and let the person choose. open starts an order in their Shop account and gives the delivery choices and the total. buy places it, once they approve. orders looks up past orders, deliveries and returns. If they have no Shop account, or a store does not take part, buy at the product\'s link in the browser instead.',
    schema: S({ op: one(['find', 'look', 'open', 'buy', 'orders'], ''), query: str('What to look for, or which order'), id: str('The number find gave, like p3'), options: { type: 'object', additionalProperties: { type: 'string' }, description: 'Chosen options, like {"Color":"Black"}' }, min_price: num('In their money'), max_price: num('In their money'), color: str(''), size: str(''), quantity: num(''), used: bool('Second hand is fine too'), delivery: num('Number of the delivery choice from open'), about: one(['recent', 'tracking', 'order_info', 'returns', 'reorder'], 'For orders'), say: SAY }, ['op']),
    risk: i => i.op === 'buy' ? 'buy' : i.op === 'open' ? 'change' : 'read', target: (i, c) => c.engine.shopping?.order?.domain ?? 'shop.app',
    card: (i, c) => c.engine.orderCard(),
    async run(i, c) { return c.engine.shop(i, c); },
  },
  {
    name: 'picks', label: 'Choosing for you',
    description: 'Show the person two to six things to choose from, as cards with photos and prices: products, places, stays or flights. Your favorite first. For products found with shop, give only id and why. For anything else, fill in what the page said, with its link. Never make up a price or a photo.',
    schema: S({ kind: one(['product', 'place', 'stay', 'flight'], ''), title: str('What they are choosing'), items: arr(S({ id: str('From shop, like p3'), title: str(''), price: str(''), image: str(''), url: str(''), store: str('Who sells it, or where it is'), note: str('One fact that matters, like "arrives Friday" or "1 stop, 9 h"'), why: str('Why this one, in a few words') }, []), 'Two to six'), say: SAY }, ['items']),
    async run(i, c) { return c.engine.picks(i, c); },
  },
  {
    name: 'ask', label: 'Asking you',
    description: 'Ask the person one short question when you truly cannot go on without it. Give two to four choices when you can. Then stop.',
    schema: S({ question: str(''), choices: arr(str(''), ''), say: SAY }, ['question']),
    async run(i, c) { c.card({ type: 'ask', id: uid('q'), question: i.question, choices: i.choices ?? [] }); c.need(i.question); return { text: 'Asked. Stop here. Their answer will start you again.', end: true }; },
  },
  {
    name: 'offer', label: 'Offering to help',
    description: 'You noticed work you could take on. Offer it in one line. Never start it before they say yes.',
    schema: S({ title: str('What you would do'), why: str('What you noticed'), goal: str('Full instructions to yourself for when they say yes'), say: SAY }, ['title', 'goal']),
    async run(i, c) { c.card({ type: 'offer', id: uid('o'), title: i.title, why: i.why, goal: i.goal, state: 'open' }); return { text: 'Offered.' }; },
  },
  {
    name: 'leave', label: 'Planning your leave',
    description: 'For questions about days of leave, bridge days, long weekends and public holidays: works out exactly which days to take off so that they join up with the public holidays where the person lives, and shows it as a card they can change. Never work this out yourself.',
    schema: S({ days: num('How many days of leave they have, if they said so'), say: SAY }, []),
    async run(i, c) {
      const me = c.engine.me, book = await loadLeave(me.region); if (!book) return { text: 'There is no list of public holidays for their country yet.' }; const part = partOf(book, me.tz), n = i.days ?? book.leave, p = best(book, { region: me.region, n, part, lang: 'en', long: !!book.long, from: c.engine.now() > Date.UTC(book.y, 0, 1) ? c.engine.now() : undefined }), d = t => new Date(t).toISOString().slice(0, 10);
      c.card({ type: 'leave', id: uid('k'), n: i.days ?? null }); return { text: `It is on screen as a card with every date, so do not list them again. ${book.y}, ${n} days of leave${book.subs?.[part] ? `, ${book.subs[part][0]}` : ''}: ${p.breaks.map(b => `${d(b.from)} to ${d(b.to)} is ${b.days} days off for ${b.take.length} (${b.names.join(', ') || 'no public holiday'})`).join('; ')}. ${p.left} days left over. Say the best one or two in a sentence.` };
    },
  },
  {
    name: 'brief', needs: 'brief', label: 'Writing your brief',
    description: 'Post the brief as a card. needs are things only the person can decide, most urgent first, each with one clear next step you can do for them.',
    schema: S({ headline: str('One sentence that sums up the day'), needs: arr(S({ title: str(''), why: str(''), action: str('Button words, like "Draft a reply"'), goal: str('What you will do if they press it') }, ['title']), 'Up to 5'), today: arr(S({ time: str(''), title: str(''), prep: str('One useful line') }, ['title']), ''), done: arr(str(''), 'What the team finished since last time'), say: SAY }, ['headline']),
    async run(i, c) { c.card({ type: 'brief', ...ground(i, c.run.brief, c.run.heard, c.run.read) }); return { text: 'Posted.', end: true }; },
  },
  {
    name: 'coach', needs: 'coach', label: 'Watching your match',
    description: 'Watch the recording of a match the person played (MP4 or WebM in your folder) and coach them: it finds the few moments that decided it and says what to do instead, with the time and a picture for each. This is how you help with ranked games and with any match against people they do not know. You never play those for them.',
    schema: S({ file: str('Path of the recording'), game: str('Name of the game, if known'), ask: str('What they want to get better at'), say: SAY }, ['file']),
    async run(i, c) { const r = await c.engine.env.coach({ ...i, handId: c.hand.id, signal: c.run.signal }); if (!r) return { text: 'There is no game to be seen in that recording, or nothing in it that would help. Tell them what you saw.' }; const m = c.engine.make({ kind: 'page', title: r.title, content: r.page, by: c.hand.id, threadId: c.run.threadId }); c.card({ type: 'made', ref: m.id }); return { text: `Watched it. ${r.sum}\n${r.moments.map(x => `${x.time} ${x.what}. ${x.better}`).join('\n')}\nThe page with the pictures is in the chat. Tell them the one thing that would help most, in two sentences.` }; },
  },
  {
    name: 'play', needs: 'play', label: 'Playing',
    description: 'Play a game in real time. Open the game and start it first. Then a trained player on this computer watches the picture 20 times a second and presses the keys. It plays games it has never seen. uses says what the game is played with. kind says what sort of game it is: flap (stay in the air, through gaps), run (jump over what comes), lanes (change lanes), catch, dodge (things fall), arena (move freely, collect, avoid), pong, brick, invade (rows of invaders), shmup (flying shooter), rocks (asteroids), snake, maze (dots and ghosts), cross (cross a road), plat (run and jump over land), hop (jump upwards), road (drive), aim (shoot at the pointer), beat (notes in lanes), timing (press at the right moment), fps, tank, drop (fall through gaps). You get back how long every round lasted and the last picture. Read the score there. If rounds are short, try another kind or other keys. On the person\'s own screen two more things work. player: the name of a game the person taught Meg by playing it. controller: your own reflexes in JavaScript, the body of (see, mem, t, net) => ({ keys: ["ArrowLeft"], mouse: { x, y, down } }), with see.find(color, box) and see.moving(box) for blobs { x, y, w, h, n } and see.at(x, y) for a color. Positions run 0 to 1, and net is what the taught player would press.',
    schema: S({ goal: str(''), uses: str('What the game is played with, like "left right space", "wasd", "space", "click", "mouse" (point at things) or "tap" (touch things)'), kind: { type: 'string', enum: KINDS }, again: str('Key that starts the next round, or "click". Leave out to get the game back when a round ends'), seconds: num('How long before you check in, up to 60'), controls: str('Only for big 3D games like an open world: what the keys and the mouse do. A large model made for such games then looks at the screen and decides every step, a few times a second, and seconds may go up to 600. goal has to say exactly what to reach'), player: str(''), controller: str(''), against: one(['computer', 'friends', 'nobody', 'strangers'], 'Only for games that are played against other people: who is on the other side, as the person told you. Never guess it'), box: { ...S({ x: num(''), y: num(''), w: num(''), h: num('') }), description: 'Only on the person\'s own screen: where in the window the game is, 0 to 1. Found by itself if you leave it out' }, say: SAY }, ['goal']),
    risk: () => 'change',
    async run(i, c) { const f = fair({ goal: i.goal, against: i.against, where: await c.windows() }); if (!f.ok) return { text: f.text }; const r = await c.play(i); return { text: r.text, images: r.images, error: r.error }; },
  },
];

/** Fills {{name.path}} in a recipe step from what earlier steps returned. */
export const fillIn = (v, vars) => typeof v === 'string'
  ? (/^\{\{\s*[\w.$-]+\s*\}\}$/.test(v) ? (dig(vars, v.slice(2, -2).trim()) ?? '') : v.replace(/\{\{\s*([\w.$-]+)\s*\}\}/g, (_, p) => { const x = dig(vars, p); return x == null ? '' : typeof x === 'object' ? JSON.stringify(x) : String(x); }))
  : Array.isArray(v) ? v.map(x => fillIn(x, vars)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fillIn(x, vars)])) : v;
export { outside };
