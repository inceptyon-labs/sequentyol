/**
 * Every view of both explorers, each with its own link.
 */

interface Explorer {
  readonly name: string;
  readonly about: string;
  readonly url: string;
  readonly logo: string;
  readonly views: readonly (readonly [label: string, about: string, query: string])[];
}

const EXPLORERS: readonly Explorer[] = [
  {
    name: 'Collatz',
    about: 'Halve it, or triple it and add 1',
    url: 'https://collatz.sequentyol.com/',
    logo: '/collatz.webp',
    views: [
      ['Graph', 'Every step from a number down to 1', '?n=27'],
      ['Tree', 'All the numbers that lead to a target', '?tree=1'],
      ['Hailstone', 'Race up to five numbers', '?race=27,97,871'],
      ['Rules', 'Swap 3n + 1 for your own rule', '?rule=5,1'],
      ['Coral', 'Thousands of paths as one drawing', '?coral=5000,8.5,16'],
    ],
  },
  {
    name: 'Alyqon',
    about: 'Add up the divisors',
    url: 'https://alyqon.sequentyol.com/',
    logo: '/alyqon.webp',
    views: [
      ['Graph', 'Sequences that meet, end or loop', '?n=220'],
      ['Climb', 'Follow one number past 50 digits', '?climb=276'],
      ['Friends', 'Search for perfect numbers, pairs and loops', '?view=friends'],
    ],
  },
];

export function Explorers() {
  return (
    <section id="projects" aria-labelledby="explorers-title" className="page py-16 md:py-24">
      <h2 id="explorers-title" className="title-2">
        Pick a place to start
      </h2>
      <div className="mt-8 grid gap-x-16 gap-y-12 md:grid-cols-2">
        {EXPLORERS.map(({ name, about, url, logo, views }) => (
          <div key={name}>
            <a href={url} className="group flex items-center gap-4">
              <img src={logo} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 object-contain" />
              <span>
                <span className="block font-display text-2xl font-bold theme-heading group-hover:text-theme-primary">{name}</span>
                <span className="theme-muted">{about}</span>
              </span>
            </a>
            <ul className="mt-4">
              {views.map(([label, text, query]) => (
                <li key={label} className="border-t border-theme-border">
                  <a href={url + query} className="group grid grid-cols-[6.5rem_1fr] gap-4 py-3">
                    <span className="font-semibold theme-heading group-hover:text-theme-primary">{label}</span>
                    <span className="theme-muted">{text}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-10">
        <a href="https://github.com/inceptyon-labs/sequentyol" target="_blank" rel="noopener noreferrer" className="theme-link">
          See the code on GitHub
        </a>
      </p>
    </section>
  );
}
