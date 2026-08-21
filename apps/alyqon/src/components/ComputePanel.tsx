/**
 * ComputePanel - input form plus special-case shortcuts
 */

import { Panel } from '@sequentyol/ui';
import { InputBar } from './InputBar';
import { SpecialCases } from './SpecialCases';

export function ComputePanel() {
  return (
    <Panel
      title="Compute"
      description="Enter a single value or range with optional reachability filter."
      storageKey="alyqon:computePanelOpen"
      contentClassName="space-y-4"
    >
      <InputBar />
      <div className="border-t theme-border pt-2">
        <SpecialCases />
      </div>
    </Panel>
  );
}
