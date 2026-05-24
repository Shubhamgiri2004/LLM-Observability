/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#0d0d0d",
          subtle: "#141414",
          muted: "#1a1a1a",
        },
        sidebar: {
          DEFAULT: "#111111",
          hover: "#1f1f1f",
          active: "#262626",
          border: "#2a2a2a",
        },
        ink: {
          DEFAULT: "#ececec",
          muted: "#a1a1a1",
          faint: "#6b6b6b",
        },
        brand: {
          DEFAULT: "#10a37f",
          hover: "#0d8f6f",
          muted: "rgba(16, 163, 127, 0.15)",
        },
        violet: {
          400: "#a78bfa",
          500: "#8b5cf6",
        },
        bubble: {
          user: "#2f2f2f",
          assistant: "transparent",
        },
      },
      fontFamily: {
        sans: [
          "Söhne",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "SF Mono",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        input: "0 0 0 1px rgba(255,255,255,0.06), 0 8px 32px rgba(0,0,0,0.4)",
        panel: "0 0 0 1px rgba(255,255,255,0.05)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-in": "slideIn 0.25s ease-out",
        "pulse-soft": "pulseSoft 1.5s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideIn: {
          "0%": { opacity: "0", transform: "translateX(-8px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
      },
      maxWidth: {
        chat: "48rem",
      },
    },
  },
  plugins: [],
};
