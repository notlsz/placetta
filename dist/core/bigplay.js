import { parseLoose } from './util.js';
/**
 * Big 3D games. No small player fits a whole open world, so there a large model looks at the screen and decides every step:
 * Player-1 by Tencent ARC, nine billion numbers trained on nothing but games, open under Apache 2.0. It runs on this
 * computer through the same engine as the other free models, and wants a graphics card with about 8 GB. The words below and
 * the shape of its actions are the ones it was trained with (github.com/TencentARC/Player-1, MIT).
 */
export const BIG = 'player-1-9b', HIGH = 480;
const SYSTEM = `You are a game agent. Your goal is to play the game to achieve the given task goal.
Observe the game screenshot to identify the game state, character, environment, and key objects.
Follow the game rules and the instructions of the task.
Act one game step at a time, using only the available keyboard/mouse tools.`, NEXT = 'Generate the next thought and action according to the screenshot and instruction.';
const FORMAT = `- Give one short, concise reasoning sentence describing the relevant game state and next move, then output the action for the next game step.
- For each game step, choose exactly one: wait, key_control, mouse_control, or key_control and mouse_control together; when both are used, they execute simultaneously.
- Call each function at most once per game step. Do not output text between or after the function calls.
- Use the XML function/parameter format defined by the model tool schema.`;
const whole = (lo, hi, description) => ({ type: 'integer', minimum: lo, maximum: hi, description }), BUTTON = ['left', 'right', 'middle'], keys = description => ({ type: 'array', items: { type: 'string' }, minItems: 1, description }), tool = (name, description, properties = {}) => ({ type: 'function', function: { name, description, parameters: { type: 'object', properties, additionalProperties: false } } });
export const TOOLS = [
  tool('mouse_control', 'control mouse input for one game step.', {
    mouse_move: { type: 'object', description: 'Move the pointer or camera with dx and dy in [-1000, 1000]\n\ndx=1000 represents one full visible game\nwidth,\nand dy=1000 represents one full visible game height.\n\nPositive dx moves right,\nnegative dx moves left,\npositive dy moves down,\nand negative dy moves up.\n\ndx and dy set the mouse movement amount.', oneOf: [
      { type: 'object', properties: { mode: { const: 'relative' }, dx: whole(-1000, 1000, 'positive moves right; negative moves left.'), dy: whole(-1000, 1000, 'positive moves down; negative moves up.') }, required: ['mode', 'dx', 'dy'], additionalProperties: false },
      { type: 'object', properties: { mode: { const: 'absolute' }, x: whole(0, 1000, '0 is the left edge and 1000 is the right edge of the visible game width.'), y: whole(0, 1000, '0 is the top edge and 1000 is the bottom edge of the visible game height.') }, required: ['mode', 'x', 'y'], additionalProperties: false }] },
    mouse_click: { type: 'string', enum: BUTTON, description: 'one click after the optional mouse movement.' }, mouse_hold: { type: 'string', enum: BUTTON, description: 'one button held for the full game step; repeat it in consecutive game steps to continue holding.' }, mouse_scroll: { type: 'string', enum: ['up', 'down'], description: 'one fixed vertical scroll step.' } }),
  tool('key_control', 'control keyboard input for one game step.', { key_hold: keys('keys held for the full game step; repeat them in consecutive game steps to continue holding.'), key_tap: keys('keys tapped once.') }), tool('wait', 'wait for one game step.')];
