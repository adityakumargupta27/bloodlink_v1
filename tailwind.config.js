/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.tsx", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#DC2626",
        primaryDark: "#991B1B",
        bg: "#FFFFFF",
        muted: "#6B7280",
      },
    },
  },
  plugins: [],
};
