import { useEffect, useState, type RefCallback } from 'react';

/** Turns true once the element is within `margin` of the screen, and stays true. */
export function useNear<T extends HTMLElement>(margin: string): { ref: RefCallback<T>; near: boolean } {
  const [element, setElement] = useState<T | null>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!element || near) return;
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setNear(true), { rootMargin: margin });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, near, margin]);

  return { ref: setElement, near };
}
