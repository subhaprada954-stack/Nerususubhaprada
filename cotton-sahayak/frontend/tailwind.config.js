/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        field: {
          50: '#f3f8f4',
          100: '#e2efe5',
          200: '#c6dfc9',
          600: '#1f7a44',
          700: '#186236',
          800: '#14502d',
          900: '#0f3d23',
        },
        cotton: {
          50: '#fbfaf6',
          100: '#f4f0e4',
          200: '#e8dec5',
        },
      },
    },
  },
  plugins: [],
}
