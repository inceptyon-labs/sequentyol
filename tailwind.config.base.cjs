/** @type {import('tailwindcss').Config} */
// Colors resolve to the CSS custom properties in packages/ui/src/styles/base.css,
// so Tailwind utilities follow the active data-theme automatically.
module.exports = {
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        theme: {
          bg: 'var(--color-bg)',
          text: 'var(--color-text)',
          primary: 'var(--color-primary)',
          accent: 'var(--color-accent)',
          edge: 'var(--color-edge)',
          border: 'var(--color-border)',
          panel: 'var(--color-panel-bg)',
          muted: 'var(--color-muted)',
          hover: 'var(--color-hover)',
          perfect: 'var(--color-perfect)',
          aspiring: 'var(--color-aspiring)',
          cycle: 'var(--color-cycle)',
          terminal: 'var(--color-terminal)',
          amicable: 'var(--color-amicable)',
          sociable: 'var(--color-sociable)',
          'colossally-abundant': 'var(--color-colossally-abundant)',
          'record-holder': 'var(--color-record-holder)',
          'high-peak': 'var(--color-high-peak)',
        },
      },
      animation: {
        shimmer: 'shimmer 3s ease-in-out infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%, 100%': { opacity: '0.3' },
          '50%': { opacity: '0.6' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
