import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        dune: {
          50: '#fbf6ea',
          100: '#f7edd2',
          200: '#edd5a5',
          300: '#dfb970',
          400: '#cc9447',
          500: '#b87431',
          600: '#9c5b2a',
          700: '#7e4724',
          800: '#65391f',
          900: '#3d2212',
        },
        bone: '#f0debd',
        ember: '#f97316',
        night: '#120c08',
      },
      boxShadow: {
        sand: '0 10px 30px rgba(120, 68, 26, 0.25)',
        panel: '0 20px 60px rgba(0, 0, 0, 0.35)',
      },
      backgroundImage: {
        'desert-radial': 'radial-gradient(circle at top, rgba(245, 185, 96, 0.18), transparent 45%)',
        'paper-grain': 'linear-gradient(135deg, rgba(255,255,255,0.04), transparent 65%), radial-gradient(circle at 20% 20%, rgba(255,255,255,0.06), transparent 35%)',
      },
      fontFamily: {
        display: ['var(--font-cinzel)'],
        body: ['var(--font-inter)'],
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        drift: {
          '0%': { transform: 'translateX(0px)', opacity: '0.15' },
          '50%': { transform: 'translateX(12px)', opacity: '0.28' },
          '100%': { transform: 'translateX(0px)', opacity: '0.15' },
        },
        marquee: {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-50%)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        drift: 'drift 10s ease-in-out infinite',
        marquee: 'marquee 18s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
