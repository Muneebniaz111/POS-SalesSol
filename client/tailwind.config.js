/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        surface2: "rgb(var(--color-surface2) / <alpha-value>)",
        line: "rgb(var(--color-line) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)",
        ivory: "rgb(var(--color-ivory) / <alpha-value>)",
        sell: "#22D3A5",
        buy: "#F0A93A",
        trade: "#A78BFA",
        danger: "#F0625F",
        deep: "#0F1720",
        // Theme-aware variants for plain accent text (prices, badges,
        // status lines) — same hue, but readable on both a dark and a
        // white surface. Buttons keep the fixed colors above.
        sellFg: "rgb(var(--color-sell-fg) / <alpha-value>)",
        buyFg: "rgb(var(--color-buy-fg) / <alpha-value>)",
        tradeFg: "rgb(var(--color-trade-fg) / <alpha-value>)",
        dangerFg: "rgb(var(--color-danger-fg) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "ui-monospace", "monospace"],
      },
      borderRadius: {
        card: "10px",
      },
    },
  },
  plugins: [],
};
