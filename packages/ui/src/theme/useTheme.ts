/**
 * Theme hook for managing theme state
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getThemeColors, type ThemeMode } from './types';

const STORAGE_KEY = 'sequentyol:theme';

interface ThemeStore {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
}

/**
 * Creates a theme store with persistence
 * Each app should create its own instance with a unique storage key
 */
export function createThemeStore(storageKey: string = STORAGE_KEY) {
  return create<ThemeStore>()(
    persist(
      (set) => ({
        theme: 'light',
        setTheme: (theme: ThemeMode) => {
          document.documentElement.setAttribute('data-theme', theme);
          set({ theme });
        },
      }),
      {
        name: storageKey,
        onRehydrateStorage: () => (state) => {
          if (state) {
            document.documentElement.setAttribute('data-theme', state.theme);
          }
        },
      }
    )
  );
}

// Default theme store for apps that don't need custom storage
export const useThemeStore = createThemeStore();

/**
 * Hook to access theme state and actions
 */
export function useTheme() {
  const { theme, setTheme } = useThemeStore();
  const themeColors = getThemeColors(theme);
  return { theme, setTheme, themeColors };
}
