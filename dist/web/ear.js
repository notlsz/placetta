// The microphone, as plain 16 kHz numbers. Runs on the sound thread so nothing on the page can make it stutter.
class Ear extends AudioWorkletProcessor {
  constructor() { super(); this.step = sampleRate / 16000; this.pos = 0; this.sum = 0; this.n = 0; this.out = new Int16Array(1600); this.k = 0; this.peak = 0; }
  process([input]) {
    const c = input[0]; if (!c) return true;
    // Averages the samples that fall into each slot, which also takes away what a 16 kHz recording cannot hold.
    for (let i = 0; i < c.length; i++) { this.sum += c[i]; this.n++; this.pos++; if (this.pos >= this.step) { this.pos -= this.step; const v = Math.max(-1, Math.min(1, this.sum / this.n)); this.sum = 0; this.n = 0; this.out[this.k++] = v * 32767; this.peak = Math.max(this.peak, Math.abs(v)); if (this.k === this.out.length) { this.port.postMessage({ pcm: this.out.buffer, peak: this.peak }, [this.out.buffer]); this.out = new Int16Array(1600); this.k = 0; this.peak = 0; } } }
    return true;
  }
}
registerProcessor('ear', Ear);
