import { useCallback, useEffect, useState } from 'react';
import { dayNumber, numberForDay, stepsOf } from './numberForDay';
import { guessesOn, parseState, playGuess, shouldSave, STORAGE_KEY, type DailyState } from './dailyState';
import { isFinished } from './guess';

/** Null when storage is blocked; the game then lasts until the page closes. */
function load(): DailyState | null {
  try {
    return parseState(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function save(state: DailyState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage is full or blocked; the state stays in memory.
  }
}

export function useDaily() {
  const [today, setToday] = useState(() => dayNumber(new Date()));
  const [day, setDay] = useState(today);
  const [state, setState] = useState<DailyState>(() => load() ?? parseState(null));

  const n = numberForDay(day);
  const answer = stepsOf(n);
  const guesses = guessesOn(state, day);
  const finished = isFinished(guesses, answer);
  const inProgress = guesses.length > 0 && !finished;

  // A tab left open overnight moves on to the new day, unless a game is under way.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      const now = dayNumber(new Date());
      setToday(now);
      if (!inProgress) setDay(now);
    };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [inProgress]);

  const guess = useCallback(
    (value: number) => {
      // Another tab may have saved since this one loaded.
      const saved = load();
      const usesSaved = saved !== null && shouldSave(saved, day);
      const next = playGuess(usesSaved ? saved : state, day, answer, value);
      if (usesSaved) save(next);
      setState(next);
    },
    [state, day, answer]
  );

  return { today, day, n, answer, guesses, finished, state, guess };
}
