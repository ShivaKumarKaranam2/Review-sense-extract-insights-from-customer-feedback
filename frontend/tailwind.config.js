/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        canvas: '#080b14',
        surface: '#0f1424',
        panel: '#151b2e',
        accent: {
          DEFAULT: '#6366f1',
          hover: '#4f46e5',
          soft: 'rgba(99, 102, 241, 0.14)',
        },
        sentiment: {
          positive: '#10b981',
          neutral: '#f59e0b',
          negative: '#ef4444',
        },
      },
      boxShadow: {
        glow: '0 0 30px -5px rgba(99, 102, 241, 0.25)',
      },
    },
  },
  plugins: [],
};
