import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        md: {
          /* Primary Brand — Harmonized Sapphire & Cyan matching uploaded Mark Device logo */
          orange: "#1d4ed8",
          "orange-hover": "#1e40af",
          "orange-soft": "#eff6ff",
          "orange-border": "#bfdbfe",
          gold: "#38bdf8",
          blue: "#0f3a8a",
          "blue-deep": "#081c44",
          "blue-soft": "#eef4fc",
          /* Surfaces — Deep Sapphire Navy & Brushed Titanium */
          dark: "#071120",
          "dark-elevated": "#0d1c33",
          porcelain: "#f4f7fb"
        }
      },
      fontFamily: {
        display: ["var(--font-plus-jakarta)", "Inter", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"]
      },
      boxShadow: {
        card: "0 4px 20px rgba(7, 17, 32, 0.05)",
        "card-hover": "0 24px 56px rgba(7, 17, 32, 0.14), 0 0 0 1px rgba(56, 189, 248, 0.25)"
      }
    }
  },
  plugins: []
};

export default config;
