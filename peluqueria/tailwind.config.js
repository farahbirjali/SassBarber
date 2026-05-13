export default {
  content: ['./resources/views/**/*.blade.php','./resources/js/**/*.{js,jsx}','./index.html'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter','ui-sans-serif','system-ui','sans-serif'],
        mono: ['JetBrains Mono','ui-monospace','monospace'],
      },
      colors: {
        brand: { DEFAULT:'#F97316', dark:'#EA6C10', light:'#FFF7F0', border:'#FED7AA' },
      },
    },
  },
  plugins: [],
};
