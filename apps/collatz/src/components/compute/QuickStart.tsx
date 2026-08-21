/**
 * Preset numbers for one-click exploration
 */

import { Button } from '@sequentyol/ui';

const PRESETS: readonly number[] = [27, 97, 871, 6171, 77031, 837799];

interface QuickStartProps {
  readonly hint: string;
  readonly disabled?: boolean;
  readonly onPick: (n: number) => void;
}

export function QuickStart({ hint, disabled = false, onPick }: QuickStartProps) {
  return (
    <div className="pt-2 border-t border-theme-border">
      <p className="text-xs text-theme-muted mb-2">{hint}</p>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Quick start">
        {PRESETS.map((n) => (
          <Button key={n} type="button" variant="secondary" size="sm" disabled={disabled} onClick={() => onPick(n)}>
            {n.toLocaleString()}
          </Button>
        ))}
      </div>
    </div>
  );
}
