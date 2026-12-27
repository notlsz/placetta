/**
 * What games are worth at the desk, measured. The same network, the same lessons and the same exam, twice: once it had
 * learned to play before, once it started from nothing. The numbers say how much of what the teacher can do she can do, on
 * eight office moves, going by the picture alone. Made with train/curves.sh on 25 December 2026, and kept as they came out.
 */
export const LESSONS = [0, 50, 100, 200, 400, 800, 1500];
export const OFFICE = { games: [.001, .011, .054, .169, .226, .295, .314], none: [0, 0, 0, .036, .127, .213, .276] };
/** The other way round: 23 kinds of games, after the office moves and from nothing. */
export const GAMES = { office: [.048, .079, .038, .080, .127, .151, .184], none: [.018, .007, .053, .069, .110, .147, .181] };
