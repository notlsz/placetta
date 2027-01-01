/* How many of the screen's pixels a machine can draw in time, for the Earth behind /ask and for the demo at /demo.

   It begins with all of them, and only a run of late frames takes some away: never one slow frame, never what happens while a
   page is still loading. Then it looks again. If fewer pixels made it no faster, the pixels weren't what was slow (a phone
   saving its battery shows 30 frames a second whatever it is given), so they all come back and stay. If there's time to
   spare for a while, some come back; where that was too many before, it waits twice as long each time, so nothing goes up and
   down in front of somebody. What stands still is always drawn whole; that is the caller's part. */
export class Steady {
  /** The share of the screen's pixels, along each side. */
  k = 1; private i = 0; private t: number[] = []; private skip = 45; private was = 0; private easy = 0; private slow: number[] = []; private shut = -1; private long = 240; private n = 0; private steps: number[];
  /** steps: what to try, all of them first. */
  constructor(steps: number[] = [1, .84, .7, .58, .48]) { this.steps = steps; }
  /** Something else had the machine (a list arrived, a picture was unpacked, the page was away): the next frames say nothing. */
  rest(frames = 20): void { this.t.length = 0; this.skip = Math.max(this.skip, frames); }
  /** One frame took this long, in seconds. True when k has changed. */
  tick(dt: number): boolean {
    if (dt > .25) { this.rest(); return false; } if (this.skip > 0) { this.skip--; return false; } this.t.push(dt); if (this.t.length < 24) return false;
    const mid = [...this.t].sort((a, b) => a - b)[12], last = this.steps.length - 1; this.t.length = 0; this.n++;
    if (this.was) { const helped = mid < this.was * .9; this.was = 0; if (!helped) { this.shut = this.n + this.long; this.long *= 2; return this.to(0); } }
    if (mid > .0208 && this.i < last && this.n > this.shut) { this.was = mid; this.easy = 0; this.slow[this.i] = (this.slow[this.i] ?? 0) + 1; return this.to(Math.min(last, this.i + (mid > .045 ? 2 : 1))); }
    if (mid < .0175 && this.i > 0 && ++this.easy > 6 * 2 ** (this.slow[this.i - 1] ?? 0)) { this.easy = 0; return this.to(this.i - 1); }
    return false;
  }
  private to(i: number): boolean { const was = this.k; this.i = i; this.k = this.steps[i]; this.skip = 3; return this.k !== was; }
}
