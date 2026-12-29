import type { TowerId } from '../data/towers';
import type { GameEvent } from '../sim/types';

// frequency, seconds, wave shape, volume, pitch slide
type Tone = [number, number, OscillatorType, number, number];

// A new tower does not compile until it has a sound here.
const SHOT: Record<TowerId, Tone> = {
  arrow: [700, .05, 'square', .02, -300], cannon: [110, .12, 'square', .04, -60], frost: [1200, .12, 'triangle', .03, 400],
  flame: [200, .1, 'sawtooth', .02, 150], tesla: [900, .08, 'sawtooth', .03, -700], sniper: [300, .14, 'square', .05, -250],
};
const SFX = {
  boom: [80, .2, 'sawtooth', .06, -40], death: [260, .08, 'triangle', .07, 300], build: [330, .1, 'square', .05, 200],
  upgrade: [440, .2, 'square', .05, 500], sell: [500, .15, 'square', .04, -300], wave: [196, .35, 'sawtooth', .05, 60],
  leak: [160, .3, 'sawtooth', .08, -100],
} satisfies Record<string, Tone>;

const TUNE = [220, 0, 330, 0, 262, 330, 0, 294, 196, 0, 294, 0, 247, 294, 0, 262];

export class Sound {
  muted = false;
  private ac: AudioContext | null = null;
  private last: Record<string, number> = {};
  private beat = 0;

  /** @param musicOn whether the background tune should be playing right now */
  constructor(musicOn: () => boolean) {
    setInterval(() => {
      if (!this.ac || this.muted || !musicOn()) return;
      const n = TUNE[this.beat++ % TUNE.length];
      if (n) {
        this.tone([n, .18, 'triangle', .025, 0]);
        if (this.beat % 4 === 1) this.tone([n / 2, .3, 'square', .012, 0]);
      }
    }, 220);
  }

  /** Browsers only allow audio after a click. */
  unlock(): void {
    if (!this.ac) { try { this.ac = new AudioContext(); } catch { /* no audio: play silently */ } }
  }

  on(e: GameEvent): void {
    if (e.type === 'fire') this.play(e.tower, SHOT[e.tower]);
    else if (e.type === 'explosion') this.play('boom', SFX.boom);
    else if (e.type !== 'pulse' && e.type !== 'chain' && e.type !== 'beam') this.play(e.type, SFX[e.type]);
  }

  private play(name: string, tone: Tone): void {
    if (!this.ac || this.muted) return;
    const now = this.ac.currentTime;
    if (now - (this.last[name] || 0) < .06) return;
    this.last[name] = now;
    this.tone(tone);
  }

  private tone([freq, dur, type, vol, slide]: Tone): void {
    const ac = this.ac!;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + dur);
  }
}
