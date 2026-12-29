/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rkmart: {
          50: '#fdf2f7',
          100: '#fce7f1',
          200: '#fbcfe3',
          300: '#f8a5ca',
          400: '#f26ea6',
          500: '#e53e82',
          600: '#cf1d65',
          700: '#97134d', // Official RK Smart Store Brand Color
          800: '#8c1647',
          900: '#75173e',
          950: '#460821',
        },
        // Fresh "grocery green", paired with the brand berry. Used for freshness / delivery / trust cues and the footer.
        rkgreen: {
          50: '#f1f8f3', 100: '#dcefe2', 200: '#bbdfc7', 300: '#8cc7a1', 400: '#57a778',
          500: '#358a5a', 600: '#256f47', 700: '#1e593a', 800: '#1a4730', 900: '#163b29', 950: '#0b2218',
        },
        cream: { DEFAULT: '#fbf7f0', dark: '#f3ebdd' },
        rkaccent: {
          DEFAULT: '#FF7222',
          hover: '#E55E13',
          light: '#FFF2EB',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'card': '0 4px 20px rgba(0, 0, 0, 0.05)',
        'float': '0 12px 32px -4px rgba(151, 19, 77, 0.18)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.25s ease-out forwards',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-down': 'slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'slide-left': 'slideLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideLeft: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
}
