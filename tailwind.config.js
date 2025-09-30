/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#3662e3',
        background: {
          light: '#fafafa',
          dark: '#09090b'
        },
        text: {
          light: '#09090b',
          dark: '#fafafa'
        }
      }
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}