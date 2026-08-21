/**
 * Hover tooltip for a graph node; positioned by the parent in container coordinates.
 */

import { isColossallyAbundant } from '../../core/aliquot';
import type { ANode } from '../../core/graph';

const TOOLTIP_WIDTH = 220;
const TOOLTIP_HEIGHT = 140;
const TOOLTIP_OFFSET = 12;

export function buildNodeLabel(node: ANode): string {
  const { value, s, class: classification, flags } = node;
  const lines = [`Value: ${value.toLocaleString()}`];
  if (typeof s === 'number') lines.push(`s(n): ${s.toLocaleString()}`);
  if (classification) lines.push(`Class: ${classification}`);
  if (flags?.colossallyAbundant || isColossallyAbundant(value)) lines.push('💎 Colossally Abundant');
  if (flags?.perfect) lines.push('✨ Perfect Number');
  if (flags?.aspiring) lines.push('⭐ Aspiring Number');
  if (flags?.amicable) lines.push('💕 Amicable Number');
  else if (flags?.sociable) lines.push('🔗 Sociable Number');
  else if (flags?.inCycle) lines.push('🔄 In Cycle');
  if (flags?.terminal) lines.push('⚡ Terminal');
  if (flags?.capped) lines.push('⏸ Step limit reached');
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
      <div className="rounded-lg theme-panel text-xs leading-snug px-3 py-2 shadow-lg whitespace-pre-line">
        {buildNodeLabel(node)}
      </div>
    </div>
  );
}
