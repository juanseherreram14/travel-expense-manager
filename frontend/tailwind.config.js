/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        "app-bg": "#F7F8FA",
        surface: "#FFFFFF",
        "text-primary": "#1F2933",
        "text-secondary": "#5F6B7A",
        "text-muted": "#8A94A3",
        border: "#DDE3EA",
        primary: "#2563EB",
        "primary-hover": "#1D4ED8",
        success: "#15803D",
        warning: "#B45309",
        error: "#B91C1C",
        "info-bg": "#EFF6FF",
        "table-header": "#F1F5F9",
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.06)",
      },
    },
  },
  plugins: [],
};
