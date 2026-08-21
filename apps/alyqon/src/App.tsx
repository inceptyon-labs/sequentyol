/**
 * Alyqon - Main application component
 * Visual explorer for aliquot sums and iterative sequences
 */

import { useRef } from 'react';
import { Footer, ThemeSwitcher, useTheme } from '@sequentyol/ui';
import { GraphView } from './components/GraphView';
import { SequencePanel } from './components/SequencePanel';
import { SettingsPanel } from './components/SettingsPanel';
import { NodeModal } from './components/NodeModal';
import { ComputePanel } from './components/ComputePanel';
import { NoticeBanner } from './components/NoticeBanner';
import { JumpToNumber } from './components/JumpToNumber';
import { SidebarResizeHandle } from './components/SidebarResizeHandle';
import { useMediaQuery } from './hooks/useMediaQuery';
import { MAX_SIDEBAR_WIDTH, MIN_SIDEBAR_WIDTH, useStore } from './state/store';
import logo from '../assets/logo.png';

function App() {
  const { theme, setTheme } = useTheme();
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const sidebarWidth = useStore((s) => s.sidebarWidth);
  const setSidebarWidth = useStore((s) => s.setSidebarWidth);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const sidebarRef = useRef<HTMLDivElement>(null);

  const showSidebar = !isDesktop || sidebarOpen;

  return (
    <div className="min-h-screen flex flex-col bg-theme-bg">
      <NodeModal />

      <header className="theme-panel border-b sticky top-0 z-20">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="flex items-center gap-1">
              <img src={logo} alt="" className="h-10 w-10" />
              <h1 className="text-3xl font-bold tracking-tight theme-heading" style={{ fontFamily: 'Orbitron, sans-serif' }}>
                LYQON
              </h1>
              <div className="text-sm theme-muted hidden sm:block ml-3">Aliquot Sequence Explorer</div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={toggleSidebar}
                className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-sm font-medium theme-button-secondary"
                aria-pressed={sidebarOpen}
                aria-label={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
                title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={sidebarOpen ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'}
                  />
                </svg>
                <span>Sidebar</span>
              </button>
              <ThemeSwitcher theme={theme} setTheme={setTheme} />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row w-full relative z-0">
        {showSidebar && (
          <div
            ref={sidebarRef}
            className="relative z-0 flex-shrink-0 border-r theme-border"
            style={isDesktop ? { width: `${sidebarWidth}px`, minWidth: `${MIN_SIDEBAR_WIDTH}px` } : undefined}
          >
            <aside className="h-full overflow-y-auto overflow-x-hidden p-6" aria-label="Controls">
              <div className="space-y-6">
                <NoticeBanner />
                <JumpToNumber />
                <ComputePanel />
                <SequencePanel />
                <SettingsPanel />
              </div>
            </aside>

            <SidebarResizeHandle
              width={sidebarWidth}
              min={MIN_SIDEBAR_WIDTH}
              max={MAX_SIDEBAR_WIDTH}
              onResize={setSidebarWidth}
              getLeft={() => sidebarRef.current?.getBoundingClientRect().left ?? 0}
            />
          </div>
        )}

        <div className="flex-1 flex flex-col min-h-[420px] lg:min-h-[600px] p-6">
          <GraphView />
        </div>
      </main>

      <Footer
        appName="Alyqon"
        infoLink={{
          label: 'About Aliquot Sequences',
          href: 'https://en.wikipedia.org/wiki/Aliquot_sequence',
        }}
        infoText="Local & Offline"
      />
    </div>
  );
}

export default App;
