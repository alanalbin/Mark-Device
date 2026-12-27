import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        md: {
          /* Mark Device Signature Burnt Orange & Warm Industrial Palette */
          orange: "#ea671f",
          "orange-hover": "#d55816",
          "orange-soft": "rgba(234, 103, 31, 0.14)",
          "orange-border": "rgba(245, 158, 11, 0.3)",
          gold: "#fb923c",
          blue: "#1d4ed8",
          "blue-deep": "#1e40af",
          "blue-soft": "rgba(29, 78, 216, 0.12)",
          /* Deep Obsidian / Midnight Slate Surfaces */
          dark: "#070b14",
          "dark-elevated": "#0f172a",
          porcelain: "#0b1020"
        }
      },
      fontFamily: {
        display: ["var(--font-space-grotesk)", "DM Sans", "sans-serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
        script: ["var(--font-script)", "Georgia", "serif"]
      },
      boxShadow: {
        card: "0 12px 36px rgba(2, 6, 23, 0.36)",
        "card-hover": "0 28px 64px rgba(2, 6, 23, 0.58)"
      }
    }
  },
  plugins: []
};

export default config;
