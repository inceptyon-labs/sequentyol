/**
 * The one switch between views, with a link to what is on screen
 */

import { ShareButton } from '@sequentyol/ui';
import { shareUrl } from '../state/links';
import { useCollatzStore, VIEWS, type View } from '../state/store';
import { SegmentedControl } from './settings/SegmentedControl';

const VIEW_TEXT: Record<View, { readonly label: string; readonly about: string }> = {
  graph: { label: 'Graph', about: 'Every step from a number down to 1' },
  tree: { label: 'Tree', about: 'Which numbers lead to a target' },
  hailstone: { label: 'Hailstone', about: 'Race up to 5 numbers down to 1' },
  rules: { label: 'Rules', about: 'Change the rule and see which loops turn up' },
  coral: { label: 'Coral', about: 'Thousands of paths drawn as one branching shape' },
};

const OPTIONS = VIEWS.map((value) => ({ value, label: VIEW_TEXT[value].label }));

export function ViewBar({ narrow }: { readonly narrow: boolean }) {
  const view = useCollatzStore((s) => s.view);
  const setView = useCollatzStore((s) => s.setView);

  return (
    <div className="flex items-center gap-2 border-b border-theme-border bg-theme-panel px-2 py-1.5 sm:gap-4 sm:px-4">
      <SegmentedControl label="View" value={view} onChange={setView} options={OPTIONS} className="flex-1 sm:flex-none" />
      <p className="hidden min-w-0 flex-1 truncate text-sm text-theme-muted sm:block">{VIEW_TEXT[view].about}</p>
      <ShareButton label={narrow ? 'Share' : 'Copy link'} title="Collatz" url={shareUrl} />
    </div>
  );
}
