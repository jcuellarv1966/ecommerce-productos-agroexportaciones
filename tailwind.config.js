/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./client/index.html",
    "./client/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1F4D2A',
          50: '#F1F7F2',
          100: '#DDE9DE',
          200: '#BBD3BD',
          300: '#92B497',
          400: '#6B9172',
          500: '#487050',
          600: '#345A3B',
          700: '#1F4D2A',
          800: '#163A1F',
          900: '#0E2613',
          light: '#345A3B',
          dark: '#0E2613',
        },
        secondary: {
          DEFAULT: '#C2643F',
          50: '#FBF1ED',
          100: '#F4DCD0',
          200: '#E9B8A1',
          300: '#DE9472',
          400: '#D27A53',
          500: '#C2643F',
          600: '#A04E2E',
          700: '#7C3B22',
          800: '#582918',
          900: '#34170D',
          light: '#D27A53',
          dark: '#7C3B22',
        },
        cream: '#FAF8F3',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#0F1411',
          muted: '#5C6360',
          soft: '#8A8F8C',
        },
        line: '#E7E5DE',
        success: '#2F8F4E',
        warning: '#D49A2A',
        danger: '#C04A3A',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },
      maxWidth: {
        '8xl': '88rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(15, 20, 17, 0.04), 0 1px 3px rgba(15, 20, 17, 0.06)',
        card: '0 1px 2px rgba(15, 20, 17, 0.05), 0 4px 12px rgba(15, 20, 17, 0.04)',
        pop: '0 10px 30px -10px rgba(15, 20, 17, 0.18)',
        ring: '0 0 0 4px rgba(31, 77, 42, 0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'fade-up': 'fadeUp 0.5s ease-out',
        'slide-down': 'slideDown 0.25s ease-out',
        'slide-left': 'slideLeft 0.3s ease-out',
        'slide-up-fade': 'slideUpFade 0.4s ease-out',
        'scale-in': 'scaleIn 0.3s ease-out',
        'marquee': 'marquee 40s linear infinite',
        'pulse-dot': 'pulseDot 1.6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: 0, transform: 'translateY(-6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        slideLeft: {
          '0%': { opacity: 0, transform: 'translateX(16px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
        slideUpFade: {
          '0%': { opacity: 0, transform: 'translateY(12px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: 0, transform: 'scale(0.9)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.5, transform: 'scale(1.4)' },
        },
      },
    },
  },
  plugins: [],
}
