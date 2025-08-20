/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f9e6ee',
          100: '#f3cddd',
          200: '#e69bbb',
          300: '#d96999',
          400: '#cc3777',
          500: '#7D0633', // Main primary color
          600: '#64052a',
          700: '#4b0420',
          800: '#320215',
          900: '#19010b',
        },
        secondary: {
          50: '#e6eef5',
          100: '#ccddeb',
          200: '#99bbd7',
          300: '#6699c3',
          400: '#3377af',
          500: '#003366', // Main secondary color
          600: '#002952',
          700: '#001f3d',
          800: '#001429',
          900: '#000a14',
        },
        accent: {
          50: '#fdf8e8',
          100: '#faf1d1',
          200: '#f5e2a3',
          300: '#f0d475',
          400: '#ebc547',
          500: '#E4A11B', // Main accent color
          600: '#b68116',
          700: '#896110',
          800: '#5b400b',
          900: '#2e2005',
        },
        success: {
          500: '#34D399',
        },
        warning: {
          500: '#FBBF24',
        },
        error: {
          500: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'custom': '0 4px 8px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.1)',
        'custom-lg': '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
      },
      spacing: {
        '72': '18rem',
        '84': '21rem',
        '96': '24rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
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
      },
    },
  },
  plugins: [],
};