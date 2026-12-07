/** @type {import('tailwindcss').Config} */
// Design tokens. Component classes reference these names
// (text-text-primary, bg-background-light, text-primary-light, ...).
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          light: '#5470FF',   // interactive accent: buttons, links, prices (4.1:1 with white, 4.3:1 on cards)
          DEFAULT: '#4361F0',
          dark: '#3350D6'     // hover / pressed
        },
        secondary: {
          light: '#A3ADC2',
          DEFAULT: '#7C8599',
          dark: '#5A6275'
        },
        accent: {
          DEFAULT: '#F4B740',  // ratings, highlights
          soft: '#F4B74026'
        },
        background: {
          dark: '#0A0C10',     // page
          DEFAULT: '#0F1218',  // sections / sidebars
          default: '#0F1218',  // alias used by some components
          light: '#161A23'     // cards, inputs
        },
        border: {
          DEFAULT: '#232836',
          strong: '#2F3546'
        },
        text: {
          primary: '#EDEFF4',
          DEFAULT: '#EDEFF4',
          secondary: '#9BA3B4'
        }
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.6)',
        glow: '0 10px 30px -10px rgba(84,112,255,0.55)'
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem'
      },
      letterSpacing: {
        tightish: '-0.015em'
      }
    }
  },
  corePlugins: { container: false }, // .container is defined in index.css
  plugins: []
};
