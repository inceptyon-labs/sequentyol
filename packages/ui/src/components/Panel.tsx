/**
 * Collapsible panel component
 */

import { useEffect, useId, useState, type ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { GLIDE, useMotionReady } from '../motion';

interface PanelProps {
  title: string;
  children: ReactNode;
  /** Optional one-line description shown under the title */
  description?: string;
  defaultOpen?: boolean;
  /** When set, the open/closed state is remembered in localStorage under this key */
  storageKey?: string;
  className?: string;
  /** Applied to the content container (use for spacing between sections) */
  contentClassName?: string;
  /** Optional element rendered at the right of the header, before the chevron */
  headerExtra?: ReactNode;
}

function readStored(key: string | undefined, fallback: boolean): boolean {
  if (!key || typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : raw === 'true';
  } catch {
    return fallback;
  }
}

export function Panel({
  title,
  children,
  description,
  defaultOpen = true,
  storageKey,
  className = '',
  contentClassName = '',
  headerExtra,
}: PanelProps) {
  const [isOpen, setIsOpen] = useState(() => readStored(storageKey, defaultOpen));
  const contentId = useId();
  const ready = useMotionReady();

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, String(isOpen));
    } catch {
      // storage unavailable; state stays in memory
    }
  }, [isOpen, storageKey]);

  return (
    <section className={`border-b border-theme-border ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left font-semibold hover:bg-theme-hover"
        aria-expanded={isOpen}
        aria-controls={contentId}
      >
        <span className="min-w-0">
          <span className="block theme-heading">{title}</span>
          {description && <span className="block text-xs font-normal theme-muted">{description}</span>}
        </span>
        <span className="flex items-center gap-2 flex-shrink-0">
          {headerExtra}
          <span
            className={`transform transition-transform duration-200 theme-muted ${
              isOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </span>
        </span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <m.div
            id={contentId}
            className="overflow-hidden"
            initial={ready ? { height: 0, opacity: 0 } : false}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={GLIDE}
          >
            <div className={`px-4 pb-4 ${contentClassName}`}>{children}</div>
          </m.div>
        )}
      </AnimatePresence>
    </section>
  );
}
