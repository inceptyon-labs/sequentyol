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
  className?: string;
}

export function Footer({ appName, infoText, infoLink, className = '' }: FooterProps) {
  return (
    <footer className={`border-t theme-border py-6 ${className}`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col gap-4">
          {/* Support Section */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
            <span className="text-sm theme-muted">Support development:</span>
            <SupportButton />
          </div>

          {/* Info Row */}
          <div className="flex flex-col sm:flex-row gap-2 items-center justify-between text-sm theme-muted border-t theme-border pt-4">
            <div className="flex items-center gap-2">
              {appName && (
                <>
                  <span className="font-semibold theme-text">{appName}</span>
                  <span>•</span>
                </>
              )}
              <span>
                Brought to you by{' '}
                <a href="https://inceptyon.io/" className="hover:underline theme-primary">
                  Inceptyon Labs
                </a>
              </span>
            </div>
            <div className="flex items-center gap-4">
              {infoLink && (
                <>
                  <a
                    href={infoLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline theme-primary"
                  >
                    {infoLink.label}
                  </a>
                  {infoText && <span>•</span>}
                </>
              )}
              {infoText && <span>{infoText}</span>}
              <a
                href="https://twitter.com/inceptyonlabs"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline theme-primary"
              >
                @inceptyonlabs
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
