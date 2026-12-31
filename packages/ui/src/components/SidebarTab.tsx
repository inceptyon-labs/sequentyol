/**
 * Tab on the edge of a sidebar that hides it, and stays at the edge of the
 * window to bring it back.
 */

interface SidebarTabProps {
  open: boolean;
  /** Width of the sidebar, in pixels */
  width: number;
  onToggle: () => void;
  side?: 'left' | 'right';
  /** What the sidebar holds, for the tooltip and screen readers */
  name?: string;
}

const POINT_LEFT = 'M8 1.5 3.5 6 8 10.5';
const POINT_RIGHT = 'M4 1.5 8.5 6 4 10.5';

export function SidebarTab({ open, width, onToggle, side = 'left', name = 'sidebar' }: SidebarTabProps) {
  const label = `${open ? 'Hide' : 'Show'} ${name}`;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-expanded={open}
      title={label}
      className={`absolute top-1/2 z-20 flex h-14 w-6 -translate-y-1/2 items-center justify-center border border-theme-border bg-theme-panel theme-muted hover:bg-theme-hover hover:text-theme-text ${
        side === 'left' ? 'rounded-r-lg border-l-0' : 'rounded-l-lg border-r-0'
      }`}
      style={{ [side]: open ? width - 1 : 0 }}
    >
      <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={open === (side === 'left') ? POINT_LEFT : POINT_RIGHT} />
      </svg>
    </button>
  );
}
