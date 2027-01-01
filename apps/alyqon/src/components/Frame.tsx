/**
 * The header, explanation and footer, shared by the app and the static shell in
 * index.html. Nothing here may use the store, which needs a browser.
 */

import type { ReactNode } from 'react';
import { Footer, Header } from '@sequentyol/ui';
import type { View } from '../state/links';
import logo from '../../assets/logo.webp';

const VIEW_ABOUT: Record<View, string> = {
  graph: 'See where numbers lead and where their paths meet',
  climb: 'Follow one number as high as it goes',
  friends: 'Find numbers that lead back to themselves',
};

export function AppHeader({ view, nav, actions }: { view: View; nav: ReactNode; actions: ReactNode }) {
  return (
    <Header
      name="Alyqon: aliquot sequence visualizer"
      wordmark="lyqon"
      logo={<img src={logo} alt="" width={125} height={120} className="h-8 w-auto" />}
      nav={nav}
      about={VIEW_ABOUT[view]}
      actions={actions}
    />
  );
}

export function Intro() {
  return (
    <p className="text-sm leading-relaxed theme-muted">
      Add up all the divisors of a number except the number itself, then do the same to the result. The list you get is its
      aliquot sequence. Some end at 0, some loop, and for some, such as{' '}
      <a href="https://sequentyol.com/unsolved-aliquot-sequences" className="theme-link">
        276
      </a>
      , nobody knows.
    </p>
  );
}

export function AppFooter() {
  return (
    <Footer
      compact
      appName="Alyqon"
      infoLink={{ label: 'About the sequences', href: 'https://en.wikipedia.org/wiki/Aliquot_sequence' }}
      infoText="Works offline"
    />
  );
}
