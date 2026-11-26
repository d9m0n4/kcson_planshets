/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: {
        ink: '#17243a',
        muted: '#728096',
        line: '#e8edf3',
        canvas: '#f5f7fa',
        brand: { 50: '#edf4ff', 100: '#dce9ff', 500: '#4779d8', 600: '#3567c4', 700: '#294f9a' },
      },
      boxShadow: { panel: '0 8px 28px rgba(29, 48, 78, 0.045)' },
    },
  },
  plugins: [],
}
