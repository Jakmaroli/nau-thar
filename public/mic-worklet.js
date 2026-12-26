// Passes raw microphone samples to the page in blocks of about 40 milliseconds.
class Tap extends AudioWorkletProcessor {
  constructor() { super(); this.block = new Float32Array(2048); this.n = 0; }
  process([input]) {
    if (!input[0]) return true;
    this.block.set(input[0], this.n);
    if ((this.n += input[0].length) >= 2048) { this.port.postMessage(this.block.slice()); this.n = 0; }
    return true;
  }
}
registerProcessor('tap', Tap);
