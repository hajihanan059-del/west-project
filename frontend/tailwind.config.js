/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1a241e',
        sand: '#f3efe6',
        paper: '#fffdf8',
        gold: '#c8922a',
        clay: '#c4622d',
        leaf: {
          50: '#eef6f1',
          100: '#d7ebdf',
          700: '#1f6b45',
          800: '#174f34',
          900: '#123d28',
          950: '#0c2619',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
