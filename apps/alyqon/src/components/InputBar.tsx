/**
 * InputBar - Accepts a single value or a range with an optional reachability filter
 */

import { useMemo, useState, type FormEvent } from 'react';
import { Button, Input, SegmentedControl } from '@sequentyol/ui';
import { useStore } from '../state/store';
import { MAX_RANGE_SIZE } from '../state/computeActions';
import { parseSafeInteger } from '../utils/parseInteger';
import { RangeProgressBar } from './RangeProgressBar';

const MAX_INPUT_VALUE = 1_000_000_000; // 10^9
const LARGE_VALUE_WARNING = 1_000_000;
const LARGE_RANGE_WARNING = 5000;

type InputMode = 'single' | 'range';
const MODES: ReadonlyArray<{ value: InputMode; label: string }> = [
  { value: 'single', label: 'One number' },
  { value: 'range', label: 'A range' },
];

export function InputBar() {
  const [mode, setMode] = useState<InputMode>('single');
  const [singleValue, setSingleValue] = useState('');
  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');
  const [magicNumber, setMagicNumber] = useState('');

  const computeSequence = useStore((s) => s.computeSequence);
  const computeRange = useStore((s) => s.computeRange);
  const cancelCompute = useStore((s) => s.cancelCompute);
  const isComputing = useStore((s) => s.isComputing);
  const rangeProgress = useStore((s) => s.rangeProgress);

  const single = useMemo(() => parseSafeInteger(singleValue, 'Number', { min: 1, max: MAX_INPUT_VALUE }), [singleValue]);
  const start = useMemo(() => parseSafeInteger(rangeStart, 'Range start', { min: 1, max: MAX_INPUT_VALUE }), [rangeStart]);
  const end = useMemo(() => parseSafeInteger(rangeEnd, 'Range end', { min: 1, max: MAX_INPUT_VALUE }), [rangeEnd]);
  const magic = useMemo(
    () => parseSafeInteger(magicNumber, 'This number', { min: 2, max: MAX_INPUT_VALUE }),
    [magicNumber]
  );

  const rangeSize = start.value !== null && end.value !== null ? Math.abs(end.value - start.value) + 1 : 0;
  const rangeError =
    rangeSize > MAX_RANGE_SIZE ? `Range too large (max ${MAX_RANGE_SIZE.toLocaleString()} values).` : null;

  const singleHint = single.value !== null && single.value >= LARGE_VALUE_WARNING ? 'A large number may take a moment.' : undefined;
  const rangeHint =
    rangeSize >= LARGE_RANGE_WARNING && !rangeError
      ? `${rangeSize.toLocaleString()} numbers may take a while.`
      : undefined;

  const canSubmit =
    !isComputing &&
    (mode === 'single'
      ? single.value !== null
      : start.value !== null && end.value !== null && !magic.error && !rangeError);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    if (mode === 'single' && single.value !== null) {
      void computeSequence(single.value);
    } else if (start.value !== null && end.value !== null) {
      void computeRange(start.value, end.value, { magicNumber: magic.value });
    }
  };

  const submit = (
    <Button type="submit" disabled={!canSubmit} className="w-full border" aria-label="Compute aliquot sequence">
      Compute
    </Button>
  );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <SegmentedControl label="Input mode" options={MODES} value={mode} onChange={setMode} disabled={isComputing} />

      {mode === 'single' ? (
        <div className="flex items-start gap-2">
          <Input
            label="Number"
            inputMode="numeric"
            autoComplete="off"
            value={singleValue}
            onChange={(e) => setSingleValue(e.target.value)}
            placeholder="e.g. 220"
            disabled={isComputing}
            error={single.error ?? undefined}
            hint={singleHint}
          />
          <div className="mt-6">{submit}</div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Range start"
              inputMode="numeric"
              autoComplete="off"
              value={rangeStart}
              onChange={(e) => setRangeStart(e.target.value)}
              placeholder="1"
              disabled={isComputing}
              error={start.error ?? undefined}
              className="text-sm"
            />
            <Input
              label="Range end"
              inputMode="numeric"
              autoComplete="off"
              value={rangeEnd}
              onChange={(e) => setRangeEnd(e.target.value)}
              placeholder="100"
              disabled={isComputing}
              error={end.error ?? rangeError ?? undefined}
              hint={rangeHint}
              className="text-sm"
            />
          </div>
          <Input
            label="Only sequences that reach (optional)"
            inputMode="numeric"
            autoComplete="off"
            value={magicNumber}
            onChange={(e) => setMagicNumber(e.target.value)}
            placeholder="Any number from 2"
            disabled={isComputing}
            error={magic.error ?? undefined}
            className="text-sm"
          />
        </>
      )}

      {mode === 'range' && submit}
      {isComputing && (
        <Button variant="secondary" onClick={cancelCompute}>
          Cancel
        </Button>
      )}

      {rangeProgress && <RangeProgressBar progress={rangeProgress} />}
    </form>
  );
}
