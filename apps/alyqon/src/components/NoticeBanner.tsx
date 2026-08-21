/**
 * Renders the store-level notice (info / warning / error) with a dismiss button.
 */

import { useStore } from '../state/store';

const KIND_CLASS = {
  info: 'theme-notice',
  warning: 'theme-notice-warning',
  error: 'theme-notice-error',
} as const;

export function NoticeBanner() {
  const notice = useStore((s) => s.notice);
  const setNotice = useStore((s) => s.setNotice);

  if (!notice) return null;

  return (
    <div
      role={notice.kind === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={`flex items-start gap-2 rounded-lg px-3 py-2 text-sm ${KIND_CLASS[notice.kind]}`}
    >
      <span className="flex-1">{notice.text}</span>
      <button
        type="button"
        onClick={() => setNotice(null)}
        className="flex-shrink-0 rounded px-1 leading-none theme-muted hover:opacity-80 focus:outline-none focus:ring-2"
        aria-label="Dismiss notice"
      >
        ×
      </button>
    </div>
  );
}
