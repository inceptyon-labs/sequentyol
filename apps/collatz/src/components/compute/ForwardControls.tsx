/**
 * Forward-mode compute controls: single number, range, clear, quick start
 */

import { useState, type KeyboardEvent } from 'react';
import { Button, Input } from '@sequentyol/ui';
import { useCollatzStore, DEFAULT_NUMBER, MAX_RANGE_SPAN } from '../../state/store';
import { parsePositiveInteger, parseRange } from './parseInput';
import { QuickStart } from './QuickStart';

const onEnter = (action: () => void) => (e: KeyboardEvent<HTMLInputElement>) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    action();
  }
};

export function ForwardControls() {
  const [single, setSingle] = useState(String(DEFAULT_NUMBER));
  const [rangeStart, setRangeStart] = useState('1');
  const [rangeEnd, setRangeEnd] = useState('100');

  const isComputing = useCollatzStore((s) => s.isComputing);
  const progress = useCollatzStore((s) => s.rangeProgress);
  const computeSequence = useCollatzStore((s) => s.computeSequence);
  const computeRange = useCollatzStore((s) => s.computeRange);
  const cancelRange = useCollatzStore((s) => s.cancelRange);
  const clearGraph = useCollatzStore((s) => s.clearGraph);

  const parsedSingle = parsePositiveInteger(single);
  const parsedRange = parseRange(rangeStart, rangeEnd);

  const runSingle = () => {
    if (parsedSingle.ok && !isComputing) computeSequence(parsedSingle.value);
  };
  const runRange = () => {
    if (parsedRange.ok && !isComputing) void computeRange(parsedRange.start, parsedRange.end);
  };

  const fieldError = (field: 'start' | 'end') =>
    !parsedRange.ok && parsedRange.field === field ? parsedRange.error : undefined;
  const percent = progress ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <>
      <div className="space-y-2">
        <Input
          label="Number"
          inputMode="numeric"
          autoComplete="off"
          value={single}
          onChange={(e) => setSingle(e.target.value)}
          onKeyDown={onEnter(runSingle)}
          placeholder={String(DEFAULT_NUMBER)}
          error={parsedSingle.ok ? undefined : parsedSingle.error}
        />
        <Button type="button" onClick={runSingle} disabled={!parsedSingle.ok || isComputing} className="w-full">
          Compute
        </Button>
      </div>

      <div className="space-y-2">
        <div className="flex gap-2 items-start">
          <Input
            label="Range from"
            inputMode="numeric"
            autoComplete="off"
            value={rangeStart}
            onChange={(e) => setRangeStart(e.target.value)}
            onKeyDown={onEnter(runRange)}
            error={fieldError('start')}
          />
          <Input
            label="to"
            inputMode="numeric"
            autoComplete="off"
            value={rangeEnd}
            onChange={(e) => setRangeEnd(e.target.value)}
            onKeyDown={onEnter(runRange)}
            error={fieldError('end')}
          />
        </div>
        <p className="text-xs text-theme-muted">Ranges are capped at {MAX_RANGE_SPAN.toLocaleString()} numbers</p>
        {!parsedRange.ok && parsedRange.field === 'span' && (
          <p role="alert" className="text-sm theme-error">
            {parsedRange.error}
          </p>
        )}

        {isComputing && progress ? (
          <div className="space-y-2">
            <div
              role="progressbar"
              aria-label="Range progress"
              aria-valuemin={0}
              aria-valuemax={progress.total}
              aria-valuenow={progress.done}
              aria-valuetext={`${progress.done.toLocaleString()} of ${progress.total.toLocaleString()}`}
              className="h-2 w-full rounded-full bg-theme-hover overflow-hidden"
            >
              <div className="h-full bg-theme-primary transition-[width]" style={{ width: `${percent}%` }} />
            </div>
            <div className="flex items-center justify-between text-xs text-theme-muted">
              <span>
                {progress.done.toLocaleString()} / {progress.total.toLocaleString()}
              </span>
              <Button type="button" variant="danger" size="sm" onClick={cancelRange}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Button type="button" onClick={runRange} disabled={!parsedRange.ok || isComputing} className="w-full">
            Compute Range
          </Button>
        )}
      </div>

      <Button type="button" onClick={clearGraph} variant="secondary" disabled={isComputing} className="w-full">
        Clear Graph
      </Button>

      <QuickStart
        hint="Quick start: compute a famous number"
        disabled={isComputing}
        onPick={(n) => {
          setSingle(String(n));
          computeSequence(n);
        }}
      />
    </>
  );
}
