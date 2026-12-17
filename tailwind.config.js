/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#087DB8',
          'blue-hover': '#0064A3',
          'blue-tint': '#E8F4FA',
          grey: '#777475',
          black: '#171717',
          white: '#FFFFFF',
          ivory: '#F5F4F0',
          'grey-light': '#E9E8E5',
          'grey-muted': '#5E5E5E',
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
