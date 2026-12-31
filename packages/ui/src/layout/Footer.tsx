/**
 * Common footer layout component with support section
 */

import { SupportButton } from '../components/SupportButton';

interface FooterProps {
  /** App name to display (e.g., "Alyqon", "Collatz") */
  appName?: string;
  /** Optional additional info text */
  infoText?: string;
  /** Optional link for more info about the app/topic */
  infoLink?: {
    label: string;
    href: string;
  };
  /** One slim row, for full-height app layouts */
  compact?: boolean;
  className?: string;
}

export function Footer({ appName, infoText, infoLink, compact = false, className = '' }: FooterProps) {
  const credit = (
    <span>
      {appName && <span className="font-semibold text-theme-text">{appName} </span>}
      by{' '}
      <a href="https://inceptyon.io/" className="underline theme-primary">
        Inceptyon Labs
      </a>
    </span>
  );
  const links = (
    <>
      {infoLink && (
        <a href={infoLink.href} target="_blank" rel="noopener noreferrer" className="hover:underline theme-primary">
          {infoLink.label}
        </a>
      )}
      <a
        href="https://twitter.com/inceptyonlabs"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:underline theme-primary"
      >
        @inceptyonlabs
      </a>
      {infoText && <span>{infoText}</span>}
    </>
  );

  if (compact) {
    return (
      <footer
        className={`border-t theme-border px-4 py-1.5 flex flex-wrap items-center justify-center sm:justify-between gap-x-4 gap-y-1 text-xs theme-muted ${className}`}
      >
        {credit}
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          {links}
          <SupportButton compact />
        </div>
      </footer>
    );
  }

  return (
    <footer className={`border-t theme-border py-6 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
          <span className="text-sm theme-muted">Support development:</span>
          <SupportButton />
        </div>
        <div className="flex flex-col sm:flex-row gap-2 items-center justify-between text-sm theme-muted border-t theme-border pt-4">
          {credit}
          <div className="flex items-center gap-4">{links}</div>
        </div>
      </div>
    </footer>
  );
}
