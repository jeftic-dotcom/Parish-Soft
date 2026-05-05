/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#534AB7',
          50: '#EEEDFB',
          100: '#D9D7F6',
          200: '#B4B0ED',
          300: '#8E89E4',
          400: '#6962DB',
          500: '#534AB7',
          600: '#433B92',
          700: '#332D6E',
          800: '#221E49',
          900: '#110F25',
        }
      },
    },
  },
  plugins: [],
}
