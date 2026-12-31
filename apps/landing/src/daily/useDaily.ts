import { useCallback, useEffect, useRef, useState } from 'react';
import { dayNumber, numberForDay, stepsOf } from './numberForDay';
import { guessesOn, parseState, playGuess, shouldSave, STORAGE_KEY, type DailyState } from './dailyState';
import { isFinished } from './guess';

const CLOCK_CHECK_MS = 30_000;

/** Null when storage is blocked; the game then lasts until the page closes. */
function load(): DailyState | null {
  try {
    return parseState(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

/** False when storage is full or blocked; the state then stays in memory. */
function save(state: DailyState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function useDaily() {
  const [today, setToday] = useState(() => dayNumber(new Date()));
  const [day, setDay] = useState(today);
  const [state, setState] = useState<DailyState>(() => load() ?? parseState(null));

  const memoryOnly = useRef(false);

  const n = numberForDay(day);
  const answer = stepsOf(n);
  const guesses = guessesOn(state, day);
  const finished = isFinished(guesses, answer);
  const inProgress = guesses.length > 0 && !finished;

  const openDay = useCallback((next: number) => {
    // Another tab may have played that day already.
    const saved = memoryOnly.current ? null : load();
    if (saved) setState(saved);
    setDay(next);
  }, []);

  // A tab left open overnight moves on to the new day, unless a game is under way.
  const untouched = guesses.length === 0;
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      const now = dayNumber(new Date());
      setToday(now);
      if (!inProgress && now !== day) openDay(now);
    };
    // While someone is looking, only an untouched game is replaced.
    const timer = window.setInterval(() => {
      const now = dayNumber(new Date());
      setToday(now);
      if (untouched && now !== day) openDay(now);
    }, CLOCK_CHECK_MS);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [inProgress, untouched, day, openDay]);

  // Shows guesses made in another tab, unless they are for a different day than the game on screen.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const saved = load();
      if (saved && (untouched || saved.game?.day === day)) setState(saved);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [untouched, day]);

  const guess = useCallback(
    (value: number) => {
      // Another tab may have saved since this one loaded.
      const saved = memoryOnly.current ? null : load();
      const usesSaved = saved !== null && shouldSave(saved, day);
      const next = playGuess(usesSaved ? saved : state, day, answer, value);
      if (usesSaved) memoryOnly.current = !save(next);
      setState(next);
    },
    [state, day, answer]
  );

  const playToday = useCallback(() => openDay(today), [openDay, today]);

  return { today, day, n, answer, guesses, finished, state, guess, playToday };
}
