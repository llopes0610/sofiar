/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1.25rem', sm: '1.5rem', lg: '2rem' },
      screens: { '2xl': '1240px' },
    },
    extend: {
      colors: {
        navy: {
          DEFAULT: '#071B33',
          950: '#040F1E',
          900: '#071B33',
          800: '#0C2747',
          700: '#12345C',
        },
        brand: {
          DEFAULT: '#0077CC',
          50: '#EEF7FE',
          100: '#D7EDFC',
          200: '#AEDAF8',
          500: '#0077CC',
          600: '#0067B1',
          700: '#00548F',
        },
        sky: {
          DEFAULT: '#00B8F0',
          300: '#5DD6FA',
          400: '#00B8F0',
        },
        ink: {
          DEFAULT: '#0F172A',
          muted: '#475569',
          soft: '#64748B',
        },
        mist: '#F1F5F9',
        whatsapp: {
          DEFAULT: '#25D366',
          dark: '#128C4B',
        },
      },
      fontFamily: {
        sans: ['"Manrope Variable"', 'Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        'display-sm': ['2.25rem', { lineHeight: '1.1', letterSpacing: '-0.03em' }],
        display: ['3.25rem', { lineHeight: '1.05', letterSpacing: '-0.035em' }],
        'display-lg': ['4rem', { lineHeight: '1.02', letterSpacing: '-0.04em' }],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(7,27,51,0.04), 0 8px 24px -12px rgba(7,27,51,0.12)',
        lift: '0 2px 4px rgba(7,27,51,0.04), 0 24px 48px -24px rgba(7,27,51,0.28)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        'air-flow': {
          '0%': { strokeDashoffset: '120' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        'air-flow': 'air-flow 6s linear infinite',
      },
    },
  },
  plugins: [],
};
