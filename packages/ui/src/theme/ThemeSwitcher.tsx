/**
 * ThemeSwitcher - segmented control for Light / Natural / Dark
 */

import type { ReactNode } from 'react';
import { SegmentedControl } from '../components/SegmentedControl';
import { THEMES, THEME_LABELS, type ThemeMode } from './types';

interface ThemeSwitcherProps {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  className?: string;
}

const PATHS: Record<ThemeMode, ReactNode> = {
  light: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  natural: <path d="M6 18C3 10 9 5 20 4c0 11-5 17-14 14ZM4 21c2-5 5-8 10-11" />,
  dark: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />,
};

const OPTIONS = THEMES.map((value) => ({
  value,
  label: THEME_LABELS[value],
  icon: (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[value]}
    </svg>
  ),
}));

export function ThemeSwitcher({ theme, setTheme, className }: ThemeSwitcherProps) {
  return <SegmentedControl label="Theme" options={OPTIONS} value={theme} onChange={setTheme} iconsOnly className={className} />;
}
