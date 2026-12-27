import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#f2f8f4",
          100: "#dfeee5",
          200: "#bfdccb",
          300: "#93c2a6",
          400: "#62a17c",
          500: "#3f845f",
          600: "#2f694c",
          700: "#27543e",
          800: "#224434",
          900: "#1d382c",
          950: "#0f1f19"
        },
        earth: {
          100: "#f7f3ea",
          300: "#e2d2ad",
          600: "#8a6a2f"
        }
      },
      boxShadow: {
        soft: "0 6px 24px rgba(15, 31, 25, 0.08)"
      }
    },
  },
  plugins: [],
};
export default config;
