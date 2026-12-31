/**
 * Play, restart, step slider, speed and sound for the race
 */

import type { RefObject } from 'react';
import { Button } from '@sequentyol/ui';
import { SegmentedControl } from '../settings/SegmentedControl';
import { Switch } from '../settings/Switch';
import { PADDING } from './scales';
import type { RacePlayer } from './useRacePlayer';

export const STEPS_PER_SECOND = { slow: 4, normal: 12, fast: 40 } as const;
export type RaceSpeed = keyof typeof STEPS_PER_SECOND;

/** Lines the slider up with the race's part of the chart's step axis, allowing for half the width of its handle. */
const PANEL_PADDING = 16;
const HALF_HANDLE = 8;
const SLIDER_LEFT = PADDING.left - PANEL_PADDING - HALF_HANDLE;
const OUTSIDE_AXIS = PADDING.left + PADDING.right - 2 * PANEL_PADDING;

function sliderStyle(length: number, axisLength: number) {
  const share = axisLength > 0 ? length / axisLength : 1;
  return { marginLeft: SLIDER_LEFT, width: `calc((100% - ${OUTSIDE_AXIS}px) * ${share} + ${2 * HALF_HANDLE}px)` };
}

interface RaceControlsProps {
  readonly player: RacePlayer;
  readonly length: number;
  /** Last step on the chart, which is later than the race when a longer path is shown for comparison */
  readonly axisLength: number;
  readonly slider: RefObject<HTMLInputElement>;
  readonly speed: RaceSpeed;
  readonly onSpeedChange: (speed: RaceSpeed) => void;
  readonly soundOn: boolean;
  readonly onSoundChange: (on: boolean) => void;
}

export function RaceControls({ player, length, axisLength, slider, speed, onSpeedChange, soundOn, onSoundChange }: RaceControlsProps) {
  const { playing, step, play, pause, restart, seek } = player;

  return (
    <div className="space-y-2" role="group" aria-label="Race controls">
      <input
        ref={slider}
        type="range"
        min={0}
        max={length}
        step={1}
        defaultValue={length}
        onChange={(e) => {
          pause();
          seek(Number(e.target.value));
        }}
        aria-label="Race step"
        aria-valuetext={`Step ${step} of ${length}`}
        className="block"
        style={sliderStyle(length, axisLength)}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button size="sm" className="w-16" disabled={length === 0} onClick={playing ? pause : play}>
          {playing ? 'Pause' : 'Play'}
        </Button>
        <Button size="sm" variant="secondary" disabled={length === 0} onClick={restart} className="-ml-2">
          Restart
        </Button>
        <span className="ml-auto text-sm text-theme-muted tabular-nums sm:ml-0 sm:mr-auto">
          Step {step.toLocaleString()} of {length.toLocaleString()}
        </span>
        <SegmentedControl
          label="Race speed"
          value={speed}
          onChange={onSpeedChange}
          options={[
            { value: 'slow', label: 'Slow' },
            { value: 'normal', label: 'Normal' },
            { value: 'fast', label: 'Fast' },
          ]}
        />
        <div className="ml-auto w-24 sm:ml-0">
          <Switch label="Sound" checked={soundOn} onChange={onSoundChange} />
        </div>
      </div>
    </div>
  );
}
