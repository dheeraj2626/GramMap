/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nss: {
          blue: {
            DEFAULT: "#0F2C59",
            light: "#1e40af",
            dark: "#0b1e3d",
            pale: "#f0f4f9"
          },
          red: {
            DEFAULT: "#D62246",
            light: "#ef4444",
            dark: "#a3001e"
          }
        }
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      }
    },
  },
  plugins: [],
}
