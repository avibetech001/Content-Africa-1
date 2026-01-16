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
        /* Premium Color Palette */
        champagne: "#F2E5C6",
        "sand-gold": "#F2D900",
        burgundy: "#75162D",
        "dark-maroon": "#560B18",
        "deep-wine": "#3B010B",
        
        primary: "#75162D",
        "primary-hover": "#560B18",
        "primary-glow": "rgba(117, 22, 45, 0.6)",
        "background-dark": "#0A0608",
        "surface-dark": "#150A0D",
        "surface-card": "#1E0F13",
        "border-subtle": "rgba(242, 229, 198, 0.08)",
        "text-secondary": "#C9B896",
        "accent-glow": "rgba(242, 217, 0, 0.03)",
        maroon: {
          50: '#fdf2f4',
          100: '#F2E5C6',
          200: '#E8D4A8',
          300: '#D4B88A',
          400: '#C9A06E',
          500: '#F2D900',
          600: '#75162D',
          700: '#560B18',
          800: '#3B010B',
          900: '#2A0008',
          950: '#1A0005',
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
