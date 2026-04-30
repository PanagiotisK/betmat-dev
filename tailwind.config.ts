import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#101010',
          card: '#171717',
          panel: '#1d1d1d',
          border: '#2a2a2a',
          borderStrong: '#393939',
          text: '#f3f3ef',
          muted: '#9b9b95',
          accent: '#66d65f',
          accentSoft: '#b2ff8f',
          accentDark: '#4bb446',
          blue: '#66d65f',
          blueDark: '#4bb446',
          gold: '#e7e6df',
          goldDark: '#b9b7ae',
          green: '#66d65f',
          purple: '#242424',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-rajdhani)', 'Impact', 'sans-serif'],
      },
      backgroundImage: {
        'hero-grid': "url('/grid.svg')",
        'glow-accent': 'radial-gradient(ellipse at center, rgba(102,214,95,0.18) 0%, transparent 70%)',
        'glow-white': 'radial-gradient(ellipse at center, rgba(255,255,255,0.08) 0%, transparent 72%)',
      },
      boxShadow: {
        'glow-blue': '0 0 36px rgba(102,214,95,0.28)',
        'glow-gold': '0 0 24px rgba(255,255,255,0.12)',
        'glow-green': '0 0 36px rgba(102,214,95,0.28)',
        'glow-purple': '0 0 24px rgba(255,255,255,0.08)',
        'card': '0 24px 80px rgba(0,0,0,0.35)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'float':      'float 6s ease-in-out infinite',
        'ticker':     'ticker 20s linear infinite',
        'spin-slow':  'spin 8s linear infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.5' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        ticker: {
          '0%':   { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