/** What it is told once, before the first picture. */
export const opening = ({ goal, controls = '', rules = '' }) => [{ role: 'system', content: SYSTEM }, { role: 'user', content: `# Environment Instructions\n${[rules.trim(), controls.trim()].filter(Boolean).join('\n\n') || 'Use the keyboard and the mouse.'}\n\n# Response Format\n${FORMAT}\n\n# Task Instruction\n${goal.trim()}` }];
const NAMES = { ' ': 'space', spacebar: 'space', return: 'enter', escape: 'esc', arrowleft: 'left', arrowright: 'right', arrowup: 'up', arrowdown: 'down', control: 'ctrl', lshift: 'shift', shiftleft: 'shift', shift_l: 'shift', controlleft: 'ctrl', lctrl: 'ctrl' }, key = k => { const s = String(k).toLowerCase().trim() || 'space'; return NAMES[s] ?? s; }, list = v => (Array.isArray(v) ? v : typeof v === 'string' ? parseLoose(v) ?? [v] : []).map(key).filter(k => /^([a-z0-9]|f\d{1,2}|space|enter|esc|tab|shift|ctrl|alt|left|right|up|down|backspace|[-=[\];',./\\`])$/.test(k)).slice(0, 6), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0));
/** Reads one step out of an answer: the calls as the server understood them, or the way the model writes them itself. */
export function stepOf(message) {
  const said = String(message?.content ?? ''), calls = (message?.tool_calls ?? []).map(c => ({ name: c.function?.name, args: parseLoose(c.function?.arguments) ?? {} }));
  if (!calls.length) for (const f of said.matchAll(/<function=(\w+)>([\s\S]*?)(?:<\/function>|$)/g)) calls.push({ name: f[1], args: Object.fromEntries([...f[2].matchAll(/<parameter=(\w+)>\s*([\s\S]*?)\s*(?:<\/parameter>|$)/g)].map(p => [p[1], /^[[{]/.test(p[2]) ? parseLoose(p[2]) ?? p[2] : p[2]])) });
  const o = { hold: [], tap: [], why: String(message?.reasoning_content || said.split(/<tool_call>|<function=/)[0]).replace(/<\/?think>/g, '').trim().slice(0, 240), calls }; let any = false;
  for (const { name, args } of calls) {
    if (name === 'wait') any = true; if (name === 'key_control') { o.hold = list(args.key_hold); o.tap = list(args.key_tap).filter(k => !o.hold.includes(k)); any = true; }
    if (name === 'mouse_control') { any = true; const m = typeof args.mouse_move === 'string' ? parseLoose(args.mouse_move) : args.mouse_move; if (m && (m.mode === 'relative' || m.dx != null)) o.turn = [clamp(m.dx, -1000, 1000) / 1000, clamp(m.dy, -1000, 1000) / 1000]; else if (m && m.x != null) o.to = [clamp(m.x, 0, 1000) / 1000, clamp(m.y, 0, 1000) / 1000]; if (BUTTON.includes(args.mouse_click)) o.click = args.mouse_click; if (BUTTON.includes(args.mouse_hold)) o.press = args.mouse_hold; if (['up', 'down'].includes(args.mouse_scroll)) o.scroll = args.mouse_scroll; }
  }
  return any ? o : null;
}
export class Big {
  /** @param o.at { base, key, model } where the model answers. @param o.keep how many earlier pictures it still sees */
  constructor({ at, goal, controls, rules, keep = 2, ask = (...a) => fetch(...a) }) { Object.assign(this, { at, keep, ask }); this.head = opening({ goal, controls, rules }); this.past = []; this.ms = []; }
  /** One look, one step. `picture` is a JPEG as base64, 480 points high like the ones it learned from. */
  async step(picture, signal) {
    const see = p => ({ role: 'user', content: [{ type: 'image_url', image_url: { url: `data:image/jpeg;base64,${p}` } }, { type: 'text', text: NEXT }] }), t0 = performance.now(), n = this.past.length;
    const messages = [...this.head, ...this.past.flatMap((p, i) => [i < n - this.keep ? { role: 'user', content: NEXT } : see(p.picture), p.said]), see(picture)];
    const r = await this.ask(`${this.at.base}/chat/completions`, { method: 'POST', signal, headers: { 'content-type': 'application/json', ...(this.at.key ? { authorization: `Bearer ${this.at.key}` } : {}) }, body: JSON.stringify({ model: this.at.model ?? BIG, messages, tools: TOOLS, tool_choice: 'auto', parallel_tool_calls: true, max_tokens: 256, temperature: 1, top_p: .95, top_k: 20, cache_prompt: true, chat_template_kwargs: { enable_thinking: true } }) }); if (!r.ok) throw new Error(`The model said ${r.status}. ${(await r.text()).slice(0, 200)}`);
    const m = (await r.json()).choices?.[0]?.message, o = stepOf(m); this.ms.push(performance.now() - t0); if (this.ms.length > 40) this.ms.shift(); if (!o) return { hold: [], tap: [], why: '', lost: true };
    this.past.push({ picture, said: { role: 'assistant', content: '', reasoning_content: o.why, tool_calls: o.calls.map((c, i) => ({ id: `s${n}${i}`, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.args) } })) } }); if (this.past.length > 8) this.past = this.past.slice(-6); for (const p of this.past.slice(0, -this.keep)) p.picture = null; return o;
  }
  get pace() { return this.ms.length ? this.ms.reduce((a, b) => a + b, 0) / this.ms.length : 0; }
}
/**
 * Plays until told to stop. Keys stay down until the next answer says otherwise, so a slower computer walks on instead of
 * stumbling. `see` gives a picture, `hands` does what a person's hands would do.
 */
export async function playBig({ at, goal, controls, rules, see, hands, seconds = 60, signal, go = () => true, tell, ask }) {
  const big = new Big({ at, goal, controls, rules, ask }), t0 = performance.now(), now = () => (performance.now() - t0) / 1000; let steps = 0, lost = 0, why = 'time';
  try { while (now() < seconds) { if (signal?.aborted) { why = 'stopped'; break; } if (!go()) { why = 'yours'; break; } const o = await big.step(await see(), signal); if (signal?.aborted || !go()) continue; steps++; if (o.lost) { if (++lost > 12) throw new Error('The model does not answer the way Player-1 does.'); await hands.keep([]); continue; } await hands.keep(o.hold); if (o.to) await hands.to(o.to); if (o.turn) await hands.turn(o.turn); await hands.press(o.press ?? null); if (o.click) await hands.click(o.click); if (o.scroll) await hands.scroll(o.scroll); for (const k of o.tap) await hands.tap(k); tell?.({ steps, pace: big.pace, why: o.why, keys: [...o.hold, ...o.tap] }); } } catch (e) { if (!signal?.aborted) throw e; why = 'stopped'; } finally { await hands.keep([]).catch(() => {}); await hands.press(null).catch(() => {}); }
  return { why, secs: now(), steps, pace: big.pace };
}
