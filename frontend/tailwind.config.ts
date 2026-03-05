import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          dark: '#061A17',
          darker: '#0B1F1C',
          darkest: '#02110F',
        },
        accent: {
          gold: '#C8A97E',
          'gold-light': '#D4B483',
          'gold-soft': '#E8D7B7',
        },
        text: {
          primary: '#F5E6C8',
          secondary: '#BFA88C',
        },
      },
      backgroundImage: {
        'gradient-dark': 'linear-gradient(135deg, #061A17 0%, #0B1F1C 100%)',
        'gradient-gold': 'linear-gradient(135deg, #6B4A2F 0%, #C8A97E 100%)',
        'radial-gold': 'radial-gradient(circle, rgba(200, 169, 126, 0.1) 0%, transparent 70%)',
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in',
        'slide-up': 'slideUp 0.6s ease-out',
        'glow': 'glow 2s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        glow: {
          '0%, 100%': { boxShadow: '0 0 5px #C8A97E, 0 0 10px rgba(200, 169, 126, 0.5)' },
          '50%': { boxShadow: '0 0 20px #C8A97E, 0 0 30px rgba(200, 169, 126, 0.8)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
export default config
