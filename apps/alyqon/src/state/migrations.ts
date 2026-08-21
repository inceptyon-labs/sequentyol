/**
 * One-time localStorage migrations from pre-shared-package keys.
 * Runs before React mounts so panels read the new keys on first render.
 */

import { isThemeMode, useThemeStore } from '@sequentyol/ui';

const LEGACY_THEME_KEY = 'alyqon:theme';
const LEGACY_SEQUENCE_PANELS_KEY = 'alyqon:panelCollapsed';

/** old "collapsed" boolean key -> new "open" boolean key */
const COLLAPSED_TO_OPEN: ReadonlyArray<[string, string]> = [
  ['alyqon:computePanelCollapsed', 'alyqon:computePanelOpen'],
  ['alyqon:settingsPanelCollapsed', 'alyqon:settingsPanelOpen'],
];

const SEQUENCE_PANEL_KEYS: Record<string, string> = {
  longest: 'alyqon:longestPanelOpen',
  truncated: 'alyqon:incompletePanelOpen',
  highlighted: 'alyqon:highlightedPanelOpen',
  lastSequence: 'alyqon:lastSequencePanelOpen',
};

export function migrateLegacyStorage(): void {
  try {
    const legacyTheme = localStorage.getItem(LEGACY_THEME_KEY);
    if (legacyTheme !== null) {
      if (isThemeMode(legacyTheme)) useThemeStore.getState().setTheme(legacyTheme);
      localStorage.removeItem(LEGACY_THEME_KEY);
    }

    COLLAPSED_TO_OPEN.forEach(([oldKey, newKey]) => {
      const value = localStorage.getItem(oldKey);
      if (value === null) return;
      if (localStorage.getItem(newKey) === null) localStorage.setItem(newKey, String(value !== 'true'));
      localStorage.removeItem(oldKey);
    });

    const legacyPanels = localStorage.getItem(LEGACY_SEQUENCE_PANELS_KEY);
    if (legacyPanels !== null) {
      const parsed: unknown = JSON.parse(legacyPanels);
      if (typeof parsed === 'object' && parsed !== null) {
        Object.entries(SEQUENCE_PANEL_KEYS).forEach(([oldField, newKey]) => {
          const collapsed = (parsed as Record<string, unknown>)[oldField];
          if (typeof collapsed === 'boolean' && localStorage.getItem(newKey) === null) {
            localStorage.setItem(newKey, String(!collapsed));
          }
        });
      }
      localStorage.removeItem(LEGACY_SEQUENCE_PANELS_KEY);
    }
  } catch {
    // storage unavailable or corrupt; nothing to migrate
  }
}
