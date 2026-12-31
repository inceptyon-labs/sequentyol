export const MAX_GUESSES = 6;

export type Closeness = 'exact' | 'very close' | 'close' | 'far' | 'very far';

export interface Feedback {
  readonly guess: number;
  /** Where the answer is, seen from the guess */
  readonly direction: 'higher' | 'lower' | null;
  readonly closeness: Closeness;
  /** 1 (very far) to 5 (exact), for the bar */
  readonly level: number;
}

const BANDS: readonly { within: number; closeness: Closeness }[] = [
  { within: 0, closeness: 'exact' },
  { within: 3, closeness: 'very close' },
  { within: 10, closeness: 'close' },
  { within: 30, closeness: 'far' },
  { within: Infinity, closeness: 'very far' },
];

export function judgeGuess(guess: number, answer: number): Feedback {
  const distance = Math.abs(answer - guess);
  const band = BANDS.findIndex(({ within }) => distance <= within);
  return {
    guess,
    direction: distance === 0 ? null : answer > guess ? 'higher' : 'lower',
    closeness: BANDS[band]?.closeness ?? 'very far',
    level: BANDS.length - band,
  };
}

export const isFinished = (guesses: readonly number[], answer: number): boolean =>
  guesses.length >= MAX_GUESSES || guesses.includes(answer);

/** The result without the number, the guesses or the answer. */
export function shareText(guesses: readonly number[], answer: number, date: string): string {
  const rows = guesses.map((guess) => {
    const { direction, closeness } = judgeGuess(guess, answer);
    return direction === null ? '● solved' : `${direction === 'higher' ? '▲' : '▼'} ${closeness}`;
  });
  const solved = guesses.includes(answer);
  return [
    `Sequentyol daily number, ${date}`,
    solved ? `Solved in ${guesses.length} of ${MAX_GUESSES} guesses` : `Not solved in ${MAX_GUESSES} guesses`,
    ...rows,
  ].join('\n');
}
