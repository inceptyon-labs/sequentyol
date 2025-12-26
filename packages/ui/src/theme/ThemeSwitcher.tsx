/**
 * ThemeSwitcher - Cycles between Light, Natural, and Dark themes
 */

import { THEMES, THEME_LABELS, THEME_ICONS, type ThemeMode } from './types';

interface ThemeSwitcherProps {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  className?: string;
}

export function ThemeSwitcher({ theme, setTheme, className = '' }: ThemeSwitcherProps) {
  const cycleTheme = () => {
    const currentIndex = THEMES.indexOf(theme);
    const nextIndex = (currentIndex + 1) % THEMES.length;
    const nextTheme = THEMES[nextIndex];
    if (nextTheme) {
      setTheme(nextTheme);
    }
  };

  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length] as ThemeMode;

  return (
    <button
      onClick={cycleTheme}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 theme-button ${className}`}
      aria-label={`Current theme: ${THEME_LABELS[theme]}. Click to switch theme.`}
      title={`Switch to ${THEME_LABELS[nextTheme]}`}
    >
      <span className="flex items-center gap-1.5">
        <span className="text-base" aria-hidden="true">
          {THEME_ICONS[theme]}
        </span>
        <span>{THEME_LABELS[theme]}</span>
      </span>
    </button>
  );
}
