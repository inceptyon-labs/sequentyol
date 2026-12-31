/**
 * Coral view: every path from 1 up to a chosen number, merged into one drawing
 */

import { useEffect, useMemo, useRef } from 'react';
import { useContainerSize, useTheme } from '@sequentyol/ui';
import { useCollatzStore } from '../state/store';
import type { PosterColors } from '../core/coralPoster';
import { CoralControls } from './coral/CoralControls';
import { useCoralWorker } from './coral/useCoralWorker';

/** Drawn at twice the size on every screen: the finest twigs are thinner than one pixel. */
const PIXEL_RATIO = 2;
/** Keeps the drawing on very large screens to about 64 MB. */
const MAX_PIXELS = 16_000_000;

export function CoralView() {
  const { ref, size } = useContainerSize<HTMLDivElement>();
  const { themeColors } = useTheme();
  const shape = useCollatzStore((s) => s.coral);
  const setCoral = useCollatzStore((s) => s.setCoral);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { failed, poster, drawView, savePoster } = useCoralWorker(canvas);

  const colors = useMemo<PosterColors>(
    () => ({
      background: themeColors.bg,
      caption: themeColors.muted,
      stops: [themeColors.primary, themeColors.cycle, themeColors.perfect],
    }),
    [themeColors]
  );

  useEffect(() => {
    if (size.width === 0 || size.height === 0) return;
    const ratio = Math.min(PIXEL_RATIO, Math.sqrt(MAX_PIXELS / (size.width * size.height)));
    drawView({
      type: 'view',
      shape,
      colors,
      width: Math.round(size.width * ratio),
      height: Math.round(size.height * ratio),
    });
  }, [shape, colors, size.width, size.height, drawView]);

  return (
    <div className="flex h-full flex-col bg-theme-bg lg:flex-row-reverse">
      <div ref={ref} className="relative min-h-0 flex-1">
        <canvas
          ref={canvas}
          role="img"
          aria-label={`Branching drawing of the Collatz paths from 1 to ${shape.count.toLocaleString()}. Every path starts at 1 at the bottom. Even numbers turn it ${shape.even} degrees left and odd numbers ${shape.odd} degrees right.`}
          className="absolute inset-0 h-full w-full"
        />
        {failed && (
          <p role="alert" className="absolute inset-0 flex items-center justify-center p-4 text-center text-theme-muted">
            This browser could not draw the coral
          </p>
        )}
      </div>

      <aside
        aria-label="Coral"
        className="flex-shrink-0 space-y-3 border-t border-theme-border bg-theme-panel p-4 theme-scrollbar lg:w-72 lg:space-y-4 lg:overflow-y-auto lg:border-r lg:border-t-0"
      >
        <CoralControls
          shape={shape}
          onChange={setCoral}
          poster={poster}
          onSave={() => savePoster({ type: 'poster', shape, colors })}
        />
        <p className="hidden text-sm text-theme-muted lg:block">
          Every path starts at 1, at the bottom, and grows outwards. An even number turns the line left. An odd number
          turns it right. Paths that share numbers share a line, and the more paths it carries, the thicker it is.
        </p>
      </aside>
    </div>
  );
}
