/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          pink: '#ff96a5',
          'pink-dark': '#eb7889',
          mint: '#66cdaa',
          'mint-dark': '#4cb894',
          cream: '#fff4e6',
          ink: '#2b3a36',
        },
      },
      fontFamily: {
        arabic: ['"Baloo Bhaijaan 2"', 'sans-serif'],
        display: ['"Lilita One"', 'cursive'],
      },
    },
  },
  plugins: [],
}