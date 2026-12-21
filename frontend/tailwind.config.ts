import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        md: {
          orange: "#d96a1b",
          "orange-hover": "#bf5912",
          "orange-soft": "#fcf2e8",
          "orange-border": "#efd2b6",
          gold: "#e9a65c",
          blue: "#183e94",
          "blue-deep": "#0b1e4a",
          "blue-soft": "#eef2fb",
          dark: "#070a10",
          "dark-elevated": "#0e1420",
          porcelain: "#f6f5f2"
        }
      },
      fontFamily: {
        display: ["var(--font-plus-jakarta)", "Inter", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"]
      },
      boxShadow: {
        card: "0 2px 12px rgba(7, 10, 16, 0.05)",
        "card-hover": "0 24px 52px rgba(7, 10, 16, 0.14), 0 4px 14px rgba(217, 106, 27, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
