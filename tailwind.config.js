/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        sage: { 50:"#f0f5ed", 100:"#e0ead0", 200:"#c0d8a0", 500:"#2c5f3f", 600:"#1e4a30", 700:"#163a24" },
        cream: { 50:"#faf8f4", 100:"#f0ebe1", 200:"#e8e4dc", 300:"#d8d2c6", 400:"#c0b8a8" },
        earth: { 500:"#6b665c", 600:"#4a4640", 700:"#2c2a25", 800:"#1a1815" },
      },
      fontFamily: {
        serif: ["'Newsreader'", "Georgia", "serif"],
        sans: ["'DM Sans'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
