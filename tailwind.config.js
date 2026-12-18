/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#087DB8',
          'blue-hover': '#0064A3',
          'blue-tint': 'rgb(var(--brand-blue-tint-rgb) / <alpha-value>)',
          grey: 'rgb(var(--brand-grey-rgb) / <alpha-value>)',
          black: 'rgb(var(--brand-ink-rgb) / <alpha-value>)',
          white: '#FFFFFF',
          ivory: 'rgb(var(--brand-ivory-rgb) / <alpha-value>)',
          'grey-light': 'rgb(var(--brand-grey-light-rgb) / <alpha-value>)',
          'grey-muted': 'rgb(var(--brand-grey-muted-rgb) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
