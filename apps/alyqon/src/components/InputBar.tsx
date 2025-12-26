/**
 * InputBar - Accepts single values or ranges with optional magic number filter
 */

import { useMemo, useState, useEffect } from 'react';
import { useStore } from '../state/store';

const MAX_SAFE_VALUE = 1e9; // 1 billion
const LARGE_VALUE_WARNING = 1e6; // 1 million
const LARGE_RANGE_WARNING = 5000;
const MAX_RANGE_SIZE = 50000;

type InputMode = 'single' | 'range';

export function InputBar() {
  const [mode, setMode] = useState<InputMode>('single');
  const [singleValue, setSingleValue] = useState('');
  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');
  const [magicNumber, setMagicNumber] = useState('');
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');

  const { computeSequence, computeRange, isComputing, rangeProgress } = useStore();

  // Listen for special case selection events
  useEffect(() => {
    const handleFillInput = (e: Event) => {
      const customEvent = e as CustomEvent<{ value: number }>;
      const value = customEvent.detail.value;
      setMode('single');
      setSingleValue(String(value));
      resetMessages();
      // Auto-compute after a short delay to show the value was filled
      setTimeout(() => {
        void computeSequence(value);
      }, 100);
    };

    window.addEventListener('fillInput', handleFillInput);
    return () => {
      window.removeEventListener('fillInput', handleFillInput);
    };
  }, [computeSequence]);

  const resetMessages = () => {
    setError('');
    setWarning('');
  };

  const parseInteger = (value: string, label: string, options?: { min?: number; max?: number }): number | null => {
    if (!value.trim()) {
      setError(`${label} is required`);
      return null;
    }

    const num = Number(value);
    if (!Number.isInteger(num)) {
      setError(`${label} must be an integer`);
      return null;
    }

    if (options?.min !== undefined && num < options.min) {
      setError(`${label} must be ≥ ${options.min}`);
      return null;
    }

    if (options?.max !== undefined && num > options.max) {
      setError(`${label} must be ≤ ${options.max.toLocaleString()}`);
      return null;
    }

    return num;
  };

  const validateSingle = (): number | null => {
    resetMessages();
    const value = parseInteger(singleValue, 'Number', { min: 1, max: MAX_SAFE_VALUE });
    if (value === null) return null;

    if (value >= LARGE_VALUE_WARNING) {
      setWarning('Large number – computation may take additional time.');
    }

    return value;
  };

  const validateRange = (): { start: number; end: number; magic: number | null } | null => {
    resetMessages();

    const start = parseInteger(rangeStart, 'Range start', { min: 1, max: MAX_SAFE_VALUE });
    if (start === null) return null;

    const end = parseInteger(rangeEnd, 'Range end', { min: 1, max: MAX_SAFE_VALUE });
    if (end === null) return null;

    let magic: number | null = null;
    if (magicNumber.trim()) {
      const parsedMagic = parseInteger(magicNumber, 'Reachability filter', { min: 2, max: MAX_SAFE_VALUE });
      if (parsedMagic === null) return null;
      magic = parsedMagic;
    }

    const rangeSize = Math.abs(end - start) + 1;
    if (rangeSize > MAX_RANGE_SIZE) {
      setError(`Range too large (max ${MAX_RANGE_SIZE.toLocaleString()} values).`);
      return null;
    }

    if (rangeSize >= LARGE_RANGE_WARNING) {
      setWarning(`Large range (${rangeSize.toLocaleString()} values) – computations may take some time.`);
    }

    return { start, end, magic };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'single') {
      const value = validateSingle();
      if (value !== null) {
        void computeSequence(value);
      }
      return;
    }

    const validatedRange = validateRange();
    if (validatedRange) {
      void computeRange(validatedRange.start, validatedRange.end, {
        magicNumber: validatedRange.magic,
      });
    }
  };

  const isSubmitDisabled = useMemo(() => {
    if (isComputing) return true;
    if (mode === 'single') {
      return !singleValue.trim() || !!error;
    }
    return !rangeStart.trim() || !rangeEnd.trim() || !!error;
  }, [mode, singleValue, rangeStart, rangeEnd, error, isComputing]);

  const toggleMode = (nextMode: InputMode) => {
    setMode(nextMode);
    resetMessages();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex rounded-lg border theme-border overflow-hidden">
        {(['single', 'range'] as InputMode[]).map((value) => (
          <button
            key={value}
            type="button"
            className={`flex-1 px-3 py-2 text-sm font-semibold transition-colors ${
              mode === value ? 'theme-button' : 'theme-chip'
            }`}
            onClick={() => toggleMode(value)}
            disabled={isComputing}
          >
            {value === 'single' ? 'Single Number' : 'Range'}
          </button>
        ))}
      </div>

      {mode === 'single' ? (
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="number"
            value={singleValue}
            onChange={(e) => {
              setSingleValue(e.target.value);
              if (error || warning) {
                resetMessages();
              }
            }}
            placeholder="e.g., 12, 220, 6"
            disabled={isComputing}
            className="flex-1 min-w-0 px-3 py-2 rounded-lg border-2 font-mono text-sm sm:text-base transition-all duration-200 focus:outline-none focus:ring-2 theme-input"
            aria-label="Enter a positive integer"
            aria-invalid={!!error}
            aria-describedby={error ? 'input-error' : warning ? 'input-warning' : undefined}
            min="1"
            step="1"
          />
          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="px-4 py-2 rounded-lg font-semibold whitespace-nowrap text-sm transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 theme-button"
            aria-label="Compute aliquot sequence"
          >
            {isComputing ? 'Computing…' : 'Compute'}
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="number"
              value={rangeStart}
              onChange={(e) => {
                setRangeStart(e.target.value);
                if (error || warning) {
                  resetMessages();
                }
              }}
              placeholder="Start (e.g., 1)"
              disabled={isComputing}
              className="flex-1 min-w-0 px-3 py-2 rounded-lg border-2 font-mono text-sm transition-all duration-200 focus:outline-none focus:ring-2 theme-input"
              aria-label="Range start"
              min="1"
              step="1"
            />
            <input
              type="number"
              value={rangeEnd}
              onChange={(e) => {
                setRangeEnd(e.target.value);
                if (error || warning) {
                  resetMessages();
                }
              }}
              placeholder="End (e.g., 100)"
              disabled={isComputing}
              className="flex-1 min-w-0 px-3 py-2 rounded-lg border-2 font-mono text-sm transition-all duration-200 focus:outline-none focus:ring-2 theme-input"
              aria-label="Range end"
              min="1"
              step="1"
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="number"
              value={magicNumber}
              onChange={(e) => {
                setMagicNumber(e.target.value);
                if (error || warning) {
                  resetMessages();
                }
              }}
              placeholder="Reachability filter (optional)"
              disabled={isComputing}
              className="flex-1 min-w-0 px-3 py-2 rounded-lg border-2 font-mono text-sm transition-all duration-200 focus:outline-none focus:ring-2 theme-input"
              aria-label="Reachability filter"
              min="2"
              step="1"
            />
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="px-4 py-2 rounded-lg font-semibold whitespace-nowrap text-sm transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus:outline-none focus:ring-2 focus:ring-offset-2 theme-button"
            >
              {isComputing ? 'Computing…' : 'Compute'}
            </button>
          </div>
          <p className="text-xs theme-muted">
            Reachability filter: only include sequences where this value appears in the chain (use ≥ 2 to ignore the default 1 → 0 termination).
          </p>
        </>
      )}

      {rangeProgress && (
        <div className="space-y-1 rounded-lg border theme-border p-3 bg-black/5 dark:bg-white/5">
          {(() => {
            const percent = rangeProgress.total > 0
              ? Math.floor((rangeProgress.processed / rangeProgress.total) * 100)
              : 0;
            const width = rangeProgress.total > 0
              ? (rangeProgress.processed / rangeProgress.total) * 100
              : 0;
            return (
              <>
                <div className="flex items-center justify-between text-xs font-semibold theme-muted uppercase tracking-wide">
                  <span>Range progress</span>
                  <span>{percent}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full transition-all duration-200"
                    style={{
                      width: `${width}%`,
                      background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))',
                    }}
                  />
                </div>
                <div className="text-xs theme-muted">
                  Processed{' '}
                  <span className="font-semibold">
                    {rangeProgress.processed.toLocaleString()} / {rangeProgress.total.toLocaleString()}
                  </span>{' '}
                  numbers • Matches:{' '}
                  <span className="font-semibold">{rangeProgress.included.toLocaleString()}</span>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {error && (
        <div
          id="input-error"
          className="text-sm font-medium theme-error"
          role="alert"
          aria-live="polite"
        >
          {error}
        </div>
      )}

      {warning && !error && (
        <div
          id="input-warning"
          className="text-sm font-medium theme-warning"
          role="status"
          aria-live="polite"
        >
          ⚠️ {warning}
        </div>
      )}
    </form>
  );
}
