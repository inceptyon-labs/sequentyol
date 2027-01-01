/**
 * What index.html shows until the app has loaded. vite-shell.mjs renders it in the build.
 * It has the layout of the graph view, so the page does not jump when the app takes over.
 */

import { renderToStaticMarkup } from 'react-dom/server';
import { AppFooter, AppHeader, Intro, IntroStrip } from './components/Frame';
import { VIEW_TEXT } from './components/viewText';
import type { View } from './state/types';

const VIEW_LINKS: readonly (readonly [view: View, href: string])[] = [
  ['graph', '/'],
  ['tree', '/?tree=1'],
  ['hailstone', '/?race=27,97'],
  ['rules', '/?rule=5,1'],
  ['coral', '/?coral=5000,8.5,16'],
];

function Shell() {
  return (
    <div className="h-dvh flex flex-col bg-theme-bg text-theme-text">
      <AppHeader
        view="graph"
        nav={
          <nav aria-label="Views" className="flex flex-wrap rounded-lg p-0.5 theme-segmented">
            {VIEW_LINKS.map(([view, href]) => (
              <a
                key={view}
                href={href}
                className="flex-1 rounded-md px-2 py-1.5 text-center text-sm font-medium whitespace-nowrap theme-segmented-option sm:px-3"
              >
                {VIEW_TEXT[view].label}
              </a>
            ))}
          </nav>
        }
        actions={<div className="h-9" />}
      />
      <IntroStrip />
      <main className="flex-1 min-h-0 flex">
        <div className="hidden w-72 border-r border-theme-border bg-theme-panel lg:block">
          <Intro />
        </div>
      </main>
      <div className="h-[3.8125rem] border-t border-theme-border bg-theme-panel lg:hidden" />
      <AppFooter />
    </div>
  );
}

export const renderShell = (): string => renderToStaticMarkup(<Shell />);
