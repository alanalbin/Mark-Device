import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        md: {
          /* Controlled Brand Cobalt — echoes Mark Device logo cleanly without flooding UI */
          orange: "#111318",
          "orange-hover": "#1b4fd8",
          "orange-soft": "#eef2fb",
          "orange-border": "#c7d6f5",
          gold: "#1b4fd8",
          blue: "#0f3d91",
          "blue-deep": "#0a2760",
          "blue-soft": "#f1f4fb",
          /* Surfaces — Nordic Light Alabaster & Matte Charcoal Graphite */
          dark: "#14161b",
          "dark-elevated": "#1d2027",
          porcelain: "#f5f4f0"
        }
      },
      fontFamily: {
        display: ["var(--font-plus-jakarta)", "Inter", "sans-serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"]
      },
      boxShadow: {
        card: "0 2px 14px rgba(17, 19, 24, 0.05)",
        "card-hover": "0 22px 50px rgba(17, 19, 24, 0.11), 0 0 0 1px rgba(17, 19, 24, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
