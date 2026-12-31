/**
 * Project card component for displaying each visualization project
 */

import type { ReactNode } from 'react';

interface ProjectCardProps {
  name: string;
  tagline: string;
  description: string;
  url: string;
  icon: ReactNode;
  features: string[];
  status: 'live' | 'coming-soon';
  gradient: string;
}

export function ProjectCard({
  name,
  tagline,
  description,
  url,
  icon,
  features,
  status,
  gradient,
}: ProjectCardProps) {
  const isLive = status === 'live';

  return (
    <div className="relative group">
      <div
        className={`absolute -inset-0.5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm ${gradient}`}
      />
      <div className="relative theme-card p-6 rounded-2xl project-card-hover h-full flex flex-col">
        {/* Status badge */}
        <div className="absolute top-4 right-4">
          {isLive ? (
            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-700 text-white">
              Live
            </span>
          ) : (
            <span className="px-2 py-1 text-xs font-semibold rounded-full theme-badge-terminal">
              Coming Soon
            </span>
          )}
        </div>

        {/* Icon */}
        <div className="w-16 h-16 rounded-xl flex items-center justify-center mb-4 theme-panel border theme-border">
          {icon}
        </div>

        {/* Content */}
        <h3 className="text-2xl font-display font-bold mb-1 theme-heading">{name}</h3>
        <p className="text-sm font-medium theme-primary mb-3">{tagline}</p>
        <p className="theme-muted text-sm mb-4 flex-grow">{description}</p>

        {/* Features */}
        <div className="flex flex-wrap gap-2 mb-6">
          {features.map((feature) => (
            <span
              key={feature}
              className="px-2 py-1 text-xs rounded-md theme-chip"
            >
              {feature}
            </span>
          ))}
        </div>

        {/* CTA */}
        {isLive ? (
          <a
            href={url}
            className="w-full py-3 rounded-xl font-semibold text-center theme-button hover:scale-[1.02] transition-transform"
          >
            Explore {name}
          </a>
        ) : (
          <button
            disabled
            className="w-full py-3 rounded-xl font-semibold text-center theme-button-secondary opacity-60 cursor-not-allowed"
          >
            Coming Soon
          </button>
        )}
      </div>
    </div>
  );
}
