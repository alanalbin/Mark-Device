import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        md: {
          /* Mark Device Signature Royal Blue & Ice Palette (matching brand logo) */
          orange: "#1d4ed8",
          "orange-hover": "#2563eb",
          "orange-soft": "rgba(37, 99, 235, 0.14)",
          "orange-border": "rgba(56, 189, 248, 0.3)",
          gold: "#38bdf8",
          blue: "#2563eb",
          "blue-deep": "#1e3a8a",
          "blue-soft": "rgba(37, 99, 235, 0.12)",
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
