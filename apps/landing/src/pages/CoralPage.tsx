/**
 * How the Collatz paths turn into a drawing that looks like coral.
 */

import { PassportLink } from '../components/PassportLink';
import { formatNumber } from '../lib/format';
import { drawCoral, EVEN_TURN, ODD_TURN } from './coralDrawing';
import { Guide, GuideSection, Text } from './Guide';

const upTo = (last: number) => Array.from({ length: last - 1 }, (_, i) => i + 2);

const STAGES = [
  { title: 'One path', about: '27 takes 111 steps to reach 1, which is at the left.', drawing: drawCoral([27]) },
  { title: 'The numbers to 30', about: 'Most of them soon join the same path.', drawing: drawCoral(upTo(30)) },
  { title: 'The numbers to 300', about: 'The shared parts become stems, and the rest become twigs.', drawing: drawCoral(upTo(300)) },
];

const VARIATIONS: readonly (readonly [label: string, count: number, even: number, odd: number])[] = [
  ['The one above', 8000, EVEN_TURN, ODD_TURN],
  ['Gentle curves', 5000, 4, 8],
  ['Tight curls', 5000, 12, 25],
  ['Equal turns', 5000, 10, 10],
  ['As many paths as it can draw', 50_000, EVEN_TURN, ODD_TURN],
];

export default function CoralPage() {
  return (
    <Guide
      title="How the Collatz coral is drawn"
      lead="Every line is a number following the Collatz rule down to 1. Each even number on the way bends the line a little one way, and each odd number bends it the other way. Thousands of these lines together look like coral."
    >
      <div
        role="img"
        aria-label="The paths of the numbers 1 to 8,000. One thick stem splits into thousands of fine curved twigs."
        className="coral mt-8 w-full max-w-[60rem]"
        style={{ maskImage: 'url(/coral.webp)' }}
      />

      <GuideSection title="From one path to thousands">
        <Text>
          The rule: halve an even number, and multiply an odd number by 3 and add 1. Start at 1 and walk each path backwards,
          one short line per step. Turn {EVEN_TURN} degrees when the number is even and {ODD_TURN} degrees the other way when
          it is odd.
        </Text>
        <ul className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-3">
          {STAGES.map(({ title, about, drawing }) => (
            <li key={title} className="flex flex-col border-t border-theme-border pt-4">
              <h3 className="font-semibold theme-heading">{title}</h3>
              <p className="theme-muted">{about}</p>
              <svg viewBox={drawing.viewBox} aria-hidden="true" className="mt-4 h-56 w-full">
                <path
                  d={drawing.path}
                  fill="none"
                  strokeWidth={1.75}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  className="stroke-theme-collatz"
                />
              </svg>
            </li>
          ))}
        </ul>
        <Text>
          Two paths that reach the same number are the same from there on, so the lines join. That is why there are stems. The
          drawing shows the path of <PassportLink n={27}>27</PassportLink> as a long branch, because it takes so many more
          steps than its neighbors.
        </Text>
      </GuideSection>

      <GuideSection title="Make your own">
        <Text>
          The Collatz app draws the coral in your browser. You choose how many paths to draw and how far each step bends, and
          you can save the result as a picture that is big enough to print on A3 paper. Start from one of these:
        </Text>
        <ul className="mt-6 max-w-[44rem]">
          {VARIATIONS.map(([label, count, even, odd]) => (
            <li key={label} className="border-t border-theme-border">
              <a
                href={`https://collatz.sequentyol.com/?coral=${count},${even},${odd}`}
                className="group flex flex-wrap items-baseline justify-between gap-x-6 py-3"
              >
                <span className="font-semibold theme-heading group-hover:text-theme-primary">{label}</span>
                <span className="text-sm tabular-nums theme-muted">
                  {formatNumber(count)} paths, {even}° and {odd}°
                </span>
              </a>
            </li>
          ))}
        </ul>
      </GuideSection>

      <GuideSection title="Where the idea comes from">
        <Text>
          The mathematician Edmund Harriss drew{' '}
          <a href="https://edmund.mathematicians.org.uk/projects/collatz-seaweed/" className="theme-link">
            Collatz Seaweed
          </a>{' '}
          in 2016 for a coloring book he made with Alex Bellos. It is called Visions of the Universe in the United States and
          Visions of Numberland in the United Kingdom. Many people know the picture from the Numberphile video{' '}
          <a href="https://numberphile.com/videos/collatz-conjecture-in-color" className="theme-link">
            Collatz Conjecture in Color
          </a>
          .
        </Text>
        <Text>
          Nobody has proved that every number reaches 1. Computers have checked every number up to 2<sup>71</sup>, and all of
          them do (
          <a href="https://pcbarina.fit.vutbr.cz/" className="theme-link">
            David Barina’s project
          </a>
          ).
        </Text>
      </GuideSection>
    </Guide>
  );
}
