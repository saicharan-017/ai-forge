"use client";

type SoundName =
  | "start"
  | "continue"
  | "submit"
  | "run"
  | "success"
  | "error"
  | "complete"
  | "assessment"
  | "milestone"
  | "save"
  | "unlock"
  | "toggle";

interface Tone {
  frequency: number;
  start: number;
  duration: number;
  type: OscillatorType;
  gain: number;
}

const SOUNDS: Record<SoundName, Tone[]> = {
  start: [
    { frequency: 523.25, start: 0, duration: 0.16, type: "sine", gain: 0.35 },
    { frequency: 659.25, start: 0.1, duration: 0.22, type: "sine", gain: 0.3 },
  ],
  continue: [
    { frequency: 587.33, start: 0, duration: 0.12, type: "sine", gain: 0.25 },
    { frequency: 783.99, start: 0.08, duration: 0.2, type: "sine", gain: 0.22 },
  ],
  submit: [
    { frequency: 440, start: 0, duration: 0.1, type: "triangle", gain: 0.22 },
    { frequency: 554.37, start: 0.07, duration: 0.14, type: "triangle", gain: 0.2 },
  ],
  run: [{ frequency: 880, start: 0, duration: 0.06, type: "sine", gain: 0.16 }],
  success: [
    { frequency: 523.25, start: 0, duration: 0.14, type: "sine", gain: 0.3 },
    { frequency: 659.25, start: 0.09, duration: 0.14, type: "sine", gain: 0.28 },
    { frequency: 783.99, start: 0.18, duration: 0.26, type: "sine", gain: 0.26 },
  ],
  error: [
    { frequency: 246.94, start: 0, duration: 0.16, type: "triangle", gain: 0.24 },
    { frequency: 196, start: 0.12, duration: 0.24, type: "triangle", gain: 0.2 },
  ],
  complete: [
    { frequency: 523.25, start: 0, duration: 0.12, type: "sine", gain: 0.26 },
    { frequency: 659.25, start: 0.08, duration: 0.12, type: "sine", gain: 0.26 },
    { frequency: 783.99, start: 0.16, duration: 0.12, type: "sine", gain: 0.26 },
    { frequency: 1046.5, start: 0.24, duration: 0.32, type: "sine", gain: 0.24 },
  ],
  assessment: [
    { frequency: 392, start: 0, duration: 0.14, type: "sine", gain: 0.24 },
    { frequency: 523.25, start: 0.1, duration: 0.18, type: "sine", gain: 0.24 },
  ],
  milestone: [
    { frequency: 392, start: 0, duration: 0.16, type: "sine", gain: 0.26 },
    { frequency: 523.25, start: 0.1, duration: 0.16, type: "sine", gain: 0.26 },
    { frequency: 659.25, start: 0.2, duration: 0.16, type: "sine", gain: 0.24 },
    { frequency: 783.99, start: 0.3, duration: 0.3, type: "sine", gain: 0.22 },
  ],
  save: [
    { frequency: 659.25, start: 0, duration: 0.09, type: "sine", gain: 0.18 },
    { frequency: 880, start: 0.06, duration: 0.14, type: "sine", gain: 0.16 },
  ],
  unlock: [
    { frequency: 783.99, start: 0, duration: 0.12, type: "sine", gain: 0.24 },
    { frequency: 987.77, start: 0.1, duration: 0.14, type: "sine", gain: 0.22 },
    { frequency: 1174.66, start: 0.2, duration: 0.28, type: "sine", gain: 0.2 },
  ],
  toggle: [{ frequency: 660, start: 0, duration: 0.05, type: "sine", gain: 0.12 }],
};

class SoundEngine {
  private context: AudioContext | null = null;
  private volume = 0.6;
  private enabled = true;

  configure(options: { volume: number; enabled: boolean }) {
    this.volume = Math.min(1, Math.max(0, options.volume));
    this.enabled = options.enabled;
  }

  /** Must be triggered by a user gesture the first time. */
  unlock() {
    if (typeof window === "undefined") return;
    if (!this.context) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
    }
    if (this.context.state === "suspended") void this.context.resume();
  }

  play(name: SoundName) {
    if (!this.enabled || typeof window === "undefined") return;
    try {
      this.unlock();
      const context = this.context;
      if (!context || context.state === "suspended") return;
      const now = context.currentTime + 0.01;
      for (const tone of SOUNDS[name]) {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = tone.type;
        oscillator.frequency.setValueAtTime(tone.frequency, now + tone.start);
        const peak = Math.max(0.0001, tone.gain * this.volume);
        gain.gain.setValueAtTime(0.0001, now + tone.start);
        gain.gain.exponentialRampToValueAtTime(peak, now + tone.start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + tone.start + tone.duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(now + tone.start);
        oscillator.stop(now + tone.start + tone.duration + 0.02);
      }
    } catch (error) {
      console.warn("[ai-forge] sound playback skipped", error);
    }
  }
}

export const sound = new SoundEngine();
export type { SoundName };
