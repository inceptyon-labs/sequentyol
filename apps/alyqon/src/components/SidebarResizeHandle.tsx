/**
 * SidebarResizeHandle - pointer + keyboard resizable divider
 */

import { useState, type KeyboardEvent, type PointerEvent } from 'react';

interface SidebarResizeHandleProps {
  width: number;
  min: number;
  max: number;
  onResize: (width: number) => void;
  /** Left edge of the sidebar in viewport coordinates */
  getLeft: () => number;
}

const KEY_STEP = 16;

export function SidebarResizeHandle({ width, min, max, onResize, getLeft }: SidebarResizeHandleProps) {
  const [dragging, setDragging] = useState(false);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    onResize(event.clientX - getLeft());
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setDragging(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      onResize(width - KEY_STEP);
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      onResize(width + KEY_STEP);
      event.preventDefault();
    } else if (event.key === 'Home') {
      onResize(min);
      event.preventDefault();
    } else if (event.key === 'End') {
      onResize(max);
      event.preventDefault();
    }
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize sidebar"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={width}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      className="hidden lg:block absolute top-0 -right-1 w-2 h-full cursor-col-resize group z-20 focus:outline-none"
      style={{ userSelect: 'none', touchAction: 'none' }}
    >
      <div
        className={`absolute inset-y-0 left-1/2 -translate-x-1/2 w-1 transition-colors ${
          dragging ? 'bg-theme-primary' : 'bg-transparent group-hover:bg-theme-primary group-focus-visible:bg-theme-primary'
        }`}
      />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-14 rounded-full bg-theme-primary opacity-0 group-hover:opacity-60 group-focus-visible:opacity-60 transition-opacity flex items-center justify-center">
        <div className="w-0.5 h-7 rounded-full bg-theme-panel" />
      </div>
    </div>
  );
}
