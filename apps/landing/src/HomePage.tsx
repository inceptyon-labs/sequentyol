import { lazy, Suspense, useDeferredValue, useEffect, useMemo } from 'react';
import { useHydrated } from '@sequentyol/ui';
import { Hero } from './components/Hero';
import { useYourNumber } from './components/useYourNumber';

const DailyNumber = lazy(() => import('./daily/DailyNumber'));
const Stories = lazy(() => import('./stories/Stories'));

const DAILY_ID = 'daily';

/** Scrolls to the daily number and moves the keyboard focus there. False when it is not on the page. */
export function showDaily(): boolean {
  const target = document.getElementById(DAILY_ID);
  target?.scrollIntoView();
  target?.focus({ preventScroll: true });
  return target !== null;
}

/** Stands where the game's own heading will be. The number depends on the day, so the game only runs in the browser. */
const DAILY_INTRO = (
  <section aria-labelledby="daily-title" className="page pt-14 md:pt-20">
    <h2 id="daily-title" className="title-2">
      Daily number
    </h2>
    <p className="mt-1 theme-muted">Guess how many Collatz steps today’s number takes to reach 1. Everyone gets the same number.</p>
  </section>
);

function DailySlot() {
  if (!useHydrated()) return DAILY_INTRO;
  return (
    <Suspense fallback={DAILY_INTRO}>
      <DailyNumber />
    </Suspense>
  );
}

export function HomePage() {
  const number = useYourNumber();

  // Deferred, so that typing neither waits for the stories nor discards their prerendered HTML.
  const n = useDeferredValue(number.n);
  const stories = useMemo(
    () => (
      <Suspense fallback={<div className="min-h-[300vh]" />}>
        <Stories n={n} />
      </Suspense>
    ),
    [n]
  );

  // The browser looks for #daily before this page has drawn it.
  useEffect(() => {
    if (window.location.hash === `#${DAILY_ID}`) showDaily();
  }, []);

  return (
    <>
      <Hero number={number} />
      {/* The height of the unplayed game, so nothing moves when its code arrives */}
      <div id={DAILY_ID} tabIndex={-1} className="scroll-mt-14 min-h-[61rem] focus:outline-none md:min-h-[33.75rem]">
        <DailySlot />
      </div>
      {stories}
    </>
  );
}
