/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        sequentyol: {
          light: {
            bg: '#F9FAFB',
            text: '#334155',
            primary: '#4F46E5',
            accent: '#0EA5E9',
            edge: '#CBD5E1',
            border: '#E2E8F0',
            panelBg: '#FFFFFF',
            muted: '#94A3B8',
            hover: '#EEF2FF',
            // Semantic colors
            perfect: '#F59E0B',
            aspiring: '#FBBF24',
            cycle: '#D946EF',
            terminal: '#64748B',
            amicable: '#EC4899',
            sociable: '#8B5CF6',
            colossallyAbundant: '#10B981',
            // Collatz-specific
            recordHolder: '#EF4444',
            highPeak: '#F97316',
          },
          natural: {
            bg: '#FAFAF5',
            text: '#374151',
            primary: '#65A30D',
            accent: '#F97316',
            edge: '#A8A29E',
            border: '#D6D3D1',
            panelBg: '#FEFDFB',
            muted: '#78716C',
            hover: '#F5F5DC',
            // Semantic colors
            perfect: '#EAB308',
            aspiring: '#FACC15',
            cycle: '#EA580C',
            terminal: '#57534E',
            amicable: '#DB2777',
            sociable: '#7C3AED',
            colossallyAbundant: '#059669',
            // Collatz-specific
            recordHolder: '#DC2626',
            highPeak: '#EA580C',
          },
          dark: {
            bg: '#0F172A',
            text: '#E2E8F0',
            primary: '#38BDF8',
            accent: '#F472B6',
            edge: '#475569',
            border: '#334155',
            panelBg: '#1E293B',
            muted: '#64748B',
            hover: '#1E3A5F',
            // Semantic colors
            perfect: '#FBBF24',
            aspiring: '#FCD34D',
            cycle: '#F472B6',
            terminal: '#94A3B8',
            amicable: '#F472B6',
            sociable: '#A78BFA',
            colossallyAbundant: '#34D399',
            // Collatz-specific
            recordHolder: '#F87171',
            highPeak: '#FB923C',
          },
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
