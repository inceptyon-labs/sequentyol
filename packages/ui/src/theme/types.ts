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
  collatz: string;
  coralTip: string;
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
  collatz: '--color-collatz',
  coralTip: '--color-coral-tip',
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
  bg: '#f4f6fa',
  text: '#17233b',
  primary: '#1f4bb8',
  accent: '#0f9bb0',
  edge: '#b9c4d6',
  border: '#d9e0eb',
  panelBg: '#ffffff',
  muted: '#53617a',
  hover: '#e9eef6',
  collatz: '#1f4bb8',
  coralTip: '#0f9bb0',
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
