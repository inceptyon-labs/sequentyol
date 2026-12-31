import { describe, expect, it } from 'vitest';
import { guessesOn, NEW_STATE, parseState, playGuess, shouldSave, streakOn, type DailyState } from './dailyState';
import { judgeGuess, shareText } from './guess';
import { dayNumber, MAX_STEPS, MIN_STEPS, numberForDay, stepsOf } from './numberForDay';

const FIRST = dayNumber(new Date(2027, 0, 1));

describe('numberForDay', () => {
  it('depends only on the calendar date', () => {
    expect(dayNumber(new Date(2027, 0, 1, 0, 1))).toBe(dayNumber(new Date(2027, 0, 1, 23, 59)));
    expect(dayNumber(new Date(2027, 2, 15)) - dayNumber(new Date(2027, 2, 14))).toBe(1);
  });

  it('does not change between releases', () => {
    expect([0, 1, 2, 3].map((i) => numberForDay(FIRST + i))).toEqual([535, 1037, 1162, 342]);
  });

  it('gives 1000 days without a repeat, all inside the promised range', () => {
    const numbers = Array.from({ length: 1000 }, (_, i) => numberForDay(FIRST + i));
    expect(new Set(numbers).size).toBe(1000);
    const steps = numbers.map(stepsOf);
    expect(Math.min(...steps)).toBeGreaterThanOrEqual(MIN_STEPS);
    expect(Math.max(...steps)).toBeLessThanOrEqual(MAX_STEPS);
  });
});

describe('judgeGuess', () => {
  it('says where the answer is and how close', () => {
    expect(judgeGuess(50, 50)).toMatchObject({ direction: null, closeness: 'exact', level: 5 });
    expect(judgeGuess(47, 50)).toMatchObject({ direction: 'higher', closeness: 'very close' });
    expect(judgeGuess(60, 50)).toMatchObject({ direction: 'lower', closeness: 'close' });
    expect(judgeGuess(20, 50)).toMatchObject({ direction: 'higher', closeness: 'far' });
    expect(judgeGuess(81, 50)).toMatchObject({ direction: 'lower', closeness: 'very far', level: 1 });
  });

  it('shares a result without the answer or the guesses', () => {
    const text = shareText([81, 47, 50], 50, 'January 1, 2027');
    expect(text.split('\n').slice(1)).toEqual(['Solved in 3 of 6 guesses', '▼ very far', '▲ very close', '● solved']);
  });
});

describe('streak', () => {
  const ANSWER = 50;
  const finish = (state: DailyState, day: number) => playGuess(state, day, ANSWER, ANSWER);
  const threeDays = [100, 101, 102].reduce(finish, NEW_STATE);

  it('grows on consecutive days and restarts after a missed day', () => {
    expect(threeDays).toMatchObject({ current: 3, best: 3, played: 3 });
    expect([streakOn(threeDays, 102), streakOn(threeDays, 103), streakOn(threeDays, 104)]).toEqual([3, 3, 0]);
    expect(finish(threeDays, 104)).toMatchObject({ current: 1, best: 3, played: 4 });
  });

  it('counts a day once, after the last guess', () => {
    let state = NEW_STATE;
    for (const guess of [20, 21, 22, 23, 24]) state = playGuess(state, 100, ANSWER, guess);
    expect(state.played).toBe(0);
    state = playGuess(state, 100, ANSWER, 25);
    expect(state).toMatchObject({ current: 1, played: 1 });
    expect(playGuess(state, 100, ANSWER, ANSWER)).toBe(state);
  });

  it('ignores days played after setting the clock back', () => {
    const replayed = finish({ ...threeDays, game: null }, 102);
    expect(replayed).toMatchObject({ current: 3, best: 3, played: 3, lastDay: 102 });
    expect(finish(threeDays, 99)).toMatchObject({ current: 3, best: 3, played: 3, lastDay: 102 });
    expect([shouldSave(threeDays, 99), shouldSave(threeDays, 103)]).toEqual([false, true]);
  });
});

describe('parseState', () => {
  const saved = playGuess(NEW_STATE, 100, 50, 50);

  it('restores what was saved', () => {
    expect(parseState(JSON.stringify(saved))).toEqual(saved);
    expect(guessesOn(parseState(JSON.stringify(saved)), 100)).toEqual([50]);
  });

  it('starts again when the saved text is damaged', () => {
    const damaged = [null, '', '{', '[]', '7', JSON.stringify({ ...saved, current: 5 }), JSON.stringify({ ...saved, best: 'x' })];
    for (const raw of damaged) expect(parseState(raw)).toEqual(NEW_STATE);
    expect(parseState(JSON.stringify({ ...saved, game: { day: 100, guesses: [999] } })).game).toBeNull();
  });
});
