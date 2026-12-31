/**
 * Talks to the coral worker. While it is drawing, only the newest view request
 * waits, so moving a slider never builds up a queue.
 */

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { posterFileName, POSTER_SIZES } from '../../core/coralPoster';
import type { CoralRequest, CoralResponse } from '../../workers/coral.worker';

type ViewRequest = Extract<CoralRequest, { type: 'view' }>;
type PosterRequest = Extract<CoralRequest, { type: 'poster' }>;

export type PosterStatus = 'idle' | 'drawing' | 'failed' | { readonly width: number; readonly height: number; readonly reduced: boolean };

function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function useCoralWorker(canvas: RefObject<HTMLCanvasElement>) {
  const worker = useRef<Worker | null>(null);
  const busy = useRef(false);
  const waiting = useRef<ViewRequest | null>(null);
  const fileName = useRef('');
  const [failed, setFailed] = useState(false);
  const [poster, setPoster] = useState<PosterStatus>('idle');

  const drawNext = useCallback(() => {
    const next = waiting.current;
    if (!next || busy.current || !worker.current) return;
    waiting.current = null;
    busy.current = true;
    worker.current.postMessage(next);
  }, []);

  useEffect(() => {
    if (typeof OffscreenCanvas === 'undefined') {
      setFailed(true);
      return;
    }
    const current = new Worker(new URL('../../workers/coral.worker.ts', import.meta.url), { type: 'module' });
    worker.current = current;
    current.onerror = () => {
      current.terminate();
      worker.current = null;
      busy.current = false;
      setFailed(true);
      setPoster((last) => (last === 'drawing' ? 'failed' : last));
    };
    current.onmessage = ({ data }: MessageEvent<CoralResponse>) => {
      if (data.type === 'view' || data.type === 'viewFailed') {
        const target = canvas.current;
        const renderer = target?.getContext('bitmaprenderer');
        if (data.type === 'view' && target && renderer) {
          target.width = data.bitmap.width;
          target.height = data.bitmap.height;
          renderer.transferFromImageBitmap(data.bitmap);
        }
        setFailed(data.type === 'viewFailed' || !renderer);
        busy.current = false;
        drawNext();
      } else if (data.type === 'poster') {
        download(data.blob, fileName.current);
        setPoster({ width: data.width, height: data.height, reduced: data.width !== POSTER_SIZES[0]?.width });
      } else {
        setPoster('failed');
      }
    };
    drawNext();
    return () => {
      current.terminate();
      worker.current = null;
      busy.current = false;
    };
  }, [canvas, drawNext]);

  const drawView = useCallback(
    (request: ViewRequest) => {
      waiting.current = request;
      drawNext();
    },
    [drawNext]
  );

  const savePoster = useCallback((request: PosterRequest) => {
    if (!worker.current) {
      setPoster('failed');
      return;
    }
    fileName.current = posterFileName(request.shape);
    setPoster('drawing');
    worker.current.postMessage(request);
  }, []);

  return { failed, poster, drawView, savePoster };
}
