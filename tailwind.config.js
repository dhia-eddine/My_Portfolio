/** Colours live in src/index.css, where the device's light or dark mode picks them. */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  // A touch screen would leave the hover look on after a tap.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#ffffff",
      night: "#0a0a0f",
      emerald: "#2fbf83",
      bg: token("bg"),
      surface: token("surface"),
      raised: token("raised"),
      fg: token("fg"),
      mute: token("mute"),
      line: "rgb(var(--fg) / var(--line))",
      accent: { DEFAULT: "#8757ff", text: token("accent-text") },
      alert: token("alert"),
    },
    fontFamily: {
      display: ["'Clash Display'", "'Clash Fallback'", "system-ui", "sans-serif"],
      name: ["'Clash Display'", "'Clash Capitals Fallback'", "sans-serif"],
      sans: ["Inter", "system-ui", "sans-serif"],
      mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
    },
    extend: {
      fontSize: {
        name: ["min(14.2vw, 8rem)", { lineHeight: "0.92", letterSpacing: "-0.02em" }],
        "name-wide": ["min(8.9vw, 10rem)", { lineHeight: "0.92", letterSpacing: "-0.02em" }],
        close: ["clamp(2.75rem, 10vw, 9.5rem)", { lineHeight: "0.96", letterSpacing: "-0.02em" }],
        title: ["clamp(2.5rem, 6.2vw, 5.25rem)", { lineHeight: "1.02", letterSpacing: "-0.02em" }],
        statement: ["clamp(1.625rem, 3.3vw, 2.875rem)", { lineHeight: "1.14", letterSpacing: "-0.01em" }],
        heading: ["clamp(1.25rem, 1.8vw, 1.625rem)", { lineHeight: "1.2", letterSpacing: "-0.005em" }],
        lead: ["clamp(1.0625rem, 1.25vw, 1.1875rem)", { lineHeight: "1.6" }],
      },
      maxWidth: { page: "1680px" },
      screens: {
        xs: "480px",
        // A phone held sideways
        flat: { raw: "(max-height: 480px) and (min-width: 560px)" },
      },
      transitionTimingFunction: { expo: "cubic-bezier(0.625, 0.05, 0, 1)" },
    },
  },
  plugins: [],
};
