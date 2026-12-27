// Who gets to do what. Every tool call becomes a plain question: go, ask, or never.

/** Things no setting, rule or approval can switch on. The person can always do them by hand. */
export const NEVER = {
  move: 'Moving money, trading and crypto stay in your hands.',
  account: 'I only open accounts that are yours.',
  log: 'The activity log cannot be switched off.',
  self: 'I cannot approve my own requests.',
  raw: 'Card, bank and ID numbers never get typed or sent as plain text. Use the vault.',
};

/** How each kind of action is treated at each level the person can pick. `enter` is the first time in one of the apps on their phone. */
const TABLE = {
  every: { read: 'go', draft: 'go', enter: 'ask', change: 'ask', send: 'ask', buy: 'ask', delete: 'ask', secret: 'ask', install: 'ask' },
  most: { read: 'go', draft: 'go', enter: 'ask', change: 'go', send: 'ask', buy: 'ask', delete: 'ask', secret: 'ask', install: 'ask' },
  less: { read: 'go', draft: 'go', enter: 'go', change: 'go', send: 'known', buy: 'ask', delete: 'ask', secret: 'known', install: 'ask' },
};
export const LEVELS = Object.keys(TABLE);
const HEAVY = new Set(['send', 'buy', 'delete', 'secret', 'install']);
/** For these a spoken yes is not enough: it has to be pressed or written. */
export const PRESS = ['buy', 'delete', 'secret', 'install'];

const norm = s => String(s ?? '').toLowerCase().trim();
/** A rule fits when its tool matches and its target is the same, or a wildcard such as *@acme.com. */
export function ruleFits(rule, { tool, target, handId, risk }) {
  if (rule.handId && rule.handId !== handId) return false;
  if (rule.tool && rule.tool !== tool) return false;
  if (rule.risk && rule.risk !== risk) return false;
  if (!rule.target || rule.target === '*') return true;
  const want = norm(rule.target), got = norm(target);
  if (want.includes('*')) return new RegExp(`^${want.split('*').map(x => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*')}$`).test(got);
  return want === got;
}

/**
 * @param a {{risk,tool,target,handId}} the action
 * @param c {{level,rules,flagged,tainted,known}} where it happens. `flagged` means something the agent
 *   just read tried to give it orders. `tainted` means it has read outside content in this run.
 */
export function decide(a, c) {
  if (a.risk in NEVER) return { verdict: 'never', why: NEVER[a.risk] };
  if (a.risk === 'never') return { verdict: 'never', why: NEVER.move };
  const fits = (c.rules ?? []).filter(r => ruleFits(r, a));
  const no = fits.find(r => r.effect === 'never');
  if (no) return { verdict: 'never', why: no.text || 'Your rule says never.', rule: no.id };
  const heavy = HEAVY.has(a.risk);
  if (heavy && c.flagged) return { verdict: 'ask', why: 'flagged' };
  if (fits.some(r => r.effect === 'ask')) return { verdict: 'ask', why: 'rule' };
  const yes = fits.find(r => r.effect === 'allow');
  // A broad "always allow" is not enough once outside text is in play. An exact one is.
  if (yes && !(heavy && c.tainted && (!yes.target || yes.target.includes('*')))) return { verdict: 'go', why: 'rule', rule: yes.id };
  const v = (TABLE[c.level] ?? TABLE.most)[a.risk] ?? 'ask';
  if (v === 'known') return c.known && !c.tainted ? { verdict: 'go', why: 'known' } : { verdict: 'ask', why: 'new' };
  return { verdict: v, why: v === 'ask' ? a.risk : 'level' };
}

/** What a person can do in a shared space. */
export const ROLES = {
  owner: { chat: 1, approve: 1, edit: 1, secrets: 1, people: 1, log: 1 },
  manager: { chat: 1, approve: 1, edit: 1, secrets: 0, people: 0, log: 1 },
  member: { chat: 1, approve: 0, edit: 0, secrets: 0, people: 0, log: 0 },
  auditor: { chat: 0, approve: 0, edit: 0, secrets: 0, people: 0, log: 1 },
};
export const can = (role, what) => !!ROLES[role ?? 'member']?.[what];
/** Apps on their phone that nobody but the person opens: whoever holds the codes and the passwords holds everything. */
const LOCKED = /authenticator|password|passwort|passwörter|contraseñ|senhas|mots de passe|パスワード|密码|密碼|비밀번호|1password|bitwarden|keepass|lastpass|dashlane|enpass|proton pass|\bauthy\b|aegis|\byubi/i;
export const closed = app => LOCKED.test(app) ? { ok: false, text: `${app} holds passwords or sign-in codes, so it stays closed to you. If you need something from it, ask the person.` } : null;
