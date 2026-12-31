/**
 * The number the home page is about: typed, picked at random or taken from the address.
 */

import { useCallback, useEffect, useState } from 'react';
import { MAX_PASSPORT } from '@sequentyol/math';
import { readIntegerParam, replaceQuery } from '@sequentyol/ui';
import { parseWholeNumber } from '../lib/format';
import { onAddressChange } from '../lib/router';

/** Both of its sequences are long and climb high. */
const DEFAULT_NUMBER = 330;
const TYPING_PAUSE_MS = 350;

/** Numbers with an unusual sequence. The random button picks from these half of the time. */
const NOTABLE = [
  6, 27, 28, 54, 97, 138, 220, 276, 284, 378, 496, 562, 654, 703, 871, 1184, 1210, 2463, 2620, 6171, 8128, 12496, 14316,
];
const RANDOM_MAX = 9999;

function randomNumber(current: number): number {
  const pick =
    Math.random() < 0.5
      ? (NOTABLE[Math.floor(Math.random() * NOTABLE.length)] ?? DEFAULT_NUMBER)
      : 2 + Math.floor(Math.random() * (RANDOM_MAX - 1));
  return pick === current ? randomNumber(current) : pick;
}

const numberInAddress = () => readIntegerParam('n', MAX_PASSPORT) ?? DEFAULT_NUMBER;

export interface YourNumber {
  readonly n: number;
  readonly text: string;
  /** What the text says, or null when it is not a number we can show */
  readonly typed: number | null;
  readonly setText: (text: string) => void;
  readonly submit: () => void;
  readonly pickRandom: () => void;
}

export function useYourNumber(): YourNumber {
  const [n, setN] = useState(numberInAddress);
  const [text, setText] = useState(() => String(n));
  const typed = parseWholeNumber(text, 1, MAX_PASSPORT);

  const show = useCallback((value: number) => {
    setN(value);
    replaceQuery({ n: value });
  }, []);

  useEffect(
    () =>
      onAddressChange(() => {
        if (window.location.pathname !== '/') return;
        const value = numberInAddress();
        setN(value);
        setText(String(value));
      }),
    []
  );

  useEffect(() => {
    if (typed === null || typed === n) return;
    const { pathname } = window.location;
    const timer = window.setTimeout(() => {
      // A link may have changed the address while its page is still loading.
      if (window.location.pathname === pathname) show(typed);
    }, TYPING_PAUSE_MS);
    return () => window.clearTimeout(timer);
  }, [typed, n, show]);

  const submit = () => {
    if (typed !== null) show(typed);
  };

  const pickRandom = () => {
    const value = randomNumber(n);
    setText(String(value));
    show(value);
  };

  return { n, text, typed, setText, submit, pickRandom };
}
