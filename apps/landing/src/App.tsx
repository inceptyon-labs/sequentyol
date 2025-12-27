/**
 * Sequentyol Landing Page App
 */

import { ThemeSwitcher, useTheme } from '@sequentyol/ui';
import { Hero } from './components/Hero';
import { ProjectGrid } from './components/ProjectGrid';

function App() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-opacity-80 theme-panel border-b theme-border">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="/" className="flex items-center gap-0">
            <img src="/s.png" alt="" className="h-8 w-auto" />
            <span className="text-2xl font-display font-bold theme-primary -ml-3">equentyol</span>
          </a>
          <ThemeSwitcher theme={theme} setTheme={setTheme} />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pt-16">
        <Hero />
        <ProjectGrid />
      </main>

      {/* Footer */}
      <footer className="border-t theme-border py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-0">
                <img src="/s.png" alt="" className="h-6 w-auto" />
                <span className="font-display font-bold theme-primary -ml-2">equentyol</span>
              </div>
              <span className="theme-muted">by Inceptyon Labs</span>
            </div>
            <div className="flex items-center gap-6">
              <a
                href="https://github.com/inceptyon-labs"
                target="_blank"
                rel="noopener noreferrer"
                className="theme-link text-sm"
              >
                GitHub
              </a>
              <a
                href="https://ko-fi.com/inceptyon"
                target="_blank"
                rel="noopener noreferrer"
                className="theme-link text-sm"
              >
                Support
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
