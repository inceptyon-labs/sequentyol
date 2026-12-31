/**
 * ComputePanel - where a number or a range goes in
 */

import { InputBar } from './InputBar';

export function ComputePanel() {
  return (
    <section aria-label="Compute" className="border-b border-theme-border p-4">
      <InputBar />
    </section>
  );
}
