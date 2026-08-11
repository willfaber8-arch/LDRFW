import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#fbf3e7",
          dark: "#f3e6d3",
        },
        ink: {
          DEFAULT: "#3a2e22",
          soft: "#6b5843",
        },
        amber: {
          50: "#fef8ee",
          100: "#fcecd0",
          200: "#f8d79c",
          300: "#f3bd67",
          400: "#eea23f",
          500: "#e6842a",
          600: "#cc6620",
          700: "#a94d1d",
          800: "#883d1e",
          900: "#6f341c",
        },
        ember: {
          100: "#fbe2d5",
          200: "#f6c7ae",
          300: "#f0a077",
          400: "#e6693f",
          500: "#d84f2b",
          600: "#b53b1e",
          700: "#8f2e18",
        },
        moss: {
          100: "#e6ecdb",
          200: "#cddab7",
          300: "#aec091",
          400: "#8a9a6b",
          500: "#6f8250",
          600: "#57663d",
        },
        dusk: {
          100: "#e6e1ee",
          200: "#cbc0dd",
          300: "#ac9cc6",
          400: "#8a7ea3",
          500: "#6f6289",
          600: "#584d6e",
        },
      },
      fontFamily: {
        serif: ["'Fraunces'", "Georgia", "serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      backgroundImage: {
        grain: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(58, 46, 34, 0.06), 0 8px 24px -12px rgba(58, 46, 34, 0.18)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
