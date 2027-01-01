/**
 * What index.html shows until the app has loaded. vite-shell.mjs renders it in the build.
 * It has the layout of the graph view, so the page does not jump when the app takes over.
 */

import { renderToStaticMarkup } from 'react-dom/server';
import { AppFooter, AppHeader, Intro } from './components/Frame';

const VIEW_LINKS = [
  { label: 'Graph', href: '/' },
  { label: 'Climb', href: '/?climb=276' },
  { label: 'Friends', href: '/?view=friends' },
] as const;

function Shell() {
  return (
    <div className="min-h-dvh lg:h-dvh flex flex-col bg-theme-bg">
      <AppHeader
        view="graph"
        nav={
          <nav aria-label="Views" className="flex flex-wrap rounded-lg p-0.5 theme-segmented">
            {VIEW_LINKS.map(({ label, href }) => (
              <a key={label} href={href} className="flex-1 px-4 py-1.5 rounded-md text-center text-sm font-medium theme-segmented-option">
                {label}
              </a>
            ))}
          </nav>
        }
        actions={<div className="h-9" />}
      />
      <main className="flex-1 lg:min-h-0 flex flex-col lg:flex-row w-full">
        <div className="h-[60dvh] min-h-[320px] lg:hidden" />
        <div className="flex-shrink-0 border-t border-theme-border bg-theme-panel p-4 lg:w-96 lg:border-r lg:border-t-0">
          <Intro />
        </div>
      </main>
      <AppFooter />
    </div>
  );
}

export const renderShell = (): string => renderToStaticMarkup(<Shell />);
