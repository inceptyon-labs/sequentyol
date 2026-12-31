/**
 * Tab on the edge of the sidebar that hides it, and stays at the edge of the
 * window to bring it back.
 */

interface SidebarTabProps {
  open: boolean;
  /** Where the sidebar ends, in pixels */
  left: number;
  onToggle: () => void;
}

export function SidebarTab({ open, left, onToggle }: SidebarTabProps) {
  const label = open ? 'Hide sidebar' : 'Show sidebar';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-expanded={open}
      title={label}
      className="absolute top-1/2 z-20 flex h-14 w-6 -translate-y-1/2 items-center justify-center rounded-r-lg border border-l-0 border-theme-border bg-theme-panel theme-muted hover:bg-theme-hover hover:text-theme-text"
      style={{ left: open ? left - 1 : 0 }}
    >
      <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={open ? 'M8 1.5 3.5 6 8 10.5' : 'M4 1.5 8.5 6 4 10.5'} />
      </svg>
    </button>
  );
}
