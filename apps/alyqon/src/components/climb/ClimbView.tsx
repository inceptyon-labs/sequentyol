/**
 * Follows one sequence as far as this device can factor it.
 */

import { useClimbStore } from '../../state/climbStore';
import { ClimbChart } from './ClimbChart';
import { ClimbControls } from './ClimbControls';
import { ClimbReadout } from './ClimbReadout';
import { ClimbStats } from './ClimbStats';
import { ClimbStatusBar } from './ClimbStatusBar';

export function ClimbView() {
  const started = useClimbStore((s) => s.start !== null);

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-4 p-4 lg:overflow-y-auto lg:px-6 theme-scrollbar">
      <ClimbControls />
      {started ? (
        <>
          <ClimbStatusBar />
          <ClimbStats />
          <div className="flex flex-col h-80 flex-shrink-0 lg:h-auto lg:flex-1 lg:min-h-64">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="font-semibold">Size of the number at each step</h2>
              <p className="text-sm theme-muted">Shaded where a driver tends to push it up or down</p>
            </div>
            <div className="relative flex-1 min-h-0">
              <ClimbChart />
            </div>
          </div>
          <ClimbReadout />
        </>
      ) : (
        <div className="flex-1 min-h-48 flex items-center justify-center p-6 text-center">
          <p className="theme-muted max-w-md">Enter a start number, or pick one above, to see how high its sequence climbs.</p>
        </div>
      )}
    </div>
  );
}
