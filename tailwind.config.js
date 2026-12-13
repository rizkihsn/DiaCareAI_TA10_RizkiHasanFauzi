/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        teal: { DEFAULT: "#0B9488", 400: "#2DD4BF", 500: "#0D9488", 600: "#0A7C72", 700: "#08635B" },
        azure: { DEFAULT: "#0284C7", 400: "#38BDF8", 500: "#0EA5E9", 600: "#0369A1" },
        mint: { DEFAULT: "#DFF4F2", 200: "#EEF9F8" },
        paper: "#F3F8FA",
        amber: { DEFAULT: "#F59E0B", 100: "#FEF3C7", 600: "#D97706" },
        coral: { DEFAULT: "#F05252", 400: "#FB7185", 600: "#DC2626" },
        navy: { DEFAULT: "#182B36", 700: "#223A49", 800: "#152530", 900: "#0F1B24" },
        slate2: "#647A87",
      },
      fontFamily: { sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "sans-serif"] },
      boxShadow: {
        soft: "0 12px 38px -14px rgba(24,43,54,.18), 0 2px 8px -2px rgba(24,43,54,.06)",
        lift: "0 20px 50px -16px rgba(11,148,136,.32)",
        dark: "0 24px 55px -16px rgba(15,27,36,.52)",
      },
      borderRadius: { "4xl": "2rem" },
    },
  },
  plugins: [],
};
