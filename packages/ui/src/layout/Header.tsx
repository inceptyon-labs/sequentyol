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
      className={`flex items-center justify-between px-4 py-3 border-b theme-panel theme-border ${className}`}
    >
      <div className="flex items-center gap-3">
        {logo && <div className="flex-shrink-0">{logo}</div>}
        <div>
          <h1 className="text-xl font-bold theme-heading">{title}</h1>
          {subtitle && <p className="text-sm theme-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}
