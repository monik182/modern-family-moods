export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["-apple-system", "BlinkMacSystemFont", '"SF Pro Display"', "Inter", "system-ui", "sans-serif"] },
      colors: { ink: "#2F2C4F", muted: "#514E72", link: "#524A9E" },
    },
  },
  plugins: [],
};
