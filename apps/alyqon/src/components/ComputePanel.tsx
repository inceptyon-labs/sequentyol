/**
 * ComputePanel - where a number or a range goes in
 */

import { Intro } from './Frame';
import { InputBar } from './InputBar';

export function ComputePanel() {
  return (
    <section aria-label="Compute" className="space-y-4 border-b border-theme-border p-4">
      <Intro />
      <InputBar />
    </section>
  );
}
