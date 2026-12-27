/** The sorts of games the player knows, and the keys a game can have. Small enough to load everywhere. */
export const KINDS = ['flap', 'run', 'lanes', 'catch', 'dodge', 'arena', 'pong', 'brick', 'invade', 'shmup', 'rocks', 'snake', 'maze', 'cross', 'plat', 'hop', 'road', 'aim', 'beat', 'timing', 'fps', 'tank', 'drop'];
export const HX = 1, HY = 2, HA = 4, HB = 8, HAIM = 16, HTOUCH = 32, CELL = 24, SIZE = 288;
/** Which keys each sort of game has. Where more keys are at hand than a game uses, the player keeps to these. */
const USES = { flap: [HA], run: [HA | HY, HA], lanes: [HX, HY], catch: [HX, HAIM], dodge: [HX, HAIM], arena: [HX | HY, HAIM], pong: [HY, HX, HAIM], brick: [HX | HA, HAIM | HA], invade: [HX | HA], shmup: [HX | HY | HA, HX | HA, HY | HA], rocks: [HX | HY | HA, HX | HA], snake: [HX | HY], maze: [HX | HY], cross: [HX | HY, HY], plat: [HX | HA, HA], hop: [HX], road: [HX | HY, HX], aim: [HTOUCH], beat: [HTOUCH], timing: [HA], fps: [HX | HY | HA, HX | HA], tank: [HX | HY | HA], drop: [HX] };
/** The habits practice has found better than the ones she started with, for every sort of game. See practice.js. */
export const TUNED = {};
export const tune = t => { for (const k in TUNED) delete TUNED[k]; Object.assign(TUNED, t); };
/** The keys to think in for this sort of game, out of the ones there are. Nothing if it cannot be played with them. */
export const natural = (kind, have) => USES[kind]?.find(s => (s & have) === s) ?? USES[kind]?.find(s => (s & ~HA) && (s & ~HA & have) === (s & ~HA)) ?? 0;
/** Whether these are exactly the keys this sort of game has. */
export const exact = (kind, have) => !!USES[kind]?.includes(have);
/** What a teammate is told after it let the player play. */
export function played(goal, r) {
  if (r.studied) return `${goal}: played ${r.secs.toFixed(0)} seconds of ${r.kind}, a game you have studied, with ${r.looks.toFixed(0)} looks a second.${r.why === 'yours' ? ' The person took over.' : ''} Read the score in the picture.`;
  const n = r.rounds.length, end = { still: ' The picture stands still now, so that round is over. Start the next one.', stopped: ' It was stopped.', yours: ' The person took over.' }[r.why] ?? '', now = r.at > 1 && r.why === 'time' ? ` The round it is in has lasted ${r.at.toFixed(0)} seconds so far.` : '';
  return `${goal}: played ${r.secs.toFixed(0)} seconds.${n ? ` ${n === 1 ? 'One round' : `${n} rounds`}: ${r.rounds.slice(-12).join(', ')} seconds.` : ''}${now}${end} It took this for ${r.kind ?? 'no game it knows'}. ${r.held.length ? `Pressed: ${r.held.join(', ')} of the time.` : 'It pressed nothing.'} ${Math.round(r.fps)} looks a second, ${r.ms.toFixed(1)} ms to decide. The last picture is attached. Read the score there. If it does badly, try another kind or other keys.`;
}
