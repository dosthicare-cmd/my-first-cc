/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf9',
          100: '#ccfbf1',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
        },
        pyq: {
          bg: '#ededed',
          card: '#ffffff',
          text: '#191919',
          muted: '#888888',
          link: '#576b95',
        },
        glass: {
          light: 'rgba(255,255,255,0.7)',
          dark: 'rgba(30,30,30,0.7)',
        },
        accent: {
          purple: '#a855f7',
          pink: '#ec4899',
          orange: '#f97316',
          teal: '#14b8a6',
        },
        surface: {
          DEFAULT: '#fafafa',
          dark: '#111111',
        },
        genz: {
          lavender: '#e8d5f5',
          mint: '#c6f6d5',
          peach: '#fecdd3',
          sky: '#bae6fd',
          butter: '#fef3c7',
        },
      },
      maxWidth: {
        phone: '430px',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.25rem',
        '4xl': '1.5rem',
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'float-in': 'floatIn 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scale-in': 'scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'shimmer': 'shimmer 2s linear infinite',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'heart-pop': 'heartPop 0.4s ease-out forwards',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'bounce-gentle': 'bounceGentle 0.9s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
