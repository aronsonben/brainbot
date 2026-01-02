/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brain: {
          50: '#f5f7fa',
          100: '#ebeef3',
          200: '#d3dae5',
          300: '#adbcce',
          400: '#8196b2',
          500: '#617898',
          600: '#4c607e',
          700: '#3e4e66',
          800: '#364356',
          900: '#303a49',
          950: '#1e242f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

