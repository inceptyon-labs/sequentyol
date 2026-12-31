import { SegmentedControl } from '@sequentyol/ui';
import { useCollatzStore, VIEWS } from '../state/store';
import { VIEW_TEXT } from './viewText';

const OPTIONS = VIEWS.map((value) => ({ value, label: VIEW_TEXT[value].label }));

export function ViewTabs() {
  const view = useCollatzStore((s) => s.view);
  const setView = useCollatzStore((s) => s.setView);
  return <SegmentedControl label="View" value={view} onChange={setView} options={OPTIONS} />;
}
