import { uid } from './util.js';
import { can } from './policy.js';
import { logAs } from './company.js';
import { probe } from './guard.js';
import { tune } from './kinds.js';
import { SEES } from './coach.js';
import { question, where } from './job.js';

/**
 * Every button in the interface ends up here. The same list serves a computer, a phone and a web page,
 * so all three can do the same things.
 */
export function makeApi(e, more = {}) {
  const S = e.store, need = (who, what) => { if (!can(who?.role ?? 'owner', what)) throw new Error('You need the owner or a manager for this.'); };
  const api = {
    send: ({ note, ...a }, who) => e.send({ ...a, from: who?.id && who.id !== 'me' ? who.id : 'you', role: who?.role ?? 'owner' }),
    stop: a => e.stop(a), pauseAll: a => e.pauseAll(a.on !== false), react: ({ id, mark }) => { const m = S.get('messages', id); return m && S.patch('messages', id, { mark: m.mark === mark ? null : String(mark).slice(0, 8) }); }, pause: ({ handId }) => e.pause(handId), resume: ({ handId }) => e.resume(handId), live: a => e.setLive(a.on ? a : null),
    why: a => e.why(a), redo: a => e.redo(a),
    unlearn: (a, who) => { need(who, 'edit'); return e.unlearn(a.id); },
    decide: (a, who) => e.decide({ ...a, role: who?.role ?? 'owner', by: { id: who?.id && who.id !== 'me' ? who.id : 'you', name: who?.name } }), accept: a => e.accept(a),
    answer: async ({ messageId, cardId, text }, who) => { const m = S.get('messages', messageId); if (m) S.put('messages', { ...m, cards: m.cards.map(k => k.id === cardId ? { ...k, answer: text } : k) }); return e.send({ threadId: m?.threadId, text, role: who?.role }); },
    need: ({ messageId, i, label, op }) => {
      const m = S.get('messages', messageId), k = m?.cards.find(c => c.type === 'brief'), n = k?.needs[i]; if (!n) return; const mark = part => S.put('messages', { ...m, cards: m.cards.map(c => c === k ? { ...k, needs: k.needs.map((x, j) => j === i ? { ...x, ...part } : x) } : c) });
      if (op === 'away') { mark({ away: true }); return e.taste('away', n.title); } if (op === 'back') { mark({ away: false }); return e.taste('away', n.title, true); }
      mark({ on: true }); e.taste('acted', n.title); return e.send({ threadId: m.threadId, text: n.goal ? `${n.action || label}: ${n.title}. ${n.goal}` : `${n.action || label || 'Handle this'}: ${n.title}` });
    },
    task: a => a.op === 'done' ? S.patch('tasks', a.id, { state: 'done', at: e.now(), need: null }) : a.op === 'open' ? S.patch('tasks', a.id, { state: 'ready', at: e.now() }) : a.op === 'drop' ? S.drop('tasks', a.id) : a.op === 'start' ? (S.patch('tasks', a.id, { state: 'working', at: e.now() }), e.run({ handId: S.get('tasks', a.id).owner === 'you' ? e.lead().id : S.get('tasks', a.id).owner, threadId: S.get('tasks', a.id).threadId ?? 'main', taskId: a.id, say: `Work on this task now: ${S.get('tasks', a.id).title}. ${S.get('tasks', a.id).detail ?? ''}` }).catch(() => {}), true) : e.taskOp(a, { hand: { id: a.owner ?? e.lead().id }, run: { threadId: a.threadId ?? 'main' } }),
    hand: (a, who) => { need(who, 'edit'); return a.op === 'copy' ? e.copyHand(a.id) : a.op === 'drop' ? e.dropHand(a.id) : a.op === 'share' ? e.shareHand(a.id) : a.op === 'add' ? e.addShared(a.shared) : e.saveHand(a.hand); },
    thread: a => a.op === 'drop' ? (a.id !== 'main' && (S.list('messages', m => m.threadId === a.id).forEach(m => S.drop('messages', m.id)), S.drop('threads', a.id))) : S.put('threads', { kind: 'group', at: e.now(), ...S.get('threads', a.id), ...a, id: a.id ?? uid('g') }),
    routine: a => a.op === 'toggle' ? S.patch('routines', a.id, { on: !S.get('routines', a.id).on, next: 0 }) : e.routineOp(a, a.handId ?? e.lead().id, a.threadId),
    made: a => { const m = a.id && S.get('made', a.id); switch (a.op) { case 'pin': return S.patch('made', a.id, { pinned: !m.pinned }); case 'drop': return S.drop('made', a.id); case 'note': return S.patch('made', a.id, { notes: [...m.notes, { id: uid(), text: a.text, at: e.now(), by: a.by ?? 'you' }] }); case 'back': { const v = m.versions[a.version]; return v && e.make({ id: a.id, content: v.body }); } case 'data': return S.patch('made', a.id, { data: Object.fromEntries(Object.entries({ ...m.data, [String(a.key).slice(0, 200)]: a.value }).filter(([, v]) => v !== null).slice(-5000)) }); default: return e.make(a); } },
    memory: a => a.op === 'import' ? e.importMemory(a.text) : a.op === 'drop' ? S.drop('memory', a.id) : a.op === 'keep' ? S.patch('memory', a.id, { state: 'kept' }) : a.op === 'tell' ? S.patch('memory', a.id, { tell: !!a.on }) : a.id ? S.patch('memory', a.id, { text: a.text }) : e.remember(a.text, { scope: a.scope }),
    /** What it can do without thinking. Forget one, or do a job the long way once more and learn it again. */
    heart: a => { const h = S.get('heart', a.id); if (!h) return; if (a.op === 'practise') { e.practise(h.id, { n: Math.max(5, Math.min(200, +a.n || 22)) }).catch(x => e.bus.emit('notice', { text: x.message })); return true; } if (a.op === 'halt') { e.drills.get(h.id)?.abort(); return true; } if (a.op === 'again') { S.drop('heart', h.id); return e.send({ threadId: a.threadId, text: a.text }); } return S.drop('heart', a.id); },
    /** What practice found out. Kept only when it is a real count, and used from the next game on. */
    practice: a => { if (a.op === 'keep' && a.state?.id === 'games') { const { last, ...s } = a.state; tune(s.tuned); return S.put('practice', { ...s, kind: 'games', at: e.now() }); } if (a.op === 'forget') { tune({}); return S.drop('practice', a.id ?? 'games'); } },
    /** The coach on the Play page: the recording stays in the browser, only the sheets of pictures come here. */
    coach: a => a.op === 'keep' ? e.make({ kind: 'page', title: String(a.title).slice(0, 120), content: a.page, by: e.lead().id, threadId: 'main' }) : e.think(String(a.text).slice(0, 20000), { system: SEES, images: (a.images ?? []).slice(0, 8).map(data => ({ mime: 'image/jpeg', data })) }),
    skill: a => a.op === 'drop' ? S.drop('skills', a.id) : e.saveSkill(a),
    rule: (a, who) => { need(who, 'edit'); return a.op === 'drop' ? S.drop('rules', a.id) : S.put('rules', { id: a.id ?? uid('u'), at: e.now(), effect: 'ask', ...a }); },
    /** A made-up month being closed, to see what she does with yours. */
    month: ({ text = '', to = 'main' } = {}) => { const at = e.now(), from = S.get('hands', 'penny') ? 'penny' : e.lead().id; if (text) S.put('messages', { id: uid('m'), threadId: to, from: 'you', text, files: [], pics: 0, at }); return S.put('messages', { id: uid('m'), threadId: to, from, text: '', steps: [], cards: [{ type: 'month', id: uid('k'), seed: at % 99991 }], at: at + 1 }); },
    /** The year's leave, worked out on the spot. The card does the sums where you see it, so no model is asked. */
    leave: ({ text = '' } = {}) => { const at = e.now(); if (text) S.put('messages', { id: uid('m'), threadId: 'main', from: 'you', text, files: [], pics: 0, at }); return S.put('messages', { id: uid('m'), threadId: 'main', from: e.lead().id, text: '', steps: [], cards: [{ type: 'leave', id: uid('k') }], at: at + 1 }); },
    /** A day at any job, for "Take my job" on the Play page. It is written by whichever model is connected. */
    day: ({ job }) => e.think(question(job, where(e.me.lang ?? 'en', e.me.region ?? 'GB', new Date(e.now()))), { system: 'You write what lies on a made-up desk. Answer with JSON only.' }),
    settings: (a, who) => { need(who, 'company' in a || 'people' in a ? 'people' : 'edit'); return e.saveSettings(a); },
    /** What a job will cost at most, asked while it is being typed. */
    quote: a => e.quote({ text: String(a.text ?? '').slice(0, 4000), files: Math.max(0, +a.files || 0), handId: a.handId }), goOn: a => e.goOn(a),
    more: () => e.addBudget(), undo: ({ id }) => e.undo(id), checkLog: () => e.checkLog(),
    /** The log as a file: jsonl, csv, or the shape OpenTelemetry takes. */
    logs: ({ kind = 'jsonl', from = 0, to = Infinity } = {}, who) => { need(who, 'log'); const name = id => id === 'you' ? 'owner' : S.get('hands', id)?.name ?? (S.get('settings', 'me').people ?? []).find(p => p.id === id)?.name ?? id; return logAs(kind, S.list('log', l => l.at >= from && l.at <= to).sort((a, b) => a.n - b.n), name); }, brief: () => e.runRoutine(S.get('routines', 'brief')),
    form: a => e.form(a),
    dump: (_, who) => { need(who, 'people'); const d = S.dump(); d.vault = []; return d; },
    /** Text pasted or dropped in from somewhere else is checked before a teammate reads it. */
    check: ({ text }) => probe(text),
    ...more,
  };
  /* Whoever is only here to look can look. */ const LOOK = new Set(['checkLog', 'logs', 'check']);
  return { names: Object.keys(api), do: async (name, args = {}, who) => { if (!Object.hasOwn(api, name)) throw new Error(`There is no "${name}".`); if (who && !can(who.role ?? 'owner', 'chat') && !LOOK.has(name)) throw new Error('You can look at everything here, but not change anything.'); return api[name](args, who); } };
}
/** What the interface may know. Sealed secrets never leave the store. */
export const publicState = store => { const d = store.dump(); d.vault = d.vault.map(({ sealed, ...v }) => v); d.given = []; d.log = d.log.sort((a, b) => b.n - a.n).slice(0, 400); d.messages = d.messages.sort((a, b) => a.at - b.at).slice(-1500); return d; };
export const publicRec = (kind, rec) => { if (kind !== 'vault' || !rec) return rec; const { sealed, ...v } = rec; return v; };
