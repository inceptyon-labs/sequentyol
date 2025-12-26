/**
 * Common footer layout component
 */

import type { ReactNode } from 'react';

interface FooterLink {
  label: string;
  href: string;
  external?: boolean;
}

interface FooterProps {
  brand?: string;
  links?: FooterLink[];
  actions?: ReactNode;
  className?: string;
}

export function Footer({ brand = 'Sequentyol', links = [], actions, className = '' }: FooterProps) {
  return (
    <footer
      className={`flex flex-wrap items-center justify-between gap-4 px-4 py-3 border-t theme-panel theme-border ${className}`}
    >
      <div className="flex items-center gap-4">
        <span className="text-sm theme-muted">{brand}</span>
        {links.length > 0 && (
          <nav className="flex items-center gap-3">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm theme-link"
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noopener noreferrer' : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </footer>
  );
}
