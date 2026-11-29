/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js,jsx}"],
  theme: {
    extend: {
      colors: {
        'grey': '#242424',
        'lgrey': '#333333',
        'qpurple': '#9F76FF',
        'gray-850': '#182030',
        'grid-light': 'rgba(229, 231, 235, 0.5)',
        primary: {
            50: "#F6F3FF",
            100: "#EDE9FE",
            200: "#DDD6FE",
            300: "#C4B5FD",
            400: "#A78BFA",
            500: "#8B5CF6",
            600: "#7C3AED",
            700: "#6D28D9",
            800: "#5B21B6",
            900: "#4C1D95",
            DEFAULT: "#8B5CF6",
          },
      },
      fontFamily: {
        helvetica: ['Helvetica Neue', 'sans-serif'],
        sansation: ['Sansation', 'sans-serif'],
        sans: ['Sansation', 'sans-serif'],
      },
      screens: {
        xs: "480px",
        sm: "768px",
        md: "1024px",
        lg: "1440px",
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(0%)' },
          '100%': { transform: 'translateY(-100%)' }
        },
        fadeInScale: {
          '0%': { opacity: 0, transform: 'translateY(100%)' },
          '100%': { opacity: 1, transform: 'translateY(0%)' },
        },
        'gradient-bg': {
          '0%': { background: 'linear-gradient(45deg, #667eea, #764ba2, #f093fb)' },
          '25%': { background: 'linear-gradient(45deg, #764ba2, #f093fb, #4facfe)' },
          '50%': { background: 'linear-gradient(45deg, #f093fb, #4facfe, #43e97b)' },
          '75%': { background: 'linear-gradient(45deg, #4facfe, #43e97b, #667eea)' },
          '100%': { background: 'linear-gradient(45deg, #43e97b, #667eea, #764ba2)' },
        },
        'move-blob-1': {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '25%': { transform: 'translate(30px, -20px) scale(1.1)' },
          '50%': { transform: 'translate(-20px, 30px) scale(0.9)' },
          '75%': { transform: 'translate(20px, -10px) scale(1.05)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        'move-blob-2': {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '25%': { transform: 'translate(-25px, 20px) scale(1.15)' },
          '50%': { transform: 'translate(35px, -15px) scale(0.85)' },
          '75%': { transform: 'translate(-15px, -25px) scale(1.1)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        'move-blob-3': {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '25%': { transform: 'translate(40px, 10px) scale(1.2)' },
          '50%': { transform: 'translate(-30px, -40px) scale(0.8)' },
          '75%': { transform: 'translate(10px, 35px) scale(1.1)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },

      },
      animation: {
        'slide-up': 'slideUp 0.8s ease-in-out forwards',
        'fade-in-scale': 'fadeInScale 0.8s ease-out forwards',
        'gradient-bg': 'gradient-bg 8s ease-in-out infinite',
        'move-blob-1': 'move-blob-1 8s ease-in-out infinite',
        'move-blob-2': 'move-blob-2 10s ease-in-out infinite',
        'move-blob-3': 'move-blob-3 12s ease-in-out infinite',
      },
      boxShadow: {
        'md-darker': '0 0px 6px -1px rgba(0, 0, 0, 0.3), 0 0px 4px -1px rgba(0, 0, 0, 0.15)',
        'lg-darker': '0 10px 15px -3px rgba(0, 0, 0, 0.4), 0 4px 6px -2px rgba(0, 0, 0, 0.2)',
        'purple-glow': '0 0 20px rgba(194, 171, 233, 0.4), 0 0 40px rgba(194, 171, 233, 0.2)',
        'purple-glow-lg': '0 0 30px rgba(194, 171, 233, 0.5), 0 0 60px rgba(194, 171, 233, 0.3)',
        'purple-glow-xl': '0 0 40px rgba(194, 171, 233, 0.6), 0 0 80px rgba(194, 171, 233, 0.4)',
        'purple-glow-full': '0 0 0 1px rgba(194, 171, 233, 0.2), 0 0 20px rgba(194, 171, 233, 0.4), 0 0 40px rgba(194, 171, 233, 0.2), 0 0 60px rgba(194, 171, 233, 0.1)',
      }
    },
  },
  plugins: [
    require('tailwind-scrollbar'),
  ],
};