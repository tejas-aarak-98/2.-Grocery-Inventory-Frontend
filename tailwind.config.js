/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#1B2233', soft: '#4A5368', mute: '#6B7488' },
        paper: { DEFAULT: '#F2F4F8', card: '#FFFFFF', line: '#DDE2EB' },
        brand: { DEFAULT: '#3446C4', dark: '#26359B', tint: '#E8EBFB' },
        // Stock status colours. Brand is blue on purpose so these three stand out.
        out: { DEFAULT: '#8E1B1B', tint: '#FBECEC', dark: '#6F1414' },
        low: { DEFAULT: '#E39A00', tint: '#FFF4DC', dark: '#7A4A00' },
        ok: { DEFAULT: '#2B7A4B', tint: '#E6F4EC' },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Figtree', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
