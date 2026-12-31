/**
 * Accessible on/off switch
 */

import { useId } from 'react';

interface SwitchProps {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
}

export function Switch({ label, checked, onChange }: SwitchProps) {
  const labelId = useId();
  return (
    <div className="flex items-center justify-between">
      <span id={labelId} className="text-sm text-theme-text">
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={labelId}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-theme-primary' : 'bg-theme-muted'}`}
      >
        <span
          aria-hidden="true"
          className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-theme-panel transition-transform ${
            checked ? 'translate-x-5' : ''
          }`}
        />
      </button>
    </div>
  );
}
