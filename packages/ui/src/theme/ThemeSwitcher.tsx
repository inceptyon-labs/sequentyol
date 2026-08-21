/**
 * ThemeSwitcher - segmented control for Light / Natural / Dark
 */

import type { KeyboardEvent } from 'react';
import { THEMES, THEME_LABELS, THEME_ICONS, type ThemeMode } from './types';

interface ThemeSwitcherProps {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  className?: string;
}

export function ThemeSwitcher({ theme, setTheme, className = '' }: ThemeSwitcherProps) {
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = THEMES.indexOf(theme);
    let next: ThemeMode | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      next = THEMES[(index + 1) % THEMES.length];
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      next = THEMES[(index - 1 + THEMES.length) % THEMES.length];
    } else if (e.key === 'Home') {
      next = THEMES[0];
    } else if (e.key === 'End') {
      next = THEMES[THEMES.length - 1];
    }
    if (next) {
      e.preventDefault();
      setTheme(next);
      const target = e.currentTarget.querySelector<HTMLButtonElement>(`[data-theme-option="${next}"]`);
      target?.focus();
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      onKeyDown={onKeyDown}
      className={`inline-flex rounded-lg p-0.5 theme-segmented ${className}`}
    >
      {THEMES.map((option) => {
        const selected = option === theme;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            data-theme-option={option}
            onClick={() => setTheme(option)}
            title={THEME_LABELS[option]}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-sm font-medium transition-colors ${
              selected ? 'theme-segmented-selected' : 'theme-segmented-option'
            }`}
          >
            <span aria-hidden="true">{THEME_ICONS[option]}</span>
            <span className="hidden sm:inline">{THEME_LABELS[option]}</span>
          </button>
        );
      })}
    </div>
  );
}
