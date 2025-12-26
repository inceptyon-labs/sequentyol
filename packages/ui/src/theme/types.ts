/**
 * Theme types for Sequentyol apps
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

export interface ThemeConfig {
  light: ThemeColors;
  natural: ThemeColors;
  dark: ThemeColors;
}

export const THEMES: readonly ThemeMode[] = ['light', 'natural', 'dark'] as const;

export const THEME_LABELS: Record<ThemeMode, string> = {
  light: 'Light',
  natural: 'Natural',
  dark: 'Dark',
};

export const THEME_ICONS: Record<ThemeMode, string> = {
  light: '\u2600\uFE0F', // sun
  natural: '\uD83C\uDF3F', // herb
  dark: '\uD83C\uDF19', // moon
};

export const THEME_COLORS: ThemeConfig = {
  light: {
    bg: '#F9FAFB',
    text: '#334155',
    primary: '#4F46E5',
    accent: '#0EA5E9',
    edge: '#CBD5E1',
    border: '#E2E8F0',
    panelBg: '#FFFFFF',
    muted: '#64748B',
    hover: '#F1F5F9',
    perfect: '#F59E0B',
    aspiring: '#FBBF24',
    cycle: '#D946EF',
    terminal: '#64748B',
    amicable: '#EC4899',
    sociable: '#8B5CF6',
    colossallyAbundant: '#10B981',
    recordHolder: '#EF4444',
    highPeak: '#F97316',
  },
  natural: {
    bg: '#FAFAF5',
    text: '#374151',
    primary: '#65A30D',
    accent: '#F97316',
    edge: '#A8A29E',
    border: '#D6D3D1',
    panelBg: '#FFFFFF',
    muted: '#78716C',
    hover: '#F5F5F0',
    perfect: '#EAB308',
    aspiring: '#FACC15',
    cycle: '#EA580C',
    terminal: '#57534E',
    amicable: '#DB2777',
    sociable: '#7C3AED',
    colossallyAbundant: '#059669',
    recordHolder: '#DC2626',
    highPeak: '#EA580C',
  },
  dark: {
    bg: '#0F172A',
    text: '#E2E8F0',
    primary: '#38BDF8',
    accent: '#F472B6',
    edge: '#475569',
    border: '#334155',
    panelBg: '#1E293B',
    muted: '#94A3B8',
    hover: '#334155',
    perfect: '#FBBF24',
    aspiring: '#FCD34D',
    cycle: '#F472B6',
    terminal: '#94A3B8',
    amicable: '#F472B6',
    sociable: '#A78BFA',
    colossallyAbundant: '#34D399',
    recordHolder: '#F87171',
    highPeak: '#FB923C',
  },
};

/**
 * Get theme colors for the current theme
 */
export function getThemeColors(theme: ThemeMode): ThemeColors {
  return THEME_COLORS[theme];
}
