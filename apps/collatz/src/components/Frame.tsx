/**
 * The header, explanation and footer, shared by the app and the static shell in
 * index.html. Nothing here may use the store, which needs a browser.
 */

import type { ReactNode } from 'react';
import { Footer, Header } from '@sequentyol/ui';
import type { View } from '../state/types';
import { VIEW_TEXT } from './viewText';

export function AppHeader({ view, nav, actions }: { view: View; nav: ReactNode; actions: ReactNode }) {
  return (
    <Header
      name="Collatz conjecture visualizer"
      wordmark="Collatz"
      logo={<img src="/collatz.webp" alt="" width={160} height={120} className="h-8 w-auto" />}
      nav={nav}
      about={VIEW_TEXT[view].about}
      actions={actions}
    />
  );
}

/** The rule, at the top of the controls on wide screens */
export function Intro() {
  return (
    <p className="hidden border-b border-theme-border p-4 text-sm leading-relaxed theme-muted lg:block">
      Pick a whole number. If it is even, halve it. If it is odd, multiply by 3 and add 1. Repeat. The Collatz conjecture says
      every number reaches 1. Nobody has proved it.
    </p>
  );
}

/** The rule on narrow screens, where the controls are in a drawer */
export function IntroStrip() {
  return (
    <p className="border-b border-theme-border bg-theme-panel px-3 py-1.5 text-sm leading-snug theme-muted sm:px-4 lg:hidden">
      Halve even numbers. Multiply odd ones by 3 and add 1. Does every number reach 1? Nobody has proved it.
    </p>
  );
}

export function AppFooter() {
  return (
    <Footer
      compact
      appName="Collatz"
      infoLink={{ label: 'About the problem', href: 'https://en.wikipedia.org/wiki/Collatz_conjecture' }}
      infoText="Works offline"
    />
  );
}
