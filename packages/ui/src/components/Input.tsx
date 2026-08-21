/**
 * Input component with theme styling
 */

import { useId, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  /** Helper text shown under the input when there is no error */
  hint?: string;
}

export function Input({ label, error, hint, className = '', id, ...props }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <div className="flex flex-col gap-1 min-w-0">
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium theme-muted">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`px-3 py-2 rounded-lg border-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 theme-input w-full min-w-0 ${
          error ? 'border-red-500' : ''
        } ${className}`}
        {...props}
      />
      {error ? (
        <span id={errorId} role="alert" className="text-sm theme-error">
          {error}
        </span>
      ) : hint ? (
        <span id={hintId} className="text-xs theme-muted">
          {hint}
        </span>
      ) : null}
    </div>
  );
}
