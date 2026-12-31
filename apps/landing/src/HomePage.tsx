import { lazy, Suspense } from 'react';
import { Hero } from './components/Hero';
import { ProjectGrid } from './components/ProjectGrid';

const DailyNumber = lazy(() => import('./daily/DailyNumber'));

export function HomePage() {
  return (
    <>
      <Hero />
      {/* The height of the unplayed game, so nothing moves when its code arrives */}
      <div className="min-h-[59.2rem] md:min-h-[33.75rem]">
        <Suspense fallback={null}>
          <DailyNumber />
        </Suspense>
      </div>
      <ProjectGrid />
    </>
  );
}
