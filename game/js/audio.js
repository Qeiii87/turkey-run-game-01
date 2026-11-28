// audio.js — all sounds are synthesized with WebAudio. No audio files, no network.
// Each effect is a short oscillator/filter envelope: a chirp for jumping, a cluck
// for corn, a low thud for a hit, a falling sting for being caught, a little
// fanfare for escaping. The context is created lazily on the first user gesture
// so browsers' autoplay rules never block the page.
export class SoundBank {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
  }

  // Call from any user gesture (click, key, tap) before playing a sound.
  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    this.context = new Ctor();
    this.master = this.context.createGain();
    this.master.gain.value = 0.22;
    this.master.connect(this.context.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // One tone: frequency slides from `from` to `to` over `seconds`.
  tone(from, to, seconds, type = 'sine', when = 0) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + seconds);
    gain.gain.setValueAtTime(0.9, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + seconds + 0.02);
  }

  // A short burst of filtered noise for impacts.
  noise(seconds, frequency = 400, when = 0) {
    if (!this.context || this.muted) return;
    const t0 = this.context.currentTime + when;
    const length = Math.max(1, Math.floor(this.context.sampleRate * seconds));
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.8, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(t0);
  }

  jump() {
    this.tone(420, 760, 0.14, 'triangle');
  }

  corn() {
    // A two-note cluck: low then a touch higher.
    this.tone(520, 380, 0.07, 'square');
    this.tone(660, 480, 0.08, 'square', 0.07);
  }

  golden() {
    this.tone(660, 660, 0.09, 'sine');
    this.tone(880, 880, 0.1, 'sine', 0.09);
    this.tone(1320, 1320, 0.16, 'sine', 0.18);
  }

  shield() {
    this.tone(300, 900, 0.22, 'sine');
  }

  hit() {
    this.noise(0.18, 300);
    this.tone(180, 60, 0.22, 'sawtooth');
  }

  caught() {
    // A falling three-note sting.
    this.tone(392, 370, 0.16, 'triangle');
    this.tone(330, 311, 0.16, 'triangle', 0.16);
    this.tone(262, 196, 0.4, 'triangle', 0.32);
  }

  escaped() {
    // A rising fanfare.
    const notes = [523, 659, 784, 1047];
    notes.forEach((n, i) => this.tone(n, n, 0.18, 'triangle', i * 0.12));
  }

  click() {
    this.tone(800, 700, 0.05, 'square');
  }
}
