export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#fff8fa',
          100: '#ffe8f0',
          200: '#ffd0e2',
          300: '#ffb3ce',
          400: '#f990b8',
          500: '#F8B4C8',
          600: '#e08aaa',
          700: '#c4607e',
          800: '#a03a5a',
          900: '#7c1f3a',
        },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
