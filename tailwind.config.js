/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      colors: {
        "brand-primary": {
          DEFAULT: "#2563eb",
          dark: "#1d4ed8",
        },
      },
      boxShadow: {
        "brand-card": "0 22px 48px rgba(15, 23, 42, 0.08)",
        "brand-ring": "0 0 0 3px rgba(37, 99, 235, 0.18)",
      },
    },
  },
  plugins: [],
};
