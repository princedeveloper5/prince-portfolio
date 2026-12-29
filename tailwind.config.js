/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#211a28',
          800: '#2b2233',
          700: '#382e40',
          600: '#514458',
        },
        electric: {
          400: '#ff927b',
          500: '#f47760',
          600: '#d85d49',
        },
      },
      fontFamily: {
        sans: ['Segoe UI', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
