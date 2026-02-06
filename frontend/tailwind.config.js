/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#00F0FF',
        secondary: '#FF3D71',
        accent: '#FFD500',
        dark: '#0A0E27',
        'dark-card': '#141832',
        'dark-lighter': '#1E2347',
        'text-main': '#E8E9F3',
        'text-dim': '#A0A3BD',
        success: '#00FF88',
        warning: '#FFB800',
        danger: '#FF3D71',
      },
      fontFamily: {
        sans: ['Archivo', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
};
