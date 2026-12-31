/**
 * Hero section for the landing page
 */

export function Hero() {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      {/* Background gradient */}
      <div className="absolute inset-0 hero-gradient opacity-10" />

      {/* Pattern overlay */}
      <div className="absolute inset-0 hero-pattern opacity-30" />

      {/* Floating shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 opacity-20 float-animation" />
        <div className="absolute top-40 right-20 w-32 h-32 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 opacity-20 float-animation-delayed" />
        <div className="absolute bottom-20 left-1/4 w-16 h-16 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 opacity-20 float-animation" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 text-center">
        <h1 aria-label="Sequentyol" className="text-5xl md:text-7xl font-display font-black mb-6 theme-heading flex items-center justify-center gap-0">
          <img src="/s.webp" alt="" width={240} height={192} className="h-16 md:h-24 w-auto" />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-violet-500 to-fuchsia-500 -ml-7 md:-ml-10">
            equentyol
          </span>
        </h1>

        <p className="text-xl md:text-2xl theme-muted max-w-3xl mx-auto mb-8">
          Interactive visualizations of mathematical sequences. Explore the beauty of numbers
          through engaging graph explorations.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <a
            href="#projects"
            className="px-8 py-3 rounded-xl font-semibold text-lg theme-button hover:scale-105 transition-transform"
          >
            Explore Projects
          </a>
          <a
            href="https://github.com/inceptyon-labs/sequentyol"
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-3 rounded-xl font-semibold text-lg theme-button-secondary hover:scale-105 transition-transform"
          >
            View on GitHub
          </a>
        </div>
      </div>
    </section>
  );
}
