/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#020617',
        surface: '#0F172A',
        surfaceHighlight: '#1E293B',
        primary: '#7C3AED',
        primaryHover: '#6D28D9',
        secondary: '#1E1B4B',
        accent: '#F59E0B',
        accentGlow: 'rgba(245, 158, 11, 0.5)',
        textPrimary: '#F8FAFC',
        textSecondary: '#94A3B8',
        success: '#10B981',
        error: '#EF4444',
        border: '#334155',
      },
      fontFamily: {
        arabic: ['IBM Plex Sans Arabic', 'sans-serif'],
        sans: ['IBM Plex Sans', 'sans-serif'],
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
