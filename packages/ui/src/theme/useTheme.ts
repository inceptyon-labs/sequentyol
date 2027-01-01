/**
 * Theme store shared by every Sequentyol app.
 *
 * Persistence: localStorage (per origin) plus a cookie scoped to the parent
 * domain so the choice carries between alyqon.* and collatz.* subdomains.
 * index.html applies the stored theme before first paint via an inline
 * script; this store takes over once React mounts.
 */

import { useMemo, useSyncExternalStore } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isThemeMode, readThemeColors, type ThemeMode } from './types';

export const THEME_STORAGE_KEY = 'sequentyol:theme';
export const THEME_COOKIE = 'sequentyol_theme';

function cookieDomain(): string {
  if (typeof location === 'undefined') return '';
  const host = location.hostname;
  return host.endsWith('sequentyol.com') ? '; domain=.sequentyol.com' : '';
}

/** Theme already applied to <html> by the inline pre-paint script in index.html. */
function readAppliedTheme(): ThemeMode | null {
  if (typeof document === 'undefined') return null;
  const value = document.documentElement.getAttribute('data-theme');
  return isThemeMode(value) ? value : null;
}

function readCookieTheme(): ThemeMode | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${THEME_COOKIE}=([^;]*)`));
  const value = match?.[1];
  return isThemeMode(value) ? value : null;
}

function writeCookieTheme(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; SameSite=Lax${cookieDomain()}`;
}

export function applyTheme(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-panel-bg')
      .trim();
  }
}

interface ThemeStore {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      theme: readCookieTheme() ?? readAppliedTheme() ?? 'light',
      setTheme: (theme: ThemeMode) => {
        applyTheme(theme);
        writeCookieTheme(theme);
        set({ theme });
      },
    }),
    {
      name: THEME_STORAGE_KEY,
      partialize: (state) => ({ theme: state.theme }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // The cookie is the cross-subdomain source; prefer it when present.
        const cookieTheme = readCookieTheme();
        const theme = cookieTheme ?? state.theme;
        if (theme !== state.theme) state.setTheme(theme);
        else applyTheme(theme);
      },
    }
  )
);

/**
 * Hook to access theme state, actions, and the resolved palette.
 */
export function useTheme() {
  // Prerendered pages have the light theme selected, and the first render has to match them.
  const theme = useSyncExternalStore(useThemeStore.subscribe, () => useThemeStore.getState().theme, () => 'light' as const);
  const { setTheme } = useThemeStore.getState();
  // `theme` is the trigger: the colours live in CSS variables that change with it.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const themeColors = useMemo(() => readThemeColors(), [theme]);
  return { theme, setTheme, themeColors };
}
