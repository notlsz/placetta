/**
 * Sine and friends out of nothing but plus, times and square root. Every browser rounds those the same way, while each has
 * its own idea of the last digit of Math.sin. Two people who play today's game have to play the very same one.
 */
const P1 = 1.5707963267341256, P2 = 6.077100506506192e-11, LN2 = .6931471805599453, HALF = P1 + P2;
const ks = r => { const z = r * r; return r + r * z * (-.16666666666666632 + z * (.00833333333332249 + z * (-.0001984126982985795 + z * (2.7557313707070068e-6 + z * (-2.5050760253406863e-8 + z * 1.58969099521155e-10))))); }, kc = r => { const z = r * r; return 1 - .5 * z + z * z * (.0416666666666666 + z * (-.001388888888887411 + z * (2.480158728947673e-5 + z * (-2.7557314351390663e-7 + z * (2.087572321298175e-9 - z * 1.1359647557788195e-11))))); };
const turn = (x, q) => { const k = Math.round(x / HALF), r = x - k * P1 - k * P2; switch ((k + q) & 3) { case 0: return ks(r); case 1: return kc(r); case 2: return -ks(r); default: return -kc(r); } };
export const sin = x => turn(x, 0), cos = x => turn(x, 1), tan = x => turn(x, 0) / turn(x, 1), hypot = (a, b) => Math.sqrt(a * a + b * b);
export function atan(x) { if (x < 0) return -atan(-x); if (x > 1) return HALF - atan(1 / x); let y = x; for (let i = 0; i < 3; i++) y /= 1 + Math.sqrt(1 + y * y); const z = y * y; let s = 0; for (let n = 15; n >= 1; n -= 2) s = 1 / n - z * s; return 8 * y * s; }
export const atan2 = (y, x) => x > 0 ? atan(y / x) : x < 0 ? y < 0 ? atan(y / x) - 2 * HALF : atan(y / x) + 2 * HALF : y > 0 ? HALF : y < 0 ? -HALF : 0;
const two = k => { let r = 1, b = k < 0 ? .5 : 2; for (let n = Math.abs(k); n; n--) r *= b; return r; };
export function exp(x) { if (x > 700) return Infinity; if (x < -700) return 0; const k = Math.round(x / LN2), r = x - k * LN2; let s = 1; for (let n = 14; n >= 1; n--) s = 1 + r * s / n; return s * two(k); }
export function log(x) { if (!(x > 0)) return x === 0 ? -Infinity : NaN; let k = 0; while (x > 1.4142135623730951) { x /= 2; k++; } while (x < .7071067811865476) { x *= 2; k--; } const t = (x - 1) / (x + 1), z = t * t; let s = 0; for (let n = 21; n >= 1; n -= 2) s = 1 / n + z * s; return 2 * t * s + k * LN2; }
