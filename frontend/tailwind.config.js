module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#0f0f0f',
        'dark-card': '#1a1a1a',
        'dark-hover': '#2a2a2a',
        'primary': '#1db954',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
