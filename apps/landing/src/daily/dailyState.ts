/**
 * The saved daily game and streak.
 *
 * A finished game counts once, and only when its day is later than every day
 * already counted. Reloading, replaying or setting the clock back therefore
 * never changes the streak.
 */

import { MAX_STEPS, MIN_STEPS } from './numberForDay';
import { isFinished, MAX_GUESSES } from './guess';

export const STORAGE_KEY = 'sequentyol:daily:v1';

export interface DailyState {
  readonly game: { readonly day: number; readonly guesses: readonly number[] } | null;
  /** The latest day that was finished */
  readonly lastDay: number | null;
  readonly current: number;
  readonly best: number;
  readonly played: number;
}

export const NEW_STATE: DailyState = { game: null, lastDay: null, current: 0, best: 0, played: 0 };

export const guessesOn = (state: DailyState, day: number): readonly number[] =>
  state.game?.day === day ? state.game.guesses : [];

/** Days in a row up to today; 0 once a whole day was missed. */
export function streakOn(state: DailyState, today: number): number {
  return state.lastDay !== null && state.lastDay >= today - 1 ? state.current : 0;
}

export function playGuess(state: DailyState, day: number, answer: number, guess: number): DailyState {
  const before = guessesOn(state, day);
  if (isFinished(before, answer) || before.includes(guess)) return state;
  const guesses = [...before, guess];
  const next = { ...state, game: { day, guesses } };
  if (!isFinished(guesses, answer) || (state.lastDay !== null && day <= state.lastDay)) return next;
  const current = state.lastDay === day - 1 ? state.current + 1 : 1;
  return { ...next, lastDay: day, current, best: Math.max(state.best, current), played: state.played + 1 };
}

const isCount = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0;
const isGuess = (value: unknown): value is number => isCount(value) && value >= MIN_STEPS && value <= MAX_STEPS;
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

/** Returns a new state when the saved text is missing, damaged or impossible. */
export function parseState(raw: string | null): DailyState {
  let data: unknown;
  try {
    data = JSON.parse(raw ?? 'null');
  } catch {
    return NEW_STATE;
  }
  if (!isRecord(data)) return NEW_STATE;
  const { game, lastDay, current, best, played } = data;
  if (!isCount(current) || !isCount(best) || !isCount(played) || current > best || best > played) return NEW_STATE;
  if (lastDay === null ? played > 0 : !isCount(lastDay) || current < 1) return NEW_STATE;

  let savedGame: DailyState['game'] = null;
  if (isRecord(game) && isCount(game.day) && Array.isArray(game.guesses)) {
    const guesses: unknown[] = game.guesses;
    if (guesses.length <= MAX_GUESSES && guesses.every(isGuess)) savedGame = { day: game.day, guesses };
  }
  return { game: savedGame, lastDay: lastDay === null ? null : Number(lastDay), current, best, played };
}

/** An earlier day, reached by setting the clock back, must not replace a later saved game. */
export const shouldSave = (saved: DailyState, day: number): boolean => saved.game === null || day >= saved.game.day;
