import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          dark: '#9A3B3B',
          DEFAULT: '#C08261',
          light: '#E2C799',
          lighter: '#F2ECBE',
        },
      },
      fontFamily: {
        sans: ['var(--font-quicksand)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
