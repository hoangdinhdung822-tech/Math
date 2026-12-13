/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 950: "#050a1f", 900: "#0a1230", 800: "#101c47", 700: "#1a2a63" },
        electric: { DEFAULT: "#2f6bff", 400: "#5b8cff", 600: "#1f55e0" },
        tech: { DEFAULT: "#7c4dff", 400: "#9b78ff", 600: "#6236e8" },
      },
      fontFamily: { sans: ["Inter", "system-ui", "Segoe UI", "sans-serif"] },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(2deg)" },
        },
        floatSlow: {
          "0%,100%": { transform: "translate(0, 0) scale(1)" },
          "50%": { transform: "translate(14px, -16px) scale(1.06)" },
        },
        pop: {
          "0%": { transform: "scale(.88)", opacity: "0" },
          "70%": { transform: "scale(1.03)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        fadeUp: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideInLeft: {
          from: { opacity: "0", transform: "translateX(-18px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        gradientMove: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        lineDraw: {
          from: { strokeDashoffset: "1000" },
          to: { strokeDashoffset: "0" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        floatSlow: "floatSlow 11s ease-in-out infinite",
        pop: "pop .4s cubic-bezier(0.16, 1, 0.3, 1) both",
        fadeUp: "fadeUp .45s cubic-bezier(0.16, 1, 0.3, 1) both",
        slideInLeft: "slideInLeft .3s cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer: "shimmer 3s linear infinite",
        gradientMove: "gradientMove 8s ease infinite",
        lineDraw: "lineDraw 1.1s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};
