/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./Views/**/*.cshtml",
    "./wwwroot/js/**/*.js",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      colors: {
        paper: '#faf7f2',
        ink: '#1c1a17',
        bodyink: '#2e2b27',
        muted: '#5d5851',
        label: '#8d867c',
        navmuted: '#6d6760',
        hairline: '#ddd6ca',
        accent: 'oklch(0.55 0.13 65)',
        'accent-strong': 'oklch(0.5 0.14 65)',
        highlight: 'oklch(0.9 0.09 85)',
        code: '#e8e3da',
        authorbg: '#f4f0e8',
      },
      maxWidth: {
        prose: '38em',
      },
    },
  },
  plugins: [],
};
