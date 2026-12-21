import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        md: {
          orange: "#ea620b",
          "orange-hover": "#d15306",
          "orange-soft": "#fff4ec",
          "orange-border": "#f8cca8",
          blue: "#13398b",
          "blue-deep": "#0b245c",
          "blue-soft": "#eef3fc",
          dark: "#0c1424",
          "dark-elevated": "#141f35"
        }
      },
      fontFamily: {
        display: ["var(--font-plus-jakarta)", "Inter", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"]
      },
      boxShadow: {
        card: "0 2px 10px rgba(15, 23, 42, 0.05)",
        "card-hover": "0 22px 48px rgba(15, 23, 42, 0.14), 0 4px 12px rgba(234, 98, 11, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
