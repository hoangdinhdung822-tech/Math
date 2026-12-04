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
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
        pop: { "0%": { transform: "scale(.6)", opacity: 0 }, "70%": { transform: "scale(1.1)" }, "100%": { transform: "scale(1)", opacity: 1 } },
        fadeUp: { from: { opacity: 0, transform: "translateY(12px)" }, to: { opacity: 1, transform: "none" } },
      },
      animation: { float: "float 6s ease-in-out infinite", pop: "pop .5s ease-out", fadeUp: "fadeUp .5s ease-out both" },
    },
  },
  plugins: [],
};
