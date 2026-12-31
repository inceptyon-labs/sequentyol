/**
 * Common header layout component
 */

import type { ReactNode } from 'react';

interface HeaderProps {
  logo?: ReactNode;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export function Header({ logo, title, subtitle, actions, className = '' }: HeaderProps) {
  return (
    <header
      className={`flex items-center justify-between gap-3 px-4 py-3 border-b theme-panel theme-border ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {logo && <div className="flex-shrink-0">{logo}</div>}
        <div className="min-w-0">
          <h1 className={`text-xl font-bold theme-heading ${logo ? 'sr-only sm:not-sr-only' : ''}`}>{title}</h1>
          {subtitle && <p className="hidden md:block text-sm theme-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </header>
  );
}
