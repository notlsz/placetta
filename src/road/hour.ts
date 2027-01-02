/* Whether it is dark where the reader is: the store on Home is photographed by day and after dark (stage.ts), and shows
   the one it would be if they walked in now. Worked out from their own clock, with no address and no permission asked:
   the sun's height at a latitude most stores are near, which puts nightfall within about twenty minutes of the real one
   anywhere between 25 and 48 degrees. Pure (scripts/road-test.ts). */

const RAD = Math.PI / 180;
/** Minutes after midnight, by the reader's clock, that the sun comes up and goes down. */
export function sunTimes(d: Date, lat = 37): { up: number; down: number } {
  const start = Date.UTC(d.getFullYear(), 0, 0), day = (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - start) / 864e5;
  const b = 2 * Math.PI * (day - 81) / 365, even = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);   // minutes the sun is ahead of the clock
  const tilt = 23.44 * Math.sin(b), c = (Math.sin(-.833 * RAD) - Math.sin(lat * RAD) * Math.sin(tilt * RAD)) / (Math.cos(lat * RAD) * Math.cos(tilt * RAD));
  const half = Math.acos(Math.max(-1, Math.min(1, c))) / RAD * 4;
  // an hour later while the clocks are forward: the offset now against the larger of January's and July's
  const jan = new Date(d.getFullYear(), 0, 1).getTimezoneOffset(), jul = new Date(d.getFullYear(), 6, 1).getTimezoneOffset(), noon = 720 - even + (d.getTimezoneOffset() < Math.max(jan, jul) ? 60 : 0);
  return { up: noon - half, down: noon + half };
}
/** How long until it changes, in milliseconds: at dusk, or a quarter of an hour before the sun. Never more than a day, never less than a second. */
export function untilTurn(d: Date, lat = 37): number { const { up, down } = sunTimes(d, lat), m = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60, next = [up - 15, down + 15, up - 15 + 1440].find(x => x > m) ?? 1440; return Math.max(1000, Math.min(864e5, (next - m) * 6e4 + 1000)); }
/** After dark: from a quarter of an hour past sunset to a quarter of an hour before sunrise. */
export function isDark(d: Date, lat = 37): boolean { const { up, down } = sunTimes(d, lat), m = d.getHours() * 60 + d.getMinutes(); return m < up - 15 || m > down + 15; }
