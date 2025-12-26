/**
 * ThemeSwitcher - Cycles between Light, Natural, and Dark themes
 */

import { useStore } from '../state/store';
import type { ThemeMode } from '../state/store';

const THEMES: ThemeMode[] = ['light', 'natural', 'dark'];

const THEME_LABELS: Record<ThemeMode, string> = {
  light: 'Light',
  natural: 'Natural',
  dark: 'Dark',
};

const THEME_ICONS: Record<ThemeMode, string> = {
  light: '☀️',
  natural: '🌿',
  dark: '🌙',
};

export function ThemeSwitcher() {
  const { theme, setTheme } = useStore();

  const cycleTheme = () => {
    const currentIndex = THEMES.indexOf(theme);
    const nextIndex = (currentIndex + 1) % THEMES.length;
    const nextTheme = THEMES[nextIndex];
    if (nextTheme) {
      setTheme(nextTheme);
    }
  };

  return (
    <button
      onClick={cycleTheme}
      className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 theme-button"
      aria-label={`Current theme: ${THEME_LABELS[theme]}. Click to switch theme.`}
      title={`Switch to ${THEME_LABELS[THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length] as ThemeMode]}`}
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
