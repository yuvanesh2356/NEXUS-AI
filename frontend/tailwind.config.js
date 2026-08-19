/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // NEXUS AI Design System
        navy: {
          950: '#040d1a',
          900: '#071428',
          800: '#0c1f3d',
          700: '#122952',
          600: '#1a3568',
          500: '#234280',
        },
        gold: {
          500: '#f0c040',
          400: '#f5d06a',
          300: '#f9e099',
          600: '#c49a20',
        },
        cyan: {
          nexus: '#22d3ee',
        },
        surface: {
          DEFAULT: '#0c1a2e',
          card: '#101e33',
          elevated: '#142238',
          border: '#1e2f47',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(8px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
      },
    },
  },
  plugins: [],
}
