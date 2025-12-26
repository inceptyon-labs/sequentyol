/**
 * Alyqon - Main application component
 * Visual explorer for aliquot sums and iterative sequences
 */

import { useState, useEffect, useRef } from 'react';
import { GraphView } from './components/GraphView';
import { SequencePanel } from './components/SequencePanel';
import { SettingsPanel } from './components/SettingsPanel';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { NodeModal } from './components/NodeModal';
import { ComputePanel } from './components/ComputePanel';
import { SupportButton } from './components/SupportButton';
import logo from '../assets/logo.png';

const MIN_SIDEBAR_WIDTH = 320;
const MAX_SIDEBAR_WIDTH = 600;
const DEFAULT_SIDEBAR_WIDTH = 384; // 96 in Tailwind = 384px

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const stored = localStorage.getItem('alyqon:sidebarWidth');
    return stored ? parseInt(stored, 10) : DEFAULT_SIDEBAR_WIDTH;
  });
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Save sidebar width to localStorage
  useEffect(() => {
    localStorage.setItem('alyqon:sidebarWidth', sidebarWidth.toString());
  }, [sidebarWidth]);

  // Handle resize dragging
  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!sidebarRef.current) return;
      const newWidth = e.clientX - sidebarRef.current.getBoundingClientRect().left;
      const clampedWidth = Math.max(MIN_SIDEBAR_WIDTH, Math.min(MAX_SIDEBAR_WIDTH, newWidth));
      setSidebarWidth(clampedWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        backgroundColor: 'var(--color-bg)',
        cursor: isResizing ? 'col-resize' : 'default',
      }}
    >
      {/* Modal overlay */}
      <NodeModal />
      {/* Header */}
      <header className="theme-panel border-b sticky top-0 z-20">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-1">
              <img src={logo} alt="Alyqon Logo" className="h-10 w-10" />
              <h1 className="text-3xl font-bold tracking-tight theme-heading" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                LYQON
              </h1>
              <div className="text-sm theme-muted hidden sm:block ml-3">
                Aliquot Sequence Explorer
              </div>
            </div>

            <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
              <ThemeSwitcher />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row w-full relative z-0">
        {/* Left Sidebar - Resizable on Desktop */}
        <div
          ref={sidebarRef}
          className={`relative z-0 ${isSidebarOpen ? 'block' : 'hidden lg:hidden'} lg:block`}
          style={
            isSidebarOpen
              ? {
                  width: window.innerWidth >= 1024 ? `${sidebarWidth}px` : 'auto',
                  minWidth: window.innerWidth >= 1024 ? `${MIN_SIDEBAR_WIDTH}px` : 'auto',
                  flexShrink: 0,
                  transition: isResizing ? 'none' : 'width 0.3s ease-in-out',
                  borderRight: '1px solid var(--color-border)',
                }
              : { width: 0, overflow: 'hidden', borderRight: 'none' }
          }
        >
          <aside className="h-full overflow-y-auto overflow-x-hidden p-6">
            <div className="space-y-6">
              <ComputePanel />
              <SequencePanel />
              <SettingsPanel />
            </div>
          </aside>

          {/* Resize Handle - Desktop Only */}
          {isSidebarOpen && (
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                setIsResizing(true);
              }}
              className="hidden lg:block absolute top-0 right-0 w-2 h-full cursor-col-resize group z-20"
              style={{
                userSelect: 'none',
                touchAction: 'none',
              }}
            >
              {/* Hover target - wider for easier grabbing */}
              <div className="absolute inset-0 -left-1 -right-1" />
              {/* Visual indicator */}
              <div className={`absolute inset-y-0 right-0 w-1 transition-colors ${isResizing ? 'bg-blue-500' : 'bg-gray-300 group-hover:bg-blue-400'}`} />
              {/* Center grip indicator */}
              <div className="absolute top-1/2 right-0 transform translate-x-1/2 -translate-y-1/2 w-6 h-16 rounded-full bg-blue-500 opacity-0 group-hover:opacity-60 transition-opacity flex items-center justify-center">
                <div className="w-1 h-8 bg-white rounded-full" />
              </div>
            </div>
          )}
        </div>

        {/* Toggle Button - Always visible, positioned based on sidebar state */}
        <button
          onClick={() => { setIsSidebarOpen(!isSidebarOpen); }}
          className="hidden lg:flex absolute top-4 z-30 p-2 rounded-lg theme-button shadow-lg hover:scale-110 transition-all"
          style={{
            left: isSidebarOpen ? `${sidebarWidth - 16}px` : '0px',
          }}
          aria-label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          title={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {isSidebarOpen ? (
              // Chevron left (close)
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            ) : (
              // Chevron right (open)
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            )}
          </svg>
        </button>

        {/* Center - Graph View */}
        <div className="flex-1 min-h-[400px] lg:min-h-[600px] p-6">
          <GraphView />
        </div>
      </main>

      {/* Footer */}
      <footer className="theme-panel border-t mt-auto">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col gap-4">
            {/* Support Section */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
              <span className="text-sm theme-muted">Support development:</span>
              <SupportButton />
            </div>

            {/* Info Row */}
            <div className="flex flex-col sm:flex-row gap-2 items-center justify-between text-sm theme-muted border-t border-current/10 pt-4">
              <div>
                Brought to you by Inceptyon Labs
              </div>
              <div className="flex items-center gap-4">
                <a
                  href="https://en.wikipedia.org/wiki/Aliquot_sequence"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline theme-primary"
                >
                  About Aliquot Sequences
                </a>
                <span>•</span>
                <span>Local & Offline</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
