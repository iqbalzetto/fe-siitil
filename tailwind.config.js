/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        golden: {
          yellow: '#FFD700',
          'yellow-dark': '#DAA520',
          'yellow-light': '#FFED4E',
          gray: '#6B7280',
          'gray-light': '#F3F4F6',
          'gray-dark': '#374151',
        }
      },
      fontFamily: {
        'golden': ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
