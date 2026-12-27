import { uid } from './util.js';
import { Friends } from './friends.js';
import { Groups } from './group.js';
import { LANG } from './prompts.js';
/**
 * Ties friends and group chats to the rest of Meg: cards in the chat, notices, what she says about you, and the buttons on the page.
 * `words` gives lines in your language and `post` puts one into a chat app. Without them there are no groups.
 */
export function befriend(engine, { busy = async () => null, words, post, link, ...o }) {
  const S = engine.store, day = 864e5, f = new Friends({ store: S, now: engine.now, busy, ...o, me: () => { const s = engine.me, l = engine.lead(); return { name: s.name, meg: l.name, look: { color: l.color }, region: s.region, tz: s.tz, lang: s.lang, language: LANG[s.lang] }; } });
  // Whether there is a model to talk with can change at any time.
  Object.defineProperty(f, 'think', { get: () => engine.models.ready() && (engine.lead().model || engine.me.model) ? (system, say) => engine.think(say, { system }) : null });
  f.week = async () => (await busy(engine.now(), engine.now() + 7 * day).catch(() => null))?.filter(x => x[2]).slice(0, 25).map(([a, , title]) => `${new Intl.DateTimeFormat('en-GB', { timeZone: engine.me.tz, weekday: 'long', hour: '2-digit', minute: '2-digit' }).format(a)} ${title}`) ?? [];
  const card = k => { const old = S.list('messages', m => m.cards?.some(c => c.type === 'friend' && c.ref === k.id)).at(-1); if (old && engine.now() - old.at < day) return S.put('messages', { ...old, n: (old.n ?? 0) + 1 }); S.put('messages', { id: uid('m'), threadId: 'main', from: engine.lead().id, text: '', steps: [], cards: [{ type: 'friend', ref: k.id }], trigger: 'friend', at: engine.now() }); };
  f.on('news', k => { card(k); if (k.type === 'poll') { const a = k.answers.at(-1); return engine.tell({ title: engine.lead().name, friend: { name: a.name, state: 'can', type: 'poll', kind: k.kind }, body: a.name }); } const w = S.get('friends', k.friend); if (k.state !== 'none' || k.mine) engine.tell({ title: engine.lead().name, friend: { name: w?.name, state: k.state, type: k.type, at: k.pick, kind: k.kind }, body: k.result || k.what || w?.name || '' }); });
  f.on('wants', w => { S.put('messages', { id: uid('m'), threadId: 'main', from: engine.lead().id, text: '', steps: [], cards: [{ type: 'wants', ref: w.id }], trigger: 'friend', at: engine.now() }); engine.tell({ title: engine.lead().name, body: w.name }); }); f.on('yes', w => S.put('messages', { id: uid('m'), threadId: 'main', from: engine.lead().id, text: '', steps: [], cards: [{ type: 'wants', ref: w.id }], trigger: 'friend', at: engine.now() }));
  engine.env.friends = f; const g = words && post ? new Groups({ store: S, friends: f, me: f.me, words, link, now: engine.now }) : null;
  g?.on('asks', async k => {
    // Somebody she has never talked with alone is asked right there, by name. They answer in the group themselves.
    const at = S.get('groups', k.group), l = S.get('links', at?.link), home = l?.home ?? l?.to; if (l && !home) { S.patch('talks', k.id, { state: 'over' }); return void post({ via: l.id, to: at.to, text: [engine.me.name, k.q].filter(Boolean).join(': ') }).catch(() => {}); }
    card(k); const w = await words(), head = w('gr.asks', { name: k.name, group: k.title || l?.name || '' }); engine.tell({ title: head, body: k.q }); if (l) post({ via: l.id, to: home, text: `${head}:\n${k.q}` }).catch(() => {});
  });
  /** Your answer to somebody in a group, or a plain no, from wherever you gave it. */
  const reply = async (id, a) => { const r = await g?.answer(id, a); if (r) await post({ via: r.link, to: r.to, text: r.text }); return r; };
  if (g) f.reply = async ({ friend = '', text }) => { const n = friend.toLowerCase(), l = g.open(), k = l.find(k => n && k.name.toLowerCase().includes(n)) ?? l[0]; if (!k) throw new Error('No question from a group is waiting.'); await reply(k.id, { text }); return `${k.name} in ${k.title || 'the group'} has the answer.`; };
  return { friends: f, groups: g, reply, api: { friend: async a => { switch (a.op) {
    case 'address': return f.address(); case 'add': { const w = await f.add(a.code); f.soon(); return w; } case 'answer': return f.answer(a.id, a.yes); case 'share': return f.share(a.id, a.share); case 'block': return f.block(a.id, a.on !== false); case 'remove': return f.remove(a.id);
    case 'time': { const k = await f.time(a); f.soon(); return k; } case 'poll': { const k = await f.poll(a); f.soon(); return k; } case 'invite': return f.invite(a.id); case 'talk': { const k = await f.talk(a); f.soon(); return k; } case 'decide': { const k = await f.decide(a.id, a), s = await g?.settled(k); if (s) await post({ via: s.link, to: s.to, text: s.text }).catch(() => {}); f.soon(); return k; } case 'reply': return reply(a.id, { text: a.text, yes: a.yes !== false }); case 'group': return a.drop ? g?.drop(a.id) : 'on' in a ? g?.quiet(a.id, a.on) : g?.share(a.id, a.share); case 'check': await f.check(); return f.trouble ?? null; case 'post': return engine.saveSettings({ post: /^https?:\/\/[^\s/?#@]+$/.test(a.url ?? '') ? a.url : '' });
  } } } };
}
