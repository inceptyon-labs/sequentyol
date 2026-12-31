/**
 * One number or a range of them, with famous numbers to start from
 */

import { useState, type FormEvent } from 'react';
import { Button, Input, SegmentedControl } from '@sequentyol/ui';
import { useCollatzStore, DEFAULT_NUMBER, MAX_RANGE_SPAN } from '../../state/store';
import { parsePositiveInteger, parseRange } from './parseInput';
import { QuickStart } from './QuickStart';
import { RangeProgress } from './RangeProgress';

const MODES = [
  { value: 'one', label: 'One number' },
  { value: 'range', label: 'A range' },
] as const;

const field = { inputMode: 'numeric', autoComplete: 'off' } as const;

export function ForwardControls() {
  const [mode, setMode] = useState<'one' | 'range'>('one');
  const [single, setSingle] = useState(String(DEFAULT_NUMBER));
  const [rangeStart, setRangeStart] = useState('1');
  const [rangeEnd, setRangeEnd] = useState('100');

  const isComputing = useCollatzStore((s) => s.isComputing);
  const jumpToNumber = useCollatzStore((s) => s.jumpToNumber);
  const computeRange = useCollatzStore((s) => s.computeRange);
  const clearGraph = useCollatzStore((s) => s.clearGraph);

  const parsedSingle = parsePositiveInteger(single);
  const parsedRange = parseRange(rangeStart, rangeEnd);
  const rangeError = (part: 'start' | 'end') => (!parsedRange.ok && parsedRange.field === part ? parsedRange.error : undefined);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (mode === 'one') {
      if (parsedSingle.ok) jumpToNumber(parsedSingle.value);
    } else if (parsedRange.ok && !isComputing) {
      void computeRange(parsedRange.start, parsedRange.end);
    }
  };

  return (
    <>
      <SegmentedControl label="What to compute" options={MODES} value={mode} onChange={setMode} />

      <form onSubmit={onSubmit} className="space-y-2">
        {mode === 'one' ? (
          <div className="flex items-start gap-2">
            <Input
              {...field}
              label="Number"
              value={single}
              onChange={(e) => setSingle(e.target.value)}
              placeholder={String(DEFAULT_NUMBER)}
              error={parsedSingle.ok ? undefined : parsedSingle.error}
            />
            <Button type="submit" disabled={!parsedSingle.ok} className="mt-6 border">
              Compute
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-2">
              <Input {...field} label="Range from" value={rangeStart} onChange={(e) => setRangeStart(e.target.value)} error={rangeError('start')} />
              <Input {...field} label="to" value={rangeEnd} onChange={(e) => setRangeEnd(e.target.value)} error={rangeError('end')} />
            </div>
            {!parsedRange.ok && parsedRange.field === 'span' && (
              <p role="alert" className="text-sm theme-error">
                {parsedRange.error}
              </p>
            )}
            <Button type="submit" disabled={!parsedRange.ok || isComputing} className="w-full">
              Compute range
            </Button>
            <p className="text-xs text-theme-muted">Up to {MAX_RANGE_SPAN.toLocaleString()} numbers at a time</p>
          </>
        )}
      </form>

      <RangeProgress />

      {mode === 'one' && (
        <QuickStart
          onPick={(n) => {
            setSingle(String(n));
            jumpToNumber(n);
          }}
        />
      )}

      <Button variant="ghost" size="sm" onClick={clearGraph} disabled={isComputing} className="-ml-2.5 !mt-2 text-theme-muted">
        Clear graph
      </Button>
    </>
  );
}
