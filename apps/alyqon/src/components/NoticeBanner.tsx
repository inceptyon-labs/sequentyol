/**
 * Renders the store-level notice (info / warning / error) with a dismiss button.
 */

import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useMotionReady } from '@sequentyol/ui';
import { useStore } from '../state/store';

const KIND_CLASS = {
  info: 'theme-notice',
  warning: 'theme-notice-warning',
  error: 'theme-notice-error',
} as const;

export function NoticeBanner() {
  const notice = useStore((s) => s.notice);
  const setNotice = useStore((s) => s.setNotice);
  const ready = useMotionReady();

  return (
    <AnimatePresence initial={false}>
      {notice && (
        <m.div
          role={notice.kind === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`overflow-hidden text-sm ${KIND_CLASS[notice.kind]}`}
          initial={ready ? { height: 0 } : false}
          animate={{ height: 'auto' }}
          exit={{ height: 0 }}
        >
          <div className="flex items-start gap-2 px-4 py-3">
            <span className="flex-1">{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="flex-shrink-0 rounded px-1.5 text-lg leading-none theme-muted hover:text-theme-text"
              aria-label="Dismiss notice"
            >
              ×
            </button>
          </div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
