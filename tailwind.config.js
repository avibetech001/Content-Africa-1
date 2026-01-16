/** @type {import('tailwindcss').Config} */
import forms from '@tailwindcss/forms';
import containerQueries from '@tailwindcss/container-queries';

export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
    "!./node_modules/**/*"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: "#9e1c31",
        "primary-hover": "#b92b42",
        "primary-glow": "rgba(158, 28, 49, 0.6)",
        "background-dark": "#0B0F13",
        "surface-dark": "#161B21",
        "surface-card": "#1C232B",
        "border-subtle": "rgba(255, 255, 255, 0.08)",
        "text-secondary": "#9CA3AF",
        "accent-glow": "rgba(255, 255, 255, 0.03)",
        maroon: {
          50: '#fdf2f3',
          100: '#fbe4e7',
          200: '#f8cbd2',
          300: '#f2a6b2',
          400: '#e87487',
          500: '#d9445e',
          600: '#c22b46',
          700: '#a31f37',
          800: '#871c30',
          900: '#7e1122',
          950: '#40050d',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        display: ["Plus Jakarta Sans", "sans-serif"],
      },
      animation: {
        'pulse-slow': 'pulse 6s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      },
      boxShadow: {
        'glow': '0 0 20px rgba(158, 28, 49, 0.08)',
        'glow-hover': '0 0 30px rgba(158, 28, 49, 0.12)',
        'maroon-glow': '0 0 80px rgba(158, 28, 49, 0.15)',
        'soft-elevation': '0 10px 40px -10px rgba(0, 0, 0, 0.05)',
      }
    }
  },
  plugins: [forms, containerQueries],
}
