/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Installed with Windows, so nothing has to load from the internet
        sans: ['"Segoe UI Variable Display"', '"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      colors: {
        paper: '#F8FAFC',
        ink: '#1E293B',
        soft: '#475569',
        line: '#E2E8F0',
        brand: { DEFAULT: '#0F766E', deep: '#134E4A', mint: '#2DD4BF', wash: '#F0FDFA' },
        care: { DEFAULT: '#B45309', wash: '#FFFBEB' },
      },
    },
  },
  plugins: [],
}
