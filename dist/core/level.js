/**
 * What she can do, counted. Nothing here is for show: every point is something that exists, and that you can open and look at.
 * A level is the root of the points, so the first ones come quickly and the later ones mean something.
 */
export const WORTH = { link: 5, heart: 3, game: 3, skill: 3, friend: 3, routine: 2, fact: 1, job: 1 };
export function count(list) {
  const n = { fact: list('memory', m => m.state === 'kept').length, job: list('tasks', x => x.state === 'done' && x.owner !== 'you').length, heart: list('heart').length, game: list('games', g => g.state === 'good').length + list('players').length, skill: list('skills').length, routine: list('routines', r => r.on && !r.builtin).length, link: list('links', l => l.on !== false).length, friend: list('friends', f => f.state === 'on').length };
  const points = Object.entries(n).reduce((a, [k, v]) => a + v * WORTH[k], 0), level = 1 + Math.floor(Math.sqrt(points)), from = (level - 1) ** 2, to = level ** 2;
  return { n, points, level, part: (points - from) / (to - from), left: to - points, next: ['link', 'heart', 'fact', 'friend', 'skill', 'routine', 'game'].find(k => !n[k]) ?? 'job' };
}
