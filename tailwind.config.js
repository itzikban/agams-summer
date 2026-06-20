/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb',
        'primary-dark': '#1d4ed8',
        secondary: '#f59e0b',
        'secondary-dark': '#d97706',
        accent: '#ec4899',
        'accent-dark': '#db2777',
        grass: '#22c55e',
        sky: '#eff6ff',
        ink: '#0f172a',
        'ink-soft': '#334155',
        line: '#dbe7fb',
      },
      fontFamily: {
        display: ['Varela Round', 'Rubik', 'sans-serif'],
        body: ['Rubik', 'Heebo', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
