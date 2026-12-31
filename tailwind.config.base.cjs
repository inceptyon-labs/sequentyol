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
          danger: 'var(--color-danger)',
          collatz: 'var(--color-collatz)',
          aliquot: 'var(--color-aliquot)',
          'aliquot-tint': 'color-mix(in srgb, var(--color-aliquot) 15%, var(--color-bg))',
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
      fontFamily: {
        sans: ['"Instrument Sans"', '"Instrument Sans Fallback"', 'system-ui', 'sans-serif'],
        display: ['Orbitron', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
