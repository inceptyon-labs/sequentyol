const baseConfig = require('../../tailwind.config.base.cjs');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  darkMode: baseConfig.darkMode,
  theme: {
    extend: {
      ...baseConfig.theme.extend,
    },
  },
  plugins: [...(baseConfig.plugins || [])],
};
