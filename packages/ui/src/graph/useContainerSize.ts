/**
 * Tracks the rendered size of a container element with ResizeObserver.
 * Use it to size canvases and force-graphs to their parent instead of the window.
 */

import { useLayoutEffect, useState, type RefCallback } from 'react';

export interface ContainerSize {
  width: number;
  height: number;
}

export function useContainerSize<T extends HTMLElement = HTMLDivElement>(): {
  ref: RefCallback<T>;
  size: ContainerSize;
} {
  // State, not a ref: the element may mount after the first render.
  const [element, setElement] = useState<T | null>(null);
  const [size, setSize] = useState<ContainerSize>({ width: 0, height: 0 });

  useLayoutEffect(() => {
    if (!element) return;

    const update = () => {
      const rect = element.getBoundingClientRect();
      const next = { width: Math.round(rect.width), height: Math.round(rect.height) };
      setSize((prev) => (prev.width === next.width && prev.height === next.height ? prev : next));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  return { ref: setElement, size };
}
