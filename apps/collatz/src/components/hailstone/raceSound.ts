/**
 * One quiet voice per runner. Higher values play higher notes, on a log scale.
 */

const LOWEST_HZ = 110;
const OCTAVES = 4;
const NOTE_GAP_SECONDS = 0.07;
const VOICE_LEVEL = 0.05;
const FADE_SECONDS = 0.02;

export interface RaceSound {
  /** Plays the values reached at this step; null for a runner that has stopped. */
  readonly play: (step: number, values: readonly (number | null)[], highest: number) => void;
  /** Brings sound back after the browser stopped it. Call from a click. */
  readonly wake: () => void;
  readonly silence: () => void;
  readonly close: () => void;
}

/** Call from a click: browsers only allow sound after one. */
export function createRaceSound(voiceCount: number): RaceSound {
  const context = new AudioContext();
  const voices = Array.from({ length: voiceCount }, () => {
    const oscillator = context.createOscillator();
    const level = context.createGain();
    oscillator.type = 'triangle';
    level.gain.value = 0;
    oscillator.connect(level).connect(context.destination);
    oscillator.start();
    return { oscillator, level };
  });
  let lastStep = -1;
  let lastNote = -Infinity;
  let suspendTimer = 0;

  const wake = () => {
    if (context.state !== 'running') context.resume().catch(() => undefined);
  };

  return {
    wake,
    play: (step, values, highest) => {
      window.clearTimeout(suspendTimer);
      wake();
      const now = context.currentTime;
      if (step === lastStep || now - lastNote < NOTE_GAP_SECONDS) return;
      lastStep = step;
      lastNote = now;
      voices.forEach(({ oscillator, level }, i) => {
        const value = values[i] ?? null;
        if (value === null) return;
        const height = Math.log(value) / Math.log(Math.max(highest, 2));
        oscillator.frequency.setTargetAtTime(LOWEST_HZ * 2 ** (OCTAVES * height), now, 0.005);
        level.gain.cancelScheduledValues(now);
        level.gain.setTargetAtTime(VOICE_LEVEL, now, 0.008);
        level.gain.setTargetAtTime(0, now + 0.05, 0.05);
      });
    },
    silence: () => {
      lastStep = -1;
      const now = context.currentTime;
      for (const { level } of voices) {
        level.gain.cancelScheduledValues(now);
        level.gain.setTargetAtTime(0, now, FADE_SECONDS);
      }
      window.clearTimeout(suspendTimer);
      suspendTimer = window.setTimeout(() => void context.suspend(), FADE_SECONDS * 5000);
    },
    close: () => {
      window.clearTimeout(suspendTimer);
      void context.close();
    },
  };
}
