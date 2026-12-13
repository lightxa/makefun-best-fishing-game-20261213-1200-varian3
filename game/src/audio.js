// Tiny WebAudio cues, all synthesized: plip, plunge, snap, coin.
// Created on the first user gesture so the browser allows it.
export class SoundBank {
  constructor() {
    this.ctx = null;
  }

  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  play(event) {
    if (!this.ctx) return;
    switch (event) {
      case 'cast': this.tone(620, 0.28, 'sine', 0.07, 180); break;
      case 'splash': this.tone(240, 0.16, 'triangle', 0.1, 90); break;
      case 'nibble': this.tone(880, 0.07, 'sine', 0.05); break;
      case 'bite': this.tone(520, 0.3, 'square', 0.09, 980); break;
      case 'hook': this.tone(392, 0.14, 'triangle', 0.13); this.tone(587, 0.2, 'triangle', 0.13, null, 0.1); break;
      case 'catch':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.12, null, i * 0.09));
        break;
      case 'snap': this.tone(1400, 0.12, 'sawtooth', 0.1, 120); break;
      case 'miss': this.tone(300, 0.2, 'sine', 0.08, 170); break;
      case 'buy': this.tone(988, 0.12, 'square', 0.07); this.tone(1319, 0.18, 'square', 0.07, null, 0.08); break;
      case 'deny': this.tone(196, 0.18, 'square', 0.06); break;
      case 'click': this.tone(740, 0.05, 'sine', 0.05); break;
      case 'over': [392, 330, 262].forEach((f, i) => this.tone(f, 0.34, 'triangle', 0.1, null, i * 0.16)); break;
      default: break;
    }
  }
}
