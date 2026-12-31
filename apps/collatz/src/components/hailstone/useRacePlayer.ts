/**
 * Runs the race clock. The exact position lives in a ref and is drawn every
 * frame; React only hears about it a few times a second, for the text.
 */

import { useCallback, useEffect, useRef, useState, type MutableRefObject } from 'react';

const TEXT_INTERVAL_MS = 160;
/** A long gap means the page was busy or hidden, so the race waits instead of jumping. */
const MAX_FRAME_MS = 100;

export interface RacePlayer {
  readonly playing: boolean;
  /** Whole steps taken, updated at a low rate */
  readonly step: number;
  readonly position: MutableRefObject<number>;
  readonly play: () => void;
  readonly pause: () => void;
  readonly restart: () => void;
  readonly seek: (step: number) => void;
}

interface RaceClock {
  readonly length: number;
  readonly stepsPerSecond: number;
  readonly onFrame: (position: number) => void;
  readonly onStop: () => void;
  readonly onFinish: () => void;
}

export function useRacePlayer(clock: RaceClock): RacePlayer {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(clock.length);
  const position = useRef(clock.length);
  const latest = useRef(clock);
  latest.current = clock;

  const seek = useCallback((to: number) => {
    position.current = Math.min(latest.current.length, Math.max(0, to));
    setStep(Math.floor(position.current));
    latest.current.onFrame(position.current);
  }, []);

  const pause = useCallback(() => setPlaying(false), []);
  const play = useCallback(() => {
    if (position.current >= latest.current.length) seek(0);
    setPlaying(true);
  }, [seek]);
  const restart = useCallback(() => {
    seek(0);
    setPlaying(true);
  }, [seek]);

  useEffect(() => {
    if (!playing) return;
    let previous = performance.now();
    let lastText = previous;
    let frame = requestAnimationFrame(function tick(now) {
      const { length, stepsPerSecond, onFrame, onFinish } = latest.current;
      const elapsed = Math.min(MAX_FRAME_MS, Math.max(0, now - previous));
      previous = now;
      position.current = Math.min(length, position.current + (elapsed / 1000) * stepsPerSecond);
      onFrame(position.current);
      if (position.current >= length) {
        setStep(length);
        setPlaying(false);
        onFinish();
        return;
      }
      if (now - lastText >= TEXT_INTERVAL_MS) {
        lastText = now;
        setStep(Math.floor(position.current));
      }
      frame = requestAnimationFrame(tick);
    });
    const pauseWhenHidden = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', pauseWhenHidden);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', pauseWhenHidden);
      setStep(Math.floor(position.current));
      latest.current.onStop();
    };
  }, [playing]);

  return { playing, step, position, play, pause, restart, seek };
}
