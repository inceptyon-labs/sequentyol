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
      {appName && <span className={`font-semibold text-theme-text ${compact ? 'hidden sm:inline' : ''}`}>{appName} </span>}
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
        className={`hover:underline theme-primary ${compact ? 'hidden sm:inline' : ''}`}
      >
        @inceptyonlabs
      </a>
      {infoText && <span className={compact ? 'hidden sm:inline' : ''}>{infoText}</span>}
    </>
  );

  if (compact) {
    return (
      <footer
        className={`border-t theme-border px-4 py-1.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 whitespace-nowrap text-xs sm:justify-between theme-muted ${className}`}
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
      <div className="mx-auto flex w-full max-w-[84rem] flex-col items-center justify-between gap-4 px-4 text-sm theme-muted sm:px-8 md:flex-row">
        <div className="flex items-center gap-4">
          {credit}
          {links}
        </div>
        <SupportButton />
      </div>
    </footer>
  );
}
