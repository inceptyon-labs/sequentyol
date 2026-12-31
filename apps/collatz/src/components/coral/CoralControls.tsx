/**
 * Coral controls: how many numbers, how far each step turns, a random shape and the print file
 */

import { useId } from 'react';
import { Button } from '@sequentyol/ui';
import { CORAL_ANGLE, CORAL_COUNT, type CoralShape } from '../../core';
import type { PosterStatus } from './useCoralWorker';

interface CoralControlsProps {
  readonly shape: CoralShape;
  readonly onChange: (shape: Partial<CoralShape>) => void;
  readonly poster: PosterStatus;
  readonly onSave: () => void;
}

interface SliderProps {
  readonly label: string;
  readonly value: number;
  readonly text: string;
  readonly range: { readonly min: number; readonly max: number; readonly step: number };
  readonly onChange: (value: number) => void;
}

function Slider({ label, value, text, range, onChange }: SliderProps) {
  const id = useId();
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <label htmlFor={id} className="font-medium theme-muted">{label}</label>
        <span className="tabular-nums text-theme-text">{text}</span>
      </div>
      <input
        id={id}
        type="range"
        {...range}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-valuetext={text}
        className="w-full"
      />
    </div>
  );
}

/** Odd steps are rarer than even ones, so they need a wider turn for the coral to stay open. */
function randomAngles(): Pick<CoralShape, 'even' | 'odd'> {
  const toStep = (angle: number) => Math.round(angle / CORAL_ANGLE.step) * CORAL_ANGLE.step;
  const even = 4 + Math.random() * 14;
  return { even: toStep(even), odd: Math.min(CORAL_ANGLE.max, toStep(even * (1.45 + Math.random() * 0.75))) };
}

function posterMessage(poster: PosterStatus): string {
  if (poster === 'idle') return 'A3 size, 300 dots per inch';
  if (poster === 'drawing') return 'Drawing the print file…';
  if (poster === 'failed') return 'This browser could not make the print file.';
  const size = `${poster.width.toLocaleString()} × ${poster.height.toLocaleString()} pixels`;
  return poster.reduced
    ? `This browser cannot make an A3 image at full size, so this one is smaller: ${size}.`
    : `Saved: ${size}.`;
}

export function CoralControls({ shape, onChange, poster, onSave }: CoralControlsProps) {
  return (
    <>
      <Slider
        label="Numbers"
        value={shape.count}
        text={`1 to ${shape.count.toLocaleString()}`}
        range={CORAL_COUNT}
        onChange={(count) => onChange({ count })}
      />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
        <Slider
          label="Even turn"
          value={shape.even}
          text={`${shape.even}° left`}
          range={CORAL_ANGLE}
          onChange={(even) => onChange({ even })}
        />
        <Slider
          label="Odd turn"
          value={shape.odd}
          text={`${shape.odd}° right`}
          range={CORAL_ANGLE}
          onChange={(odd) => onChange({ odd })}
        />
      </div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
        <Button variant="secondary" onClick={() => onChange(randomAngles())} className="!px-2">
          Surprise me
        </Button>
        <Button onClick={onSave} disabled={poster === 'drawing'} className="!px-2">
          Save for print
        </Button>
      </div>
      <p role="status" className="text-xs text-theme-muted">{posterMessage(poster)}</p>
    </>
  );
}
