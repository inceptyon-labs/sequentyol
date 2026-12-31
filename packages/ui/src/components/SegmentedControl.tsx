/**
 * Accessible segmented control (radiogroup) for mutually exclusive choices
 */

import { useId, type KeyboardEvent, type ReactNode } from 'react';
import { SegmentThumb } from './SegmentThumb';

export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
  /** Shown before the label, or instead of it when `iconsOnly` is set */
  readonly icon?: ReactNode;
}

interface SegmentedControlProps<T extends string> {
  readonly label: string;
  readonly options: readonly SegmentedOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly iconsOnly?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
}

function nextIndex(key: string, index: number, count: number): number | undefined {
  if (key === 'ArrowRight' || key === 'ArrowDown') return (index + 1) % count;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  return key === 'End' ? count - 1 : undefined;
}

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  iconsOnly = false,
  disabled = false,
  className = '',
}: SegmentedControlProps<T>) {
  const group = useId();

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = nextIndex(e.key, options.findIndex((o) => o.value === value), options.length);
    const next = index === undefined ? undefined : options[index];
    if (!next) return;
    e.preventDefault();
    onChange(next.value);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-option="${next.value}"]`)?.focus();
  };

  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} className={`flex flex-wrap rounded-lg p-0.5 theme-segmented ${className}`}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={iconsOnly ? option.label : undefined}
            title={iconsOnly ? option.label : undefined}
            tabIndex={selected ? 0 : -1}
            data-option={option.value}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={`relative flex-1 rounded-md text-sm font-medium whitespace-nowrap ${iconsOnly ? 'p-1.5' : 'px-2 sm:px-3 py-1.5'} ${
              selected ? 'theme-segmented-selected' : 'theme-segmented-option'
            }`}
          >
            {selected && <SegmentThumb group={group} />}
            <span className="relative flex items-center justify-center gap-1.5">
              {option.icon}
              {!iconsOnly && option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
