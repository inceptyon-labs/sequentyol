/**
 * The raised background behind the selected option. It slides from the old
 * option to the new one. Put it first inside a `relative` button.
 */

import * as m from 'motion/react-m';

export function SegmentThumb({ group }: { group: string }) {
  return <m.span layoutId={group} aria-hidden="true" className="absolute inset-0 rounded-md theme-segmented-thumb" />;
}
