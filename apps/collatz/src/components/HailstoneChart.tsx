/**
 * Hailstone view: each path as a line, with a race that runs along the lines to 1
 */

import { useEffect, useRef, useState } from 'react';
import { useCollatzStore, MAX_COMPARED } from '../state/store';
import { describeFinish } from '../core';
import { REDUCED_MOTION_QUERY } from '../hooks/useMediaQuery';
import { RaceChart, type RaceChartHandle } from './hailstone/RaceChart';
import { RaceControls, STEPS_PER_SECOND, type RaceSpeed } from './hailstone/RaceControls';
import { Standings } from './hailstone/Standings';
import { createRaceSound, type RaceSound } from './hailstone/raceSound';
import { useLineup, type Lineup } from './hailstone/useLineup';
import { useRacePlayer, type RacePlayer } from './hailstone/useRacePlayer';

function describe({ runners, reference }: Lineup): string {
  const parts = runners.map(({ startValue, totalStoppingTime, peak, terminated }) =>
    terminated
      ? `${startValue.toLocaleString()} takes ${totalStoppingTime} steps to reach 1 and peaks at ${peak.toLocaleString()}.`
      : `${startValue.toLocaleString()} is followed for ${totalStoppingTime} steps and does not reach 1.`
  );
  if (reference) parts.push(`${reference.startValue.toLocaleString()} is shown for comparison.`);
  return `Hailstone chart. ${parts.join(' ')}`;
}

export function HailstoneChart() {
  const lineup = useLineup();
  const { runners, length } = lineup;
  const scale = useCollatzStore((s) => s.hailstoneScale);
  const comparedCount = useCollatzStore((s) => s.comparedNumbers.length);
  const setRace = useCollatzStore((s) => s.setRace);
  const removeCompare = useCollatzStore((s) => s.removeCompare);
  const clearCompare = useCollatzStore((s) => s.clearCompare);

  const [speed, setSpeed] = useState<RaceSpeed>('normal');
  const [soundOn, setSoundOn] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const chart = useRef<RaceChartHandle>(null);
  const slider = useRef<HTMLInputElement>(null);
  const sound = useRef<RaceSound | null>(null);

  const player: RacePlayer = useRacePlayer({
    length,
    stepsPerSecond: STEPS_PER_SECOND[speed],
    onFrame: (position) => {
      chart.current?.draw(position);
      if (slider.current) slider.current.value = String(Math.floor(position));
      if (!player.playing || !sound.current) return;
      const step = Math.floor(position);
      const highest = runners.reduce((max, r) => Math.max(max, r.peak), 2);
      sound.current.play(step, runners.map((r) => r.chain[step] ?? null), highest);
    },
    onStop: () => sound.current?.silence(),
    onFinish: () => setAnnouncement(describeFinish(runners)),
  });
  const { playing, pause, restart, seek } = player;

  // A new line-up starts from the finished chart, or runs by itself when a link opened it.
  useEffect(() => {
    const { autoplayRace } = useCollatzStore.getState();
    if (autoplayRace && !window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      restart();
    } else {
      pause();
      seek(length);
    }
  }, [lineup.key, length, pause, restart, seek]);

  useEffect(() => {
    if (playing) setAnnouncement('');
  }, [playing]);

  useEffect(
    () => () => {
      sound.current?.close();
      sound.current = null;
    },
    []
  );

  // After a phone call or a locked screen, sound only comes back from a click.
  const withSound = (start: () => void) => () => {
    sound.current?.wake();
    start();
  };

  const toggleSound = (on: boolean) => {
    sound.current?.close();
    sound.current = on ? createRaceSound(MAX_COMPARED) : null;
    setSoundOn(on);
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-theme-bg theme-scrollbar">
      {runners.length === 0 ? (
        <p className="flex flex-1 items-center justify-center p-4 text-center text-theme-muted">
          Add a number below to see its path to 1
        </p>
      ) : (
        <RaceChart
          ref={chart}
          series={lineup.series}
          scale={scale}
          title={runners.length > 1 ? 'Race to 1' : `Hailstone sequence for ${runners[0]?.startValue.toLocaleString()}`}
          description={describe(lineup)}
          position={player.position}
        />
      )}
      <div className="space-y-3 border-t border-theme-border bg-theme-panel px-4 py-3">
        {runners.length > 0 && (
          <RaceControls
            player={{ ...player, play: withSound(player.play), restart: withSound(restart) }}
            length={length}
            axisLength={Math.max(...lineup.series.map((s) => s.values.length - 1))}
            slider={slider}
            speed={speed}
            onSpeedChange={setSpeed}
            soundOn={soundOn}
            onSoundChange={toggleSound}
          />
        )}
        <Standings
          lineup={lineup}
          step={player.step}
          canRemove={comparedCount > 0}
          onAdd={(n) => setRace([...runners.map((r) => r.startValue), n])}
          onRemove={removeCompare}
          onClear={clearCompare}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
