/**
 * Grid of project cards
 */

import { ProjectCard } from './ProjectCard';

interface Project {
  id: string;
  name: string;
  tagline: string;
  description: string;
  url: string;
  icon: string;
  features: string[];
  status: 'live' | 'coming-soon';
  gradient: string;
}

const projects: Project[] = [
  {
    id: 'alyqon',
    name: 'Alyqon',
    tagline: 'Aliquot Sequence Explorer',
    description:
      'Visualize aliquot sums and discover perfect, amicable, and sociable numbers. Explore the fascinating world of divisor sequences through interactive graph exploration.',
    url: 'https://alyqon.sequentyol.com',
    icon: '/alyqon.webp',
    features: ['Perfect Numbers', 'Amicable Pairs', 'Cycle Detection', 'Special Cases'],
    status: 'live',
    gradient: 'bg-gradient-to-br from-indigo-500 to-purple-600',
  },
  {
    id: 'collatz',
    name: 'Collatz',
    tagline: 'Collatz Conjecture Visualizer',
    description:
      'Explore the infamous 3n+1 problem with stopping times, record holders, and reverse tree views. See how every number eventually reaches the 4-2-1 cycle.',
    url: 'https://collatz.sequentyol.com',
    icon: '/collatz.webp',
    features: ['Stopping Time', 'Record Holders', 'Tree View', 'Peak Analysis'],
    status: 'live',
    gradient: 'bg-gradient-to-br from-cyan-500 to-blue-600',
  },
];

export function ProjectGrid() {
  return (
    <section id="projects" className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 theme-heading">
            Explore Sequences
          </h2>
          <p className="theme-muted text-lg max-w-2xl mx-auto">
            Dive into mathematical sequences through beautiful, interactive visualizations.
            Each project offers a unique perspective on number theory.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              name={project.name}
              tagline={project.tagline}
              description={project.description}
              url={project.url}
              icon={<img src={project.icon} alt={project.name} width={56} height={56} className="w-14 h-14 object-contain" />}
              features={project.features}
              status={project.status}
              gradient={project.gradient}
            />
          ))}
        </div>

        <p className="mt-8 text-center">
          <a href="https://github.com/inceptyon-labs/sequentyol" target="_blank" rel="noopener noreferrer" className="theme-link">
            View on GitHub
          </a>
        </p>
      </div>
    </section>
  );
}
