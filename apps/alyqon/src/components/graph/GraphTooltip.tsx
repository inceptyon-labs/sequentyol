/**
 * Hover tooltip for a graph node; positioned by the parent in container coordinates.
 */

import { isColossallyAbundant } from '@sequentyol/math';
import type { ANode } from '../../core/graph';

const TOOLTIP_WIDTH = 220;
const TOOLTIP_HEIGHT = 140;
const TOOLTIP_OFFSET = 12;

export function buildNodeLabel(node: ANode): string {
  const { value, s, class: classification, flags } = node;
  const lines = [value.toLocaleString()];
  if (typeof s === 'number') lines.push(`Leads to ${s.toLocaleString()}`);
  if (classification) lines.push(`${classification.charAt(0).toUpperCase()}${classification.slice(1)}`);
  if (flags?.colossallyAbundant || isColossallyAbundant(value)) lines.push('Colossally abundant');
  if (flags?.perfect) lines.push('Perfect number');
  if (flags?.aspiring) lines.push('Leads to a perfect number');
  if (flags?.amicable) lines.push('Amicable number');
  else if (flags?.sociable) lines.push('Sociable number');
  else if (flags?.inCycle) lines.push('In a loop');
  if (flags?.terminal) lines.push('End of the sequence');
  if (flags?.capped) lines.push('Step limit reached');
  return lines.join('\n');
}

interface GraphTooltipProps {
  node: ANode;
  x: number;
  y: number;
  containerWidth: number;
  containerHeight: number;
}

export function GraphTooltip({ node, x, y, containerWidth, containerHeight }: GraphTooltipProps) {
  const left = Math.min(Math.max(0, x + TOOLTIP_OFFSET), Math.max(0, containerWidth - TOOLTIP_WIDTH));
  const top = Math.min(Math.max(0, y + TOOLTIP_OFFSET), Math.max(0, containerHeight - TOOLTIP_HEIGHT));

  return (
    <div className="absolute z-10 pointer-events-none max-w-[220px]" style={{ left, top }} role="tooltip">
      <div className="rounded-lg theme-panel text-sm leading-snug px-3 py-2 shadow-lg whitespace-pre-line tabular-nums first-line:font-semibold">
        {buildNodeLabel(node)}
      </div>
    </div>
  );
}
