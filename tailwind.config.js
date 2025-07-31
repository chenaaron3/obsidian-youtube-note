/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "./options.html"
  ],
  theme: {
    extend: {
      colors: {
        'obsidian-dark': '#1a1a1a',
        'obsidian-darker': '#0d1117',
        'obsidian-light': '#2d2d2d',
        'obsidian-lighter': '#404040',
        'obsidian-text': '#e6e6e6',
        'obsidian-text-secondary': '#a0a0a0',
        'obsidian-accent': '#6366f1',
        'obsidian-accent-hover': '#4f46e5'
      }
    },
  },
  plugins: [],
} 