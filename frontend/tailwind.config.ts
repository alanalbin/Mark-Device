import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        md: {
          /* Fluid Slate & Sapphire Industrial Palette */
          orange: "#2563eb",
          "orange-hover": "#3b82f6",
          "orange-soft": "rgba(59, 130, 246, 0.14)",
          "orange-border": "rgba(96, 165, 250, 0.35)",
          gold: "#60a5fa",
          blue: "#3b82f6",
          "blue-deep": "#1d4ed8",
          "blue-soft": "rgba(59, 130, 246, 0.12)",
          /* Deep Obsidian / Midnight Slate Surfaces */
          dark: "#070b14",
          "dark-elevated": "#0f172a",
          porcelain: "#0b1020"
        }
      },
      fontFamily: {
        display: ["var(--font-plus-jakarta)", "Inter", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"]
      },
      boxShadow: {
        card: "0 8px 32px rgba(2, 6, 23, 0.4)",
        "card-hover": "0 24px 60px rgba(2, 6, 23, 0.65), 0 0 0 1px rgba(148, 163, 184, 0.22)"
      }
    }
  },
  plugins: []
};

export default config;
