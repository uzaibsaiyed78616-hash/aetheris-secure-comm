/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        aetheris: {
          bg: "#F8FAFC", // Clean Slate Light Background
          card: "#FFFFFF", // Pure White Cards
          primary: "#0EA5E9", // Professional Sky Blue
          secondary: "#64748B", // Muted Gray Text
          accent: "#38BDF8", // Bright Blue Accent
          danger: "#EF4444", // Alert Red for Safety Warnings
          success: "#10B981", // Verified Green
          border: "#E2E8F0", // Soft Border Gray
        },
      },
    },
  },
  plugins: [],
};
