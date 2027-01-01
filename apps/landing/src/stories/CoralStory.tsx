import { PAGES } from '../lib/pages';
import { AppLink } from '../lib/router';
import { useNear } from './useNear';

const COUNT = 8000;
const LINK = `https://collatz.sequentyol.com/?coral=${COUNT},8.5,16`;

export function CoralStory() {
  const { ref, near } = useNear<HTMLDivElement>('800px 0px');
  return (
    <section aria-labelledby="coral-title" className="overflow-hidden bg-theme-panel">
      <div className="page relative py-12 md:py-16">
        <div
          ref={ref}
          role="img"
          aria-label="A branching drawing that looks like coral. One thick stem splits into thousands of fine curved twigs."
          className="coral -mr-4 w-[calc(100%+1rem)] sm:-mr-8 sm:w-[calc(100%+2rem)]"
          style={near ? { maskImage: 'url(/coral.webp)' } : { visibility: 'hidden' }}
        />
        <div className="mt-8 max-w-[27rem] md:absolute md:bottom-16 md:left-[38%] md:mt-0">
          <h2 id="coral-title" className="title-2">
            All 8,000 paths in one drawing
          </h2>
          <p className="mt-2 theme-muted sm:text-lg">
            Every number from 1 to 8,000 follows its path back to 1, at the thick end. Even steps bend one way, odd steps the other.
          </p>
          <p className="mt-4">
            <a href={LINK} className="font-medium theme-link">
              Change the angles and print it
            </a>
          </p>
          <p className="mt-2">
            <AppLink href={PAGES.coral.path} className="font-medium theme-link">
              How it is drawn
            </AppLink>
          </p>
        </div>
      </div>
    </section>
  );
}
