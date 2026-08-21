/**
 * Color helpers for canvas rendering.
 */

import type { ThemeColors } from '@sequentyol/ui';
import type { ANode } from '../../core/graph';
import { isColossallyAbundant } from '../../core/aliquot';

export interface RGB {
  r: number;
  g: number;
  b: number;
}

export function hexToRgb(hex: string): RGB | null {
  const normalized = hex.trim().replace('#', '');
  if (normalized.length !== 6 && normalized.length !== 3) return null;
  const expanded =
    normalized.length === 3 ? normalized.split('').map((c) => c + c).join('') : normalized;
  const num = parseInt(expanded, 16);
  if (Number.isNaN(num)) return null;
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function rgba(hex: string, alpha: number): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

function relativeLuminance({ r, g, b }: RGB): number {
  const toLinear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(l1: number, l2: number): number {
  const [bright, dark] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (bright + 0.05) / (dark + 0.05);
}

/** Picks text or background color, whichever contrasts more with the node fill. */
export function labelColorFor(fill: string, colors: ThemeColors): string {
  const nodeRgb = hexToRgb(fill);
  const textRgb = hexToRgb(colors.text);
  const bgRgb = hexToRgb(colors.bg);
  if (!nodeRgb || !textRgb || !bgRgb) return colors.text;

  const nodeLum = relativeLuminance(nodeRgb);
  const withText = contrastRatio(nodeLum, relativeLuminance(textRgb));
  const withBg = contrastRatio(nodeLum, relativeLuminance(bgRgb));
  return withText >= withBg ? colors.text : colors.bg;
}

export function nodeColorFor(node: ANode, colors: ThemeColors): string {
  const flags = node.flags;
  if (flags?.colossallyAbundant || isColossallyAbundant(node.value)) return colors.colossallyAbundant;
  if (flags?.perfect) return colors.perfect;
  if (flags?.aspiring) return colors.aspiring;
  if (flags?.amicable) return colors.amicable;
  if (flags?.sociable) return colors.sociable;
  if (flags?.inCycle) return colors.cycle;
  if (node.class === 'abundant') return colors.accent;
  if (flags?.terminal) return colors.edge;
  return colors.primary;
}
