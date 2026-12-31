/**
 * Resizable sidebar: a drag/keyboard separator and a tab to hide it on wide viewports,
 * a toggleable overlay drawer on narrow ones.
 */

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { GLIDE, SidebarTab, useFocusTrap, useMotionReady } from '@sequentyol/ui';
import { NARROW_VIEWPORT_QUERY, useMediaQuery } from '../hooks/useMediaQuery';

interface ResizableSidebarProps {
  readonly side: 'left' | 'right';
  readonly label: string;
  readonly width: number;
  readonly onWidthChange: (width: number) => void;
  readonly minWidth?: number;
  readonly maxWidth?: number;
  /** Whether it shows on wide viewports */
  readonly open: boolean;
  readonly onToggle: () => void;
  readonly drawerOpen: boolean;
  readonly onDrawerClose: () => void;
  readonly children: ReactNode;
}

const KEY_STEP = 16;

export function ResizableSidebar({
  side,
  label,
  width,
  onWidthChange,
  minWidth = 200,
  maxWidth = 500,
  open,
  onToggle,
  drawerOpen,
  onDrawerClose,
  children,
}: ResizableSidebarProps) {
  const isNarrow = useMediaQuery(NARROW_VIEWPORT_QUERY);
  const ready = useMotionReady();
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onDrawerClose);
  onCloseRef.current = onDrawerClose;
  const handleEscape = useCallback(() => onCloseRef.current(), []);
  useFocusTrap(isNarrow && drawerOpen, drawerRef, closeRef, handleEscape);

  const clamp = (w: number) => Math.min(maxWidth, Math.max(minWidth, Math.round(w)));

  useEffect(() => {
    document.body.style.userSelect = isResizing ? 'none' : '';
    return () => {
      document.body.style.userSelect = '';
    };
  }, [isResizing]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsResizing(true);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isResizing || !sidebarRef.current) return;
    const rect = sidebarRef.current.getBoundingClientRect();
    onWidthChange(clamp(side === 'left' ? e.clientX - rect.left : rect.right - e.clientX));
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.releasePointerCapture(e.pointerId);
    setIsResizing(false);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const grow = side === 'left' ? 'ArrowRight' : 'ArrowLeft';
    const shrink = side === 'left' ? 'ArrowLeft' : 'ArrowRight';
    let next: number | undefined;
    if (e.key === grow) next = width + KEY_STEP;
    else if (e.key === shrink) next = width - KEY_STEP;
    else if (e.key === 'Home') next = minWidth;
    else if (e.key === 'End') next = maxWidth;
    if (next === undefined) return;
    e.preventDefault();
    onWidthChange(clamp(next));
  };

  if (isNarrow) {
    const outside = side === 'left' ? '-100%' : '100%';
    return (
      <AnimatePresence>
        {drawerOpen && (
          <m.div
            key="shade"
            className="fixed inset-0 z-30 bg-black/40"
            onClick={onDrawerClose}
            aria-hidden="true"
            initial={ready ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
        )}
        {drawerOpen && (
          <m.div
            key="drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className={`fixed inset-y-0 ${side === 'left' ? 'left-0' : 'right-0'} z-40 flex w-[min(22rem,88vw)] flex-col bg-theme-panel shadow-xl`}
            initial={ready ? { x: outside } : false}
            animate={{ x: 0 }}
            exit={{ x: outside }}
            transition={GLIDE}
          >
            <div className="flex items-center justify-between border-b border-theme-border py-2 pl-4 pr-2">
              <h2 className="font-semibold theme-heading">{label}</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onDrawerClose}
                aria-label={`Close ${label}`}
                className="theme-button-ghost rounded-lg px-3 py-1.5 text-sm font-medium"
              >
                Close
              </button>
            </div>
            <div className="min-h-0 flex-1">{children}</div>
          </m.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <div ref={sidebarRef} className="relative flex-shrink-0" style={{ width: open ? width : 0 }}>
      {/* Stays mounted while hidden, so typed numbers and the scroll position survive. */}
      <div className={open ? 'h-full' : 'hidden'}>{children}</div>
      {open && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={`Resize ${label}`}
          aria-valuenow={width}
          aria-valuemin={minWidth}
          aria-valuemax={maxWidth}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          className={`absolute top-0 bottom-0 w-1.5 cursor-col-resize z-10 touch-none hover:bg-theme-primary focus-visible:bg-theme-primary ${
            side === 'left' ? 'right-0' : 'left-0'
          } ${isResizing ? 'bg-theme-primary' : 'bg-transparent'}`}
        />
      )}
      <SidebarTab side={side} name={label.toLowerCase()} open={open} width={width} onToggle={onToggle} />
    </div>
  );
}
