/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{tsx,ts}"],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        'pixel-body': ['VT323', 'monospace'],
      },
      colors: {
        retro: {
          teal: '#00BCD4',
          purple: '#7B2D8E',
          'purple-light': '#9B59B6',
          orange: '#FF6B35',
          'orange-light': '#FF8C42',
          pink: '#FF1493',
          'pink-light': '#FF69B4',
          yellow: '#FFD700',
          cream: '#FFF8DC',
          dark: '#1A0A2E',
          'dark-panel': '#2D1B4E',
          border: '#1A1A2E',
        },
      },
      boxShadow: {
        'pixel': '4px 4px 0px 0px rgba(0,0,0,0.8)',
        'pixel-sm': '2px 2px 0px 0px rgba(0,0,0,0.8)',
        'pixel-inner': 'inset 2px 2px 0px 0px rgba(255,255,255,0.15), inset -2px -2px 0px 0px rgba(0,0,0,0.3)',
      },
      borderWidth: {
        '3': '3px',
      },
    },
  },
  plugins: [],
};
