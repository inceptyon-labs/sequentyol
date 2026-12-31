import type { Size } from './space';

/** Width of a digit in the label font, as a share of the font size */
const DIGIT = 0.62;
const LABEL_PX = 12;
const SMALLEST_LABEL_PX = 9;

/** Room a number needs at a given zoom. A label that does not fit inside its dot is drawn below it (see renderNode). */
export function labelSpace(label: string, radius: number, scale: number): Size {
  if ((label.length * DIGIT * SMALLEST_LABEL_PX) / scale <= radius * 1.7) return { radius, halfWidth: radius, below: radius };
  const font = LABEL_PX / scale;
  return {
    radius,
    halfWidth: Math.max(radius, (label.length * DIGIT * font + font * 0.8) / 2),
    below: radius + font * 1.75,
  };
}
