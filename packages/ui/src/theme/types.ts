/**
 * Theme types for Sequentyol apps
 *
 * The palette itself lives in styles/base.css as CSS custom properties.
 * JS consumers (canvas renderers) read the resolved values through
 * readThemeColors() so there is exactly one source of truth.
 */

export type ThemeMode = 'light' | 'natural' | 'dark';

export interface ThemeColors {
  bg: string;
  text: string;
  primary: string;
  accent: string;
  edge: string;
  border: string;
  panelBg: string;
  muted: string;
  hover: string;
  // Semantic colors for sequences
  perfect: string;
  aspiring: string;
  cycle: string;
  terminal: string;
  amicable: string;
  sociable: string;
  colossallyAbundant: string;
  // Collatz-specific
  recordHolder: string;
  highPeak: string;
}

export const THEMES: readonly ThemeMode[] = ['light', 'natural', 'dark'] as const;

export function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === 'string' && (THEMES as readonly string[]).includes(value);
}

export const THEME_LABELS: Record<ThemeMode, string> = {
  light: 'Light',
  natural: 'Natural',
  dark: 'Dark',
};

export const THEME_ICONS: Record<ThemeMode, string> = {
  light: '☀️', // sun
  natural: '🌿', // herb
  dark: '🌙', // moon
};

/** Maps each ThemeColors key to the CSS custom property that defines it. */
export const THEME_CSS_VARS: Record<keyof ThemeColors, string> = {
  bg: '--color-bg',
  text: '--color-text',
  primary: '--color-primary',
  accent: '--color-accent',
  edge: '--color-edge',
  border: '--color-border',
  panelBg: '--color-panel-bg',
  muted: '--color-muted',
  hover: '--color-hover',
  perfect: '--color-perfect',
  aspiring: '--color-aspiring',
  cycle: '--color-cycle',
  terminal: '--color-terminal',
  amicable: '--color-amicable',
  sociable: '--color-sociable',
  colossallyAbundant: '--color-colossally-abundant',
  recordHolder: '--color-record-holder',
  highPeak: '--color-high-peak',
};

/**
 * Light-theme fallback used when no DOM is available (tests, SSR).
 * Must stay in sync with the `:root` block in styles/base.css.
 */
const FALLBACK_COLORS: ThemeColors = {
  bg: '#f9fafb',
  text: '#334155',
  primary: '#4f46e5',
  accent: '#0ea5e9',
  edge: '#cbd5e1',
  border: '#e2e8f0',
  panelBg: '#ffffff',
  muted: '#64748b',
  hover: '#f1f5f9',
  perfect: '#f59e0b',
  aspiring: '#fbbf24',
  cycle: '#d946ef',
  terminal: '#64748b',
  amicable: '#ec4899',
  sociable: '#8b5cf6',
  colossallyAbundant: '#10b981',
  recordHolder: '#ef4444',
  highPeak: '#f97316',
};

/**
 * Reads the currently applied palette from the document's CSS variables.
 * Call after `data-theme` has been set on the root element.
 */
export function readThemeColors(): ThemeColors {
  if (typeof document === 'undefined') return FALLBACK_COLORS;
  const style = getComputedStyle(document.documentElement);
  const colors = { ...FALLBACK_COLORS };
  (Object.keys(THEME_CSS_VARS) as Array<keyof ThemeColors>).forEach((key) => {
    const value = style.getPropertyValue(THEME_CSS_VARS[key]).trim();
    if (value) colors[key] = value;
  });
  return colors;
}
