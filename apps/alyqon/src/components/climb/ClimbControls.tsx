/**
 * Start number, well-known starts and the link to the current climb.
 */

import { useEffect, useState, type FormEvent } from 'react';
import { Button, Input, ShareButton } from '@sequentyol/ui';
import { UNSOLVED_STARTS } from '../../core/climbMath';
import { useClimbStore } from '../../state/climbStore';
import { MAX_START_DIGITS, parseStart } from '../../utils/bigFormat';

const PICKS: ReadonlyArray<{ label: string; starts: readonly number[] }> = [
  { label: 'Nobody knows how these end', starts: UNSOLVED_STARTS },
  { label: 'These end', starts: [138, 840] },
];

function startError(raw: string): string | undefined {
  if (raw === '' || parseStart(raw) !== null) return undefined;
  if (!/^\d+$/.test(raw)) return 'Use digits only.';
  return raw.length > MAX_START_DIGITS ? `Use at most ${MAX_START_DIGITS} digits.` : 'Start at 1 or more.';
}

export function ClimbControls() {
  const start = useClimbStore((s) => s.start);
  const running = useClimbStore((s) => s.status === 'running');
  const begin = useClimbStore((s) => s.begin);
  const [text, setText] = useState(start?.toString() ?? '');

  useEffect(() => {
    if (start !== null) setText(start.toString());
  }, [start]);

  const raw = text.trim();
  const value = parseStart(raw);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (value !== null) begin(value);
  };

  return (
    <div className="flex flex-wrap items-start gap-x-4 sm:gap-x-6 gap-y-3">
      <form onSubmit={onSubmit} className="flex items-start gap-2 w-full sm:w-auto">
        <div className="flex-1 sm:w-52">
          <Input
            label="Start number"
            inputMode="numeric"
            autoComplete="off"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Any whole number"
            error={startError(raw)}
            className="font-mono text-sm"
          />
        </div>
        <Button type="submit" size="sm" className="mt-6 h-10 px-4" disabled={value === null || (running && value === start)}>
          Climb
        </Button>
        {start !== null && <ShareButton className="mt-6 h-10 px-3" title={`Climb from ${start.toString()}`} />}
      </form>

      {PICKS.map(({ label, starts }) => (
        <div key={label} role="group" aria-label={label}>
          <div className="text-sm font-medium theme-muted mb-1" aria-hidden="true">
            {label}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {starts.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => begin(BigInt(n))}
                aria-pressed={start === BigInt(n)}
                className="theme-chip-toggle h-10 px-2 sm:px-3 rounded-lg text-sm font-mono font-medium"
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
