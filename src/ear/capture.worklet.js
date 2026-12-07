/* The device ear's tap on the microphone (src/ear/capture.ts): runs on the browser's audio thread, so a busy page
   never drops a sample, and hands the samples over 4,096 at a time. Plain JavaScript: it is loaded as it is. */
class PlacettaTap extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(4096); this.n = 0; }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (ch) {
      for (let i = 0; i < ch.length; i++) {
        this.buf[this.n++] = ch[i];
        if (this.n === this.buf.length) { this.port.postMessage(this.buf, [this.buf.buffer]); this.buf = new Float32Array(4096); this.n = 0; }
      }
    }
    return true;
  }
}
registerProcessor("placetta-tap", PlacettaTap);
