/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'accent': '#14201a',
        'accent-hover': '#0a1210',
        'accent-light': 'rgba(20, 32, 26, 0.07)',
        'surface': '#eef2ed',
        'base': '#e7ebe6',
        'subtle': '#dce3dc',
        'muted-border': 'rgba(20, 32, 26, 0.14)',
        'ink': '#14201a',
        'ink-secondary': '#3d4f45',
        'ink-muted': '#5a6b61',
        'sample': '#2a6280',
        'signal': '#d4784a',
        'field': '#0c1014',
        'chalk': '#eef3f8',
        'bloom': '#7eb6d9',
        'blue': '#7eb6d9',
      },
      fontFamily: {
        sans: ['Schibsted Grotesk', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      borderRadius: {
        instrument: '2px',
      },
    },
  },
  plugins: [],
}
