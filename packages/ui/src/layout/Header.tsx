/**
 * App header: logo and name, the switch between views, then actions.
 * On narrow screens the switch moves to a second row.
 */

import type { ReactNode } from 'react';

interface HeaderProps {
  logo: ReactNode;
  /** Text of the wordmark, without letters the logo already shows */
  wordmark: string;
  /** What the page is, for screen readers and search engines */
  name: string;
  nav: ReactNode;
  /** One line about the current view, shown when there is room */
  about?: string;
  actions: ReactNode;
}

export function Header({ logo, wordmark, name, nav, about, actions }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-theme-border bg-theme-panel px-3 py-2 sm:px-4 lg:flex-nowrap lg:gap-x-6">
      <div className="flex items-center gap-1.5">
        {logo}
        <h1 className="font-display text-xl font-bold theme-heading sm:text-2xl">
          <span className="sr-only">{name}</span>
          {/* Drawn from an attribute, so the text of the heading is only the name */}
          <span aria-hidden="true" data-text={wordmark} className="before:content-[attr(data-text)]" />
        </h1>
      </div>
      <div className="order-last w-full min-w-0 lg:order-none lg:w-auto">{nav}</div>
      {about && <p className="hidden min-w-0 flex-1 truncate text-sm theme-muted xl:block">{about}</p>}
      <div className="ml-auto flex items-center gap-2">{actions}</div>
    </header>
  );
}
