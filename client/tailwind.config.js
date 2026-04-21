/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1F2937',
        secondary: '#F59E0B',
        accent: '#EF4444',
        background: '#FFFFFF',
        surface: '#F3F4F6',
        border: '#E5E7EB',
        text: '#111827',
      },
    },
  },
  plugins: [],
}
