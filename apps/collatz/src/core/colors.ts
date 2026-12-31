/**
 * Single source of truth for node colouring.
 * Both the canvas renderers and the legend read from these buckets,
 * so the legend can never disagree with what is painted.
 */

import { THEME_CSS_VARS, type ThemeColors } from '@sequentyol/ui';
import type { CollatzNodeFlags } from './graph';

export type HighlightMode = 'stoppingTime' | 'peak' | 'none';

export type ColorKey = keyof ThemeColors;

export interface ColorBucket {
  readonly label: string;
  readonly colorKey: ColorKey;
}

interface RangeBucket extends ColorBucket {
  /** Bucket applies while value < max */
  readonly max: number;
}

/** CSS value for a bucket colour, for DOM legends and chips. */
export function cssColor(key: ColorKey): string {
  return `var(${THEME_CSS_VARS[key]})`;
}

export const HIGHLIGHT_MODE_LABELS: Record<HighlightMode, string> = {
  stoppingTime: 'Steps to 1',
  peak: 'Peak value',
  none: 'None',
};

export const STEPS_BUCKETS: readonly RangeBucket[] = [
  { label: 'Under 10 steps', colorKey: 'muted', max: 10 },
  { label: '10 to 49 steps', colorKey: 'primary', max: 50 },
  { label: '50 to 99 steps', colorKey: 'accent', max: 100 },
  { label: '100 to 199 steps', colorKey: 'aspiring', max: 200 },
  { label: '200+ steps', colorKey: 'sociable', max: Infinity },
];

export const PEAK_BUCKETS: readonly RangeBucket[] = [
  { label: 'Peak under 1,000', colorKey: 'muted', max: 1e3 },
  { label: 'Peak under 10,000', colorKey: 'primary', max: 1e4 },
  { label: 'Peak under 100,000', colorKey: 'accent', max: 1e5 },
  { label: 'Peak under 1,000,000', colorKey: 'aspiring', max: 1e6 },
  { label: 'Peak 1,000,000+', colorKey: 'sociable', max: Infinity },
];

export const CYCLE_BUCKET: ColorBucket = { label: 'Cycle (1, 2, 4)', colorKey: 'cycle' };
export const STEPS_RECORD_BUCKET: ColorBucket = { label: 'Steps-to-1 record holder', colorKey: 'recordHolder' };
export const PEAK_RECORD_BUCKET: ColorBucket = { label: 'Peak record holder', colorKey: 'highPeak' };
export const DEFAULT_BUCKET: ColorBucket = { label: 'Number', colorKey: 'primary' };
export const INTERMEDIATE_BUCKET: ColorBucket = { label: 'Intermediate (not computed directly)', colorKey: 'edge' };

function rangeBucket(buckets: readonly RangeBucket[], value: number): ColorBucket {
  const found = buckets.find((b) => value < b.max) ?? buckets[buckets.length - 1];
  return found ?? DEFAULT_BUCKET;
}

export interface ColorableNode {
  readonly totalStoppingTime?: number;
  readonly peak?: number;
  readonly flags: CollatzNodeFlags;
}

/** Bucket for a forward-graph node under the given highlight mode. */
export function forwardNodeBucket(
  node: ColorableNode,
  mode: HighlightMode,
  showRecordHolders: boolean
): ColorBucket {
  if (node.flags.inCycle) return CYCLE_BUCKET;
  if (showRecordHolders) {
    if (node.flags.isStoppingTimeRecord) return STEPS_RECORD_BUCKET;
    if (node.flags.isPeakRecord) return PEAK_RECORD_BUCKET;
  }
  if (mode === 'stoppingTime') {
    return node.totalStoppingTime === undefined
      ? INTERMEDIATE_BUCKET
      : rangeBucket(STEPS_BUCKETS, node.totalStoppingTime);
  }
  if (mode === 'peak') {
    return node.peak === undefined ? INTERMEDIATE_BUCKET : rangeBucket(PEAK_BUCKETS, node.peak);
  }
  return DEFAULT_BUCKET;
}

/** Legend entries for the forward graph, in display order. */
export function forwardLegend(mode: HighlightMode, showRecordHolders: boolean): ColorBucket[] {
  const items: ColorBucket[] = [CYCLE_BUCKET];
  if (showRecordHolders) items.push(STEPS_RECORD_BUCKET, PEAK_RECORD_BUCKET);
  if (mode === 'stoppingTime') items.push(...STEPS_BUCKETS, INTERMEDIATE_BUCKET);
  else if (mode === 'peak') items.push(...PEAK_BUCKETS, INTERMEDIATE_BUCKET);
  else items.push(DEFAULT_BUCKET);
  return items;
}

// ---------------------------------------------------------------------------
// Reverse tree

export const TREE_ROOT_BUCKET: ColorBucket = { label: 'Root (target)', colorKey: 'accent' };
export const TREE_PATH_BUCKET: ColorBucket = { label: 'Path from selected node to root', colorKey: 'recordHolder' };

/** Depth band colours; deliberately excludes the root's accent colour. */
const TREE_BAND_KEYS: readonly ColorKey[] = ['primary', 'sociable', 'aspiring', 'muted'];

/** Split depths 1..maxDepth into up to four labelled bands. */
export function treeDepthBands(maxDepth: number): RangeBucket[] {
  const depth = Math.max(1, Math.floor(maxDepth));
  const bandCount = Math.min(TREE_BAND_KEYS.length, depth);
  const bands: RangeBucket[] = [];
  for (let i = 0; i < bandCount; i++) {
    const from = Math.floor((i * depth) / bandCount) + 1;
    const to = Math.floor(((i + 1) * depth) / bandCount);
    bands.push({
      label: from === to ? `Depth ${from}` : `Depth ${from} to ${to}`,
      colorKey: TREE_BAND_KEYS[i] ?? 'muted',
      max: to + 1,
    });
  }
  return bands;
}

export function treeNodeBucket(
  depth: number,
  isRoot: boolean,
  onPath: boolean,
  bands: readonly RangeBucket[]
): ColorBucket {
  if (isRoot) return TREE_ROOT_BUCKET;
  if (onPath) return TREE_PATH_BUCKET;
  return rangeBucket(bands, depth);
}

export function treeLegend(bands: readonly RangeBucket[]): ColorBucket[] {
  return [TREE_ROOT_BUCKET, ...bands, TREE_PATH_BUCKET];
}
