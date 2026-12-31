import { lazy, Suspense, useEffect } from 'react';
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

export function HomePage() {
  const number = useYourNumber();

  // The browser looks for #daily before this page has drawn it.
  useEffect(() => {
    if (window.location.hash === `#${DAILY_ID}`) showDaily();
  }, []);

  return (
    <>
      <Hero number={number} />
      {/* The height of the unplayed game, so nothing moves when its code arrives */}
      <div id={DAILY_ID} tabIndex={-1} className="scroll-mt-14 min-h-[61rem] focus:outline-none md:min-h-[33.75rem]">
        <Suspense fallback={null}>
          <DailyNumber />
        </Suspense>
      </div>
      <Suspense fallback={<div className="min-h-[300vh]" />}>
        <Stories n={number.n} />
      </Suspense>
    </>
  );
}
