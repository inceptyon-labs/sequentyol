/**
 * Sequentyol Landing Page App
 */

import { ThemeSwitcher, useTheme, Footer } from '@sequentyol/ui';
import { Hero } from './components/Hero';
import { ProjectGrid } from './components/ProjectGrid';

function App() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-opacity-80 theme-panel border-b theme-border">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <a href="/" aria-label="Sequentyol home" className="flex items-center gap-0">
            <img src="/s.webp" alt="" width={240} height={192} className="h-8 w-auto" />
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
      <Footer />
    </div>
  );
}

export default App;
